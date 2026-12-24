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
  var TRACKS = {
    bgm: "assets/audio/ambient_editorial.mp3",
    hover: "assets/audio/sfx_hover.wav",
    select: "assets/audio/sfx_select.wav",
    wheel: "assets/audio/sfx_wheel.wav",
    lockSuccess: "assets/audio/sfx_lock_success.wav",
    lockError: "assets/audio/sfx_lock_error.wav",
    complete: "assets/audio/sfx_complete.wav"
  };
  var RadarAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "diction_radar_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    play(key, opts) {
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/data/passages.ts
  var TONES = [
    {
      id: "wry",
      label: "Wry",
      shortTag: "DRY IRONY",
      definition: "Dry, understated amusement at an irony, vanity, or social folly.",
      accent: "#e8b86d",
      glow: "rgba(232, 184, 109, 0.45)"
    },
    {
      id: "sardonic",
      label: "Sardonic",
      shortTag: "GRIM MOCKERY",
      definition: "Grimly mocking, cynical, or bitingly skeptical beneath polite phrasing.",
      accent: "#f59e0b",
      glow: "rgba(245, 158, 11, 0.45)"
    },
    {
      id: "caustic",
      label: "Caustic",
      shortTag: "SHARP CRITIQUE",
      definition: "Sharply biting, corrosive, or scathingly critical in its judgment.",
      accent: "#fb7185",
      glow: "rgba(251, 113, 133, 0.45)"
    },
    {
      id: "detached",
      label: "Detached",
      shortTag: "COOL DISTANCE",
      definition: "Coolly objective, clinical, or emotionally unmoved by the scene.",
      accent: "#38bdf8",
      glow: "rgba(56, 189, 248, 0.45)"
    },
    {
      id: "pragmatic",
      label: "Pragmatic",
      shortTag: "UNSENTIMENTAL",
      definition: "Grounded and matter-of-fact, prioritizing practical reality over idealism.",
      accent: "#2dd4bf",
      glow: "rgba(45, 212, 191, 0.45)"
    },
    {
      id: "ambivalent",
      label: "Ambivalent",
      shortTag: "DIVIDED MIND",
      definition: "Caught between two competing feelings, admiring and doubting at once.",
      accent: "#a78bfa",
      glow: "rgba(167, 139, 250, 0.45)"
    },
    {
      id: "elegiac",
      label: "Elegiac",
      shortTag: "WISTFUL LOSS",
      definition: "Mournful, dignified sorrow for a vanished era, person, or beauty.",
      accent: "#60a5fa",
      glow: "rgba(96, 165, 250, 0.45)"
    },
    {
      id: "melancholic",
      label: "Melancholic",
      shortTag: "QUIET SORROW",
      definition: "Pensive, lingering sadness without bitterness or sharp protest.",
      accent: "#818cf8",
      glow: "rgba(129, 140, 248, 0.45)"
    },
    {
      id: "reverent",
      label: "Reverent",
      shortTag: "SOLEMN AWE",
      definition: "Deeply respectful, hushed, and filled with earnest veneration.",
      accent: "#fbbf24",
      glow: "rgba(251, 191, 36, 0.45)"
    },
    {
      id: "earnest",
      label: "Earnest",
      shortTag: "SINCERE GRAVITY",
      definition: "Heartfelt, unguarded, and deeply serious without irony.",
      accent: "#34d399",
      glow: "rgba(52, 211, 153, 0.45)"
    }
  ];
  var TONE_MAP = Object.fromEntries(
    TONES.map((t) => [t.id, t])
  );
  var PASSAGES = [
    {
      id: "parlor-chronicles",
      title: "The Alderman\u2019s Generosity",
      source: "The Parlor Chronicles, Ch. IV (1884)",
      openingTone: "Formal & Deferential",
      annotatedText: "Mr. Hargrave was universally praised across the parish for his boundless charity, his dignified bearing, and a devotion to public virtue that was [[mercifully brief]] whenever the collection plate reached his pew.",
      targetTone: "wry",
      breakdown: '"Mercifully brief" quietly flips the reverential list into dry, understated amusement\u2014exposing Hargrave\u2019s performative virtue without raising the narrator\u2019s voice.',
      pivotHint: "Look near the end where the narrator qualifies Hargrave\u2019s devotion to virtue.",
      toneHint: "The narrator is amused rather than furious\u2014choose the dry, understated register."
    },
    {
      id: "ashbourne-hall",
      title: "Evening at Ashbourne",
      source: "Letters from Ashbourne Hall (1879)",
      openingTone: "Polite & Admirative",
      annotatedText: "Lady Verney spoke often of her late husband\u2019s noble sacrifices, lowering her eyes [[with calculated piety]] before inquiring whether the solicitor had yet appraised the timber on the north estate.",
      targetTone: "sardonic",
      breakdown: '"With calculated piety" pierces the facade of grief with grim, skeptical mockery\u2014turning a solemn widow\u2019s gesture into a coldly staged performance.',
      pivotHint: "Find the phrase that reframes Lady Verney\u2019s show of mourning as deliberate.",
      toneHint: "This goes sharper than gentle humor\u2014the narrator sees cynical calculation."
    },
    {
      id: "winter-estate",
      title: "The Conservatory Keys",
      source: "The Winter Estate, Book II (1896)",
      openingTone: "Descriptive & Calm",
      annotatedText: "The glasshouse still held the faint scent of orange blossom, though the iron benches stood empty and the brass watering cans remained [[still untouched by use]], keeping a quiet vigil over summers that would not return.",
      targetTone: "elegiac",
      breakdown: '"Still untouched by use" pivots neutral architectural description into mournful reverence for a vanished season\u2014dignified, wistful, and unmistakably elegiac.',
      pivotHint: "Notice the phrase describing the forgotten tools that signals vanished summers.",
      toneHint: "Focus on the dignified, wistful mourning for a passing era."
    },
    {
      id: "belvedere-season",
      title: "The Grand Promenade",
      source: "A Season at Belvedere (1902)",
      openingTone: "Appreciative & Cultured",
      annotatedText: "Clara admired the effortless grace of the drawing room, its silk screens and hushed silver service, yet she felt an [[uneasy admiration]] for a world so perfectly polished that no honest grief could leave a mark upon it.",
      targetTone: "ambivalent",
      breakdown: '"Uneasy admiration" explicitly yokes attraction and recoil together\u2014revealing a narrator simultaneously seduced by refinement and troubled by its emotional sterility.',
      pivotHint: "Scan for the two-word pairing that holds both attraction and discomfort at once.",
      toneHint: "The narrator is pulled in two directions at the same time."
    },
    {
      id: "country-solicitor",
      title: "The Settlement of Greystone",
      source: "Notes of a Country Solicitor (1887)",
      openingTone: "Sympathetic & Measured",
      annotatedText: "The cousins wept earnestly over the ancestral portrait and swore the house must never be parted with, until the auctioneer noted the roof could be spared only by selling the south meadow [[at a modest profit]], upon which their sorrow grew remarkably composed.",
      targetTone: "pragmatic",
      breakdown: '"At a modest profit" grounds the theatrical family sentiment in unsentimental ledger-book reality, pivoting the scene toward cool, practical calculation.',
      pivotHint: "Look for the financial phrase that abruptly calms the family\u2019s theatrical grief.",
      toneHint: "The shift centers on practical, unsentimental real-world calculation."
    },
    {
      id: "clerestory-papers",
      title: "The Committee\u2019s Verdict",
      source: "The Clerestory Papers (1868)",
      openingTone: "Measured & Official",
      annotatedText: "The board deliberated for three full afternoons on the plight of the mill apprentices, producing a handsome leather-bound report whose eloquence was matched only by its [[magnificent uselessness]] to anyone under twelve years of age.",
      targetTone: "caustic",
      breakdown: '"Magnificent uselessness" delivers a scathing, corrosive indictment\u2014weaponizing the board\u2019s own grandiosity to expose its moral failure.',
      pivotHint: "Find the oxymoron that slashes through the committee\u2019s self-importance.",
      toneHint: "This judgment is far more biting and scathing than mild irony."
    },
    {
      id: "provincial-ledger",
      title: "The Departure of the Mail Coach",
      source: "The Provincial Ledger (1891)",
      openingTone: "Dramatic & Urgent",
      annotatedText: "Half the street pressed against the railings as the runaway bay mare bolted past the apothecary, while Dr. Pendelton paused at his doorway, noted the angle of the wheel [[with clinical interest]], and resumed winding his pocket watch.",
      targetTone: "detached",
      breakdown: '"With clinical interest" strips all emotional heat from a chaotic street crisis, locking the perspective into cool, unmoved observation.',
      pivotHint: "Look for the phrase describing how Dr. Pendelton observes the commotion.",
      toneHint: "Notice the narrator\u2019s cool, unemotional distance from the chaos."
    }
  ];
  function parsePassageTokens(passage) {
    const tokens = [];
    let nextGroupId = 0;
    let pivotGroupId = -1;
    let pivotText = "";
    const parts = passage.annotatedText.split(/(\[\[.*?\]\])/g);
    for (const part of parts) {
      if (!part) continue;
      const isBracketed = part.startsWith("[[") && part.endsWith("]]");
      const clean = isBracketed ? part.slice(2, -2) : part;
      if (isBracketed) {
        const gid = nextGroupId++;
        pivotGroupId = gid;
        pivotText = clean.trim();
        const words = clean.trim().split(/\s+/);
        for (const w of words) {
          tokens.push({
            groupId: gid,
            text: w,
            selectable: true,
            isPivot: true
          });
        }
      } else {
        const words = clean.trim().split(/\s+/).filter(Boolean);
        for (const w of words) {
          if (/^[,.;:!?—]+$/.test(w) && tokens.length > 0) {
            tokens[tokens.length - 1].text += w;
            continue;
          }
          tokens.push({
            groupId: nextGroupId++,
            text: w,
            selectable: true,
            isPivot: false
          });
        }
      }
    }
    return { tokens, pivotGroupId, pivotText };
  }

  // src/radarCanvas.ts
  var BackdropRadar = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    time = 0;
    motes = [];
    pulses = [];
    errorFlash = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for backdrop");
      this.ctx = ctx;
      this.seedMotes();
      this.resize();
    }
    seedMotes() {
      this.motes = [];
      for (let i = 0; i < 38; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 8e-3,
          vy: -4e-3 - Math.random() * 7e-3,
          r: 1 + Math.random() * 1.8,
          alpha: 0.12 + Math.random() * 0.25,
          hue: i % 3 === 0 ? "teal" : "gold"
        });
      }
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    triggerSuccessPulse(color = "#2dd4bf") {
      this.pulses.push({
        age: 0,
        maxAge: 1.35,
        color,
        originX: this.width * 0.68,
        originY: this.height * 0.52,
        maxRadius: Math.max(this.width, this.height) * 0.85
      });
    }
    triggerErrorFlash() {
      this.errorFlash = 1;
    }
    update(dt) {
      this.time += dt;
      if (this.errorFlash > 0) {
        this.errorFlash = Math.max(0, this.errorFlash - dt * 2.4);
      }
      for (const m of this.motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -0.02) {
          m.y = 1.02;
          m.x = Math.random();
        }
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
      }
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        this.pulses[i].age += dt;
        if (this.pulses[i].age >= this.pulses[i].maxAge) {
          this.pulses.splice(i, 1);
        }
      }
    }
    render() {
      const { ctx, width, height, time } = this;
      ctx.clearRect(0, 0, width, height);
      const bg = ctx.createRadialGradient(
        width * 0.68,
        height * 0.48,
        20,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.9
      );
      bg.addColorStop(0, "#181d26");
      bg.addColorStop(0.55, "#11141b");
      bg.addColorStop(1, "#0b0d12");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      ctx.save();
      ctx.strokeStyle = "rgba(212, 163, 83, 0.035)";
      ctx.lineWidth = 1;
      const step = 64;
      for (let x = width % step * 0.5; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = height % step * 0.5; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();
      const cx = width * 0.68;
      const cy = height * 0.52;
      const maxR = Math.min(width, height) * 0.72;
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 1; i <= 4; i++) {
        const r = maxR * i / 4;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.strokeStyle = i % 2 === 0 ? "rgba(45, 212, 191, 0.12)" : "rgba(232, 184, 109, 0.11)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      const sweepAngle = time * 0.22;
      ctx.save();
      ctx.rotate(sweepAngle);
      const sweepGrad = ctx.createLinearGradient(0, 0, maxR, 0);
      sweepGrad.addColorStop(0, "rgba(45, 212, 191, 0.24)");
      sweepGrad.addColorStop(1, "rgba(45, 212, 191, 0)");
      ctx.strokeStyle = sweepGrad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(maxR, 0);
      ctx.stroke();
      ctx.fillStyle = "rgba(45, 212, 191, 0.045)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, maxR, -0.35, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.restore();
      for (const m of this.motes) {
        ctx.beginPath();
        ctx.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.hue === "teal" ? `rgba(45, 212, 191, ${m.alpha})` : `rgba(232, 184, 109, ${m.alpha})`;
        ctx.fill();
      }
      for (const p of this.pulses) {
        const t = p.age / p.maxAge;
        const eased = 1 - Math.pow(1 - t, 3);
        const r = 40 + eased * p.maxRadius;
        const alpha = (1 - t) * 0.42;
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.originX, p.originY, r, 0, Math.PI * 2);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 2.5 * (1 - t * 0.5);
        ctx.stroke();
        ctx.restore();
      }
      if (this.errorFlash > 0) {
        const vg = ctx.createRadialGradient(
          width * 0.5,
          height * 0.5,
          Math.min(width, height) * 0.25,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.72
        );
        vg.addColorStop(0, "rgba(239, 68, 68, 0)");
        vg.addColorStop(1, `rgba(239, 68, 68, ${this.errorFlash * 0.28})`);
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, width, height);
      }
    }
  };
  var ToneWheelCanvas = class {
    canvas;
    ctx;
    callbacks;
    size = 360;
    time = 0;
    selectedIndex = null;
    hoveredIndex = null;
    hubHovered = false;
    isDragging = false;
    canLock = false;
    locked = false;
    needleAngle = -Math.PI / 2;
    targetAngle = -Math.PI / 2;
    pulseRing = 0;
    pulseColor = "#2dd4bf";
    errorShake = 0;
    particles = [];
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for tone wheel");
      this.ctx = ctx;
      this.callbacks = callbacks;
      this.bindEvents();
      this.resize();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const cssSize = Math.max(220, Math.min(rect.width || 340, rect.height || 340));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.size = cssSize;
      this.canvas.width = Math.floor(cssSize * dpr);
      this.canvas.height = Math.floor(cssSize * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    setState(opts) {
      this.canLock = opts.canLock;
      this.locked = opts.locked;
      if (opts.selectedTone === null) {
        this.selectedIndex = null;
      } else {
        const idx = TONES.findIndex((t) => t.id === opts.selectedTone);
        if (idx >= 0) {
          this.selectedIndex = idx;
          this.targetAngle = this.segmentCenterAngle(idx);
        }
      }
    }
    triggerSuccessPulse(color) {
      this.pulseRing = 1;
      this.pulseColor = color;
      const cx = this.size / 2;
      const cy = this.size / 2;
      const baseR = this.size * 0.24;
      for (let i = 0; i < 26; i++) {
        const a = Math.PI * 2 * i / 26 + (Math.random() - 0.5) * 0.2;
        const spd = 65 + Math.random() * 115;
        this.particles.push({
          x: cx + Math.cos(a) * baseR,
          y: cy + Math.sin(a) * baseR,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.4,
          color: i % 2 === 0 ? color : "#f4efe6",
          size: 1.8 + Math.random() * 2.2
        });
      }
    }
    triggerErrorFlash() {
      this.errorShake = 1;
    }
    segmentCenterAngle(idx) {
      const slice = Math.PI * 2 / TONES.length;
      return -Math.PI / 2 + idx * slice;
    }
    hitTest(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left - rect.width / 2;
      const y = clientY - rect.top - rect.height / 2;
      const dist = Math.hypot(x, y);
      const outerR = Math.min(rect.width, rect.height) * 0.47;
      const innerR = outerR * 0.36;
      if (dist <= innerR * 0.96) {
        return { zone: "hub", index: -1 };
      }
      if (dist > innerR * 0.96 && dist <= outerR * 1.04) {
        const slice = Math.PI * 2 / TONES.length;
        let angle = Math.atan2(y, x) + Math.PI / 2 + slice / 2;
        while (angle < 0) angle += Math.PI * 2;
        while (angle >= Math.PI * 2) angle -= Math.PI * 2;
        const index = Math.floor(angle / slice) % TONES.length;
        return { zone: "segment", index };
      }
      return { zone: "none", index: -1 };
    }
    bindEvents() {
      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.locked) return;
        const hit = this.hitTest(e.clientX, e.clientY);
        if (hit.zone === "hub") {
          if (this.canLock) {
            this.callbacks.onLockClick();
          }
          return;
        }
        if (hit.zone === "segment") {
          this.isDragging = true;
          this.canvas.setPointerCapture?.(e.pointerId);
          this.selectByIndex(hit.index);
        }
      });
      this.canvas.addEventListener("pointermove", (e) => {
        const hit = this.hitTest(e.clientX, e.clientY);
        if (this.isDragging && !this.locked && hit.zone === "segment") {
          if (hit.index !== this.selectedIndex) {
            this.selectByIndex(hit.index);
          }
          return;
        }
        this.hubHovered = hit.zone === "hub" && this.canLock && !this.locked;
        const nextHover = hit.zone === "segment" && !this.locked ? hit.index : null;
        if (nextHover !== this.hoveredIndex) {
          this.hoveredIndex = nextHover;
          this.callbacks.onHoverTone(nextHover !== null ? TONES[nextHover].id : null);
        }
        this.canvas.style.cursor = hit.zone === "segment" || hit.zone === "hub" && this.canLock ? "pointer" : "default";
      });
      const endDrag = () => {
        this.isDragging = false;
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
      this.canvas.addEventListener("pointerleave", () => {
        this.isDragging = false;
        this.hubHovered = false;
        if (this.hoveredIndex !== null) {
          this.hoveredIndex = null;
          this.callbacks.onHoverTone(null);
        }
      });
    }
    selectByIndex(idx) {
      this.selectedIndex = idx;
      this.targetAngle = this.segmentCenterAngle(idx);
      this.callbacks.onSelectTone(TONES[idx].id);
    }
    update(dt) {
      this.time += dt;
      let diff = this.targetAngle - this.needleAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.needleAngle += diff * Math.min(1, dt * 14);
      if (this.pulseRing > 0) {
        this.pulseRing = Math.max(0, this.pulseRing - dt * 1.35);
      }
      if (this.errorShake > 0) {
        this.errorShake = Math.max(0, this.errorShake - dt * 2.8);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
    }
    render() {
      const { ctx, size, time } = this;
      ctx.clearRect(0, 0, size, size);
      const shakeX = this.errorShake > 0 ? Math.sin(time * 55) * this.errorShake * 5 : 0;
      const cx = size / 2 + shakeX;
      const cy = size / 2;
      const outerR = size * 0.465;
      const innerR = outerR * 0.36;
      const slice = Math.PI * 2 / TONES.length;
      const plateGrad = ctx.createRadialGradient(cx, cy, innerR * 0.4, cx, cy, outerR * 1.12);
      plateGrad.addColorStop(0, "rgba(28, 36, 50, 0.96)");
      plateGrad.addColorStop(0.75, "rgba(18, 23, 32, 0.92)");
      plateGrad.addColorStop(0.92, "rgba(45, 212, 191, 0.08)");
      plateGrad.addColorStop(1, "rgba(15, 17, 21, 0)");
      ctx.fillStyle = plateGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR * 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, outerR + 1.5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(45, 212, 191, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.shadowColor = "rgba(45, 212, 191, 0.35)";
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 60; i++) {
        const a = Math.PI * 2 * i / 60;
        const major = i % 6 === 0;
        const r0 = outerR + (major ? 2 : 4);
        const r1 = outerR + (major ? 9 : 7);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.strokeStyle = major ? "rgba(232, 184, 109, 0.42)" : "rgba(148, 163, 184, 0.2)";
        ctx.lineWidth = major ? 1.5 : 1;
        ctx.stroke();
      }
      ctx.restore();
      for (let i = 0; i < TONES.length; i++) {
        const tone = TONES[i];
        const startA = -Math.PI / 2 + i * slice - slice / 2;
        const endA = startA + slice;
        const midA = (startA + endA) / 2;
        const isSelected = this.selectedIndex === i;
        const isHovered = this.hoveredIndex === i;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, outerR, startA + 0.018, endA - 0.018);
        ctx.arc(cx, cy, innerR + 3, endA - 0.018, startA + 0.018, true);
        ctx.closePath();
        if (isSelected) {
          const segGrad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
          segGrad.addColorStop(0, "rgba(30, 38, 52, 0.95)");
          segGrad.addColorStop(1, tone.glow);
          ctx.fillStyle = segGrad;
          ctx.shadowColor = tone.accent;
          ctx.shadowBlur = 16;
        } else if (isHovered) {
          ctx.fillStyle = "rgba(232, 184, 109, 0.14)";
        } else {
          ctx.fillStyle = "rgba(22, 26, 35, 0.85)";
        }
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = isSelected ? tone.accent : isHovered ? "rgba(232, 184, 109, 0.55)" : "rgba(148, 163, 184, 0.16)";
        ctx.lineWidth = isSelected ? 2 : 1;
        ctx.stroke();
        if (isSelected) {
          ctx.beginPath();
          ctx.arc(cx, cy, outerR + 1, startA + 0.03, endA - 0.03);
          ctx.strokeStyle = tone.accent;
          ctx.lineWidth = 3.5;
          ctx.shadowColor = tone.accent;
          ctx.shadowBlur = 12;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
        const labelR = innerR + (outerR - innerR) * 0.56;
        const lx = cx + Math.cos(midA) * labelR;
        const ly = cy + Math.sin(midA) * labelR;
        const fontSize = Math.max(10.5, Math.min(13, size * 0.036));
        ctx.font = `${isSelected ? "700" : "500"} ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = isSelected ? "#fffaf0" : isHovered ? "#f4efe6" : "rgba(226, 232, 240, 0.78)";
        ctx.fillText(tone.label, lx, ly);
        ctx.restore();
      }
      if (this.selectedIndex !== null) {
        const tone = TONES[this.selectedIndex];
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(this.needleAngle);
        const beam = ctx.createLinearGradient(innerR * 0.85, 0, outerR, 0);
        beam.addColorStop(0, tone.accent);
        beam.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = beam;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(innerR * 0.92, 0);
        ctx.lineTo(outerR * 0.98, 0);
        ctx.stroke();
        ctx.restore();
      }
      const hubR = innerR * 0.88;
      const pulse = this.canLock && !this.locked ? 0.5 + 0.5 * Math.sin(time * 4.5) : 0;
      const activeTone = this.selectedIndex !== null ? TONES[this.selectedIndex] : null;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
      const hubGrad = ctx.createRadialGradient(cx, cy - hubR * 0.25, 4, cx, cy, hubR);
      if (this.locked) {
        hubGrad.addColorStop(0, "#134e4a");
        hubGrad.addColorStop(1, "#0f2f2e");
      } else if (this.canLock) {
        hubGrad.addColorStop(0, this.hubHovered ? "#3b2f1c" : "#2a2419");
        hubGrad.addColorStop(1, "#141821");
      } else {
        hubGrad.addColorStop(0, "#1b202b");
        hubGrad.addColorStop(1, "#11141b");
      }
      ctx.fillStyle = hubGrad;
      if (this.canLock && !this.locked) {
        ctx.shadowColor = activeTone ? activeTone.accent : "#e8b86d";
        ctx.shadowBlur = 12 + pulse * 10;
      }
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = this.errorShake > 0.15 ? "#ef4444" : this.locked ? "#2dd4bf" : this.canLock ? activeTone?.accent || "#e8b86d" : "rgba(148, 163, 184, 0.25)";
      ctx.lineWidth = this.canLock || this.locked ? 2.5 : 1.5;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const mainFont = Math.max(11, Math.min(14, size * 0.039));
      ctx.font = `700 ${mainFont}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillStyle = this.locked ? "#5eead4" : this.canLock ? "#fffaf0" : "rgba(148, 163, 184, 0.6)";
      if (this.locked) {
        ctx.fillText("LOCKED", cx, cy - 6);
        ctx.font = `600 ${Math.max(9, mainFont - 3)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillStyle = "rgba(94, 234, 212, 0.85)";
        ctx.fillText("VERIFIED", cx, cy + 10);
      } else if (this.canLock) {
        ctx.fillText("LOCK", cx, cy - 6);
        ctx.font = `600 ${Math.max(9, mainFont - 3)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillStyle = activeTone?.accent || "#e8b86d";
        ctx.fillText("ANALYSIS", cx, cy + 10);
      } else {
        ctx.fillText("SELECT", cx, cy - 6);
        ctx.font = `500 ${Math.max(9, mainFont - 3)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillStyle = "rgba(148, 163, 184, 0.55)";
        ctx.fillText("PIVOT + TONE", cx, cy + 10);
      }
      ctx.restore();
      if (this.pulseRing > 0) {
        const t = 1 - this.pulseRing;
        const r = hubR + t * (outerR * 0.95);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = this.pulseColor;
        ctx.globalAlpha = this.pulseRing * 0.85;
        ctx.lineWidth = 3.5 * this.pulseRing;
        ctx.stroke();
        ctx.restore();
      }
      for (const p of this.particles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  };

  // src/main.ts
  var STORAGE_KEY = "diction_radar_stats_v1";
  var DEFAULT_STATS = {
    schemaVersion: 1,
    bestScore: 0,
    runsCompleted: 0,
    masteredTones: []
  };
  var DictionRadarApp = class {
    audio = new RadarAudio();
    backdrop;
    wheel;
    screen = "title";
    paused = false;
    rafId = 0;
    lastTime = 0;
    // Run state
    passageIndex = 0;
    tokens = [];
    pivotGroupId = -1;
    pivotText = "";
    selectedGroupId = null;
    pivotConfirmed = false;
    selectedTone = null;
    hoveredTone = null;
    locked = false;
    score = 0;
    multiplier = 1;
    totalAttempts = 0;
    correctLocks = 0;
    currentPassageAttempts = 0;
    results = [];
    savedStats = { ...DEFAULT_STATS };
    // Gamepad polling state
    lastGamepadNav = 0;
    lastGamepadA = false;
    // DOM refs
    titleOverlay = document.getElementById("title-overlay");
    bestScoreBadge = document.getElementById("best-score-badge");
    startBtn = document.getElementById("start-btn");
    hudBar = document.getElementById("hud-bar");
    labGrid = document.getElementById("lab-grid");
    hudPassage = document.getElementById("hud-passage");
    progressTicks = document.getElementById("progress-ticks");
    hudMultiplier = document.getElementById("hud-multiplier");
    meterPips = document.getElementById("meter-pips");
    hudAccuracy = document.getElementById("hud-accuracy");
    hudScore = document.getElementById("hud-score");
    muteBtn = document.getElementById("mute-btn");
    folioPanel = document.getElementById("folio-panel");
    folioTitle = document.getElementById("folio-title");
    folioSource = document.getElementById("folio-source");
    openingToneEl = document.getElementById("opening-tone");
    scanPrompt = document.getElementById("scan-prompt");
    passageBody = document.getElementById("passage-body");
    selectionChip = document.getElementById("selection-chip");
    feedbackBox = document.getElementById("feedback-box");
    feedbackTitle = document.getElementById("feedback-title");
    feedbackText = document.getElementById("feedback-text");
    revealBtn = document.getElementById("reveal-btn");
    nextBtn = document.getElementById("next-btn");
    wheelStatus = document.getElementById("wheel-status");
    toneName = document.getElementById("tone-name");
    toneTag = document.getElementById("tone-tag");
    toneDef = document.getElementById("tone-def");
    lockBtn = document.getElementById("lock-btn");
    summaryOverlay = document.getElementById("summary-overlay");
    summarySubtitle = document.getElementById("summary-subtitle");
    sumScore = document.getElementById("sum-score");
    sumAccuracy = document.getElementById("sum-accuracy");
    sumBest = document.getElementById("sum-best");
    lexiconGrid = document.getElementById("lexicon-grid");
    playAgainBtn = document.getElementById("play-again-btn");
    constructor() {
      const bgCanvas = document.getElementById("bg-canvas");
      const wheelCanvas = document.getElementById("wheel-canvas");
      this.backdrop = new BackdropRadar(bgCanvas);
      this.wheel = new ToneWheelCanvas(wheelCanvas, {
        onSelectTone: (tone) => this.selectTone(tone),
        onHoverTone: (tone) => this.hoverTone(tone),
        onLockClick: () => this.attemptLock()
      });
      this.bindUI();
      this.registerWindowHandle();
      void this.initAsync();
      this.startLoop();
    }
    async initAsync() {
      await Promise.all([
        this.audio.init(),
        this.hydrateStats(),
        document.fonts?.ready ?? Promise.resolve()
      ]);
      this.updateMuteIcon();
      this.wheel.resize();
    }
    async hydrateStats() {
      try {
        const raw = await loadState(STORAGE_KEY, DEFAULT_STATS);
        if (raw && typeof raw === "object") {
          this.savedStats = {
            schemaVersion: 1,
            bestScore: Number.isFinite(raw.bestScore) ? raw.bestScore : 0,
            runsCompleted: Number.isFinite(raw.runsCompleted) ? raw.runsCompleted : 0,
            masteredTones: Array.isArray(raw.masteredTones) ? raw.masteredTones : []
          };
        }
      } catch {
        this.savedStats = { ...DEFAULT_STATS };
      }
      if (this.savedStats.bestScore > 0) {
        this.bestScoreBadge.textContent = `Best Score: ${this.savedStats.bestScore.toLocaleString()}`;
        this.bestScoreBadge.classList.remove("hidden");
      }
    }
    bindUI() {
      const unlockOnce = () => {
        this.audio.unlockAndStartBgm();
      };
      this.startBtn.addEventListener("click", () => {
        unlockOnce();
        this.audio.play("select");
        this.startNewRun();
      });
      this.playAgainBtn.addEventListener("click", () => {
        unlockOnce();
        this.audio.play("select");
        this.startNewRun();
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.updateMuteIcon(muted);
      });
      this.lockBtn.addEventListener("click", () => {
        unlockOnce();
        this.attemptLock();
      });
      this.nextBtn.addEventListener("click", () => {
        unlockOnce();
        this.audio.play("select");
        this.advancePassage();
      });
      this.revealBtn.addEventListener("click", () => {
        unlockOnce();
        this.revealAndLock();
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          unlockOnce();
          this.startNewRun();
          return;
        }
        if (this.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          unlockOnce();
          this.startNewRun();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          e.preventDefault();
          this.cycleTone(1);
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          e.preventDefault();
          this.cycleTone(-1);
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (this.locked) {
            this.advancePassage();
          } else {
            this.attemptLock();
          }
        } else if (e.key === "m" || e.key === "M") {
          const muted = this.audio.toggleMute();
          this.updateMuteIcon(muted);
        }
      });
      window.addEventListener("resize", () => {
        this.backdrop.resize();
        this.wheel.resize();
      });
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.scanPrompt.textContent = "Tap the tonal pivot phrase in the passage";
      }
    }
    updateMuteIcon(muted = this.audio.isMuted()) {
      this.muteBtn.innerHTML = muted ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>` : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
      this.muteBtn.setAttribute("aria-label", muted ? "Unmute audio" : "Mute audio");
    }
    startNewRun() {
      this.screen = "playing";
      this.passageIndex = 0;
      this.score = 0;
      this.multiplier = 1;
      this.totalAttempts = 0;
      this.correctLocks = 0;
      this.results = [];
      this.titleOverlay.classList.add("hidden");
      this.summaryOverlay.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.labGrid.classList.remove("hidden");
      this.loadPassage(0);
      requestAnimationFrame(() => this.wheel.resize());
    }
    loadPassage(index) {
      this.passageIndex = index;
      const passage = PASSAGES[index];
      const parsed = parsePassageTokens(passage);
      this.tokens = parsed.tokens;
      this.pivotGroupId = parsed.pivotGroupId;
      this.pivotText = parsed.pivotText;
      this.selectedGroupId = null;
      this.pivotConfirmed = false;
      this.selectedTone = null;
      this.hoveredTone = null;
      this.locked = false;
      this.currentPassageAttempts = 0;
      this.folioTitle.textContent = passage.title;
      this.folioSource.textContent = passage.source;
      this.openingToneEl.textContent = passage.openingTone;
      this.folioPanel.classList.remove("flash-error", "flash-success");
      this.feedbackBox.classList.remove("visible", "hint", "success");
      this.nextBtn.classList.add("hidden");
      this.revealBtn.classList.add("hidden");
      this.renderPassageTokens();
      this.updateSelectionUI();
      this.updateToneReadout(null);
      this.updateHUD();
      this.syncWheelState();
    }
    renderPassageTokens() {
      this.passageBody.innerHTML = "";
      const frag = document.createDocumentFragment();
      this.tokens.forEach((tok, idx) => {
        const span = document.createElement("span");
        span.className = "p-word";
        span.dataset.groupId = String(tok.groupId);
        span.textContent = tok.text;
        span.addEventListener("click", () => {
          if (this.locked || this.pivotConfirmed) return;
          this.audio.unlockAndStartBgm();
          this.selectWordGroup(tok.groupId);
        });
        span.addEventListener("mouseenter", () => {
          if (this.locked || this.pivotConfirmed) return;
          this.audio.play("hover", { volume: 0.25 });
        });
        frag.appendChild(span);
        if (idx < this.tokens.length - 1) {
          frag.appendChild(document.createTextNode(" "));
        }
      });
      this.passageBody.appendChild(frag);
    }
    selectWordGroup(groupId) {
      this.selectedGroupId = groupId;
      this.audio.play("select", { rate: 1, jitter: 0.04 });
      this.highlightPassageSelection();
      this.updateSelectionUI();
      this.syncWheelState();
    }
    highlightPassageSelection() {
      const spans = this.passageBody.querySelectorAll(".p-word");
      spans.forEach((span) => {
        const gid = Number(span.dataset.groupId);
        span.classList.toggle("locked", this.locked);
        if (this.pivotConfirmed && gid === this.pivotGroupId) {
          span.classList.remove("selected");
          span.classList.add("pivot-confirmed");
        } else {
          span.classList.remove("pivot-confirmed");
          span.classList.toggle("selected", this.selectedGroupId === gid);
        }
      });
    }
    getSelectedPhraseText() {
      if (this.selectedGroupId === null) return null;
      const words = this.tokens.filter((t) => t.groupId === this.selectedGroupId).map((t) => t.text);
      return words.length > 0 ? words.join(" ").replace(/^["'“]+|["'”,.;:!?]+$/g, "") : null;
    }
    updateSelectionUI() {
      const phrase = this.getSelectedPhraseText();
      if (phrase) {
        const statusSuffix = this.pivotConfirmed ? " \u2713 (Confirmed)" : "";
        this.selectionChip.innerHTML = `Pivot Diction: <strong>\u201C${phrase}\u201D</strong>${statusSuffix}`;
      } else {
        this.selectionChip.innerHTML = `Pivot Diction: <strong>None selected</strong>`;
      }
      const ready = this.selectedGroupId !== null && this.selectedTone !== null && !this.locked;
      this.lockBtn.disabled = !ready;
      this.wheelStatus.textContent = this.locked ? "Locked" : ready ? "Ready to Lock" : this.selectedTone ? TONE_MAP[this.selectedTone].label : "Dial Descriptor";
    }
    selectTone(tone) {
      if (this.locked) return;
      this.audio.unlockAndStartBgm();
      if (this.selectedTone !== tone) {
        this.selectedTone = tone;
        this.audio.play("wheel", { volume: 0.55, jitter: 0.05 });
      }
      this.updateToneReadout(tone);
      this.updateSelectionUI();
      this.syncWheelState();
    }
    hoverTone(tone) {
      this.hoveredTone = tone;
      if (tone) {
        this.audio.play("hover", { volume: 0.2 });
      }
      this.updateToneReadout(tone ?? this.selectedTone);
    }
    cycleTone(dir) {
      if (this.locked) return;
      const currIdx = this.selectedTone === null ? dir > 0 ? -1 : 0 : TONES.findIndex((t) => t.id === this.selectedTone);
      const nextIdx = (currIdx + dir + TONES.length) % TONES.length;
      this.selectTone(TONES[nextIdx].id);
    }
    updateToneReadout(toneId) {
      if (!toneId) {
        this.toneName.textContent = "Select a Tone";
        this.toneName.style.color = "var(--gold)";
        this.toneTag.textContent = "AP / SAT LEXICON";
        this.toneDef.textContent = "Click or drag around the radial wheel to inspect nuanced literary tone descriptors.";
        return;
      }
      const desc = TONE_MAP[toneId];
      this.toneName.textContent = desc.label;
      this.toneName.style.color = desc.accent;
      this.toneTag.textContent = desc.shortTag;
      this.toneDef.textContent = desc.definition;
    }
    syncWheelState() {
      const canLock = this.selectedGroupId !== null && this.selectedTone !== null && !this.locked;
      this.wheel.setState({
        selectedTone: this.selectedTone,
        canLock,
        locked: this.locked
      });
    }
    attemptLock() {
      if (this.locked || this.selectedGroupId === null || this.selectedTone === null) return;
      const passage = PASSAGES[this.passageIndex];
      this.totalAttempts += 1;
      this.currentPassageAttempts += 1;
      const pivotMatch = this.selectedGroupId === this.pivotGroupId;
      const toneMatch = this.selectedTone === passage.targetTone;
      if (pivotMatch && toneMatch) {
        this.locked = true;
        this.pivotConfirmed = true;
        this.correctLocks += 1;
        const firstTry = this.currentPassageAttempts === 1;
        const basePoints = 250 * this.multiplier;
        const bonus = firstTry ? 100 : 0;
        const earned = basePoints + bonus;
        this.score += earned;
        this.multiplier = Math.min(4, this.multiplier + 1);
        const toneDesc = TONE_MAP[passage.targetTone];
        this.audio.play("lockSuccess", { volume: 0.85 });
        this.wheel.triggerSuccessPulse(toneDesc.accent);
        this.backdrop.triggerSuccessPulse(toneDesc.accent);
        navigator.vibrate?.(18);
        this.folioPanel.classList.remove("flash-error");
        this.folioPanel.classList.add("flash-success");
        this.results.push({
          passageId: passage.id,
          targetTone: passage.targetTone,
          pivotText: this.pivotText,
          attempts: this.currentPassageAttempts,
          firstTry,
          pointsEarned: earned,
          revealed: false
        });
        this.feedbackBox.className = "feedback-box visible success";
        this.feedbackTitle.textContent = `LOCK CONFIRMED \xB7 ${toneDesc.label.toUpperCase()} (+${earned} PTS)`;
        this.feedbackText.textContent = passage.breakdown;
        this.revealBtn.classList.add("hidden");
        this.nextBtn.textContent = this.passageIndex < PASSAGES.length - 1 ? "Next Passage \u2192" : "View Editorial Dossier \u2192";
        this.nextBtn.classList.remove("hidden");
        this.highlightPassageSelection();
        this.updateSelectionUI();
        this.updateHUD();
        this.syncWheelState();
        return;
      }
      this.multiplier = Math.max(1, this.multiplier - 1);
      this.audio.play("lockError", { volume: 0.8 });
      this.wheel.triggerErrorFlash();
      this.backdrop.triggerErrorFlash();
      navigator.vibrate?.([25, 30, 25]);
      this.folioPanel.classList.remove("flash-success");
      this.folioPanel.classList.add("flash-error");
      window.setTimeout(() => this.folioPanel.classList.remove("flash-error"), 420);
      this.feedbackBox.className = "feedback-box visible hint";
      if (pivotMatch && !toneMatch) {
        this.pivotConfirmed = true;
        this.highlightPassageSelection();
        this.feedbackTitle.textContent = "PIVOT CONFIRMED \xB7 RECALIBRATE TONE";
        this.feedbackText.textContent = passage.toneHint;
      } else if (!pivotMatch && toneMatch) {
        this.feedbackTitle.textContent = "TONE REGISTER MATCHES \xB7 RESCAN DICTION";
        this.feedbackText.textContent = passage.pivotHint;
      } else {
        this.feedbackTitle.textContent = "SIGNAL MISMATCH \xB7 STYLISTIC METER DRAINED";
        this.feedbackText.textContent = `${passage.pivotHint} Then match the shift on the radial wheel.`;
      }
      if (this.currentPassageAttempts >= 3) {
        this.revealBtn.classList.remove("hidden");
      }
      this.updateSelectionUI();
      this.updateHUD();
      this.syncWheelState();
    }
    revealAndLock() {
      if (this.locked) return;
      const passage = PASSAGES[this.passageIndex];
      this.locked = true;
      this.pivotConfirmed = true;
      this.selectedGroupId = this.pivotGroupId;
      this.selectedTone = passage.targetTone;
      this.multiplier = 1;
      const toneDesc = TONE_MAP[passage.targetTone];
      this.audio.play("select");
      this.updateToneReadout(passage.targetTone);
      this.results.push({
        passageId: passage.id,
        targetTone: passage.targetTone,
        pivotText: this.pivotText,
        attempts: this.currentPassageAttempts,
        firstTry: false,
        pointsEarned: 0,
        revealed: true
      });
      this.feedbackBox.className = "feedback-box visible success";
      this.feedbackTitle.textContent = `EDITORIAL KEY \xB7 ${toneDesc.label.toUpperCase()}`;
      this.feedbackText.textContent = passage.breakdown;
      this.revealBtn.classList.add("hidden");
      this.nextBtn.textContent = this.passageIndex < PASSAGES.length - 1 ? "Next Passage \u2192" : "View Editorial Dossier \u2192";
      this.nextBtn.classList.remove("hidden");
      this.highlightPassageSelection();
      this.updateSelectionUI();
      this.updateHUD();
      this.syncWheelState();
    }
    advancePassage() {
      if (this.passageIndex + 1 < PASSAGES.length) {
        this.loadPassage(this.passageIndex + 1);
      } else {
        void this.finishRun();
      }
    }
    getAccuracyPercent() {
      if (this.totalAttempts === 0) return 100;
      return Math.round(this.correctLocks / this.totalAttempts * 100);
    }
    updateHUD() {
      const num = String(this.passageIndex + 1).padStart(2, "0");
      const total = String(PASSAGES.length).padStart(2, "0");
      this.hudPassage.textContent = `${num} / ${total}`;
      this.hudMultiplier.textContent = `${this.multiplier.toFixed(1)}\xD7`;
      this.hudAccuracy.textContent = `${this.getAccuracyPercent()}%`;
      this.hudScore.textContent = this.score.toLocaleString();
      this.progressTicks.innerHTML = "";
      for (let i = 0; i < PASSAGES.length; i++) {
        const tick = document.createElement("span");
        tick.className = "progress-tick";
        if (i < this.passageIndex || i === this.passageIndex && this.locked) {
          tick.classList.add("done");
        } else if (i === this.passageIndex) {
          tick.classList.add("current");
        }
        this.progressTicks.appendChild(tick);
      }
      const pips = this.meterPips.querySelectorAll(".meter-pip");
      pips.forEach((pip, idx) => {
        pip.classList.toggle("active", idx < this.multiplier);
      });
    }
    async finishRun() {
      this.screen = "gameover";
      this.audio.play("complete", { volume: 0.85 });
      const accuracy = this.getAccuracyPercent();
      const masteredSet = new Set(this.savedStats.masteredTones);
      for (const r of this.results) {
        if (!r.revealed) masteredSet.add(r.targetTone);
      }
      this.savedStats = {
        schemaVersion: 1,
        bestScore: Math.max(this.savedStats.bestScore, this.score),
        runsCompleted: this.savedStats.runsCompleted + 1,
        masteredTones: Array.from(masteredSet)
      };
      try {
        await saveState(STORAGE_KEY, this.savedStats);
      } catch {
      }
      this.sumScore.textContent = this.score.toLocaleString();
      this.sumAccuracy.textContent = `${accuracy}%`;
      this.sumBest.textContent = this.savedStats.bestScore.toLocaleString();
      const firstTryCount = this.results.filter((r) => r.firstTry).length;
      this.summarySubtitle.textContent = `You detected ${firstTryCount} of ${PASSAGES.length} tonal shifts on the first lock.`;
      this.lexiconGrid.innerHTML = "";
      for (const r of this.results) {
        const tone = TONE_MAP[r.targetTone];
        const item = document.createElement("div");
        item.className = `lex-item${r.firstTry ? " mastered" : ""}`;
        item.innerHTML = `
        <div class="lex-head">
          <span style="color: ${tone.accent}">${tone.label}</span>
          <span style="font-size: 11px; color: ${r.firstTry ? "#2dd4bf" : "#94a3b8"}">${r.firstTry ? "\u2605 1st Lock" : r.revealed ? "Reviewed" : "Locked"}</span>
        </div>
        <div class="lex-pivot">\u201C${r.pivotText}\u201D</div>
      `;
        this.lexiconGrid.appendChild(item);
      }
      this.summaryOverlay.classList.remove("hidden");
    }
    pollGamepad(now) {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads.find((p) => p && p.connected);
      if (!pad) return;
      const ax = pad.axes[0] ?? 0;
      const dLeft = pad.buttons[14]?.pressed;
      const dRight = pad.buttons[15]?.pressed;
      const aBtn = Boolean(pad.buttons[0]?.pressed);
      if (now - this.lastGamepadNav > 220) {
        if (ax > 0.55 || dRight) {
          this.lastGamepadNav = now;
          if (this.screen === "playing") this.cycleTone(1);
        } else if (ax < -0.55 || dLeft) {
          this.lastGamepadNav = now;
          if (this.screen === "playing") this.cycleTone(-1);
        }
      }
      if (aBtn && !this.lastGamepadA) {
        this.audio.unlockAndStartBgm();
        if (this.screen === "title" || this.screen === "gameover") {
          this.startNewRun();
        } else if (this.screen === "playing") {
          if (this.locked) this.advancePassage();
          else this.attemptLock();
        }
      }
      this.lastGamepadA = aBtn;
    }
    step(dt) {
      this.backdrop.update(dt);
      this.wheel.update(dt);
      this.backdrop.render();
      this.wheel.render();
    }
    startLoop() {
      const tick = (now) => {
        this.rafId = requestAnimationFrame(tick);
        if (this.paused) {
          this.lastTime = now;
          return;
        }
        const dt = this.lastTime === 0 ? 0.016 : Math.min(0.05, (now - this.lastTime) / 1e3);
        this.lastTime = now;
        this.pollGamepad(now);
        this.step(dt);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return {
            screen: self.screen,
            score: self.score,
            lives: 3,
            passageIndex: self.passageIndex,
            totalPassages: PASSAGES.length,
            multiplier: self.multiplier,
            accuracy: self.getAccuracyPercent(),
            selectedGroupId: self.selectedGroupId,
            selectedTone: self.selectedTone,
            locked: self.locked,
            player: {
              selectedWord: self.getSelectedPhraseText(),
              selectedTone: self.selectedTone,
              multiplier: self.multiplier
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        }
      };
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.audio.dispose();
    }
  };
  new DictionRadarApp();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9wYXNzYWdlcy50cyIsICIuLi9zcmMvcmFkYXJDYW52YXMudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnaG92ZXInXG4gIHwgJ3NlbGVjdCdcbiAgfCAnd2hlZWwnXG4gIHwgJ2xvY2tTdWNjZXNzJ1xuICB8ICdsb2NrRXJyb3InXG4gIHwgJ2NvbXBsZXRlJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYW1iaWVudF9lZGl0b3JpYWwubXAzJyxcbiAgaG92ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X2hvdmVyLndhdicsXG4gIHNlbGVjdDogJ2Fzc2V0cy9hdWRpby9zZnhfc2VsZWN0LndhdicsXG4gIHdoZWVsOiAnYXNzZXRzL2F1ZGlvL3NmeF93aGVlbC53YXYnLFxuICBsb2NrU3VjY2VzczogJ2Fzc2V0cy9hdWRpby9zZnhfbG9ja19zdWNjZXNzLndhdicsXG4gIGxvY2tFcnJvcjogJ2Fzc2V0cy9hdWRpby9zZnhfbG9ja19lcnJvci53YXYnLFxuICBjb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfY29tcGxldGUud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBSYWRhckF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZGljdGlvbl9yYWRhcl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKFRSQUNLUyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaWYgYXVkaW8gZmFpbHMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBQYXNzYWdlRGF0YSwgUGFzc2FnZVRva2VuLCBUb25lRGVzY3JpcHRvciwgVG9uZUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVE9ORVM6IFRvbmVEZXNjcmlwdG9yW10gPSBbXG4gIHtcbiAgICBpZDogJ3dyeScsXG4gICAgbGFiZWw6ICdXcnknLFxuICAgIHNob3J0VGFnOiAnRFJZIElST05ZJyxcbiAgICBkZWZpbml0aW9uOiAnRHJ5LCB1bmRlcnN0YXRlZCBhbXVzZW1lbnQgYXQgYW4gaXJvbnksIHZhbml0eSwgb3Igc29jaWFsIGZvbGx5LicsXG4gICAgYWNjZW50OiAnI2U4Yjg2ZCcsXG4gICAgZ2xvdzogJ3JnYmEoMjMyLCAxODQsIDEwOSwgMC40NSknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzYXJkb25pYycsXG4gICAgbGFiZWw6ICdTYXJkb25pYycsXG4gICAgc2hvcnRUYWc6ICdHUklNIE1PQ0tFUlknLFxuICAgIGRlZmluaXRpb246ICdHcmltbHkgbW9ja2luZywgY3luaWNhbCwgb3IgYml0aW5nbHkgc2tlcHRpY2FsIGJlbmVhdGggcG9saXRlIHBocmFzaW5nLicsXG4gICAgYWNjZW50OiAnI2Y1OWUwYicsXG4gICAgZ2xvdzogJ3JnYmEoMjQ1LCAxNTgsIDExLCAwLjQ1KScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhdXN0aWMnLFxuICAgIGxhYmVsOiAnQ2F1c3RpYycsXG4gICAgc2hvcnRUYWc6ICdTSEFSUCBDUklUSVFVRScsXG4gICAgZGVmaW5pdGlvbjogJ1NoYXJwbHkgYml0aW5nLCBjb3Jyb3NpdmUsIG9yIHNjYXRoaW5nbHkgY3JpdGljYWwgaW4gaXRzIGp1ZGdtZW50LicsXG4gICAgYWNjZW50OiAnI2ZiNzE4NScsXG4gICAgZ2xvdzogJ3JnYmEoMjUxLCAxMTMsIDEzMywgMC40NSknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZXRhY2hlZCcsXG4gICAgbGFiZWw6ICdEZXRhY2hlZCcsXG4gICAgc2hvcnRUYWc6ICdDT09MIERJU1RBTkNFJyxcbiAgICBkZWZpbml0aW9uOiAnQ29vbGx5IG9iamVjdGl2ZSwgY2xpbmljYWwsIG9yIGVtb3Rpb25hbGx5IHVubW92ZWQgYnkgdGhlIHNjZW5lLicsXG4gICAgYWNjZW50OiAnIzM4YmRmOCcsXG4gICAgZ2xvdzogJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjQ1KScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ByYWdtYXRpYycsXG4gICAgbGFiZWw6ICdQcmFnbWF0aWMnLFxuICAgIHNob3J0VGFnOiAnVU5TRU5USU1FTlRBTCcsXG4gICAgZGVmaW5pdGlvbjogJ0dyb3VuZGVkIGFuZCBtYXR0ZXItb2YtZmFjdCwgcHJpb3JpdGl6aW5nIHByYWN0aWNhbCByZWFsaXR5IG92ZXIgaWRlYWxpc20uJyxcbiAgICBhY2NlbnQ6ICcjMmRkNGJmJyxcbiAgICBnbG93OiAncmdiYSg0NSwgMjEyLCAxOTEsIDAuNDUpJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYW1iaXZhbGVudCcsXG4gICAgbGFiZWw6ICdBbWJpdmFsZW50JyxcbiAgICBzaG9ydFRhZzogJ0RJVklERUQgTUlORCcsXG4gICAgZGVmaW5pdGlvbjogJ0NhdWdodCBiZXR3ZWVuIHR3byBjb21wZXRpbmcgZmVlbGluZ3MsIGFkbWlyaW5nIGFuZCBkb3VidGluZyBhdCBvbmNlLicsXG4gICAgYWNjZW50OiAnI2E3OGJmYScsXG4gICAgZ2xvdzogJ3JnYmEoMTY3LCAxMzksIDI1MCwgMC40NSknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlbGVnaWFjJyxcbiAgICBsYWJlbDogJ0VsZWdpYWMnLFxuICAgIHNob3J0VGFnOiAnV0lTVEZVTCBMT1NTJyxcbiAgICBkZWZpbml0aW9uOiAnTW91cm5mdWwsIGRpZ25pZmllZCBzb3Jyb3cgZm9yIGEgdmFuaXNoZWQgZXJhLCBwZXJzb24sIG9yIGJlYXV0eS4nLFxuICAgIGFjY2VudDogJyM2MGE1ZmEnLFxuICAgIGdsb3c6ICdyZ2JhKDk2LCAxNjUsIDI1MCwgMC40NSknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZWxhbmNob2xpYycsXG4gICAgbGFiZWw6ICdNZWxhbmNob2xpYycsXG4gICAgc2hvcnRUYWc6ICdRVUlFVCBTT1JST1cnLFxuICAgIGRlZmluaXRpb246ICdQZW5zaXZlLCBsaW5nZXJpbmcgc2FkbmVzcyB3aXRob3V0IGJpdHRlcm5lc3Mgb3Igc2hhcnAgcHJvdGVzdC4nLFxuICAgIGFjY2VudDogJyM4MThjZjgnLFxuICAgIGdsb3c6ICdyZ2JhKDEyOSwgMTQwLCAyNDgsIDAuNDUpJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmV2ZXJlbnQnLFxuICAgIGxhYmVsOiAnUmV2ZXJlbnQnLFxuICAgIHNob3J0VGFnOiAnU09MRU1OIEFXRScsXG4gICAgZGVmaW5pdGlvbjogJ0RlZXBseSByZXNwZWN0ZnVsLCBodXNoZWQsIGFuZCBmaWxsZWQgd2l0aCBlYXJuZXN0IHZlbmVyYXRpb24uJyxcbiAgICBhY2NlbnQ6ICcjZmJiZjI0JyxcbiAgICBnbG93OiAncmdiYSgyNTEsIDE5MSwgMzYsIDAuNDUpJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZWFybmVzdCcsXG4gICAgbGFiZWw6ICdFYXJuZXN0JyxcbiAgICBzaG9ydFRhZzogJ1NJTkNFUkUgR1JBVklUWScsXG4gICAgZGVmaW5pdGlvbjogJ0hlYXJ0ZmVsdCwgdW5ndWFyZGVkLCBhbmQgZGVlcGx5IHNlcmlvdXMgd2l0aG91dCBpcm9ueS4nLFxuICAgIGFjY2VudDogJyMzNGQzOTknLFxuICAgIGdsb3c6ICdyZ2JhKDUyLCAyMTEsIDE1MywgMC40NSknLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRPTkVfTUFQOiBSZWNvcmQ8VG9uZUlkLCBUb25lRGVzY3JpcHRvcj4gPSBPYmplY3QuZnJvbUVudHJpZXMoXG4gIFRPTkVTLm1hcCgodCkgPT4gW3QuaWQsIHRdKSxcbikgYXMgUmVjb3JkPFRvbmVJZCwgVG9uZURlc2NyaXB0b3I+O1xuXG5leHBvcnQgY29uc3QgUEFTU0FHRVM6IFBhc3NhZ2VEYXRhW10gPSBbXG4gIHtcbiAgICBpZDogJ3Bhcmxvci1jaHJvbmljbGVzJyxcbiAgICB0aXRsZTogJ1RoZSBBbGRlcm1hblx1MjAxOXMgR2VuZXJvc2l0eScsXG4gICAgc291cmNlOiAnVGhlIFBhcmxvciBDaHJvbmljbGVzLCBDaC4gSVYgKDE4ODQpJyxcbiAgICBvcGVuaW5nVG9uZTogJ0Zvcm1hbCAmIERlZmVyZW50aWFsJyxcbiAgICBhbm5vdGF0ZWRUZXh0OlxuICAgICAgJ01yLiBIYXJncmF2ZSB3YXMgdW5pdmVyc2FsbHkgcHJhaXNlZCBhY3Jvc3MgdGhlIHBhcmlzaCBmb3IgaGlzIGJvdW5kbGVzcyBjaGFyaXR5LCBoaXMgZGlnbmlmaWVkIGJlYXJpbmcsIGFuZCBhIGRldm90aW9uIHRvIHB1YmxpYyB2aXJ0dWUgdGhhdCB3YXMgW1ttZXJjaWZ1bGx5IGJyaWVmXV0gd2hlbmV2ZXIgdGhlIGNvbGxlY3Rpb24gcGxhdGUgcmVhY2hlZCBoaXMgcGV3LicsXG4gICAgdGFyZ2V0VG9uZTogJ3dyeScsXG4gICAgYnJlYWtkb3duOlxuICAgICAgJ1wiTWVyY2lmdWxseSBicmllZlwiIHF1aWV0bHkgZmxpcHMgdGhlIHJldmVyZW50aWFsIGxpc3QgaW50byBkcnksIHVuZGVyc3RhdGVkIGFtdXNlbWVudFx1MjAxNGV4cG9zaW5nIEhhcmdyYXZlXHUyMDE5cyBwZXJmb3JtYXRpdmUgdmlydHVlIHdpdGhvdXQgcmFpc2luZyB0aGUgbmFycmF0b3JcdTIwMTlzIHZvaWNlLicsXG4gICAgcGl2b3RIaW50OiAnTG9vayBuZWFyIHRoZSBlbmQgd2hlcmUgdGhlIG5hcnJhdG9yIHF1YWxpZmllcyBIYXJncmF2ZVx1MjAxOXMgZGV2b3Rpb24gdG8gdmlydHVlLicsXG4gICAgdG9uZUhpbnQ6ICdUaGUgbmFycmF0b3IgaXMgYW11c2VkIHJhdGhlciB0aGFuIGZ1cmlvdXNcdTIwMTRjaG9vc2UgdGhlIGRyeSwgdW5kZXJzdGF0ZWQgcmVnaXN0ZXIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXNoYm91cm5lLWhhbGwnLFxuICAgIHRpdGxlOiAnRXZlbmluZyBhdCBBc2hib3VybmUnLFxuICAgIHNvdXJjZTogJ0xldHRlcnMgZnJvbSBBc2hib3VybmUgSGFsbCAoMTg3OSknLFxuICAgIG9wZW5pbmdUb25lOiAnUG9saXRlICYgQWRtaXJhdGl2ZScsXG4gICAgYW5ub3RhdGVkVGV4dDpcbiAgICAgICdMYWR5IFZlcm5leSBzcG9rZSBvZnRlbiBvZiBoZXIgbGF0ZSBodXNiYW5kXHUyMDE5cyBub2JsZSBzYWNyaWZpY2VzLCBsb3dlcmluZyBoZXIgZXllcyBbW3dpdGggY2FsY3VsYXRlZCBwaWV0eV1dIGJlZm9yZSBpbnF1aXJpbmcgd2hldGhlciB0aGUgc29saWNpdG9yIGhhZCB5ZXQgYXBwcmFpc2VkIHRoZSB0aW1iZXIgb24gdGhlIG5vcnRoIGVzdGF0ZS4nLFxuICAgIHRhcmdldFRvbmU6ICdzYXJkb25pYycsXG4gICAgYnJlYWtkb3duOlxuICAgICAgJ1wiV2l0aCBjYWxjdWxhdGVkIHBpZXR5XCIgcGllcmNlcyB0aGUgZmFjYWRlIG9mIGdyaWVmIHdpdGggZ3JpbSwgc2tlcHRpY2FsIG1vY2tlcnlcdTIwMTR0dXJuaW5nIGEgc29sZW1uIHdpZG93XHUyMDE5cyBnZXN0dXJlIGludG8gYSBjb2xkbHkgc3RhZ2VkIHBlcmZvcm1hbmNlLicsXG4gICAgcGl2b3RIaW50OiAnRmluZCB0aGUgcGhyYXNlIHRoYXQgcmVmcmFtZXMgTGFkeSBWZXJuZXlcdTIwMTlzIHNob3cgb2YgbW91cm5pbmcgYXMgZGVsaWJlcmF0ZS4nLFxuICAgIHRvbmVIaW50OiAnVGhpcyBnb2VzIHNoYXJwZXIgdGhhbiBnZW50bGUgaHVtb3JcdTIwMTR0aGUgbmFycmF0b3Igc2VlcyBjeW5pY2FsIGNhbGN1bGF0aW9uLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dpbnRlci1lc3RhdGUnLFxuICAgIHRpdGxlOiAnVGhlIENvbnNlcnZhdG9yeSBLZXlzJyxcbiAgICBzb3VyY2U6ICdUaGUgV2ludGVyIEVzdGF0ZSwgQm9vayBJSSAoMTg5NiknLFxuICAgIG9wZW5pbmdUb25lOiAnRGVzY3JpcHRpdmUgJiBDYWxtJyxcbiAgICBhbm5vdGF0ZWRUZXh0OlxuICAgICAgJ1RoZSBnbGFzc2hvdXNlIHN0aWxsIGhlbGQgdGhlIGZhaW50IHNjZW50IG9mIG9yYW5nZSBibG9zc29tLCB0aG91Z2ggdGhlIGlyb24gYmVuY2hlcyBzdG9vZCBlbXB0eSBhbmQgdGhlIGJyYXNzIHdhdGVyaW5nIGNhbnMgcmVtYWluZWQgW1tzdGlsbCB1bnRvdWNoZWQgYnkgdXNlXV0sIGtlZXBpbmcgYSBxdWlldCB2aWdpbCBvdmVyIHN1bW1lcnMgdGhhdCB3b3VsZCBub3QgcmV0dXJuLicsXG4gICAgdGFyZ2V0VG9uZTogJ2VsZWdpYWMnLFxuICAgIGJyZWFrZG93bjpcbiAgICAgICdcIlN0aWxsIHVudG91Y2hlZCBieSB1c2VcIiBwaXZvdHMgbmV1dHJhbCBhcmNoaXRlY3R1cmFsIGRlc2NyaXB0aW9uIGludG8gbW91cm5mdWwgcmV2ZXJlbmNlIGZvciBhIHZhbmlzaGVkIHNlYXNvblx1MjAxNGRpZ25pZmllZCwgd2lzdGZ1bCwgYW5kIHVubWlzdGFrYWJseSBlbGVnaWFjLicsXG4gICAgcGl2b3RIaW50OiAnTm90aWNlIHRoZSBwaHJhc2UgZGVzY3JpYmluZyB0aGUgZm9yZ290dGVuIHRvb2xzIHRoYXQgc2lnbmFscyB2YW5pc2hlZCBzdW1tZXJzLicsXG4gICAgdG9uZUhpbnQ6ICdGb2N1cyBvbiB0aGUgZGlnbmlmaWVkLCB3aXN0ZnVsIG1vdXJuaW5nIGZvciBhIHBhc3NpbmcgZXJhLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JlbHZlZGVyZS1zZWFzb24nLFxuICAgIHRpdGxlOiAnVGhlIEdyYW5kIFByb21lbmFkZScsXG4gICAgc291cmNlOiAnQSBTZWFzb24gYXQgQmVsdmVkZXJlICgxOTAyKScsXG4gICAgb3BlbmluZ1RvbmU6ICdBcHByZWNpYXRpdmUgJiBDdWx0dXJlZCcsXG4gICAgYW5ub3RhdGVkVGV4dDpcbiAgICAgICdDbGFyYSBhZG1pcmVkIHRoZSBlZmZvcnRsZXNzIGdyYWNlIG9mIHRoZSBkcmF3aW5nIHJvb20sIGl0cyBzaWxrIHNjcmVlbnMgYW5kIGh1c2hlZCBzaWx2ZXIgc2VydmljZSwgeWV0IHNoZSBmZWx0IGFuIFtbdW5lYXN5IGFkbWlyYXRpb25dXSBmb3IgYSB3b3JsZCBzbyBwZXJmZWN0bHkgcG9saXNoZWQgdGhhdCBubyBob25lc3QgZ3JpZWYgY291bGQgbGVhdmUgYSBtYXJrIHVwb24gaXQuJyxcbiAgICB0YXJnZXRUb25lOiAnYW1iaXZhbGVudCcsXG4gICAgYnJlYWtkb3duOlxuICAgICAgJ1wiVW5lYXN5IGFkbWlyYXRpb25cIiBleHBsaWNpdGx5IHlva2VzIGF0dHJhY3Rpb24gYW5kIHJlY29pbCB0b2dldGhlclx1MjAxNHJldmVhbGluZyBhIG5hcnJhdG9yIHNpbXVsdGFuZW91c2x5IHNlZHVjZWQgYnkgcmVmaW5lbWVudCBhbmQgdHJvdWJsZWQgYnkgaXRzIGVtb3Rpb25hbCBzdGVyaWxpdHkuJyxcbiAgICBwaXZvdEhpbnQ6ICdTY2FuIGZvciB0aGUgdHdvLXdvcmQgcGFpcmluZyB0aGF0IGhvbGRzIGJvdGggYXR0cmFjdGlvbiBhbmQgZGlzY29tZm9ydCBhdCBvbmNlLicsXG4gICAgdG9uZUhpbnQ6ICdUaGUgbmFycmF0b3IgaXMgcHVsbGVkIGluIHR3byBkaXJlY3Rpb25zIGF0IHRoZSBzYW1lIHRpbWUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY291bnRyeS1zb2xpY2l0b3InLFxuICAgIHRpdGxlOiAnVGhlIFNldHRsZW1lbnQgb2YgR3JleXN0b25lJyxcbiAgICBzb3VyY2U6ICdOb3RlcyBvZiBhIENvdW50cnkgU29saWNpdG9yICgxODg3KScsXG4gICAgb3BlbmluZ1RvbmU6ICdTeW1wYXRoZXRpYyAmIE1lYXN1cmVkJyxcbiAgICBhbm5vdGF0ZWRUZXh0OlxuICAgICAgJ1RoZSBjb3VzaW5zIHdlcHQgZWFybmVzdGx5IG92ZXIgdGhlIGFuY2VzdHJhbCBwb3J0cmFpdCBhbmQgc3dvcmUgdGhlIGhvdXNlIG11c3QgbmV2ZXIgYmUgcGFydGVkIHdpdGgsIHVudGlsIHRoZSBhdWN0aW9uZWVyIG5vdGVkIHRoZSByb29mIGNvdWxkIGJlIHNwYXJlZCBvbmx5IGJ5IHNlbGxpbmcgdGhlIHNvdXRoIG1lYWRvdyBbW2F0IGEgbW9kZXN0IHByb2ZpdF1dLCB1cG9uIHdoaWNoIHRoZWlyIHNvcnJvdyBncmV3IHJlbWFya2FibHkgY29tcG9zZWQuJyxcbiAgICB0YXJnZXRUb25lOiAncHJhZ21hdGljJyxcbiAgICBicmVha2Rvd246XG4gICAgICAnXCJBdCBhIG1vZGVzdCBwcm9maXRcIiBncm91bmRzIHRoZSB0aGVhdHJpY2FsIGZhbWlseSBzZW50aW1lbnQgaW4gdW5zZW50aW1lbnRhbCBsZWRnZXItYm9vayByZWFsaXR5LCBwaXZvdGluZyB0aGUgc2NlbmUgdG93YXJkIGNvb2wsIHByYWN0aWNhbCBjYWxjdWxhdGlvbi4nLFxuICAgIHBpdm90SGludDogJ0xvb2sgZm9yIHRoZSBmaW5hbmNpYWwgcGhyYXNlIHRoYXQgYWJydXB0bHkgY2FsbXMgdGhlIGZhbWlseVx1MjAxOXMgdGhlYXRyaWNhbCBncmllZi4nLFxuICAgIHRvbmVIaW50OiAnVGhlIHNoaWZ0IGNlbnRlcnMgb24gcHJhY3RpY2FsLCB1bnNlbnRpbWVudGFsIHJlYWwtd29ybGQgY2FsY3VsYXRpb24uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2xlcmVzdG9yeS1wYXBlcnMnLFxuICAgIHRpdGxlOiAnVGhlIENvbW1pdHRlZVx1MjAxOXMgVmVyZGljdCcsXG4gICAgc291cmNlOiAnVGhlIENsZXJlc3RvcnkgUGFwZXJzICgxODY4KScsXG4gICAgb3BlbmluZ1RvbmU6ICdNZWFzdXJlZCAmIE9mZmljaWFsJyxcbiAgICBhbm5vdGF0ZWRUZXh0OlxuICAgICAgJ1RoZSBib2FyZCBkZWxpYmVyYXRlZCBmb3IgdGhyZWUgZnVsbCBhZnRlcm5vb25zIG9uIHRoZSBwbGlnaHQgb2YgdGhlIG1pbGwgYXBwcmVudGljZXMsIHByb2R1Y2luZyBhIGhhbmRzb21lIGxlYXRoZXItYm91bmQgcmVwb3J0IHdob3NlIGVsb3F1ZW5jZSB3YXMgbWF0Y2hlZCBvbmx5IGJ5IGl0cyBbW21hZ25pZmljZW50IHVzZWxlc3NuZXNzXV0gdG8gYW55b25lIHVuZGVyIHR3ZWx2ZSB5ZWFycyBvZiBhZ2UuJyxcbiAgICB0YXJnZXRUb25lOiAnY2F1c3RpYycsXG4gICAgYnJlYWtkb3duOlxuICAgICAgJ1wiTWFnbmlmaWNlbnQgdXNlbGVzc25lc3NcIiBkZWxpdmVycyBhIHNjYXRoaW5nLCBjb3Jyb3NpdmUgaW5kaWN0bWVudFx1MjAxNHdlYXBvbml6aW5nIHRoZSBib2FyZFx1MjAxOXMgb3duIGdyYW5kaW9zaXR5IHRvIGV4cG9zZSBpdHMgbW9yYWwgZmFpbHVyZS4nLFxuICAgIHBpdm90SGludDogJ0ZpbmQgdGhlIG94eW1vcm9uIHRoYXQgc2xhc2hlcyB0aHJvdWdoIHRoZSBjb21taXR0ZWVcdTIwMTlzIHNlbGYtaW1wb3J0YW5jZS4nLFxuICAgIHRvbmVIaW50OiAnVGhpcyBqdWRnbWVudCBpcyBmYXIgbW9yZSBiaXRpbmcgYW5kIHNjYXRoaW5nIHRoYW4gbWlsZCBpcm9ueS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwcm92aW5jaWFsLWxlZGdlcicsXG4gICAgdGl0bGU6ICdUaGUgRGVwYXJ0dXJlIG9mIHRoZSBNYWlsIENvYWNoJyxcbiAgICBzb3VyY2U6ICdUaGUgUHJvdmluY2lhbCBMZWRnZXIgKDE4OTEpJyxcbiAgICBvcGVuaW5nVG9uZTogJ0RyYW1hdGljICYgVXJnZW50JyxcbiAgICBhbm5vdGF0ZWRUZXh0OlxuICAgICAgJ0hhbGYgdGhlIHN0cmVldCBwcmVzc2VkIGFnYWluc3QgdGhlIHJhaWxpbmdzIGFzIHRoZSBydW5hd2F5IGJheSBtYXJlIGJvbHRlZCBwYXN0IHRoZSBhcG90aGVjYXJ5LCB3aGlsZSBEci4gUGVuZGVsdG9uIHBhdXNlZCBhdCBoaXMgZG9vcndheSwgbm90ZWQgdGhlIGFuZ2xlIG9mIHRoZSB3aGVlbCBbW3dpdGggY2xpbmljYWwgaW50ZXJlc3RdXSwgYW5kIHJlc3VtZWQgd2luZGluZyBoaXMgcG9ja2V0IHdhdGNoLicsXG4gICAgdGFyZ2V0VG9uZTogJ2RldGFjaGVkJyxcbiAgICBicmVha2Rvd246XG4gICAgICAnXCJXaXRoIGNsaW5pY2FsIGludGVyZXN0XCIgc3RyaXBzIGFsbCBlbW90aW9uYWwgaGVhdCBmcm9tIGEgY2hhb3RpYyBzdHJlZXQgY3Jpc2lzLCBsb2NraW5nIHRoZSBwZXJzcGVjdGl2ZSBpbnRvIGNvb2wsIHVubW92ZWQgb2JzZXJ2YXRpb24uJyxcbiAgICBwaXZvdEhpbnQ6ICdMb29rIGZvciB0aGUgcGhyYXNlIGRlc2NyaWJpbmcgaG93IERyLiBQZW5kZWx0b24gb2JzZXJ2ZXMgdGhlIGNvbW1vdGlvbi4nLFxuICAgIHRvbmVIaW50OiAnTm90aWNlIHRoZSBuYXJyYXRvclx1MjAxOXMgY29vbCwgdW5lbW90aW9uYWwgZGlzdGFuY2UgZnJvbSB0aGUgY2hhb3MuJyxcbiAgfSxcbl07XG5cbi8qKlxuICogUGFyc2VzIGFubm90YXRlZFRleHQgY29udGFpbmluZyBbW3Bpdm90IHBocmFzZV1dIGludG8gc2VsZWN0YWJsZSB0b2tlbnMuXG4gKiBUaGUgcGl2b3QgcGhyYXNlIHNoYXJlcyBvbmUgZ3JvdXBJZCBzbyBjbGlja2luZyBhbnkgd29yZCBpbiBpdCBoaWdobGlnaHRzXG4gKiB0aGUgZW50aXJlIHBpdm90IHBocmFzZSBjbGVhbmx5OyBldmVyeSBvdGhlciB3b3JkIGhhcyBpdHMgb3duIGdyb3VwSWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwYXJzZVBhc3NhZ2VUb2tlbnMocGFzc2FnZTogUGFzc2FnZURhdGEpOiB7XG4gIHRva2VuczogUGFzc2FnZVRva2VuW107XG4gIHBpdm90R3JvdXBJZDogbnVtYmVyO1xuICBwaXZvdFRleHQ6IHN0cmluZztcbn0ge1xuICBjb25zdCB0b2tlbnM6IFBhc3NhZ2VUb2tlbltdID0gW107XG4gIGxldCBuZXh0R3JvdXBJZCA9IDA7XG4gIGxldCBwaXZvdEdyb3VwSWQgPSAtMTtcbiAgbGV0IHBpdm90VGV4dCA9ICcnO1xuXG4gIGNvbnN0IHBhcnRzID0gcGFzc2FnZS5hbm5vdGF0ZWRUZXh0LnNwbGl0KC8oXFxbXFxbLio/XFxdXFxdKS9nKTtcblxuICBmb3IgKGNvbnN0IHBhcnQgb2YgcGFydHMpIHtcbiAgICBpZiAoIXBhcnQpIGNvbnRpbnVlO1xuICAgIGNvbnN0IGlzQnJhY2tldGVkID0gcGFydC5zdGFydHNXaXRoKCdbWycpICYmIHBhcnQuZW5kc1dpdGgoJ11dJyk7XG4gICAgY29uc3QgY2xlYW4gPSBpc0JyYWNrZXRlZCA/IHBhcnQuc2xpY2UoMiwgLTIpIDogcGFydDtcblxuICAgIGlmIChpc0JyYWNrZXRlZCkge1xuICAgICAgY29uc3QgZ2lkID0gbmV4dEdyb3VwSWQrKztcbiAgICAgIHBpdm90R3JvdXBJZCA9IGdpZDtcbiAgICAgIHBpdm90VGV4dCA9IGNsZWFuLnRyaW0oKTtcbiAgICAgIGNvbnN0IHdvcmRzID0gY2xlYW4udHJpbSgpLnNwbGl0KC9cXHMrLyk7XG4gICAgICBmb3IgKGNvbnN0IHcgb2Ygd29yZHMpIHtcbiAgICAgICAgdG9rZW5zLnB1c2goe1xuICAgICAgICAgIGdyb3VwSWQ6IGdpZCxcbiAgICAgICAgICB0ZXh0OiB3LFxuICAgICAgICAgIHNlbGVjdGFibGU6IHRydWUsXG4gICAgICAgICAgaXNQaXZvdDogdHJ1ZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHdvcmRzID0gY2xlYW4udHJpbSgpLnNwbGl0KC9cXHMrLykuZmlsdGVyKEJvb2xlYW4pO1xuICAgICAgZm9yIChjb25zdCB3IG9mIHdvcmRzKSB7XG4gICAgICAgIC8vIEF0dGFjaCBwdXJlIHB1bmN0dWF0aW9uIHRvIHByZXZpb3VzIHRva2VuIGlmIG5lZWRlZCAoZS5nLiwgY29tbWEgcmlnaHQgYWZ0ZXIgW1suLi5dXSlcbiAgICAgICAgaWYgKC9eWywuOzohP1x1MjAxNF0rJC8udGVzdCh3KSAmJiB0b2tlbnMubGVuZ3RoID4gMCkge1xuICAgICAgICAgIHRva2Vuc1t0b2tlbnMubGVuZ3RoIC0gMV0udGV4dCArPSB3O1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIHRva2Vucy5wdXNoKHtcbiAgICAgICAgICBncm91cElkOiBuZXh0R3JvdXBJZCsrLFxuICAgICAgICAgIHRleHQ6IHcsXG4gICAgICAgICAgc2VsZWN0YWJsZTogdHJ1ZSxcbiAgICAgICAgICBpc1Bpdm90OiBmYWxzZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHsgdG9rZW5zLCBwaXZvdEdyb3VwSWQsIHBpdm90VGV4dCB9O1xufVxuIiwgImltcG9ydCB7IFRPTkVTIH0gZnJvbSAnLi9kYXRhL3Bhc3NhZ2VzJztcbmltcG9ydCB0eXBlIHsgVG9uZUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGh1ZTogJ2dvbGQnIHwgJ3RlYWwnO1xufVxuXG5pbnRlcmZhY2UgUmFkYXJQdWxzZSB7XG4gIGFnZTogbnVtYmVyO1xuICBtYXhBZ2U6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgb3JpZ2luWDogbnVtYmVyO1xuICBvcmlnaW5ZOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xufVxuXG4vKipcbiAqIEZ1bGwtdmlld3BvcnQgZGFyay1lZGl0b3JpYWwgcmFkYXIgYmFja2Ryb3AgY2FudmFzIHdpdGggcm90YXRpbmcgYXN0cm9sYWJlIHJpbmdzLFxuICogc3VidGxlIGNvb3JkaW5hdGUgaGFpcmxpbmVzLCBkcmlmdGluZyBpbmsvZ29sZCBtb3RlcywgYW5kIHJlYWN0aXZlIHNvbmFyIHB1bHNlcy5cbiAqL1xuZXhwb3J0IGNsYXNzIEJhY2tkcm9wUmFkYXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBtb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHB1bHNlczogUmFkYXJQdWxzZVtdID0gW107XG4gIHByaXZhdGUgZXJyb3JGbGFzaCA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUgZm9yIGJhY2tkcm9wJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5zZWVkTW90ZXMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkTW90ZXMoKTogdm9pZCB7XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzg7IGkrKykge1xuICAgICAgdGhpcy5tb3Rlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDA4LFxuICAgICAgICB2eTogLTAuMDA0IC0gTWF0aC5yYW5kb20oKSAqIDAuMDA3LFxuICAgICAgICByOiAxICsgTWF0aC5yYW5kb20oKSAqIDEuOCxcbiAgICAgICAgYWxwaGE6IDAuMTIgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgaHVlOiBpICUgMyA9PT0gMCA/ICd0ZWFsJyA6ICdnb2xkJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMud2lkdGggKiBkcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogZHByKSk7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgfVxuXG4gIHRyaWdnZXJTdWNjZXNzUHVsc2UoY29sb3IgPSAnIzJkZDRiZicpOiB2b2lkIHtcbiAgICB0aGlzLnB1bHNlcy5wdXNoKHtcbiAgICAgIGFnZTogMCxcbiAgICAgIG1heEFnZTogMS4zNSxcbiAgICAgIGNvbG9yLFxuICAgICAgb3JpZ2luWDogdGhpcy53aWR0aCAqIDAuNjgsXG4gICAgICBvcmlnaW5ZOiB0aGlzLmhlaWdodCAqIDAuNTIsXG4gICAgICBtYXhSYWRpdXM6IE1hdGgubWF4KHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KSAqIDAuODUsXG4gICAgfSk7XG4gIH1cblxuICB0cmlnZ2VyRXJyb3JGbGFzaCgpOiB2b2lkIHtcbiAgICB0aGlzLmVycm9yRmxhc2ggPSAxO1xuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG4gICAgaWYgKHRoaXMuZXJyb3JGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMuZXJyb3JGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMuZXJyb3JGbGFzaCAtIGR0ICogMi40KTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgbS54ICs9IG0udnggKiBkdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogZHQ7XG4gICAgICBpZiAobS55IDwgLTAuMDIpIHtcbiAgICAgICAgbS55ID0gMS4wMjtcbiAgICAgICAgbS54ID0gTWF0aC5yYW5kb20oKTtcbiAgICAgIH1cbiAgICAgIGlmIChtLnggPCAtMC4wMikgbS54ID0gMS4wMjtcbiAgICAgIGlmIChtLnggPiAxLjAyKSBtLnggPSAtMC4wMjtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wdWxzZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMucHVsc2VzW2ldLmFnZSArPSBkdDtcbiAgICAgIGlmICh0aGlzLnB1bHNlc1tpXS5hZ2UgPj0gdGhpcy5wdWxzZXNbaV0ubWF4QWdlKSB7XG4gICAgICAgIHRoaXMucHVsc2VzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgeyBjdHgsIHdpZHRoLCBoZWlnaHQsIHRpbWUgfSA9IHRoaXM7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIERlZXAgY2hhcmNvYWwgZWRpdG9yaWFsIGdyYWRpZW50XG4gICAgY29uc3QgYmcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB3aWR0aCAqIDAuNjgsXG4gICAgICBoZWlnaHQgKiAwLjQ4LFxuICAgICAgMjAsXG4gICAgICB3aWR0aCAqIDAuNSxcbiAgICAgIGhlaWdodCAqIDAuNSxcbiAgICAgIE1hdGgubWF4KHdpZHRoLCBoZWlnaHQpICogMC45LFxuICAgICk7XG4gICAgYmcuYWRkQ29sb3JTdG9wKDAsICcjMTgxZDI2Jyk7XG4gICAgYmcuYWRkQ29sb3JTdG9wKDAuNTUsICcjMTExNDFiJyk7XG4gICAgYmcuYWRkQ29sb3JTdG9wKDEsICcjMGIwZDEyJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIEZhaW50IGFyY2hpdmFsIGdyaWQgbGluZXNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIxMiwgMTYzLCA4MywgMC4wMzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBzdGVwID0gNjQ7XG4gICAgZm9yIChsZXQgeCA9ICh3aWR0aCAlIHN0ZXApICogMC41OyB4IDwgd2lkdGg7IHggKz0gc3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgaGVpZ2h0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IChoZWlnaHQgJSBzdGVwKSAqIDAuNTsgeSA8IGhlaWdodDsgeSArPSBzdGVwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh3aWR0aCwgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBTbG93bHkgcm90YXRpbmcgY29uY2VudHJpYyBlZGl0b3JpYWwgYXN0cm9sYWJlIHJpbmdzXG4gICAgY29uc3QgY3ggPSB3aWR0aCAqIDAuNjg7XG4gICAgY29uc3QgY3kgPSBoZWlnaHQgKiAwLjUyO1xuICAgIGNvbnN0IG1heFIgPSBNYXRoLm1pbih3aWR0aCwgaGVpZ2h0KSAqIDAuNzI7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8PSA0OyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSAobWF4UiAqIGkpIC8gNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgICAgaSAlIDIgPT09IDAgPyAncmdiYSg0NSwgMjEyLCAxOTEsIDAuMTIpJyA6ICdyZ2JhKDIzMiwgMTg0LCAxMDksIDAuMTEpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFJvdGF0aW5nIHN1YnRsZSByYWRhciBzd2VlcCBhcm1cbiAgICBjb25zdCBzd2VlcEFuZ2xlID0gdGltZSAqIDAuMjI7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgucm90YXRlKHN3ZWVwQW5nbGUpO1xuICAgIGNvbnN0IHN3ZWVwR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCBtYXhSLCAwKTtcbiAgICBzd2VlcEdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMC4yNCknKTtcbiAgICBzd2VlcEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMCknKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzd2VlcEdyYWQ7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCAwKTtcbiAgICBjdHgubGluZVRvKG1heFIsIDApO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFN1YnRsZSBzd2VlcCB3ZWRnZVxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0NSwgMjEyLCAxOTEsIDAuMDQ1KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgMCk7XG4gICAgY3R4LmFyYygwLCAwLCBtYXhSLCAtMC4zNSwgMCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gRHJpZnRpbmcgaW5rL2dvbGQgZHVzdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG0ueCAqIHdpZHRoLCBtLnkgKiBoZWlnaHQsIG0uciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9XG4gICAgICAgIG0uaHVlID09PSAndGVhbCdcbiAgICAgICAgICA/IGByZ2JhKDQ1LCAyMTIsIDE5MSwgJHttLmFscGhhfSlgXG4gICAgICAgICAgOiBgcmdiYSgyMzIsIDE4NCwgMTA5LCAke20uYWxwaGF9KWA7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIFJlYWN0aXZlIHNvbmFyIHB1bHNlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnB1bHNlcykge1xuICAgICAgY29uc3QgdCA9IHAuYWdlIC8gcC5tYXhBZ2U7XG4gICAgICBjb25zdCBlYXNlZCA9IDEgLSBNYXRoLnBvdygxIC0gdCwgMyk7XG4gICAgICBjb25zdCByID0gNDAgKyBlYXNlZCAqIHAubWF4UmFkaXVzO1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHQpICogMC40MjtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAub3JpZ2luWCwgcC5vcmlnaW5ZLCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi41ICogKDEgLSB0ICogMC41KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gRXJyb3IgY3JpbXNvbiB2aWduZXR0ZSBmbGFzaFxuICAgIGlmICh0aGlzLmVycm9yRmxhc2ggPiAwKSB7XG4gICAgICBjb25zdCB2ZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgd2lkdGggKiAwLjUsXG4gICAgICAgIGhlaWdodCAqIDAuNSxcbiAgICAgICAgTWF0aC5taW4od2lkdGgsIGhlaWdodCkgKiAwLjI1LFxuICAgICAgICB3aWR0aCAqIDAuNSxcbiAgICAgICAgaGVpZ2h0ICogMC41LFxuICAgICAgICBNYXRoLm1heCh3aWR0aCwgaGVpZ2h0KSAqIDAuNzIsXG4gICAgICApO1xuICAgICAgdmcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDIzOSwgNjgsIDY4LCAwKScpO1xuICAgICAgdmcuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDIzOSwgNjgsIDY4LCAke3RoaXMuZXJyb3JGbGFzaCAqIDAuMjh9KWApO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHZnO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHdpZHRoLCBoZWlnaHQpO1xuICAgIH1cbiAgfVxufVxuXG5pbnRlcmZhY2UgV2hlZWxQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFRvbmVXaGVlbENhbGxiYWNrcyB7XG4gIG9uU2VsZWN0VG9uZTogKHRvbmU6IFRvbmVJZCkgPT4gdm9pZDtcbiAgb25Ib3ZlclRvbmU6ICh0b25lOiBUb25lSWQgfCBudWxsKSA9PiB2b2lkO1xuICBvbkxvY2tDbGljazogKCkgPT4gdm9pZDtcbn1cblxuLyoqXG4gKiBJbnRlcmFjdGl2ZSBnbG93aW5nIHJhZGlhbCB0b25lIHdoZWVsIHJlbmRlcmVkIG9uIGEgaGlnaC1EUFIgMkQgY2FudmFzLlxuICogU3VwcG9ydHMgcG9pbnRlciBjbGljaywgZHJhZy10by1zY3J1YiwgaG92ZXIgaGlnaGxpZ2h0LCBjZW50ZXIgTG9jayBodWIsXG4gKiBnbG93aW5nIHJhZGlhbCBwdWxzZXMgb24gc3VjY2VzcywgYW5kIHN1YnRsZSBzaHVkZGVyIGZsYXNoIG9uIGVycm9yLlxuICovXG5leHBvcnQgY2xhc3MgVG9uZVdoZWVsQ2FudmFzIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGNhbGxiYWNrczogVG9uZVdoZWVsQ2FsbGJhY2tzO1xuICBwcml2YXRlIHNpemUgPSAzNjA7XG4gIHByaXZhdGUgdGltZSA9IDA7XG5cbiAgcHJpdmF0ZSBzZWxlY3RlZEluZGV4OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBob3ZlcmVkSW5kZXg6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGh1YkhvdmVyZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgY2FuTG9jayA9IGZhbHNlO1xuICBwcml2YXRlIGxvY2tlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgbmVlZGxlQW5nbGUgPSAtTWF0aC5QSSAvIDI7XG4gIHByaXZhdGUgdGFyZ2V0QW5nbGUgPSAtTWF0aC5QSSAvIDI7XG4gIHByaXZhdGUgcHVsc2VSaW5nID0gMDtcbiAgcHJpdmF0ZSBwdWxzZUNvbG9yID0gJyMyZGQ0YmYnO1xuICBwcml2YXRlIGVycm9yU2hha2UgPSAwO1xuICBwcml2YXRlIHBhcnRpY2xlczogV2hlZWxQYXJ0aWNsZVtdID0gW107XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgY2FsbGJhY2tzOiBUb25lV2hlZWxDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlIGZvciB0b25lIHdoZWVsJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgY3NzU2l6ZSA9IE1hdGgubWF4KDIyMCwgTWF0aC5taW4ocmVjdC53aWR0aCB8fCAzNDAsIHJlY3QuaGVpZ2h0IHx8IDM0MCkpO1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMuc2l6ZSA9IGNzc1NpemU7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKGNzc1NpemUgKiBkcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IoY3NzU2l6ZSAqIGRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgfVxuXG4gIHNldFN0YXRlKG9wdHM6IHtcbiAgICBzZWxlY3RlZFRvbmU6IFRvbmVJZCB8IG51bGw7XG4gICAgY2FuTG9jazogYm9vbGVhbjtcbiAgICBsb2NrZWQ6IGJvb2xlYW47XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLmNhbkxvY2sgPSBvcHRzLmNhbkxvY2s7XG4gICAgdGhpcy5sb2NrZWQgPSBvcHRzLmxvY2tlZDtcbiAgICBpZiAob3B0cy5zZWxlY3RlZFRvbmUgPT09IG51bGwpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRJbmRleCA9IG51bGw7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGlkeCA9IFRPTkVTLmZpbmRJbmRleCgodCkgPT4gdC5pZCA9PT0gb3B0cy5zZWxlY3RlZFRvbmUpO1xuICAgICAgaWYgKGlkeCA+PSAwKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRJbmRleCA9IGlkeDtcbiAgICAgICAgdGhpcy50YXJnZXRBbmdsZSA9IHRoaXMuc2VnbWVudENlbnRlckFuZ2xlKGlkeCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgdHJpZ2dlclN1Y2Nlc3NQdWxzZShjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5wdWxzZVJpbmcgPSAxO1xuICAgIHRoaXMucHVsc2VDb2xvciA9IGNvbG9yO1xuICAgIGNvbnN0IGN4ID0gdGhpcy5zaXplIC8gMjtcbiAgICBjb25zdCBjeSA9IHRoaXMuc2l6ZSAvIDI7XG4gICAgY29uc3QgYmFzZVIgPSB0aGlzLnNpemUgKiAwLjI0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjY7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChNYXRoLlBJICogMiAqIGkpIC8gMjYgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjI7XG4gICAgICBjb25zdCBzcGQgPSA2NSArIE1hdGgucmFuZG9tKCkgKiAxMTU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogY3ggKyBNYXRoLmNvcyhhKSAqIGJhc2VSLFxuICAgICAgICB5OiBjeSArIE1hdGguc2luKGEpICogYmFzZVIsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGEpICogc3BkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjY1ICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgICAgY29sb3I6IGkgJSAyID09PSAwID8gY29sb3IgOiAnI2Y0ZWZlNicsXG4gICAgICAgIHNpemU6IDEuOCArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICB0cmlnZ2VyRXJyb3JGbGFzaCgpOiB2b2lkIHtcbiAgICB0aGlzLmVycm9yU2hha2UgPSAxO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWdtZW50Q2VudGVyQW5nbGUoaWR4OiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHNsaWNlID0gKE1hdGguUEkgKiAyKSAvIFRPTkVTLmxlbmd0aDtcbiAgICByZXR1cm4gLU1hdGguUEkgLyAyICsgaWR4ICogc2xpY2U7XG4gIH1cblxuICBwcml2YXRlIGhpdFRlc3QoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB7IHpvbmU6ICdodWInIHwgJ3NlZ21lbnQnIHwgJ25vbmUnOyBpbmRleDogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB4ID0gY2xpZW50WCAtIHJlY3QubGVmdCAtIHJlY3Qud2lkdGggLyAyO1xuICAgIGNvbnN0IHkgPSBjbGllbnRZIC0gcmVjdC50b3AgLSByZWN0LmhlaWdodCAvIDI7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoeCwgeSk7XG4gICAgY29uc3Qgb3V0ZXJSID0gTWF0aC5taW4ocmVjdC53aWR0aCwgcmVjdC5oZWlnaHQpICogMC40NztcbiAgICBjb25zdCBpbm5lclIgPSBvdXRlclIgKiAwLjM2O1xuXG4gICAgaWYgKGRpc3QgPD0gaW5uZXJSICogMC45Nikge1xuICAgICAgcmV0dXJuIHsgem9uZTogJ2h1YicsIGluZGV4OiAtMSB9O1xuICAgIH1cbiAgICBpZiAoZGlzdCA+IGlubmVyUiAqIDAuOTYgJiYgZGlzdCA8PSBvdXRlclIgKiAxLjA0KSB7XG4gICAgICBjb25zdCBzbGljZSA9IChNYXRoLlBJICogMikgLyBUT05FUy5sZW5ndGg7XG4gICAgICBsZXQgYW5nbGUgPSBNYXRoLmF0YW4yKHksIHgpICsgTWF0aC5QSSAvIDIgKyBzbGljZSAvIDI7XG4gICAgICB3aGlsZSAoYW5nbGUgPCAwKSBhbmdsZSArPSBNYXRoLlBJICogMjtcbiAgICAgIHdoaWxlIChhbmdsZSA+PSBNYXRoLlBJICogMikgYW5nbGUgLT0gTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBpbmRleCA9IE1hdGguZmxvb3IoYW5nbGUgLyBzbGljZSkgJSBUT05FUy5sZW5ndGg7XG4gICAgICByZXR1cm4geyB6b25lOiAnc2VnbWVudCcsIGluZGV4IH07XG4gICAgfVxuICAgIHJldHVybiB7IHpvbmU6ICdub25lJywgaW5kZXg6IC0xIH07XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMubG9ja2VkKSByZXR1cm47XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLmhpdFRlc3QoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgaWYgKGhpdC56b25lID09PSAnaHViJykge1xuICAgICAgICBpZiAodGhpcy5jYW5Mb2NrKSB7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Mb2NrQ2xpY2soKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoaGl0LnpvbmUgPT09ICdzZWdtZW50Jykge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICB0aGlzLmNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZT8uKGUucG9pbnRlcklkKTtcbiAgICAgICAgdGhpcy5zZWxlY3RCeUluZGV4KGhpdC5pbmRleCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLmhpdFRlc3QoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgaWYgKHRoaXMuaXNEcmFnZ2luZyAmJiAhdGhpcy5sb2NrZWQgJiYgaGl0LnpvbmUgPT09ICdzZWdtZW50Jykge1xuICAgICAgICBpZiAoaGl0LmluZGV4ICE9PSB0aGlzLnNlbGVjdGVkSW5kZXgpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdEJ5SW5kZXgoaGl0LmluZGV4KTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHRoaXMuaHViSG92ZXJlZCA9IGhpdC56b25lID09PSAnaHViJyAmJiB0aGlzLmNhbkxvY2sgJiYgIXRoaXMubG9ja2VkO1xuICAgICAgY29uc3QgbmV4dEhvdmVyID0gaGl0LnpvbmUgPT09ICdzZWdtZW50JyAmJiAhdGhpcy5sb2NrZWQgPyBoaXQuaW5kZXggOiBudWxsO1xuICAgICAgaWYgKG5leHRIb3ZlciAhPT0gdGhpcy5ob3ZlcmVkSW5kZXgpIHtcbiAgICAgICAgdGhpcy5ob3ZlcmVkSW5kZXggPSBuZXh0SG92ZXI7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uSG92ZXJUb25lKG5leHRIb3ZlciAhPT0gbnVsbCA/IFRPTkVTW25leHRIb3Zlcl0uaWQgOiBudWxsKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9XG4gICAgICAgIGhpdC56b25lID09PSAnc2VnbWVudCcgfHwgKGhpdC56b25lID09PSAnaHViJyAmJiB0aGlzLmNhbkxvY2spXG4gICAgICAgICAgPyAncG9pbnRlcidcbiAgICAgICAgICA6ICdkZWZhdWx0JztcbiAgICB9KTtcblxuICAgIGNvbnN0IGVuZERyYWcgPSAoKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB9O1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZERyYWcpO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmREcmFnKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuaHViSG92ZXJlZCA9IGZhbHNlO1xuICAgICAgaWYgKHRoaXMuaG92ZXJlZEluZGV4ICE9PSBudWxsKSB7XG4gICAgICAgIHRoaXMuaG92ZXJlZEluZGV4ID0gbnVsbDtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Ib3ZlclRvbmUobnVsbCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdEJ5SW5kZXgoaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkSW5kZXggPSBpZHg7XG4gICAgdGhpcy50YXJnZXRBbmdsZSA9IHRoaXMuc2VnbWVudENlbnRlckFuZ2xlKGlkeCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RUb25lKFRPTkVTW2lkeF0uaWQpO1xuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG5cbiAgICAvLyBTaG9ydGVzdC1wYXRoIGFuZ3VsYXIgaW50ZXJwb2xhdGlvbiBmb3IgcmFkYXIgbmVlZGxlXG4gICAgbGV0IGRpZmYgPSB0aGlzLnRhcmdldEFuZ2xlIC0gdGhpcy5uZWVkbGVBbmdsZTtcbiAgICB3aGlsZSAoZGlmZiA+IE1hdGguUEkpIGRpZmYgLT0gTWF0aC5QSSAqIDI7XG4gICAgd2hpbGUgKGRpZmYgPCAtTWF0aC5QSSkgZGlmZiArPSBNYXRoLlBJICogMjtcbiAgICB0aGlzLm5lZWRsZUFuZ2xlICs9IGRpZmYgKiBNYXRoLm1pbigxLCBkdCAqIDE0KTtcblxuICAgIGlmICh0aGlzLnB1bHNlUmluZyA+IDApIHtcbiAgICAgIHRoaXMucHVsc2VSaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5wdWxzZVJpbmcgLSBkdCAqIDEuMzUpO1xuICAgIH1cbiAgICBpZiAodGhpcy5lcnJvclNoYWtlID4gMCkge1xuICAgICAgdGhpcy5lcnJvclNoYWtlID0gTWF0aC5tYXgoMCwgdGhpcy5lcnJvclNoYWtlIC0gZHQgKiAyLjgpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ4ICo9IDAuOTY7XG4gICAgICBwLnZ5ICo9IDAuOTY7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgY3R4LCBzaXplLCB0aW1lIH0gPSB0aGlzO1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgc2l6ZSwgc2l6ZSk7XG5cbiAgICBjb25zdCBzaGFrZVggPVxuICAgICAgdGhpcy5lcnJvclNoYWtlID4gMCA/IE1hdGguc2luKHRpbWUgKiA1NSkgKiB0aGlzLmVycm9yU2hha2UgKiA1IDogMDtcbiAgICBjb25zdCBjeCA9IHNpemUgLyAyICsgc2hha2VYO1xuICAgIGNvbnN0IGN5ID0gc2l6ZSAvIDI7XG4gICAgY29uc3Qgb3V0ZXJSID0gc2l6ZSAqIDAuNDY1O1xuICAgIGNvbnN0IGlubmVyUiA9IG91dGVyUiAqIDAuMzY7XG4gICAgY29uc3Qgc2xpY2UgPSAoTWF0aC5QSSAqIDIpIC8gVE9ORVMubGVuZ3RoO1xuXG4gICAgLy8gT3V0ZXIgYW1iaWVudCBnbG93IHBsYXRlXG4gICAgY29uc3QgcGxhdGVHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgaW5uZXJSICogMC40LCBjeCwgY3ksIG91dGVyUiAqIDEuMTIpO1xuICAgIHBsYXRlR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjgsIDM2LCA1MCwgMC45NiknKTtcbiAgICBwbGF0ZUdyYWQuYWRkQ29sb3JTdG9wKDAuNzUsICdyZ2JhKDE4LCAyMywgMzIsIDAuOTIpJyk7XG4gICAgcGxhdGVHcmFkLmFkZENvbG9yU3RvcCgwLjkyLCAncmdiYSg0NSwgMjEyLCAxOTEsIDAuMDgpJyk7XG4gICAgcGxhdGVHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxNSwgMTcsIDIxLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBwbGF0ZUdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBvdXRlclIgKiAxLjEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU3VidGxlIGx1bWlub3VzIGluc3RydW1lbnQgcmluZ1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBvdXRlclIgKyAxLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg0NSwgMjEyLCAxOTEsIDAuMjIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMC4zNSknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBQcmVjaXNpb24gb3V0ZXIgZGVncmVlIHRpY2tzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2MDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKE1hdGguUEkgKiAyICogaSkgLyA2MDtcbiAgICAgIGNvbnN0IG1ham9yID0gaSAlIDYgPT09IDA7XG4gICAgICBjb25zdCByMCA9IG91dGVyUiArIChtYWpvciA/IDIgOiA0KTtcbiAgICAgIGNvbnN0IHIxID0gb3V0ZXJSICsgKG1ham9yID8gOSA6IDcpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhNYXRoLmNvcyhhKSAqIHIwLCBNYXRoLnNpbihhKSAqIHIwKTtcbiAgICAgIGN0eC5saW5lVG8oTWF0aC5jb3MoYSkgKiByMSwgTWF0aC5zaW4oYSkgKiByMSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBtYWpvclxuICAgICAgICA/ICdyZ2JhKDIzMiwgMTg0LCAxMDksIDAuNDIpJ1xuICAgICAgICA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IG1ham9yID8gMS41IDogMTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIERyYXcgMTAgdG9uZSBzZWdtZW50c1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgVE9ORVMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHRvbmUgPSBUT05FU1tpXTtcbiAgICAgIGNvbnN0IHN0YXJ0QSA9IC1NYXRoLlBJIC8gMiArIGkgKiBzbGljZSAtIHNsaWNlIC8gMjtcbiAgICAgIGNvbnN0IGVuZEEgPSBzdGFydEEgKyBzbGljZTtcbiAgICAgIGNvbnN0IG1pZEEgPSAoc3RhcnRBICsgZW5kQSkgLyAyO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuc2VsZWN0ZWRJbmRleCA9PT0gaTtcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IHRoaXMuaG92ZXJlZEluZGV4ID09PSBpO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIG91dGVyUiwgc3RhcnRBICsgMC4wMTgsIGVuZEEgLSAwLjAxOCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgaW5uZXJSICsgMywgZW5kQSAtIDAuMDE4LCBzdGFydEEgKyAwLjAxOCwgdHJ1ZSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIGNvbnN0IHNlZ0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCBpbm5lclIsIGN4LCBjeSwgb3V0ZXJSKTtcbiAgICAgICAgc2VnR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMzAsIDM4LCA1MiwgMC45NSknKTtcbiAgICAgICAgc2VnR3JhZC5hZGRDb2xvclN0b3AoMSwgdG9uZS5nbG93KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHNlZ0dyYWQ7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9IHRvbmUuYWNjZW50O1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDE2O1xuICAgICAgfSBlbHNlIGlmIChpc0hvdmVyZWQpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIzMiwgMTg0LCAxMDksIDAuMTQpJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMiwgMjYsIDM1LCAwLjg1KSc7XG4gICAgICB9XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1NlbGVjdGVkXG4gICAgICAgID8gdG9uZS5hY2NlbnRcbiAgICAgICAgOiBpc0hvdmVyZWRcbiAgICAgICAgICA/ICdyZ2JhKDIzMiwgMTg0LCAxMDksIDAuNTUpJ1xuICAgICAgICAgIDogJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4xNiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzU2VsZWN0ZWQgPyAyIDogMTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gR2xvd2luZyBvdXRlciByaW0gYXJjIGZvciBhY3RpdmUgc2VnbWVudFxuICAgICAgaWYgKGlzU2VsZWN0ZWQpIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGN4LCBjeSwgb3V0ZXJSICsgMSwgc3RhcnRBICsgMC4wMywgZW5kQSAtIDAuMDMpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSB0b25lLmFjY2VudDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gdG9uZS5hY2NlbnQ7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWdtZW50IGxhYmVsIHBvc2l0aW9uZWQgY2xlYW5seSBhbG9uZyByYWRpYWwgbWlkcG9pbnRcbiAgICAgIGNvbnN0IGxhYmVsUiA9IGlubmVyUiArIChvdXRlclIgLSBpbm5lclIpICogMC41NjtcbiAgICAgIGNvbnN0IGx4ID0gY3ggKyBNYXRoLmNvcyhtaWRBKSAqIGxhYmVsUjtcbiAgICAgIGNvbnN0IGx5ID0gY3kgKyBNYXRoLnNpbihtaWRBKSAqIGxhYmVsUjtcbiAgICAgIGNvbnN0IGZvbnRTaXplID0gTWF0aC5tYXgoMTAuNSwgTWF0aC5taW4oMTMsIHNpemUgKiAwLjAzNikpO1xuICAgICAgY3R4LmZvbnQgPSBgJHtpc1NlbGVjdGVkID8gJzcwMCcgOiAnNTAwJ30gJHtmb250U2l6ZX1weCAtYXBwbGUtc3lzdGVtLCBCbGlua01hY1N5c3RlbUZvbnQsIFwiU2Vnb2UgVUlcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNTZWxlY3RlZFxuICAgICAgICA/ICcjZmZmYWYwJ1xuICAgICAgICA6IGlzSG92ZXJlZFxuICAgICAgICAgID8gJyNmNGVmZTYnXG4gICAgICAgICAgOiAncmdiYSgyMjYsIDIzMiwgMjQwLCAwLjc4KSc7XG4gICAgICBjdHguZmlsbFRleHQodG9uZS5sYWJlbCwgbHgsIGx5KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGdsb3dpbmcgcmFkYXIgcG9pbnRlciBiZWFtIHRvd2FyZCBzZWxlY3RlZCB0b25lXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRJbmRleCAhPT0gbnVsbCkge1xuICAgICAgY29uc3QgdG9uZSA9IFRPTkVTW3RoaXMuc2VsZWN0ZWRJbmRleF07XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgICAgY3R4LnJvdGF0ZSh0aGlzLm5lZWRsZUFuZ2xlKTtcbiAgICAgIGNvbnN0IGJlYW0gPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoaW5uZXJSICogMC44NSwgMCwgb3V0ZXJSLCAwKTtcbiAgICAgIGJlYW0uYWRkQ29sb3JTdG9wKDAsIHRvbmUuYWNjZW50KTtcbiAgICAgIGJlYW0uYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwyNTUsMjU1LDApJyk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBiZWFtO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGlubmVyUiAqIDAuOTIsIDApO1xuICAgICAgY3R4LmxpbmVUbyhvdXRlclIgKiAwLjk4LCAwKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gQ2VudHJhbCBMT0NLIGh1YlxuICAgIGNvbnN0IGh1YlIgPSBpbm5lclIgKiAwLjg4O1xuICAgIGNvbnN0IHB1bHNlID0gdGhpcy5jYW5Mb2NrICYmICF0aGlzLmxvY2tlZCA/IDAuNSArIDAuNSAqIE1hdGguc2luKHRpbWUgKiA0LjUpIDogMDtcbiAgICBjb25zdCBhY3RpdmVUb25lID0gdGhpcy5zZWxlY3RlZEluZGV4ICE9PSBudWxsID8gVE9ORVNbdGhpcy5zZWxlY3RlZEluZGV4XSA6IG51bGw7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgaHViUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGNvbnN0IGh1YkdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5IC0gaHViUiAqIDAuMjUsIDQsIGN4LCBjeSwgaHViUik7XG4gICAgaWYgKHRoaXMubG9ja2VkKSB7XG4gICAgICBodWJHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzEzNGU0YScpO1xuICAgICAgaHViR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwZjJmMmUnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuY2FuTG9jaykge1xuICAgICAgaHViR3JhZC5hZGRDb2xvclN0b3AoMCwgdGhpcy5odWJIb3ZlcmVkID8gJyMzYjJmMWMnIDogJyMyYTI0MTknKTtcbiAgICAgIGh1YkdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMTQxODIxJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGh1YkdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMWIyMDJiJyk7XG4gICAgICBodWJHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzExMTQxYicpO1xuICAgIH1cbiAgICBjdHguZmlsbFN0eWxlID0gaHViR3JhZDtcbiAgICBpZiAodGhpcy5jYW5Mb2NrICYmICF0aGlzLmxvY2tlZCkge1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gYWN0aXZlVG9uZSA/IGFjdGl2ZVRvbmUuYWNjZW50IDogJyNlOGI4NmQnO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxMiArIHB1bHNlICogMTA7XG4gICAgfVxuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgIHRoaXMuZXJyb3JTaGFrZSA+IDAuMTVcbiAgICAgICAgPyAnI2VmNDQ0NCdcbiAgICAgICAgOiB0aGlzLmxvY2tlZFxuICAgICAgICAgID8gJyMyZGQ0YmYnXG4gICAgICAgICAgOiB0aGlzLmNhbkxvY2tcbiAgICAgICAgICAgID8gYWN0aXZlVG9uZT8uYWNjZW50IHx8ICcjZThiODZkJ1xuICAgICAgICAgICAgOiAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjI1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IHRoaXMuY2FuTG9jayB8fCB0aGlzLmxvY2tlZCA/IDIuNSA6IDEuNTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBIdWIgdGV4dFxuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY29uc3QgbWFpbkZvbnQgPSBNYXRoLm1heCgxMSwgTWF0aC5taW4oMTQsIHNpemUgKiAwLjAzOSkpO1xuICAgIGN0eC5mb250ID0gYDcwMCAke21haW5Gb250fXB4IC1hcHBsZS1zeXN0ZW0sIEJsaW5rTWFjU3lzdGVtRm9udCwgXCJTZWdvZSBVSVwiLCBzYW5zLXNlcmlmYDtcbiAgICBjdHguZmlsbFN0eWxlID0gdGhpcy5sb2NrZWRcbiAgICAgID8gJyM1ZWVhZDQnXG4gICAgICA6IHRoaXMuY2FuTG9ja1xuICAgICAgICA/ICcjZmZmYWYwJ1xuICAgICAgICA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNiknO1xuXG4gICAgaWYgKHRoaXMubG9ja2VkKSB7XG4gICAgICBjdHguZmlsbFRleHQoJ0xPQ0tFRCcsIGN4LCBjeSAtIDYpO1xuICAgICAgY3R4LmZvbnQgPSBgNjAwICR7TWF0aC5tYXgoOSwgbWFpbkZvbnQgLSAzKX1weCAtYXBwbGUtc3lzdGVtLCBCbGlua01hY1N5c3RlbUZvbnQsIFwiU2Vnb2UgVUlcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoOTQsIDIzNCwgMjEyLCAwLjg1KSc7XG4gICAgICBjdHguZmlsbFRleHQoJ1ZFUklGSUVEJywgY3gsIGN5ICsgMTApO1xuICAgIH0gZWxzZSBpZiAodGhpcy5jYW5Mb2NrKSB7XG4gICAgICBjdHguZmlsbFRleHQoJ0xPQ0snLCBjeCwgY3kgLSA2KTtcbiAgICAgIGN0eC5mb250ID0gYDYwMCAke01hdGgubWF4KDksIG1haW5Gb250IC0gMyl9cHggLWFwcGxlLXN5c3RlbSwgQmxpbmtNYWNTeXN0ZW1Gb250LCBcIlNlZ29lIFVJXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGFjdGl2ZVRvbmU/LmFjY2VudCB8fCAnI2U4Yjg2ZCc7XG4gICAgICBjdHguZmlsbFRleHQoJ0FOQUxZU0lTJywgY3gsIGN5ICsgMTApO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFRleHQoJ1NFTEVDVCcsIGN4LCBjeSAtIDYpO1xuICAgICAgY3R4LmZvbnQgPSBgNTAwICR7TWF0aC5tYXgoOSwgbWFpbkZvbnQgLSAzKX1weCAtYXBwbGUtc3lzdGVtLCBCbGlua01hY1N5c3RlbUZvbnQsIFwiU2Vnb2UgVUlcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC41NSknO1xuICAgICAgY3R4LmZpbGxUZXh0KCdQSVZPVCArIFRPTkUnLCBjeCwgY3kgKyAxMCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBFeHBhbmRpbmcgcmFkaWFsIHB1bHNlIG9uIGxvY2sgc3VjY2Vzc1xuICAgIGlmICh0aGlzLnB1bHNlUmluZyA+IDApIHtcbiAgICAgIGNvbnN0IHQgPSAxIC0gdGhpcy5wdWxzZVJpbmc7XG4gICAgICBjb25zdCByID0gaHViUiArIHQgKiAob3V0ZXJSICogMC45NSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHRoaXMucHVsc2VDb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHRoaXMucHVsc2VSaW5nICogMC44NTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjUgKiB0aGlzLnB1bHNlUmluZztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gU3RhcmJ1cnN0IGxvY2sgcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBSYWRhckF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBQQVNTQUdFUywgVE9ORV9NQVAsIFRPTkVTLCBwYXJzZVBhc3NhZ2VUb2tlbnMgfSBmcm9tICcuL2RhdGEvcGFzc2FnZXMnO1xuaW1wb3J0IHsgQmFja2Ryb3BSYWRhciwgVG9uZVdoZWVsQ2FudmFzIH0gZnJvbSAnLi9yYWRhckNhbnZhcyc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVTY3JlZW4sXG4gIFBhc3NhZ2VSZXN1bHQsXG4gIFBhc3NhZ2VUb2tlbixcbiAgU2F2ZWRTdGF0cyxcbiAgVG9uZUlkLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnZGljdGlvbl9yYWRhcl9zdGF0c192MSc7XG5jb25zdCBERUZBVUxUX1NUQVRTOiBTYXZlZFN0YXRzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0U2NvcmU6IDAsXG4gIHJ1bnNDb21wbGV0ZWQ6IDAsXG4gIG1hc3RlcmVkVG9uZXM6IFtdLFxufTtcblxuY2xhc3MgRGljdGlvblJhZGFyQXBwIHtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBSYWRhckF1ZGlvKCk7XG4gIHByaXZhdGUgYmFja2Ryb3A6IEJhY2tkcm9wUmFkYXI7XG4gIHByaXZhdGUgd2hlZWw6IFRvbmVXaGVlbENhbnZhcztcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RUaW1lID0gMDtcblxuICAvLyBSdW4gc3RhdGVcbiAgcHJpdmF0ZSBwYXNzYWdlSW5kZXggPSAwO1xuICBwcml2YXRlIHRva2VuczogUGFzc2FnZVRva2VuW10gPSBbXTtcbiAgcHJpdmF0ZSBwaXZvdEdyb3VwSWQgPSAtMTtcbiAgcHJpdmF0ZSBwaXZvdFRleHQgPSAnJztcbiAgcHJpdmF0ZSBzZWxlY3RlZEdyb3VwSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBpdm90Q29uZmlybWVkID0gZmFsc2U7XG4gIHByaXZhdGUgc2VsZWN0ZWRUb25lOiBUb25lSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBob3ZlcmVkVG9uZTogVG9uZUlkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbG9ja2VkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbXVsdGlwbGllciA9IDE7XG4gIHByaXZhdGUgdG90YWxBdHRlbXB0cyA9IDA7XG4gIHByaXZhdGUgY29ycmVjdExvY2tzID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50UGFzc2FnZUF0dGVtcHRzID0gMDtcbiAgcHJpdmF0ZSByZXN1bHRzOiBQYXNzYWdlUmVzdWx0W10gPSBbXTtcbiAgcHJpdmF0ZSBzYXZlZFN0YXRzOiBTYXZlZFN0YXRzID0geyAuLi5ERUZBVUxUX1NUQVRTIH07XG5cbiAgLy8gR2FtZXBhZCBwb2xsaW5nIHN0YXRlXG4gIHByaXZhdGUgbGFzdEdhbWVwYWROYXYgPSAwO1xuICBwcml2YXRlIGxhc3RHYW1lcGFkQSA9IGZhbHNlO1xuXG4gIC8vIERPTSByZWZzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmVCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZXN0LXNjb3JlLWJhZGdlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsYWJHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYi1ncmlkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUGFzc2FnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGFzc2FnZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByb2dyZXNzVGlja3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJvZ3Jlc3MtdGlja3MnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRNdWx0aXBsaWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1tdWx0aXBsaWVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWV0ZXJQaXBzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21ldGVyLXBpcHMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRBY2N1cmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYWNjdXJhY3knKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBmb2xpb1BhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZvbGlvLXBhbmVsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZm9saW9UaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb2xpby10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZvbGlvU291cmNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZvbGlvLXNvdXJjZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9wZW5pbmdUb25lRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3BlbmluZy10b25lJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NhblByb21wdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2FuLXByb21wdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBhc3NhZ2VCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Bhc3NhZ2UtYm9keScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNlbGVjdGlvbkNoaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VsZWN0aW9uLWNoaXAnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja0JveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1ib3gnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja1RpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLXRleHQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXZlYWxCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmV2ZWFsLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG5leHRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbmV4dC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHdoZWVsU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3doZWVsLXN0YXR1cycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvbmVOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvbmUtbmFtZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvbmVUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9uZS10YWcnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b25lRGVmID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvbmUtZGVmJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbG9ja0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2NrLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc3VtbWFyeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeVN1YnRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3VidGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1TY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1BY2N1cmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tYWNjdXJhY3knKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1CZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1iZXN0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGV4aWNvbkdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV4aWNvbi1ncmlkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGxheUFnYWluQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYXktYWdhaW4tYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgYmdDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmctY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgY29uc3Qgd2hlZWxDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2hlZWwtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5cbiAgICB0aGlzLmJhY2tkcm9wID0gbmV3IEJhY2tkcm9wUmFkYXIoYmdDYW52YXMpO1xuICAgIHRoaXMud2hlZWwgPSBuZXcgVG9uZVdoZWVsQ2FudmFzKHdoZWVsQ2FudmFzLCB7XG4gICAgICBvblNlbGVjdFRvbmU6ICh0b25lKSA9PiB0aGlzLnNlbGVjdFRvbmUodG9uZSksXG4gICAgICBvbkhvdmVyVG9uZTogKHRvbmUpID0+IHRoaXMuaG92ZXJUb25lKHRvbmUpLFxuICAgICAgb25Mb2NrQ2xpY2s6ICgpID0+IHRoaXMuYXR0ZW1wdExvY2soKSxcbiAgICB9KTtcblxuICAgIHRoaXMuYmluZFVJKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHZvaWQgdGhpcy5pbml0QXN5bmMoKTtcbiAgICB0aGlzLnN0YXJ0TG9vcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBpbml0QXN5bmMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgLy8gTG9hZCBhdWRpbyAmIHNhdmVkIHN0YXRzIGNvbmN1cnJlbnRseVxuICAgIGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICAgIHRoaXMuYXVkaW8uaW5pdCgpLFxuICAgICAgdGhpcy5oeWRyYXRlU3RhdHMoKSxcbiAgICAgIGRvY3VtZW50LmZvbnRzPy5yZWFkeSA/PyBQcm9taXNlLnJlc29sdmUoKSxcbiAgICBdKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gICAgdGhpcy53aGVlbC5yZXNpemUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVN0YXRzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZWRTdGF0cz4oU1RPUkFHRV9LRVksIERFRkFVTFRfU1RBVFMpO1xuICAgICAgaWYgKHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnNhdmVkU3RhdHMgPSB7XG4gICAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFNjb3JlKSA/IHJhdy5iZXN0U2NvcmUgOiAwLFxuICAgICAgICAgIHJ1bnNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShyYXcucnVuc0NvbXBsZXRlZCkgPyByYXcucnVuc0NvbXBsZXRlZCA6IDAsXG4gICAgICAgICAgbWFzdGVyZWRUb25lczogQXJyYXkuaXNBcnJheShyYXcubWFzdGVyZWRUb25lcykgPyByYXcubWFzdGVyZWRUb25lcyA6IFtdLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5zYXZlZFN0YXRzID0geyAuLi5ERUZBVUxUX1NUQVRTIH07XG4gICAgfVxuICAgIGlmICh0aGlzLnNhdmVkU3RhdHMuYmVzdFNjb3JlID4gMCkge1xuICAgICAgdGhpcy5iZXN0U2NvcmVCYWRnZS50ZXh0Q29udGVudCA9IGBCZXN0IFNjb3JlOiAke3RoaXMuc2F2ZWRTdGF0cy5iZXN0U2NvcmUudG9Mb2NhbGVTdHJpbmcoKX1gO1xuICAgICAgdGhpcy5iZXN0U2NvcmVCYWRnZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRVSSgpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tPbmNlID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH07XG5cbiAgICB0aGlzLnN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrT25jZSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZWxlY3QnKTtcbiAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICB9KTtcblxuICAgIHRoaXMucGxheUFnYWluQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrT25jZSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZWxlY3QnKTtcbiAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVJY29uKG11dGVkKTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9ja0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja09uY2UoKTtcbiAgICAgIHRoaXMuYXR0ZW1wdExvY2soKTtcbiAgICB9KTtcblxuICAgIHRoaXMubmV4dEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja09uY2UoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2VsZWN0Jyk7XG4gICAgICB0aGlzLmFkdmFuY2VQYXNzYWdlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJldmVhbEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja09uY2UoKTtcbiAgICAgIHRoaXMucmV2ZWFsQW5kTG9jaygpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIGFjY2Vzc2liaWxpdHlcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdW5sb2NrT25jZSgpO1xuICAgICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB1bmxvY2tPbmNlKCk7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jeWNsZVRvbmUoMSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmN5Y2xlVG9uZSgtMSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgaWYgKHRoaXMubG9ja2VkKSB7XG4gICAgICAgICAgdGhpcy5hZHZhbmNlUGFzc2FnZSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuYXR0ZW1wdExvY2soKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlSWNvbihtdXRlZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4ge1xuICAgICAgdGhpcy5iYWNrZHJvcC5yZXNpemUoKTtcbiAgICAgIHRoaXMud2hlZWwucmVzaXplKCk7XG4gICAgfSk7XG5cbiAgICAvLyBBZGFwdGl2ZSB0b3VjaC9kZXNrdG9wIGNvcHlcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBpZiAoaXNDb2Fyc2UpIHtcbiAgICAgIHRoaXMuc2NhblByb21wdC50ZXh0Q29udGVudCA9ICdUYXAgdGhlIHRvbmFsIHBpdm90IHBocmFzZSBpbiB0aGUgcGFzc2FnZSc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlSWNvbihtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlQnRuLmlubmVySFRNTCA9IG11dGVkXG4gICAgICA/IGA8c3ZnIHdpZHRoPVwiMThcIiBoZWlnaHQ9XCIxOFwiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjJcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIj48cG9seWdvbiBwb2ludHM9XCIxMSA1IDYgOSAyIDkgMiAxNSA2IDE1IDExIDE5IDExIDVcIi8+PGxpbmUgeDE9XCIyM1wiIHkxPVwiOVwiIHgyPVwiMTdcIiB5Mj1cIjE1XCIvPjxsaW5lIHgxPVwiMTdcIiB5MT1cIjlcIiB4Mj1cIjIzXCIgeTI9XCIxNVwiLz48L3N2Zz5gXG4gICAgICA6IGA8c3ZnIHdpZHRoPVwiMThcIiBoZWlnaHQ9XCIxOFwiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjJcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIj48cG9seWdvbiBwb2ludHM9XCIxMSA1IDYgOSAyIDkgMiAxNSA2IDE1IDExIDE5IDExIDVcIi8+PHBhdGggZD1cIk0xNS41NCA4LjQ2YTUgNSAwIDAgMSAwIDcuMDdcIi8+PHBhdGggZD1cIk0xOS4wNyA0LjkzYTEwIDEwIDAgMCAxIDAgMTQuMTRcIi8+PC9zdmc+YDtcbiAgICB0aGlzLm11dGVCdG4uc2V0QXR0cmlidXRlKCdhcmlhLWxhYmVsJywgbXV0ZWQgPyAnVW5tdXRlIGF1ZGlvJyA6ICdNdXRlIGF1ZGlvJyk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGFzc2FnZUluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLm11bHRpcGxpZXIgPSAxO1xuICAgIHRoaXMudG90YWxBdHRlbXB0cyA9IDA7XG4gICAgdGhpcy5jb3JyZWN0TG9ja3MgPSAwO1xuICAgIHRoaXMucmVzdWx0cyA9IFtdO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmxhYkdyaWQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLmxvYWRQYXNzYWdlKDApO1xuICAgIC8vIEVuc3VyZSB3aGVlbCBjYW52YXMgbWVhc3VyZXMgYWNjdXJhdGVseSBhZnRlciBiZWNvbWluZyB2aXNpYmxlXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHRoaXMud2hlZWwucmVzaXplKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkUGFzc2FnZShpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wYXNzYWdlSW5kZXggPSBpbmRleDtcbiAgICBjb25zdCBwYXNzYWdlID0gUEFTU0FHRVNbaW5kZXhdO1xuICAgIGNvbnN0IHBhcnNlZCA9IHBhcnNlUGFzc2FnZVRva2VucyhwYXNzYWdlKTtcbiAgICB0aGlzLnRva2VucyA9IHBhcnNlZC50b2tlbnM7XG4gICAgdGhpcy5waXZvdEdyb3VwSWQgPSBwYXJzZWQucGl2b3RHcm91cElkO1xuICAgIHRoaXMucGl2b3RUZXh0ID0gcGFyc2VkLnBpdm90VGV4dDtcblxuICAgIHRoaXMuc2VsZWN0ZWRHcm91cElkID0gbnVsbDtcbiAgICB0aGlzLnBpdm90Q29uZmlybWVkID0gZmFsc2U7XG4gICAgdGhpcy5zZWxlY3RlZFRvbmUgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZFRvbmUgPSBudWxsO1xuICAgIHRoaXMubG9ja2VkID0gZmFsc2U7XG4gICAgdGhpcy5jdXJyZW50UGFzc2FnZUF0dGVtcHRzID0gMDtcblxuICAgIHRoaXMuZm9saW9UaXRsZS50ZXh0Q29udGVudCA9IHBhc3NhZ2UudGl0bGU7XG4gICAgdGhpcy5mb2xpb1NvdXJjZS50ZXh0Q29udGVudCA9IHBhc3NhZ2Uuc291cmNlO1xuICAgIHRoaXMub3BlbmluZ1RvbmVFbC50ZXh0Q29udGVudCA9IHBhc3NhZ2Uub3BlbmluZ1RvbmU7XG4gICAgdGhpcy5mb2xpb1BhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2ZsYXNoLWVycm9yJywgJ2ZsYXNoLXN1Y2Nlc3MnKTtcblxuICAgIHRoaXMuZmVlZGJhY2tCb3guY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScsICdoaW50JywgJ3N1Y2Nlc3MnKTtcbiAgICB0aGlzLm5leHRCdG4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZXZlYWxCdG4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLnJlbmRlclBhc3NhZ2VUb2tlbnMoKTtcbiAgICB0aGlzLnVwZGF0ZVNlbGVjdGlvblVJKCk7XG4gICAgdGhpcy51cGRhdGVUb25lUmVhZG91dChudWxsKTtcbiAgICB0aGlzLnVwZGF0ZUhVRCgpO1xuICAgIHRoaXMuc3luY1doZWVsU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGFzc2FnZVRva2VucygpOiB2b2lkIHtcbiAgICB0aGlzLnBhc3NhZ2VCb2R5LmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IGZyYWcgPSBkb2N1bWVudC5jcmVhdGVEb2N1bWVudEZyYWdtZW50KCk7XG5cbiAgICB0aGlzLnRva2Vucy5mb3JFYWNoKCh0b2ssIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3BhbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHNwYW4uY2xhc3NOYW1lID0gJ3Atd29yZCc7XG4gICAgICBzcGFuLmRhdGFzZXQuZ3JvdXBJZCA9IFN0cmluZyh0b2suZ3JvdXBJZCk7XG4gICAgICBzcGFuLnRleHRDb250ZW50ID0gdG9rLnRleHQ7XG5cbiAgICAgIHNwYW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmxvY2tlZCB8fCB0aGlzLnBpdm90Q29uZmlybWVkKSByZXR1cm47XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zZWxlY3RXb3JkR3JvdXAodG9rLmdyb3VwSWQpO1xuICAgICAgfSk7XG5cbiAgICAgIHNwYW4uYWRkRXZlbnRMaXN0ZW5lcignbW91c2VlbnRlcicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMubG9ja2VkIHx8IHRoaXMucGl2b3RDb25maXJtZWQpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdob3ZlcicsIHsgdm9sdW1lOiAwLjI1IH0pO1xuICAgICAgfSk7XG5cbiAgICAgIGZyYWcuYXBwZW5kQ2hpbGQoc3Bhbik7XG4gICAgICBpZiAoaWR4IDwgdGhpcy50b2tlbnMubGVuZ3RoIC0gMSkge1xuICAgICAgICBmcmFnLmFwcGVuZENoaWxkKGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKCcgJykpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5wYXNzYWdlQm9keS5hcHBlbmRDaGlsZChmcmFnKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0V29yZEdyb3VwKGdyb3VwSWQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRHcm91cElkID0gZ3JvdXBJZDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NlbGVjdCcsIHsgcmF0ZTogMS4wLCBqaXR0ZXI6IDAuMDQgfSk7XG4gICAgdGhpcy5oaWdobGlnaHRQYXNzYWdlU2VsZWN0aW9uKCk7XG4gICAgdGhpcy51cGRhdGVTZWxlY3Rpb25VSSgpO1xuICAgIHRoaXMuc3luY1doZWVsU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGlnaGxpZ2h0UGFzc2FnZVNlbGVjdGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCBzcGFucyA9IHRoaXMucGFzc2FnZUJvZHkucXVlcnlTZWxlY3RvckFsbDxIVE1MU3BhbkVsZW1lbnQ+KCcucC13b3JkJyk7XG4gICAgc3BhbnMuZm9yRWFjaCgoc3BhbikgPT4ge1xuICAgICAgY29uc3QgZ2lkID0gTnVtYmVyKHNwYW4uZGF0YXNldC5ncm91cElkKTtcbiAgICAgIHNwYW4uY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgdGhpcy5sb2NrZWQpO1xuICAgICAgaWYgKHRoaXMucGl2b3RDb25maXJtZWQgJiYgZ2lkID09PSB0aGlzLnBpdm90R3JvdXBJZCkge1xuICAgICAgICBzcGFuLmNsYXNzTGlzdC5yZW1vdmUoJ3NlbGVjdGVkJyk7XG4gICAgICAgIHNwYW4uY2xhc3NMaXN0LmFkZCgncGl2b3QtY29uZmlybWVkJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzcGFuLmNsYXNzTGlzdC5yZW1vdmUoJ3Bpdm90LWNvbmZpcm1lZCcpO1xuICAgICAgICBzcGFuLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgdGhpcy5zZWxlY3RlZEdyb3VwSWQgPT09IGdpZCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldFNlbGVjdGVkUGhyYXNlVGV4dCgpOiBzdHJpbmcgfCBudWxsIHtcbiAgICBpZiAodGhpcy5zZWxlY3RlZEdyb3VwSWQgPT09IG51bGwpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IHdvcmRzID0gdGhpcy50b2tlbnNcbiAgICAgIC5maWx0ZXIoKHQpID0+IHQuZ3JvdXBJZCA9PT0gdGhpcy5zZWxlY3RlZEdyb3VwSWQpXG4gICAgICAubWFwKCh0KSA9PiB0LnRleHQpO1xuICAgIHJldHVybiB3b3Jkcy5sZW5ndGggPiAwID8gd29yZHMuam9pbignICcpLnJlcGxhY2UoL15bXCInXHUyMDFDXSt8W1wiJ1x1MjAxRCwuOzohP10rJC9nLCAnJykgOiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTZWxlY3Rpb25VSSgpOiB2b2lkIHtcbiAgICBjb25zdCBwaHJhc2UgPSB0aGlzLmdldFNlbGVjdGVkUGhyYXNlVGV4dCgpO1xuICAgIGlmIChwaHJhc2UpIHtcbiAgICAgIGNvbnN0IHN0YXR1c1N1ZmZpeCA9IHRoaXMucGl2b3RDb25maXJtZWQgPyAnIFx1MjcxMyAoQ29uZmlybWVkKScgOiAnJztcbiAgICAgIHRoaXMuc2VsZWN0aW9uQ2hpcC5pbm5lckhUTUwgPSBgUGl2b3QgRGljdGlvbjogPHN0cm9uZz5cdTIwMUMke3BocmFzZX1cdTIwMUQ8L3N0cm9uZz4ke3N0YXR1c1N1ZmZpeH1gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNlbGVjdGlvbkNoaXAuaW5uZXJIVE1MID0gYFBpdm90IERpY3Rpb246IDxzdHJvbmc+Tm9uZSBzZWxlY3RlZDwvc3Ryb25nPmA7XG4gICAgfVxuXG4gICAgY29uc3QgcmVhZHkgPSB0aGlzLnNlbGVjdGVkR3JvdXBJZCAhPT0gbnVsbCAmJiB0aGlzLnNlbGVjdGVkVG9uZSAhPT0gbnVsbCAmJiAhdGhpcy5sb2NrZWQ7XG4gICAgdGhpcy5sb2NrQnRuLmRpc2FibGVkID0gIXJlYWR5O1xuICAgIHRoaXMud2hlZWxTdGF0dXMudGV4dENvbnRlbnQgPSB0aGlzLmxvY2tlZFxuICAgICAgPyAnTG9ja2VkJ1xuICAgICAgOiByZWFkeVxuICAgICAgICA/ICdSZWFkeSB0byBMb2NrJ1xuICAgICAgICA6IHRoaXMuc2VsZWN0ZWRUb25lXG4gICAgICAgICAgPyBUT05FX01BUFt0aGlzLnNlbGVjdGVkVG9uZV0ubGFiZWxcbiAgICAgICAgICA6ICdEaWFsIERlc2NyaXB0b3InO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RUb25lKHRvbmU6IFRvbmVJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5zZWxlY3RlZFRvbmUgIT09IHRvbmUpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUb25lID0gdG9uZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnd2hlZWwnLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA1IH0pO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZVRvbmVSZWFkb3V0KHRvbmUpO1xuICAgIHRoaXMudXBkYXRlU2VsZWN0aW9uVUkoKTtcbiAgICB0aGlzLnN5bmNXaGVlbFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGhvdmVyVG9uZSh0b25lOiBUb25lSWQgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5ob3ZlcmVkVG9uZSA9IHRvbmU7XG4gICAgaWYgKHRvbmUpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnaG92ZXInLCB7IHZvbHVtZTogMC4yIH0pO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZVRvbmVSZWFkb3V0KHRvbmUgPz8gdGhpcy5zZWxlY3RlZFRvbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjeWNsZVRvbmUoZGlyOiAxIHwgLTEpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sb2NrZWQpIHJldHVybjtcbiAgICBjb25zdCBjdXJySWR4ID1cbiAgICAgIHRoaXMuc2VsZWN0ZWRUb25lID09PSBudWxsXG4gICAgICAgID8gZGlyID4gMFxuICAgICAgICAgID8gLTFcbiAgICAgICAgICA6IDBcbiAgICAgICAgOiBUT05FUy5maW5kSW5kZXgoKHQpID0+IHQuaWQgPT09IHRoaXMuc2VsZWN0ZWRUb25lKTtcbiAgICBjb25zdCBuZXh0SWR4ID0gKGN1cnJJZHggKyBkaXIgKyBUT05FUy5sZW5ndGgpICUgVE9ORVMubGVuZ3RoO1xuICAgIHRoaXMuc2VsZWN0VG9uZShUT05FU1tuZXh0SWR4XS5pZCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRvbmVSZWFkb3V0KHRvbmVJZDogVG9uZUlkIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmICghdG9uZUlkKSB7XG4gICAgICB0aGlzLnRvbmVOYW1lLnRleHRDb250ZW50ID0gJ1NlbGVjdCBhIFRvbmUnO1xuICAgICAgdGhpcy50b25lTmFtZS5zdHlsZS5jb2xvciA9ICd2YXIoLS1nb2xkKSc7XG4gICAgICB0aGlzLnRvbmVUYWcudGV4dENvbnRlbnQgPSAnQVAgLyBTQVQgTEVYSUNPTic7XG4gICAgICB0aGlzLnRvbmVEZWYudGV4dENvbnRlbnQgPVxuICAgICAgICAnQ2xpY2sgb3IgZHJhZyBhcm91bmQgdGhlIHJhZGlhbCB3aGVlbCB0byBpbnNwZWN0IG51YW5jZWQgbGl0ZXJhcnkgdG9uZSBkZXNjcmlwdG9ycy4nO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBkZXNjID0gVE9ORV9NQVBbdG9uZUlkXTtcbiAgICB0aGlzLnRvbmVOYW1lLnRleHRDb250ZW50ID0gZGVzYy5sYWJlbDtcbiAgICB0aGlzLnRvbmVOYW1lLnN0eWxlLmNvbG9yID0gZGVzYy5hY2NlbnQ7XG4gICAgdGhpcy50b25lVGFnLnRleHRDb250ZW50ID0gZGVzYy5zaG9ydFRhZztcbiAgICB0aGlzLnRvbmVEZWYudGV4dENvbnRlbnQgPSBkZXNjLmRlZmluaXRpb247XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaGVlbFN0YXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbkxvY2sgPSB0aGlzLnNlbGVjdGVkR3JvdXBJZCAhPT0gbnVsbCAmJiB0aGlzLnNlbGVjdGVkVG9uZSAhPT0gbnVsbCAmJiAhdGhpcy5sb2NrZWQ7XG4gICAgdGhpcy53aGVlbC5zZXRTdGF0ZSh7XG4gICAgICBzZWxlY3RlZFRvbmU6IHRoaXMuc2VsZWN0ZWRUb25lLFxuICAgICAgY2FuTG9jayxcbiAgICAgIGxvY2tlZDogdGhpcy5sb2NrZWQsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGF0dGVtcHRMb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxvY2tlZCB8fCB0aGlzLnNlbGVjdGVkR3JvdXBJZCA9PT0gbnVsbCB8fCB0aGlzLnNlbGVjdGVkVG9uZSA9PT0gbnVsbCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcGFzc2FnZSA9IFBBU1NBR0VTW3RoaXMucGFzc2FnZUluZGV4XTtcbiAgICB0aGlzLnRvdGFsQXR0ZW1wdHMgKz0gMTtcbiAgICB0aGlzLmN1cnJlbnRQYXNzYWdlQXR0ZW1wdHMgKz0gMTtcblxuICAgIGNvbnN0IHBpdm90TWF0Y2ggPSB0aGlzLnNlbGVjdGVkR3JvdXBJZCA9PT0gdGhpcy5waXZvdEdyb3VwSWQ7XG4gICAgY29uc3QgdG9uZU1hdGNoID0gdGhpcy5zZWxlY3RlZFRvbmUgPT09IHBhc3NhZ2UudGFyZ2V0VG9uZTtcblxuICAgIGlmIChwaXZvdE1hdGNoICYmIHRvbmVNYXRjaCkge1xuICAgICAgLy8gRXhhY3QgbG9jayFcbiAgICAgIHRoaXMubG9ja2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMucGl2b3RDb25maXJtZWQgPSB0cnVlO1xuICAgICAgdGhpcy5jb3JyZWN0TG9ja3MgKz0gMTtcblxuICAgICAgY29uc3QgZmlyc3RUcnkgPSB0aGlzLmN1cnJlbnRQYXNzYWdlQXR0ZW1wdHMgPT09IDE7XG4gICAgICBjb25zdCBiYXNlUG9pbnRzID0gMjUwICogdGhpcy5tdWx0aXBsaWVyO1xuICAgICAgY29uc3QgYm9udXMgPSBmaXJzdFRyeSA/IDEwMCA6IDA7XG4gICAgICBjb25zdCBlYXJuZWQgPSBiYXNlUG9pbnRzICsgYm9udXM7XG4gICAgICB0aGlzLnNjb3JlICs9IGVhcm5lZDtcblxuICAgICAgLy8gQWR2YW5jZSBzdHlsaXN0aWMgbXVsdGlwbGllciB1cCB0byA0eFxuICAgICAgdGhpcy5tdWx0aXBsaWVyID0gTWF0aC5taW4oNCwgdGhpcy5tdWx0aXBsaWVyICsgMSk7XG5cbiAgICAgIGNvbnN0IHRvbmVEZXNjID0gVE9ORV9NQVBbcGFzc2FnZS50YXJnZXRUb25lXTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbG9ja1N1Y2Nlc3MnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgIHRoaXMud2hlZWwudHJpZ2dlclN1Y2Nlc3NQdWxzZSh0b25lRGVzYy5hY2NlbnQpO1xuICAgICAgdGhpcy5iYWNrZHJvcC50cmlnZ2VyU3VjY2Vzc1B1bHNlKHRvbmVEZXNjLmFjY2VudCk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE4KTtcblxuICAgICAgdGhpcy5mb2xpb1BhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2ZsYXNoLWVycm9yJyk7XG4gICAgICB0aGlzLmZvbGlvUGFuZWwuY2xhc3NMaXN0LmFkZCgnZmxhc2gtc3VjY2VzcycpO1xuXG4gICAgICB0aGlzLnJlc3VsdHMucHVzaCh7XG4gICAgICAgIHBhc3NhZ2VJZDogcGFzc2FnZS5pZCxcbiAgICAgICAgdGFyZ2V0VG9uZTogcGFzc2FnZS50YXJnZXRUb25lLFxuICAgICAgICBwaXZvdFRleHQ6IHRoaXMucGl2b3RUZXh0LFxuICAgICAgICBhdHRlbXB0czogdGhpcy5jdXJyZW50UGFzc2FnZUF0dGVtcHRzLFxuICAgICAgICBmaXJzdFRyeSxcbiAgICAgICAgcG9pbnRzRWFybmVkOiBlYXJuZWQsXG4gICAgICAgIHJldmVhbGVkOiBmYWxzZSxcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmZlZWRiYWNrQm94LmNsYXNzTmFtZSA9ICdmZWVkYmFjay1ib3ggdmlzaWJsZSBzdWNjZXNzJztcbiAgICAgIHRoaXMuZmVlZGJhY2tUaXRsZS50ZXh0Q29udGVudCA9IGBMT0NLIENPTkZJUk1FRCBcdTAwQjcgJHt0b25lRGVzYy5sYWJlbC50b1VwcGVyQ2FzZSgpfSAoKyR7ZWFybmVkfSBQVFMpYDtcbiAgICAgIHRoaXMuZmVlZGJhY2tUZXh0LnRleHRDb250ZW50ID0gcGFzc2FnZS5icmVha2Rvd247XG5cbiAgICAgIHRoaXMucmV2ZWFsQnRuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5uZXh0QnRuLnRleHRDb250ZW50ID1cbiAgICAgICAgdGhpcy5wYXNzYWdlSW5kZXggPCBQQVNTQUdFUy5sZW5ndGggLSAxID8gJ05leHQgUGFzc2FnZSBcdTIxOTInIDogJ1ZpZXcgRWRpdG9yaWFsIERvc3NpZXIgXHUyMTkyJztcbiAgICAgIHRoaXMubmV4dEJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgICAgdGhpcy5oaWdobGlnaHRQYXNzYWdlU2VsZWN0aW9uKCk7XG4gICAgICB0aGlzLnVwZGF0ZVNlbGVjdGlvblVJKCk7XG4gICAgICB0aGlzLnVwZGF0ZUhVRCgpO1xuICAgICAgdGhpcy5zeW5jV2hlZWxTdGF0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEluY29ycmVjdCBsb2NrOiBkcmFpbiBzdHlsaXN0aWMgbXVsdGlwbGllciAmIHNob3cgdGFyZ2V0ZWQgZGlhZ25vc3RpYyBoaW50XG4gICAgdGhpcy5tdWx0aXBsaWVyID0gTWF0aC5tYXgoMSwgdGhpcy5tdWx0aXBsaWVyIC0gMSk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdsb2NrRXJyb3InLCB7IHZvbHVtZTogMC44IH0pO1xuICAgIHRoaXMud2hlZWwudHJpZ2dlckVycm9yRmxhc2goKTtcbiAgICB0aGlzLmJhY2tkcm9wLnRyaWdnZXJFcnJvckZsYXNoKCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMjUsIDMwLCAyNV0pO1xuXG4gICAgdGhpcy5mb2xpb1BhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2ZsYXNoLXN1Y2Nlc3MnKTtcbiAgICB0aGlzLmZvbGlvUGFuZWwuY2xhc3NMaXN0LmFkZCgnZmxhc2gtZXJyb3InKTtcbiAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB0aGlzLmZvbGlvUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnZmxhc2gtZXJyb3InKSwgNDIwKTtcblxuICAgIHRoaXMuZmVlZGJhY2tCb3guY2xhc3NOYW1lID0gJ2ZlZWRiYWNrLWJveCB2aXNpYmxlIGhpbnQnO1xuICAgIGlmIChwaXZvdE1hdGNoICYmICF0b25lTWF0Y2gpIHtcbiAgICAgIHRoaXMucGl2b3RDb25maXJtZWQgPSB0cnVlO1xuICAgICAgdGhpcy5oaWdobGlnaHRQYXNzYWdlU2VsZWN0aW9uKCk7XG4gICAgICB0aGlzLmZlZWRiYWNrVGl0bGUudGV4dENvbnRlbnQgPSAnUElWT1QgQ09ORklSTUVEIFx1MDBCNyBSRUNBTElCUkFURSBUT05FJztcbiAgICAgIHRoaXMuZmVlZGJhY2tUZXh0LnRleHRDb250ZW50ID0gcGFzc2FnZS50b25lSGludDtcbiAgICB9IGVsc2UgaWYgKCFwaXZvdE1hdGNoICYmIHRvbmVNYXRjaCkge1xuICAgICAgdGhpcy5mZWVkYmFja1RpdGxlLnRleHRDb250ZW50ID0gJ1RPTkUgUkVHSVNURVIgTUFUQ0hFUyBcdTAwQjcgUkVTQ0FOIERJQ1RJT04nO1xuICAgICAgdGhpcy5mZWVkYmFja1RleHQudGV4dENvbnRlbnQgPSBwYXNzYWdlLnBpdm90SGludDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mZWVkYmFja1RpdGxlLnRleHRDb250ZW50ID0gJ1NJR05BTCBNSVNNQVRDSCBcdTAwQjcgU1RZTElTVElDIE1FVEVSIERSQUlORUQnO1xuICAgICAgdGhpcy5mZWVkYmFja1RleHQudGV4dENvbnRlbnQgPSBgJHtwYXNzYWdlLnBpdm90SGludH0gVGhlbiBtYXRjaCB0aGUgc2hpZnQgb24gdGhlIHJhZGlhbCB3aGVlbC5gO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmN1cnJlbnRQYXNzYWdlQXR0ZW1wdHMgPj0gMykge1xuICAgICAgdGhpcy5yZXZlYWxCdG4uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVTZWxlY3Rpb25VSSgpO1xuICAgIHRoaXMudXBkYXRlSFVEKCk7XG4gICAgdGhpcy5zeW5jV2hlZWxTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXZlYWxBbmRMb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHBhc3NhZ2UgPSBQQVNTQUdFU1t0aGlzLnBhc3NhZ2VJbmRleF07XG4gICAgdGhpcy5sb2NrZWQgPSB0cnVlO1xuICAgIHRoaXMucGl2b3RDb25maXJtZWQgPSB0cnVlO1xuICAgIHRoaXMuc2VsZWN0ZWRHcm91cElkID0gdGhpcy5waXZvdEdyb3VwSWQ7XG4gICAgdGhpcy5zZWxlY3RlZFRvbmUgPSBwYXNzYWdlLnRhcmdldFRvbmU7XG4gICAgdGhpcy5tdWx0aXBsaWVyID0gMTtcblxuICAgIGNvbnN0IHRvbmVEZXNjID0gVE9ORV9NQVBbcGFzc2FnZS50YXJnZXRUb25lXTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NlbGVjdCcpO1xuICAgIHRoaXMudXBkYXRlVG9uZVJlYWRvdXQocGFzc2FnZS50YXJnZXRUb25lKTtcblxuICAgIHRoaXMucmVzdWx0cy5wdXNoKHtcbiAgICAgIHBhc3NhZ2VJZDogcGFzc2FnZS5pZCxcbiAgICAgIHRhcmdldFRvbmU6IHBhc3NhZ2UudGFyZ2V0VG9uZSxcbiAgICAgIHBpdm90VGV4dDogdGhpcy5waXZvdFRleHQsXG4gICAgICBhdHRlbXB0czogdGhpcy5jdXJyZW50UGFzc2FnZUF0dGVtcHRzLFxuICAgICAgZmlyc3RUcnk6IGZhbHNlLFxuICAgICAgcG9pbnRzRWFybmVkOiAwLFxuICAgICAgcmV2ZWFsZWQ6IHRydWUsXG4gICAgfSk7XG5cbiAgICB0aGlzLmZlZWRiYWNrQm94LmNsYXNzTmFtZSA9ICdmZWVkYmFjay1ib3ggdmlzaWJsZSBzdWNjZXNzJztcbiAgICB0aGlzLmZlZWRiYWNrVGl0bGUudGV4dENvbnRlbnQgPSBgRURJVE9SSUFMIEtFWSBcdTAwQjcgJHt0b25lRGVzYy5sYWJlbC50b1VwcGVyQ2FzZSgpfWA7XG4gICAgdGhpcy5mZWVkYmFja1RleHQudGV4dENvbnRlbnQgPSBwYXNzYWdlLmJyZWFrZG93bjtcblxuICAgIHRoaXMucmV2ZWFsQnRuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubmV4dEJ0bi50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnBhc3NhZ2VJbmRleCA8IFBBU1NBR0VTLmxlbmd0aCAtIDEgPyAnTmV4dCBQYXNzYWdlIFx1MjE5MicgOiAnVmlldyBFZGl0b3JpYWwgRG9zc2llciBcdTIxOTInO1xuICAgIHRoaXMubmV4dEJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIHRoaXMuaGlnaGxpZ2h0UGFzc2FnZVNlbGVjdGlvbigpO1xuICAgIHRoaXMudXBkYXRlU2VsZWN0aW9uVUkoKTtcbiAgICB0aGlzLnVwZGF0ZUhVRCgpO1xuICAgIHRoaXMuc3luY1doZWVsU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVBhc3NhZ2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGFzc2FnZUluZGV4ICsgMSA8IFBBU1NBR0VTLmxlbmd0aCkge1xuICAgICAgdGhpcy5sb2FkUGFzc2FnZSh0aGlzLnBhc3NhZ2VJbmRleCArIDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB2b2lkIHRoaXMuZmluaXNoUnVuKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRBY2N1cmFjeVBlcmNlbnQoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy50b3RhbEF0dGVtcHRzID09PSAwKSByZXR1cm4gMTAwO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKCh0aGlzLmNvcnJlY3RMb2NrcyAvIHRoaXMudG90YWxBdHRlbXB0cykgKiAxMDApO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIVUQoKTogdm9pZCB7XG4gICAgY29uc3QgbnVtID0gU3RyaW5nKHRoaXMucGFzc2FnZUluZGV4ICsgMSkucGFkU3RhcnQoMiwgJzAnKTtcbiAgICBjb25zdCB0b3RhbCA9IFN0cmluZyhQQVNTQUdFUy5sZW5ndGgpLnBhZFN0YXJ0KDIsICcwJyk7XG4gICAgdGhpcy5odWRQYXNzYWdlLnRleHRDb250ZW50ID0gYCR7bnVtfSAvICR7dG90YWx9YDtcbiAgICB0aGlzLmh1ZE11bHRpcGxpZXIudGV4dENvbnRlbnQgPSBgJHt0aGlzLm11bHRpcGxpZXIudG9GaXhlZCgxKX1cdTAwRDdgO1xuICAgIHRoaXMuaHVkQWNjdXJhY3kudGV4dENvbnRlbnQgPSBgJHt0aGlzLmdldEFjY3VyYWN5UGVyY2VudCgpfSVgO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSB0aGlzLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG5cbiAgICAvLyBQcm9ncmVzcyB0aWNrc1xuICAgIHRoaXMucHJvZ3Jlc3NUaWNrcy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFBBU1NBR0VTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB0aWNrID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgdGljay5jbGFzc05hbWUgPSAncHJvZ3Jlc3MtdGljayc7XG4gICAgICBpZiAoaSA8IHRoaXMucGFzc2FnZUluZGV4IHx8IChpID09PSB0aGlzLnBhc3NhZ2VJbmRleCAmJiB0aGlzLmxvY2tlZCkpIHtcbiAgICAgICAgdGljay5jbGFzc0xpc3QuYWRkKCdkb25lJyk7XG4gICAgICB9IGVsc2UgaWYgKGkgPT09IHRoaXMucGFzc2FnZUluZGV4KSB7XG4gICAgICAgIHRpY2suY2xhc3NMaXN0LmFkZCgnY3VycmVudCcpO1xuICAgICAgfVxuICAgICAgdGhpcy5wcm9ncmVzc1RpY2tzLmFwcGVuZENoaWxkKHRpY2spO1xuICAgIH1cblxuICAgIC8vIFN0eWxpc3RpYyBtZXRlciBwaXBzICgxeC4uNHgpXG4gICAgY29uc3QgcGlwcyA9IHRoaXMubWV0ZXJQaXBzLnF1ZXJ5U2VsZWN0b3JBbGwoJy5tZXRlci1waXAnKTtcbiAgICBwaXBzLmZvckVhY2goKHBpcCwgaWR4KSA9PiB7XG4gICAgICBwaXAuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaWR4IDwgdGhpcy5tdWx0aXBsaWVyKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgZmluaXNoUnVuKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NvbXBsZXRlJywgeyB2b2x1bWU6IDAuODUgfSk7XG5cbiAgICBjb25zdCBhY2N1cmFjeSA9IHRoaXMuZ2V0QWNjdXJhY3lQZXJjZW50KCk7XG4gICAgY29uc3QgbWFzdGVyZWRTZXQgPSBuZXcgU2V0PFRvbmVJZD4odGhpcy5zYXZlZFN0YXRzLm1hc3RlcmVkVG9uZXMpO1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJlc3VsdHMpIHtcbiAgICAgIGlmICghci5yZXZlYWxlZCkgbWFzdGVyZWRTZXQuYWRkKHIudGFyZ2V0VG9uZSk7XG4gICAgfVxuXG4gICAgdGhpcy5zYXZlZFN0YXRzID0ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlZFN0YXRzLmJlc3RTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBydW5zQ29tcGxldGVkOiB0aGlzLnNhdmVkU3RhdHMucnVuc0NvbXBsZXRlZCArIDEsXG4gICAgICBtYXN0ZXJlZFRvbmVzOiBBcnJheS5mcm9tKG1hc3RlcmVkU2V0KSxcbiAgICB9O1xuXG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHNhdmVTdGF0ZShTVE9SQUdFX0tFWSwgdGhpcy5zYXZlZFN0YXRzKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBzdG9yYWdlIGZhaWx1cmVzIGluIHNhbmRib3hlZCBwcmV2aWV3XG4gICAgfVxuXG4gICAgdGhpcy5zdW1TY29yZS50ZXh0Q29udGVudCA9IHRoaXMuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKTtcbiAgICB0aGlzLnN1bUFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7YWNjdXJhY3l9JWA7XG4gICAgdGhpcy5zdW1CZXN0LnRleHRDb250ZW50ID0gdGhpcy5zYXZlZFN0YXRzLmJlc3RTY29yZS50b0xvY2FsZVN0cmluZygpO1xuXG4gICAgY29uc3QgZmlyc3RUcnlDb3VudCA9IHRoaXMucmVzdWx0cy5maWx0ZXIoKHIpID0+IHIuZmlyc3RUcnkpLmxlbmd0aDtcbiAgICB0aGlzLnN1bW1hcnlTdWJ0aXRsZS50ZXh0Q29udGVudCA9IGBZb3UgZGV0ZWN0ZWQgJHtmaXJzdFRyeUNvdW50fSBvZiAke1BBU1NBR0VTLmxlbmd0aH0gdG9uYWwgc2hpZnRzIG9uIHRoZSBmaXJzdCBsb2NrLmA7XG5cbiAgICB0aGlzLmxleGljb25HcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJlc3VsdHMpIHtcbiAgICAgIGNvbnN0IHRvbmUgPSBUT05FX01BUFtyLnRhcmdldFRvbmVdO1xuICAgICAgY29uc3QgaXRlbSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaXRlbS5jbGFzc05hbWUgPSBgbGV4LWl0ZW0ke3IuZmlyc3RUcnkgPyAnIG1hc3RlcmVkJyA6ICcnfWA7XG4gICAgICBpdGVtLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImxleC1oZWFkXCI+XG4gICAgICAgICAgPHNwYW4gc3R5bGU9XCJjb2xvcjogJHt0b25lLmFjY2VudH1cIj4ke3RvbmUubGFiZWx9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOiAxMXB4OyBjb2xvcjogJHtyLmZpcnN0VHJ5ID8gJyMyZGQ0YmYnIDogJyM5NGEzYjgnfVwiPiR7ci5maXJzdFRyeSA/ICdcdTI2MDUgMXN0IExvY2snIDogci5yZXZlYWxlZCA/ICdSZXZpZXdlZCcgOiAnTG9ja2VkJ308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibGV4LXBpdm90XCI+XHUyMDFDJHtyLnBpdm90VGV4dH1cdTIwMUQ8L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLmxleGljb25HcmlkLmFwcGVuZENoaWxkKGl0ZW0pO1xuICAgIH1cblxuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKG5vdzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkcy5maW5kKChwKSA9PiBwICYmIHAuY29ubmVjdGVkKTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYXggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgIGNvbnN0IGRMZWZ0ID0gcGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkO1xuICAgIGNvbnN0IGRSaWdodCA9IHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZDtcbiAgICBjb25zdCBhQnRuID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG5cbiAgICBpZiAobm93IC0gdGhpcy5sYXN0R2FtZXBhZE5hdiA+IDIyMCkge1xuICAgICAgaWYgKGF4ID4gMC41NSB8fCBkUmlnaHQpIHtcbiAgICAgICAgdGhpcy5sYXN0R2FtZXBhZE5hdiA9IG5vdztcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuY3ljbGVUb25lKDEpO1xuICAgICAgfSBlbHNlIGlmIChheCA8IC0wLjU1IHx8IGRMZWZ0KSB7XG4gICAgICAgIHRoaXMubGFzdEdhbWVwYWROYXYgPSBub3c7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLmN5Y2xlVG9uZSgtMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGFCdG4gJiYgIXRoaXMubGFzdEdhbWVwYWRBKSB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGlmICh0aGlzLmxvY2tlZCkgdGhpcy5hZHZhbmNlUGFzc2FnZSgpO1xuICAgICAgICBlbHNlIHRoaXMuYXR0ZW1wdExvY2soKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5sYXN0R2FtZXBhZEEgPSBhQnRuO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJhY2tkcm9wLnVwZGF0ZShkdCk7XG4gICAgdGhpcy53aGVlbC51cGRhdGUoZHQpO1xuICAgIHRoaXMuYmFja2Ryb3AucmVuZGVyKCk7XG4gICAgdGhpcy53aGVlbC5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRMb29wKCk6IHZvaWQge1xuICAgIGNvbnN0IHRpY2sgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgICBpZiAodGhpcy5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5sYXN0VGltZSA9IG5vdztcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3QgZHQgPSB0aGlzLmxhc3RUaW1lID09PSAwID8gMC4wMTYgOiBNYXRoLm1pbigwLjA1LCAobm93IC0gdGhpcy5sYXN0VGltZSkgLyAxMDAwKTtcbiAgICAgIHRoaXMubGFzdFRpbWUgPSBub3c7XG4gICAgICB0aGlzLnBvbGxHYW1lcGFkKG5vdyk7XG4gICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBzZWxmLnNjcmVlbixcbiAgICAgICAgICBzY29yZTogc2VsZi5zY29yZSxcbiAgICAgICAgICBsaXZlczogMyxcbiAgICAgICAgICBwYXNzYWdlSW5kZXg6IHNlbGYucGFzc2FnZUluZGV4LFxuICAgICAgICAgIHRvdGFsUGFzc2FnZXM6IFBBU1NBR0VTLmxlbmd0aCxcbiAgICAgICAgICBtdWx0aXBsaWVyOiBzZWxmLm11bHRpcGxpZXIsXG4gICAgICAgICAgYWNjdXJhY3k6IHNlbGYuZ2V0QWNjdXJhY3lQZXJjZW50KCksXG4gICAgICAgICAgc2VsZWN0ZWRHcm91cElkOiBzZWxmLnNlbGVjdGVkR3JvdXBJZCxcbiAgICAgICAgICBzZWxlY3RlZFRvbmU6IHNlbGYuc2VsZWN0ZWRUb25lLFxuICAgICAgICAgIGxvY2tlZDogc2VsZi5sb2NrZWQsXG4gICAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgICBzZWxlY3RlZFdvcmQ6IHNlbGYuZ2V0U2VsZWN0ZWRQaHJhc2VUZXh0KCksXG4gICAgICAgICAgICBzZWxlY3RlZFRvbmU6IHNlbGYuc2VsZWN0ZWRUb25lLFxuICAgICAgICAgICAgbXVsdGlwbGllcjogc2VsZi5tdWx0aXBsaWVyLFxuICAgICAgICAgIH0sXG4gICAgICAgIH07XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG5cbm5ldyBEaWN0aW9uUmFkYXJBcHAoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FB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
