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

  // src/data/acts.ts
  var ACTS = [
    {
      actNumber: 1,
      roman: "ACT I",
      title: "The Casement & The Heartbeat",
      subtitle: "Untangle inverted Elizabethan syntax and feel the steady da-DUM pulse.",
      lines: [
        {
          id: "1-1",
          actNumber: 1,
          lineNumber: 1,
          sourceLabel: "Promptbook Fol. 12 \u2014 Balcony Scene",
          originalText: "But soft, what light through yonder window breaks?",
          modernGloss: "But soft, what light breaks through yonder window?",
          clauses: [
            { id: "c1", text: "But soft,", svoIndex: 0, role: "Cue" },
            { id: "c2", text: "what light", svoIndex: 1, role: "Subject" },
            { id: "c3", text: "through yonder window", svoIndex: 3, role: "Place" },
            { id: "c4", text: "breaks?", svoIndex: 2, role: "Verb" }
          ],
          syllables: ["But", "soft,", "what", "light", "through", "yon-", "der", "win-", "dow", "breaks?"],
          stresses: [false, true, false, true, false, true, false, true, false, true],
          trocheeFeet: [],
          marginNote: 'Dramaturg\u2019s Cue: Hold the lantern low on "But soft" \u2014 the steady da-DUM pulse mimics a racing heart spying dawn at the casement.'
        },
        {
          id: "1-2",
          actNumber: 1,
          lineNumber: 2,
          sourceLabel: "Promptbook Fol. 19 \u2014 Harbor Soliloquy",
          originalText: "In sooth, I know not why I am so sad.",
          modernGloss: "I know not why I am so sad, in sooth.",
          clauses: [
            { id: "c1", text: "In sooth,", svoIndex: 3, role: "Adverb" },
            { id: "c2", text: "I", svoIndex: 0, role: "Subject" },
            { id: "c3", text: "know not", svoIndex: 1, role: "Verb" },
            { id: "c4", text: "why I am so sad.", svoIndex: 2, role: "Clause" }
          ],
          syllables: ["In", "sooth,", "I", "know", "not", "why", "I", "am", "so", "sad."],
          stresses: [false, true, false, true, false, true, false, true, false, true],
          trocheeFeet: [],
          marginNote: 'Stage Direction: "In sooth" means "in truth." Fronting it lets the actor exhale a weary sigh before confessing an unnamed sorrow.'
        },
        {
          id: "1-3",
          actNumber: 1,
          lineNumber: 3,
          sourceLabel: "Promptbook Fol. 24 \u2014 Watchman\u2019s Tower",
          originalText: "Full bright the lantern through the tempest shines.",
          modernGloss: "The lantern shines full bright through the tempest.",
          clauses: [
            { id: "c1", text: "Full bright", svoIndex: 2, role: "Manner" },
            { id: "c2", text: "the lantern", svoIndex: 0, role: "Subject" },
            { id: "c3", text: "through the tempest", svoIndex: 3, role: "Place" },
            { id: "c4", text: "shines.", svoIndex: 1, role: "Verb" }
          ],
          syllables: ["Full", "bright", "the", "lan-", "tern", "through", "the", "tem-", "pest", "shines."],
          stresses: [false, true, false, true, false, true, false, true, false, true],
          trocheeFeet: [],
          marginNote: 'Cue the Stagehand: Saving the verb "shines" for beat 10 holds the groundlings in suspense until the storm clouds part.'
        }
      ]
    },
    {
      actNumber: 2,
      roman: "ACT II",
      title: "The Winter Crown",
      subtitle: "Spot opening trochaic breaks (DUM-da) that jolt the meter with turmoil.",
      lines: [
        {
          id: "2-1",
          actNumber: 2,
          lineNumber: 1,
          sourceLabel: "Promptbook Fol. 41 \u2014 Throne Room",
          originalText: "Now is the winter of our discontent.",
          modernGloss: "The winter of our discontent is now.",
          clauses: [
            { id: "c1", text: "Now", svoIndex: 3, role: "Time" },
            { id: "c2", text: "is", svoIndex: 2, role: "Verb" },
            { id: "c3", text: "the winter", svoIndex: 0, role: "Subject" },
            { id: "c4", text: "of our discontent.", svoIndex: 1, role: "Modifier" }
          ],
          syllables: ["Now", "is", "the", "win-", "ter", "of", "our", "dis-", "con-", "tent."],
          stresses: [true, false, false, true, false, true, false, true, false, true],
          trocheeFeet: [0],
          marginNote: 'Trochaic Jolt: Hammering beat 1 on "NOW" instead of "now IS" plants the actor\u2019s boot on the oak stage \u2014 peace feels bitter to a schemer.'
        },
        {
          id: "2-2",
          actNumber: 2,
          lineNumber: 2,
          sourceLabel: "Promptbook Fol. 48 \u2014 Upper Gallery",
          originalText: "Hark! From the shadows cold a dagger falls.",
          modernGloss: "Hark! A dagger falls from the shadows cold.",
          clauses: [
            { id: "c1", text: "Hark!", svoIndex: 0, role: "Cue" },
            { id: "c2", text: "From the shadows cold", svoIndex: 3, role: "Place" },
            { id: "c3", text: "a dagger", svoIndex: 1, role: "Subject" },
            { id: "c4", text: "falls.", svoIndex: 2, role: "Verb" }
          ],
          syllables: ["Hark!", "From", "the", "sha-", "dows", "cold", "a", "dag-", "ger", "falls."],
          stresses: [true, false, false, true, false, true, false, true, false, true],
          trocheeFeet: [0],
          marginNote: 'Prompter\u2019s Note: The reversed "HARK!" cracks the meter like steel hitting timber, snapping the audience\u2019s eyes toward the shadows.'
        },
        {
          id: "2-3",
          actNumber: 2,
          lineNumber: 3,
          sourceLabel: "Promptbook Fol. 55 \u2014 Courtyard Gate",
          originalText: "Weary at dusk the royal envoy rides.",
          modernGloss: "The royal envoy rides weary at dusk.",
          clauses: [
            { id: "c1", text: "Weary", svoIndex: 2, role: "State" },
            { id: "c2", text: "at dusk", svoIndex: 3, role: "Time" },
            { id: "c3", text: "the royal envoy", svoIndex: 0, role: "Subject" },
            { id: "c4", text: "rides.", svoIndex: 1, role: "Verb" }
          ],
          syllables: ["Wea-", "ry", "at", "dusk", "the", "roy-", "al", "en-", "voy", "rides."],
          stresses: [true, false, false, true, false, true, false, true, false, true],
          trocheeFeet: [0],
          marginNote: 'Actor\u2019s Blocking: Opening with the trochee "WEA-ry" drops the messenger\u2019s shoulders at once, contrasting exhaustion against steady hoofbeats.'
        }
      ]
    },
    {
      actNumber: 3,
      roman: "ACT III",
      title: "The Tempest & Curtain Call",
      subtitle: "Master mid-line breaks, five-part syntax, and the final blazing crescendo.",
      lines: [
        {
          id: "3-1",
          actNumber: 3,
          lineNumber: 1,
          sourceLabel: "Promptbook Fol. 72 \u2014 Storm-Tossed Stage",
          originalText: "The storm awakes; fiercely the rafters groan.",
          modernGloss: "The storm awakes; the rafters groan fiercely.",
          clauses: [
            { id: "c1", text: "The storm awakes;", svoIndex: 0, role: "Clause I" },
            { id: "c2", text: "fiercely", svoIndex: 3, role: "Manner" },
            { id: "c3", text: "the rafters", svoIndex: 1, role: "Subject" },
            { id: "c4", text: "groan.", svoIndex: 2, role: "Verb" }
          ],
          syllables: ["The", "storm", "a-", "wakes;", "fierce-", "ly", "the", "raf-", "ters", "groan."],
          stresses: [false, true, false, true, true, false, false, true, false, true],
          trocheeFeet: [2],
          marginNote: 'Mid-Line Caesura: Reversing Foot III on "FIERCE-ly" right after the semicolon echoes thunder cracking across the Globe\u2019s timber roof.'
        },
        {
          id: "3-2",
          actNumber: 3,
          lineNumber: 2,
          sourceLabel: "Promptbook Fol. 81 \u2014 Torchlit Oath",
          originalText: "My vow I keep; trembling, the shadows flee.",
          modernGloss: "I keep my vow; the shadows flee trembling.",
          clauses: [
            { id: "c1", text: "My vow", svoIndex: 1, role: "Object" },
            { id: "c2", text: "I keep;", svoIndex: 0, role: "Subj+Verb" },
            { id: "c3", text: "trembling,", svoIndex: 4, role: "Manner" },
            { id: "c4", text: "the shadows", svoIndex: 2, role: "Subject" },
            { id: "c5", text: "flee.", svoIndex: 3, role: "Verb" }
          ],
          syllables: ["My", "vow", "I", "keep;", "trem-", "bling,", "the", "sha-", "dows", "flee."],
          stresses: [false, true, false, true, true, false, false, true, false, true],
          trocheeFeet: [2],
          marginNote: 'Double Inversion: Flipping both the syntax ("My vow I keep") and Foot III ("TREM-bling") turns a hushed oath into a defiant stage climax.'
        },
        {
          id: "3-3",
          actNumber: 3,
          lineNumber: 3,
          sourceLabel: "Promptbook Fol. 96 \u2014 Grand Epilogue",
          originalText: "Blaze now, O lamps \u2014 golden the curtain gleams!",
          modernGloss: "O lamps, blaze now \u2014 the curtain gleams golden!",
          clauses: [
            { id: "c1", text: "Blaze now,", svoIndex: 1, role: "Verb" },
            { id: "c2", text: "O lamps \u2014", svoIndex: 0, role: "Address" },
            { id: "c3", text: "golden", svoIndex: 4, role: "Manner" },
            { id: "c4", text: "the curtain", svoIndex: 2, role: "Subject" },
            { id: "c5", text: "gleams!", svoIndex: 3, role: "Verb" }
          ],
          syllables: ["Blaze", "now,", "O", "lamps\u2014", "gol-", "den", "the", "cur-", "tain", "gleams!"],
          stresses: [true, false, false, true, true, false, false, true, false, true],
          trocheeFeet: [0, 2],
          marginNote: 'Master Dramaturg\u2019s Finale: Twin trochaic breaks on "BLAZE now" and "GOL-den" ignite every footlight and bring the entire Globe to its feet.'
        }
      ]
    }
  ];
  var TOTAL_LINES = ACTS.reduce((acc, act) => acc + act.lines.length, 0);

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
    bgm: "assets/audio/globe_lute_bgm.mp3",
    lutePlink: "assets/audio/sfx_lute_plink.wav",
    beatDum: "assets/audio/sfx_beat_dum.wav",
    trocheeSpark: "assets/audio/sfx_trochee_spark.wav",
    parchmentSlide: "assets/audio/sfx_parchment_slide.wav",
    svoLock: "assets/audio/sfx_svo_lock.wav",
    inkSpill: "assets/audio/sfx_ink_spill.wav",
    actFanfare: "assets/audio/sfx_act_fanfare.wav"
  };
  var TheaterAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.85,
        muteStorageKey: "lantern_pentameter_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load(TRACKS);
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.loaded) {
        void this.preload().then(() => {
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.manager.playBgm("bgm", { loop: true, fadeMs: 600 });
          }
        });
      } else if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    play(sfx, opts) {
      this.manager.unlock();
      this.manager.playSfx(sfx, {
        volume: opts?.volume ?? 0.9,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.03
      });
    }
    toggleMute() {
      this.manager.unlock();
      const muted = this.manager.toggleMute();
      if (!muted && !this.bgmStarted && this.loaded) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, fadeMs: 350 });
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/stageRenderer.ts
  var StageRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    bgImg;
    lanternImg;
    quillImg;
    footlightImg;
    particles = [];
    footlightBlaze = 0;
    footlightTarget = 0.22;
    deskGlowPulse = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      this.bgImg = this.loadImg("assets/backgrounds/stage_desk.png");
      this.lanternImg = this.loadImg("assets/sprites/lantern.png");
      this.quillImg = this.loadImg("assets/sprites/quill_inkwell.png");
      this.footlightImg = this.loadImg("assets/sprites/footlight.png");
      this.resize();
      this.seedDustMotes();
    }
    loadImg(src) {
      const img = new Image();
      img.src = src;
      return img;
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    seedDustMotes() {
      this.particles = [];
      for (let i = 0; i < 24; i++) {
        this.particles.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 10,
          vy: -4 - Math.random() * 10,
          life: Math.random() * 6,
          maxLife: 5 + Math.random() * 5,
          size: 1.5 + Math.random() * 2.2,
          hue: 38 + Math.random() * 14,
          kind: "dust"
        });
      }
    }
    setFootlightBlaze(active) {
      this.footlightTarget = active ? 1 : 0.22;
      if (active) {
        for (let i = 0; i < 55; i++) {
          const fx = (0.1 + Math.random() * 0.8) * this.width;
          const fy = this.height - 16 - Math.random() * 26;
          this.particles.push({
            x: fx,
            y: fy,
            vx: (Math.random() - 0.5) * 75,
            vy: -90 - Math.random() * 190,
            life: 0,
            maxLife: 1.1 + Math.random() * 1.4,
            size: 2.5 + Math.random() * 4.5,
            hue: 36 + Math.random() * 18,
            kind: "gold"
          });
        }
      }
    }
    pulseDeskGlow() {
      this.deskGlowPulse = 1;
    }
    /** Burst tiny quill spark embers off a trochaic beat letter */
    spawnQuillEmbers(x, y, count = 26) {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7 + (Math.random() - 0.5) * 1.4;
        const speed = 55 + Math.random() * 175;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 28,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.65,
          size: 2 + Math.random() * 3.5,
          hue: 16 + Math.random() * 30,
          kind: "ember"
        });
      }
    }
    /** Warm amber burst on stressed iambic DUM beat */
    spawnBeatSparks(x, y, count = 12) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 35 + Math.random() * 85;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 20,
          life: 0,
          maxLife: 0.4 + Math.random() * 0.4,
          size: 1.8 + Math.random() * 2.6,
          hue: 40 + Math.random() * 14,
          kind: "gold"
        });
      }
    }
    /** Ink-spill flourish sparkles near the margin note */
    spawnInkFlourish(x, y) {
      for (let i = 0; i < 20; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 30 + Math.random() * 105;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 15,
          life: 0,
          maxLife: 0.5 + Math.random() * 0.55,
          size: 2 + Math.random() * 3.2,
          hue: i % 3 === 0 ? 44 : 265,
          kind: i % 3 === 0 ? "gold" : "ink"
        });
      }
    }
    update(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.time += clampedDt;
      this.footlightBlaze += (this.footlightTarget - this.footlightBlaze) * Math.min(1, clampedDt * 4.5);
      this.deskGlowPulse = Math.max(0, this.deskGlowPulse - clampedDt * 1.8);
      if (this.footlightBlaze > 0.65 && Math.random() < clampedDt * 22) {
        this.particles.push({
          x: (0.12 + Math.random() * 0.76) * this.width,
          y: this.height - 20,
          vx: (Math.random() - 0.5) * 35,
          vy: -70 - Math.random() * 120,
          life: 0,
          maxLife: 1.1 + Math.random() * 1.1,
          size: 2 + Math.random() * 3.2,
          hue: 35 + Math.random() * 18,
          kind: "gold"
        });
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += clampedDt;
        if (p.kind === "dust") {
          p.x += (p.vx + Math.sin(this.time * 0.8 + i) * 5) * clampedDt;
          p.y += p.vy * clampedDt;
          if (p.y < -12 || p.life >= p.maxLife) {
            p.x = Math.random() * this.width;
            p.y = this.height + 8;
            p.life = 0;
          }
        } else {
          p.x += p.vx * clampedDt;
          p.y += p.vy * clampedDt;
          if (p.kind === "ember") {
            p.vy += 120 * clampedDt;
            p.vx *= 0.97;
          } else if (p.kind === "gold") {
            p.vy += 20 * clampedDt;
            p.vx *= 0.98;
          } else {
            p.vy += 65 * clampedDt;
          }
          if (p.life >= p.maxLife) {
            this.particles.splice(i, 1);
          }
        }
      }
      if (this.particles.length > 180) {
        this.particles.splice(24, this.particles.length - 180);
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      if (this.bgImg.complete && this.bgImg.naturalWidth > 0) {
        const scale = Math.max(w / this.bgImg.naturalWidth, h / this.bgImg.naturalHeight);
        const dw = this.bgImg.naturalWidth * scale;
        const dh = this.bgImg.naturalHeight * scale;
        ctx.drawImage(this.bgImg, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
      } else {
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.4, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
        grad.addColorStop(0, "#3a2213");
        grad.addColorStop(1, "#140a05");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      const flickerA = 0.88 + Math.sin(this.time * 4.7) * 0.06 + Math.sin(this.time * 11.3) * 0.04;
      const flickerB = 0.88 + Math.cos(this.time * 5.2) * 0.06 + Math.sin(this.time * 9.7) * 0.04;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const leftGlow = ctx.createRadialGradient(w * 0.1, h * 0.1, 10, w * 0.1, h * 0.1, Math.max(w, h) * 0.42);
      leftGlow.addColorStop(0, `rgba(255, 198, 92, ${0.32 * flickerA})`);
      leftGlow.addColorStop(0.45, `rgba(235, 134, 42, ${0.14 * flickerA})`);
      leftGlow.addColorStop(1, "rgba(235, 134, 42, 0)");
      ctx.fillStyle = leftGlow;
      ctx.fillRect(0, 0, w, h);
      const rightGlow = ctx.createRadialGradient(w * 0.9, h * 0.1, 10, w * 0.9, h * 0.1, Math.max(w, h) * 0.42);
      rightGlow.addColorStop(0, `rgba(255, 198, 92, ${0.32 * flickerB})`);
      rightGlow.addColorStop(0.45, `rgba(235, 134, 42, ${0.14 * flickerB})`);
      rightGlow.addColorStop(1, "rgba(235, 134, 42, 0)");
      ctx.fillStyle = rightGlow;
      ctx.fillRect(0, 0, w, h);
      if (this.deskGlowPulse > 0.01) {
        const centerGlow = ctx.createRadialGradient(w * 0.5, h * 0.5, 30, w * 0.5, h * 0.5, w * 0.45);
        centerGlow.addColorStop(0, `rgba(255, 215, 120, ${0.28 * this.deskGlowPulse})`);
        centerGlow.addColorStop(1, "rgba(255, 180, 60, 0)");
        ctx.fillStyle = centerGlow;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();
      if (w >= 960) {
        const propSize = Math.min(108, w * 0.085);
        if (this.lanternImg.complete && this.lanternImg.naturalWidth > 0) {
          const bob = Math.sin(this.time * 1.9) * 2;
          ctx.drawImage(this.lanternImg, 18, h * 0.5 - propSize * 0.65 + bob, propSize, propSize);
        }
        if (this.quillImg.complete && this.quillImg.naturalWidth > 0) {
          ctx.drawImage(this.quillImg, w - propSize - 18, h * 0.56 - propSize * 0.5, propSize, propSize);
        }
      }
      const lightCount = w < 640 ? 3 : 5;
      const footSize = w < 640 ? 44 : h < 500 ? 42 : 62;
      const span = w * 0.72;
      const startX = (w - span) * 0.5;
      const step = lightCount > 1 ? span / (lightCount - 1) : 0;
      const footY = h - footSize * 0.78;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < lightCount; i++) {
        const cx = startX + i * step;
        const phaseFlicker = 0.9 + Math.sin(this.time * 6.3 + i * 1.7) * 0.1;
        const intensity = this.footlightBlaze * phaseFlicker;
        const beamH = (90 + 260 * intensity) * (h / 720);
        const beamW = 55 + 115 * intensity;
        const beamGrad = ctx.createRadialGradient(cx, h - 8, 6, cx, h - beamH * 0.35, beamH);
        beamGrad.addColorStop(0, `rgba(255, 224, 130, ${0.42 + 0.52 * intensity})`);
        beamGrad.addColorStop(0.4, `rgba(248, 174, 58, ${0.14 + 0.34 * intensity})`);
        beamGrad.addColorStop(1, "rgba(248, 150, 30, 0)");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(cx - beamW * 0.32, h);
        ctx.lineTo(cx - beamW, h - beamH);
        ctx.lineTo(cx + beamW, h - beamH);
        ctx.lineTo(cx + beamW * 0.32, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      if (this.footlightImg.complete && this.footlightImg.naturalWidth > 0) {
        for (let i = 0; i < lightCount; i++) {
          const cx = startX + i * step;
          ctx.drawImage(this.footlightImg, cx - footSize * 0.5, footY, footSize, footSize);
        }
      }
      ctx.save();
      for (const p of this.particles) {
        const t = p.life / p.maxLife;
        const alpha = p.kind === "dust" ? Math.sin(t * Math.PI) * 0.42 : 1 - t;
        if (alpha <= 0.01) continue;
        if (p.kind === "ink") {
          ctx.fillStyle = `rgba(48, 28, 56, ${alpha * 0.85})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalCompositeOperation = "lighter";
          const r = p.size * (p.kind === "ember" ? 1.5 - t * 0.6 : 1);
          const grad = ctx.createRadialGradient(p.x, p.y, 0.2, p.x, p.y, r * 2.4);
          grad.addColorStop(0, `hsla(${p.hue}, 100%, 78%, ${alpha})`);
          grad.addColorStop(0.5, `hsla(${p.hue - 10}, 95%, 54%, ${alpha * 0.75})`);
          grad.addColorStop(1, `hsla(${p.hue - 20}, 90%, 40%, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalCompositeOperation = "source-over";
        }
      }
      ctx.restore();
    }
  };

  // src/main.ts
  var LanternPentameterGame = class {
    renderer;
    audio;
    // Core game state
    screen = "title";
    actIndex = 0;
    lineIndex = 0;
    phase = "syntax";
    score = 0;
    bestScore = 0;
    streak = 0;
    bestStreak = 0;
    unlockedNotes = 0;
    trocheesSpotted = 0;
    paused = false;
    // Per-line runtime state
    currentClauses = [];
    selectedClauseIdx = 0;
    tappedBeats = /* @__PURE__ */ new Set();
    offbeatTapsThisLine = 0;
    rhythmPulseIndex = 0;
    rhythmPulseAccum = 0;
    autoLockTimer = null;
    // Dragging state for tactile Number Line Slider
    dragClauseIdx = null;
    dragStartX = 0;
    // Gamepad polling state
    lastPadButtons = [];
    padCooldown = 0;
    focusedSyllable = 0;
    // Animation loop
    rafId = 0;
    lastFrameMs = 0;
    // DOM elements
    hudBar = document.getElementById("hud-bar");
    hudAct = document.getElementById("hud-act");
    hudScore = document.getElementById("hud-score");
    hudStreak = document.getElementById("hud-streak");
    btnHint = document.getElementById("btn-hint");
    btnMute = document.getElementById("btn-mute");
    bookShell = document.getElementById("promptbook-shell");
    promptbook = document.getElementById("promptbook");
    folioLabel = document.getElementById("folio-label");
    trocheeAlert = document.getElementById("trochee-alert");
    originalLineEl = document.getElementById("original-line");
    phaseSyntaxCard = document.getElementById("phase-syntax");
    waxSealImg = document.getElementById("wax-seal-img");
    syntaxBadge = document.getElementById("syntax-badge");
    clauseTrack = document.getElementById("clause-track");
    numberAxis = document.getElementById("number-axis");
    syntaxSlider = document.getElementById("syntax-slider");
    btnSlideLeft = document.getElementById("btn-slide-left");
    btnSlideRight = document.getElementById("btn-slide-right");
    svoPreviewText = document.getElementById("svo-preview-text");
    phaseRhythmCard = document.getElementById("phase-rhythm");
    rhythmBadge = document.getElementById("rhythm-badge");
    rhythmFeet = document.getElementById("rhythm-feet");
    rhythmMsg = document.getElementById("rhythm-msg");
    rhythmCount = document.getElementById("rhythm-count");
    marginBox = document.getElementById("margin-box");
    btnNext = document.getElementById("btn-next");
    overlayTitle = document.getElementById("overlay-title");
    overlayAct = document.getElementById("overlay-act");
    overlayGameover = document.getElementById("overlay-gameover");
    btnStart = document.getElementById("btn-start");
    btnNextAct = document.getElementById("btn-next-act");
    btnReplay = document.getElementById("btn-replay");
    actFinaleTitle = document.getElementById("act-finale-title");
    actFinaleSub = document.getElementById("act-finale-sub");
    finaleScore = document.getElementById("finale-score");
    finaleNotes = document.getElementById("finale-notes");
    finaleStreak = document.getElementById("finale-streak");
    endScore = document.getElementById("end-score");
    endNotes = document.getElementById("end-notes");
    endTrochees = document.getElementById("end-trochees");
    constructor() {
      const canvas = document.getElementById("stage-canvas");
      this.renderer = new StageRenderer(canvas);
      this.audio = new TheaterAudio();
      void this.audio.preload();
      void loadState("lantern_pentameter_records", { bestScore: 0 }).then((rec) => {
        this.bestScore = rec.bestScore || 0;
      });
      this.bindEvents();
      this.updateMuteLabel();
      this.registerWindowHandle();
      this.lastFrameMs = performance.now();
      this.loop(this.lastFrameMs);
    }
    getCurrentLine() {
      return ACTS[this.actIndex].lines[this.lineIndex];
    }
    bindEvents() {
      window.addEventListener("resize", () => this.renderer.resize());
      this.btnStart.addEventListener("click", (e) => {
        e.stopPropagation();
        this.startGame();
      });
      this.overlayTitle.addEventListener("click", (e) => {
        if (this.screen === "title" && e.target === this.overlayTitle) {
          this.startGame();
        }
      });
      this.btnNextAct.addEventListener("click", () => this.advanceToNextAct());
      this.btnReplay.addEventListener("click", () => this.startGame());
      this.btnNext.addEventListener("click", () => this.advanceLine());
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      this.btnHint.addEventListener("click", () => this.applyHint());
      this.syntaxSlider.addEventListener("input", () => {
        if (this.phase !== "syntax") return;
        const targetPos = Number(this.syntaxSlider.value) - 1;
        if (targetPos !== this.selectedClauseIdx) {
          this.moveClauseTo(this.selectedClauseIdx, targetPos);
        }
      });
      this.btnSlideLeft.addEventListener("click", () => {
        if (this.phase !== "syntax") return;
        if (this.selectedClauseIdx > 0) {
          this.moveClauseTo(this.selectedClauseIdx, this.selectedClauseIdx - 1);
        }
      });
      this.btnSlideRight.addEventListener("click", () => {
        if (this.phase !== "syntax") return;
        if (this.selectedClauseIdx < this.currentClauses.length - 1) {
          this.moveClauseTo(this.selectedClauseIdx, this.selectedClauseIdx + 1);
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen !== "playing") return;
        if (this.phase === "act_finale" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.advanceToNextAct();
          return;
        }
        if (this.phase === "line_complete" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.advanceLine();
          return;
        }
        if (this.phase === "syntax") {
          if (e.key === "ArrowLeft" && this.selectedClauseIdx > 0) {
            e.preventDefault();
            this.moveClauseTo(this.selectedClauseIdx, this.selectedClauseIdx - 1);
          } else if (e.key === "ArrowRight" && this.selectedClauseIdx < this.currentClauses.length - 1) {
            e.preventDefault();
            this.moveClauseTo(this.selectedClauseIdx, this.selectedClauseIdx + 1);
          } else if (e.key >= "1" && e.key <= "5") {
            const idx = Number(e.key) - 1;
            if (idx < this.currentClauses.length) {
              this.selectedClauseIdx = idx;
              this.renderSyntaxTrack();
            }
          }
        } else if (this.phase === "rhythm") {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            this.focusedSyllable = (this.focusedSyllable + 9) % 10;
            this.highlightFocusedSyllable();
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            this.focusedSyllable = (this.focusedSyllable + 1) % 10;
            this.highlightFocusedSyllable();
          } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.handleSyllableTap(this.focusedSyllable);
          }
        }
      });
    }
    updateMuteLabel() {
      const muted = this.audio.isMuted();
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.play("parchmentSlide", { volume: 0.7 });
      this.screen = "playing";
      this.actIndex = 0;
      this.lineIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.unlockedNotes = 0;
      this.trocheesSpotted = 0;
      this.paused = false;
      this.overlayTitle.classList.remove("visible");
      this.overlayAct.classList.remove("visible");
      this.overlayGameover.classList.remove("visible");
      this.hudBar.classList.add("visible");
      this.bookShell.classList.add("visible");
      this.renderer.setFootlightBlaze(false);
      this.loadLine();
    }
    loadLine() {
      if (this.autoLockTimer !== null) {
        window.clearTimeout(this.autoLockTimer);
        this.autoLockTimer = null;
      }
      const line = this.getCurrentLine();
      this.phase = "syntax";
      this.currentClauses = line.clauses.map((c) => ({ ...c }));
      this.selectedClauseIdx = 0;
      this.tappedBeats.clear();
      this.offbeatTapsThisLine = 0;
      this.rhythmPulseIndex = 0;
      this.rhythmPulseAccum = 0;
      this.focusedSyllable = 0;
      this.folioLabel.textContent = line.sourceLabel;
      this.originalLineEl.textContent = `\u201C${line.originalText}\u201D`;
      if (line.trocheeFeet.length === 0) {
        this.trocheeAlert.textContent = "Steady Iambic Heartbeat";
      } else if (line.trocheeFeet.length === 1) {
        this.trocheeAlert.textContent = "1 Trochaic Break Hidden";
      } else {
        this.trocheeAlert.textContent = `${line.trocheeFeet.length} Trochaic Breaks Hidden`;
      }
      this.phaseSyntaxCard.className = "phase-card active";
      this.waxSealImg.classList.remove("stamped");
      this.syntaxBadge.className = "phase-badge";
      this.syntaxBadge.textContent = "Slide clauses into modern SVO order";
      this.phaseRhythmCard.className = "phase-card locked";
      this.rhythmBadge.className = "phase-badge";
      this.rhythmBadge.textContent = "Tap all 5 stressed beats (DUM)";
      this.rhythmMsg.className = "";
      this.rhythmMsg.textContent = "Seal the syntax above to awaken the 10-beat heartbeat.";
      this.rhythmCount.textContent = "0 / 5 DUM";
      this.marginBox.className = "margin-box";
      this.marginBox.innerHTML = `<span class="margin-locked-hint">Solve with 0\u20131 off-beat plinks to trigger an Ink-Spill Bonus and unlock the dramaturg\u2019s secret annotation.</span>`;
      this.btnNext.disabled = true;
      this.btnNext.textContent = this.lineIndex === ACTS[this.actIndex].lines.length - 1 ? "Light Footlights" : "Next Line";
      this.renderSyntaxTrack();
      this.renderRhythmStrip();
      this.updateHud();
    }
    renderSyntaxTrack() {
      const count = this.currentClauses.length;
      this.clauseTrack.style.setProperty("--clause-count", String(count));
      this.numberAxis.style.setProperty("--clause-count", String(count));
      this.syntaxSlider.min = "1";
      this.syntaxSlider.max = String(count);
      this.syntaxSlider.value = String(this.selectedClauseIdx + 1);
      this.syntaxSlider.disabled = this.phase !== "syntax";
      this.btnSlideLeft.disabled = this.phase !== "syntax" || this.selectedClauseIdx === 0;
      this.btnSlideRight.disabled = this.phase !== "syntax" || this.selectedClauseIdx === count - 1;
      const line = this.getCurrentLine();
      const roleByTarget = /* @__PURE__ */ new Map();
      for (const c of line.clauses) {
        roleByTarget.set(c.svoIndex, c.role);
      }
      this.clauseTrack.innerHTML = "";
      this.currentClauses.forEach((clause, idx) => {
        const slot = document.createElement("div");
        slot.className = "clause-slot";
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "clause-tile";
        tile.textContent = clause.text;
        if (this.phase === "syntax" && idx === this.selectedClauseIdx) {
          tile.classList.add("selected");
        }
        if (clause.svoIndex === idx) {
          tile.classList.add("in-place");
        }
        if (this.phase === "syntax") {
          tile.addEventListener("pointerdown", (ev) => this.onClausePointerDown(ev, idx, tile));
        }
        slot.appendChild(tile);
        this.clauseTrack.appendChild(slot);
      });
      this.numberAxis.innerHTML = "";
      for (let i = 0; i < count; i++) {
        const stop = document.createElement("button");
        stop.type = "button";
        stop.className = "axis-stop";
        if (this.phase === "syntax" && i === this.selectedClauseIdx) {
          stop.classList.add("active-stop");
        }
        stop.innerHTML = `<span class="axis-pip">${i + 1}</span><span class="axis-role">${roleByTarget.get(i) ?? ""}</span>`;
        stop.addEventListener("click", () => {
          if (this.phase !== "syntax") return;
          if (i !== this.selectedClauseIdx) {
            this.moveClauseTo(this.selectedClauseIdx, i);
          }
        });
        this.numberAxis.appendChild(stop);
      }
      const sentence = this.phase === "syntax" ? this.currentClauses.map((c) => c.text).join(" ") : line.modernGloss;
      this.svoPreviewText.innerHTML = `Plain Order: <strong>${sentence}</strong>`;
    }
    onClausePointerDown(ev, idx, tileEl) {
      if (this.phase !== "syntax") return;
      ev.preventDefault();
      this.audio.unlockAndStartBgm();
      this.selectedClauseIdx = idx;
      this.dragClauseIdx = idx;
      this.dragStartX = ev.clientX;
      tileEl.classList.add("dragging");
      tileEl.setPointerCapture(ev.pointerId);
      const onMove = (moveEv) => {
        if (this.dragClauseIdx === null) return;
        const trackRect = this.clauseTrack.getBoundingClientRect();
        const relX = moveEv.clientX - trackRect.left;
        const slotW = trackRect.width / this.currentClauses.length;
        const targetIdx = Math.max(0, Math.min(this.currentClauses.length - 1, Math.floor(relX / slotW)));
        if (targetIdx !== this.dragClauseIdx) {
          this.moveClauseTo(this.dragClauseIdx, targetIdx);
          this.dragClauseIdx = targetIdx;
        }
      };
      const onUp = () => {
        tileEl.classList.remove("dragging");
        this.dragClauseIdx = null;
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        this.renderSyntaxTrack();
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      this.renderSyntaxTrack();
    }
    moveClauseTo(fromIdx, toIdx) {
      if (fromIdx === toIdx) return;
      const [moved] = this.currentClauses.splice(fromIdx, 1);
      this.currentClauses.splice(toIdx, 0, moved);
      this.selectedClauseIdx = toIdx;
      this.audio.play("parchmentSlide", { volume: 0.72, jitter: 0.06 });
      navigator.vibrate?.(10);
      this.renderSyntaxTrack();
      this.checkSyntaxSolved();
    }
    checkSyntaxSolved() {
      const solved = this.currentClauses.every((c, idx) => c.svoIndex === idx);
      if (!solved) return;
      this.phase = "rhythm";
      this.score += 120;
      this.audio.play("svoLock", { volume: 0.92 });
      this.renderer.pulseDeskGlow();
      navigator.vibrate?.(20);
      this.promptbook.classList.add("glow-lock");
      window.setTimeout(() => this.promptbook.classList.remove("glow-lock"), 700);
      this.phaseSyntaxCard.className = "phase-card completed";
      this.waxSealImg.classList.add("stamped");
      this.syntaxBadge.className = "phase-badge done";
      this.syntaxBadge.textContent = "Meaning Sealed!";
      this.phaseRhythmCard.className = "phase-card active";
      const line = this.getCurrentLine();
      if (line.trocheeFeet.length > 0) {
        this.rhythmMsg.textContent = "Tap the 5 stressed beats \u2014 watch for reversed DUM-da breaks!";
      } else {
        this.rhythmMsg.textContent = "Tap every stressed DUM beat along the 10-syllable strip.";
      }
      this.renderSyntaxTrack();
      this.renderRhythmStrip();
      this.updateHud();
    }
    renderRhythmStrip() {
      const line = this.getCurrentLine();
      const isInteractive = this.phase === "rhythm";
      const romans = ["I", "II", "III", "IV", "V"];
      this.rhythmFeet.innerHTML = "";
      for (let f = 0; f < 5; f++) {
        const footEl = document.createElement("div");
        footEl.className = "foot-group";
        const isTrocheeFoot = line.trocheeFeet.includes(f);
        const s0 = f * 2;
        const s1 = f * 2 + 1;
        const trocheeSpotted = isTrocheeFoot && this.tappedBeats.has(s0);
        if (trocheeSpotted) {
          footEl.classList.add("trochee-found");
        }
        const header = document.createElement("div");
        header.className = "foot-header";
        header.innerHTML = `<span>Foot ${romans[f]}</span><span class="foot-tag">${trocheeSpotted ? "TROCHEE" : ""}</span>`;
        footEl.appendChild(header);
        const pair = document.createElement("div");
        pair.className = "foot-pair";
        for (const sIdx of [s0, s1]) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "syllable-btn";
          btn.dataset.sylIdx = String(sIdx);
          btn.disabled = !isInteractive || this.tappedBeats.has(sIdx);
          const isHit = this.tappedBeats.has(sIdx);
          const isTrocheeStress = isTrocheeFoot && line.stresses[sIdx];
          let pipLabel = "\xB7";
          if (isHit) {
            if (isTrocheeStress) {
              btn.classList.add("trochee-hit");
              pipLabel = "\u26A1 DUM";
            } else {
              btn.classList.add("stressed-hit");
              pipLabel = "/ DUM";
            }
          } else if (this.phase === "line_complete") {
            pipLabel = "da";
          }
          btn.innerHTML = `<span>${line.syllables[sIdx]}</span><span class="beat-pip">${pipLabel}</span>`;
          btn.addEventListener("click", () => this.handleSyllableTap(sIdx, btn));
          pair.appendChild(btn);
        }
        footEl.appendChild(pair);
        this.rhythmFeet.appendChild(footEl);
      }
      this.rhythmCount.textContent = `${this.tappedBeats.size} / 5 DUM`;
    }
    highlightFocusedSyllable() {
      const buttons = this.rhythmFeet.querySelectorAll(".syllable-btn");
      buttons.forEach((b) => {
        const idx = Number(b.dataset.sylIdx);
        b.classList.toggle("pulse-now", idx === this.focusedSyllable);
      });
    }
    handleSyllableTap(sylIdx, btnEl) {
      if (this.phase !== "rhythm") return;
      if (this.tappedBeats.has(sylIdx)) return;
      this.audio.unlockAndStartBgm();
      const line = this.getCurrentLine();
      const targetBtn = btnEl ?? this.rhythmFeet.querySelector(`.syllable-btn[data-syl-idx="${sylIdx}"]`) ?? void 0;
      const rect = targetBtn?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.5;
      const cy = rect ? rect.top + rect.height * 0.5 : window.innerHeight * 0.65;
      if (line.stresses[sylIdx]) {
        this.tappedBeats.add(sylIdx);
        const footIdx = Math.floor(sylIdx / 2);
        const isTrochee = line.trocheeFeet.includes(footIdx);
        if (isTrochee) {
          this.trocheesSpotted++;
          this.score += 90;
          this.audio.play("trocheeSpark", { volume: 0.95 });
          this.renderer.spawnQuillEmbers(cx, cy, 30);
          navigator.vibrate?.([15, 25, 20]);
          this.rhythmMsg.className = "msg-trochee";
          this.rhythmMsg.textContent = `Trochaic Break on \u201C${line.syllables[sylIdx]}\u201D! Reversed beat sparks with turmoil!`;
        } else {
          this.score += 40;
          this.audio.play("beatDum", { volume: 0.85, rate: 0.96 + sylIdx / 10 * 0.14 });
          this.renderer.spawnBeatSparks(cx, cy, 12);
          navigator.vibrate?.(12);
          this.rhythmMsg.className = "msg-good";
          this.rhythmMsg.textContent = `Crisp DUM on \u201C${line.syllables[sylIdx]}\u201D \u2014 feel the iambic pulse.`;
        }
        this.renderRhythmStrip();
        this.updateHud();
        if (this.tappedBeats.size >= 5) {
          this.completeLine();
        }
      } else {
        this.offbeatTapsThisLine++;
        this.audio.play("lutePlink", { volume: 0.78, rate: 0.96 + Math.random() * 0.08 });
        if (targetBtn) {
          targetBtn.classList.remove("offbeat-shake");
          void targetBtn.offsetWidth;
          targetBtn.classList.add("offbeat-shake");
        }
        this.rhythmMsg.className = "";
        this.rhythmMsg.textContent = `Soft lute plink \u2014 \u201C${line.syllables[sylIdx]}\u201D is an unstressed \u2018da\u2019. Listen for the DUM.`;
      }
    }
    completeLine() {
      const line = this.getCurrentLine();
      this.phase = "line_complete";
      this.phaseRhythmCard.className = "phase-card completed";
      this.rhythmBadge.className = "phase-badge done";
      this.rhythmBadge.textContent = "Meter Mastered!";
      const earnedInkBonus = this.offbeatTapsThisLine <= 1;
      if (earnedInkBonus) {
        this.streak++;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        this.unlockedNotes++;
        const bonus = 150 + this.streak * 25;
        this.score += bonus;
        this.audio.play("inkSpill", { volume: 0.95 });
        const mRect = this.marginBox.getBoundingClientRect();
        this.renderer.spawnInkFlourish(mRect.left + mRect.width * 0.5, mRect.top + 36);
        this.renderer.pulseDeskGlow();
        this.marginBox.className = "margin-box unlocked";
        this.marginBox.innerHTML = `
        <span class="ink-bonus-tag">Ink-Spill Bonus +${bonus}</span>
        <div>${line.marginNote}</div>
      `;
      } else {
        this.streak = 0;
        this.score += 60;
        this.marginBox.className = "margin-box";
        this.marginBox.innerHTML = `
        <strong>Line Decoded!</strong>
        <div style="margin-top:4px;font-size:12.5px;color:#654c36;">${line.marginNote}</div>
      `;
      }
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        void saveState("lantern_pentameter_records", { bestScore: this.bestScore });
      }
      this.renderRhythmStrip();
      this.btnNext.disabled = false;
      this.updateHud();
    }
    advanceLine() {
      if (this.phase !== "line_complete") return;
      const act = ACTS[this.actIndex];
      if (this.lineIndex < act.lines.length - 1) {
        this.lineIndex++;
        this.audio.play("parchmentSlide", { volume: 0.75 });
        this.loadLine();
      } else {
        this.triggerActFinale();
      }
    }
    triggerActFinale() {
      this.phase = "act_finale";
      const act = ACTS[this.actIndex];
      this.audio.play("actFanfare", { volume: 0.95 });
      this.renderer.setFootlightBlaze(true);
      this.actFinaleTitle.textContent = `${act.roman} Mastered!`;
      this.actFinaleSub.textContent = `The golden footlights blaze up for \u201C${act.title}\u201D!`;
      this.finaleScore.textContent = String(this.score);
      this.finaleNotes.textContent = `${this.unlockedNotes}/${TOTAL_LINES}`;
      this.finaleStreak.textContent = String(this.bestStreak);
      if (this.actIndex < ACTS.length - 1) {
        this.btnNextAct.textContent = `Begin ${ACTS[this.actIndex + 1].roman}`;
      } else {
        this.btnNextAct.textContent = "Take Final Bow";
      }
      this.overlayAct.classList.add("visible");
    }
    advanceToNextAct() {
      this.overlayAct.classList.remove("visible");
      if (this.actIndex < ACTS.length - 1) {
        this.actIndex++;
        this.lineIndex = 0;
        this.renderer.setFootlightBlaze(false);
        this.audio.play("parchmentSlide", { volume: 0.8 });
        this.loadLine();
      } else {
        this.screen = "gameover";
        this.endScore.textContent = String(this.score);
        this.endNotes.textContent = `${this.unlockedNotes}/${TOTAL_LINES}`;
        this.endTrochees.textContent = String(this.trocheesSpotted);
        this.overlayGameover.classList.add("visible");
      }
    }
    applyHint() {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      if (this.phase === "syntax") {
        const wrongIdx = this.currentClauses.findIndex((c, idx) => c.svoIndex !== idx);
        if (wrongIdx >= 0) {
          const targetPos = this.currentClauses[wrongIdx].svoIndex;
          this.moveClauseTo(wrongIdx, targetPos);
        }
      } else if (this.phase === "rhythm") {
        const line = this.getCurrentLine();
        const nextStress = line.stresses.findIndex((isStressed, idx) => isStressed && !this.tappedBeats.has(idx));
        if (nextStress >= 0) {
          this.focusedSyllable = nextStress;
          this.highlightFocusedSyllable();
          this.audio.play("lutePlink", { volume: 0.65, rate: 1.25 });
          this.rhythmMsg.className = "";
          this.rhythmMsg.textContent = `Dramaturg\u2019s Cue: Listen closely to beat ${nextStress + 1} (\u201C${line.syllables[nextStress]}\u201D).`;
        }
      }
    }
    updateHud() {
      const act = ACTS[this.actIndex];
      this.hudAct.innerHTML = `<span class="accent">${act.roman}</span> \xB7 LINE ${this.lineIndex + 1}/${act.lines.length}`;
      this.hudScore.innerHTML = `SCORE <span class="accent">${this.score}</span>`;
      this.hudStreak.innerHTML = `INK STREAK <span class="accent">${this.streak}</span>`;
      this.hudStreak.classList.toggle("streak-hot", this.streak >= 2);
    }
    pollGamepad(dt) {
      this.padCooldown = Math.max(0, this.padCooldown - dt);
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = Array.from(pads).find((p) => p && p.connected);
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.lastPadButtons[idx];
      if (this.screen === "title" && (justPressed(0) || justPressed(9))) {
        this.startGame();
      } else if (this.screen === "gameover" && (justPressed(0) || justPressed(9))) {
        this.startGame();
      } else if (this.screen === "playing") {
        const axisX = pad.axes[0] ?? 0;
        const left = justPressed(14) || axisX < -0.6 && this.padCooldown <= 0;
        const right = justPressed(15) || axisX > 0.6 && this.padCooldown <= 0;
        if (this.phase === "act_finale" && justPressed(0)) {
          this.advanceToNextAct();
        } else if (this.phase === "line_complete" && justPressed(0)) {
          this.advanceLine();
        } else if (this.phase === "syntax") {
          if (left && this.selectedClauseIdx > 0) {
            this.moveClauseTo(this.selectedClauseIdx, this.selectedClauseIdx - 1);
            this.padCooldown = 0.22;
          } else if (right && this.selectedClauseIdx < this.currentClauses.length - 1) {
            this.moveClauseTo(this.selectedClauseIdx, this.selectedClauseIdx + 1);
            this.padCooldown = 0.22;
          } else if (justPressed(1)) {
            this.applyHint();
          }
        } else if (this.phase === "rhythm") {
          if (left) {
            this.focusedSyllable = (this.focusedSyllable + 9) % 10;
            this.highlightFocusedSyllable();
            this.padCooldown = 0.18;
          } else if (right) {
            this.focusedSyllable = (this.focusedSyllable + 1) % 10;
            this.highlightFocusedSyllable();
            this.padCooldown = 0.18;
          } else if (justPressed(0)) {
            this.handleSyllableTap(this.focusedSyllable);
          } else if (justPressed(1)) {
            this.applyHint();
          }
        }
      }
      this.lastPadButtons = pad.buttons.map((b) => b.pressed);
    }
    stepSimulation(dt) {
      if (this.paused) return;
      this.renderer.update(dt);
      this.pollGamepad(dt);
      if (this.screen === "playing" && this.phase === "rhythm") {
        this.rhythmPulseAccum += dt;
        if (this.rhythmPulseAccum >= 0.44) {
          this.rhythmPulseAccum -= 0.44;
          this.rhythmPulseIndex = (this.rhythmPulseIndex + 1) % 10;
          const buttons = this.rhythmFeet.querySelectorAll(".syllable-btn");
          buttons.forEach((b) => {
            const idx = Number(b.dataset.sylIdx);
            b.classList.toggle("pulse-now", idx === this.rhythmPulseIndex && !this.tappedBeats.has(idx));
          });
        }
      }
    }
    loop = (nowMs) => {
      const dt = Math.min(0.05, Math.max(1e-3, (nowMs - this.lastFrameMs) / 1e3));
      this.lastFrameMs = nowMs;
      this.stepSimulation(dt);
      this.renderer.render();
      this.rafId = window.requestAnimationFrame(this.loop);
    };
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        player: {
          actIndex: this.actIndex,
          lineIndex: this.lineIndex,
          phase: this.phase,
          streak: this.streak,
          bestStreak: this.bestStreak,
          unlockedNotes: this.unlockedNotes,
          totalNotes: TOTAL_LINES,
          trocheesSpotted: this.trocheesSpotted
        },
        paused: this.paused,
        muted: this.audio.isMuted()
      };
    }
    registerWindowHandle() {
      const self = this;
      const handle = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
          self.renderer.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startGame() {
          self.startGame();
        },
        solveCurrentPhaseForTest() {
          if (self.screen !== "playing") return;
          if (self.phase === "syntax") {
            self.currentClauses.sort((a, b) => a.svoIndex - b.svoIndex);
            self.checkSyntaxSolved();
          } else if (self.phase === "rhythm") {
            const line = self.getCurrentLine();
            line.stresses.forEach((isStressed, idx) => {
              if (isStressed && !self.tappedBeats.has(idx)) {
                self.handleSyllableTap(idx);
              }
            });
          } else if (self.phase === "line_complete") {
            self.advanceLine();
          } else if (self.phase === "act_finale") {
            self.advanceToNextAct();
          }
        }
      };
      window.game = handle;
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    new LanternPentameterGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvZGF0YS9hY3RzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zdGFnZVJlbmRlcmVyLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEFjdERhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBBQ1RTOiBBY3REYXRhW10gPSBbXG4gIHtcbiAgICBhY3ROdW1iZXI6IDEsXG4gICAgcm9tYW46ICdBQ1QgSScsXG4gICAgdGl0bGU6ICdUaGUgQ2FzZW1lbnQgJiBUaGUgSGVhcnRiZWF0JyxcbiAgICBzdWJ0aXRsZTogJ1VudGFuZ2xlIGludmVydGVkIEVsaXphYmV0aGFuIHN5bnRheCBhbmQgZmVlbCB0aGUgc3RlYWR5IGRhLURVTSBwdWxzZS4nLFxuICAgIGxpbmVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnMS0xJyxcbiAgICAgICAgYWN0TnVtYmVyOiAxLFxuICAgICAgICBsaW5lTnVtYmVyOiAxLFxuICAgICAgICBzb3VyY2VMYWJlbDogJ1Byb21wdGJvb2sgRm9sLiAxMiBcdTIwMTQgQmFsY29ueSBTY2VuZScsXG4gICAgICAgIG9yaWdpbmFsVGV4dDogJ0J1dCBzb2Z0LCB3aGF0IGxpZ2h0IHRocm91Z2ggeW9uZGVyIHdpbmRvdyBicmVha3M/JyxcbiAgICAgICAgbW9kZXJuR2xvc3M6ICdCdXQgc29mdCwgd2hhdCBsaWdodCBicmVha3MgdGhyb3VnaCB5b25kZXIgd2luZG93PycsXG4gICAgICAgIGNsYXVzZXM6IFtcbiAgICAgICAgICB7IGlkOiAnYzEnLCB0ZXh0OiAnQnV0IHNvZnQsJywgc3ZvSW5kZXg6IDAsIHJvbGU6ICdDdWUnIH0sXG4gICAgICAgICAgeyBpZDogJ2MyJywgdGV4dDogJ3doYXQgbGlnaHQnLCBzdm9JbmRleDogMSwgcm9sZTogJ1N1YmplY3QnIH0sXG4gICAgICAgICAgeyBpZDogJ2MzJywgdGV4dDogJ3Rocm91Z2ggeW9uZGVyIHdpbmRvdycsIHN2b0luZGV4OiAzLCByb2xlOiAnUGxhY2UnIH0sXG4gICAgICAgICAgeyBpZDogJ2M0JywgdGV4dDogJ2JyZWFrcz8nLCBzdm9JbmRleDogMiwgcm9sZTogJ1ZlcmInIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHN5bGxhYmxlczogWydCdXQnLCAnc29mdCwnLCAnd2hhdCcsICdsaWdodCcsICd0aHJvdWdoJywgJ3lvbi0nLCAnZGVyJywgJ3dpbi0nLCAnZG93JywgJ2JyZWFrcz8nXSxcbiAgICAgICAgc3RyZXNzZXM6IFtmYWxzZSwgdHJ1ZSwgZmFsc2UsIHRydWUsIGZhbHNlLCB0cnVlLCBmYWxzZSwgdHJ1ZSwgZmFsc2UsIHRydWVdLFxuICAgICAgICB0cm9jaGVlRmVldDogW10sXG4gICAgICAgIG1hcmdpbk5vdGU6XG4gICAgICAgICAgJ0RyYW1hdHVyZ1x1MjAxOXMgQ3VlOiBIb2xkIHRoZSBsYW50ZXJuIGxvdyBvbiBcIkJ1dCBzb2Z0XCIgXHUyMDE0IHRoZSBzdGVhZHkgZGEtRFVNIHB1bHNlIG1pbWljcyBhIHJhY2luZyBoZWFydCBzcHlpbmcgZGF3biBhdCB0aGUgY2FzZW1lbnQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnMS0yJyxcbiAgICAgICAgYWN0TnVtYmVyOiAxLFxuICAgICAgICBsaW5lTnVtYmVyOiAyLFxuICAgICAgICBzb3VyY2VMYWJlbDogJ1Byb21wdGJvb2sgRm9sLiAxOSBcdTIwMTQgSGFyYm9yIFNvbGlsb3F1eScsXG4gICAgICAgIG9yaWdpbmFsVGV4dDogJ0luIHNvb3RoLCBJIGtub3cgbm90IHdoeSBJIGFtIHNvIHNhZC4nLFxuICAgICAgICBtb2Rlcm5HbG9zczogJ0kga25vdyBub3Qgd2h5IEkgYW0gc28gc2FkLCBpbiBzb290aC4nLFxuICAgICAgICBjbGF1c2VzOiBbXG4gICAgICAgICAgeyBpZDogJ2MxJywgdGV4dDogJ0luIHNvb3RoLCcsIHN2b0luZGV4OiAzLCByb2xlOiAnQWR2ZXJiJyB9LFxuICAgICAgICAgIHsgaWQ6ICdjMicsIHRleHQ6ICdJJywgc3ZvSW5kZXg6IDAsIHJvbGU6ICdTdWJqZWN0JyB9LFxuICAgICAgICAgIHsgaWQ6ICdjMycsIHRleHQ6ICdrbm93IG5vdCcsIHN2b0luZGV4OiAxLCByb2xlOiAnVmVyYicgfSxcbiAgICAgICAgICB7IGlkOiAnYzQnLCB0ZXh0OiAnd2h5IEkgYW0gc28gc2FkLicsIHN2b0luZGV4OiAyLCByb2xlOiAnQ2xhdXNlJyB9LFxuICAgICAgICBdLFxuICAgICAgICBzeWxsYWJsZXM6IFsnSW4nLCAnc29vdGgsJywgJ0knLCAna25vdycsICdub3QnLCAnd2h5JywgJ0knLCAnYW0nLCAnc28nLCAnc2FkLiddLFxuICAgICAgICBzdHJlc3NlczogW2ZhbHNlLCB0cnVlLCBmYWxzZSwgdHJ1ZSwgZmFsc2UsIHRydWUsIGZhbHNlLCB0cnVlLCBmYWxzZSwgdHJ1ZV0sXG4gICAgICAgIHRyb2NoZWVGZWV0OiBbXSxcbiAgICAgICAgbWFyZ2luTm90ZTpcbiAgICAgICAgICAnU3RhZ2UgRGlyZWN0aW9uOiBcIkluIHNvb3RoXCIgbWVhbnMgXCJpbiB0cnV0aC5cIiBGcm9udGluZyBpdCBsZXRzIHRoZSBhY3RvciBleGhhbGUgYSB3ZWFyeSBzaWdoIGJlZm9yZSBjb25mZXNzaW5nIGFuIHVubmFtZWQgc29ycm93LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJzEtMycsXG4gICAgICAgIGFjdE51bWJlcjogMSxcbiAgICAgICAgbGluZU51bWJlcjogMyxcbiAgICAgICAgc291cmNlTGFiZWw6ICdQcm9tcHRib29rIEZvbC4gMjQgXHUyMDE0IFdhdGNobWFuXHUyMDE5cyBUb3dlcicsXG4gICAgICAgIG9yaWdpbmFsVGV4dDogJ0Z1bGwgYnJpZ2h0IHRoZSBsYW50ZXJuIHRocm91Z2ggdGhlIHRlbXBlc3Qgc2hpbmVzLicsXG4gICAgICAgIG1vZGVybkdsb3NzOiAnVGhlIGxhbnRlcm4gc2hpbmVzIGZ1bGwgYnJpZ2h0IHRocm91Z2ggdGhlIHRlbXBlc3QuJyxcbiAgICAgICAgY2xhdXNlczogW1xuICAgICAgICAgIHsgaWQ6ICdjMScsIHRleHQ6ICdGdWxsIGJyaWdodCcsIHN2b0luZGV4OiAyLCByb2xlOiAnTWFubmVyJyB9LFxuICAgICAgICAgIHsgaWQ6ICdjMicsIHRleHQ6ICd0aGUgbGFudGVybicsIHN2b0luZGV4OiAwLCByb2xlOiAnU3ViamVjdCcgfSxcbiAgICAgICAgICB7IGlkOiAnYzMnLCB0ZXh0OiAndGhyb3VnaCB0aGUgdGVtcGVzdCcsIHN2b0luZGV4OiAzLCByb2xlOiAnUGxhY2UnIH0sXG4gICAgICAgICAgeyBpZDogJ2M0JywgdGV4dDogJ3NoaW5lcy4nLCBzdm9JbmRleDogMSwgcm9sZTogJ1ZlcmInIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHN5bGxhYmxlczogWydGdWxsJywgJ2JyaWdodCcsICd0aGUnLCAnbGFuLScsICd0ZXJuJywgJ3Rocm91Z2gnLCAndGhlJywgJ3RlbS0nLCAncGVzdCcsICdzaGluZXMuJ10sXG4gICAgICAgIHN0cmVzc2VzOiBbZmFsc2UsIHRydWUsIGZhbHNlLCB0cnVlLCBmYWxzZSwgdHJ1ZSwgZmFsc2UsIHRydWUsIGZhbHNlLCB0cnVlXSxcbiAgICAgICAgdHJvY2hlZUZlZXQ6IFtdLFxuICAgICAgICBtYXJnaW5Ob3RlOlxuICAgICAgICAgICdDdWUgdGhlIFN0YWdlaGFuZDogU2F2aW5nIHRoZSB2ZXJiIFwic2hpbmVzXCIgZm9yIGJlYXQgMTAgaG9sZHMgdGhlIGdyb3VuZGxpbmdzIGluIHN1c3BlbnNlIHVudGlsIHRoZSBzdG9ybSBjbG91ZHMgcGFydC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgYWN0TnVtYmVyOiAyLFxuICAgIHJvbWFuOiAnQUNUIElJJyxcbiAgICB0aXRsZTogJ1RoZSBXaW50ZXIgQ3Jvd24nLFxuICAgIHN1YnRpdGxlOiAnU3BvdCBvcGVuaW5nIHRyb2NoYWljIGJyZWFrcyAoRFVNLWRhKSB0aGF0IGpvbHQgdGhlIG1ldGVyIHdpdGggdHVybW9pbC4nLFxuICAgIGxpbmVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnMi0xJyxcbiAgICAgICAgYWN0TnVtYmVyOiAyLFxuICAgICAgICBsaW5lTnVtYmVyOiAxLFxuICAgICAgICBzb3VyY2VMYWJlbDogJ1Byb21wdGJvb2sgRm9sLiA0MSBcdTIwMTQgVGhyb25lIFJvb20nLFxuICAgICAgICBvcmlnaW5hbFRleHQ6ICdOb3cgaXMgdGhlIHdpbnRlciBvZiBvdXIgZGlzY29udGVudC4nLFxuICAgICAgICBtb2Rlcm5HbG9zczogJ1RoZSB3aW50ZXIgb2Ygb3VyIGRpc2NvbnRlbnQgaXMgbm93LicsXG4gICAgICAgIGNsYXVzZXM6IFtcbiAgICAgICAgICB7IGlkOiAnYzEnLCB0ZXh0OiAnTm93Jywgc3ZvSW5kZXg6IDMsIHJvbGU6ICdUaW1lJyB9LFxuICAgICAgICAgIHsgaWQ6ICdjMicsIHRleHQ6ICdpcycsIHN2b0luZGV4OiAyLCByb2xlOiAnVmVyYicgfSxcbiAgICAgICAgICB7IGlkOiAnYzMnLCB0ZXh0OiAndGhlIHdpbnRlcicsIHN2b0luZGV4OiAwLCByb2xlOiAnU3ViamVjdCcgfSxcbiAgICAgICAgICB7IGlkOiAnYzQnLCB0ZXh0OiAnb2Ygb3VyIGRpc2NvbnRlbnQuJywgc3ZvSW5kZXg6IDEsIHJvbGU6ICdNb2RpZmllcicgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3lsbGFibGVzOiBbJ05vdycsICdpcycsICd0aGUnLCAnd2luLScsICd0ZXInLCAnb2YnLCAnb3VyJywgJ2Rpcy0nLCAnY29uLScsICd0ZW50LiddLFxuICAgICAgICBzdHJlc3NlczogW3RydWUsIGZhbHNlLCBmYWxzZSwgdHJ1ZSwgZmFsc2UsIHRydWUsIGZhbHNlLCB0cnVlLCBmYWxzZSwgdHJ1ZV0sXG4gICAgICAgIHRyb2NoZWVGZWV0OiBbMF0sXG4gICAgICAgIG1hcmdpbk5vdGU6XG4gICAgICAgICAgJ1Ryb2NoYWljIEpvbHQ6IEhhbW1lcmluZyBiZWF0IDEgb24gXCJOT1dcIiBpbnN0ZWFkIG9mIFwibm93IElTXCIgcGxhbnRzIHRoZSBhY3Rvclx1MjAxOXMgYm9vdCBvbiB0aGUgb2FrIHN0YWdlIFx1MjAxNCBwZWFjZSBmZWVscyBiaXR0ZXIgdG8gYSBzY2hlbWVyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJzItMicsXG4gICAgICAgIGFjdE51bWJlcjogMixcbiAgICAgICAgbGluZU51bWJlcjogMixcbiAgICAgICAgc291cmNlTGFiZWw6ICdQcm9tcHRib29rIEZvbC4gNDggXHUyMDE0IFVwcGVyIEdhbGxlcnknLFxuICAgICAgICBvcmlnaW5hbFRleHQ6ICdIYXJrISBGcm9tIHRoZSBzaGFkb3dzIGNvbGQgYSBkYWdnZXIgZmFsbHMuJyxcbiAgICAgICAgbW9kZXJuR2xvc3M6ICdIYXJrISBBIGRhZ2dlciBmYWxscyBmcm9tIHRoZSBzaGFkb3dzIGNvbGQuJyxcbiAgICAgICAgY2xhdXNlczogW1xuICAgICAgICAgIHsgaWQ6ICdjMScsIHRleHQ6ICdIYXJrIScsIHN2b0luZGV4OiAwLCByb2xlOiAnQ3VlJyB9LFxuICAgICAgICAgIHsgaWQ6ICdjMicsIHRleHQ6ICdGcm9tIHRoZSBzaGFkb3dzIGNvbGQnLCBzdm9JbmRleDogMywgcm9sZTogJ1BsYWNlJyB9LFxuICAgICAgICAgIHsgaWQ6ICdjMycsIHRleHQ6ICdhIGRhZ2dlcicsIHN2b0luZGV4OiAxLCByb2xlOiAnU3ViamVjdCcgfSxcbiAgICAgICAgICB7IGlkOiAnYzQnLCB0ZXh0OiAnZmFsbHMuJywgc3ZvSW5kZXg6IDIsIHJvbGU6ICdWZXJiJyB9LFxuICAgICAgICBdLFxuICAgICAgICBzeWxsYWJsZXM6IFsnSGFyayEnLCAnRnJvbScsICd0aGUnLCAnc2hhLScsICdkb3dzJywgJ2NvbGQnLCAnYScsICdkYWctJywgJ2dlcicsICdmYWxscy4nXSxcbiAgICAgICAgc3RyZXNzZXM6IFt0cnVlLCBmYWxzZSwgZmFsc2UsIHRydWUsIGZhbHNlLCB0cnVlLCBmYWxzZSwgdHJ1ZSwgZmFsc2UsIHRydWVdLFxuICAgICAgICB0cm9jaGVlRmVldDogWzBdLFxuICAgICAgICBtYXJnaW5Ob3RlOlxuICAgICAgICAgICdQcm9tcHRlclx1MjAxOXMgTm90ZTogVGhlIHJldmVyc2VkIFwiSEFSSyFcIiBjcmFja3MgdGhlIG1ldGVyIGxpa2Ugc3RlZWwgaGl0dGluZyB0aW1iZXIsIHNuYXBwaW5nIHRoZSBhdWRpZW5jZVx1MjAxOXMgZXllcyB0b3dhcmQgdGhlIHNoYWRvd3MuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnMi0zJyxcbiAgICAgICAgYWN0TnVtYmVyOiAyLFxuICAgICAgICBsaW5lTnVtYmVyOiAzLFxuICAgICAgICBzb3VyY2VMYWJlbDogJ1Byb21wdGJvb2sgRm9sLiA1NSBcdTIwMTQgQ291cnR5YXJkIEdhdGUnLFxuICAgICAgICBvcmlnaW5hbFRleHQ6ICdXZWFyeSBhdCBkdXNrIHRoZSByb3lhbCBlbnZveSByaWRlcy4nLFxuICAgICAgICBtb2Rlcm5HbG9zczogJ1RoZSByb3lhbCBlbnZveSByaWRlcyB3ZWFyeSBhdCBkdXNrLicsXG4gICAgICAgIGNsYXVzZXM6IFtcbiAgICAgICAgICB7IGlkOiAnYzEnLCB0ZXh0OiAnV2VhcnknLCBzdm9JbmRleDogMiwgcm9sZTogJ1N0YXRlJyB9LFxuICAgICAgICAgIHsgaWQ6ICdjMicsIHRleHQ6ICdhdCBkdXNrJywgc3ZvSW5kZXg6IDMsIHJvbGU6ICdUaW1lJyB9LFxuICAgICAgICAgIHsgaWQ6ICdjMycsIHRleHQ6ICd0aGUgcm95YWwgZW52b3knLCBzdm9JbmRleDogMCwgcm9sZTogJ1N1YmplY3QnIH0sXG4gICAgICAgICAgeyBpZDogJ2M0JywgdGV4dDogJ3JpZGVzLicsIHN2b0luZGV4OiAxLCByb2xlOiAnVmVyYicgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3lsbGFibGVzOiBbJ1dlYS0nLCAncnknLCAnYXQnLCAnZHVzaycsICd0aGUnLCAncm95LScsICdhbCcsICdlbi0nLCAndm95JywgJ3JpZGVzLiddLFxuICAgICAgICBzdHJlc3NlczogW3RydWUsIGZhbHNlLCBmYWxzZSwgdHJ1ZSwgZmFsc2UsIHRydWUsIGZhbHNlLCB0cnVlLCBmYWxzZSwgdHJ1ZV0sXG4gICAgICAgIHRyb2NoZWVGZWV0OiBbMF0sXG4gICAgICAgIG1hcmdpbk5vdGU6XG4gICAgICAgICAgJ0FjdG9yXHUyMDE5cyBCbG9ja2luZzogT3BlbmluZyB3aXRoIHRoZSB0cm9jaGVlIFwiV0VBLXJ5XCIgZHJvcHMgdGhlIG1lc3Nlbmdlclx1MjAxOXMgc2hvdWxkZXJzIGF0IG9uY2UsIGNvbnRyYXN0aW5nIGV4aGF1c3Rpb24gYWdhaW5zdCBzdGVhZHkgaG9vZmJlYXRzLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBhY3ROdW1iZXI6IDMsXG4gICAgcm9tYW46ICdBQ1QgSUlJJyxcbiAgICB0aXRsZTogJ1RoZSBUZW1wZXN0ICYgQ3VydGFpbiBDYWxsJyxcbiAgICBzdWJ0aXRsZTogJ01hc3RlciBtaWQtbGluZSBicmVha3MsIGZpdmUtcGFydCBzeW50YXgsIGFuZCB0aGUgZmluYWwgYmxhemluZyBjcmVzY2VuZG8uJyxcbiAgICBsaW5lczogW1xuICAgICAge1xuICAgICAgICBpZDogJzMtMScsXG4gICAgICAgIGFjdE51bWJlcjogMyxcbiAgICAgICAgbGluZU51bWJlcjogMSxcbiAgICAgICAgc291cmNlTGFiZWw6ICdQcm9tcHRib29rIEZvbC4gNzIgXHUyMDE0IFN0b3JtLVRvc3NlZCBTdGFnZScsXG4gICAgICAgIG9yaWdpbmFsVGV4dDogJ1RoZSBzdG9ybSBhd2FrZXM7IGZpZXJjZWx5IHRoZSByYWZ0ZXJzIGdyb2FuLicsXG4gICAgICAgIG1vZGVybkdsb3NzOiAnVGhlIHN0b3JtIGF3YWtlczsgdGhlIHJhZnRlcnMgZ3JvYW4gZmllcmNlbHkuJyxcbiAgICAgICAgY2xhdXNlczogW1xuICAgICAgICAgIHsgaWQ6ICdjMScsIHRleHQ6ICdUaGUgc3Rvcm0gYXdha2VzOycsIHN2b0luZGV4OiAwLCByb2xlOiAnQ2xhdXNlIEknIH0sXG4gICAgICAgICAgeyBpZDogJ2MyJywgdGV4dDogJ2ZpZXJjZWx5Jywgc3ZvSW5kZXg6IDMsIHJvbGU6ICdNYW5uZXInIH0sXG4gICAgICAgICAgeyBpZDogJ2MzJywgdGV4dDogJ3RoZSByYWZ0ZXJzJywgc3ZvSW5kZXg6IDEsIHJvbGU6ICdTdWJqZWN0JyB9LFxuICAgICAgICAgIHsgaWQ6ICdjNCcsIHRleHQ6ICdncm9hbi4nLCBzdm9JbmRleDogMiwgcm9sZTogJ1ZlcmInIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHN5bGxhYmxlczogWydUaGUnLCAnc3Rvcm0nLCAnYS0nLCAnd2FrZXM7JywgJ2ZpZXJjZS0nLCAnbHknLCAndGhlJywgJ3JhZi0nLCAndGVycycsICdncm9hbi4nXSxcbiAgICAgICAgc3RyZXNzZXM6IFtmYWxzZSwgdHJ1ZSwgZmFsc2UsIHRydWUsIHRydWUsIGZhbHNlLCBmYWxzZSwgdHJ1ZSwgZmFsc2UsIHRydWVdLFxuICAgICAgICB0cm9jaGVlRmVldDogWzJdLFxuICAgICAgICBtYXJnaW5Ob3RlOlxuICAgICAgICAgICdNaWQtTGluZSBDYWVzdXJhOiBSZXZlcnNpbmcgRm9vdCBJSUkgb24gXCJGSUVSQ0UtbHlcIiByaWdodCBhZnRlciB0aGUgc2VtaWNvbG9uIGVjaG9lcyB0aHVuZGVyIGNyYWNraW5nIGFjcm9zcyB0aGUgR2xvYmVcdTIwMTlzIHRpbWJlciByb29mLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJzMtMicsXG4gICAgICAgIGFjdE51bWJlcjogMyxcbiAgICAgICAgbGluZU51bWJlcjogMixcbiAgICAgICAgc291cmNlTGFiZWw6ICdQcm9tcHRib29rIEZvbC4gODEgXHUyMDE0IFRvcmNobGl0IE9hdGgnLFxuICAgICAgICBvcmlnaW5hbFRleHQ6ICdNeSB2b3cgSSBrZWVwOyB0cmVtYmxpbmcsIHRoZSBzaGFkb3dzIGZsZWUuJyxcbiAgICAgICAgbW9kZXJuR2xvc3M6ICdJIGtlZXAgbXkgdm93OyB0aGUgc2hhZG93cyBmbGVlIHRyZW1ibGluZy4nLFxuICAgICAgICBjbGF1c2VzOiBbXG4gICAgICAgICAgeyBpZDogJ2MxJywgdGV4dDogJ015IHZvdycsIHN2b0luZGV4OiAxLCByb2xlOiAnT2JqZWN0JyB9LFxuICAgICAgICAgIHsgaWQ6ICdjMicsIHRleHQ6ICdJIGtlZXA7Jywgc3ZvSW5kZXg6IDAsIHJvbGU6ICdTdWJqK1ZlcmInIH0sXG4gICAgICAgICAgeyBpZDogJ2MzJywgdGV4dDogJ3RyZW1ibGluZywnLCBzdm9JbmRleDogNCwgcm9sZTogJ01hbm5lcicgfSxcbiAgICAgICAgICB7IGlkOiAnYzQnLCB0ZXh0OiAndGhlIHNoYWRvd3MnLCBzdm9JbmRleDogMiwgcm9sZTogJ1N1YmplY3QnIH0sXG4gICAgICAgICAgeyBpZDogJ2M1JywgdGV4dDogJ2ZsZWUuJywgc3ZvSW5kZXg6IDMsIHJvbGU6ICdWZXJiJyB9LFxuICAgICAgICBdLFxuICAgICAgICBzeWxsYWJsZXM6IFsnTXknLCAndm93JywgJ0knLCAna2VlcDsnLCAndHJlbS0nLCAnYmxpbmcsJywgJ3RoZScsICdzaGEtJywgJ2Rvd3MnLCAnZmxlZS4nXSxcbiAgICAgICAgc3RyZXNzZXM6IFtmYWxzZSwgdHJ1ZSwgZmFsc2UsIHRydWUsIHRydWUsIGZhbHNlLCBmYWxzZSwgdHJ1ZSwgZmFsc2UsIHRydWVdLFxuICAgICAgICB0cm9jaGVlRmVldDogWzJdLFxuICAgICAgICBtYXJnaW5Ob3RlOlxuICAgICAgICAgICdEb3VibGUgSW52ZXJzaW9uOiBGbGlwcGluZyBib3RoIHRoZSBzeW50YXggKFwiTXkgdm93IEkga2VlcFwiKSBhbmQgRm9vdCBJSUkgKFwiVFJFTS1ibGluZ1wiKSB0dXJucyBhIGh1c2hlZCBvYXRoIGludG8gYSBkZWZpYW50IHN0YWdlIGNsaW1heC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICczLTMnLFxuICAgICAgICBhY3ROdW1iZXI6IDMsXG4gICAgICAgIGxpbmVOdW1iZXI6IDMsXG4gICAgICAgIHNvdXJjZUxhYmVsOiAnUHJvbXB0Ym9vayBGb2wuIDk2IFx1MjAxNCBHcmFuZCBFcGlsb2d1ZScsXG4gICAgICAgIG9yaWdpbmFsVGV4dDogJ0JsYXplIG5vdywgTyBsYW1wcyBcdTIwMTQgZ29sZGVuIHRoZSBjdXJ0YWluIGdsZWFtcyEnLFxuICAgICAgICBtb2Rlcm5HbG9zczogJ08gbGFtcHMsIGJsYXplIG5vdyBcdTIwMTQgdGhlIGN1cnRhaW4gZ2xlYW1zIGdvbGRlbiEnLFxuICAgICAgICBjbGF1c2VzOiBbXG4gICAgICAgICAgeyBpZDogJ2MxJywgdGV4dDogJ0JsYXplIG5vdywnLCBzdm9JbmRleDogMSwgcm9sZTogJ1ZlcmInIH0sXG4gICAgICAgICAgeyBpZDogJ2MyJywgdGV4dDogJ08gbGFtcHMgXHUyMDE0Jywgc3ZvSW5kZXg6IDAsIHJvbGU6ICdBZGRyZXNzJyB9LFxuICAgICAgICAgIHsgaWQ6ICdjMycsIHRleHQ6ICdnb2xkZW4nLCBzdm9JbmRleDogNCwgcm9sZTogJ01hbm5lcicgfSxcbiAgICAgICAgICB7IGlkOiAnYzQnLCB0ZXh0OiAndGhlIGN1cnRhaW4nLCBzdm9JbmRleDogMiwgcm9sZTogJ1N1YmplY3QnIH0sXG4gICAgICAgICAgeyBpZDogJ2M1JywgdGV4dDogJ2dsZWFtcyEnLCBzdm9JbmRleDogMywgcm9sZTogJ1ZlcmInIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHN5bGxhYmxlczogWydCbGF6ZScsICdub3csJywgJ08nLCAnbGFtcHNcdTIwMTQnLCAnZ29sLScsICdkZW4nLCAndGhlJywgJ2N1ci0nLCAndGFpbicsICdnbGVhbXMhJ10sXG4gICAgICAgIHN0cmVzc2VzOiBbdHJ1ZSwgZmFsc2UsIGZhbHNlLCB0cnVlLCB0cnVlLCBmYWxzZSwgZmFsc2UsIHRydWUsIGZhbHNlLCB0cnVlXSxcbiAgICAgICAgdHJvY2hlZUZlZXQ6IFswLCAyXSxcbiAgICAgICAgbWFyZ2luTm90ZTpcbiAgICAgICAgICAnTWFzdGVyIERyYW1hdHVyZ1x1MjAxOXMgRmluYWxlOiBUd2luIHRyb2NoYWljIGJyZWFrcyBvbiBcIkJMQVpFIG5vd1wiIGFuZCBcIkdPTC1kZW5cIiBpZ25pdGUgZXZlcnkgZm9vdGxpZ2h0IGFuZCBicmluZyB0aGUgZW50aXJlIEdsb2JlIHRvIGl0cyBmZWV0LicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVE9UQUxfTElORVMgPSBBQ1RTLnJlZHVjZSgoYWNjLCBhY3QpID0+IGFjYyArIGFjdC5saW5lcy5sZW5ndGgsIDApO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2x1dGVQbGluaydcbiAgfCAnYmVhdER1bSdcbiAgfCAndHJvY2hlZVNwYXJrJ1xuICB8ICdwYXJjaG1lbnRTbGlkZSdcbiAgfCAnc3ZvTG9jaydcbiAgfCAnaW5rU3BpbGwnXG4gIHwgJ2FjdEZhbmZhcmUnO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9nbG9iZV9sdXRlX2JnbS5tcDMnLFxuICBsdXRlUGxpbms6ICdhc3NldHMvYXVkaW8vc2Z4X2x1dGVfcGxpbmsud2F2JyxcbiAgYmVhdER1bTogJ2Fzc2V0cy9hdWRpby9zZnhfYmVhdF9kdW0ud2F2JyxcbiAgdHJvY2hlZVNwYXJrOiAnYXNzZXRzL2F1ZGlvL3NmeF90cm9jaGVlX3NwYXJrLndhdicsXG4gIHBhcmNobWVudFNsaWRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXJjaG1lbnRfc2xpZGUud2F2JyxcbiAgc3ZvTG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfc3ZvX2xvY2sud2F2JyxcbiAgaW5rU3BpbGw6ICdhc3NldHMvYXVkaW8vc2Z4X2lua19zcGlsbC53YXYnLFxuICBhY3RGYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL3NmeF9hY3RfZmFuZmFyZS53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIFRoZWF0ZXJBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuODUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2xhbnRlcm5fcGVudGFtZXRlcl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoVFJBQ0tTKTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB2b2lkIHRoaXMucHJlbG9hZCgpLnRoZW4oKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoc2Z4OiBTZnhOYW1lLCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KHNmeCwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC45LFxuICAgICAgcmF0ZTogb3B0cz8ucmF0ZSA/PyAxLFxuICAgICAgaml0dGVyOiBvcHRzPy5qaXR0ZXIgPz8gMC4wMyxcbiAgICB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQgJiYgdGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDM1MCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImludGVyZmFjZSBFbWJlclBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGh1ZTogbnVtYmVyO1xuICBraW5kOiAnZW1iZXInIHwgJ2luaycgfCAnZ29sZCcgfCAnZHVzdCc7XG59XG5cbmV4cG9ydCBjbGFzcyBTdGFnZVJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICBwcml2YXRlIGJnSW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGxhbnRlcm5JbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgcXVpbGxJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgZm9vdGxpZ2h0SW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuXG4gIHByaXZhdGUgcGFydGljbGVzOiBFbWJlclBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBmb290bGlnaHRCbGF6ZSA9IDA7XG4gIHByaXZhdGUgZm9vdGxpZ2h0VGFyZ2V0ID0gMC4yMjtcbiAgcHJpdmF0ZSBkZXNrR2xvd1B1bHNlID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgdGhpcy5iZ0ltZyA9IHRoaXMubG9hZEltZygnYXNzZXRzL2JhY2tncm91bmRzL3N0YWdlX2Rlc2sucG5nJyk7XG4gICAgdGhpcy5sYW50ZXJuSW1nID0gdGhpcy5sb2FkSW1nKCdhc3NldHMvc3ByaXRlcy9sYW50ZXJuLnBuZycpO1xuICAgIHRoaXMucXVpbGxJbWcgPSB0aGlzLmxvYWRJbWcoJ2Fzc2V0cy9zcHJpdGVzL3F1aWxsX2lua3dlbGwucG5nJyk7XG4gICAgdGhpcy5mb290bGlnaHRJbWcgPSB0aGlzLmxvYWRJbWcoJ2Fzc2V0cy9zcHJpdGVzL2Zvb3RsaWdodC5wbmcnKTtcblxuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5zZWVkRHVzdE1vdGVzKCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRJbWcoc3JjOiBzdHJpbmcpOiBIVE1MSW1hZ2VFbGVtZW50IHtcbiAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICBpbWcuc3JjID0gc3JjO1xuICAgIHJldHVybiBpbWc7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyNDAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VlZER1c3RNb3RlcygpOiB2b2lkIHtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB0aGlzLndpZHRoLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogdGhpcy5oZWlnaHQsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgdnk6IC00IC0gTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgICBsaWZlOiBNYXRoLnJhbmRvbSgpICogNixcbiAgICAgICAgbWF4TGlmZTogNSArIE1hdGgucmFuZG9tKCkgKiA1LFxuICAgICAgICBzaXplOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICBodWU6IDM4ICsgTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgICBraW5kOiAnZHVzdCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBzZXRGb290bGlnaHRCbGF6ZShhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmZvb3RsaWdodFRhcmdldCA9IGFjdGl2ZSA/IDEuMCA6IDAuMjI7XG4gICAgaWYgKGFjdGl2ZSkge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1NTsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGZ4ID0gKDAuMSArIE1hdGgucmFuZG9tKCkgKiAwLjgpICogdGhpcy53aWR0aDtcbiAgICAgICAgY29uc3QgZnkgPSB0aGlzLmhlaWdodCAtIDE2IC0gTWF0aC5yYW5kb20oKSAqIDI2O1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBmeCxcbiAgICAgICAgICB5OiBmeSxcbiAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNzUsXG4gICAgICAgICAgdnk6IC05MCAtIE1hdGgucmFuZG9tKCkgKiAxOTAsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAxLjEgKyBNYXRoLnJhbmRvbSgpICogMS40LFxuICAgICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiA0LjUsXG4gICAgICAgICAgaHVlOiAzNiArIE1hdGgucmFuZG9tKCkgKiAxOCxcbiAgICAgICAgICBraW5kOiAnZ29sZCcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1bHNlRGVza0dsb3coKTogdm9pZCB7XG4gICAgdGhpcy5kZXNrR2xvd1B1bHNlID0gMS4wO1xuICB9XG5cbiAgLyoqIEJ1cnN0IHRpbnkgcXVpbGwgc3BhcmsgZW1iZXJzIG9mZiBhIHRyb2NoYWljIGJlYXQgbGV0dGVyICovXG4gIHNwYXduUXVpbGxFbWJlcnMoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50ID0gMjYpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gLU1hdGguUEkgKiAwLjg1ICsgTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAwLjcgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxLjQ7XG4gICAgICBjb25zdCBzcGVlZCA9IDU1ICsgTWF0aC5yYW5kb20oKSAqIDE3NTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiB4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjgsXG4gICAgICAgIHk6IHkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAzNSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjY1LFxuICAgICAgICBzaXplOiAyICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgaHVlOiAxNiArIE1hdGgucmFuZG9tKCkgKiAzMCxcbiAgICAgICAga2luZDogJ2VtYmVyJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8qKiBXYXJtIGFtYmVyIGJ1cnN0IG9uIHN0cmVzc2VkIGlhbWJpYyBEVU0gYmVhdCAqL1xuICBzcGF3bkJlYXRTcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50ID0gMTIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BlZWQgPSAzNSArIE1hdGgucmFuZG9tKCkgKiA4NTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDIwLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQgKyBNYXRoLnJhbmRvbSgpICogMC40LFxuICAgICAgICBzaXplOiAxLjggKyBNYXRoLnJhbmRvbSgpICogMi42LFxuICAgICAgICBodWU6IDQwICsgTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgICBraW5kOiAnZ29sZCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICAvKiogSW5rLXNwaWxsIGZsb3VyaXNoIHNwYXJrbGVzIG5lYXIgdGhlIG1hcmdpbiBub3RlICovXG4gIHNwYXduSW5rRmxvdXJpc2goeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDIwOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BlZWQgPSAzMCArIE1hdGgucmFuZG9tKCkgKiAxMDU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAxNSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41ICsgTWF0aC5yYW5kb20oKSAqIDAuNTUsXG4gICAgICAgIHNpemU6IDIgKyBNYXRoLnJhbmRvbSgpICogMy4yLFxuICAgICAgICBodWU6IGkgJSAzID09PSAwID8gNDQgOiAyNjUsXG4gICAgICAgIGtpbmQ6IGkgJSAzID09PSAwID8gJ2dvbGQnIDogJ2luaycsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjA1KTtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZER0O1xuICAgIHRoaXMuZm9vdGxpZ2h0QmxhemUgKz0gKHRoaXMuZm9vdGxpZ2h0VGFyZ2V0IC0gdGhpcy5mb290bGlnaHRCbGF6ZSkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA0LjUpO1xuICAgIHRoaXMuZGVza0dsb3dQdWxzZSA9IE1hdGgubWF4KDAsIHRoaXMuZGVza0dsb3dQdWxzZSAtIGNsYW1wZWREdCAqIDEuOCk7XG5cbiAgICAvLyBDb250aW51b3VzIHJpc2luZyBlbWJlcnMgd2hlbiBmb290bGlnaHRzIGFyZSBibGF6aW5nXG4gICAgaWYgKHRoaXMuZm9vdGxpZ2h0QmxhemUgPiAwLjY1ICYmIE1hdGgucmFuZG9tKCkgPCBjbGFtcGVkRHQgKiAyMikge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6ICgwLjEyICsgTWF0aC5yYW5kb20oKSAqIDAuNzYpICogdGhpcy53aWR0aCxcbiAgICAgICAgeTogdGhpcy5oZWlnaHQgLSAyMCxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM1LFxuICAgICAgICB2eTogLTcwIC0gTWF0aC5yYW5kb20oKSAqIDEyMCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMS4xICsgTWF0aC5yYW5kb20oKSAqIDEuMSxcbiAgICAgICAgc2l6ZTogMiArIE1hdGgucmFuZG9tKCkgKiAzLjIsXG4gICAgICAgIGh1ZTogMzUgKyBNYXRoLnJhbmRvbSgpICogMTgsXG4gICAgICAgIGtpbmQ6ICdnb2xkJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGNsYW1wZWREdDtcbiAgICAgIGlmIChwLmtpbmQgPT09ICdkdXN0Jykge1xuICAgICAgICBwLnggKz0gKHAudnggKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAwLjggKyBpKSAqIDUpICogY2xhbXBlZER0O1xuICAgICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWREdDtcbiAgICAgICAgaWYgKHAueSA8IC0xMiB8fCBwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgICAgcC54ID0gTWF0aC5yYW5kb20oKSAqIHRoaXMud2lkdGg7XG4gICAgICAgICAgcC55ID0gdGhpcy5oZWlnaHQgKyA4O1xuICAgICAgICAgIHAubGlmZSA9IDA7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAueCArPSBwLnZ4ICogY2xhbXBlZER0O1xuICAgICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWREdDtcbiAgICAgICAgaWYgKHAua2luZCA9PT0gJ2VtYmVyJykge1xuICAgICAgICAgIHAudnkgKz0gMTIwICogY2xhbXBlZER0O1xuICAgICAgICAgIHAudnggKj0gMC45NztcbiAgICAgICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdnb2xkJykge1xuICAgICAgICAgIHAudnkgKz0gMjAgKiBjbGFtcGVkRHQ7XG4gICAgICAgICAgcC52eCAqPSAwLjk4O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHAudnkgKz0gNjUgKiBjbGFtcGVkRHQ7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDYXAgcGFydGljbGUgY291bnQgZm9yIG1vYmlsZSBzbW9vdGhuZXNzXG4gICAgaWYgKHRoaXMucGFydGljbGVzLmxlbmd0aCA+IDE4MCkge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKDI0LCB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxODApO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG5cbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gMS4gRGFyayBvYWsgc3RhZ2UgZGVzayBiYWNrZ3JvdW5kIChjb3Zlci1maXQpXG4gICAgaWYgKHRoaXMuYmdJbWcuY29tcGxldGUgJiYgdGhpcy5iZ0ltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KHcgLyB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCwgaCAvIHRoaXMuYmdJbWcubmF0dXJhbEhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IHRoaXMuYmdJbWcubmF0dXJhbFdpZHRoICogc2NhbGU7XG4gICAgICBjb25zdCBkaCA9IHRoaXMuYmdJbWcubmF0dXJhbEhlaWdodCAqIHNjYWxlO1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1nLCAodyAtIGR3KSAqIDAuNSwgKGggLSBkaCkgKiAwLjUsIGR3LCBkaCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuNSwgaCAqIDAuNCwgNDAsIHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWF4KHcsIGgpICogMC43NSk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzNhMjIxMycpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMxNDBhMDUnKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIDIuIEZsaWNrZXJpbmcgd2FybSBsYW50ZXJuIGxpZ2h0IHBvb2xzIGluIHVwcGVyIGNvcm5lcnNcbiAgICBjb25zdCBmbGlja2VyQSA9IDAuODggKyBNYXRoLnNpbih0aGlzLnRpbWUgKiA0LjcpICogMC4wNiArIE1hdGguc2luKHRoaXMudGltZSAqIDExLjMpICogMC4wNDtcbiAgICBjb25zdCBmbGlja2VyQiA9IDAuODggKyBNYXRoLmNvcyh0aGlzLnRpbWUgKiA1LjIpICogMC4wNiArIE1hdGguc2luKHRoaXMudGltZSAqIDkuNykgKiAwLjA0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ3NjcmVlbic7XG5cbiAgICBjb25zdCBsZWZ0R2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC4xLCBoICogMC4xLCAxMCwgdyAqIDAuMSwgaCAqIDAuMSwgTWF0aC5tYXgodywgaCkgKiAwLjQyKTtcbiAgICBsZWZ0R2xvdy5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAxOTgsIDkyLCAkezAuMzIgKiBmbGlja2VyQX0pYCk7XG4gICAgbGVmdEdsb3cuYWRkQ29sb3JTdG9wKDAuNDUsIGByZ2JhKDIzNSwgMTM0LCA0MiwgJHswLjE0ICogZmxpY2tlckF9KWApO1xuICAgIGxlZnRHbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgyMzUsIDEzNCwgNDIsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGxlZnRHbG93O1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGNvbnN0IHJpZ2h0R2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC45LCBoICogMC4xLCAxMCwgdyAqIDAuOSwgaCAqIDAuMSwgTWF0aC5tYXgodywgaCkgKiAwLjQyKTtcbiAgICByaWdodEdsb3cuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI1NSwgMTk4LCA5MiwgJHswLjMyICogZmxpY2tlckJ9KWApO1xuICAgIHJpZ2h0R2xvdy5hZGRDb2xvclN0b3AoMC40NSwgYHJnYmEoMjM1LCAxMzQsIDQyLCAkezAuMTQgKiBmbGlja2VyQn0pYCk7XG4gICAgcmlnaHRHbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgyMzUsIDEzNCwgNDIsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHJpZ2h0R2xvdztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBDZW50ZXIgcGFyY2htZW50IGdsb3cgcHVsc2Ugd2hlbiBsb2NraW5nIFNWTyBvciBjb21wbGV0aW5nIGEgbGluZVxuICAgIGlmICh0aGlzLmRlc2tHbG93UHVsc2UgPiAwLjAxKSB7XG4gICAgICBjb25zdCBjZW50ZXJHbG93ID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjUsIGggKiAwLjUsIDMwLCB3ICogMC41LCBoICogMC41LCB3ICogMC40NSk7XG4gICAgICBjZW50ZXJHbG93LmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDIxNSwgMTIwLCAkezAuMjggKiB0aGlzLmRlc2tHbG93UHVsc2V9KWApO1xuICAgICAgY2VudGVyR2xvdy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAxODAsIDYwLCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGNlbnRlckdsb3c7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAzLiBEZWNvcmF0aXZlIHNpZGUgZGVzayBwcm9wcyBvbiB3aWRlciBzY3JlZW5zIChsYW50ZXJuICYgcXVpbGwvaW5rd2VsbClcbiAgICBpZiAodyA+PSA5NjApIHtcbiAgICAgIGNvbnN0IHByb3BTaXplID0gTWF0aC5taW4oMTA4LCB3ICogMC4wODUpO1xuICAgICAgaWYgKHRoaXMubGFudGVybkltZy5jb21wbGV0ZSAmJiB0aGlzLmxhbnRlcm5JbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiAxLjkpICogMjtcbiAgICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmxhbnRlcm5JbWcsIDE4LCBoICogMC41IC0gcHJvcFNpemUgKiAwLjY1ICsgYm9iLCBwcm9wU2l6ZSwgcHJvcFNpemUpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMucXVpbGxJbWcuY29tcGxldGUgJiYgdGhpcy5xdWlsbEltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5xdWlsbEltZywgdyAtIHByb3BTaXplIC0gMTgsIGggKiAwLjU2IC0gcHJvcFNpemUgKiAwLjUsIHByb3BTaXplLCBwcm9wU2l6ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gR29sZGVuIEZvb3RsaWdodHMgYWxvbmcgdGhlIGJvdHRvbSBvZiB0aGUgc3RhZ2UgZGVza1xuICAgIGNvbnN0IGxpZ2h0Q291bnQgPSB3IDwgNjQwID8gMyA6IDU7XG4gICAgY29uc3QgZm9vdFNpemUgPSB3IDwgNjQwID8gNDQgOiBoIDwgNTAwID8gNDIgOiA2MjtcbiAgICBjb25zdCBzcGFuID0gdyAqIDAuNzI7XG4gICAgY29uc3Qgc3RhcnRYID0gKHcgLSBzcGFuKSAqIDAuNTtcbiAgICBjb25zdCBzdGVwID0gbGlnaHRDb3VudCA+IDEgPyBzcGFuIC8gKGxpZ2h0Q291bnQgLSAxKSA6IDA7XG4gICAgY29uc3QgZm9vdFkgPSBoIC0gZm9vdFNpemUgKiAwLjc4O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ3NjcmVlbic7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsaWdodENvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGN4ID0gc3RhcnRYICsgaSAqIHN0ZXA7XG4gICAgICBjb25zdCBwaGFzZUZsaWNrZXIgPSAwLjkgKyBNYXRoLnNpbih0aGlzLnRpbWUgKiA2LjMgKyBpICogMS43KSAqIDAuMTtcbiAgICAgIGNvbnN0IGludGVuc2l0eSA9IHRoaXMuZm9vdGxpZ2h0QmxhemUgKiBwaGFzZUZsaWNrZXI7XG5cbiAgICAgIC8vIFVwd2FyZCBnb2xkZW4gdm9sdW1ldHJpYyBiZWFtXG4gICAgICBjb25zdCBiZWFtSCA9ICg5MCArIDI2MCAqIGludGVuc2l0eSkgKiAoaCAvIDcyMCk7XG4gICAgICBjb25zdCBiZWFtVyA9ICg1NSArIDExNSAqIGludGVuc2l0eSk7XG4gICAgICBjb25zdCBiZWFtR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgaCAtIDgsIDYsIGN4LCBoIC0gYmVhbUggKiAwLjM1LCBiZWFtSCk7XG4gICAgICBiZWFtR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAyMjQsIDEzMCwgJHswLjQyICsgMC41MiAqIGludGVuc2l0eX0pYCk7XG4gICAgICBiZWFtR3JhZC5hZGRDb2xvclN0b3AoMC40LCBgcmdiYSgyNDgsIDE3NCwgNTgsICR7MC4xNCArIDAuMzQgKiBpbnRlbnNpdHl9KWApO1xuICAgICAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI0OCwgMTUwLCAzMCwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBiZWFtR3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggLSBiZWFtVyAqIDAuMzIsIGgpO1xuICAgICAgY3R4LmxpbmVUbyhjeCAtIGJlYW1XLCBoIC0gYmVhbUgpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIGJlYW1XLCBoIC0gYmVhbUgpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIGJlYW1XICogMC4zMiwgaCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgaWYgKHRoaXMuZm9vdGxpZ2h0SW1nLmNvbXBsZXRlICYmIHRoaXMuZm9vdGxpZ2h0SW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbGlnaHRDb3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGN4ID0gc3RhcnRYICsgaSAqIHN0ZXA7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5mb290bGlnaHRJbWcsIGN4IC0gZm9vdFNpemUgKiAwLjUsIGZvb3RZLCBmb290U2l6ZSwgZm9vdFNpemUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIFBhcnRpY2xlcyAoZHVzdCBtb3RlcywgcXVpbGwgc3BhcmsgZW1iZXJzLCBpbmsgZmxvdXJpc2hlcywgZ29sZGVuIGZpbmFsZSBzcGFya3MpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IHQgPSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBjb25zdCBhbHBoYSA9IHAua2luZCA9PT0gJ2R1c3QnID8gTWF0aC5zaW4odCAqIE1hdGguUEkpICogMC40MiA6ICgxIC0gdCk7XG4gICAgICBpZiAoYWxwaGEgPD0gMC4wMSkgY29udGludWU7XG5cbiAgICAgIGlmIChwLmtpbmQgPT09ICdpbmsnKSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSg0OCwgMjgsIDU2LCAke2FscGhhICogMC44NX0pYDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHAueCwgcC55LCBwLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgICAgIGNvbnN0IHIgPSBwLnNpemUgKiAocC5raW5kID09PSAnZW1iZXInID8gMS41IC0gdCAqIDAuNiA6IDEpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHAueCwgcC55LCAwLjIsIHAueCwgcC55LCByICogMi40KTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgYGhzbGEoJHtwLmh1ZX0sIDEwMCUsIDc4JSwgJHthbHBoYX0pYCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgYGhzbGEoJHtwLmh1ZSAtIDEwfSwgOTUlLCA1NCUsICR7YWxwaGEgKiAwLjc1fSlgKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgYGhzbGEoJHtwLmh1ZSAtIDIwfSwgOTAlLCA0MCUsIDApYCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocC54LCBwLnksIHIgKiAyLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdzb3VyY2Utb3Zlcic7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgQUNUUywgVE9UQUxfTElORVMgfSBmcm9tICcuL2RhdGEvYWN0cyc7XG5pbXBvcnQgeyBUaGVhdGVyQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFN0YWdlUmVuZGVyZXIgfSBmcm9tICcuL3N0YWdlUmVuZGVyZXInO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlLCBHYW1lU3RhdGVTbmFwc2hvdCwgTGluZVBoYXNlLCBQb2V0aWNMaW5lLCBTY3JlZW5TdGF0ZSwgU3ludGF4Q2xhdXNlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBTYXZlZFJlY29yZHMge1xuICBiZXN0U2NvcmU6IG51bWJlcjtcbn1cblxuY2xhc3MgTGFudGVyblBlbnRhbWV0ZXJHYW1lIHtcbiAgcHJpdmF0ZSByZW5kZXJlcjogU3RhZ2VSZW5kZXJlcjtcbiAgcHJpdmF0ZSBhdWRpbzogVGhlYXRlckF1ZGlvO1xuXG4gIC8vIENvcmUgZ2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIGFjdEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBsaW5lSW5kZXggPSAwO1xuICBwcml2YXRlIHBoYXNlOiBMaW5lUGhhc2UgPSAnc3ludGF4JztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIHVubG9ja2VkTm90ZXMgPSAwO1xuICBwcml2YXRlIHRyb2NoZWVzU3BvdHRlZCA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gUGVyLWxpbmUgcnVudGltZSBzdGF0ZVxuICBwcml2YXRlIGN1cnJlbnRDbGF1c2VzOiBTeW50YXhDbGF1c2VbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkQ2xhdXNlSWR4ID0gMDtcbiAgcHJpdmF0ZSB0YXBwZWRCZWF0cyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICBwcml2YXRlIG9mZmJlYXRUYXBzVGhpc0xpbmUgPSAwO1xuICBwcml2YXRlIHJoeXRobVB1bHNlSW5kZXggPSAwO1xuICBwcml2YXRlIHJoeXRobVB1bHNlQWNjdW0gPSAwO1xuICBwcml2YXRlIGF1dG9Mb2NrVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERyYWdnaW5nIHN0YXRlIGZvciB0YWN0aWxlIE51bWJlciBMaW5lIFNsaWRlclxuICBwcml2YXRlIGRyYWdDbGF1c2VJZHg6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdTdGFydFggPSAwO1xuXG4gIC8vIEdhbWVwYWQgcG9sbGluZyBzdGF0ZVxuICBwcml2YXRlIGxhc3RQYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcbiAgcHJpdmF0ZSBwYWRDb29sZG93biA9IDA7XG4gIHByaXZhdGUgZm9jdXNlZFN5bGxhYmxlID0gMDtcblxuICAvLyBBbmltYXRpb24gbG9vcFxuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0RnJhbWVNcyA9IDA7XG5cbiAgLy8gRE9NIGVsZW1lbnRzXG4gIHByaXZhdGUgaHVkQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRBY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWFjdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZWFrJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGludCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGJvb2tTaGVsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9tcHRib29rLXNoZWxsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvbXB0Ym9vayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9tcHRib29rJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZm9saW9MYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb2xpby1sYWJlbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRyb2NoZWVBbGVydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cm9jaGVlLWFsZXJ0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgb3JpZ2luYWxMaW5lRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3JpZ2luYWwtbGluZScpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcGhhc2VTeW50YXhDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlLXN5bnRheCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHdheFNlYWxJbWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2F4LXNlYWwtaW1nJykgYXMgSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBzeW50YXhCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzeW50YXgtYmFkZ2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGF1c2VUcmFjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGF1c2UtdHJhY2snKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBudW1iZXJBeGlzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ251bWJlci1heGlzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3ludGF4U2xpZGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N5bnRheC1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGJ0blNsaWRlTGVmdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2xpZGUtbGVmdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNsaWRlUmlnaHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNsaWRlLXJpZ2h0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3ZvUHJldmlld1RleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3ZvLXByZXZpZXctdGV4dCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcGhhc2VSaHl0aG1DYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlLXJoeXRobScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJoeXRobUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JoeXRobS1iYWRnZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJoeXRobUZlZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmh5dGhtLWZlZXQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByaHl0aG1Nc2cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmh5dGhtLW1zZycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJoeXRobUNvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JoeXRobS1jb3VudCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbWFyZ2luQm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21hcmdpbi1ib3gnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBvdmVybGF5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG92ZXJsYXlBY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1hY3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBvdmVybGF5R2FtZW92ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1nYW1lb3ZlcicpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV4dEFjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1hY3QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYWN0RmluYWxlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWN0LWZpbmFsZS10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGFjdEZpbmFsZVN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhY3QtZmluYWxlLXN1YicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsZVNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsZS1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsZU5vdGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsZS1ub3RlcycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsZVN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaW5hbGUtc3RyZWFrJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbmRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmROb3RlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtbm90ZXMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRUcm9jaGVlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtdHJvY2hlZXMnKSBhcyBIVE1MRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBTdGFnZVJlbmRlcmVyKGNhbnZhcyk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBUaGVhdGVyQXVkaW8oKTtcbiAgICB2b2lkIHRoaXMuYXVkaW8ucHJlbG9hZCgpO1xuXG4gICAgdm9pZCBsb2FkU3RhdGU8U2F2ZWRSZWNvcmRzPignbGFudGVybl9wZW50YW1ldGVyX3JlY29yZHMnLCB7IGJlc3RTY29yZTogMCB9KS50aGVuKChyZWMpID0+IHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gcmVjLmJlc3RTY29yZSB8fCAwO1xuICAgIH0pO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBXYWl0IGZvciBmb250cyBnZW50bHksIHN0YXJ0IGFuaW1hdGlvbiBsb29wIGltbWVkaWF0ZWx5XG4gICAgdGhpcy5sYXN0RnJhbWVNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMubG9vcCh0aGlzLmxhc3RGcmFtZU1zKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3VycmVudExpbmUoKTogUG9ldGljTGluZSB7XG4gICAgcmV0dXJuIEFDVFNbdGhpcy5hY3RJbmRleF0ubGluZXNbdGhpcy5saW5lSW5kZXhdO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpKTtcblxuICAgIC8vIFN0YXJ0IENUQSAoYW5kIHRhcHBpbmcgdGl0bGUgb3ZlcmxheSBjYXJkIHN0YXJ0cyBjbGVhbmx5KVxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG4gICAgdGhpcy5vdmVybGF5VGl0bGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIGUudGFyZ2V0ID09PSB0aGlzLm92ZXJsYXlUaXRsZSkge1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZXh0QWN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hZHZhbmNlVG9OZXh0QWN0KCkpO1xuICAgIHRoaXMuYnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydEdhbWUoKSk7XG4gICAgdGhpcy5idG5OZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hZHZhbmNlTGluZSgpKTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSGludC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYXBwbHlIaW50KCkpO1xuXG4gICAgLy8gTnVtYmVyIExpbmUgU2xpZGVyIGNvbnRyb2xzXG4gICAgdGhpcy5zeW50YXhTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3N5bnRheCcpIHJldHVybjtcbiAgICAgIGNvbnN0IHRhcmdldFBvcyA9IE51bWJlcih0aGlzLnN5bnRheFNsaWRlci52YWx1ZSkgLSAxO1xuICAgICAgaWYgKHRhcmdldFBvcyAhPT0gdGhpcy5zZWxlY3RlZENsYXVzZUlkeCkge1xuICAgICAgICB0aGlzLm1vdmVDbGF1c2VUbyh0aGlzLnNlbGVjdGVkQ2xhdXNlSWR4LCB0YXJnZXRQb3MpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TbGlkZUxlZnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3N5bnRheCcpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkQ2xhdXNlSWR4ID4gMCkge1xuICAgICAgICB0aGlzLm1vdmVDbGF1c2VUbyh0aGlzLnNlbGVjdGVkQ2xhdXNlSWR4LCB0aGlzLnNlbGVjdGVkQ2xhdXNlSWR4IC0gMSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNsaWRlUmlnaHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3N5bnRheCcpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkQ2xhdXNlSWR4IDwgdGhpcy5jdXJyZW50Q2xhdXNlcy5sZW5ndGggLSAxKSB7XG4gICAgICAgIHRoaXMubW92ZUNsYXVzZVRvKHRoaXMuc2VsZWN0ZWRDbGF1c2VJZHgsIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZHggKyAxKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHN1cHBvcnRcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnYWN0X2ZpbmFsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hZHZhbmNlVG9OZXh0QWN0KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdsaW5lX2NvbXBsZXRlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmFkdmFuY2VMaW5lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdzeW50YXgnKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgJiYgdGhpcy5zZWxlY3RlZENsYXVzZUlkeCA+IDApIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5tb3ZlQ2xhdXNlVG8odGhpcy5zZWxlY3RlZENsYXVzZUlkeCwgdGhpcy5zZWxlY3RlZENsYXVzZUlkeCAtIDEpO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgJiYgdGhpcy5zZWxlY3RlZENsYXVzZUlkeCA8IHRoaXMuY3VycmVudENsYXVzZXMubGVuZ3RoIC0gMSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLm1vdmVDbGF1c2VUbyh0aGlzLnNlbGVjdGVkQ2xhdXNlSWR4LCB0aGlzLnNlbGVjdGVkQ2xhdXNlSWR4ICsgMSk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPj0gJzEnICYmIGUua2V5IDw9ICc1Jykge1xuICAgICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihlLmtleSkgLSAxO1xuICAgICAgICAgIGlmIChpZHggPCB0aGlzLmN1cnJlbnRDbGF1c2VzLmxlbmd0aCkge1xuICAgICAgICAgICAgdGhpcy5zZWxlY3RlZENsYXVzZUlkeCA9IGlkeDtcbiAgICAgICAgICAgIHRoaXMucmVuZGVyU3ludGF4VHJhY2soKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3JoeXRobScpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0Jykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmZvY3VzZWRTeWxsYWJsZSA9ICh0aGlzLmZvY3VzZWRTeWxsYWJsZSArIDkpICUgMTA7XG4gICAgICAgICAgdGhpcy5oaWdobGlnaHRGb2N1c2VkU3lsbGFibGUoKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuZm9jdXNlZFN5bGxhYmxlID0gKHRoaXMuZm9jdXNlZFN5bGxhYmxlICsgMSkgJSAxMDtcbiAgICAgICAgICB0aGlzLmhpZ2hsaWdodEZvY3VzZWRTeWxsYWJsZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5oYW5kbGVTeWxsYWJsZVRhcCh0aGlzLmZvY3VzZWRTeWxsYWJsZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgfVxuXG4gIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdwYXJjaG1lbnRTbGlkZScsIHsgdm9sdW1lOiAwLjcgfSk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmFjdEluZGV4ID0gMDtcbiAgICB0aGlzLmxpbmVJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYmVzdFN0cmVhayA9IDA7XG4gICAgdGhpcy51bmxvY2tlZE5vdGVzID0gMDtcbiAgICB0aGlzLnRyb2NoZWVzU3BvdHRlZCA9IDA7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcblxuICAgIHRoaXMub3ZlcmxheVRpdGxlLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLm92ZXJsYXlBY3QuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMub3ZlcmxheUdhbWVvdmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5ib29rU2hlbGwuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0Rm9vdGxpZ2h0QmxhemUoZmFsc2UpO1xuXG4gICAgdGhpcy5sb2FkTGluZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTGluZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hdXRvTG9ja1RpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuYXV0b0xvY2tUaW1lcik7XG4gICAgICB0aGlzLmF1dG9Mb2NrVGltZXIgPSBudWxsO1xuICAgIH1cblxuICAgIGNvbnN0IGxpbmUgPSB0aGlzLmdldEN1cnJlbnRMaW5lKCk7XG4gICAgdGhpcy5waGFzZSA9ICdzeW50YXgnO1xuICAgIHRoaXMuY3VycmVudENsYXVzZXMgPSBsaW5lLmNsYXVzZXMubWFwKChjKSA9PiAoeyAuLi5jIH0pKTtcbiAgICB0aGlzLnNlbGVjdGVkQ2xhdXNlSWR4ID0gMDtcbiAgICB0aGlzLnRhcHBlZEJlYXRzLmNsZWFyKCk7XG4gICAgdGhpcy5vZmZiZWF0VGFwc1RoaXNMaW5lID0gMDtcbiAgICB0aGlzLnJoeXRobVB1bHNlSW5kZXggPSAwO1xuICAgIHRoaXMucmh5dGhtUHVsc2VBY2N1bSA9IDA7XG4gICAgdGhpcy5mb2N1c2VkU3lsbGFibGUgPSAwO1xuXG4gICAgLy8gSGVhZGVyICYgbWV0YWRhdGFcbiAgICB0aGlzLmZvbGlvTGFiZWwudGV4dENvbnRlbnQgPSBsaW5lLnNvdXJjZUxhYmVsO1xuICAgIHRoaXMub3JpZ2luYWxMaW5lRWwudGV4dENvbnRlbnQgPSBgXHUyMDFDJHtsaW5lLm9yaWdpbmFsVGV4dH1cdTIwMURgO1xuICAgIGlmIChsaW5lLnRyb2NoZWVGZWV0Lmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy50cm9jaGVlQWxlcnQudGV4dENvbnRlbnQgPSAnU3RlYWR5IElhbWJpYyBIZWFydGJlYXQnO1xuICAgIH0gZWxzZSBpZiAobGluZS50cm9jaGVlRmVldC5sZW5ndGggPT09IDEpIHtcbiAgICAgIHRoaXMudHJvY2hlZUFsZXJ0LnRleHRDb250ZW50ID0gJzEgVHJvY2hhaWMgQnJlYWsgSGlkZGVuJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50cm9jaGVlQWxlcnQudGV4dENvbnRlbnQgPSBgJHtsaW5lLnRyb2NoZWVGZWV0Lmxlbmd0aH0gVHJvY2hhaWMgQnJlYWtzIEhpZGRlbmA7XG4gICAgfVxuXG4gICAgLy8gUmVzZXQgY2FyZHNcbiAgICB0aGlzLnBoYXNlU3ludGF4Q2FyZC5jbGFzc05hbWUgPSAncGhhc2UtY2FyZCBhY3RpdmUnO1xuICAgIHRoaXMud2F4U2VhbEltZy5jbGFzc0xpc3QucmVtb3ZlKCdzdGFtcGVkJyk7XG4gICAgdGhpcy5zeW50YXhCYWRnZS5jbGFzc05hbWUgPSAncGhhc2UtYmFkZ2UnO1xuICAgIHRoaXMuc3ludGF4QmFkZ2UudGV4dENvbnRlbnQgPSAnU2xpZGUgY2xhdXNlcyBpbnRvIG1vZGVybiBTVk8gb3JkZXInO1xuXG4gICAgdGhpcy5waGFzZVJoeXRobUNhcmQuY2xhc3NOYW1lID0gJ3BoYXNlLWNhcmQgbG9ja2VkJztcbiAgICB0aGlzLnJoeXRobUJhZGdlLmNsYXNzTmFtZSA9ICdwaGFzZS1iYWRnZSc7XG4gICAgdGhpcy5yaHl0aG1CYWRnZS50ZXh0Q29udGVudCA9ICdUYXAgYWxsIDUgc3RyZXNzZWQgYmVhdHMgKERVTSknO1xuICAgIHRoaXMucmh5dGhtTXNnLmNsYXNzTmFtZSA9ICcnO1xuICAgIHRoaXMucmh5dGhtTXNnLnRleHRDb250ZW50ID0gJ1NlYWwgdGhlIHN5bnRheCBhYm92ZSB0byBhd2FrZW4gdGhlIDEwLWJlYXQgaGVhcnRiZWF0Lic7XG4gICAgdGhpcy5yaHl0aG1Db3VudC50ZXh0Q29udGVudCA9ICcwIC8gNSBEVU0nO1xuXG4gICAgLy8gUmVzZXQgbWFyZ2luIG5vdGVcbiAgICB0aGlzLm1hcmdpbkJveC5jbGFzc05hbWUgPSAnbWFyZ2luLWJveCc7XG4gICAgdGhpcy5tYXJnaW5Cb3guaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwibWFyZ2luLWxvY2tlZC1oaW50XCI+U29sdmUgd2l0aCAwXHUyMDEzMSBvZmYtYmVhdCBwbGlua3MgdG8gdHJpZ2dlciBhbiBJbmstU3BpbGwgQm9udXMgYW5kIHVubG9jayB0aGUgZHJhbWF0dXJnXHUyMDE5cyBzZWNyZXQgYW5ub3RhdGlvbi48L3NwYW4+YDtcblxuICAgIHRoaXMuYnRuTmV4dC5kaXNhYmxlZCA9IHRydWU7XG4gICAgdGhpcy5idG5OZXh0LnRleHRDb250ZW50ID0gdGhpcy5saW5lSW5kZXggPT09IEFDVFNbdGhpcy5hY3RJbmRleF0ubGluZXMubGVuZ3RoIC0gMSA/ICdMaWdodCBGb290bGlnaHRzJyA6ICdOZXh0IExpbmUnO1xuXG4gICAgdGhpcy5yZW5kZXJTeW50YXhUcmFjaygpO1xuICAgIHRoaXMucmVuZGVyUmh5dGhtU3RyaXAoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTeW50YXhUcmFjaygpOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudCA9IHRoaXMuY3VycmVudENsYXVzZXMubGVuZ3RoO1xuICAgIHRoaXMuY2xhdXNlVHJhY2suc3R5bGUuc2V0UHJvcGVydHkoJy0tY2xhdXNlLWNvdW50JywgU3RyaW5nKGNvdW50KSk7XG4gICAgdGhpcy5udW1iZXJBeGlzLnN0eWxlLnNldFByb3BlcnR5KCctLWNsYXVzZS1jb3VudCcsIFN0cmluZyhjb3VudCkpO1xuXG4gICAgdGhpcy5zeW50YXhTbGlkZXIubWluID0gJzEnO1xuICAgIHRoaXMuc3ludGF4U2xpZGVyLm1heCA9IFN0cmluZyhjb3VudCk7XG4gICAgdGhpcy5zeW50YXhTbGlkZXIudmFsdWUgPSBTdHJpbmcodGhpcy5zZWxlY3RlZENsYXVzZUlkeCArIDEpO1xuICAgIHRoaXMuc3ludGF4U2xpZGVyLmRpc2FibGVkID0gdGhpcy5waGFzZSAhPT0gJ3N5bnRheCc7XG4gICAgdGhpcy5idG5TbGlkZUxlZnQuZGlzYWJsZWQgPSB0aGlzLnBoYXNlICE9PSAnc3ludGF4JyB8fCB0aGlzLnNlbGVjdGVkQ2xhdXNlSWR4ID09PSAwO1xuICAgIHRoaXMuYnRuU2xpZGVSaWdodC5kaXNhYmxlZCA9IHRoaXMucGhhc2UgIT09ICdzeW50YXgnIHx8IHRoaXMuc2VsZWN0ZWRDbGF1c2VJZHggPT09IGNvdW50IC0gMTtcblxuICAgIC8vIEJ1aWxkIHJvbGUgbG9va3VwIGJ5IHRhcmdldCBTVk8gaW5kZXhcbiAgICBjb25zdCBsaW5lID0gdGhpcy5nZXRDdXJyZW50TGluZSgpO1xuICAgIGNvbnN0IHJvbGVCeVRhcmdldCA9IG5ldyBNYXA8bnVtYmVyLCBzdHJpbmc+KCk7XG4gICAgZm9yIChjb25zdCBjIG9mIGxpbmUuY2xhdXNlcykge1xuICAgICAgcm9sZUJ5VGFyZ2V0LnNldChjLnN2b0luZGV4LCBjLnJvbGUpO1xuICAgIH1cblxuICAgIC8vIFJlbmRlciBkcmFnZ2FibGUvY2xpY2thYmxlIGNsYXVzZSB0aWxlc1xuICAgIHRoaXMuY2xhdXNlVHJhY2suaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5jdXJyZW50Q2xhdXNlcy5mb3JFYWNoKChjbGF1c2UsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc2xvdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgc2xvdC5jbGFzc05hbWUgPSAnY2xhdXNlLXNsb3QnO1xuXG4gICAgICBjb25zdCB0aWxlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICB0aWxlLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIHRpbGUuY2xhc3NOYW1lID0gJ2NsYXVzZS10aWxlJztcbiAgICAgIHRpbGUudGV4dENvbnRlbnQgPSBjbGF1c2UudGV4dDtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnc3ludGF4JyAmJiBpZHggPT09IHRoaXMuc2VsZWN0ZWRDbGF1c2VJZHgpIHtcbiAgICAgICAgdGlsZS5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgfVxuICAgICAgaWYgKGNsYXVzZS5zdm9JbmRleCA9PT0gaWR4KSB7XG4gICAgICAgIHRpbGUuY2xhc3NMaXN0LmFkZCgnaW4tcGxhY2UnKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdzeW50YXgnKSB7XG4gICAgICAgIHRpbGUuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZXYpID0+IHRoaXMub25DbGF1c2VQb2ludGVyRG93bihldiwgaWR4LCB0aWxlKSk7XG4gICAgICB9XG5cbiAgICAgIHNsb3QuYXBwZW5kQ2hpbGQodGlsZSk7XG4gICAgICB0aGlzLmNsYXVzZVRyYWNrLmFwcGVuZENoaWxkKHNsb3QpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVuZGVyIE51bWJlciBMaW5lIEF4aXMgc3RvcHMgKDEuLk4pXG4gICAgdGhpcy5udW1iZXJBeGlzLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc3RvcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgc3RvcC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBzdG9wLmNsYXNzTmFtZSA9ICdheGlzLXN0b3AnO1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdzeW50YXgnICYmIGkgPT09IHRoaXMuc2VsZWN0ZWRDbGF1c2VJZHgpIHtcbiAgICAgICAgc3RvcC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUtc3RvcCcpO1xuICAgICAgfVxuICAgICAgc3RvcC5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJheGlzLXBpcFwiPiR7aSArIDF9PC9zcGFuPjxzcGFuIGNsYXNzPVwiYXhpcy1yb2xlXCI+JHtyb2xlQnlUYXJnZXQuZ2V0KGkpID8/ICcnfTwvc3Bhbj5gO1xuICAgICAgc3RvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICdzeW50YXgnKSByZXR1cm47XG4gICAgICAgIGlmIChpICE9PSB0aGlzLnNlbGVjdGVkQ2xhdXNlSWR4KSB7XG4gICAgICAgICAgdGhpcy5tb3ZlQ2xhdXNlVG8odGhpcy5zZWxlY3RlZENsYXVzZUlkeCwgaSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgdGhpcy5udW1iZXJBeGlzLmFwcGVuZENoaWxkKHN0b3ApO1xuICAgIH1cblxuICAgIC8vIExpdmUgbW9kZXJuIFNWTyBwcmV2aWV3ICh1c2UgY2xlYW4gcHVuY3R1YXRlZCBtb2Rlcm5HbG9zcyBvbmNlIHNlYWxlZClcbiAgICBjb25zdCBzZW50ZW5jZSA9IHRoaXMucGhhc2UgPT09ICdzeW50YXgnID8gdGhpcy5jdXJyZW50Q2xhdXNlcy5tYXAoKGMpID0+IGMudGV4dCkuam9pbignICcpIDogbGluZS5tb2Rlcm5HbG9zcztcbiAgICB0aGlzLnN2b1ByZXZpZXdUZXh0LmlubmVySFRNTCA9IGBQbGFpbiBPcmRlcjogPHN0cm9uZz4ke3NlbnRlbmNlfTwvc3Ryb25nPmA7XG4gIH1cblxuICBwcml2YXRlIG9uQ2xhdXNlUG9pbnRlckRvd24oZXY6IFBvaW50ZXJFdmVudCwgaWR4OiBudW1iZXIsIHRpbGVFbDogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3N5bnRheCcpIHJldHVybjtcbiAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZHggPSBpZHg7XG4gICAgdGhpcy5kcmFnQ2xhdXNlSWR4ID0gaWR4O1xuICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IGV2LmNsaWVudFg7XG4gICAgdGlsZUVsLmNsYXNzTGlzdC5hZGQoJ2RyYWdnaW5nJyk7XG4gICAgdGlsZUVsLnNldFBvaW50ZXJDYXB0dXJlKGV2LnBvaW50ZXJJZCk7XG5cbiAgICBjb25zdCBvbk1vdmUgPSAobW92ZUV2OiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdDbGF1c2VJZHggPT09IG51bGwpIHJldHVybjtcbiAgICAgIGNvbnN0IHRyYWNrUmVjdCA9IHRoaXMuY2xhdXNlVHJhY2suZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCByZWxYID0gbW92ZUV2LmNsaWVudFggLSB0cmFja1JlY3QubGVmdDtcbiAgICAgIGNvbnN0IHNsb3RXID0gdHJhY2tSZWN0LndpZHRoIC8gdGhpcy5jdXJyZW50Q2xhdXNlcy5sZW5ndGg7XG4gICAgICBjb25zdCB0YXJnZXRJZHggPSBNYXRoLm1heCgwLCBNYXRoLm1pbih0aGlzLmN1cnJlbnRDbGF1c2VzLmxlbmd0aCAtIDEsIE1hdGguZmxvb3IocmVsWCAvIHNsb3RXKSkpO1xuICAgICAgaWYgKHRhcmdldElkeCAhPT0gdGhpcy5kcmFnQ2xhdXNlSWR4KSB7XG4gICAgICAgIHRoaXMubW92ZUNsYXVzZVRvKHRoaXMuZHJhZ0NsYXVzZUlkeCwgdGFyZ2V0SWR4KTtcbiAgICAgICAgdGhpcy5kcmFnQ2xhdXNlSWR4ID0gdGFyZ2V0SWR4O1xuICAgICAgfVxuICAgIH07XG5cbiAgICBjb25zdCBvblVwID0gKCkgPT4ge1xuICAgICAgdGlsZUVsLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWdnaW5nJyk7XG4gICAgICB0aGlzLmRyYWdDbGF1c2VJZHggPSBudWxsO1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgb25Nb3ZlKTtcbiAgICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBvblVwKTtcbiAgICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgb25VcCk7XG4gICAgICB0aGlzLnJlbmRlclN5bnRheFRyYWNrKCk7XG4gICAgfTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIG9uTW92ZSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIG9uVXApO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgb25VcCk7XG5cbiAgICAvLyBIaWdobGlnaHQgaW1tZWRpYXRlbHkgb24gdGFwXG4gICAgdGhpcy5yZW5kZXJTeW50YXhUcmFjaygpO1xuICB9XG5cbiAgcHJpdmF0ZSBtb3ZlQ2xhdXNlVG8oZnJvbUlkeDogbnVtYmVyLCB0b0lkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGZyb21JZHggPT09IHRvSWR4KSByZXR1cm47XG4gICAgY29uc3QgW21vdmVkXSA9IHRoaXMuY3VycmVudENsYXVzZXMuc3BsaWNlKGZyb21JZHgsIDEpO1xuICAgIHRoaXMuY3VycmVudENsYXVzZXMuc3BsaWNlKHRvSWR4LCAwLCBtb3ZlZCk7XG4gICAgdGhpcy5zZWxlY3RlZENsYXVzZUlkeCA9IHRvSWR4O1xuICAgIHRoaXMuYXVkaW8ucGxheSgncGFyY2htZW50U2xpZGUnLCB7IHZvbHVtZTogMC43Miwgaml0dGVyOiAwLjA2IH0pO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTApO1xuXG4gICAgdGhpcy5yZW5kZXJTeW50YXhUcmFjaygpO1xuICAgIHRoaXMuY2hlY2tTeW50YXhTb2x2ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tTeW50YXhTb2x2ZWQoKTogdm9pZCB7XG4gICAgY29uc3Qgc29sdmVkID0gdGhpcy5jdXJyZW50Q2xhdXNlcy5ldmVyeSgoYywgaWR4KSA9PiBjLnN2b0luZGV4ID09PSBpZHgpO1xuICAgIGlmICghc29sdmVkKSByZXR1cm47XG5cbiAgICB0aGlzLnBoYXNlID0gJ3JoeXRobSc7XG4gICAgdGhpcy5zY29yZSArPSAxMjA7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzdm9Mb2NrJywgeyB2b2x1bWU6IDAuOTIgfSk7XG4gICAgdGhpcy5yZW5kZXJlci5wdWxzZURlc2tHbG93KCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigyMCk7XG5cbiAgICB0aGlzLnByb21wdGJvb2suY2xhc3NMaXN0LmFkZCgnZ2xvdy1sb2NrJyk7XG4gICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gdGhpcy5wcm9tcHRib29rLmNsYXNzTGlzdC5yZW1vdmUoJ2dsb3ctbG9jaycpLCA3MDApO1xuXG4gICAgdGhpcy5waGFzZVN5bnRheENhcmQuY2xhc3NOYW1lID0gJ3BoYXNlLWNhcmQgY29tcGxldGVkJztcbiAgICB0aGlzLndheFNlYWxJbWcuY2xhc3NMaXN0LmFkZCgnc3RhbXBlZCcpO1xuICAgIHRoaXMuc3ludGF4QmFkZ2UuY2xhc3NOYW1lID0gJ3BoYXNlLWJhZGdlIGRvbmUnO1xuICAgIHRoaXMuc3ludGF4QmFkZ2UudGV4dENvbnRlbnQgPSAnTWVhbmluZyBTZWFsZWQhJztcblxuICAgIHRoaXMucGhhc2VSaHl0aG1DYXJkLmNsYXNzTmFtZSA9ICdwaGFzZS1jYXJkIGFjdGl2ZSc7XG4gICAgY29uc3QgbGluZSA9IHRoaXMuZ2V0Q3VycmVudExpbmUoKTtcbiAgICBpZiAobGluZS50cm9jaGVlRmVldC5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnJoeXRobU1zZy50ZXh0Q29udGVudCA9ICdUYXAgdGhlIDUgc3RyZXNzZWQgYmVhdHMgXHUyMDE0IHdhdGNoIGZvciByZXZlcnNlZCBEVU0tZGEgYnJlYWtzISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmh5dGhtTXNnLnRleHRDb250ZW50ID0gJ1RhcCBldmVyeSBzdHJlc3NlZCBEVU0gYmVhdCBhbG9uZyB0aGUgMTAtc3lsbGFibGUgc3RyaXAuJztcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclN5bnRheFRyYWNrKCk7XG4gICAgdGhpcy5yZW5kZXJSaHl0aG1TdHJpcCgpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJoeXRobVN0cmlwKCk6IHZvaWQge1xuICAgIGNvbnN0IGxpbmUgPSB0aGlzLmdldEN1cnJlbnRMaW5lKCk7XG4gICAgY29uc3QgaXNJbnRlcmFjdGl2ZSA9IHRoaXMucGhhc2UgPT09ICdyaHl0aG0nO1xuICAgIGNvbnN0IHJvbWFucyA9IFsnSScsICdJSScsICdJSUknLCAnSVYnLCAnViddO1xuXG4gICAgdGhpcy5yaHl0aG1GZWV0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAobGV0IGYgPSAwOyBmIDwgNTsgZisrKSB7XG4gICAgICBjb25zdCBmb290RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGZvb3RFbC5jbGFzc05hbWUgPSAnZm9vdC1ncm91cCc7XG4gICAgICBjb25zdCBpc1Ryb2NoZWVGb290ID0gbGluZS50cm9jaGVlRmVldC5pbmNsdWRlcyhmKTtcbiAgICAgIGNvbnN0IHMwID0gZiAqIDI7XG4gICAgICBjb25zdCBzMSA9IGYgKiAyICsgMTtcbiAgICAgIGNvbnN0IHRyb2NoZWVTcG90dGVkID0gaXNUcm9jaGVlRm9vdCAmJiB0aGlzLnRhcHBlZEJlYXRzLmhhcyhzMCk7XG4gICAgICBpZiAodHJvY2hlZVNwb3R0ZWQpIHtcbiAgICAgICAgZm9vdEVsLmNsYXNzTGlzdC5hZGQoJ3Ryb2NoZWUtZm91bmQnKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgaGVhZGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBoZWFkZXIuY2xhc3NOYW1lID0gJ2Zvb3QtaGVhZGVyJztcbiAgICAgIGhlYWRlci5pbm5lckhUTUwgPSBgPHNwYW4+Rm9vdCAke3JvbWFuc1tmXX08L3NwYW4+PHNwYW4gY2xhc3M9XCJmb290LXRhZ1wiPiR7dHJvY2hlZVNwb3R0ZWQgPyAnVFJPQ0hFRScgOiAnJ308L3NwYW4+YDtcbiAgICAgIGZvb3RFbC5hcHBlbmRDaGlsZChoZWFkZXIpO1xuXG4gICAgICBjb25zdCBwYWlyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBwYWlyLmNsYXNzTmFtZSA9ICdmb290LXBhaXInO1xuXG4gICAgICBmb3IgKGNvbnN0IHNJZHggb2YgW3MwLCBzMV0pIHtcbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnc3lsbGFibGUtYnRuJztcbiAgICAgICAgYnRuLmRhdGFzZXQuc3lsSWR4ID0gU3RyaW5nKHNJZHgpO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSAhaXNJbnRlcmFjdGl2ZSB8fCB0aGlzLnRhcHBlZEJlYXRzLmhhcyhzSWR4KTtcblxuICAgICAgICBjb25zdCBpc0hpdCA9IHRoaXMudGFwcGVkQmVhdHMuaGFzKHNJZHgpO1xuICAgICAgICBjb25zdCBpc1Ryb2NoZWVTdHJlc3MgPSBpc1Ryb2NoZWVGb290ICYmIGxpbmUuc3RyZXNzZXNbc0lkeF07XG5cbiAgICAgICAgbGV0IHBpcExhYmVsID0gJ1x1MDBCNyc7XG4gICAgICAgIGlmIChpc0hpdCkge1xuICAgICAgICAgIGlmIChpc1Ryb2NoZWVTdHJlc3MpIHtcbiAgICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd0cm9jaGVlLWhpdCcpO1xuICAgICAgICAgICAgcGlwTGFiZWwgPSAnXHUyNkExIERVTSc7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdzdHJlc3NlZC1oaXQnKTtcbiAgICAgICAgICAgIHBpcExhYmVsID0gJy8gRFVNJztcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2xpbmVfY29tcGxldGUnKSB7XG4gICAgICAgICAgcGlwTGFiZWwgPSAnZGEnO1xuICAgICAgICB9XG5cbiAgICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3Bhbj4ke2xpbmUuc3lsbGFibGVzW3NJZHhdfTwvc3Bhbj48c3BhbiBjbGFzcz1cImJlYXQtcGlwXCI+JHtwaXBMYWJlbH08L3NwYW4+YDtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVTeWxsYWJsZVRhcChzSWR4LCBidG4pKTtcbiAgICAgICAgcGFpci5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgfVxuXG4gICAgICBmb290RWwuYXBwZW5kQ2hpbGQocGFpcik7XG4gICAgICB0aGlzLnJoeXRobUZlZXQuYXBwZW5kQ2hpbGQoZm9vdEVsKTtcbiAgICB9XG5cbiAgICB0aGlzLnJoeXRobUNvdW50LnRleHRDb250ZW50ID0gYCR7dGhpcy50YXBwZWRCZWF0cy5zaXplfSAvIDUgRFVNYDtcbiAgfVxuXG4gIHByaXZhdGUgaGlnaGxpZ2h0Rm9jdXNlZFN5bGxhYmxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1dHRvbnMgPSB0aGlzLnJoeXRobUZlZXQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zeWxsYWJsZS1idG4nKTtcbiAgICBidXR0b25zLmZvckVhY2goKGIpID0+IHtcbiAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihiLmRhdGFzZXQuc3lsSWR4KTtcbiAgICAgIGIuY2xhc3NMaXN0LnRvZ2dsZSgncHVsc2Utbm93JywgaWR4ID09PSB0aGlzLmZvY3VzZWRTeWxsYWJsZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVN5bGxhYmxlVGFwKHN5bElkeDogbnVtYmVyLCBidG5FbD86IEhUTUxFbGVtZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdyaHl0aG0nKSByZXR1cm47XG4gICAgaWYgKHRoaXMudGFwcGVkQmVhdHMuaGFzKHN5bElkeCkpIHJldHVybjtcblxuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBsaW5lID0gdGhpcy5nZXRDdXJyZW50TGluZSgpO1xuICAgIGNvbnN0IHRhcmdldEJ0biA9XG4gICAgICBidG5FbCA/PyB0aGlzLnJoeXRobUZlZXQucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oYC5zeWxsYWJsZS1idG5bZGF0YS1zeWwtaWR4PVwiJHtzeWxJZHh9XCJdYCkgPz8gdW5kZWZpbmVkO1xuICAgIGNvbnN0IHJlY3QgPSB0YXJnZXRCdG4/LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGN4ID0gcmVjdCA/IHJlY3QubGVmdCArIHJlY3Qud2lkdGggKiAwLjUgOiB3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHJlY3QgPyByZWN0LnRvcCArIHJlY3QuaGVpZ2h0ICogMC41IDogd2luZG93LmlubmVySGVpZ2h0ICogMC42NTtcblxuICAgIGlmIChsaW5lLnN0cmVzc2VzW3N5bElkeF0pIHtcbiAgICAgIHRoaXMudGFwcGVkQmVhdHMuYWRkKHN5bElkeCk7XG4gICAgICBjb25zdCBmb290SWR4ID0gTWF0aC5mbG9vcihzeWxJZHggLyAyKTtcbiAgICAgIGNvbnN0IGlzVHJvY2hlZSA9IGxpbmUudHJvY2hlZUZlZXQuaW5jbHVkZXMoZm9vdElkeCk7XG5cbiAgICAgIGlmIChpc1Ryb2NoZWUpIHtcbiAgICAgICAgdGhpcy50cm9jaGVlc1Nwb3R0ZWQrKztcbiAgICAgICAgdGhpcy5zY29yZSArPSA5MDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd0cm9jaGVlU3BhcmsnLCB7IHZvbHVtZTogMC45NSB9KTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5zcGF3blF1aWxsRW1iZXJzKGN4LCBjeSwgMzApO1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsxNSwgMjUsIDIwXSk7XG4gICAgICAgIHRoaXMucmh5dGhtTXNnLmNsYXNzTmFtZSA9ICdtc2ctdHJvY2hlZSc7XG4gICAgICAgIHRoaXMucmh5dGhtTXNnLnRleHRDb250ZW50ID0gYFRyb2NoYWljIEJyZWFrIG9uIFx1MjAxQyR7bGluZS5zeWxsYWJsZXNbc3lsSWR4XX1cdTIwMUQhIFJldmVyc2VkIGJlYXQgc3BhcmtzIHdpdGggdHVybW9pbCFgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zY29yZSArPSA0MDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdiZWF0RHVtJywgeyB2b2x1bWU6IDAuODUsIHJhdGU6IDAuOTYgKyAoc3lsSWR4IC8gMTApICogMC4xNCB9KTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5zcGF3bkJlYXRTcGFya3MoY3gsIGN5LCAxMik7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTIpO1xuICAgICAgICB0aGlzLnJoeXRobU1zZy5jbGFzc05hbWUgPSAnbXNnLWdvb2QnO1xuICAgICAgICB0aGlzLnJoeXRobU1zZy50ZXh0Q29udGVudCA9IGBDcmlzcCBEVU0gb24gXHUyMDFDJHtsaW5lLnN5bGxhYmxlc1tzeWxJZHhdfVx1MjAxRCBcdTIwMTQgZmVlbCB0aGUgaWFtYmljIHB1bHNlLmA7XG4gICAgICB9XG5cbiAgICAgIHRoaXMucmVuZGVyUmh5dGhtU3RyaXAoKTtcbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG5cbiAgICAgIGlmICh0aGlzLnRhcHBlZEJlYXRzLnNpemUgPj0gNSkge1xuICAgICAgICB0aGlzLmNvbXBsZXRlTGluZSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBHZW50bGUgbHV0ZSBwbGluayBvbiBvZmYtYmVhdCB0byBndWlkZSBwYWNpbmdcbiAgICAgIHRoaXMub2ZmYmVhdFRhcHNUaGlzTGluZSsrO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdsdXRlUGxpbmsnLCB7IHZvbHVtZTogMC43OCwgcmF0ZTogMC45NiArIE1hdGgucmFuZG9tKCkgKiAwLjA4IH0pO1xuICAgICAgaWYgKHRhcmdldEJ0bikge1xuICAgICAgICB0YXJnZXRCdG4uY2xhc3NMaXN0LnJlbW92ZSgnb2ZmYmVhdC1zaGFrZScpO1xuICAgICAgICB2b2lkIHRhcmdldEJ0bi5vZmZzZXRXaWR0aDtcbiAgICAgICAgdGFyZ2V0QnRuLmNsYXNzTGlzdC5hZGQoJ29mZmJlYXQtc2hha2UnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmh5dGhtTXNnLmNsYXNzTmFtZSA9ICcnO1xuICAgICAgdGhpcy5yaHl0aG1Nc2cudGV4dENvbnRlbnQgPSBgU29mdCBsdXRlIHBsaW5rIFx1MjAxNCBcdTIwMUMke2xpbmUuc3lsbGFibGVzW3N5bElkeF19XHUyMDFEIGlzIGFuIHVuc3RyZXNzZWQgXHUyMDE4ZGFcdTIwMTkuIExpc3RlbiBmb3IgdGhlIERVTS5gO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVMaW5lKCk6IHZvaWQge1xuICAgIGNvbnN0IGxpbmUgPSB0aGlzLmdldEN1cnJlbnRMaW5lKCk7XG4gICAgdGhpcy5waGFzZSA9ICdsaW5lX2NvbXBsZXRlJztcbiAgICB0aGlzLnBoYXNlUmh5dGhtQ2FyZC5jbGFzc05hbWUgPSAncGhhc2UtY2FyZCBjb21wbGV0ZWQnO1xuICAgIHRoaXMucmh5dGhtQmFkZ2UuY2xhc3NOYW1lID0gJ3BoYXNlLWJhZGdlIGRvbmUnO1xuICAgIHRoaXMucmh5dGhtQmFkZ2UudGV4dENvbnRlbnQgPSAnTWV0ZXIgTWFzdGVyZWQhJztcblxuICAgIGNvbnN0IGVhcm5lZElua0JvbnVzID0gdGhpcy5vZmZiZWF0VGFwc1RoaXNMaW5lIDw9IDE7XG4gICAgaWYgKGVhcm5lZElua0JvbnVzKSB7XG4gICAgICB0aGlzLnN0cmVhaysrO1xuICAgICAgdGhpcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayk7XG4gICAgICB0aGlzLnVubG9ja2VkTm90ZXMrKztcbiAgICAgIGNvbnN0IGJvbnVzID0gMTUwICsgdGhpcy5zdHJlYWsgKiAyNTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnaW5rU3BpbGwnLCB7IHZvbHVtZTogMC45NSB9KTtcbiAgICAgIGNvbnN0IG1SZWN0ID0gdGhpcy5tYXJnaW5Cb3guZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNwYXduSW5rRmxvdXJpc2gobVJlY3QubGVmdCArIG1SZWN0LndpZHRoICogMC41LCBtUmVjdC50b3AgKyAzNik7XG4gICAgICB0aGlzLnJlbmRlcmVyLnB1bHNlRGVza0dsb3coKTtcblxuICAgICAgdGhpcy5tYXJnaW5Cb3guY2xhc3NOYW1lID0gJ21hcmdpbi1ib3ggdW5sb2NrZWQnO1xuICAgICAgdGhpcy5tYXJnaW5Cb3guaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cImluay1ib251cy10YWdcIj5JbmstU3BpbGwgQm9udXMgKyR7Ym9udXN9PC9zcGFuPlxuICAgICAgICA8ZGl2PiR7bGluZS5tYXJnaW5Ob3RlfTwvZGl2PlxuICAgICAgYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5zY29yZSArPSA2MDtcbiAgICAgIHRoaXMubWFyZ2luQm94LmNsYXNzTmFtZSA9ICdtYXJnaW4tYm94JztcbiAgICAgIHRoaXMubWFyZ2luQm94LmlubmVySFRNTCA9IGBcbiAgICAgICAgPHN0cm9uZz5MaW5lIERlY29kZWQhPC9zdHJvbmc+XG4gICAgICAgIDxkaXYgc3R5bGU9XCJtYXJnaW4tdG9wOjRweDtmb250LXNpemU6MTIuNXB4O2NvbG9yOiM2NTRjMzY7XCI+JHtsaW5lLm1hcmdpbk5vdGV9PC9kaXY+XG4gICAgICBgO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlPFNhdmVkUmVjb3Jkcz4oJ2xhbnRlcm5fcGVudGFtZXRlcl9yZWNvcmRzJywgeyBiZXN0U2NvcmU6IHRoaXMuYmVzdFNjb3JlIH0pO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyUmh5dGhtU3RyaXAoKTtcbiAgICB0aGlzLmJ0bk5leHQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlTGluZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2xpbmVfY29tcGxldGUnKSByZXR1cm47XG4gICAgY29uc3QgYWN0ID0gQUNUU1t0aGlzLmFjdEluZGV4XTtcbiAgICBpZiAodGhpcy5saW5lSW5kZXggPCBhY3QubGluZXMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5saW5lSW5kZXgrKztcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgncGFyY2htZW50U2xpZGUnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgICAgIHRoaXMubG9hZExpbmUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50cmlnZ2VyQWN0RmluYWxlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQWN0RmluYWxlKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnYWN0X2ZpbmFsZSc7XG4gICAgY29uc3QgYWN0ID0gQUNUU1t0aGlzLmFjdEluZGV4XTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2FjdEZhbmZhcmUnLCB7IHZvbHVtZTogMC45NSB9KTtcbiAgICB0aGlzLnJlbmRlcmVyLnNldEZvb3RsaWdodEJsYXplKHRydWUpO1xuXG4gICAgdGhpcy5hY3RGaW5hbGVUaXRsZS50ZXh0Q29udGVudCA9IGAke2FjdC5yb21hbn0gTWFzdGVyZWQhYDtcbiAgICB0aGlzLmFjdEZpbmFsZVN1Yi50ZXh0Q29udGVudCA9IGBUaGUgZ29sZGVuIGZvb3RsaWdodHMgYmxhemUgdXAgZm9yIFx1MjAxQyR7YWN0LnRpdGxlfVx1MjAxRCFgO1xuICAgIHRoaXMuZmluYWxlU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy5maW5hbGVOb3Rlcy50ZXh0Q29udGVudCA9IGAke3RoaXMudW5sb2NrZWROb3Rlc30vJHtUT1RBTF9MSU5FU31gO1xuICAgIHRoaXMuZmluYWxlU3RyZWFrLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuYmVzdFN0cmVhayk7XG5cbiAgICBpZiAodGhpcy5hY3RJbmRleCA8IEFDVFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5idG5OZXh0QWN0LnRleHRDb250ZW50ID0gYEJlZ2luICR7QUNUU1t0aGlzLmFjdEluZGV4ICsgMV0ucm9tYW59YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5OZXh0QWN0LnRleHRDb250ZW50ID0gJ1Rha2UgRmluYWwgQm93JztcbiAgICB9XG5cbiAgICB0aGlzLm92ZXJsYXlBY3QuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVG9OZXh0QWN0KCk6IHZvaWQge1xuICAgIHRoaXMub3ZlcmxheUFjdC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMuYWN0SW5kZXggPCBBQ1RTLmxlbmd0aCAtIDEpIHtcbiAgICAgIHRoaXMuYWN0SW5kZXgrKztcbiAgICAgIHRoaXMubGluZUluZGV4ID0gMDtcbiAgICAgIHRoaXMucmVuZGVyZXIuc2V0Rm9vdGxpZ2h0QmxhemUoZmFsc2UpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdwYXJjaG1lbnRTbGlkZScsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgICB0aGlzLmxvYWRMaW5lKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZW5kU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgICB0aGlzLmVuZE5vdGVzLnRleHRDb250ZW50ID0gYCR7dGhpcy51bmxvY2tlZE5vdGVzfS8ke1RPVEFMX0xJTkVTfWA7XG4gICAgICB0aGlzLmVuZFRyb2NoZWVzLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMudHJvY2hlZXNTcG90dGVkKTtcbiAgICAgIHRoaXMub3ZlcmxheUdhbWVvdmVyLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5SGludCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnc3ludGF4Jykge1xuICAgICAgLy8gU2xpZGUgdGhlIGZpcnN0IG91dC1vZi1wbGFjZSBjbGF1c2UgaW50byBpdHMgY29ycmVjdCBTVk8gc2xvdFxuICAgICAgY29uc3Qgd3JvbmdJZHggPSB0aGlzLmN1cnJlbnRDbGF1c2VzLmZpbmRJbmRleCgoYywgaWR4KSA9PiBjLnN2b0luZGV4ICE9PSBpZHgpO1xuICAgICAgaWYgKHdyb25nSWR4ID49IDApIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0UG9zID0gdGhpcy5jdXJyZW50Q2xhdXNlc1t3cm9uZ0lkeF0uc3ZvSW5kZXg7XG4gICAgICAgIHRoaXMubW92ZUNsYXVzZVRvKHdyb25nSWR4LCB0YXJnZXRQb3MpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3JoeXRobScpIHtcbiAgICAgIC8vIEdlbnRseSBoaWdobGlnaHQgYW4gdW5mb3VuZCBzdHJlc3NlZCBiZWF0XG4gICAgICBjb25zdCBsaW5lID0gdGhpcy5nZXRDdXJyZW50TGluZSgpO1xuICAgICAgY29uc3QgbmV4dFN0cmVzcyA9IGxpbmUuc3RyZXNzZXMuZmluZEluZGV4KChpc1N0cmVzc2VkLCBpZHgpID0+IGlzU3RyZXNzZWQgJiYgIXRoaXMudGFwcGVkQmVhdHMuaGFzKGlkeCkpO1xuICAgICAgaWYgKG5leHRTdHJlc3MgPj0gMCkge1xuICAgICAgICB0aGlzLmZvY3VzZWRTeWxsYWJsZSA9IG5leHRTdHJlc3M7XG4gICAgICAgIHRoaXMuaGlnaGxpZ2h0Rm9jdXNlZFN5bGxhYmxlKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnbHV0ZVBsaW5rJywgeyB2b2x1bWU6IDAuNjUsIHJhdGU6IDEuMjUgfSk7XG4gICAgICAgIHRoaXMucmh5dGhtTXNnLmNsYXNzTmFtZSA9ICcnO1xuICAgICAgICB0aGlzLnJoeXRobU1zZy50ZXh0Q29udGVudCA9IGBEcmFtYXR1cmdcdTIwMTlzIEN1ZTogTGlzdGVuIGNsb3NlbHkgdG8gYmVhdCAke25leHRTdHJlc3MgKyAxfSAoXHUyMDFDJHtsaW5lLnN5bGxhYmxlc1tuZXh0U3RyZXNzXX1cdTIwMUQpLmA7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0ID0gQUNUU1t0aGlzLmFjdEluZGV4XTtcbiAgICB0aGlzLmh1ZEFjdC5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJhY2NlbnRcIj4ke2FjdC5yb21hbn08L3NwYW4+IFx1MDBCNyBMSU5FICR7dGhpcy5saW5lSW5kZXggKyAxfS8ke2FjdC5saW5lcy5sZW5ndGh9YDtcbiAgICB0aGlzLmh1ZFNjb3JlLmlubmVySFRNTCA9IGBTQ09SRSA8c3BhbiBjbGFzcz1cImFjY2VudFwiPiR7dGhpcy5zY29yZX08L3NwYW4+YDtcbiAgICB0aGlzLmh1ZFN0cmVhay5pbm5lckhUTUwgPSBgSU5LIFNUUkVBSyA8c3BhbiBjbGFzcz1cImFjY2VudFwiPiR7dGhpcy5zdHJlYWt9PC9zcGFuPmA7XG4gICAgdGhpcy5odWRTdHJlYWsuY2xhc3NMaXN0LnRvZ2dsZSgnc3RyZWFrLWhvdCcsIHRoaXMuc3RyZWFrID49IDIpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wYWRDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMucGFkQ29vbGRvd24gLSBkdCk7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gQXJyYXkuZnJvbShwYWRzKS5maW5kKChwKSA9PiBwICYmIHAuY29ubmVjdGVkKTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihwYWQuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKTtcbiAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gcHJlc3NlZChpZHgpICYmICF0aGlzLmxhc3RQYWRCdXR0b25zW2lkeF07XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGp1c3RQcmVzc2VkKDApIHx8IGp1c3RQcmVzc2VkKDkpKSkge1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInICYmIChqdXN0UHJlc3NlZCgwKSB8fCBqdXN0UHJlc3NlZCg5KSkpIHtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBheGlzWCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICBjb25zdCBsZWZ0ID0ganVzdFByZXNzZWQoMTQpIHx8IChheGlzWCA8IC0wLjYgJiYgdGhpcy5wYWRDb29sZG93biA8PSAwKTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0ganVzdFByZXNzZWQoMTUpIHx8IChheGlzWCA+IDAuNiAmJiB0aGlzLnBhZENvb2xkb3duIDw9IDApO1xuXG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2FjdF9maW5hbGUnICYmIGp1c3RQcmVzc2VkKDApKSB7XG4gICAgICAgIHRoaXMuYWR2YW5jZVRvTmV4dEFjdCgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnbGluZV9jb21wbGV0ZScgJiYganVzdFByZXNzZWQoMCkpIHtcbiAgICAgICAgdGhpcy5hZHZhbmNlTGluZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnc3ludGF4Jykge1xuICAgICAgICBpZiAobGVmdCAmJiB0aGlzLnNlbGVjdGVkQ2xhdXNlSWR4ID4gMCkge1xuICAgICAgICAgIHRoaXMubW92ZUNsYXVzZVRvKHRoaXMuc2VsZWN0ZWRDbGF1c2VJZHgsIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZHggLSAxKTtcbiAgICAgICAgICB0aGlzLnBhZENvb2xkb3duID0gMC4yMjtcbiAgICAgICAgfSBlbHNlIGlmIChyaWdodCAmJiB0aGlzLnNlbGVjdGVkQ2xhdXNlSWR4IDwgdGhpcy5jdXJyZW50Q2xhdXNlcy5sZW5ndGggLSAxKSB7XG4gICAgICAgICAgdGhpcy5tb3ZlQ2xhdXNlVG8odGhpcy5zZWxlY3RlZENsYXVzZUlkeCwgdGhpcy5zZWxlY3RlZENsYXVzZUlkeCArIDEpO1xuICAgICAgICAgIHRoaXMucGFkQ29vbGRvd24gPSAwLjIyO1xuICAgICAgICB9IGVsc2UgaWYgKGp1c3RQcmVzc2VkKDEpKSB7XG4gICAgICAgICAgdGhpcy5hcHBseUhpbnQoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAncmh5dGhtJykge1xuICAgICAgICBpZiAobGVmdCkge1xuICAgICAgICAgIHRoaXMuZm9jdXNlZFN5bGxhYmxlID0gKHRoaXMuZm9jdXNlZFN5bGxhYmxlICsgOSkgJSAxMDtcbiAgICAgICAgICB0aGlzLmhpZ2hsaWdodEZvY3VzZWRTeWxsYWJsZSgpO1xuICAgICAgICAgIHRoaXMucGFkQ29vbGRvd24gPSAwLjE4O1xuICAgICAgICB9IGVsc2UgaWYgKHJpZ2h0KSB7XG4gICAgICAgICAgdGhpcy5mb2N1c2VkU3lsbGFibGUgPSAodGhpcy5mb2N1c2VkU3lsbGFibGUgKyAxKSAlIDEwO1xuICAgICAgICAgIHRoaXMuaGlnaGxpZ2h0Rm9jdXNlZFN5bGxhYmxlKCk7XG4gICAgICAgICAgdGhpcy5wYWRDb29sZG93biA9IDAuMTg7XG4gICAgICAgIH0gZWxzZSBpZiAoanVzdFByZXNzZWQoMCkpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZVN5bGxhYmxlVGFwKHRoaXMuZm9jdXNlZFN5bGxhYmxlKTtcbiAgICAgICAgfSBlbHNlIGlmIChqdXN0UHJlc3NlZCgxKSkge1xuICAgICAgICAgIHRoaXMuYXBwbHlIaW50KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmxhc3RQYWRCdXR0b25zID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBiLnByZXNzZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgdGhpcy5yZW5kZXJlci51cGRhdGUoZHQpO1xuICAgIHRoaXMucG9sbEdhbWVwYWQoZHQpO1xuXG4gICAgLy8gU3VidGxlIHZpc3VhbCBoZWFydGJlYXQgcHVsc2UgZ2xpZGluZyBhY3Jvc3MgdGhlIDEwLWJlYXQgc3RyaXAgZHVyaW5nIFBoYXNlIDJcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAncmh5dGhtJykge1xuICAgICAgdGhpcy5yaHl0aG1QdWxzZUFjY3VtICs9IGR0O1xuICAgICAgaWYgKHRoaXMucmh5dGhtUHVsc2VBY2N1bSA+PSAwLjQ0KSB7XG4gICAgICAgIHRoaXMucmh5dGhtUHVsc2VBY2N1bSAtPSAwLjQ0O1xuICAgICAgICB0aGlzLnJoeXRobVB1bHNlSW5kZXggPSAodGhpcy5yaHl0aG1QdWxzZUluZGV4ICsgMSkgJSAxMDtcbiAgICAgICAgY29uc3QgYnV0dG9ucyA9IHRoaXMucmh5dGhtRmVldC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnN5bGxhYmxlLWJ0bicpO1xuICAgICAgICBidXR0b25zLmZvckVhY2goKGIpID0+IHtcbiAgICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoYi5kYXRhc2V0LnN5bElkeCk7XG4gICAgICAgICAgYi5jbGFzc0xpc3QudG9nZ2xlKCdwdWxzZS1ub3cnLCBpZHggPT09IHRoaXMucmh5dGhtUHVsc2VJbmRleCAmJiAhdGhpcy50YXBwZWRCZWF0cy5oYXMoaWR4KSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9IChub3dNczogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgKG5vd01zIC0gdGhpcy5sYXN0RnJhbWVNcykgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0RnJhbWVNcyA9IG5vd01zO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKCk7XG4gICAgdGhpcy5yYWZJZCA9IHdpbmRvdy5yZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfTtcblxuICBwcml2YXRlIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgYWN0SW5kZXg6IHRoaXMuYWN0SW5kZXgsXG4gICAgICAgIGxpbmVJbmRleDogdGhpcy5saW5lSW5kZXgsXG4gICAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICAgIHVubG9ja2VkTm90ZXM6IHRoaXMudW5sb2NrZWROb3RlcyxcbiAgICAgICAgdG90YWxOb3RlczogVE9UQUxfTElORVMsXG4gICAgICAgIHRyb2NoZWVzU3BvdHRlZDogdGhpcy50cm9jaGVlc1Nwb3R0ZWQsXG4gICAgICB9LFxuICAgICAgcGF1c2VkOiB0aGlzLnBhdXNlZCxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBnZXQgc3RhdGUoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5yZW5kZXJlci5yZW5kZXIoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgc29sdmVDdXJyZW50UGhhc2VGb3JUZXN0KCk6IHZvaWQge1xuICAgICAgICBpZiAoc2VsZi5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICBpZiAoc2VsZi5waGFzZSA9PT0gJ3N5bnRheCcpIHtcbiAgICAgICAgICBzZWxmLmN1cnJlbnRDbGF1c2VzLnNvcnQoKGEsIGIpID0+IGEuc3ZvSW5kZXggLSBiLnN2b0luZGV4KTtcbiAgICAgICAgICBzZWxmLmNoZWNrU3ludGF4U29sdmVkKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2VsZi5waGFzZSA9PT0gJ3JoeXRobScpIHtcbiAgICAgICAgICBjb25zdCBsaW5lID0gc2VsZi5nZXRDdXJyZW50TGluZSgpO1xuICAgICAgICAgIGxpbmUuc3RyZXNzZXMuZm9yRWFjaCgoaXNTdHJlc3NlZCwgaWR4KSA9PiB7XG4gICAgICAgICAgICBpZiAoaXNTdHJlc3NlZCAmJiAhc2VsZi50YXBwZWRCZWF0cy5oYXMoaWR4KSkge1xuICAgICAgICAgICAgICBzZWxmLmhhbmRsZVN5bGxhYmxlVGFwKGlkeCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2VsZi5waGFzZSA9PT0gJ2xpbmVfY29tcGxldGUnKSB7XG4gICAgICAgICAgc2VsZi5hZHZhbmNlTGluZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYucGhhc2UgPT09ICdhY3RfZmluYWxlJykge1xuICAgICAgICAgIHNlbGYuYWR2YW5jZVRvTmV4dEFjdCgpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH07XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIH1cbn1cblxuZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsICgpID0+IHtcbiAgbmV3IExhbnRlcm5QZW50YW1ldGVyR2FtZSgpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxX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
