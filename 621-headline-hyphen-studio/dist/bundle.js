(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-xl8bnI/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-xl8bnI/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/StudioScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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

  // src/puzzles.ts
  var EDITION_TITLES = {
    1: "Edition I: Before vs. After",
    2: "Edition II: The -ly Adverb Trap",
    3: "Edition III: Ambiguity Masters"
  };
  var PUZZLES = [
    // ─── EDITION I: Compound Modifiers Before vs. After Nouns ───────────────
    {
      id: "shark",
      edition: 1,
      editionTitle: EDITION_TITLES[1],
      headlineNumber: 1,
      words: ["A", "man", "eating", "shark", "spotted", "off", "pier"],
      slots: [
        {
          afterWordIndex: 1,
          // man _ eating
          initialHyphen: false,
          targetHyphen: true,
          ruleTag: "before-noun",
          hintLabel: "SNAP HYPHEN"
        },
        {
          afterWordIndex: 2,
          // eating _ shark
          initialHyphen: false,
          targetHyphen: false,
          ruleTag: "before-noun",
          hintLabel: "KEEP OPEN"
        }
      ],
      clearComicKey: "comic_shark_clear",
      absurdComicKey: "comic_shark_absurd",
      clearCaption: "Clear: A ferocious shark that eats humans!",
      absurdCaption: "Literal: A cheerful man dining on shark for lunch!",
      backfireHeadline: "WAIT\u2014A GUY IS EATING A SHARK?!",
      ruleSummary: 'Hyphenate compound modifiers BEFORE a noun ("man-eating shark"), never attach the hyphen to the noun itself.'
    },
    {
      id: "author",
      edition: 1,
      editionTitle: EDITION_TITLES[1],
      headlineNumber: 2,
      words: ["The", "famous", "author", "is", "well", "known"],
      slots: [
        {
          afterWordIndex: 4,
          // well _ known
          initialHyphen: true,
          targetHyphen: false,
          ruleTag: "after-noun",
          hintLabel: "DETACH!"
        }
      ],
      clearComicKey: "comic_author_clear",
      absurdComicKey: "comic_author_absurd",
      clearCaption: "Clear: A celebrated author greeting loyal readers!",
      absurdCaption: "Backfire: Extra hyphen chains tangle the desk after the noun!",
      backfireHeadline: "SNAGGED! NO HYPHEN AFTER THE NOUN!",
      ruleSummary: 'When a compound modifier comes AFTER the noun ("author is well known"), leave it open\u2014no hyphen!'
    },
    {
      id: "tower",
      edition: 1,
      editionTitle: EDITION_TITLES[1],
      headlineNumber: 3,
      words: ["City", "unveils", "twenty", "story", "glass", "tower"],
      slots: [
        {
          afterWordIndex: 2,
          // twenty _ story
          initialHyphen: false,
          targetHyphen: true,
          ruleTag: "before-noun",
          hintLabel: "SNAP HYPHEN"
        }
      ],
      clearComicKey: "comic_tower_clear",
      absurdComicKey: "comic_tower_absurd",
      clearCaption: "Clear: A gleaming 20-floor glass skyscraper!",
      absurdCaption: "Literal: A wobbling stack of twenty fairy-tale storybooks!",
      backfireHeadline: "WHOA\u2014TWENTY STACKED STORYBOOKS?!",
      ruleSummary: 'Number + noun modifiers BEFORE a noun ("twenty-story tower") join with a hyphen to form one unit.'
    },
    // ─── EDITION II: The "-ly" Adverb Trap ──────────────────────────────────
    {
      id: "chef",
      edition: 2,
      editionTitle: EDITION_TITLES[2],
      headlineNumber: 1,
      words: ["Local", "diner", "hires", "highly", "trained", "chef"],
      slots: [
        {
          afterWordIndex: 3,
          // highly _ trained
          initialHyphen: true,
          targetHyphen: false,
          ruleTag: "ly-adverb",
          hintLabel: "-LY: DETACH!"
        }
      ],
      clearComicKey: "comic_chef_clear",
      absurdComicKey: "comic_chef_absurd",
      clearCaption: "Clear: A skilled master chef tossing gourmet cuisine!",
      absurdCaption: `Alarm: "-ly" hyphen puts a toy train on the chef's head!`,
      backfireHeadline: "-LY ALARM! NEVER HYPHENATE -LY ADVERBS!",
      ruleSummary: 'Adverbs ending in "-ly" ("highly trained") are already unmistakably adverbs\u2014NEVER hyphenate them!'
    },
    {
      id: "museum",
      edition: 2,
      editionTitle: EDITION_TITLES[2],
      headlineNumber: 2,
      words: ["Museum", "opens", "brightly", "lit", "fossil", "hall"],
      slots: [
        {
          afterWordIndex: 2,
          // brightly _ lit
          initialHyphen: true,
          targetHyphen: false,
          ruleTag: "ly-adverb",
          hintLabel: "-LY: DETACH!"
        }
      ],
      clearComicKey: "comic_museum_clear",
      absurdComicKey: "comic_museum_absurd",
      clearCaption: "Clear: A sunlit museum gallery showcasing fossils!",
      absurdCaption: 'Alarm: Misplaced "-ly" hyphen overloads the spotlight!',
      backfireHeadline: "FUSE BLOWN! DETACH THE -LY HYPHEN!",
      ruleSummary: '"Brightly" ends in "-ly", so "brightly lit hall" stays open with zero hyphen.'
    },
    {
      id: "press",
      edition: 2,
      editionTitle: EDITION_TITLES[2],
      headlineNumber: 3,
      words: ["Editors", "fix", "poorly", "written", "front", "page", "draft"],
      slots: [
        {
          afterWordIndex: 2,
          // poorly _ written
          initialHyphen: true,
          targetHyphen: false,
          ruleTag: "ly-adverb",
          hintLabel: "-LY: DETACH!"
        },
        {
          afterWordIndex: 4,
          // front _ page
          initialHyphen: false,
          targetHyphen: true,
          ruleTag: "before-noun",
          hintLabel: "SNAP HYPHEN"
        }
      ],
      clearComicKey: "comic_press_clear",
      absurdComicKey: "comic_press_absurd",
      clearCaption: "Clear: Crisp golden front-page editions rolling off the press!",
      absurdCaption: "Backfire: Tangled draft ribbons jam the rotary press!",
      backfireHeadline: "PRESS JAM! CHECK BOTH SLOTS!",
      ruleSummary: 'Drop the hyphen after "-ly" ("poorly written"), and snap one into the pre-noun modifier ("front-page draft").'
    },
    // ─── EDITION III: Ambiguity Masters ─────────────────────────────────────
    {
      id: "owner",
      edition: 3,
      editionTitle: EDITION_TITLES[3],
      headlineNumber: 1,
      words: ["Mayor", "honors", "small", "business", "owner", "today"],
      slots: [
        {
          afterWordIndex: 2,
          // small _ business
          initialHyphen: false,
          targetHyphen: true,
          ruleTag: "before-noun",
          hintLabel: "SNAP HYPHEN"
        },
        {
          afterWordIndex: 3,
          // business _ owner
          initialHyphen: false,
          targetHyphen: false,
          ruleTag: "before-noun",
          hintLabel: "KEEP OPEN"
        }
      ],
      clearComicKey: "comic_owner_clear",
      absurdComicKey: "comic_owner_absurd",
      clearCaption: "Clear: A proud owner of a cozy neighborhood bakery!",
      absurdCaption: "Literal: A tiny 6-inch businessman standing on a coffee mug!",
      backfireHeadline: "WAIT\u2014A TINY SIX-INCH BUSINESSMAN?!",
      ruleSummary: 'Hyphenate "small-business owner" so "small" modifies "business", not the height of the owner!'
    },
    {
      id: "train",
      edition: 3,
      editionTitle: EDITION_TITLES[3],
      headlineNumber: 2,
      words: ["The", "express", "train", "was", "fast", "moving", "at", "dawn"],
      slots: [
        {
          afterWordIndex: 4,
          // fast _ moving
          initialHyphen: true,
          targetHyphen: false,
          ruleTag: "after-noun",
          hintLabel: "DETACH!"
        }
      ],
      clearComicKey: "comic_train_clear",
      absurdComicKey: "comic_train_absurd",
      clearCaption: "Clear: A sleek express train gliding across the bridge!",
      absurdCaption: "Backfire: A stray hyphen bar snags the locomotive tracks!",
      backfireHeadline: "TRACK SNAG! MODIFIER FOLLOWS THE NOUN!",
      ruleSummary: '"Fast moving" comes AFTER the noun ("train"), so detach the hyphen.'
    },
    {
      id: "champ",
      edition: 3,
      editionTitle: EDITION_TITLES[3],
      headlineNumber: 3,
      words: ["Fans", "cheer", "world", "famous", "newly", "minted", "champ"],
      slots: [
        {
          afterWordIndex: 2,
          // world _ famous
          initialHyphen: false,
          targetHyphen: true,
          ruleTag: "before-noun",
          hintLabel: "SNAP HYPHEN"
        },
        {
          afterWordIndex: 4,
          // newly _ minted
          initialHyphen: true,
          targetHyphen: false,
          ruleTag: "ly-adverb",
          hintLabel: "-LY: DETACH!"
        }
      ],
      clearComicKey: "comic_champ_clear",
      absurdComicKey: "comic_champ_absurd",
      clearCaption: "Clear: A celebrated new champion hoisting the gold trophy!",
      absurdCaption: "Backfire: A mint-covered champ watches the globe roll away!",
      backfireHeadline: "MINT CHAOS! CHECK BOTH MODIFIERS!",
      ruleSummary: 'Master combo: Hyphenate "world-famous" before the noun, and leave "-ly" adverb "newly minted" open!'
    }
  ];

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
    bgm: "assets/audio/newsroom_bgm.mp3",
    snap_in: "assets/audio/snap_in.wav",
    detach: "assets/audio/detach.wav",
    backfire: "assets/audio/backfire.wav",
    stamp_hint: "assets/audio/stamp_hint.wav",
    print_success: "assets/audio/print_success.wav",
    golden_fanfare: "assets/audio/golden_fanfare.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var StudioAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.85,
        muteStorageKey: "headline_hyphen_studio_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async unlockAndStart() {
      try {
        this.mgr.unlock();
        if (!this.loaded) {
          this.loaded = true;
          await this.mgr.load(TRACKS);
        }
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
        }
      } catch {
      }
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      const next = this.mgr.toggleMute();
      if (!next && this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 400 });
      }
      return next;
    }
    playSnap() {
      this.mgr.playSfx("snap_in", { volume: 0.9, jitter: 0.05 });
    }
    playDetach() {
      this.mgr.playSfx("detach", { volume: 0.85, jitter: 0.05 });
    }
    playBackfire() {
      this.mgr.playSfx("backfire", { volume: 0.95 });
    }
    playStamp() {
      this.mgr.playSfx("stamp_hint", { volume: 0.9 });
    }
    playPrintSuccess() {
      this.mgr.playSfx("print_success", { volume: 0.9 });
    }
    playGoldenFanfare() {
      this.mgr.playSfx("golden_fanfare", { volume: 0.95 });
    }
    playClick() {
      this.mgr.playSfx("ui_click", { volume: 0.7 });
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/scenes/StudioScene.ts
  var DEFAULT_SAVE = {
    highScore: 0,
    bestStreak: 0,
    editionsCleared: 0
  };
  var PALETTE = {
    ink: 1775380,
    inkStr: "#1B1714",
    cream: 16512486,
    creamStr: "#FBF5E6",
    paperDark: 15786691,
    paperDarkStr: "#F0E2C3",
    amber: 14717214,
    amberStr: "#E0911E",
    amberBright: 16172101,
    amberBrightStr: "#F6C445",
    crimson: 13185576,
    crimsonStr: "#C93228",
    emerald: 2325067,
    emeraldStr: "#237A4B",
    muted: 7035981,
    mutedStr: "#6B5C4D"
  };
  var StudioScene = class extends import_phaser.default.Scene {
    audio;
    save = { ...DEFAULT_SAVE };
    // Game state
    screen = "title";
    puzzleIndex = 0;
    slotValues = [];
    score = 0;
    streak = 0;
    lives = 3;
    puzzleSolved = false;
    hadMistakeOnPuzzle = false;
    lastResult = "idle";
    rulesOpen = false;
    elapsedSim = 0;
    // Root visual layers
    bgImage;
    bgVignette;
    hudLayer;
    pressLayer;
    comicLayer;
    controlLayer;
    stampLayer;
    fxLayer;
    overlayLayer;
    rulesLayer;
    // Dynamic references inside layers
    slotVisuals = [];
    comicImg;
    comicFrameGfx;
    comicStatusBg;
    comicStatusText;
    comicCaptionText;
    comicBackfireBanner;
    comicBackfireText;
    comicBoxRect = { x: 0, y: 0, w: 400, h: 300 };
    // HUD texts
    hudEditionText;
    hudScoreText;
    hudStreakText;
    muteBtnText;
    // Control panel dynamic references
    liveProofText;
    statusNoteText;
    primaryBtnText;
    primaryBtnBg;
    primaryBtnDims = { w: 220, h: 52 };
    goldenBannerGfx;
    pressBoxRect = { x: 0, y: 0, w: 800, h: 120 };
    // Stamp hint prop
    stampSprite;
    stampMarkContainer;
    // Resize handler ref
    onResizeBound;
    constructor() {
      super({ key: "StudioScene" });
    }
    preload() {
      this.load.image("desk_bg", "assets/backgrounds/desk_bg.png");
      this.load.image("gold_seal", "assets/sprites/gold_seal.png");
      this.load.image("ink_stamp", "assets/sprites/ink_stamp.png");
      for (const p of PUZZLES) {
        const clearPath = `assets/comics/${p.id}_clear.jpg`;
        const absurdPath = `assets/comics/${p.id}_absurd.jpg`;
        this.load.image(p.clearComicKey, clearPath);
        this.load.image(p.absurdComicKey, absurdPath);
      }
    }
    create() {
      this.screen = "title";
      this.puzzleIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.lives = 3;
      this.puzzleSolved = false;
      this.hadMistakeOnPuzzle = false;
      this.lastResult = "idle";
      this.rulesOpen = false;
      this.slotVisuals = [];
      this.audio = new StudioAudio();
      this.hydrateSave();
      if (!this.textures.exists("spark_dot")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillCircle(6, 6, 6);
        g.generateTexture("spark_dot", 12, 12);
        g.destroy();
      }
      this.bgImage = this.add.image(0, 0, "desk_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.bgVignette = this.add.graphics().setDepth(1);
      this.hudLayer = this.add.container(0, 0).setDepth(10);
      this.pressLayer = this.add.container(0, 0).setDepth(15);
      this.comicLayer = this.add.container(0, 0).setDepth(15);
      this.controlLayer = this.add.container(0, 0).setDepth(15);
      this.stampLayer = this.add.container(0, 0).setDepth(25);
      this.fxLayer = this.add.container(0, 0).setDepth(30);
      this.overlayLayer = this.add.container(0, 0).setDepth(40);
      this.rulesLayer = this.add.container(0, 0).setDepth(50).setVisible(false);
      this.stampMarkContainer = this.add.container(0, 0).setVisible(false);
      this.stampSprite = this.add.image(0, 0, "ink_stamp").setOrigin(0.5, 0.85).setVisible(false);
      this.stampLayer.add([this.stampMarkContainer, this.stampSprite]);
      this.loadPuzzleState(0);
      this.input.once("pointerdown", () => {
        void this.audio.unlockAndStart();
      });
      this.input.keyboard?.on("keydown", (ev) => {
        void this.audio.unlockAndStart();
        if (this.rulesOpen) {
          if (ev.code === "Escape" || ev.code === "Enter" || ev.code === "Space") {
            this.toggleRules(false);
          }
          return;
        }
        if (this.screen === "title") {
          if (ev.code === "Enter" || ev.code === "Space") {
            this.startShift();
          }
          return;
        }
        if (this.screen === "golden" || this.screen === "gameover") {
          if (ev.code === "Enter" || ev.code === "Space") {
            this.advanceAfterGolden();
          }
          return;
        }
        if (this.screen === "playing") {
          if (ev.code === "Digit1") this.toggleSlot(0);
          else if (ev.code === "Digit2") this.toggleSlot(1);
          else if (ev.code === "KeyH") this.requestHint();
          else if (ev.code === "KeyR") this.resetCurrentSlots();
          else if (ev.code === "KeyM") this.handleToggleMute();
          else if (ev.code === "Enter" || ev.code === "Space") {
            if (this.puzzleSolved) this.nextPuzzle();
            else this.submitHeadline();
          }
        }
      });
      this.rebuildAllUI(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        if (!this.scene || !this.sys.isActive()) return;
        this.rebuildAllUI(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
          this.onResizeBound = void 0;
        }
      });
      this.syncWindowHandle();
    }
    async hydrateSave() {
      try {
        const loaded = await loadState("headline_hyphen_save", DEFAULT_SAVE);
        if (loaded && typeof loaded === "object") {
          this.save = {
            highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
            bestStreak: Number.isFinite(loaded.bestStreak) ? loaded.bestStreak : 0,
            editionsCleared: Number.isFinite(loaded.editionsCleared) ? loaded.editionsCleared : 0
          };
        }
        this.syncWindowHandle();
      } catch {
      }
    }
    persistSave() {
      this.save.highScore = Math.max(this.save.highScore, this.score);
      this.save.bestStreak = Math.max(this.save.bestStreak, this.streak);
      void saveState("headline_hyphen_save", this.save);
    }
    currentPuzzle() {
      return PUZZLES[Math.min(this.puzzleIndex, PUZZLES.length - 1)];
    }
    loadPuzzleState(idx) {
      this.puzzleIndex = Math.max(0, Math.min(idx, PUZZLES.length - 1));
      const p = this.currentPuzzle();
      this.slotValues = p.slots.map((s) => s.initialHyphen);
      this.puzzleSolved = false;
      this.hadMistakeOnPuzzle = false;
      this.lastResult = "idle";
      this.hideStampHint();
    }
    isCurrentConfigCorrect() {
      const p = this.currentPuzzle();
      return p.slots.every((s, idx) => this.slotValues[idx] === s.targetHyphen);
    }
    findFirstWrongSlot() {
      const p = this.currentPuzzle();
      for (let i = 0; i < p.slots.length; i++) {
        if (this.slotValues[i] !== p.slots[i].targetHyphen) return i;
      }
      return -1;
    }
    // ─── PUBLIC ACTIONS (also exposed on window.game) ─────────────────────────
    startShift() {
      if (this.screen !== "title") return;
      void this.audio.unlockAndStart();
      this.audio.playClick();
      this.screen = "playing";
      this.score = 0;
      this.streak = 0;
      this.lives = 3;
      this.loadPuzzleState(0);
      this.rebuildAllUI(this.scale.width, this.scale.height);
      this.syncWindowHandle();
    }
    toggleSlot(slotIdx) {
      if (this.screen !== "playing" || this.puzzleSolved) return;
      if (slotIdx < 0 || slotIdx >= this.slotValues.length) return;
      void this.audio.unlockAndStart();
      const nextVal = !this.slotValues[slotIdx];
      this.slotValues[slotIdx] = nextVal;
      this.lastResult = "idle";
      this.hideStampHint();
      if (nextVal) {
        this.audio.playSnap();
      } else {
        this.audio.playDetach();
      }
      const vis = this.slotVisuals[slotIdx];
      if (vis) {
        this.redrawSingleSlot(vis, nextVal);
        this.tweens.killTweensOf(vis.container);
        vis.container.setScale(nextVal ? 1.2 : 0.85);
        this.tweens.add({
          targets: vis.container,
          scaleX: 1,
          scaleY: 1,
          duration: 180,
          ease: "Back.easeOut"
        });
        this.spawnSparkBurst(
          this.pressLayer.x + vis.x,
          this.pressLayer.y + vis.y,
          nextVal ? PALETTE.amberBright : PALETTE.ink,
          8
        );
      }
      this.refreshLiveComic(true);
      this.syncWindowHandle();
    }
    resetCurrentSlots() {
      if (this.screen !== "playing" || this.puzzleSolved) return;
      void this.audio.unlockAndStart();
      this.audio.playDetach();
      const p = this.currentPuzzle();
      this.slotValues = p.slots.map((s) => s.initialHyphen);
      this.hideStampHint();
      this.slotVisuals.forEach((v, idx) => this.redrawSingleSlot(v, this.slotValues[idx]));
      this.refreshLiveComic(true);
      this.syncWindowHandle();
    }
    requestHint() {
      if (this.screen !== "playing" || this.puzzleSolved) return;
      void this.audio.unlockAndStart();
      const wrongIdx = this.findFirstWrongSlot();
      if (wrongIdx === -1) {
        this.audio.playClick();
        this.statusNoteText?.setText("Looks spotless! Hit PRINT HEADLINE to send it to press.");
        return;
      }
      this.showRedInkStamp(wrongIdx);
      this.syncWindowHandle();
    }
    submitHeadline() {
      if (this.screen !== "playing" || this.puzzleSolved) return;
      void this.audio.unlockAndStart();
      if (this.isCurrentConfigCorrect()) {
        this.puzzleSolved = true;
        const cleanBonus = this.hadMistakeOnPuzzle ? 100 : 150;
        this.streak = this.hadMistakeOnPuzzle ? 1 : this.streak + 1;
        const streakBonus = this.streak >= 2 ? (this.streak - 1) * 25 : 0;
        this.score += cleanBonus + streakBonus;
        this.lastResult = this.hadMistakeOnPuzzle ? "clear" : "golden";
        this.hideStampHint();
        this.persistSave();
        if (!this.hadMistakeOnPuzzle) {
          this.audio.playGoldenFanfare();
        } else {
          this.audio.playPrintSuccess();
        }
        this.playGoldenHeadlineEffect(!this.hadMistakeOnPuzzle);
        this.refreshHudTexts();
        const p = this.currentPuzzle();
        this.statusNoteText?.setText(`PRINTED! ${p.ruleSummary}`);
        this.primaryBtnText?.setText(
          this.isEndOfEdition(this.puzzleIndex) ? "GOLDEN EDITION \u2192" : "NEXT HEADLINE \u2192"
        );
        this.redrawPrimaryButton(true);
        this.refreshLiveComic(false);
        this.rebuildControlPanel(this.scale.width, this.scale.height);
        this.syncWindowHandle();
      } else {
        this.hadMistakeOnPuzzle = true;
        this.streak = 0;
        this.lastResult = "backfire";
        this.audio.playBackfire();
        this.refreshHudTexts();
        this.triggerComicBackfireAnimation();
        const wrongIdx = this.findFirstWrongSlot();
        if (wrongIdx !== -1) {
          this.time.delayedCall(260, () => {
            if (this.screen === "playing" && !this.puzzleSolved) {
              this.showRedInkStamp(wrongIdx);
            }
          });
        }
        this.syncWindowHandle();
      }
    }
    nextPuzzle() {
      if (this.screen !== "playing" || !this.puzzleSolved) return;
      void this.audio.unlockAndStart();
      this.audio.playClick();
      if (this.isEndOfEdition(this.puzzleIndex)) {
        this.screen = "golden";
        this.save.editionsCleared = Math.max(this.save.editionsCleared, this.currentPuzzle().edition);
        this.persistSave();
        this.audio.playGoldenFanfare();
        this.rebuildAllUI(this.scale.width, this.scale.height);
        this.spawnGoldenConfetti();
        this.syncWindowHandle();
        return;
      }
      this.loadPuzzleState(this.puzzleIndex + 1);
      this.rebuildAllUI(this.scale.width, this.scale.height);
      this.syncWindowHandle();
    }
    advanceAfterGolden() {
      if (this.screen !== "golden" && this.screen !== "gameover") return;
      void this.audio.unlockAndStart();
      this.audio.playClick();
      if (this.puzzleIndex >= PUZZLES.length - 1) {
        this.screen = "playing";
        this.score = 0;
        this.streak = 0;
        this.loadPuzzleState(0);
      } else {
        this.screen = "playing";
        this.loadPuzzleState(this.puzzleIndex + 1);
      }
      this.rebuildAllUI(this.scale.width, this.scale.height);
      this.syncWindowHandle();
    }
    isEndOfEdition(idx) {
      const cur = PUZZLES[idx];
      const next = PUZZLES[idx + 1];
      return !next || next.edition !== cur.edition;
    }
    handleToggleMute() {
      void this.audio.unlockAndStart();
      const muted = this.audio.toggleMute();
      this.muteBtnText?.setText(muted ? "SFX: OFF" : "SFX: ON");
    }
    toggleRules(force) {
      void this.audio.unlockAndStart();
      this.audio.playClick();
      this.rulesOpen = force !== void 0 ? force : !this.rulesOpen;
      this.rulesLayer.setVisible(this.rulesOpen);
    }
    // ─── FULL RESPONSIVE LAYOUT BUILDER ───────────────────────────────────────
    rebuildAllUI(w, h) {
      const bgScale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      this.bgVignette.clear();
      this.bgVignette.fillStyle(1774091, 0.22);
      this.bgVignette.fillRect(0, 0, w, h);
      this.hudLayer.removeAll(true);
      this.pressLayer.removeAll(true);
      this.comicLayer.removeAll(true);
      this.controlLayer.removeAll(true);
      this.overlayLayer.removeAll(true);
      this.rulesLayer.removeAll(true);
      this.slotVisuals = [];
      this.hideStampHint();
      const isCompact = h < 480 || w < 860;
      const marginX = isCompact ? 14 : 24;
      const topBarH = isCompact ? 46 : 56;
      this.buildHudBar(w, topBarH, isCompact);
      const pressY = topBarH + (isCompact ? 8 : 14);
      const pressW = Math.min(w - marginX * 2, 1180);
      const pressH = isCompact ? 92 : 128;
      const pressX = (w - pressW) / 2;
      this.pressBoxRect = { x: pressX, y: pressY, w: pressW, h: pressH };
      this.buildPressGrid(pressX, pressY, pressW, pressH, isCompact);
      const lowerY = pressY + pressH + (isCompact ? 8 : 14);
      const lowerH = Math.max(180, h - lowerY - (isCompact ? 10 : 18));
      const colGap = isCompact ? 12 : 18;
      const comicW = Math.floor(pressW * (isCompact ? 0.54 : 0.57));
      const ctrlW = pressW - comicW - colGap;
      const comicX = pressX;
      const ctrlX = comicX + comicW + colGap;
      this.comicBoxRect = { x: comicX, y: lowerY, w: comicW, h: lowerH };
      this.buildComicPanel(comicX, lowerY, comicW, lowerH, isCompact);
      this.buildControlPanel(ctrlX, lowerY, ctrlW, lowerH, isCompact);
      this.buildRulesModal(w, h, isCompact);
      const showDesk = this.screen === "playing";
      this.hudLayer.setVisible(showDesk);
      this.pressLayer.setVisible(showDesk);
      this.comicLayer.setVisible(showDesk);
      this.controlLayer.setVisible(showDesk);
      if (this.screen === "title") {
        this.buildTitleOverlay(w, h, isCompact);
      } else if (this.screen === "golden") {
        this.buildGoldenOverlay(w, h, isCompact);
      }
    }
    buildHudBar(w, barH, isCompact) {
      const barBg = this.add.graphics();
      barBg.fillStyle(PALETTE.ink, 0.94);
      barBg.fillRect(0, 0, w, barH);
      barBg.lineStyle(3, PALETTE.amber, 1);
      barBg.lineBetween(0, barH - 1.5, w, barH - 1.5);
      this.hudLayer.add(barBg);
      const p = this.currentPuzzle();
      const safeLeft = w < 900 ? 60 : 20;
      const fontSize = isCompact ? "13px" : "15px";
      this.hudEditionText = this.add.text(safeLeft, barH / 2, `ED. ${p.edition} \xB7 #${p.headlineNumber}/3`, {
        fontFamily: "SpaceMono, monospace",
        fontSize,
        color: PALETTE.amberBrightStr,
        fontStyle: "bold"
      }).setOrigin(0, 0.5);
      const edTitle = this.add.text(
        safeLeft + (isCompact ? 130 : 165),
        barH / 2,
        isCompact ? "" : p.editionTitle.toUpperCase(),
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "16px",
          color: PALETTE.creamStr,
          fontStyle: "bold"
        }
      ).setOrigin(0, 0.5);
      const btnH = Math.min(barH - 8, 40);
      const btnY = barH / 2;
      const muteW = isCompact ? 82 : 94;
      const rulesW = isCompact ? 76 : 88;
      const muteX = w - 16 - muteW / 2;
      const rulesX = muteX - muteW / 2 - 10 - rulesW / 2;
      const muteBtn = this.makePillButton(
        muteX,
        btnY,
        muteW,
        btnH,
        this.audio.isMuted() ? "SFX: OFF" : "SFX: ON",
        3089952,
        PALETTE.amber,
        PALETTE.creamStr,
        isCompact ? "12px" : "13px",
        () => this.handleToggleMute()
      );
      this.muteBtnText = muteBtn.label;
      const rulesBtn = this.makePillButton(
        rulesX,
        btnY,
        rulesW,
        btnH,
        "RULES",
        PALETTE.amber,
        PALETTE.ink,
        PALETTE.inkStr,
        isCompact ? "12px" : "13px",
        () => this.toggleRules()
      );
      const statsRight = rulesX - rulesW / 2 - (isCompact ? 14 : 24);
      this.hudStreakText = this.add.text(statsRight, barH / 2, `STREAK \xD7${this.streak}`, {
        fontFamily: "SpaceMono, monospace",
        fontSize,
        color: "#9BE5B4",
        fontStyle: "bold"
      }).setOrigin(1, 0.5);
      this.hudScoreText = this.add.text(statsRight - (isCompact ? 102 : 126), barH / 2, `SCORE ${this.score}`, {
        fontFamily: "SpaceMono, monospace",
        fontSize,
        color: PALETTE.creamStr,
        fontStyle: "bold"
      }).setOrigin(1, 0.5);
      this.hudLayer.add([
        this.hudEditionText,
        edTitle,
        this.hudScoreText,
        this.hudStreakText,
        rulesBtn.container,
        muteBtn.container
      ]);
    }
    refreshHudTexts() {
      const p = this.currentPuzzle();
      this.hudEditionText?.setText(`ED. ${p.edition} \xB7 #${p.headlineNumber}/3`);
      this.hudScoreText?.setText(`SCORE ${this.score}`);
      this.hudStreakText?.setText(`STREAK \xD7${this.streak}`);
    }
    buildPressGrid(x, y, w, h, isCompact) {
      this.pressLayer.setPosition(x, y);
      const bg = this.add.graphics();
      bg.fillStyle(PALETTE.ink, 0.22);
      bg.fillRoundedRect(4, 5, w, h, 10);
      bg.fillStyle(PALETTE.cream, 0.98);
      bg.fillRoundedRect(0, 0, w, h, 10);
      bg.lineStyle(3, PALETTE.ink, 1);
      bg.strokeRoundedRect(0, 0, w, h, 10);
      bg.lineStyle(1, PALETTE.amber, 0.75);
      bg.strokeRoundedRect(6, 6, w - 12, h - 12, 6);
      bg.lineStyle(1, PALETTE.ink, 0.08);
      for (let gx = 28; gx < w - 20; gx += 32) {
        bg.lineBetween(gx, 10, gx, h - 10);
      }
      bg.lineBetween(10, h / 2, w - 10, h / 2);
      bg.fillStyle(PALETTE.amber, 1);
      const rOff = 13;
      bg.fillCircle(rOff, rOff, 3);
      bg.fillCircle(w - rOff, rOff, 3);
      bg.fillCircle(rOff, h - rOff, 3);
      bg.fillCircle(w - rOff, h - rOff, 3);
      this.pressLayer.add(bg);
      this.goldenBannerGfx = this.add.graphics();
      this.pressLayer.add(this.goldenBannerGfx);
      const kicker = this.add.text(w / 2, isCompact ? 13 : 17, "TYPESETTING GRID \u2014 TAP BRASS SLOTS TO SNAP OR DETACH HYPHENS", {
        fontFamily: "SpaceMono, monospace",
        fontSize: isCompact ? "10px" : "11px",
        color: PALETTE.mutedStr,
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.pressLayer.add(kicker);
      const p = this.currentPuzzle();
      const slotMap = /* @__PURE__ */ new Map();
      p.slots.forEach((s, idx) => slotMap.set(s.afterWordIndex, idx));
      const baseFontSize = isCompact ? 22 : 30;
      const tilePadX = isCompact ? 12 : 16;
      const tileH = isCompact ? 46 : 58;
      const slotW = isCompact ? 44 : 52;
      const normalGap = isCompact ? 8 : 12;
      const items = [];
      const tempMeasurer = this.add.text(-9999, -9999, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: `${baseFontSize}px`,
        fontStyle: "bold"
      }).setVisible(false);
      for (let i = 0; i < p.words.length; i++) {
        const word = p.words[i];
        tempMeasurer.setText(word);
        const tw = Math.ceil(tempMeasurer.width) + tilePadX * 2;
        const isModAdj = slotMap.has(i) || slotMap.has(i - 1);
        items.push({ kind: "word", text: word, w: tw, isModifierAdjacent: isModAdj });
        if (slotMap.has(i)) {
          items.push({ kind: "slot", slotIndex: slotMap.get(i), w: slotW });
        }
      }
      tempMeasurer.destroy();
      let totalW = 0;
      items.forEach((it, idx) => {
        totalW += it.w;
        if (idx < items.length - 1) {
          const next = items[idx + 1];
          totalW += it.kind === "slot" || next.kind === "slot" ? 4 : normalGap;
        }
      });
      const maxInnerW = w - 34;
      const rowScale = totalW > maxInnerW ? maxInnerW / totalW : 1;
      const rowContainer = this.add.container(w / 2, isCompact ? h * 0.6 : h * 0.58);
      rowContainer.setScale(rowScale);
      this.pressLayer.add(rowContainer);
      let cursorX = -totalW / 2;
      this.slotVisuals = [];
      items.forEach((it, idx) => {
        if (it.kind === "word") {
          const cx = cursorX + it.w / 2;
          const wordBg = this.add.graphics();
          wordBg.fillStyle(PALETTE.ink, 0.25);
          wordBg.fillRoundedRect(cx - it.w / 2 + 2, -tileH / 2 + 3, it.w, tileH, 6);
          if (it.isModifierAdjacent) {
            wordBg.fillStyle(2629915, 1);
            wordBg.fillRoundedRect(cx - it.w / 2, -tileH / 2, it.w, tileH, 6);
            wordBg.lineStyle(2.5, PALETTE.amber, 1);
            wordBg.strokeRoundedRect(cx - it.w / 2, -tileH / 2, it.w, tileH, 6);
          } else {
            wordBg.fillStyle(PALETTE.paperDark, 1);
            wordBg.fillRoundedRect(cx - it.w / 2, -tileH / 2, it.w, tileH, 6);
            wordBg.lineStyle(2, PALETTE.ink, 1);
            wordBg.strokeRoundedRect(cx - it.w / 2, -tileH / 2, it.w, tileH, 6);
          }
          const txt = this.add.text(cx, 0, it.text, {
            fontFamily: "Spectral, Georgia, serif",
            fontSize: `${baseFontSize}px`,
            color: it.isModifierAdjacent ? PALETTE.creamStr : PALETTE.inkStr,
            fontStyle: "bold"
          }).setOrigin(0.5, 0.5);
          rowContainer.add([wordBg, txt]);
        } else {
          const cx = cursorX + it.w / 2;
          const slotContainer = this.add.container(cx, 0);
          const bgGfx = this.add.graphics();
          const dashText = this.add.text(0, -1, "\u2014", {
            fontFamily: "SpaceMono, monospace",
            fontSize: `${isCompact ? 24 : 30}px`,
            color: PALETTE.inkStr,
            fontStyle: "bold"
          }).setOrigin(0.5, 0.5);
          const hitRect = this.add.rectangle(0, 0, Math.max(it.w, 46), Math.max(tileH, 48), 0, 0).setInteractive({ useHandCursor: true });
          slotContainer.add([bgGfx, dashText, hitRect]);
          rowContainer.add(slotContainer);
          const worldCenterX = w / 2 + cx * rowScale;
          const worldCenterY = isCompact ? h * 0.6 : h * 0.58;
          const vis = {
            index: it.slotIndex,
            container: slotContainer,
            hitRect,
            bgGfx,
            dashText,
            x: worldCenterX,
            y: worldCenterY,
            w: it.w * rowScale,
            h: tileH * rowScale
          };
          this.slotVisuals[it.slotIndex] = vis;
          this.redrawSingleSlot(vis, this.slotValues[it.slotIndex]);
          hitRect.on("pointerdown", () => {
            this.toggleSlot(it.slotIndex);
          });
          hitRect.on("pointerover", () => {
            if (!this.puzzleSolved) slotContainer.setScale(1.08);
          });
          hitRect.on("pointerout", () => {
            slotContainer.setScale(1);
          });
        }
        const next = items[idx + 1];
        cursorX += it.w + (next && (it.kind === "slot" || next.kind === "slot") ? 4 : normalGap);
      });
    }
    redrawSingleSlot(vis, active) {
      const g = vis.bgGfx;
      g.clear();
      const sw = 44;
      const sh = 44;
      if (active) {
        g.fillStyle(PALETTE.ink, 0.35);
        g.fillRoundedRect(-sw / 2 + 2, -sh / 2 + 3, sw, sh, 8);
        g.fillStyle(PALETTE.amberBright, 1);
        g.fillRoundedRect(-sw / 2, -sh / 2, sw, sh, 8);
        g.lineStyle(2.5, PALETTE.ink, 1);
        g.strokeRoundedRect(-sw / 2, -sh / 2, sw, sh, 8);
        vis.dashText.setText("\u2014").setColor(PALETTE.inkStr).setAlpha(1);
      } else {
        g.fillStyle(15260088, 0.9);
        g.fillRoundedRect(-sw / 2, -sh / 2, sw, sh, 8);
        g.lineStyle(2, PALETTE.amber, 0.85);
        g.strokeRoundedRect(-sw / 2, -sh / 2, sw, sh, 8);
        vis.dashText.setText("+").setColor(PALETTE.mutedStr).setAlpha(0.55);
      }
    }
    // ─── LIVE LITERAL COMIC PREVIEW PANEL ─────────────────────────────────────
    buildComicPanel(x, y, w, h, isCompact) {
      this.comicLayer.setPosition(x, y);
      const p = this.currentPuzzle();
      const headerH = isCompact ? 26 : 32;
      const captionH = isCompact ? 34 : 44;
      const pad = isCompact ? 8 : 12;
      this.comicFrameGfx = this.add.graphics();
      this.drawComicFrame(w, h, this.isCurrentConfigCorrect());
      this.comicLayer.add(this.comicFrameGfx);
      const hdrText = this.add.text(pad + 4, headerH / 2 + 2, "LIVE LITERAL COMIC PREVIEW", {
        fontFamily: "SpaceMono, monospace",
        fontSize: isCompact ? "10px" : "12px",
        color: PALETTE.inkStr,
        fontStyle: "bold"
      }).setOrigin(0, 0.5);
      this.comicStatusBg = this.add.graphics();
      this.comicStatusText = this.add.text(w - pad - 8, headerH / 2 + 2, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: isCompact ? "10px" : "11px",
        color: PALETTE.creamStr,
        fontStyle: "bold"
      }).setOrigin(1, 0.5);
      const imgAreaY = headerH + 4;
      const imgAreaH = Math.max(80, h - headerH - captionH - 12);
      const imgAreaW = w - pad * 2;
      const imgCenterX = w / 2;
      const imgCenterY = imgAreaY + imgAreaH / 2;
      const initialKey = this.isCurrentConfigCorrect() ? p.clearComicKey : p.absurdComicKey;
      this.comicImg = this.add.image(imgCenterX, imgCenterY, initialKey).setOrigin(0.5, 0.5);
      this.fitComicImage(imgAreaW, imgAreaH);
      const borderGfx = this.add.graphics();
      const dispW = this.comicImg.displayWidth;
      const dispH = this.comicImg.displayHeight;
      borderGfx.lineStyle(2.5, PALETTE.ink, 1);
      borderGfx.strokeRect(imgCenterX - dispW / 2, imgCenterY - dispH / 2, dispW, dispH);
      const capBg = this.add.graphics();
      capBg.fillStyle(PALETTE.ink, 0.94);
      capBg.fillRoundedRect(pad, h - captionH - 6, w - pad * 2, captionH, 6);
      this.comicCaptionText = this.add.text(w / 2, h - captionH / 2 - 6, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: isCompact ? "13px" : "15px",
        color: PALETTE.creamStr,
        fontStyle: "bold",
        align: "center",
        wordWrap: { width: w - pad * 2 - 16 }
      }).setOrigin(0.5, 0.5);
      this.comicBackfireBanner = this.add.container(imgCenterX, imgCenterY - dispH * 0.28).setVisible(false);
      const bfBg = this.add.graphics();
      bfBg.fillStyle(PALETTE.crimson, 0.96);
      bfBg.fillRoundedRect(-dispW * 0.46, -20, dispW * 0.92, 40, 6);
      bfBg.lineStyle(2.5, PALETTE.cream, 1);
      bfBg.strokeRoundedRect(-dispW * 0.46, -20, dispW * 0.92, 40, 6);
      this.comicBackfireText = this.add.text(0, 0, "COMIC BACKFIRE!", {
        fontFamily: "SpaceMono, monospace",
        fontSize: isCompact ? "11px" : "14px",
        color: PALETTE.creamStr,
        fontStyle: "bold",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.comicBackfireBanner.add([bfBg, this.comicBackfireText]);
      this.comicBackfireBanner.setAngle(-3);
      this.comicLayer.add([
        hdrText,
        this.comicStatusBg,
        this.comicStatusText,
        this.comicImg,
        borderGfx,
        capBg,
        this.comicCaptionText,
        this.comicBackfireBanner
      ]);
      this.refreshLiveComic(false);
    }
    drawComicFrame(w, h, isClear) {
      const g = this.comicFrameGfx;
      g.clear();
      g.fillStyle(PALETTE.ink, 0.22);
      g.fillRoundedRect(4, 5, w, h, 10);
      g.fillStyle(PALETTE.cream, 0.98);
      g.fillRoundedRect(0, 0, w, h, 10);
      g.lineStyle(3, isClear ? PALETTE.emerald : PALETTE.ink, 1);
      g.strokeRoundedRect(0, 0, w, h, 10);
    }
    fitComicImage(maxW, maxH) {
      const natW = this.comicImg.width || 1200;
      const natH = this.comicImg.height || 896;
      const scale = Math.min(maxW / natW, maxH / natH);
      this.comicImg.setScale(scale);
    }
    refreshLiveComic(animateFlip) {
      if (!this.comicImg) return;
      const p = this.currentPuzzle();
      const isClear = this.isCurrentConfigCorrect();
      const targetKey = isClear ? p.clearComicKey : p.absurdComicKey;
      if (this.comicImg.texture.key !== targetKey) {
        const prevScale = this.comicImg.scaleX;
        this.comicImg.setTexture(targetKey);
        this.comicImg.setScale(prevScale);
        if (animateFlip) {
          this.tweens.killTweensOf(this.comicImg);
          this.comicImg.setScale(prevScale * 0.92);
          this.tweens.add({
            targets: this.comicImg,
            scaleX: prevScale,
            scaleY: prevScale,
            duration: 200,
            ease: "Back.easeOut"
          });
        }
      }
      this.drawComicFrame(this.comicBoxRect.w, this.comicBoxRect.h, isClear);
      this.comicCaptionText.setText(isClear ? p.clearCaption : p.absurdCaption);
      const pillLabel = this.puzzleSolved ? "PRINTED!" : isClear ? "CLEAR READ" : "LITERAL / AMBIGUOUS";
      this.comicStatusText.setText(pillLabel);
      const pillW = this.comicStatusText.width + 16;
      const pillH = 20;
      const pillX = this.comicBoxRect.w - 12 - pillW;
      const pillY = this.comicStatusText.y - pillH / 2;
      this.comicStatusBg.clear();
      this.comicStatusBg.fillStyle(
        this.puzzleSolved ? PALETTE.amber : isClear ? PALETTE.emerald : PALETTE.crimson,
        1
      );
      this.comicStatusBg.fillRoundedRect(pillX, pillY, pillW, pillH, 4);
      this.comicStatusText.setColor(this.puzzleSolved ? PALETTE.inkStr : PALETTE.creamStr);
      if (isClear) {
        this.comicBackfireBanner.setVisible(false);
      }
      if (this.liveProofText) {
        this.liveProofText.setText(`"${this.buildAssembledHeadline()}"`);
      }
    }
    buildAssembledHeadline() {
      const p = this.currentPuzzle();
      const slotMap = /* @__PURE__ */ new Map();
      p.slots.forEach((s, idx) => slotMap.set(s.afterWordIndex, idx));
      let out = "";
      for (let i = 0; i < p.words.length; i++) {
        out += p.words[i];
        if (i < p.words.length - 1) {
          const slotIdx = slotMap.get(i);
          if (slotIdx !== void 0 && this.slotValues[slotIdx]) {
            out += "-";
          } else {
            out += " ";
          }
        }
      }
      return out;
    }
    triggerComicBackfireAnimation() {
      const p = this.currentPuzzle();
      this.comicBackfireText.setText(p.backfireHeadline).setScale(1);
      const maxBannerTextW = Math.max(120, this.comicImg.displayWidth * 0.86);
      if (this.comicBackfireText.width > maxBannerTextW) {
        this.comicBackfireText.setScale(maxBannerTextW / this.comicBackfireText.width);
      }
      this.comicBackfireBanner.setVisible(true).setScale(0.4);
      this.tweens.killTweensOf(this.comicBackfireBanner);
      this.tweens.add({
        targets: this.comicBackfireBanner,
        scaleX: 1,
        scaleY: 1,
        duration: 240,
        ease: "Back.easeOut"
      });
      const baseX = this.comicBoxRect.x;
      this.tweens.killTweensOf(this.comicLayer);
      this.comicLayer.x = baseX;
      this.tweens.add({
        targets: this.comicLayer,
        x: baseX + 8,
        duration: 45,
        yoyo: true,
        repeat: 4,
        onComplete: () => {
          this.comicLayer.x = baseX;
        }
      });
      this.statusNoteText?.setText(
        `BACKFIRE! Watch the cartoon\u2014tap the stamped red slot to fix the headline!`
      );
    }
    // ─── EDITOR CONTROL & RULE DESK (RIGHT COLUMN) ────────────────────────────
    rebuildControlPanel(w, h) {
      const isCompact = h < 480 || w < 860;
      const colGap = isCompact ? 12 : 18;
      const ctrlX = this.comicBoxRect.x + this.comicBoxRect.w + colGap;
      const ctrlW = this.pressBoxRect.w - this.comicBoxRect.w - colGap;
      this.controlLayer.removeAll(true);
      this.buildControlPanel(ctrlX, this.comicBoxRect.y, ctrlW, this.comicBoxRect.h, isCompact);
    }
    buildControlPanel(x, y, w, h, isCompact) {
      this.controlLayer.setPosition(x, y);
      const pad = isCompact ? 10 : 14;
      const bg = this.add.graphics();
      bg.fillStyle(PALETTE.ink, 0.22);
      bg.fillRoundedRect(4, 5, w, h, 10);
      bg.fillStyle(PALETTE.paperDark, 0.97);
      bg.fillRoundedRect(0, 0, w, h, 10);
      bg.lineStyle(3, PALETTE.ink, 1);
      bg.strokeRoundedRect(0, 0, w, h, 10);
      this.controlLayer.add(bg);
      const p = this.currentPuzzle();
      const editionPuzzles = PUZZLES.filter((q) => q.edition === p.edition);
      const pipY = pad + (isCompact ? 12 : 16);
      const deskLabel = this.add.text(pad, pipY, "COPY DESK", {
        fontFamily: "SpaceMono, monospace",
        fontSize: isCompact ? "11px" : "13px",
        color: PALETTE.inkStr,
        fontStyle: "bold"
      }).setOrigin(0, 0.5);
      this.controlLayer.add(deskLabel);
      const pipW = isCompact ? 34 : 40;
      const pipH = isCompact ? 20 : 24;
      editionPuzzles.forEach((ep, i) => {
        const globalIdx = PUZZLES.indexOf(ep);
        const px = w - pad - (editionPuzzles.length - i) * (pipW + 6) + 6;
        const done = globalIdx < this.puzzleIndex || globalIdx === this.puzzleIndex && this.puzzleSolved;
        const active = globalIdx === this.puzzleIndex;
        const pg = this.add.graphics();
        pg.fillStyle(done ? PALETTE.emerald : active ? PALETTE.amber : 14273192, 1);
        pg.fillRoundedRect(px, pipY - pipH / 2, pipW, pipH, 4);
        pg.lineStyle(1.5, PALETTE.ink, 1);
        pg.strokeRoundedRect(px, pipY - pipH / 2, pipW, pipH, 4);
        const pt = this.add.text(px + pipW / 2, pipY, `H${i + 1}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: isCompact ? "10px" : "11px",
          color: done ? PALETTE.creamStr : PALETTE.inkStr,
          fontStyle: "bold"
        }).setOrigin(0.5, 0.5);
        this.controlLayer.add([pg, pt]);
      });
      const noteY = pipY + (isCompact ? 18 : 24);
      const btnSectionH = isCompact ? 98 : 122;
      const noteH = Math.max(64, h - noteY - btnSectionH - pad);
      const noteBg = this.add.graphics();
      noteBg.fillStyle(PALETTE.cream, 0.96);
      noteBg.fillRoundedRect(pad, noteY, w - pad * 2, noteH, 8);
      noteBg.lineStyle(2, PALETTE.ink, 0.8);
      noteBg.strokeRoundedRect(pad, noteY, w - pad * 2, noteH, 8);
      this.controlLayer.add(noteBg);
      const innerW = w - pad * 2 - 20;
      const innerX = pad + 10;
      if (!isCompact && noteH >= 150) {
        const proofKicker = this.add.text(innerX, noteY + 14, "LIVE PRINT PROOF", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: PALETTE.crimsonStr,
          fontStyle: "bold"
        }).setOrigin(0, 0);
        this.liveProofText = this.add.text(innerX, noteY + 34, `"${this.buildAssembledHeadline()}"`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "20px",
          color: PALETTE.inkStr,
          fontStyle: "bold",
          wordWrap: { width: innerW },
          lineSpacing: 2
        }).setOrigin(0, 0);
        const divY = noteY + Math.min(106, noteH * 0.42);
        noteBg.lineStyle(1.5, PALETTE.amber, 0.85);
        noteBg.lineBetween(innerX, divY, w - pad - 10, divY);
        const noteCopy = this.puzzleSolved ? `PRINTED! ${p.ruleSummary}` : 'Snap hyphens between pre-noun modifiers ("man-eating shark"); detach after nouns or "-ly" adverbs.';
        this.statusNoteText = this.add.text(innerX, divY + 12, noteCopy, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "15px",
          color: this.puzzleSolved ? PALETTE.emeraldStr : PALETTE.inkStr,
          fontStyle: "bold",
          wordWrap: { width: innerW },
          lineSpacing: 3
        }).setOrigin(0, 0);
        const tipsY = noteY + noteH - 58;
        if (tipsY > divY + 62) {
          const tipsBg = this.add.graphics();
          tipsBg.fillStyle(PALETTE.paperDark, 0.85);
          tipsBg.fillRoundedRect(innerX, tipsY, innerW, 48, 6);
          const tipsTxt = this.add.text(
            innerX + 8,
            tipsY + 24,
            '\u2022 Before noun: HYPHEN  \u2022 After noun: OPEN\n\u2022 -ly adverb ("highly trained"): NEVER HYPHEN',
            {
              fontFamily: "SpaceMono, monospace",
              fontSize: "10.5px",
              color: PALETTE.mutedStr,
              fontStyle: "bold",
              lineSpacing: 4
            }
          ).setOrigin(0, 0.5);
          this.controlLayer.add([tipsBg, tipsTxt]);
        }
        this.controlLayer.add([proofKicker, this.liveProofText, this.statusNoteText]);
      } else {
        const noteCopy = this.puzzleSolved ? `PRINTED! ${p.ruleSummary}` : `"${this.buildAssembledHeadline()}"`;
        this.liveProofText = this.add.text(innerX, noteY + 10, `"${this.buildAssembledHeadline()}"`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "14px",
          color: PALETTE.inkStr,
          fontStyle: "bold",
          wordWrap: { width: innerW }
        }).setOrigin(0, 0).setVisible(!this.puzzleSolved);
        this.statusNoteText = this.add.text(innerX, this.puzzleSolved ? noteY + noteH / 2 : noteY + noteH - 12, noteCopy, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "12px",
          color: this.puzzleSolved ? PALETTE.emeraldStr : PALETTE.mutedStr,
          fontStyle: "bold",
          wordWrap: { width: innerW }
        }).setOrigin(0, this.puzzleSolved ? 0.5 : 1);
        if (!this.puzzleSolved) {
          this.statusNoteText.setText("Tap brass slots to snap/detach, then print!");
        }
        this.controlLayer.add([this.liveProofText, this.statusNoteText]);
      }
      const primaryH = isCompact ? 44 : 54;
      const primaryW = w - pad * 2;
      const primaryY = h - pad - (isCompact ? 44 : 52) - (isCompact ? 8 : 10) - primaryH / 2;
      this.primaryBtnDims = { w: primaryW, h: primaryH };
      const primaryContainer = this.add.container(w / 2, primaryY);
      this.primaryBtnBg = this.add.graphics();
      this.redrawPrimaryButton(this.puzzleSolved);
      const primaryLabel = this.puzzleSolved ? this.isEndOfEdition(this.puzzleIndex) ? "GOLDEN EDITION \u2192" : "NEXT HEADLINE \u2192" : "PRINT HEADLINE";
      this.primaryBtnText = this.add.text(0, 0, primaryLabel, {
        fontFamily: "SpaceMono, monospace",
        fontSize: isCompact ? "14px" : "16px",
        color: this.puzzleSolved ? PALETTE.creamStr : PALETTE.inkStr,
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const primaryHit = this.add.rectangle(0, 0, primaryW, primaryH, 0, 0).setInteractive({ useHandCursor: true });
      primaryHit.on("pointerdown", () => {
        primaryContainer.setScale(0.96);
        this.time.delayedCall(100, () => primaryContainer.setScale(1));
        if (this.puzzleSolved) this.nextPuzzle();
        else this.submitHeadline();
      });
      primaryContainer.add([this.primaryBtnBg, this.primaryBtnText, primaryHit]);
      this.controlLayer.add(primaryContainer);
      const secH = isCompact ? 42 : 46;
      const secY = h - pad - secH / 2;
      const secGap = 8;
      const hintW = Math.floor((primaryW - secGap) * 0.6);
      const resetW = primaryW - secGap - hintW;
      const hintBtn = this.makePillButton(
        pad + hintW / 2,
        secY,
        hintW,
        secH,
        "RED STAMP HINT",
        PALETTE.crimson,
        PALETTE.ink,
        PALETTE.creamStr,
        isCompact ? "12px" : "13px",
        () => this.requestHint()
      );
      const resetBtn = this.makePillButton(
        pad + hintW + secGap + resetW / 2,
        secY,
        resetW,
        secH,
        "RESET",
        PALETTE.cream,
        PALETTE.ink,
        PALETTE.inkStr,
        isCompact ? "12px" : "13px",
        () => this.resetCurrentSlots()
      );
      this.controlLayer.add([hintBtn.container, resetBtn.container]);
    }
    redrawPrimaryButton(solved) {
      const g = this.primaryBtnBg;
      if (!g) return;
      const { w, h } = this.primaryBtnDims;
      g.clear();
      g.fillStyle(PALETTE.ink, 0.35);
      g.fillRoundedRect(-w / 2 + 2, -h / 2 + 4, w, h, 8);
      g.fillStyle(solved ? PALETTE.emerald : PALETTE.amberBright, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      g.lineStyle(3, PALETTE.ink, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    }
    // ─── RED INK STAMP HINT ───────────────────────────────────────────────────
    showRedInkStamp(slotIdx) {
      const vis = this.slotVisuals[slotIdx];
      const p = this.currentPuzzle();
      if (!vis || !p.slots[slotIdx]) return;
      this.audio.playStamp();
      const wx = this.pressLayer.x + vis.x;
      const wy = this.pressLayer.y + vis.y;
      this.stampMarkContainer.removeAll(true);
      this.stampMarkContainer.setPosition(wx, wy).setVisible(true).setAlpha(0);
      const ring = this.add.graphics();
      ring.lineStyle(4, PALETTE.crimson, 0.92);
      ring.strokeCircle(0, 0, Math.max(vis.w, vis.h) * 0.62);
      ring.lineStyle(2, PALETTE.crimson, 0.55);
      ring.strokeCircle(0, 0, Math.max(vis.w, vis.h) * 0.72);
      const labelStr = p.slots[slotIdx].hintLabel;
      const tagBg = this.add.graphics();
      const tw = Math.max(100, labelStr.length * 8 + 18);
      const badgeY = vis.h * 0.5 + 14;
      tagBg.fillStyle(PALETTE.crimson, 0.96);
      tagBg.fillRoundedRect(-tw / 2, badgeY - 11, tw, 22, 4);
      tagBg.lineStyle(1.5, PALETTE.cream, 1);
      tagBg.strokeRoundedRect(-tw / 2, badgeY - 11, tw, 22, 4);
      const tagTxt = this.add.text(0, badgeY, labelStr, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: PALETTE.creamStr,
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.stampMarkContainer.add([ring, tagBg, tagTxt]);
      this.stampSprite.setVisible(true).setScale(0.36).setPosition(wx + 24, wy - 56).setAlpha(1);
      this.tweens.killTweensOf(this.stampSprite);
      this.tweens.add({
        targets: this.stampSprite,
        x: wx + 6,
        y: wy + 6,
        duration: 130,
        ease: "Quad.easeIn",
        onComplete: () => {
          this.stampMarkContainer.setAlpha(1);
          this.spawnSparkBurst(wx, wy, PALETTE.crimson, 10);
          this.tweens.add({
            targets: this.stampSprite,
            y: wy - 44,
            alpha: 0,
            duration: 320,
            delay: 140,
            ease: "Quad.easeOut",
            onComplete: () => this.stampSprite.setVisible(false)
          });
        }
      });
    }
    hideStampHint() {
      this.stampMarkContainer?.setVisible(false);
      this.stampSprite?.setVisible(false);
    }
    // ─── GOLDEN EDITION & PARTICLE JUICE ──────────────────────────────────────
    playGoldenHeadlineEffect(isCleanGolden) {
      if (this.goldenBannerGfx) {
        const { w, h } = this.pressBoxRect;
        this.goldenBannerGfx.clear();
        this.goldenBannerGfx.lineStyle(5, isCleanGolden ? PALETTE.amberBright : PALETTE.emerald, 0.95);
        this.goldenBannerGfx.strokeRoundedRect(2, 2, w - 4, h - 4, 10);
        this.goldenBannerGfx.fillStyle(PALETTE.amberBright, isCleanGolden ? 0.16 : 0.08);
        this.goldenBannerGfx.fillRoundedRect(4, 4, w - 8, h - 8, 8);
      }
      const cx = this.pressBoxRect.x + this.pressBoxRect.w / 2;
      const cy = this.pressBoxRect.y + this.pressBoxRect.h / 2;
      this.spawnSparkBurst(cx - 120, cy, PALETTE.amberBright, 12);
      this.spawnSparkBurst(cx + 120, cy, PALETTE.amberBright, 12);
      this.spawnSparkBurst(cx, cy, 16777215, 10);
    }
    spawnSparkBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + import_phaser.default.Math.FloatBetween(-0.3, 0.3);
        const speed = import_phaser.default.Math.FloatBetween(35, 110);
        const dot = this.add.image(x, y, "spark_dot").setTint(color).setScale(import_phaser.default.Math.FloatBetween(0.35, 0.85));
        this.fxLayer.add(dot);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(angle) * speed,
          y: y + Math.sin(angle) * speed - 12,
          alpha: 0,
          scale: 0.1,
          duration: import_phaser.default.Math.Between(340, 560),
          ease: "Cubic.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    spawnGoldenConfetti() {
      const w = this.scale.width;
      const h = this.scale.height;
      const colors = [PALETTE.amberBright, PALETTE.amber, PALETTE.cream, PALETTE.crimson];
      for (let i = 0; i < 36; i++) {
        const startX = import_phaser.default.Math.Between(w * 0.15, w * 0.85);
        const startY = import_phaser.default.Math.Between(-20, h * 0.25);
        const rect = this.add.rectangle(startX, startY, import_phaser.default.Math.Between(8, 14), import_phaser.default.Math.Between(5, 9), colors[i % colors.length]).setAngle(import_phaser.default.Math.Between(0, 360));
        this.fxLayer.add(rect);
        this.tweens.add({
          targets: rect,
          x: startX + import_phaser.default.Math.Between(-90, 90),
          y: h + 30,
          angle: rect.angle + import_phaser.default.Math.Between(180, 540),
          alpha: 0.2,
          duration: import_phaser.default.Math.Between(1100, 1900),
          delay: import_phaser.default.Math.Between(0, 400),
          ease: "Sine.easeIn",
          onComplete: () => rect.destroy()
        });
      }
    }
    // ─── TITLE, GOLDEN EDITION & RULES OVERLAYS ───────────────────────────────
    buildTitleOverlay(w, h, isCompact) {
      const dim = this.add.rectangle(w / 2, h / 2, w, h, PALETTE.ink, 0.42);
      const cardW = Math.min(w - 32, isCompact ? 560 : 660);
      const cardH = Math.min(h - 24, isCompact ? 330 : 440);
      const cx = w / 2;
      const cy = h / 2;
      const cardBg = this.add.graphics();
      cardBg.fillStyle(PALETTE.ink, 0.42);
      cardBg.fillRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 8, cardW, cardH, 12);
      cardBg.fillStyle(PALETTE.cream, 0.99);
      cardBg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 12);
      cardBg.lineStyle(4, PALETTE.ink, 1);
      cardBg.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 12);
      cardBg.lineStyle(2, PALETTE.amber, 1);
      cardBg.strokeRoundedRect(cx - cardW / 2 + 8, cy - cardH / 2 + 8, cardW - 16, cardH - 16, 8);
      const kicker = this.add.text(cx, cy - cardH / 2 + (isCompact ? 26 : 34), "THE DAILY CLARITY \xB7 TYPESETTING DESK", {
        fontFamily: "SpaceMono, monospace",
        fontSize: isCompact ? "11px" : "13px",
        color: PALETTE.crimsonStr,
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const title = this.add.text(cx, cy - cardH / 2 + (isCompact ? 58 : 74), "HEADLINE HYPHEN STUDIO", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: isCompact ? "28px" : "40px",
        color: PALETTE.inkStr,
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      cardBg.lineStyle(2, PALETTE.ink, 0.85);
      cardBg.lineBetween(cx - cardW * 0.4, cy - cardH / 2 + (isCompact ? 80 : 104), cx + cardW * 0.4, cy - cardH / 2 + (isCompact ? 80 : 104));
      const thumbY = cy - (isCompact ? 10 : 8);
      const thumbH = isCompact ? 96 : 138;
      const thumbW = Math.round(thumbH * (4 / 3));
      const thumbGap = isCompact ? 26 : 36;
      const leftThumb = this.add.image(cx - thumbW / 2 - thumbGap / 2, thumbY, "comic_shark_absurd");
      leftThumb.setDisplaySize(thumbW, thumbH);
      const rightThumb = this.add.image(cx + thumbW / 2 + thumbGap / 2, thumbY, "comic_shark_clear");
      rightThumb.setDisplaySize(thumbW, thumbH);
      cardBg.lineStyle(2, PALETTE.crimson, 1);
      cardBg.strokeRect(leftThumb.x - thumbW / 2, leftThumb.y - thumbH / 2, thumbW, thumbH);
      cardBg.lineStyle(2, PALETTE.emerald, 1);
      cardBg.strokeRect(rightThumb.x - thumbW / 2, rightThumb.y - thumbH / 2, thumbW, thumbH);
      const leftLbl = this.add.text(leftThumb.x, thumbY + thumbH / 2 + 12, '"man eating shark"', {
        fontFamily: "SpaceMono, monospace",
        fontSize: isCompact ? "11px" : "12px",
        color: PALETTE.crimsonStr,
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const rightLbl = this.add.text(rightThumb.x, thumbY + thumbH / 2 + 12, '"man-eating shark"', {
        fontFamily: "SpaceMono, monospace",
        fontSize: isCompact ? "11px" : "12px",
        color: PALETTE.emeraldStr,
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const vsText = this.add.text(cx, thumbY, "VS", {
        fontFamily: "SpaceMono, monospace",
        fontSize: isCompact ? "13px" : "15px",
        color: PALETTE.inkStr,
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const premise = this.add.text(
        cx,
        thumbY + thumbH / 2 + (isCompact ? 34 : 42),
        "Snap hyphens before nouns \xB7 Detach after nouns & -ly adverbs",
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: isCompact ? "14px" : "16px",
          color: PALETTE.inkStr,
          fontStyle: "bold",
          align: "center"
        }
      ).setOrigin(0.5, 0.5);
      const startBtn = this.makePillButton(
        cx,
        cy + cardH / 2 - (isCompact ? 36 : 46),
        isCompact ? 220 : 260,
        isCompact ? 46 : 54,
        "START SHIFT",
        PALETTE.amberBright,
        PALETTE.ink,
        PALETTE.inkStr,
        isCompact ? "16px" : "18px",
        () => this.startShift()
      );
      const seal = this.add.image(cx + cardW / 2 - 22, cy - cardH / 2 + 24, "gold_seal").setScale(isCompact ? 0.24 : 0.3).setAngle(12);
      this.overlayLayer.add([
        dim,
        cardBg,
        kicker,
        title,
        leftThumb,
        rightThumb,
        leftLbl,
        rightLbl,
        vsText,
        premise,
        startBtn.container,
        seal
      ]);
    }
    buildGoldenOverlay(w, h, isCompact) {
      const dim = this.add.rectangle(w / 2, h / 2, w, h, PALETTE.ink, 0.55);
      const cardW = Math.min(w - 32, isCompact ? 500 : 580);
      const cardH = Math.min(h - 24, isCompact ? 300 : 380);
      const cx = w / 2;
      const cy = h / 2;
      const p = this.currentPuzzle();
      const isFinal = this.puzzleIndex >= PUZZLES.length - 1;
      const cardBg = this.add.graphics();
      cardBg.fillStyle(PALETTE.ink, 0.45);
      cardBg.fillRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 8, cardW, cardH, 12);
      cardBg.fillStyle(16775391, 0.99);
      cardBg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 12);
      cardBg.lineStyle(5, PALETTE.amberBright, 1);
      cardBg.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 12);
      cardBg.lineStyle(2.5, PALETTE.ink, 1);
      cardBg.strokeRoundedRect(cx - cardW / 2 + 8, cy - cardH / 2 + 8, cardW - 16, cardH - 16, 8);
      const seal = this.add.image(cx, cy - cardH / 2 + (isCompact ? 54 : 70), "gold_seal").setScale(isCompact ? 0.34 : 0.44);
      this.tweens.add({
        targets: seal,
        angle: { from: -6, to: 6 },
        duration: 1400,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
      const headline = this.add.text(
        cx,
        cy - (isCompact ? 18 : 16),
        isFinal ? "ALL EDITIONS GOLDEN!" : "GOLDEN EDITION PRINTED!",
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: isCompact ? "26px" : "34px",
          color: PALETTE.inkStr,
          fontStyle: "bold"
        }
      ).setOrigin(0.5, 0.5);
      const sub = this.add.text(
        cx,
        cy + (isCompact ? 14 : 22),
        `${EDITION_TITLES[p.edition]} \u2014 Front page shines in gold ink!`,
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: isCompact ? "14px" : "17px",
          color: PALETTE.mutedStr,
          fontStyle: "bold",
          align: "center",
          wordWrap: { width: cardW - 48 }
        }
      ).setOrigin(0.5, 0.5);
      const stats = this.add.text(
        cx,
        cy + (isCompact ? 46 : 62),
        `SCORE: ${this.score}   \xB7   BEST: ${Math.max(this.save.highScore, this.score)}   \xB7   STREAK: \xD7${this.streak}`,
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: isCompact ? "13px" : "15px",
          color: PALETTE.emeraldStr,
          fontStyle: "bold"
        }
      ).setOrigin(0.5, 0.5);
      const nextBtn = this.makePillButton(
        cx,
        cy + cardH / 2 - (isCompact ? 38 : 48),
        isCompact ? 220 : 250,
        isCompact ? 46 : 52,
        isFinal ? "PLAY AGAIN" : "NEXT EDITION \u2192",
        PALETTE.amberBright,
        PALETTE.ink,
        PALETTE.inkStr,
        isCompact ? "15px" : "17px",
        () => this.advanceAfterGolden()
      );
      this.overlayLayer.add([dim, cardBg, seal, headline, sub, stats, nextBtn.container]);
    }
    buildRulesModal(w, h, isCompact) {
      const dim = this.add.rectangle(w / 2, h / 2, w, h, PALETTE.ink, 0.55).setInteractive();
      dim.on("pointerdown", () => this.toggleRules(false));
      const cardW = Math.min(w - 32, 540);
      const cardH = Math.min(h - 32, isCompact ? 290 : 340);
      const cx = w / 2;
      const cy = h / 2;
      const bg = this.add.graphics();
      bg.fillStyle(PALETTE.cream, 0.99);
      bg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 10);
      bg.lineStyle(3.5, PALETTE.ink, 1);
      bg.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 10);
      const hdr = this.add.text(cx, cy - cardH / 2 + 28, "COPY-DESK HYPHEN RULES (G9\u2013G12)", {
        fontFamily: "SpaceMono, monospace",
        fontSize: isCompact ? "13px" : "15px",
        color: PALETTE.crimsonStr,
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const body = this.add.text(
        cx - cardW / 2 + 24,
        cy - cardH / 2 + 56,
        '1. BEFORE A NOUN \u2192 HYPHENATE\n   "a man-eating shark" \xB7 "a twenty-story tower"\n\n2. AFTER A NOUN \u2192 NO HYPHEN\n   "the author is well known" \xB7 "the train was fast moving"\n\n3. -LY ADVERBS \u2192 NEVER HYPHENATE\n   "a highly trained chef" \xB7 "a brightly lit hall"',
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: isCompact ? "14px" : "16px",
          color: PALETTE.inkStr,
          fontStyle: "bold",
          lineSpacing: 4,
          wordWrap: { width: cardW - 48 }
        }
      ).setOrigin(0, 0);
      const closeBtn = this.makePillButton(
        cx,
        cy + cardH / 2 - 34,
        140,
        44,
        "GOT IT",
        PALETTE.amberBright,
        PALETTE.ink,
        PALETTE.inkStr,
        "14px",
        () => this.toggleRules(false)
      );
      this.rulesLayer.add([dim, bg, hdr, body, closeBtn.container]);
    }
    // ─── HELPER: TACTILE NEWSPAPER BUTTON ─────────────────────────────────────
    makePillButton(x, y, w, h, text, fillColor, strokeColor, textColor, fontSize, onClick) {
      const container = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(PALETTE.ink, 0.3);
      g.fillRoundedRect(-w / 2 + 2, -h / 2 + 3, w, h, 7);
      g.fillStyle(fillColor, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 7);
      g.lineStyle(2.5, strokeColor, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 7);
      const label = this.add.text(0, 0, text, {
        fontFamily: "SpaceMono, monospace",
        fontSize,
        color: textColor,
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const hit = this.add.rectangle(0, 0, Math.max(w, 44), Math.max(h, 44), 0, 0).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", () => {
        container.setScale(0.95);
        this.time.delayedCall(90, () => container.setScale(1));
        onClick();
      });
      container.add([g, label, hit]);
      return { container, label };
    }
    // ─── DETERMINISTIC SIMULATION & WINDOW.GAME HANDLE ────────────────────────
    update(_time, delta) {
      this.elapsedSim += delta / 1e3;
    }
    getSnapshot() {
      const p = this.currentPuzzle();
      return {
        screen: this.screen,
        score: this.score,
        highScore: Math.max(this.save.highScore, this.score),
        lives: this.lives,
        streak: this.streak,
        edition: p.edition,
        puzzleIndex: this.puzzleIndex,
        totalPuzzles: PUZZLES.length,
        slots: [...this.slotValues],
        lastResult: this.lastResult,
        player: {
          x: Math.round(this.scale.width / 2),
          y: Math.round(this.scale.height / 2)
        }
      };
    }
    syncWindowHandle() {
      const sceneRef = this;
      window.game = {
        get state() {
          return sceneRef.getSnapshot();
        },
        sim(seconds) {
          const ms = Math.max(0, seconds * 1e3);
          sceneRef.elapsedSim += seconds;
          sceneRef.time.update(sceneRef.time.now + ms, ms);
          sceneRef.tweens.update();
        },
        pause() {
          sceneRef.scene.pause();
        },
        resume() {
          sceneRef.scene.resume();
        },
        toggleSlot(slotIdx) {
          sceneRef.toggleSlot(slotIdx);
        },
        submitHeadline() {
          sceneRef.submitHeadline();
        },
        requestHint() {
          sceneRef.requestHint();
        },
        startShift() {
          sceneRef.startShift();
        },
        nextPuzzle() {
          sceneRef.nextPuzzle();
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    try {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      }
    } catch {
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#231811",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [StudioScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXhsOGJuSS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvU3R1ZGlvU2NlbmUudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvcHV6emxlcy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTdHVkaW9TY2VuZSB9IGZyb20gJy4vc2NlbmVzL1N0dWRpb1NjZW5lJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIEBmb250LWZhY2UgZm9udHMgc28gY2FudmFzIHRleHQgcmVuZGVycyB3aXRoIFNwZWN0cmFsICYgU3BhY2VNb25vXG4gIHRyeSB7XG4gICAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgICBdKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGZhbGxiYWNrIHNhZmVseVxuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMjMxODExJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW1N0dWRpb1NjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gR3VhcmQgYWdhaW5zdCBXZWJHTCBjb250ZXh0IGxvc3NcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgUFVaWkxFUywgRURJVElPTl9USVRMRVMgfSBmcm9tICcuLi9wdXp6bGVzJztcbmltcG9ydCB7IFN0dWRpb0F1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBHYW1lU3RhdGVTbmFwc2hvdCwgSGVhZGxpbmVQdXp6bGUsIFNhdmVQcm9ncmVzcyB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlUHJvZ3Jlc3MgPSB7XG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdFN0cmVhazogMCxcbiAgZWRpdGlvbnNDbGVhcmVkOiAwLFxufTtcblxuY29uc3QgUEFMRVRURSA9IHtcbiAgaW5rOiAweDFiMTcxNCxcbiAgaW5rU3RyOiAnIzFCMTcxNCcsXG4gIGNyZWFtOiAweGZiZjVlNixcbiAgY3JlYW1TdHI6ICcjRkJGNUU2JyxcbiAgcGFwZXJEYXJrOiAweGYwZTJjMyxcbiAgcGFwZXJEYXJrU3RyOiAnI0YwRTJDMycsXG4gIGFtYmVyOiAweGUwOTExZSxcbiAgYW1iZXJTdHI6ICcjRTA5MTFFJyxcbiAgYW1iZXJCcmlnaHQ6IDB4ZjZjNDQ1LFxuICBhbWJlckJyaWdodFN0cjogJyNGNkM0NDUnLFxuICBjcmltc29uOiAweGM5MzIyOCxcbiAgY3JpbXNvblN0cjogJyNDOTMyMjgnLFxuICBlbWVyYWxkOiAweDIzN2E0YixcbiAgZW1lcmFsZFN0cjogJyMyMzdBNEInLFxuICBtdXRlZDogMHg2YjVjNGQsXG4gIG11dGVkU3RyOiAnIzZCNUM0RCcsXG59O1xuXG5pbnRlcmZhY2UgU2xvdFZpc3VhbCB7XG4gIGluZGV4OiBudW1iZXI7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgaGl0UmVjdDogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgYmdHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgZGFzaFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBTdHVkaW9TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8hOiBTdHVkaW9BdWRpbztcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlUHJvZ3Jlc3MgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ29sZGVuJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIHB1enpsZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzbG90VmFsdWVzOiBib29sZWFuW10gPSBbXTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgcHV6emxlU29sdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgaGFkTWlzdGFrZU9uUHV6emxlID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFJlc3VsdDogJ2lkbGUnIHwgJ2JhY2tmaXJlJyB8ICdjbGVhcicgfCAnZ29sZGVuJyA9ICdpZGxlJztcbiAgcHJpdmF0ZSBydWxlc09wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBlbGFwc2VkU2ltID0gMDtcblxuICAvLyBSb290IHZpc3VhbCBsYXllcnNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnVmlnbmV0dGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaHVkTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHByZXNzTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNvbWljTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNvbnRyb2xMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3RhbXBMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZnhMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb3ZlcmxheUxheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBydWxlc0xheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBEeW5hbWljIHJlZmVyZW5jZXMgaW5zaWRlIGxheWVyc1xuICBwcml2YXRlIHNsb3RWaXN1YWxzOiBTbG90VmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBjb21pY0ltZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjb21pY0ZyYW1lR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNvbWljU3RhdHVzQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY29taWNTdGF0dXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29taWNDYXB0aW9uVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvbWljQmFja2ZpcmVCYW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNvbWljQmFja2ZpcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29taWNCb3hSZWN0ID0geyB4OiAwLCB5OiAwLCB3OiA0MDAsIGg6IDMwMCB9O1xuXG4gIC8vIEhVRCB0ZXh0c1xuICBwcml2YXRlIGh1ZEVkaXRpb25UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU3RyZWFrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQ29udHJvbCBwYW5lbCBkeW5hbWljIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBsaXZlUHJvb2ZUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhdHVzTm90ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwcmltYXJ5QnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByaW1hcnlCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwcmltYXJ5QnRuRGltcyA9IHsgdzogMjIwLCBoOiA1MiB9O1xuICBwcml2YXRlIGdvbGRlbkJhbm5lckdmeD86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwcmVzc0JveFJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDgwMCwgaDogMTIwIH07XG5cbiAgLy8gU3RhbXAgaGludCBwcm9wXG4gIHByaXZhdGUgc3RhbXBTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhbXBNYXJrQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBSZXNpemUgaGFuZGxlciByZWZcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnU3R1ZGlvU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZXNrX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZXNrX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ29sZF9zZWFsJywgJ2Fzc2V0cy9zcHJpdGVzL2dvbGRfc2VhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2lua19zdGFtcCcsICdhc3NldHMvc3ByaXRlcy9pbmtfc3RhbXAucG5nJyk7XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgUFVaWkxFUykge1xuICAgICAgY29uc3QgY2xlYXJQYXRoID0gYGFzc2V0cy9jb21pY3MvJHtwLmlkfV9jbGVhci5qcGdgO1xuICAgICAgY29uc3QgYWJzdXJkUGF0aCA9IGBhc3NldHMvY29taWNzLyR7cC5pZH1fYWJzdXJkLmpwZ2A7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UocC5jbGVhckNvbWljS2V5LCBjbGVhclBhdGgpO1xuICAgICAgdGhpcy5sb2FkLmltYWdlKHAuYWJzdXJkQ29taWNLZXksIGFic3VyZFBhdGgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgc2luZ2xldG9uIHNjZW5lIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5wdXp6bGVJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMucHV6emxlU29sdmVkID0gZmFsc2U7XG4gICAgdGhpcy5oYWRNaXN0YWtlT25QdXp6bGUgPSBmYWxzZTtcbiAgICB0aGlzLmxhc3RSZXN1bHQgPSAnaWRsZSc7XG4gICAgdGhpcy5ydWxlc09wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnNsb3RWaXN1YWxzID0gW107XG5cbiAgICB0aGlzLmF1ZGlvID0gbmV3IFN0dWRpb0F1ZGlvKCk7XG4gICAgdGhpcy5oeWRyYXRlU2F2ZSgpO1xuXG4gICAgLy8gQ3JlYXRlIHBhcnRpY2xlIHRleHR1cmUgb25jZSBnbG9iYWxseVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3NwYXJrX2RvdCcpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSg2LCA2LCA2KTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdzcGFya19kb3QnLCAxMiwgMTIpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgLy8gQmFja2dyb3VuZCBsYXllclxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkZXNrX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmJnVmlnbmV0dGUgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuXG4gICAgLy8gTWFpbiBnYW1lcGxheSBjb250YWluZXJzXG4gICAgdGhpcy5odWRMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5wcmVzc0xheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLmNvbWljTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMuY29udHJvbExheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLnN0YW1wTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjUpO1xuICAgIHRoaXMuZnhMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy5vdmVybGF5TGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNDApO1xuICAgIHRoaXMucnVsZXNMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1MCkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBQcmVwYXJlIHN0YW1wIHNwcml0ZSAoaGlkZGVuIHVudGlsIEhpbnQgb3IgQmFja2ZpcmUpXG4gICAgdGhpcy5zdGFtcE1hcmtDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zdGFtcFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdpbmtfc3RhbXAnKS5zZXRPcmlnaW4oMC41LCAwLjg1KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN0YW1wTGF5ZXIuYWRkKFt0aGlzLnN0YW1wTWFya0NvbnRhaW5lciwgdGhpcy5zdGFtcFNwcml0ZV0pO1xuXG4gICAgLy8gSW5pdGlhbGl6ZSBwdXp6bGUgMCBzbG90IHN0YXRlIHNvIGxpdmUgcHJldmlldyB3b3JrcyBpbW1lZGlhdGVseVxuICAgIHRoaXMubG9hZFB1enpsZVN0YXRlKDApO1xuXG4gICAgLy8gRmlyc3QtZ2VzdHVyZSBhdWRpbyB1bmxvY2tcbiAgICB0aGlzLmlucHV0Lm9uY2UoJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBjb250cm9sc1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIGlmICh0aGlzLnJ1bGVzT3Blbikge1xuICAgICAgICBpZiAoZXYuY29kZSA9PT0gJ0VzY2FwZScgfHwgZXYuY29kZSA9PT0gJ0VudGVyJyB8fCBldi5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgICAgdGhpcy50b2dnbGVSdWxlcyhmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnRW50ZXInIHx8IGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0U2hpZnQoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnb2xkZW4nIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnRW50ZXInIHx8IGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgICB0aGlzLmFkdmFuY2VBZnRlckdvbGRlbigpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnRGlnaXQxJykgdGhpcy50b2dnbGVTbG90KDApO1xuICAgICAgICBlbHNlIGlmIChldi5jb2RlID09PSAnRGlnaXQyJykgdGhpcy50b2dnbGVTbG90KDEpO1xuICAgICAgICBlbHNlIGlmIChldi5jb2RlID09PSAnS2V5SCcpIHRoaXMucmVxdWVzdEhpbnQoKTtcbiAgICAgICAgZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0tleVInKSB0aGlzLnJlc2V0Q3VycmVudFNsb3RzKCk7XG4gICAgICAgIGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlNJykgdGhpcy5oYW5kbGVUb2dnbGVNdXRlKCk7XG4gICAgICAgIGVsc2UgaWYgKGV2LmNvZGUgPT09ICdFbnRlcicgfHwgZXYuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICAgIGlmICh0aGlzLnB1enpsZVNvbHZlZCkgdGhpcy5uZXh0UHV6emxlKCk7XG4gICAgICAgICAgZWxzZSB0aGlzLnN1Ym1pdEhlYWRsaW5lKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIExheW91dCBub3cgKyBzdWJzY3JpYmUgdG8gcmVzaXplXG4gICAgdGhpcy5yZWJ1aWxkQWxsVUkodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lIHx8ICF0aGlzLnN5cy5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgICB0aGlzLnJlYnVpbGRBbGxVSShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICAgIHRoaXMub25SZXNpemVCb3VuZCA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVQcm9ncmVzcz4oJ2hlYWRsaW5lX2h5cGhlbl9zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgICAgIGlmIChsb2FkZWQgJiYgdHlwZW9mIGxvYWRlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5zYXZlID0ge1xuICAgICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5oaWdoU2NvcmUpID8gbG9hZGVkLmhpZ2hTY29yZSA6IDAsXG4gICAgICAgICAgYmVzdFN0cmVhazogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5iZXN0U3RyZWFrKSA/IGxvYWRlZC5iZXN0U3RyZWFrIDogMCxcbiAgICAgICAgICBlZGl0aW9uc0NsZWFyZWQ6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuZWRpdGlvbnNDbGVhcmVkKSA/IGxvYWRlZC5lZGl0aW9uc0NsZWFyZWQgOiAwLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgc3RvcmFnZSBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIHRoaXMuc2F2ZS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnNhdmUuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMuc2F2ZS5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayk7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2hlYWRsaW5lX2h5cGhlbl9zYXZlJywgdGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudFB1enpsZSgpOiBIZWFkbGluZVB1enpsZSB7XG4gICAgcmV0dXJuIFBVWlpMRVNbTWF0aC5taW4odGhpcy5wdXp6bGVJbmRleCwgUFVaWkxFUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwcml2YXRlIGxvYWRQdXp6bGVTdGF0ZShpZHg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucHV6emxlSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihpZHgsIFBVWlpMRVMubGVuZ3RoIC0gMSkpO1xuICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQdXp6bGUoKTtcbiAgICB0aGlzLnNsb3RWYWx1ZXMgPSBwLnNsb3RzLm1hcCgocykgPT4gcy5pbml0aWFsSHlwaGVuKTtcbiAgICB0aGlzLnB1enpsZVNvbHZlZCA9IGZhbHNlO1xuICAgIHRoaXMuaGFkTWlzdGFrZU9uUHV6emxlID0gZmFsc2U7XG4gICAgdGhpcy5sYXN0UmVzdWx0ID0gJ2lkbGUnO1xuICAgIHRoaXMuaGlkZVN0YW1wSGludCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpc0N1cnJlbnRDb25maWdDb3JyZWN0KCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQdXp6bGUoKTtcbiAgICByZXR1cm4gcC5zbG90cy5ldmVyeSgocywgaWR4KSA9PiB0aGlzLnNsb3RWYWx1ZXNbaWR4XSA9PT0gcy50YXJnZXRIeXBoZW4pO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kRmlyc3RXcm9uZ1Nsb3QoKTogbnVtYmVyIHtcbiAgICBjb25zdCBwID0gdGhpcy5jdXJyZW50UHV6emxlKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwLnNsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5zbG90VmFsdWVzW2ldICE9PSBwLnNsb3RzW2ldLnRhcmdldEh5cGhlbikgcmV0dXJuIGk7XG4gICAgfVxuICAgIHJldHVybiAtMTtcbiAgfVxuXG4gIC8vIFx1MjUwMFx1MjUwMFx1MjUwMCBQVUJMSUMgQUNUSU9OUyAoYWxzbyBleHBvc2VkIG9uIHdpbmRvdy5nYW1lKSBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcblxuICBwdWJsaWMgc3RhcnRTaGlmdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICd0aXRsZScpIHJldHVybjtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLmxvYWRQdXp6bGVTdGF0ZSgwKTtcbiAgICB0aGlzLnJlYnVpbGRBbGxVSSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlU2xvdChzbG90SWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnB1enpsZVNvbHZlZCkgcmV0dXJuO1xuICAgIGlmIChzbG90SWR4IDwgMCB8fCBzbG90SWR4ID49IHRoaXMuc2xvdFZhbHVlcy5sZW5ndGgpIHJldHVybjtcblxuICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgIGNvbnN0IG5leHRWYWwgPSAhdGhpcy5zbG90VmFsdWVzW3Nsb3RJZHhdO1xuICAgIHRoaXMuc2xvdFZhbHVlc1tzbG90SWR4XSA9IG5leHRWYWw7XG4gICAgdGhpcy5sYXN0UmVzdWx0ID0gJ2lkbGUnO1xuICAgIHRoaXMuaGlkZVN0YW1wSGludCgpO1xuXG4gICAgaWYgKG5leHRWYWwpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNuYXAoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5RGV0YWNoKCk7XG4gICAgfVxuXG4gICAgLy8gVmlzdWFsIHRhY3RpbGUgYm91bmNlIG9uIHRoZSBzbG90XG4gICAgY29uc3QgdmlzID0gdGhpcy5zbG90VmlzdWFsc1tzbG90SWR4XTtcbiAgICBpZiAodmlzKSB7XG4gICAgICB0aGlzLnJlZHJhd1NpbmdsZVNsb3QodmlzLCBuZXh0VmFsKTtcbiAgICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih2aXMuY29udGFpbmVyKTtcbiAgICAgIHZpcy5jb250YWluZXIuc2V0U2NhbGUobmV4dFZhbCA/IDEuMiA6IDAuODUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdmlzLmNvbnRhaW5lcixcbiAgICAgICAgc2NhbGVYOiAxLFxuICAgICAgICBzY2FsZVk6IDEsXG4gICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtCdXJzdChcbiAgICAgICAgdGhpcy5wcmVzc0xheWVyLnggKyB2aXMueCxcbiAgICAgICAgdGhpcy5wcmVzc0xheWVyLnkgKyB2aXMueSxcbiAgICAgICAgbmV4dFZhbCA/IFBBTEVUVEUuYW1iZXJCcmlnaHQgOiBQQUxFVFRFLmluayxcbiAgICAgICAgOFxuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZnJlc2hMaXZlQ29taWModHJ1ZSk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXRDdXJyZW50U2xvdHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wdXp6bGVTb2x2ZWQpIHJldHVybjtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlEZXRhY2goKTtcbiAgICBjb25zdCBwID0gdGhpcy5jdXJyZW50UHV6emxlKCk7XG4gICAgdGhpcy5zbG90VmFsdWVzID0gcC5zbG90cy5tYXAoKHMpID0+IHMuaW5pdGlhbEh5cGhlbik7XG4gICAgdGhpcy5oaWRlU3RhbXBIaW50KCk7XG4gICAgdGhpcy5zbG90VmlzdWFscy5mb3JFYWNoKCh2LCBpZHgpID0+IHRoaXMucmVkcmF3U2luZ2xlU2xvdCh2LCB0aGlzLnNsb3RWYWx1ZXNbaWR4XSkpO1xuICAgIHRoaXMucmVmcmVzaExpdmVDb21pYyh0cnVlKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXF1ZXN0SGludCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnB1enpsZVNvbHZlZCkgcmV0dXJuO1xuICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgIGNvbnN0IHdyb25nSWR4ID0gdGhpcy5maW5kRmlyc3RXcm9uZ1Nsb3QoKTtcbiAgICBpZiAod3JvbmdJZHggPT09IC0xKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zdGF0dXNOb3RlVGV4dD8uc2V0VGV4dCgnTG9va3Mgc3BvdGxlc3MhIEhpdCBQUklOVCBIRUFETElORSB0byBzZW5kIGl0IHRvIHByZXNzLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnNob3dSZWRJbmtTdGFtcCh3cm9uZ0lkeCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwdWJsaWMgc3VibWl0SGVhZGxpbmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wdXp6bGVTb2x2ZWQpIHJldHVybjtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcblxuICAgIGlmICh0aGlzLmlzQ3VycmVudENvbmZpZ0NvcnJlY3QoKSkge1xuICAgICAgLy8gU1VDQ0VTUyFcbiAgICAgIHRoaXMucHV6emxlU29sdmVkID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGNsZWFuQm9udXMgPSB0aGlzLmhhZE1pc3Rha2VPblB1enpsZSA/IDEwMCA6IDE1MDtcbiAgICAgIHRoaXMuc3RyZWFrID0gdGhpcy5oYWRNaXN0YWtlT25QdXp6bGUgPyAxIDogdGhpcy5zdHJlYWsgKyAxO1xuICAgICAgY29uc3Qgc3RyZWFrQm9udXMgPSB0aGlzLnN0cmVhayA+PSAyID8gKHRoaXMuc3RyZWFrIC0gMSkgKiAyNSA6IDA7XG4gICAgICB0aGlzLnNjb3JlICs9IGNsZWFuQm9udXMgKyBzdHJlYWtCb251cztcbiAgICAgIHRoaXMubGFzdFJlc3VsdCA9IHRoaXMuaGFkTWlzdGFrZU9uUHV6emxlID8gJ2NsZWFyJyA6ICdnb2xkZW4nO1xuICAgICAgdGhpcy5oaWRlU3RhbXBIaW50KCk7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG5cbiAgICAgIC8vIEF1ZGlvICYgR29sZGVuIEluayBQcmVzcyBKdWljZVxuICAgICAgaWYgKCF0aGlzLmhhZE1pc3Rha2VPblB1enpsZSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlHb2xkZW5GYW5mYXJlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlQcmludFN1Y2Nlc3MoKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5wbGF5R29sZGVuSGVhZGxpbmVFZmZlY3QoIXRoaXMuaGFkTWlzdGFrZU9uUHV6emxlKTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZFRleHRzKCk7XG5cbiAgICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQdXp6bGUoKTtcbiAgICAgIHRoaXMuc3RhdHVzTm90ZVRleHQ/LnNldFRleHQoYFBSSU5URUQhICR7cC5ydWxlU3VtbWFyeX1gKTtcbiAgICAgIHRoaXMucHJpbWFyeUJ0blRleHQ/LnNldFRleHQoXG4gICAgICAgIHRoaXMuaXNFbmRPZkVkaXRpb24odGhpcy5wdXp6bGVJbmRleCkgPyAnR09MREVOIEVESVRJT04gXHUyMTkyJyA6ICdORVhUIEhFQURMSU5FIFx1MjE5MidcbiAgICAgICk7XG4gICAgICB0aGlzLnJlZHJhd1ByaW1hcnlCdXR0b24odHJ1ZSk7XG4gICAgICB0aGlzLnJlZnJlc2hMaXZlQ29taWMoZmFsc2UpO1xuXG4gICAgICAvLyBVcGRhdGUgZWRpdGlvbiBwcm9ncmVzcyBiYWRnZVxuICAgICAgdGhpcy5yZWJ1aWxkQ29udHJvbFBhbmVsKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBDT01JQyBCQUNLRklSRSFcbiAgICAgIHRoaXMuaGFkTWlzdGFrZU9uUHV6emxlID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMubGFzdFJlc3VsdCA9ICdiYWNrZmlyZSc7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCYWNrZmlyZSgpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkVGV4dHMoKTtcblxuICAgICAgdGhpcy50cmlnZ2VyQ29taWNCYWNrZmlyZUFuaW1hdGlvbigpO1xuXG4gICAgICBjb25zdCB3cm9uZ0lkeCA9IHRoaXMuZmluZEZpcnN0V3JvbmdTbG90KCk7XG4gICAgICBpZiAod3JvbmdJZHggIT09IC0xKSB7XG4gICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyNjAsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wdXp6bGVTb2x2ZWQpIHtcbiAgICAgICAgICAgIHRoaXMuc2hvd1JlZElua1N0YW1wKHdyb25nSWR4KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG5leHRQdXp6bGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMucHV6emxlU29sdmVkKSByZXR1cm47XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcblxuICAgIGlmICh0aGlzLmlzRW5kT2ZFZGl0aW9uKHRoaXMucHV6emxlSW5kZXgpKSB7XG4gICAgICAvLyBDZWxlYnJhdGUgR29sZGVuIEVkaXRpb24hXG4gICAgICB0aGlzLnNjcmVlbiA9ICdnb2xkZW4nO1xuICAgICAgdGhpcy5zYXZlLmVkaXRpb25zQ2xlYXJlZCA9IE1hdGgubWF4KHRoaXMuc2F2ZS5lZGl0aW9uc0NsZWFyZWQsIHRoaXMuY3VycmVudFB1enpsZSgpLmVkaXRpb24pO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5R29sZGVuRmFuZmFyZSgpO1xuICAgICAgdGhpcy5yZWJ1aWxkQWxsVUkodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgICAgdGhpcy5zcGF3bkdvbGRlbkNvbmZldHRpKCk7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmxvYWRQdXp6bGVTdGF0ZSh0aGlzLnB1enpsZUluZGV4ICsgMSk7XG4gICAgdGhpcy5yZWJ1aWxkQWxsVUkodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VBZnRlckdvbGRlbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdnb2xkZW4nICYmIHRoaXMuc2NyZWVuICE9PSAnZ2FtZW92ZXInKSByZXR1cm47XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcblxuICAgIGlmICh0aGlzLnB1enpsZUluZGV4ID49IFBVWlpMRVMubGVuZ3RoIC0gMSkge1xuICAgICAgLy8gQ29tcGxldGVkIGFsbCAzIGVkaXRpb25zIC0+IHBsYXkgYWdhaW4gZnJvbSBFZGl0aW9uIDFcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5zY29yZSA9IDA7XG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLmxvYWRQdXp6bGVTdGF0ZSgwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmxvYWRQdXp6bGVTdGF0ZSh0aGlzLnB1enpsZUluZGV4ICsgMSk7XG4gICAgfVxuICAgIHRoaXMucmVidWlsZEFsbFVJKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaXNFbmRPZkVkaXRpb24oaWR4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBjdXIgPSBQVVpaTEVTW2lkeF07XG4gICAgY29uc3QgbmV4dCA9IFBVWlpMRVNbaWR4ICsgMV07XG4gICAgcmV0dXJuICFuZXh0IHx8IG5leHQuZWRpdGlvbiAhPT0gY3VyLmVkaXRpb247XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0Py5zZXRUZXh0KG11dGVkID8gJ1NGWDogT0ZGJyA6ICdTRlg6IE9OJyk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZVJ1bGVzKGZvcmNlPzogYm9vbGVhbik6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5ydWxlc09wZW4gPSBmb3JjZSAhPT0gdW5kZWZpbmVkID8gZm9yY2UgOiAhdGhpcy5ydWxlc09wZW47XG4gICAgdGhpcy5ydWxlc0xheWVyLnNldFZpc2libGUodGhpcy5ydWxlc09wZW4pO1xuICB9XG5cbiAgLy8gXHUyNTAwXHUyNTAwXHUyNTAwIEZVTEwgUkVTUE9OU0lWRSBMQVlPVVQgQlVJTERFUiBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcblxuICBwcml2YXRlIHJlYnVpbGRBbGxVSSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIDEuIFNjYWxlIGRlc2sgYmFja2dyb3VuZCB0byBjb3ZlciB2aWV3cG9ydFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gdGhpcy5iZ0ltYWdlLndpZHRoLCBoIC8gdGhpcy5iZ0ltYWdlLmhlaWdodCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBTdWJ0bGUgd2FybSBpbmsgdmlnbmV0dGUgYXJvdW5kIG91dGVyIGVkZ2VzXG4gICAgdGhpcy5iZ1ZpZ25ldHRlLmNsZWFyKCk7XG4gICAgdGhpcy5iZ1ZpZ25ldHRlLmZpbGxTdHlsZSgweDFiMTIwYiwgMC4yMik7XG4gICAgdGhpcy5iZ1ZpZ25ldHRlLmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gQ2xlYXIgJiByZWJ1aWxkIGxheWVyc1xuICAgIHRoaXMuaHVkTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMucHJlc3NMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5jb21pY0xheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLmNvbnRyb2xMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5vdmVybGF5TGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMucnVsZXNMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5zbG90VmlzdWFscyA9IFtdO1xuICAgIHRoaXMuaGlkZVN0YW1wSGludCgpO1xuXG4gICAgY29uc3QgaXNDb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgODYwO1xuICAgIGNvbnN0IG1hcmdpblggPSBpc0NvbXBhY3QgPyAxNCA6IDI0O1xuICAgIGNvbnN0IHRvcEJhckggPSBpc0NvbXBhY3QgPyA0NiA6IDU2O1xuXG4gICAgLy8gMi4gQnVpbGQgVG9wIEhVRCBCYXJcbiAgICB0aGlzLmJ1aWxkSHVkQmFyKHcsIHRvcEJhckgsIGlzQ29tcGFjdCk7XG5cbiAgICAvLyAzLiBCdWlsZCBQcmludGluZy1QcmVzcyBIZWFkbGluZSBHcmlkXG4gICAgY29uc3QgcHJlc3NZID0gdG9wQmFySCArIChpc0NvbXBhY3QgPyA4IDogMTQpO1xuICAgIGNvbnN0IHByZXNzVyA9IE1hdGgubWluKHcgLSBtYXJnaW5YICogMiwgMTE4MCk7XG4gICAgY29uc3QgcHJlc3NIID0gaXNDb21wYWN0ID8gOTIgOiAxMjg7XG4gICAgY29uc3QgcHJlc3NYID0gKHcgLSBwcmVzc1cpIC8gMjtcbiAgICB0aGlzLnByZXNzQm94UmVjdCA9IHsgeDogcHJlc3NYLCB5OiBwcmVzc1ksIHc6IHByZXNzVywgaDogcHJlc3NIIH07XG4gICAgdGhpcy5idWlsZFByZXNzR3JpZChwcmVzc1gsIHByZXNzWSwgcHJlc3NXLCBwcmVzc0gsIGlzQ29tcGFjdCk7XG5cbiAgICAvLyA0LiBMb3dlciBTcGxpdCBBcmVhIChDb21pYyBQcmV2aWV3IG9uIExlZnQsIEVkaXRvciBEZXNrIENvbnRyb2xzIG9uIFJpZ2h0KVxuICAgIGNvbnN0IGxvd2VyWSA9IHByZXNzWSArIHByZXNzSCArIChpc0NvbXBhY3QgPyA4IDogMTQpO1xuICAgIGNvbnN0IGxvd2VySCA9IE1hdGgubWF4KDE4MCwgaCAtIGxvd2VyWSAtIChpc0NvbXBhY3QgPyAxMCA6IDE4KSk7XG4gICAgY29uc3QgY29sR2FwID0gaXNDb21wYWN0ID8gMTIgOiAxODtcbiAgICBjb25zdCBjb21pY1cgPSBNYXRoLmZsb29yKHByZXNzVyAqIChpc0NvbXBhY3QgPyAwLjU0IDogMC41NykpO1xuICAgIGNvbnN0IGN0cmxXID0gcHJlc3NXIC0gY29taWNXIC0gY29sR2FwO1xuICAgIGNvbnN0IGNvbWljWCA9IHByZXNzWDtcbiAgICBjb25zdCBjdHJsWCA9IGNvbWljWCArIGNvbWljVyArIGNvbEdhcDtcblxuICAgIHRoaXMuY29taWNCb3hSZWN0ID0geyB4OiBjb21pY1gsIHk6IGxvd2VyWSwgdzogY29taWNXLCBoOiBsb3dlckggfTtcbiAgICB0aGlzLmJ1aWxkQ29taWNQYW5lbChjb21pY1gsIGxvd2VyWSwgY29taWNXLCBsb3dlckgsIGlzQ29tcGFjdCk7XG4gICAgdGhpcy5idWlsZENvbnRyb2xQYW5lbChjdHJsWCwgbG93ZXJZLCBjdHJsVywgbG93ZXJILCBpc0NvbXBhY3QpO1xuXG4gICAgLy8gNS4gQnVpbGQgUnVsZXMgTW9kYWwgKGhpZGRlbiB1bmxlc3MgdG9nZ2xlZClcbiAgICB0aGlzLmJ1aWxkUnVsZXNNb2RhbCh3LCBoLCBpc0NvbXBhY3QpO1xuXG4gICAgLy8gNi4gU2hvdy9oaWRlIGFjdGl2ZSBnYW1lcGxheSB2cyBvdmVybGF5c1xuICAgIGNvbnN0IHNob3dEZXNrID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICB0aGlzLmh1ZExheWVyLnNldFZpc2libGUoc2hvd0Rlc2spO1xuICAgIHRoaXMucHJlc3NMYXllci5zZXRWaXNpYmxlKHNob3dEZXNrKTtcbiAgICB0aGlzLmNvbWljTGF5ZXIuc2V0VmlzaWJsZShzaG93RGVzayk7XG4gICAgdGhpcy5jb250cm9sTGF5ZXIuc2V0VmlzaWJsZShzaG93RGVzayk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXkodywgaCwgaXNDb21wYWN0KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ29sZGVuJykge1xuICAgICAgdGhpcy5idWlsZEdvbGRlbk92ZXJsYXkodywgaCwgaXNDb21wYWN0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSHVkQmFyKHc6IG51bWJlciwgYmFySDogbnVtYmVyLCBpc0NvbXBhY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmFyQmcuZmlsbFN0eWxlKFBBTEVUVEUuaW5rLCAwLjk0KTtcbiAgICBiYXJCZy5maWxsUmVjdCgwLCAwLCB3LCBiYXJIKTtcbiAgICBiYXJCZy5saW5lU3R5bGUoMywgUEFMRVRURS5hbWJlciwgMSk7XG4gICAgYmFyQmcubGluZUJldHdlZW4oMCwgYmFySCAtIDEuNSwgdywgYmFySCAtIDEuNSk7XG4gICAgdGhpcy5odWRMYXllci5hZGQoYmFyQmcpO1xuXG4gICAgY29uc3QgcCA9IHRoaXMuY3VycmVudFB1enpsZSgpO1xuICAgIGNvbnN0IHNhZmVMZWZ0ID0gdyA8IDkwMCA/IDYwIDogMjA7XG4gICAgY29uc3QgZm9udFNpemUgPSBpc0NvbXBhY3QgPyAnMTNweCcgOiAnMTVweCc7XG5cbiAgICB0aGlzLmh1ZEVkaXRpb25UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHNhZmVMZWZ0LCBiYXJIIC8gMiwgYEVELiAke3AuZWRpdGlvbn0gXHUwMEI3ICMke3AuaGVhZGxpbmVOdW1iZXJ9LzNgLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplLFxuICAgICAgICBjb2xvcjogUEFMRVRURS5hbWJlckJyaWdodFN0cixcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgY29uc3QgZWRUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgc2FmZUxlZnQgKyAoaXNDb21wYWN0ID8gMTMwIDogMTY1KSxcbiAgICAgICAgYmFySCAvIDIsXG4gICAgICAgIGlzQ29tcGFjdCA/ICcnIDogcC5lZGl0aW9uVGl0bGUudG9VcHBlckNhc2UoKSxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6IFBBTEVUVEUuY3JlYW1TdHIsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIC8vIFJpZ2h0IHNpZGUgYnV0dG9uczogUlVMRVMgJiBTT1VORCAoNDRweCB0b3VjaC1mcmllbmRseSBoZWlnaHQpXG4gICAgY29uc3QgYnRuSCA9IE1hdGgubWluKGJhckggLSA4LCA0MCk7XG4gICAgY29uc3QgYnRuWSA9IGJhckggLyAyO1xuICAgIGNvbnN0IG11dGVXID0gaXNDb21wYWN0ID8gODIgOiA5NDtcbiAgICBjb25zdCBydWxlc1cgPSBpc0NvbXBhY3QgPyA3NiA6IDg4O1xuICAgIGNvbnN0IG11dGVYID0gdyAtIDE2IC0gbXV0ZVcgLyAyO1xuICAgIGNvbnN0IHJ1bGVzWCA9IG11dGVYIC0gbXV0ZVcgLyAyIC0gMTAgLSBydWxlc1cgLyAyO1xuXG4gICAgY29uc3QgbXV0ZUJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oXG4gICAgICBtdXRlWCxcbiAgICAgIGJ0blksXG4gICAgICBtdXRlVyxcbiAgICAgIGJ0bkgsXG4gICAgICB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTRlg6IE9GRicgOiAnU0ZYOiBPTicsXG4gICAgICAweDJmMjYyMCxcbiAgICAgIFBBTEVUVEUuYW1iZXIsXG4gICAgICBQQUxFVFRFLmNyZWFtU3RyLFxuICAgICAgaXNDb21wYWN0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgKCkgPT4gdGhpcy5oYW5kbGVUb2dnbGVNdXRlKClcbiAgICApO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSBtdXRlQnRuLmxhYmVsO1xuXG4gICAgY29uc3QgcnVsZXNCdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKFxuICAgICAgcnVsZXNYLFxuICAgICAgYnRuWSxcbiAgICAgIHJ1bGVzVyxcbiAgICAgIGJ0bkgsXG4gICAgICAnUlVMRVMnLFxuICAgICAgUEFMRVRURS5hbWJlcixcbiAgICAgIFBBTEVUVEUuaW5rLFxuICAgICAgUEFMRVRURS5pbmtTdHIsXG4gICAgICBpc0NvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcsXG4gICAgICAoKSA9PiB0aGlzLnRvZ2dsZVJ1bGVzKClcbiAgICApO1xuXG4gICAgLy8gU2NvcmUgJiBTdHJlYWsgdG8gdGhlIGxlZnQgb2YgUnVsZXMgYnV0dG9uXG4gICAgY29uc3Qgc3RhdHNSaWdodCA9IHJ1bGVzWCAtIHJ1bGVzVyAvIDIgLSAoaXNDb21wYWN0ID8gMTQgOiAyNCk7XG4gICAgdGhpcy5odWRTdHJlYWtUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHN0YXRzUmlnaHQsIGJhckggLyAyLCBgU1RSRUFLIFx1MDBENyR7dGhpcy5zdHJlYWt9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZSxcbiAgICAgICAgY29sb3I6ICcjOUJFNUI0JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgdGhpcy5odWRTY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoc3RhdHNSaWdodCAtIChpc0NvbXBhY3QgPyAxMDIgOiAxMjYpLCBiYXJIIC8gMiwgYFNDT1JFICR7dGhpcy5zY29yZX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplLFxuICAgICAgICBjb2xvcjogUEFMRVRURS5jcmVhbVN0cixcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgdGhpcy5odWRMYXllci5hZGQoW1xuICAgICAgdGhpcy5odWRFZGl0aW9uVGV4dCxcbiAgICAgIGVkVGl0bGUsXG4gICAgICB0aGlzLmh1ZFNjb3JlVGV4dCxcbiAgICAgIHRoaXMuaHVkU3RyZWFrVGV4dCxcbiAgICAgIHJ1bGVzQnRuLmNvbnRhaW5lcixcbiAgICAgIG11dGVCdG4uY29udGFpbmVyLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSHVkVGV4dHMoKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMuY3VycmVudFB1enpsZSgpO1xuICAgIHRoaXMuaHVkRWRpdGlvblRleHQ/LnNldFRleHQoYEVELiAke3AuZWRpdGlvbn0gXHUwMEI3ICMke3AuaGVhZGxpbmVOdW1iZXJ9LzNgKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dD8uc2V0VGV4dChgU0NPUkUgJHt0aGlzLnNjb3JlfWApO1xuICAgIHRoaXMuaHVkU3RyZWFrVGV4dD8uc2V0VGV4dChgU1RSRUFLIFx1MDBENyR7dGhpcy5zdHJlYWt9YCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUHJlc3NHcmlkKHg6IG51bWJlciwgeTogbnVtYmVyLCB3OiBudW1iZXIsIGg6IG51bWJlciwgaXNDb21wYWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wcmVzc0xheWVyLnNldFBvc2l0aW9uKHgsIHkpO1xuXG4gICAgLy8gTmV3c3ByaW50IHR5cGVzZXR0aW5nIGJlZFxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoUEFMRVRURS5pbmssIDAuMjIpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCg0LCA1LCB3LCBoLCAxMCk7XG4gICAgYmcuZmlsbFN0eWxlKFBBTEVUVEUuY3JlYW0sIDAuOTgpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgwLCAwLCB3LCBoLCAxMCk7XG4gICAgYmcubGluZVN0eWxlKDMsIFBBTEVUVEUuaW5rLCAxKTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgwLCAwLCB3LCBoLCAxMCk7XG4gICAgYmcubGluZVN0eWxlKDEsIFBBTEVUVEUuYW1iZXIsIDAuNzUpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KDYsIDYsIHcgLSAxMiwgaCAtIDEyLCA2KTtcblxuICAgIC8vIFN1YnRsZSBwcmVzcyBncmlkIGxpbmVzIGluc2lkZVxuICAgIGJnLmxpbmVTdHlsZSgxLCBQQUxFVFRFLmluaywgMC4wOCk7XG4gICAgZm9yIChsZXQgZ3ggPSAyODsgZ3ggPCB3IC0gMjA7IGd4ICs9IDMyKSB7XG4gICAgICBiZy5saW5lQmV0d2VlbihneCwgMTAsIGd4LCBoIC0gMTApO1xuICAgIH1cbiAgICBiZy5saW5lQmV0d2VlbigxMCwgaCAvIDIsIHcgLSAxMCwgaCAvIDIpO1xuXG4gICAgLy8gQnJhc3MgY29ybmVyIHJpdmV0c1xuICAgIGJnLmZpbGxTdHlsZShQQUxFVFRFLmFtYmVyLCAxKTtcbiAgICBjb25zdCByT2ZmID0gMTM7XG4gICAgYmcuZmlsbENpcmNsZShyT2ZmLCByT2ZmLCAzKTtcbiAgICBiZy5maWxsQ2lyY2xlKHcgLSByT2ZmLCByT2ZmLCAzKTtcbiAgICBiZy5maWxsQ2lyY2xlKHJPZmYsIGggLSByT2ZmLCAzKTtcbiAgICBiZy5maWxsQ2lyY2xlKHcgLSByT2ZmLCBoIC0gck9mZiwgMyk7XG4gICAgdGhpcy5wcmVzc0xheWVyLmFkZChiZyk7XG5cbiAgICAvLyBHb2xkZW4gZWRpdGlvbiBmbGFzaCBvdmVybGF5ICh1c2VkIHdoZW4gc29sdmVkIGNsZWFubHkpXG4gICAgdGhpcy5nb2xkZW5CYW5uZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucHJlc3NMYXllci5hZGQodGhpcy5nb2xkZW5CYW5uZXJHZngpO1xuXG4gICAgLy8gVG9wIGtpY2tlciBsYWJlbFxuICAgIGNvbnN0IGtpY2tlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3IC8gMiwgaXNDb21wYWN0ID8gMTMgOiAxNywgJ1RZUEVTRVRUSU5HIEdSSUQgXHUyMDE0IFRBUCBCUkFTUyBTTE9UUyBUTyBTTkFQIE9SIERFVEFDSCBIWVBIRU5TJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzEwcHgnIDogJzExcHgnLFxuICAgICAgICBjb2xvcjogUEFMRVRURS5tdXRlZFN0cixcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5wcmVzc0xheWVyLmFkZChraWNrZXIpO1xuXG4gICAgLy8gTWVhc3VyZSAmIGxheSBvdXQgd29yZCBibG9ja3MgKyBpbnRlcmFjdGl2ZSBoeXBoZW4gc2xvdHNcbiAgICBjb25zdCBwID0gdGhpcy5jdXJyZW50UHV6emxlKCk7XG4gICAgY29uc3Qgc2xvdE1hcCA9IG5ldyBNYXA8bnVtYmVyLCBudW1iZXI+KCk7XG4gICAgcC5zbG90cy5mb3JFYWNoKChzLCBpZHgpID0+IHNsb3RNYXAuc2V0KHMuYWZ0ZXJXb3JkSW5kZXgsIGlkeCkpO1xuXG4gICAgY29uc3QgYmFzZUZvbnRTaXplID0gaXNDb21wYWN0ID8gMjIgOiAzMDtcbiAgICBjb25zdCB0aWxlUGFkWCA9IGlzQ29tcGFjdCA/IDEyIDogMTY7XG4gICAgY29uc3QgdGlsZUggPSBpc0NvbXBhY3QgPyA0NiA6IDU4O1xuICAgIGNvbnN0IHNsb3RXID0gaXNDb21wYWN0ID8gNDQgOiA1MjtcbiAgICBjb25zdCBub3JtYWxHYXAgPSBpc0NvbXBhY3QgPyA4IDogMTI7XG5cbiAgICAvLyBCdWlsZCBpdGVtcyBsaXN0IHRvIG1lYXN1cmUgdG90YWwgd2lkdGhcbiAgICB0eXBlIFJvd0l0ZW0gPVxuICAgICAgfCB7IGtpbmQ6ICd3b3JkJzsgdGV4dDogc3RyaW5nOyB3OiBudW1iZXI7IGlzTW9kaWZpZXJBZGphY2VudDogYm9vbGVhbiB9XG4gICAgICB8IHsga2luZDogJ3Nsb3QnOyBzbG90SW5kZXg6IG51bWJlcjsgdzogbnVtYmVyIH07XG5cbiAgICBjb25zdCBpdGVtczogUm93SXRlbVtdID0gW107XG4gICAgY29uc3QgdGVtcE1lYXN1cmVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC05OTk5LCAtOTk5OSwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBgJHtiYXNlRm9udFNpemV9cHhgLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHAud29yZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHdvcmQgPSBwLndvcmRzW2ldO1xuICAgICAgdGVtcE1lYXN1cmVyLnNldFRleHQod29yZCk7XG4gICAgICBjb25zdCB0dyA9IE1hdGguY2VpbCh0ZW1wTWVhc3VyZXIud2lkdGgpICsgdGlsZVBhZFggKiAyO1xuICAgICAgY29uc3QgaXNNb2RBZGogPSBzbG90TWFwLmhhcyhpKSB8fCBzbG90TWFwLmhhcyhpIC0gMSk7XG4gICAgICBpdGVtcy5wdXNoKHsga2luZDogJ3dvcmQnLCB0ZXh0OiB3b3JkLCB3OiB0dywgaXNNb2RpZmllckFkamFjZW50OiBpc01vZEFkaiB9KTtcblxuICAgICAgaWYgKHNsb3RNYXAuaGFzKGkpKSB7XG4gICAgICAgIGl0ZW1zLnB1c2goeyBraW5kOiAnc2xvdCcsIHNsb3RJbmRleDogc2xvdE1hcC5nZXQoaSkhLCB3OiBzbG90VyB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGVtcE1lYXN1cmVyLmRlc3Ryb3koKTtcblxuICAgIC8vIENvbXB1dGUgdG90YWwgd2lkdGhcbiAgICBsZXQgdG90YWxXID0gMDtcbiAgICBpdGVtcy5mb3JFYWNoKChpdCwgaWR4KSA9PiB7XG4gICAgICB0b3RhbFcgKz0gaXQudztcbiAgICAgIGlmIChpZHggPCBpdGVtcy5sZW5ndGggLSAxKSB7XG4gICAgICAgIGNvbnN0IG5leHQgPSBpdGVtc1tpZHggKyAxXTtcbiAgICAgICAgLy8gVGlnaHRlciBnYXAgZGlyZWN0bHkgYWRqYWNlbnQgdG8gYSBoeXBoZW4gc2xvdCBzbyBpdCByZWFkcyBsaWtlIGEgY29tcG91bmQgdGlsZSFcbiAgICAgICAgdG90YWxXICs9IGl0LmtpbmQgPT09ICdzbG90JyB8fCBuZXh0LmtpbmQgPT09ICdzbG90JyA/IDQgOiBub3JtYWxHYXA7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb25zdCBtYXhJbm5lclcgPSB3IC0gMzQ7XG4gICAgY29uc3Qgcm93U2NhbGUgPSB0b3RhbFcgPiBtYXhJbm5lclcgPyBtYXhJbm5lclcgLyB0b3RhbFcgOiAxO1xuICAgIGNvbnN0IHJvd0NvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih3IC8gMiwgaXNDb21wYWN0ID8gaCAqIDAuNiA6IGggKiAwLjU4KTtcbiAgICByb3dDb250YWluZXIuc2V0U2NhbGUocm93U2NhbGUpO1xuICAgIHRoaXMucHJlc3NMYXllci5hZGQocm93Q29udGFpbmVyKTtcblxuICAgIGxldCBjdXJzb3JYID0gLXRvdGFsVyAvIDI7XG4gICAgdGhpcy5zbG90VmlzdWFscyA9IFtdO1xuXG4gICAgaXRlbXMuZm9yRWFjaCgoaXQsIGlkeCkgPT4ge1xuICAgICAgaWYgKGl0LmtpbmQgPT09ICd3b3JkJykge1xuICAgICAgICBjb25zdCBjeCA9IGN1cnNvclggKyBpdC53IC8gMjtcbiAgICAgICAgY29uc3Qgd29yZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgLy8gU2hhZG93XG4gICAgICAgIHdvcmRCZy5maWxsU3R5bGUoUEFMRVRURS5pbmssIDAuMjUpO1xuICAgICAgICB3b3JkQmcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gaXQudyAvIDIgKyAyLCAtdGlsZUggLyAyICsgMywgaXQudywgdGlsZUgsIDYpO1xuXG4gICAgICAgIC8vIE1vZGlmaWVyLWFkamFjZW50IHdvcmRzIGdldCBhIHdhcm0gYW1iZXItdGludGVkIHByZXNzIGJsb2NrLCBzdGFuZGFyZCB3b3JkcyBjcmlzcCBjaGFyY29hbC1ibGFja1xuICAgICAgICBpZiAoaXQuaXNNb2RpZmllckFkamFjZW50KSB7XG4gICAgICAgICAgd29yZEJnLmZpbGxTdHlsZSgweDI4MjExYiwgMSk7XG4gICAgICAgICAgd29yZEJnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGl0LncgLyAyLCAtdGlsZUggLyAyLCBpdC53LCB0aWxlSCwgNik7XG4gICAgICAgICAgd29yZEJnLmxpbmVTdHlsZSgyLjUsIFBBTEVUVEUuYW1iZXIsIDEpO1xuICAgICAgICAgIHdvcmRCZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGl0LncgLyAyLCAtdGlsZUggLyAyLCBpdC53LCB0aWxlSCwgNik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgd29yZEJnLmZpbGxTdHlsZShQQUxFVFRFLnBhcGVyRGFyaywgMSk7XG4gICAgICAgICAgd29yZEJnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGl0LncgLyAyLCAtdGlsZUggLyAyLCBpdC53LCB0aWxlSCwgNik7XG4gICAgICAgICAgd29yZEJnLmxpbmVTdHlsZSgyLCBQQUxFVFRFLmluaywgMSk7XG4gICAgICAgICAgd29yZEJnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gaXQudyAvIDIsIC10aWxlSCAvIDIsIGl0LncsIHRpbGVILCA2KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoY3gsIDAsIGl0LnRleHQsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6IGAke2Jhc2VGb250U2l6ZX1weGAsXG4gICAgICAgICAgICBjb2xvcjogaXQuaXNNb2RpZmllckFkamFjZW50ID8gUEFMRVRURS5jcmVhbVN0ciA6IFBBTEVUVEUuaW5rU3RyLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgICByb3dDb250YWluZXIuYWRkKFt3b3JkQmcsIHR4dF0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgY3ggPSBjdXJzb3JYICsgaXQudyAvIDI7XG4gICAgICAgIGNvbnN0IHNsb3RDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIDApO1xuICAgICAgICBjb25zdCBiZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICAgIGNvbnN0IGRhc2hUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAtMSwgJ1x1MjAxNCcsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogYCR7aXNDb21wYWN0ID8gMjQgOiAzMH1weGAsXG4gICAgICAgICAgICBjb2xvcjogUEFMRVRURS5pbmtTdHIsXG4gICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICAgIC8vIEdlbmVyb3VzIGhpdCBhcmVhICg+PSA0NHg0NClcbiAgICAgICAgY29uc3QgaGl0UmVjdCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnJlY3RhbmdsZSgwLCAwLCBNYXRoLm1heChpdC53LCA0NiksIE1hdGgubWF4KHRpbGVILCA0OCksIDB4MDAwMDAwLCAwKVxuICAgICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgICAgc2xvdENvbnRhaW5lci5hZGQoW2JnR2Z4LCBkYXNoVGV4dCwgaGl0UmVjdF0pO1xuICAgICAgICByb3dDb250YWluZXIuYWRkKHNsb3RDb250YWluZXIpO1xuXG4gICAgICAgIGNvbnN0IHdvcmxkQ2VudGVyWCA9IHcgLyAyICsgY3ggKiByb3dTY2FsZTtcbiAgICAgICAgY29uc3Qgd29ybGRDZW50ZXJZID0gKGlzQ29tcGFjdCA/IGggKiAwLjYgOiBoICogMC41OCk7XG5cbiAgICAgICAgY29uc3QgdmlzOiBTbG90VmlzdWFsID0ge1xuICAgICAgICAgIGluZGV4OiBpdC5zbG90SW5kZXgsXG4gICAgICAgICAgY29udGFpbmVyOiBzbG90Q29udGFpbmVyLFxuICAgICAgICAgIGhpdFJlY3QsXG4gICAgICAgICAgYmdHZngsXG4gICAgICAgICAgZGFzaFRleHQsXG4gICAgICAgICAgeDogd29ybGRDZW50ZXJYLFxuICAgICAgICAgIHk6IHdvcmxkQ2VudGVyWSxcbiAgICAgICAgICB3OiBpdC53ICogcm93U2NhbGUsXG4gICAgICAgICAgaDogdGlsZUggKiByb3dTY2FsZSxcbiAgICAgICAgfTtcbiAgICAgICAgdGhpcy5zbG90VmlzdWFsc1tpdC5zbG90SW5kZXhdID0gdmlzO1xuICAgICAgICB0aGlzLnJlZHJhd1NpbmdsZVNsb3QodmlzLCB0aGlzLnNsb3RWYWx1ZXNbaXQuc2xvdEluZGV4XSk7XG5cbiAgICAgICAgaGl0UmVjdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy50b2dnbGVTbG90KGl0LnNsb3RJbmRleCk7XG4gICAgICAgIH0pO1xuICAgICAgICBoaXRSZWN0Lm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgICBpZiAoIXRoaXMucHV6emxlU29sdmVkKSBzbG90Q29udGFpbmVyLnNldFNjYWxlKDEuMDgpO1xuICAgICAgICB9KTtcbiAgICAgICAgaGl0UmVjdC5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgICAgICBzbG90Q29udGFpbmVyLnNldFNjYWxlKDEpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgbmV4dCA9IGl0ZW1zW2lkeCArIDFdO1xuICAgICAgY3Vyc29yWCArPSBpdC53ICsgKG5leHQgJiYgKGl0LmtpbmQgPT09ICdzbG90JyB8fCBuZXh0LmtpbmQgPT09ICdzbG90JykgPyA0IDogbm9ybWFsR2FwKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3U2luZ2xlU2xvdCh2aXM6IFNsb3RWaXN1YWwsIGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB2aXMuYmdHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHN3ID0gNDQ7XG4gICAgY29uc3Qgc2ggPSA0NDtcblxuICAgIGlmIChhY3RpdmUpIHtcbiAgICAgIC8vIFNuYXBwZWQgYnJhc3MtYW1iZXIgaHlwaGVuIGJsb2NrIVxuICAgICAgZy5maWxsU3R5bGUoUEFMRVRURS5pbmssIDAuMzUpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoLXN3IC8gMiArIDIsIC1zaCAvIDIgKyAzLCBzdywgc2gsIDgpO1xuICAgICAgZy5maWxsU3R5bGUoUEFMRVRURS5hbWJlckJyaWdodCwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtc3cgLyAyLCAtc2ggLyAyLCBzdywgc2gsIDgpO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCBQQUxFVFRFLmluaywgMSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1zdyAvIDIsIC1zaCAvIDIsIHN3LCBzaCwgOCk7XG4gICAgICB2aXMuZGFzaFRleHQuc2V0VGV4dCgnXHUyMDE0Jykuc2V0Q29sb3IoUEFMRVRURS5pbmtTdHIpLnNldEFscGhhKDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBSZWNlc3NlZCBlbXB0eSBoeXBoZW4gc2xvdFxuICAgICAgZy5maWxsU3R5bGUoMHhlOGQ5YjgsIDAuOSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtc3cgLyAyLCAtc2ggLyAyLCBzdywgc2gsIDgpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgUEFMRVRURS5hbWJlciwgMC44NSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1zdyAvIDIsIC1zaCAvIDIsIHN3LCBzaCwgOCk7XG4gICAgICB2aXMuZGFzaFRleHQuc2V0VGV4dCgnKycpLnNldENvbG9yKFBBTEVUVEUubXV0ZWRTdHIpLnNldEFscGhhKDAuNTUpO1xuICAgIH1cbiAgfVxuXG4gIC8vIFx1MjUwMFx1MjUwMFx1MjUwMCBMSVZFIExJVEVSQUwgQ09NSUMgUFJFVklFVyBQQU5FTCBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcblxuICBwcml2YXRlIGJ1aWxkQ29taWNQYW5lbCh4OiBudW1iZXIsIHk6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIsIGlzQ29tcGFjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY29taWNMYXllci5zZXRQb3NpdGlvbih4LCB5KTtcblxuICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQdXp6bGUoKTtcbiAgICBjb25zdCBoZWFkZXJIID0gaXNDb21wYWN0ID8gMjYgOiAzMjtcbiAgICBjb25zdCBjYXB0aW9uSCA9IGlzQ29tcGFjdCA/IDM0IDogNDQ7XG4gICAgY29uc3QgcGFkID0gaXNDb21wYWN0ID8gOCA6IDEyO1xuXG4gICAgdGhpcy5jb21pY0ZyYW1lR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmRyYXdDb21pY0ZyYW1lKHcsIGgsIHRoaXMuaXNDdXJyZW50Q29uZmlnQ29ycmVjdCgpKTtcbiAgICB0aGlzLmNvbWljTGF5ZXIuYWRkKHRoaXMuY29taWNGcmFtZUdmeCk7XG5cbiAgICAvLyBIZWFkZXIgbGFiZWxcbiAgICBjb25zdCBoZHJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHBhZCArIDQsIGhlYWRlckggLyAyICsgMiwgJ0xJVkUgTElURVJBTCBDT01JQyBQUkVWSUVXJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzEwcHgnIDogJzEycHgnLFxuICAgICAgICBjb2xvcjogUEFMRVRURS5pbmtTdHIsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIC8vIFN0YXR1cyBwaWxsIGluIHRvcC1yaWdodCBvZiBjb21pYyBwYW5lbFxuICAgIHRoaXMuY29taWNTdGF0dXNCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5jb21pY1N0YXR1c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAtIHBhZCAtIDgsIGhlYWRlckggLyAyICsgMiwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6IFBBTEVUVEUuY3JlYW1TdHIsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIC8vIENvbWljIGltYWdlIGFyZWFcbiAgICBjb25zdCBpbWdBcmVhWSA9IGhlYWRlckggKyA0O1xuICAgIGNvbnN0IGltZ0FyZWFIID0gTWF0aC5tYXgoODAsIGggLSBoZWFkZXJIIC0gY2FwdGlvbkggLSAxMik7XG4gICAgY29uc3QgaW1nQXJlYVcgPSB3IC0gcGFkICogMjtcbiAgICBjb25zdCBpbWdDZW50ZXJYID0gdyAvIDI7XG4gICAgY29uc3QgaW1nQ2VudGVyWSA9IGltZ0FyZWFZICsgaW1nQXJlYUggLyAyO1xuXG4gICAgY29uc3QgaW5pdGlhbEtleSA9IHRoaXMuaXNDdXJyZW50Q29uZmlnQ29ycmVjdCgpID8gcC5jbGVhckNvbWljS2V5IDogcC5hYnN1cmRDb21pY0tleTtcbiAgICB0aGlzLmNvbWljSW1nID0gdGhpcy5hZGQuaW1hZ2UoaW1nQ2VudGVyWCwgaW1nQ2VudGVyWSwgaW5pdGlhbEtleSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmZpdENvbWljSW1hZ2UoaW1nQXJlYVcsIGltZ0FyZWFIKTtcblxuICAgIC8vIElubmVyIGNvbWljIGluayBib3JkZXJcbiAgICBjb25zdCBib3JkZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRpc3BXID0gdGhpcy5jb21pY0ltZy5kaXNwbGF5V2lkdGg7XG4gICAgY29uc3QgZGlzcEggPSB0aGlzLmNvbWljSW1nLmRpc3BsYXlIZWlnaHQ7XG4gICAgYm9yZGVyR2Z4LmxpbmVTdHlsZSgyLjUsIFBBTEVUVEUuaW5rLCAxKTtcbiAgICBib3JkZXJHZnguc3Ryb2tlUmVjdChpbWdDZW50ZXJYIC0gZGlzcFcgLyAyLCBpbWdDZW50ZXJZIC0gZGlzcEggLyAyLCBkaXNwVywgZGlzcEgpO1xuXG4gICAgLy8gQm90dG9tIGNhcHRpb24gcGxhdGVcbiAgICBjb25zdCBjYXBCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2FwQmcuZmlsbFN0eWxlKFBBTEVUVEUuaW5rLCAwLjk0KTtcbiAgICBjYXBCZy5maWxsUm91bmRlZFJlY3QocGFkLCBoIC0gY2FwdGlvbkggLSA2LCB3IC0gcGFkICogMiwgY2FwdGlvbkgsIDYpO1xuXG4gICAgdGhpcy5jb21pY0NhcHRpb25UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBoIC0gY2FwdGlvbkggLyAyIC0gNiwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiBQQUxFVFRFLmNyZWFtU3RyLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogdyAtIHBhZCAqIDIgLSAxNiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgLy8gQ29taWMgQmFja2ZpcmUgZHJhbWF0aWMgYmFubmVyIChoaWRkZW4gdW50aWwgYmFja2ZpcmUpXG4gICAgdGhpcy5jb21pY0JhY2tmaXJlQmFubmVyID0gdGhpcy5hZGQuY29udGFpbmVyKGltZ0NlbnRlclgsIGltZ0NlbnRlclkgLSBkaXNwSCAqIDAuMjgpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IGJmQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJmQmcuZmlsbFN0eWxlKFBBTEVUVEUuY3JpbXNvbiwgMC45Nik7XG4gICAgYmZCZy5maWxsUm91bmRlZFJlY3QoLWRpc3BXICogMC40NiwgLTIwLCBkaXNwVyAqIDAuOTIsIDQwLCA2KTtcbiAgICBiZkJnLmxpbmVTdHlsZSgyLjUsIFBBTEVUVEUuY3JlYW0sIDEpO1xuICAgIGJmQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWRpc3BXICogMC40NiwgLTIwLCBkaXNwVyAqIDAuOTIsIDQwLCA2KTtcbiAgICB0aGlzLmNvbWljQmFja2ZpcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdDT01JQyBCQUNLRklSRSEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTFweCcgOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiBQQUxFVFRFLmNyZWFtU3RyLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuY29taWNCYWNrZmlyZUJhbm5lci5hZGQoW2JmQmcsIHRoaXMuY29taWNCYWNrZmlyZVRleHRdKTtcbiAgICB0aGlzLmNvbWljQmFja2ZpcmVCYW5uZXIuc2V0QW5nbGUoLTMpO1xuXG4gICAgdGhpcy5jb21pY0xheWVyLmFkZChbXG4gICAgICBoZHJUZXh0LFxuICAgICAgdGhpcy5jb21pY1N0YXR1c0JnLFxuICAgICAgdGhpcy5jb21pY1N0YXR1c1RleHQsXG4gICAgICB0aGlzLmNvbWljSW1nLFxuICAgICAgYm9yZGVyR2Z4LFxuICAgICAgY2FwQmcsXG4gICAgICB0aGlzLmNvbWljQ2FwdGlvblRleHQsXG4gICAgICB0aGlzLmNvbWljQmFja2ZpcmVCYW5uZXIsXG4gICAgXSk7XG5cbiAgICB0aGlzLnJlZnJlc2hMaXZlQ29taWMoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29taWNGcmFtZSh3OiBudW1iZXIsIGg6IG51bWJlciwgaXNDbGVhcjogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmNvbWljRnJhbWVHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGcuZmlsbFN0eWxlKFBBTEVUVEUuaW5rLCAwLjIyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCg0LCA1LCB3LCBoLCAxMCk7XG4gICAgZy5maWxsU3R5bGUoUEFMRVRURS5jcmVhbSwgMC45OCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoMCwgMCwgdywgaCwgMTApO1xuICAgIGcubGluZVN0eWxlKDMsIGlzQ2xlYXIgPyBQQUxFVFRFLmVtZXJhbGQgOiBQQUxFVFRFLmluaywgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgwLCAwLCB3LCBoLCAxMCk7XG4gIH1cblxuICBwcml2YXRlIGZpdENvbWljSW1hZ2UobWF4VzogbnVtYmVyLCBtYXhIOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBuYXRXID0gdGhpcy5jb21pY0ltZy53aWR0aCB8fCAxMjAwO1xuICAgIGNvbnN0IG5hdEggPSB0aGlzLmNvbWljSW1nLmhlaWdodCB8fCA4OTY7XG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1pbihtYXhXIC8gbmF0VywgbWF4SCAvIG5hdEgpO1xuICAgIHRoaXMuY29taWNJbWcuc2V0U2NhbGUoc2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoTGl2ZUNvbWljKGFuaW1hdGVGbGlwOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNvbWljSW1nKSByZXR1cm47XG4gICAgY29uc3QgcCA9IHRoaXMuY3VycmVudFB1enpsZSgpO1xuICAgIGNvbnN0IGlzQ2xlYXIgPSB0aGlzLmlzQ3VycmVudENvbmZpZ0NvcnJlY3QoKTtcbiAgICBjb25zdCB0YXJnZXRLZXkgPSBpc0NsZWFyID8gcC5jbGVhckNvbWljS2V5IDogcC5hYnN1cmRDb21pY0tleTtcblxuICAgIGlmICh0aGlzLmNvbWljSW1nLnRleHR1cmUua2V5ICE9PSB0YXJnZXRLZXkpIHtcbiAgICAgIGNvbnN0IHByZXZTY2FsZSA9IHRoaXMuY29taWNJbWcuc2NhbGVYO1xuICAgICAgdGhpcy5jb21pY0ltZy5zZXRUZXh0dXJlKHRhcmdldEtleSk7XG4gICAgICB0aGlzLmNvbWljSW1nLnNldFNjYWxlKHByZXZTY2FsZSk7XG4gICAgICBpZiAoYW5pbWF0ZUZsaXApIHtcbiAgICAgICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuY29taWNJbWcpO1xuICAgICAgICB0aGlzLmNvbWljSW1nLnNldFNjYWxlKHByZXZTY2FsZSAqIDAuOTIpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHRoaXMuY29taWNJbWcsXG4gICAgICAgICAgc2NhbGVYOiBwcmV2U2NhbGUsXG4gICAgICAgICAgc2NhbGVZOiBwcmV2U2NhbGUsXG4gICAgICAgICAgZHVyYXRpb246IDIwMCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3Q29taWNGcmFtZSh0aGlzLmNvbWljQm94UmVjdC53LCB0aGlzLmNvbWljQm94UmVjdC5oLCBpc0NsZWFyKTtcbiAgICB0aGlzLmNvbWljQ2FwdGlvblRleHQuc2V0VGV4dChpc0NsZWFyID8gcC5jbGVhckNhcHRpb24gOiBwLmFic3VyZENhcHRpb24pO1xuXG4gICAgLy8gU3RhdHVzIHBpbGxcbiAgICBjb25zdCBwaWxsTGFiZWwgPSB0aGlzLnB1enpsZVNvbHZlZFxuICAgICAgPyAnUFJJTlRFRCEnXG4gICAgICA6IGlzQ2xlYXJcbiAgICAgID8gJ0NMRUFSIFJFQUQnXG4gICAgICA6ICdMSVRFUkFMIC8gQU1CSUdVT1VTJztcbiAgICB0aGlzLmNvbWljU3RhdHVzVGV4dC5zZXRUZXh0KHBpbGxMYWJlbCk7XG4gICAgY29uc3QgcGlsbFcgPSB0aGlzLmNvbWljU3RhdHVzVGV4dC53aWR0aCArIDE2O1xuICAgIGNvbnN0IHBpbGxIID0gMjA7XG4gICAgY29uc3QgcGlsbFggPSB0aGlzLmNvbWljQm94UmVjdC53IC0gMTIgLSBwaWxsVztcbiAgICBjb25zdCBwaWxsWSA9IHRoaXMuY29taWNTdGF0dXNUZXh0LnkgLSBwaWxsSCAvIDI7XG5cbiAgICB0aGlzLmNvbWljU3RhdHVzQmcuY2xlYXIoKTtcbiAgICB0aGlzLmNvbWljU3RhdHVzQmcuZmlsbFN0eWxlKFxuICAgICAgdGhpcy5wdXp6bGVTb2x2ZWQgPyBQQUxFVFRFLmFtYmVyIDogaXNDbGVhciA/IFBBTEVUVEUuZW1lcmFsZCA6IFBBTEVUVEUuY3JpbXNvbixcbiAgICAgIDFcbiAgICApO1xuICAgIHRoaXMuY29taWNTdGF0dXNCZy5maWxsUm91bmRlZFJlY3QocGlsbFgsIHBpbGxZLCBwaWxsVywgcGlsbEgsIDQpO1xuICAgIHRoaXMuY29taWNTdGF0dXNUZXh0LnNldENvbG9yKHRoaXMucHV6emxlU29sdmVkID8gUEFMRVRURS5pbmtTdHIgOiBQQUxFVFRFLmNyZWFtU3RyKTtcblxuICAgIGlmIChpc0NsZWFyKSB7XG4gICAgICB0aGlzLmNvbWljQmFja2ZpcmVCYW5uZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubGl2ZVByb29mVGV4dCkge1xuICAgICAgdGhpcy5saXZlUHJvb2ZUZXh0LnNldFRleHQoYFwiJHt0aGlzLmJ1aWxkQXNzZW1ibGVkSGVhZGxpbmUoKX1cImApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRBc3NlbWJsZWRIZWFkbGluZSgpOiBzdHJpbmcge1xuICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQdXp6bGUoKTtcbiAgICBjb25zdCBzbG90TWFwID0gbmV3IE1hcDxudW1iZXIsIG51bWJlcj4oKTtcbiAgICBwLnNsb3RzLmZvckVhY2goKHMsIGlkeCkgPT4gc2xvdE1hcC5zZXQocy5hZnRlcldvcmRJbmRleCwgaWR4KSk7XG4gICAgbGV0IG91dCA9ICcnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcC53b3Jkcy5sZW5ndGg7IGkrKykge1xuICAgICAgb3V0ICs9IHAud29yZHNbaV07XG4gICAgICBpZiAoaSA8IHAud29yZHMubGVuZ3RoIC0gMSkge1xuICAgICAgICBjb25zdCBzbG90SWR4ID0gc2xvdE1hcC5nZXQoaSk7XG4gICAgICAgIGlmIChzbG90SWR4ICE9PSB1bmRlZmluZWQgJiYgdGhpcy5zbG90VmFsdWVzW3Nsb3RJZHhdKSB7XG4gICAgICAgICAgb3V0ICs9ICctJztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBvdXQgKz0gJyAnO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb21pY0JhY2tmaXJlQW5pbWF0aW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQdXp6bGUoKTtcbiAgICB0aGlzLmNvbWljQmFja2ZpcmVUZXh0LnNldFRleHQocC5iYWNrZmlyZUhlYWRsaW5lKS5zZXRTY2FsZSgxKTtcbiAgICBjb25zdCBtYXhCYW5uZXJUZXh0VyA9IE1hdGgubWF4KDEyMCwgdGhpcy5jb21pY0ltZy5kaXNwbGF5V2lkdGggKiAwLjg2KTtcbiAgICBpZiAodGhpcy5jb21pY0JhY2tmaXJlVGV4dC53aWR0aCA+IG1heEJhbm5lclRleHRXKSB7XG4gICAgICB0aGlzLmNvbWljQmFja2ZpcmVUZXh0LnNldFNjYWxlKG1heEJhbm5lclRleHRXIC8gdGhpcy5jb21pY0JhY2tmaXJlVGV4dC53aWR0aCk7XG4gICAgfVxuICAgIHRoaXMuY29taWNCYWNrZmlyZUJhbm5lci5zZXRWaXNpYmxlKHRydWUpLnNldFNjYWxlKDAuNCk7XG5cbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5jb21pY0JhY2tmaXJlQmFubmVyKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5jb21pY0JhY2tmaXJlQmFubmVyLFxuICAgICAgc2NhbGVYOiAxLFxuICAgICAgc2NhbGVZOiAxLFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gU2hha2UgY29taWMgbGF5ZXIgcGxheWZ1bGx5XG4gICAgY29uc3QgYmFzZVggPSB0aGlzLmNvbWljQm94UmVjdC54O1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLmNvbWljTGF5ZXIpO1xuICAgIHRoaXMuY29taWNMYXllci54ID0gYmFzZVg7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuY29taWNMYXllcixcbiAgICAgIHg6IGJhc2VYICsgOCxcbiAgICAgIGR1cmF0aW9uOiA0NSxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICByZXBlYXQ6IDQsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuY29taWNMYXllci54ID0gYmFzZVg7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5zdGF0dXNOb3RlVGV4dD8uc2V0VGV4dChcbiAgICAgIGBCQUNLRklSRSEgV2F0Y2ggdGhlIGNhcnRvb25cdTIwMTR0YXAgdGhlIHN0YW1wZWQgcmVkIHNsb3QgdG8gZml4IHRoZSBoZWFkbGluZSFgXG4gICAgKTtcbiAgfVxuXG4gIC8vIFx1MjUwMFx1MjUwMFx1MjUwMCBFRElUT1IgQ09OVFJPTCAmIFJVTEUgREVTSyAoUklHSFQgQ09MVU1OKSBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcblxuICBwcml2YXRlIHJlYnVpbGRDb250cm9sUGFuZWwodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA4NjA7XG4gICAgY29uc3QgY29sR2FwID0gaXNDb21wYWN0ID8gMTIgOiAxODtcbiAgICBjb25zdCBjdHJsWCA9IHRoaXMuY29taWNCb3hSZWN0LnggKyB0aGlzLmNvbWljQm94UmVjdC53ICsgY29sR2FwO1xuICAgIGNvbnN0IGN0cmxXID0gdGhpcy5wcmVzc0JveFJlY3QudyAtIHRoaXMuY29taWNCb3hSZWN0LncgLSBjb2xHYXA7XG4gICAgdGhpcy5jb250cm9sTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuYnVpbGRDb250cm9sUGFuZWwoY3RybFgsIHRoaXMuY29taWNCb3hSZWN0LnksIGN0cmxXLCB0aGlzLmNvbWljQm94UmVjdC5oLCBpc0NvbXBhY3QpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENvbnRyb2xQYW5lbCh4OiBudW1iZXIsIHk6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIsIGlzQ29tcGFjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY29udHJvbExheWVyLnNldFBvc2l0aW9uKHgsIHkpO1xuICAgIGNvbnN0IHBhZCA9IGlzQ29tcGFjdCA/IDEwIDogMTQ7XG5cbiAgICAvLyBQYW5lbCBiYWNraW5nXG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZShQQUxFVFRFLmluaywgMC4yMik7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KDQsIDUsIHcsIGgsIDEwKTtcbiAgICBiZy5maWxsU3R5bGUoUEFMRVRURS5wYXBlckRhcmssIDAuOTcpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgwLCAwLCB3LCBoLCAxMCk7XG4gICAgYmcubGluZVN0eWxlKDMsIFBBTEVUVEUuaW5rLCAxKTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgwLCAwLCB3LCBoLCAxMCk7XG4gICAgdGhpcy5jb250cm9sTGF5ZXIuYWRkKGJnKTtcblxuICAgIC8vIDEuIEVkaXRpb24gUHJvZ3Jlc3MgSGVhZGVyIChsYWJlbGVkIEgxIC8gSDIgLyBIMyBwaXBzKVxuICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQdXp6bGUoKTtcbiAgICBjb25zdCBlZGl0aW9uUHV6emxlcyA9IFBVWlpMRVMuZmlsdGVyKChxKSA9PiBxLmVkaXRpb24gPT09IHAuZWRpdGlvbik7XG4gICAgY29uc3QgcGlwWSA9IHBhZCArIChpc0NvbXBhY3QgPyAxMiA6IDE2KTtcbiAgICBjb25zdCBkZXNrTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocGFkLCBwaXBZLCAnQ09QWSBERVNLJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogUEFMRVRURS5pbmtTdHIsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmNvbnRyb2xMYXllci5hZGQoZGVza0xhYmVsKTtcblxuICAgIGNvbnN0IHBpcFcgPSBpc0NvbXBhY3QgPyAzNCA6IDQwO1xuICAgIGNvbnN0IHBpcEggPSBpc0NvbXBhY3QgPyAyMCA6IDI0O1xuICAgIGVkaXRpb25QdXp6bGVzLmZvckVhY2goKGVwLCBpKSA9PiB7XG4gICAgICBjb25zdCBnbG9iYWxJZHggPSBQVVpaTEVTLmluZGV4T2YoZXApO1xuICAgICAgY29uc3QgcHggPSB3IC0gcGFkIC0gKGVkaXRpb25QdXp6bGVzLmxlbmd0aCAtIGkpICogKHBpcFcgKyA2KSArIDY7XG4gICAgICBjb25zdCBkb25lID0gZ2xvYmFsSWR4IDwgdGhpcy5wdXp6bGVJbmRleCB8fCAoZ2xvYmFsSWR4ID09PSB0aGlzLnB1enpsZUluZGV4ICYmIHRoaXMucHV6emxlU29sdmVkKTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IGdsb2JhbElkeCA9PT0gdGhpcy5wdXp6bGVJbmRleDtcblxuICAgICAgY29uc3QgcGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgcGcuZmlsbFN0eWxlKGRvbmUgPyBQQUxFVFRFLmVtZXJhbGQgOiBhY3RpdmUgPyBQQUxFVFRFLmFtYmVyIDogMHhkOWNhYTgsIDEpO1xuICAgICAgcGcuZmlsbFJvdW5kZWRSZWN0KHB4LCBwaXBZIC0gcGlwSCAvIDIsIHBpcFcsIHBpcEgsIDQpO1xuICAgICAgcGcubGluZVN0eWxlKDEuNSwgUEFMRVRURS5pbmssIDEpO1xuICAgICAgcGcuc3Ryb2tlUm91bmRlZFJlY3QocHgsIHBpcFkgLSBwaXBIIC8gMiwgcGlwVywgcGlwSCwgNCk7XG5cbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQocHggKyBwaXBXIC8gMiwgcGlwWSwgYEgke2kgKyAxfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6IGRvbmUgPyBQQUxFVFRFLmNyZWFtU3RyIDogUEFMRVRURS5pbmtTdHIsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgdGhpcy5jb250cm9sTGF5ZXIuYWRkKFtwZywgcHRdKTtcbiAgICB9KTtcblxuICAgIC8vIDIuIEVkaXRvcmlhbCBQcm9vZiAmIFJ1bGUgQ2FyZFxuICAgIGNvbnN0IG5vdGVZID0gcGlwWSArIChpc0NvbXBhY3QgPyAxOCA6IDI0KTtcbiAgICBjb25zdCBidG5TZWN0aW9uSCA9IGlzQ29tcGFjdCA/IDk4IDogMTIyO1xuICAgIGNvbnN0IG5vdGVIID0gTWF0aC5tYXgoNjQsIGggLSBub3RlWSAtIGJ0blNlY3Rpb25IIC0gcGFkKTtcblxuICAgIGNvbnN0IG5vdGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbm90ZUJnLmZpbGxTdHlsZShQQUxFVFRFLmNyZWFtLCAwLjk2KTtcbiAgICBub3RlQmcuZmlsbFJvdW5kZWRSZWN0KHBhZCwgbm90ZVksIHcgLSBwYWQgKiAyLCBub3RlSCwgOCk7XG4gICAgbm90ZUJnLmxpbmVTdHlsZSgyLCBQQUxFVFRFLmluaywgMC44KTtcbiAgICBub3RlQmcuc3Ryb2tlUm91bmRlZFJlY3QocGFkLCBub3RlWSwgdyAtIHBhZCAqIDIsIG5vdGVILCA4KTtcbiAgICB0aGlzLmNvbnRyb2xMYXllci5hZGQobm90ZUJnKTtcblxuICAgIGNvbnN0IGlubmVyVyA9IHcgLSBwYWQgKiAyIC0gMjA7XG4gICAgY29uc3QgaW5uZXJYID0gcGFkICsgMTA7XG5cbiAgICBpZiAoIWlzQ29tcGFjdCAmJiBub3RlSCA+PSAxNTApIHtcbiAgICAgIGNvbnN0IHByb29mS2lja2VyID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoaW5uZXJYLCBub3RlWSArIDE0LCAnTElWRSBQUklOVCBQUk9PRicsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6IFBBTEVUVEUuY3JpbXNvblN0cixcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgICAgdGhpcy5saXZlUHJvb2ZUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoaW5uZXJYLCBub3RlWSArIDM0LCBgXCIke3RoaXMuYnVpbGRBc3NlbWJsZWRIZWFkbGluZSgpfVwiYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgICAgY29sb3I6IFBBTEVUVEUuaW5rU3RyLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBpbm5lclcgfSxcbiAgICAgICAgICBsaW5lU3BhY2luZzogMixcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgICAgY29uc3QgZGl2WSA9IG5vdGVZICsgTWF0aC5taW4oMTA2LCBub3RlSCAqIDAuNDIpO1xuICAgICAgbm90ZUJnLmxpbmVTdHlsZSgxLjUsIFBBTEVUVEUuYW1iZXIsIDAuODUpO1xuICAgICAgbm90ZUJnLmxpbmVCZXR3ZWVuKGlubmVyWCwgZGl2WSwgdyAtIHBhZCAtIDEwLCBkaXZZKTtcblxuICAgICAgY29uc3Qgbm90ZUNvcHkgPSB0aGlzLnB1enpsZVNvbHZlZFxuICAgICAgICA/IGBQUklOVEVEISAke3AucnVsZVN1bW1hcnl9YFxuICAgICAgICA6ICdTbmFwIGh5cGhlbnMgYmV0d2VlbiBwcmUtbm91biBtb2RpZmllcnMgKFwibWFuLWVhdGluZyBzaGFya1wiKTsgZGV0YWNoIGFmdGVyIG5vdW5zIG9yIFwiLWx5XCIgYWR2ZXJicy4nO1xuXG4gICAgICB0aGlzLnN0YXR1c05vdGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoaW5uZXJYLCBkaXZZICsgMTIsIG5vdGVDb3B5LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogdGhpcy5wdXp6bGVTb2x2ZWQgPyBQQUxFVFRFLmVtZXJhbGRTdHIgOiBQQUxFVFRFLmlua1N0cixcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogaW5uZXJXIH0sXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICAgIGNvbnN0IHRpcHNZID0gbm90ZVkgKyBub3RlSCAtIDU4O1xuICAgICAgaWYgKHRpcHNZID4gZGl2WSArIDYyKSB7XG4gICAgICAgIGNvbnN0IHRpcHNCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICAgIHRpcHNCZy5maWxsU3R5bGUoUEFMRVRURS5wYXBlckRhcmssIDAuODUpO1xuICAgICAgICB0aXBzQmcuZmlsbFJvdW5kZWRSZWN0KGlubmVyWCwgdGlwc1ksIGlubmVyVywgNDgsIDYpO1xuICAgICAgICBjb25zdCB0aXBzVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChcbiAgICAgICAgICAgIGlubmVyWCArIDgsXG4gICAgICAgICAgICB0aXBzWSArIDI0LFxuICAgICAgICAgICAgJ1x1MjAyMiBCZWZvcmUgbm91bjogSFlQSEVOICBcdTIwMjIgQWZ0ZXIgbm91bjogT1BFTlxcblx1MjAyMiAtbHkgYWR2ZXJiIChcImhpZ2hseSB0cmFpbmVkXCIpOiBORVZFUiBIWVBIRU4nLFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgICBmb250U2l6ZTogJzEwLjVweCcsXG4gICAgICAgICAgICAgIGNvbG9yOiBQQUxFVFRFLm11dGVkU3RyLFxuICAgICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICAgICAgbGluZVNwYWNpbmc6IDQsXG4gICAgICAgICAgICB9XG4gICAgICAgICAgKVxuICAgICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICAgICAgdGhpcy5jb250cm9sTGF5ZXIuYWRkKFt0aXBzQmcsIHRpcHNUeHRdKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5jb250cm9sTGF5ZXIuYWRkKFtwcm9vZktpY2tlciwgdGhpcy5saXZlUHJvb2ZUZXh0LCB0aGlzLnN0YXR1c05vdGVUZXh0XSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IG5vdGVDb3B5ID0gdGhpcy5wdXp6bGVTb2x2ZWRcbiAgICAgICAgPyBgUFJJTlRFRCEgJHtwLnJ1bGVTdW1tYXJ5fWBcbiAgICAgICAgOiBgXCIke3RoaXMuYnVpbGRBc3NlbWJsZWRIZWFkbGluZSgpfVwiYDtcblxuICAgICAgdGhpcy5saXZlUHJvb2ZUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoaW5uZXJYLCBub3RlWSArIDEwLCBgXCIke3RoaXMuYnVpbGRBc3NlbWJsZWRIZWFkbGluZSgpfVwiYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6IFBBTEVUVEUuaW5rU3RyLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBpbm5lclcgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgICAuc2V0VmlzaWJsZSghdGhpcy5wdXp6bGVTb2x2ZWQpO1xuXG4gICAgICB0aGlzLnN0YXR1c05vdGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoaW5uZXJYLCB0aGlzLnB1enpsZVNvbHZlZCA/IG5vdGVZICsgbm90ZUggLyAyIDogbm90ZVkgKyBub3RlSCAtIDEyLCBub3RlQ29weSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6IHRoaXMucHV6emxlU29sdmVkID8gUEFMRVRURS5lbWVyYWxkU3RyIDogUEFMRVRURS5tdXRlZFN0cixcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogaW5uZXJXIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgdGhpcy5wdXp6bGVTb2x2ZWQgPyAwLjUgOiAxKTtcblxuICAgICAgaWYgKCF0aGlzLnB1enpsZVNvbHZlZCkge1xuICAgICAgICB0aGlzLnN0YXR1c05vdGVUZXh0LnNldFRleHQoJ1RhcCBicmFzcyBzbG90cyB0byBzbmFwL2RldGFjaCwgdGhlbiBwcmludCEnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY29udHJvbExheWVyLmFkZChbdGhpcy5saXZlUHJvb2ZUZXh0LCB0aGlzLnN0YXR1c05vdGVUZXh0XSk7XG4gICAgfVxuXG4gICAgLy8gMy4gUHJpbWFyeSBQUklOVCAvIE5FWFQgQnV0dG9uXG4gICAgY29uc3QgcHJpbWFyeUggPSBpc0NvbXBhY3QgPyA0NCA6IDU0O1xuICAgIGNvbnN0IHByaW1hcnlXID0gdyAtIHBhZCAqIDI7XG4gICAgY29uc3QgcHJpbWFyeVkgPSBoIC0gcGFkIC0gKGlzQ29tcGFjdCA/IDQ0IDogNTIpIC0gKGlzQ29tcGFjdCA/IDggOiAxMCkgLSBwcmltYXJ5SCAvIDI7XG4gICAgdGhpcy5wcmltYXJ5QnRuRGltcyA9IHsgdzogcHJpbWFyeVcsIGg6IHByaW1hcnlIIH07XG5cbiAgICBjb25zdCBwcmltYXJ5Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHcgLyAyLCBwcmltYXJ5WSk7XG4gICAgdGhpcy5wcmltYXJ5QnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucmVkcmF3UHJpbWFyeUJ1dHRvbih0aGlzLnB1enpsZVNvbHZlZCk7XG5cbiAgICBjb25zdCBwcmltYXJ5TGFiZWwgPSB0aGlzLnB1enpsZVNvbHZlZFxuICAgICAgPyB0aGlzLmlzRW5kT2ZFZGl0aW9uKHRoaXMucHV6emxlSW5kZXgpXG4gICAgICAgID8gJ0dPTERFTiBFRElUSU9OIFx1MjE5MidcbiAgICAgICAgOiAnTkVYVCBIRUFETElORSBcdTIxOTInXG4gICAgICA6ICdQUklOVCBIRUFETElORSc7XG5cbiAgICB0aGlzLnByaW1hcnlCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHByaW1hcnlMYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzE0cHgnIDogJzE2cHgnLFxuICAgICAgICBjb2xvcjogdGhpcy5wdXp6bGVTb2x2ZWQgPyBQQUxFVFRFLmNyZWFtU3RyIDogUEFMRVRURS5pbmtTdHIsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgcHJpbWFyeUhpdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHByaW1hcnlXLCBwcmltYXJ5SCwgMHgwMDAwMDAsIDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgcHJpbWFyeUhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBwcmltYXJ5Q29udGFpbmVyLnNldFNjYWxlKDAuOTYpO1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDEwMCwgKCkgPT4gcHJpbWFyeUNvbnRhaW5lci5zZXRTY2FsZSgxKSk7XG4gICAgICBpZiAodGhpcy5wdXp6bGVTb2x2ZWQpIHRoaXMubmV4dFB1enpsZSgpO1xuICAgICAgZWxzZSB0aGlzLnN1Ym1pdEhlYWRsaW5lKCk7XG4gICAgfSk7XG5cbiAgICBwcmltYXJ5Q29udGFpbmVyLmFkZChbdGhpcy5wcmltYXJ5QnRuQmcsIHRoaXMucHJpbWFyeUJ0blRleHQsIHByaW1hcnlIaXRdKTtcbiAgICB0aGlzLmNvbnRyb2xMYXllci5hZGQocHJpbWFyeUNvbnRhaW5lcik7XG5cbiAgICAvLyA0LiBTZWNvbmRhcnkgUm93OiBISU5UIFNUQU1QICYgUkVTRVRcbiAgICBjb25zdCBzZWNIID0gaXNDb21wYWN0ID8gNDIgOiA0NjtcbiAgICBjb25zdCBzZWNZID0gaCAtIHBhZCAtIHNlY0ggLyAyO1xuICAgIGNvbnN0IHNlY0dhcCA9IDg7XG4gICAgY29uc3QgaGludFcgPSBNYXRoLmZsb29yKChwcmltYXJ5VyAtIHNlY0dhcCkgKiAwLjYpO1xuICAgIGNvbnN0IHJlc2V0VyA9IHByaW1hcnlXIC0gc2VjR2FwIC0gaGludFc7XG5cbiAgICBjb25zdCBoaW50QnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbihcbiAgICAgIHBhZCArIGhpbnRXIC8gMixcbiAgICAgIHNlY1ksXG4gICAgICBoaW50VyxcbiAgICAgIHNlY0gsXG4gICAgICAnUkVEIFNUQU1QIEhJTlQnLFxuICAgICAgUEFMRVRURS5jcmltc29uLFxuICAgICAgUEFMRVRURS5pbmssXG4gICAgICBQQUxFVFRFLmNyZWFtU3RyLFxuICAgICAgaXNDb21wYWN0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgKCkgPT4gdGhpcy5yZXF1ZXN0SGludCgpXG4gICAgKTtcblxuICAgIGNvbnN0IHJlc2V0QnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbihcbiAgICAgIHBhZCArIGhpbnRXICsgc2VjR2FwICsgcmVzZXRXIC8gMixcbiAgICAgIHNlY1ksXG4gICAgICByZXNldFcsXG4gICAgICBzZWNILFxuICAgICAgJ1JFU0VUJyxcbiAgICAgIFBBTEVUVEUuY3JlYW0sXG4gICAgICBQQUxFVFRFLmluayxcbiAgICAgIFBBTEVUVEUuaW5rU3RyLFxuICAgICAgaXNDb21wYWN0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgKCkgPT4gdGhpcy5yZXNldEN1cnJlbnRTbG90cygpXG4gICAgKTtcblxuICAgIHRoaXMuY29udHJvbExheWVyLmFkZChbaGludEJ0bi5jb250YWluZXIsIHJlc2V0QnRuLmNvbnRhaW5lcl0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdQcmltYXJ5QnV0dG9uKHNvbHZlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnByaW1hcnlCdG5CZztcbiAgICBpZiAoIWcpIHJldHVybjtcbiAgICBjb25zdCB7IHcsIGggfSA9IHRoaXMucHJpbWFyeUJ0bkRpbXM7XG4gICAgZy5jbGVhcigpO1xuICAgIGcuZmlsbFN0eWxlKFBBTEVUVEUuaW5rLCAwLjM1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIgKyAyLCAtaCAvIDIgKyA0LCB3LCBoLCA4KTtcbiAgICBnLmZpbGxTdHlsZShzb2x2ZWQgPyBQQUxFVFRFLmVtZXJhbGQgOiBQQUxFVFRFLmFtYmVyQnJpZ2h0LCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgZy5saW5lU3R5bGUoMywgUEFMRVRURS5pbmssIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDgpO1xuICB9XG5cbiAgLy8gXHUyNTAwXHUyNTAwXHUyNTAwIFJFRCBJTksgU1RBTVAgSElOVCBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcblxuICBwcml2YXRlIHNob3dSZWRJbmtTdGFtcChzbG90SWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB2aXMgPSB0aGlzLnNsb3RWaXN1YWxzW3Nsb3RJZHhdO1xuICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQdXp6bGUoKTtcbiAgICBpZiAoIXZpcyB8fCAhcC5zbG90c1tzbG90SWR4XSkgcmV0dXJuO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5U3RhbXAoKTtcblxuICAgIGNvbnN0IHd4ID0gdGhpcy5wcmVzc0xheWVyLnggKyB2aXMueDtcbiAgICBjb25zdCB3eSA9IHRoaXMucHJlc3NMYXllci55ICsgdmlzLnk7XG5cbiAgICB0aGlzLnN0YW1wTWFya0NvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5zdGFtcE1hcmtDb250YWluZXIuc2V0UG9zaXRpb24od3gsIHd5KS5zZXRWaXNpYmxlKHRydWUpLnNldEFscGhhKDApO1xuXG4gICAgLy8gQ3JpbXNvbiBpbmsgcmluZyBhcm91bmQgc2xvdFxuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHJpbmcubGluZVN0eWxlKDQsIFBBTEVUVEUuY3JpbXNvbiwgMC45Mik7XG4gICAgcmluZy5zdHJva2VDaXJjbGUoMCwgMCwgTWF0aC5tYXgodmlzLncsIHZpcy5oKSAqIDAuNjIpO1xuICAgIHJpbmcubGluZVN0eWxlKDIsIFBBTEVUVEUuY3JpbXNvbiwgMC41NSk7XG4gICAgcmluZy5zdHJva2VDaXJjbGUoMCwgMCwgTWF0aC5tYXgodmlzLncsIHZpcy5oKSAqIDAuNzIpO1xuXG4gICAgLy8gQ3JpbXNvbiBpbmsgc3RhbXAgYmFkZ2UgY2xlYW5seSBiZWxvdyB0aGUgc2xvdCAoY2xlYXIgb2YgdG9wIGtpY2tlcilcbiAgICBjb25zdCBsYWJlbFN0ciA9IHAuc2xvdHNbc2xvdElkeF0uaGludExhYmVsO1xuICAgIGNvbnN0IHRhZ0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCB0dyA9IE1hdGgubWF4KDEwMCwgbGFiZWxTdHIubGVuZ3RoICogOCArIDE4KTtcbiAgICBjb25zdCBiYWRnZVkgPSB2aXMuaCAqIDAuNSArIDE0O1xuICAgIHRhZ0JnLmZpbGxTdHlsZShQQUxFVFRFLmNyaW1zb24sIDAuOTYpO1xuICAgIHRhZ0JnLmZpbGxSb3VuZGVkUmVjdCgtdHcgLyAyLCBiYWRnZVkgLSAxMSwgdHcsIDIyLCA0KTtcbiAgICB0YWdCZy5saW5lU3R5bGUoMS41LCBQQUxFVFRFLmNyZWFtLCAxKTtcbiAgICB0YWdCZy5zdHJva2VSb3VuZGVkUmVjdCgtdHcgLyAyLCBiYWRnZVkgLSAxMSwgdHcsIDIyLCA0KTtcblxuICAgIGNvbnN0IHRhZ1R4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCBiYWRnZVksIGxhYmVsU3RyLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiBQQUxFVFRFLmNyZWFtU3RyLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuc3RhbXBNYXJrQ29udGFpbmVyLmFkZChbcmluZywgdGFnQmcsIHRhZ1R4dF0pO1xuXG4gICAgLy8gQW5pbWF0ZSB3b29kZW4gcnViYmVyIHN0YW1wIHNsYW1taW5nIGRvd24gdGhlbiBsaWZ0aW5nIGF3YXlcbiAgICB0aGlzLnN0YW1wU3ByaXRlLnNldFZpc2libGUodHJ1ZSkuc2V0U2NhbGUoMC4zNikuc2V0UG9zaXRpb24od3ggKyAyNCwgd3kgLSA1Nikuc2V0QWxwaGEoMSk7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuc3RhbXBTcHJpdGUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnN0YW1wU3ByaXRlLFxuICAgICAgeDogd3ggKyA2LFxuICAgICAgeTogd3kgKyA2LFxuICAgICAgZHVyYXRpb246IDEzMCxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VJbicsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhbXBNYXJrQ29udGFpbmVyLnNldEFscGhhKDEpO1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtCdXJzdCh3eCwgd3ksIFBBTEVUVEUuY3JpbXNvbiwgMTApO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHRoaXMuc3RhbXBTcHJpdGUsXG4gICAgICAgICAgeTogd3kgLSA0NCxcbiAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICBkdXJhdGlvbjogMzIwLFxuICAgICAgICAgIGRlbGF5OiAxNDAsXG4gICAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gdGhpcy5zdGFtcFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKSxcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWRlU3RhbXBIaW50KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhbXBNYXJrQ29udGFpbmVyPy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN0YW1wU3ByaXRlPy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIC8vIFx1MjUwMFx1MjUwMFx1MjUwMCBHT0xERU4gRURJVElPTiAmIFBBUlRJQ0xFIEpVSUNFIFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFxuXG4gIHByaXZhdGUgcGxheUdvbGRlbkhlYWRsaW5lRWZmZWN0KGlzQ2xlYW5Hb2xkZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5nb2xkZW5CYW5uZXJHZngpIHtcbiAgICAgIGNvbnN0IHsgdywgaCB9ID0gdGhpcy5wcmVzc0JveFJlY3Q7XG4gICAgICB0aGlzLmdvbGRlbkJhbm5lckdmeC5jbGVhcigpO1xuICAgICAgdGhpcy5nb2xkZW5CYW5uZXJHZngubGluZVN0eWxlKDUsIGlzQ2xlYW5Hb2xkZW4gPyBQQUxFVFRFLmFtYmVyQnJpZ2h0IDogUEFMRVRURS5lbWVyYWxkLCAwLjk1KTtcbiAgICAgIHRoaXMuZ29sZGVuQmFubmVyR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KDIsIDIsIHcgLSA0LCBoIC0gNCwgMTApO1xuICAgICAgdGhpcy5nb2xkZW5CYW5uZXJHZnguZmlsbFN0eWxlKFBBTEVUVEUuYW1iZXJCcmlnaHQsIGlzQ2xlYW5Hb2xkZW4gPyAwLjE2IDogMC4wOCk7XG4gICAgICB0aGlzLmdvbGRlbkJhbm5lckdmeC5maWxsUm91bmRlZFJlY3QoNCwgNCwgdyAtIDgsIGggLSA4LCA4KTtcbiAgICB9XG5cbiAgICBjb25zdCBjeCA9IHRoaXMucHJlc3NCb3hSZWN0LnggKyB0aGlzLnByZXNzQm94UmVjdC53IC8gMjtcbiAgICBjb25zdCBjeSA9IHRoaXMucHJlc3NCb3hSZWN0LnkgKyB0aGlzLnByZXNzQm94UmVjdC5oIC8gMjtcbiAgICB0aGlzLnNwYXduU3BhcmtCdXJzdChjeCAtIDEyMCwgY3ksIFBBTEVUVEUuYW1iZXJCcmlnaHQsIDEyKTtcbiAgICB0aGlzLnNwYXduU3BhcmtCdXJzdChjeCArIDEyMCwgY3ksIFBBTEVUVEUuYW1iZXJCcmlnaHQsIDEyKTtcbiAgICB0aGlzLnNwYXduU3BhcmtCdXJzdChjeCwgY3ksIDB4ZmZmZmZmLCAxMCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtCdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0wLjMsIDAuMyk7XG4gICAgICBjb25zdCBzcGVlZCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigzNSwgMTEwKTtcbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkLmltYWdlKHgsIHksICdzcGFya19kb3QnKS5zZXRUaW50KGNvbG9yKS5zZXRTY2FsZShQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4zNSwgMC44NSkpO1xuICAgICAgdGhpcy5meExheWVyLmFkZChkb3QpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZG90LFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDEyLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMSxcbiAgICAgICAgZHVyYXRpb246IFBoYXNlci5NYXRoLkJldHdlZW4oMzQwLCA1NjApLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGRvdC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduR29sZGVuQ29uZmV0dGkoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbG9ycyA9IFtQQUxFVFRFLmFtYmVyQnJpZ2h0LCBQQUxFVFRFLmFtYmVyLCBQQUxFVFRFLmNyZWFtLCBQQUxFVFRFLmNyaW1zb25dO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzY7IGkrKykge1xuICAgICAgY29uc3Qgc3RhcnRYID0gUGhhc2VyLk1hdGguQmV0d2Vlbih3ICogMC4xNSwgdyAqIDAuODUpO1xuICAgICAgY29uc3Qgc3RhcnRZID0gUGhhc2VyLk1hdGguQmV0d2VlbigtMjAsIGggKiAwLjI1KTtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKHN0YXJ0WCwgc3RhcnRZLCBQaGFzZXIuTWF0aC5CZXR3ZWVuKDgsIDE0KSwgUGhhc2VyLk1hdGguQmV0d2Vlbig1LCA5KSwgY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSlcbiAgICAgICAgLnNldEFuZ2xlKFBoYXNlci5NYXRoLkJldHdlZW4oMCwgMzYwKSk7XG4gICAgICB0aGlzLmZ4TGF5ZXIuYWRkKHJlY3QpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcmVjdCxcbiAgICAgICAgeDogc3RhcnRYICsgUGhhc2VyLk1hdGguQmV0d2VlbigtOTAsIDkwKSxcbiAgICAgICAgeTogaCArIDMwLFxuICAgICAgICBhbmdsZTogcmVjdC5hbmdsZSArIFBoYXNlci5NYXRoLkJldHdlZW4oMTgwLCA1NDApLFxuICAgICAgICBhbHBoYTogMC4yLFxuICAgICAgICBkdXJhdGlvbjogUGhhc2VyLk1hdGguQmV0d2VlbigxMTAwLCAxOTAwKSxcbiAgICAgICAgZGVsYXk6IFBoYXNlci5NYXRoLkJldHdlZW4oMCwgNDAwKSxcbiAgICAgICAgZWFzZTogJ1NpbmUuZWFzZUluJyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcmVjdC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICAvLyBcdTI1MDBcdTI1MDBcdTI1MDAgVElUTEUsIEdPTERFTiBFRElUSU9OICYgUlVMRVMgT1ZFUkxBWVMgXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlT3ZlcmxheSh3OiBudW1iZXIsIGg6IG51bWJlciwgaXNDb21wYWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZGltID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgUEFMRVRURS5pbmssIDAuNDIpO1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDMyLCBpc0NvbXBhY3QgPyA1NjAgOiA2NjApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oaCAtIDI0LCBpc0NvbXBhY3QgPyAzMzAgOiA0NDApO1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcblxuICAgIGNvbnN0IGNhcmRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2FyZEJnLmZpbGxTdHlsZShQQUxFVFRFLmluaywgMC40Mik7XG4gICAgY2FyZEJnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiArIDYsIGN5IC0gY2FyZEggLyAyICsgOCwgY2FyZFcsIGNhcmRILCAxMik7XG4gICAgY2FyZEJnLmZpbGxTdHlsZShQQUxFVFRFLmNyZWFtLCAwLjk5KTtcbiAgICBjYXJkQmcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxMik7XG4gICAgY2FyZEJnLmxpbmVTdHlsZSg0LCBQQUxFVFRFLmluaywgMSk7XG4gICAgY2FyZEJnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxMik7XG4gICAgY2FyZEJnLmxpbmVTdHlsZSgyLCBQQUxFVFRFLmFtYmVyLCAxKTtcbiAgICBjYXJkQmcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIgKyA4LCBjeSAtIGNhcmRIIC8gMiArIDgsIGNhcmRXIC0gMTYsIGNhcmRIIC0gMTYsIDgpO1xuXG4gICAgLy8gVG9wIG1hc3RoZWFkIGJhbm5lclxuICAgIGNvbnN0IGtpY2tlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBjYXJkSCAvIDIgKyAoaXNDb21wYWN0ID8gMjYgOiAzNCksICdUSEUgREFJTFkgQ0xBUklUWSBcdTAwQjcgVFlQRVNFVFRJTkcgREVTSycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6IFBBTEVUVEUuY3JpbXNvblN0cixcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBjYXJkSCAvIDIgKyAoaXNDb21wYWN0ID8gNTggOiA3NCksICdIRUFETElORSBIWVBIRU4gU1RVRElPJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcyOHB4JyA6ICc0MHB4JyxcbiAgICAgICAgY29sb3I6IFBBTEVUVEUuaW5rU3RyLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIC8vIERlY29yYXRpdmUgcnVsZSBsaW5lXG4gICAgY2FyZEJnLmxpbmVTdHlsZSgyLCBQQUxFVFRFLmluaywgMC44NSk7XG4gICAgY2FyZEJnLmxpbmVCZXR3ZWVuKGN4IC0gY2FyZFcgKiAwLjQsIGN5IC0gY2FyZEggLyAyICsgKGlzQ29tcGFjdCA/IDgwIDogMTA0KSwgY3ggKyBjYXJkVyAqIDAuNCwgY3kgLSBjYXJkSCAvIDIgKyAoaXNDb21wYWN0ID8gODAgOiAxMDQpKTtcblxuICAgIC8vIE1pbmkgdGVhc2VyOiBzaGFya19jbGVhciB2cyBzaGFya19hYnN1cmQgc2lkZS1ieS1zaWRlIVxuICAgIGNvbnN0IHRodW1iWSA9IGN5IC0gKGlzQ29tcGFjdCA/IDEwIDogOCk7XG4gICAgY29uc3QgdGh1bWJIID0gaXNDb21wYWN0ID8gOTYgOiAxMzg7XG4gICAgY29uc3QgdGh1bWJXID0gTWF0aC5yb3VuZCh0aHVtYkggKiAoNCAvIDMpKTtcbiAgICBjb25zdCB0aHVtYkdhcCA9IGlzQ29tcGFjdCA/IDI2IDogMzY7XG5cbiAgICBjb25zdCBsZWZ0VGh1bWIgPSB0aGlzLmFkZC5pbWFnZShjeCAtIHRodW1iVyAvIDIgLSB0aHVtYkdhcCAvIDIsIHRodW1iWSwgJ2NvbWljX3NoYXJrX2Fic3VyZCcpO1xuICAgIGxlZnRUaHVtYi5zZXREaXNwbGF5U2l6ZSh0aHVtYlcsIHRodW1iSCk7XG4gICAgY29uc3QgcmlnaHRUaHVtYiA9IHRoaXMuYWRkLmltYWdlKGN4ICsgdGh1bWJXIC8gMiArIHRodW1iR2FwIC8gMiwgdGh1bWJZLCAnY29taWNfc2hhcmtfY2xlYXInKTtcbiAgICByaWdodFRodW1iLnNldERpc3BsYXlTaXplKHRodW1iVywgdGh1bWJIKTtcblxuICAgIGNhcmRCZy5saW5lU3R5bGUoMiwgUEFMRVRURS5jcmltc29uLCAxKTtcbiAgICBjYXJkQmcuc3Ryb2tlUmVjdChsZWZ0VGh1bWIueCAtIHRodW1iVyAvIDIsIGxlZnRUaHVtYi55IC0gdGh1bWJIIC8gMiwgdGh1bWJXLCB0aHVtYkgpO1xuICAgIGNhcmRCZy5saW5lU3R5bGUoMiwgUEFMRVRURS5lbWVyYWxkLCAxKTtcbiAgICBjYXJkQmcuc3Ryb2tlUmVjdChyaWdodFRodW1iLnggLSB0aHVtYlcgLyAyLCByaWdodFRodW1iLnkgLSB0aHVtYkggLyAyLCB0aHVtYlcsIHRodW1iSCk7XG5cbiAgICBjb25zdCBsZWZ0TGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGxlZnRUaHVtYi54LCB0aHVtYlkgKyB0aHVtYkggLyAyICsgMTIsICdcIm1hbiBlYXRpbmcgc2hhcmtcIicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6IFBBTEVUVEUuY3JpbXNvblN0cixcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCByaWdodExibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChyaWdodFRodW1iLngsIHRodW1iWSArIHRodW1iSCAvIDIgKyAxMiwgJ1wibWFuLWVhdGluZyBzaGFya1wiJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzExcHgnIDogJzEycHgnLFxuICAgICAgICBjb2xvcjogUEFMRVRURS5lbWVyYWxkU3RyLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IHZzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgdGh1bWJZLCAnVlMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiBQQUxFVFRFLmlua1N0cixcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBTdWJ0aXRsZSBwcmVtaXNlXG4gICAgY29uc3QgcHJlbWlzZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIHRodW1iWSArIHRodW1iSCAvIDIgKyAoaXNDb21wYWN0ID8gMzQgOiA0MiksXG4gICAgICAgICdTbmFwIGh5cGhlbnMgYmVmb3JlIG5vdW5zIFx1MDBCNyBEZXRhY2ggYWZ0ZXIgbm91bnMgJiAtbHkgYWR2ZXJicycsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzE0cHgnIDogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiBQQUxFVFRFLmlua1N0cixcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgLy8gQmlnIFNUQVJUIFNISUZUIGJ1dHRvblxuICAgIGNvbnN0IHN0YXJ0QnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbihcbiAgICAgIGN4LFxuICAgICAgY3kgKyBjYXJkSCAvIDIgLSAoaXNDb21wYWN0ID8gMzYgOiA0NiksXG4gICAgICBpc0NvbXBhY3QgPyAyMjAgOiAyNjAsXG4gICAgICBpc0NvbXBhY3QgPyA0NiA6IDU0LFxuICAgICAgJ1NUQVJUIFNISUZUJyxcbiAgICAgIFBBTEVUVEUuYW1iZXJCcmlnaHQsXG4gICAgICBQQUxFVFRFLmluayxcbiAgICAgIFBBTEVUVEUuaW5rU3RyLFxuICAgICAgaXNDb21wYWN0ID8gJzE2cHgnIDogJzE4cHgnLFxuICAgICAgKCkgPT4gdGhpcy5zdGFydFNoaWZ0KClcbiAgICApO1xuXG4gICAgLy8gR29sZCBzZWFsIGFjY2VudCBpbiB0b3AtcmlnaHQgY29ybmVyIG9mIGNhcmRcbiAgICBjb25zdCBzZWFsID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShjeCArIGNhcmRXIC8gMiAtIDIyLCBjeSAtIGNhcmRIIC8gMiArIDI0LCAnZ29sZF9zZWFsJylcbiAgICAgIC5zZXRTY2FsZShpc0NvbXBhY3QgPyAwLjI0IDogMC4zKVxuICAgICAgLnNldEFuZ2xlKDEyKTtcblxuICAgIHRoaXMub3ZlcmxheUxheWVyLmFkZChbXG4gICAgICBkaW0sXG4gICAgICBjYXJkQmcsXG4gICAgICBraWNrZXIsXG4gICAgICB0aXRsZSxcbiAgICAgIGxlZnRUaHVtYixcbiAgICAgIHJpZ2h0VGh1bWIsXG4gICAgICBsZWZ0TGJsLFxuICAgICAgcmlnaHRMYmwsXG4gICAgICB2c1RleHQsXG4gICAgICBwcmVtaXNlLFxuICAgICAgc3RhcnRCdG4uY29udGFpbmVyLFxuICAgICAgc2VhbCxcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRHb2xkZW5PdmVybGF5KHc6IG51bWJlciwgaDogbnVtYmVyLCBpc0NvbXBhY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBkaW0gPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCBQQUxFVFRFLmluaywgMC41NSk7XG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3IC0gMzIsIGlzQ29tcGFjdCA/IDUwMCA6IDU4MCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihoIC0gMjQsIGlzQ29tcGFjdCA/IDMwMCA6IDM4MCk7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuXG4gICAgY29uc3QgcCA9IHRoaXMuY3VycmVudFB1enpsZSgpO1xuICAgIGNvbnN0IGlzRmluYWwgPSB0aGlzLnB1enpsZUluZGV4ID49IFBVWlpMRVMubGVuZ3RoIC0gMTtcblxuICAgIGNvbnN0IGNhcmRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2FyZEJnLmZpbGxTdHlsZShQQUxFVFRFLmluaywgMC40NSk7XG4gICAgY2FyZEJnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiArIDYsIGN5IC0gY2FyZEggLyAyICsgOCwgY2FyZFcsIGNhcmRILCAxMik7XG4gICAgY2FyZEJnLmZpbGxTdHlsZSgweGZmZjhkZiwgMC45OSk7XG4gICAgY2FyZEJnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTIpO1xuICAgIGNhcmRCZy5saW5lU3R5bGUoNSwgUEFMRVRURS5hbWJlckJyaWdodCwgMSk7XG4gICAgY2FyZEJnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxMik7XG4gICAgY2FyZEJnLmxpbmVTdHlsZSgyLjUsIFBBTEVUVEUuaW5rLCAxKTtcbiAgICBjYXJkQmcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIgKyA4LCBjeSAtIGNhcmRIIC8gMiArIDgsIGNhcmRXIC0gMTYsIGNhcmRIIC0gMTYsIDgpO1xuXG4gICAgY29uc3Qgc2VhbCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoY3gsIGN5IC0gY2FyZEggLyAyICsgKGlzQ29tcGFjdCA/IDU0IDogNzApLCAnZ29sZF9zZWFsJylcbiAgICAgIC5zZXRTY2FsZShpc0NvbXBhY3QgPyAwLjM0IDogMC40NCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogc2VhbCxcbiAgICAgIGFuZ2xlOiB7IGZyb206IC02LCB0bzogNiB9LFxuICAgICAgZHVyYXRpb246IDE0MDAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgfSk7XG5cbiAgICBjb25zdCBoZWFkbGluZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIGN5IC0gKGlzQ29tcGFjdCA/IDE4IDogMTYpLFxuICAgICAgICBpc0ZpbmFsID8gJ0FMTCBFRElUSU9OUyBHT0xERU4hJyA6ICdHT0xERU4gRURJVElPTiBQUklOVEVEIScsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzI2cHgnIDogJzM0cHgnLFxuICAgICAgICAgIGNvbG9yOiBQQUxFVFRFLmlua1N0cixcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSArIChpc0NvbXBhY3QgPyAxNCA6IDIyKSxcbiAgICAgICAgYCR7RURJVElPTl9USVRMRVNbcC5lZGl0aW9uXX0gXHUyMDE0IEZyb250IHBhZ2Ugc2hpbmVzIGluIGdvbGQgaW5rIWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnLFxuICAgICAgICAgIGNvbG9yOiBQQUxFVFRFLm11dGVkU3RyLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY2FyZFcgLSA0OCB9LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IHN0YXRzID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBjeCxcbiAgICAgICAgY3kgKyAoaXNDb21wYWN0ID8gNDYgOiA2MiksXG4gICAgICAgIGBTQ09SRTogJHt0aGlzLnNjb3JlfSAgIFx1MDBCNyAgIEJFU1Q6ICR7TWF0aC5tYXgodGhpcy5zYXZlLmhpZ2hTY29yZSwgdGhpcy5zY29yZSl9ICAgXHUwMEI3ICAgU1RSRUFLOiBcdTAwRDcke3RoaXMuc3RyZWFrfWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6IFBBTEVUVEUuZW1lcmFsZFN0cixcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBuZXh0QnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbihcbiAgICAgIGN4LFxuICAgICAgY3kgKyBjYXJkSCAvIDIgLSAoaXNDb21wYWN0ID8gMzggOiA0OCksXG4gICAgICBpc0NvbXBhY3QgPyAyMjAgOiAyNTAsXG4gICAgICBpc0NvbXBhY3QgPyA0NiA6IDUyLFxuICAgICAgaXNGaW5hbCA/ICdQTEFZIEFHQUlOJyA6ICdORVhUIEVESVRJT04gXHUyMTkyJyxcbiAgICAgIFBBTEVUVEUuYW1iZXJCcmlnaHQsXG4gICAgICBQQUxFVFRFLmluayxcbiAgICAgIFBBTEVUVEUuaW5rU3RyLFxuICAgICAgaXNDb21wYWN0ID8gJzE1cHgnIDogJzE3cHgnLFxuICAgICAgKCkgPT4gdGhpcy5hZHZhbmNlQWZ0ZXJHb2xkZW4oKVxuICAgICk7XG5cbiAgICB0aGlzLm92ZXJsYXlMYXllci5hZGQoW2RpbSwgY2FyZEJnLCBzZWFsLCBoZWFkbGluZSwgc3ViLCBzdGF0cywgbmV4dEJ0bi5jb250YWluZXJdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRSdWxlc01vZGFsKHc6IG51bWJlciwgaDogbnVtYmVyLCBpc0NvbXBhY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBkaW0gPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIFBBTEVUVEUuaW5rLCAwLjU1KVxuICAgICAgLnNldEludGVyYWN0aXZlKCk7XG4gICAgZGltLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMudG9nZ2xlUnVsZXMoZmFsc2UpKTtcblxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDMyLCA1NDApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oaCAtIDMyLCBpc0NvbXBhY3QgPyAyOTAgOiAzNDApO1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcblxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoUEFMRVRURS5jcmVhbSwgMC45OSk7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxMCk7XG4gICAgYmcubGluZVN0eWxlKDMuNSwgUEFMRVRURS5pbmssIDEpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxMCk7XG5cbiAgICBjb25zdCBoZHIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gY2FyZEggLyAyICsgMjgsICdDT1BZLURFU0sgSFlQSEVOIFJVTEVTIChHOVx1MjAxM0cxMiknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiBQQUxFVFRFLmNyaW1zb25TdHIsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgYm9keSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3ggLSBjYXJkVyAvIDIgKyAyNCxcbiAgICAgICAgY3kgLSBjYXJkSCAvIDIgKyA1NixcbiAgICAgICAgJzEuIEJFRk9SRSBBIE5PVU4gXHUyMTkyIEhZUEhFTkFURVxcbicgK1xuICAgICAgICAgICcgICBcImEgbWFuLWVhdGluZyBzaGFya1wiIFx1MDBCNyBcImEgdHdlbnR5LXN0b3J5IHRvd2VyXCJcXG5cXG4nICtcbiAgICAgICAgICAnMi4gQUZURVIgQSBOT1VOIFx1MjE5MiBOTyBIWVBIRU5cXG4nICtcbiAgICAgICAgICAnICAgXCJ0aGUgYXV0aG9yIGlzIHdlbGwga25vd25cIiBcdTAwQjcgXCJ0aGUgdHJhaW4gd2FzIGZhc3QgbW92aW5nXCJcXG5cXG4nICtcbiAgICAgICAgICAnMy4gLUxZIEFEVkVSQlMgXHUyMTkyIE5FVkVSIEhZUEhFTkFURVxcbicgK1xuICAgICAgICAgICcgICBcImEgaGlnaGx5IHRyYWluZWQgY2hlZlwiIFx1MDBCNyBcImEgYnJpZ2h0bHkgbGl0IGhhbGxcIicsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzE0cHgnIDogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiBQQUxFVFRFLmlua1N0cixcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogNCxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY2FyZFcgLSA0OCB9LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgY29uc3QgY2xvc2VCdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKFxuICAgICAgY3gsXG4gICAgICBjeSArIGNhcmRIIC8gMiAtIDM0LFxuICAgICAgMTQwLFxuICAgICAgNDQsXG4gICAgICAnR09UIElUJyxcbiAgICAgIFBBTEVUVEUuYW1iZXJCcmlnaHQsXG4gICAgICBQQUxFVFRFLmluayxcbiAgICAgIFBBTEVUVEUuaW5rU3RyLFxuICAgICAgJzE0cHgnLFxuICAgICAgKCkgPT4gdGhpcy50b2dnbGVSdWxlcyhmYWxzZSlcbiAgICApO1xuXG4gICAgdGhpcy5ydWxlc0xheWVyLmFkZChbZGltLCBiZywgaGRyLCBib2R5LCBjbG9zZUJ0bi5jb250YWluZXJdKTtcbiAgfVxuXG4gIC8vIFx1MjUwMFx1MjUwMFx1MjUwMCBIRUxQRVI6IFRBQ1RJTEUgTkVXU1BBUEVSIEJVVFRPTiBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcblxuICBwcml2YXRlIG1ha2VQaWxsQnV0dG9uKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgc3Ryb2tlQ29sb3I6IG51bWJlcixcbiAgICB0ZXh0Q29sb3I6IHN0cmluZyxcbiAgICBmb250U2l6ZTogc3RyaW5nLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWRcbiAgKTogeyBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7IGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB9IHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZy5maWxsU3R5bGUoUEFMRVRURS5pbmssIDAuMyk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyICsgMiwgLWggLyAyICsgMywgdywgaCwgNyk7XG4gICAgZy5maWxsU3R5bGUoZmlsbENvbG9yLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgNyk7XG4gICAgZy5saW5lU3R5bGUoMi41LCBzdHJva2VDb2xvciwgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgNyk7XG5cbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplLFxuICAgICAgICBjb2xvcjogdGV4dENvbG9yLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIE1hdGgubWF4KHcsIDQ0KSwgTWF0aC5tYXgoaCwgNDQpLCAweDAwMDAwMCwgMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgY29udGFpbmVyLnNldFNjYWxlKDAuOTUpO1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDkwLCAoKSA9PiBjb250YWluZXIuc2V0U2NhbGUoMSkpO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLmFkZChbZywgbGFiZWwsIGhpdF0pO1xuICAgIHJldHVybiB7IGNvbnRhaW5lciwgbGFiZWwgfTtcbiAgfVxuXG4gIC8vIFx1MjUwMFx1MjUwMFx1MjUwMCBERVRFUk1JTklTVElDIFNJTVVMQVRJT04gJiBXSU5ET1cuR0FNRSBIQU5ETEUgXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkU2ltICs9IGRlbHRhIC8gMTAwMDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQdXp6bGUoKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGVkaXRpb246IHAuZWRpdGlvbixcbiAgICAgIHB1enpsZUluZGV4OiB0aGlzLnB1enpsZUluZGV4LFxuICAgICAgdG90YWxQdXp6bGVzOiBQVVpaTEVTLmxlbmd0aCxcbiAgICAgIHNsb3RzOiBbLi4udGhpcy5zbG90VmFsdWVzXSxcbiAgICAgIGxhc3RSZXN1bHQ6IHRoaXMubGFzdFJlc3VsdCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuc2NhbGUud2lkdGggLyAyKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnNjYWxlLmhlaWdodCAvIDIpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjZW5lUmVmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzY2VuZVJlZi5nZXRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3QgbXMgPSBNYXRoLm1heCgwLCBzZWNvbmRzICogMTAwMCk7XG4gICAgICAgIHNjZW5lUmVmLmVsYXBzZWRTaW0gKz0gc2Vjb25kcztcbiAgICAgICAgc2NlbmVSZWYudGltZS51cGRhdGUoc2NlbmVSZWYudGltZS5ub3cgKyBtcywgbXMpO1xuICAgICAgICBzY2VuZVJlZi50d2VlbnMudXBkYXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lUmVmLnNjZW5lLnBhdXNlKCk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzY2VuZVJlZi5zY2VuZS5yZXN1bWUoKTtcbiAgICAgIH0sXG4gICAgICB0b2dnbGVTbG90KHNsb3RJZHg6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBzY2VuZVJlZi50b2dnbGVTbG90KHNsb3RJZHgpO1xuICAgICAgfSxcbiAgICAgIHN1Ym1pdEhlYWRsaW5lKCk6IHZvaWQge1xuICAgICAgICBzY2VuZVJlZi5zdWJtaXRIZWFkbGluZSgpO1xuICAgICAgfSxcbiAgICAgIHJlcXVlc3RIaW50KCk6IHZvaWQge1xuICAgICAgICBzY2VuZVJlZi5yZXF1ZXN0SGludCgpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0U2hpZnQoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lUmVmLnN0YXJ0U2hpZnQoKTtcbiAgICAgIH0sXG4gICAgICBuZXh0UHV6emxlKCk6IHZvaWQge1xuICAgICAgICBzY2VuZVJlZi5uZXh0UHV6emxlKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEhlYWRsaW5lUHV6emxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBFRElUSU9OX1RJVExFUzogUmVjb3JkPG51bWJlciwgc3RyaW5nPiA9IHtcbiAgMTogJ0VkaXRpb24gSTogQmVmb3JlIHZzLiBBZnRlcicsXG4gIDI6ICdFZGl0aW9uIElJOiBUaGUgLWx5IEFkdmVyYiBUcmFwJyxcbiAgMzogJ0VkaXRpb24gSUlJOiBBbWJpZ3VpdHkgTWFzdGVycycsXG59O1xuXG5leHBvcnQgY29uc3QgUFVaWkxFUzogSGVhZGxpbmVQdXp6bGVbXSA9IFtcbiAgLy8gXHUyNTAwXHUyNTAwXHUyNTAwIEVESVRJT04gSTogQ29tcG91bmQgTW9kaWZpZXJzIEJlZm9yZSB2cy4gQWZ0ZXIgTm91bnMgXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXG4gIHtcbiAgICBpZDogJ3NoYXJrJyxcbiAgICBlZGl0aW9uOiAxLFxuICAgIGVkaXRpb25UaXRsZTogRURJVElPTl9USVRMRVNbMV0sXG4gICAgaGVhZGxpbmVOdW1iZXI6IDEsXG4gICAgd29yZHM6IFsnQScsICdtYW4nLCAnZWF0aW5nJywgJ3NoYXJrJywgJ3Nwb3R0ZWQnLCAnb2ZmJywgJ3BpZXInXSxcbiAgICBzbG90czogW1xuICAgICAge1xuICAgICAgICBhZnRlcldvcmRJbmRleDogMSwgLy8gbWFuIF8gZWF0aW5nXG4gICAgICAgIGluaXRpYWxIeXBoZW46IGZhbHNlLFxuICAgICAgICB0YXJnZXRIeXBoZW46IHRydWUsXG4gICAgICAgIHJ1bGVUYWc6ICdiZWZvcmUtbm91bicsXG4gICAgICAgIGhpbnRMYWJlbDogJ1NOQVAgSFlQSEVOJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGFmdGVyV29yZEluZGV4OiAyLCAvLyBlYXRpbmcgXyBzaGFya1xuICAgICAgICBpbml0aWFsSHlwaGVuOiBmYWxzZSxcbiAgICAgICAgdGFyZ2V0SHlwaGVuOiBmYWxzZSxcbiAgICAgICAgcnVsZVRhZzogJ2JlZm9yZS1ub3VuJyxcbiAgICAgICAgaGludExhYmVsOiAnS0VFUCBPUEVOJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjbGVhckNvbWljS2V5OiAnY29taWNfc2hhcmtfY2xlYXInLFxuICAgIGFic3VyZENvbWljS2V5OiAnY29taWNfc2hhcmtfYWJzdXJkJyxcbiAgICBjbGVhckNhcHRpb246ICdDbGVhcjogQSBmZXJvY2lvdXMgc2hhcmsgdGhhdCBlYXRzIGh1bWFucyEnLFxuICAgIGFic3VyZENhcHRpb246ICdMaXRlcmFsOiBBIGNoZWVyZnVsIG1hbiBkaW5pbmcgb24gc2hhcmsgZm9yIGx1bmNoIScsXG4gICAgYmFja2ZpcmVIZWFkbGluZTogJ1dBSVRcdTIwMTRBIEdVWSBJUyBFQVRJTkcgQSBTSEFSSz8hJyxcbiAgICBydWxlU3VtbWFyeTogJ0h5cGhlbmF0ZSBjb21wb3VuZCBtb2RpZmllcnMgQkVGT1JFIGEgbm91biAoXCJtYW4tZWF0aW5nIHNoYXJrXCIpLCBuZXZlciBhdHRhY2ggdGhlIGh5cGhlbiB0byB0aGUgbm91biBpdHNlbGYuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXV0aG9yJyxcbiAgICBlZGl0aW9uOiAxLFxuICAgIGVkaXRpb25UaXRsZTogRURJVElPTl9USVRMRVNbMV0sXG4gICAgaGVhZGxpbmVOdW1iZXI6IDIsXG4gICAgd29yZHM6IFsnVGhlJywgJ2ZhbW91cycsICdhdXRob3InLCAnaXMnLCAnd2VsbCcsICdrbm93biddLFxuICAgIHNsb3RzOiBbXG4gICAgICB7XG4gICAgICAgIGFmdGVyV29yZEluZGV4OiA0LCAvLyB3ZWxsIF8ga25vd25cbiAgICAgICAgaW5pdGlhbEh5cGhlbjogdHJ1ZSxcbiAgICAgICAgdGFyZ2V0SHlwaGVuOiBmYWxzZSxcbiAgICAgICAgcnVsZVRhZzogJ2FmdGVyLW5vdW4nLFxuICAgICAgICBoaW50TGFiZWw6ICdERVRBQ0ghJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjbGVhckNvbWljS2V5OiAnY29taWNfYXV0aG9yX2NsZWFyJyxcbiAgICBhYnN1cmRDb21pY0tleTogJ2NvbWljX2F1dGhvcl9hYnN1cmQnLFxuICAgIGNsZWFyQ2FwdGlvbjogJ0NsZWFyOiBBIGNlbGVicmF0ZWQgYXV0aG9yIGdyZWV0aW5nIGxveWFsIHJlYWRlcnMhJyxcbiAgICBhYnN1cmRDYXB0aW9uOiAnQmFja2ZpcmU6IEV4dHJhIGh5cGhlbiBjaGFpbnMgdGFuZ2xlIHRoZSBkZXNrIGFmdGVyIHRoZSBub3VuIScsXG4gICAgYmFja2ZpcmVIZWFkbGluZTogJ1NOQUdHRUQhIE5PIEhZUEhFTiBBRlRFUiBUSEUgTk9VTiEnLFxuICAgIHJ1bGVTdW1tYXJ5OiAnV2hlbiBhIGNvbXBvdW5kIG1vZGlmaWVyIGNvbWVzIEFGVEVSIHRoZSBub3VuIChcImF1dGhvciBpcyB3ZWxsIGtub3duXCIpLCBsZWF2ZSBpdCBvcGVuXHUyMDE0bm8gaHlwaGVuIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Rvd2VyJyxcbiAgICBlZGl0aW9uOiAxLFxuICAgIGVkaXRpb25UaXRsZTogRURJVElPTl9USVRMRVNbMV0sXG4gICAgaGVhZGxpbmVOdW1iZXI6IDMsXG4gICAgd29yZHM6IFsnQ2l0eScsICd1bnZlaWxzJywgJ3R3ZW50eScsICdzdG9yeScsICdnbGFzcycsICd0b3dlciddLFxuICAgIHNsb3RzOiBbXG4gICAgICB7XG4gICAgICAgIGFmdGVyV29yZEluZGV4OiAyLCAvLyB0d2VudHkgXyBzdG9yeVxuICAgICAgICBpbml0aWFsSHlwaGVuOiBmYWxzZSxcbiAgICAgICAgdGFyZ2V0SHlwaGVuOiB0cnVlLFxuICAgICAgICBydWxlVGFnOiAnYmVmb3JlLW5vdW4nLFxuICAgICAgICBoaW50TGFiZWw6ICdTTkFQIEhZUEhFTicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY2xlYXJDb21pY0tleTogJ2NvbWljX3Rvd2VyX2NsZWFyJyxcbiAgICBhYnN1cmRDb21pY0tleTogJ2NvbWljX3Rvd2VyX2Fic3VyZCcsXG4gICAgY2xlYXJDYXB0aW9uOiAnQ2xlYXI6IEEgZ2xlYW1pbmcgMjAtZmxvb3IgZ2xhc3Mgc2t5c2NyYXBlciEnLFxuICAgIGFic3VyZENhcHRpb246ICdMaXRlcmFsOiBBIHdvYmJsaW5nIHN0YWNrIG9mIHR3ZW50eSBmYWlyeS10YWxlIHN0b3J5Ym9va3MhJyxcbiAgICBiYWNrZmlyZUhlYWRsaW5lOiAnV0hPQVx1MjAxNFRXRU5UWSBTVEFDS0VEIFNUT1JZQk9PS1M/IScsXG4gICAgcnVsZVN1bW1hcnk6ICdOdW1iZXIgKyBub3VuIG1vZGlmaWVycyBCRUZPUkUgYSBub3VuIChcInR3ZW50eS1zdG9yeSB0b3dlclwiKSBqb2luIHdpdGggYSBoeXBoZW4gdG8gZm9ybSBvbmUgdW5pdC4nLFxuICB9LFxuXG4gIC8vIFx1MjUwMFx1MjUwMFx1MjUwMCBFRElUSU9OIElJOiBUaGUgXCItbHlcIiBBZHZlcmIgVHJhcCBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcbiAge1xuICAgIGlkOiAnY2hlZicsXG4gICAgZWRpdGlvbjogMixcbiAgICBlZGl0aW9uVGl0bGU6IEVESVRJT05fVElUTEVTWzJdLFxuICAgIGhlYWRsaW5lTnVtYmVyOiAxLFxuICAgIHdvcmRzOiBbJ0xvY2FsJywgJ2RpbmVyJywgJ2hpcmVzJywgJ2hpZ2hseScsICd0cmFpbmVkJywgJ2NoZWYnXSxcbiAgICBzbG90czogW1xuICAgICAge1xuICAgICAgICBhZnRlcldvcmRJbmRleDogMywgLy8gaGlnaGx5IF8gdHJhaW5lZFxuICAgICAgICBpbml0aWFsSHlwaGVuOiB0cnVlLFxuICAgICAgICB0YXJnZXRIeXBoZW46IGZhbHNlLFxuICAgICAgICBydWxlVGFnOiAnbHktYWR2ZXJiJyxcbiAgICAgICAgaGludExhYmVsOiAnLUxZOiBERVRBQ0ghJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjbGVhckNvbWljS2V5OiAnY29taWNfY2hlZl9jbGVhcicsXG4gICAgYWJzdXJkQ29taWNLZXk6ICdjb21pY19jaGVmX2Fic3VyZCcsXG4gICAgY2xlYXJDYXB0aW9uOiAnQ2xlYXI6IEEgc2tpbGxlZCBtYXN0ZXIgY2hlZiB0b3NzaW5nIGdvdXJtZXQgY3Vpc2luZSEnLFxuICAgIGFic3VyZENhcHRpb246ICdBbGFybTogXCItbHlcIiBoeXBoZW4gcHV0cyBhIHRveSB0cmFpbiBvbiB0aGUgY2hlZlxcJ3MgaGVhZCEnLFxuICAgIGJhY2tmaXJlSGVhZGxpbmU6ICctTFkgQUxBUk0hIE5FVkVSIEhZUEhFTkFURSAtTFkgQURWRVJCUyEnLFxuICAgIHJ1bGVTdW1tYXJ5OiAnQWR2ZXJicyBlbmRpbmcgaW4gXCItbHlcIiAoXCJoaWdobHkgdHJhaW5lZFwiKSBhcmUgYWxyZWFkeSB1bm1pc3Rha2FibHkgYWR2ZXJic1x1MjAxNE5FVkVSIGh5cGhlbmF0ZSB0aGVtIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ211c2V1bScsXG4gICAgZWRpdGlvbjogMixcbiAgICBlZGl0aW9uVGl0bGU6IEVESVRJT05fVElUTEVTWzJdLFxuICAgIGhlYWRsaW5lTnVtYmVyOiAyLFxuICAgIHdvcmRzOiBbJ011c2V1bScsICdvcGVucycsICdicmlnaHRseScsICdsaXQnLCAnZm9zc2lsJywgJ2hhbGwnXSxcbiAgICBzbG90czogW1xuICAgICAge1xuICAgICAgICBhZnRlcldvcmRJbmRleDogMiwgLy8gYnJpZ2h0bHkgXyBsaXRcbiAgICAgICAgaW5pdGlhbEh5cGhlbjogdHJ1ZSxcbiAgICAgICAgdGFyZ2V0SHlwaGVuOiBmYWxzZSxcbiAgICAgICAgcnVsZVRhZzogJ2x5LWFkdmVyYicsXG4gICAgICAgIGhpbnRMYWJlbDogJy1MWTogREVUQUNIIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY2xlYXJDb21pY0tleTogJ2NvbWljX211c2V1bV9jbGVhcicsXG4gICAgYWJzdXJkQ29taWNLZXk6ICdjb21pY19tdXNldW1fYWJzdXJkJyxcbiAgICBjbGVhckNhcHRpb246ICdDbGVhcjogQSBzdW5saXQgbXVzZXVtIGdhbGxlcnkgc2hvd2Nhc2luZyBmb3NzaWxzIScsXG4gICAgYWJzdXJkQ2FwdGlvbjogJ0FsYXJtOiBNaXNwbGFjZWQgXCItbHlcIiBoeXBoZW4gb3ZlcmxvYWRzIHRoZSBzcG90bGlnaHQhJyxcbiAgICBiYWNrZmlyZUhlYWRsaW5lOiAnRlVTRSBCTE9XTiEgREVUQUNIIFRIRSAtTFkgSFlQSEVOIScsXG4gICAgcnVsZVN1bW1hcnk6ICdcIkJyaWdodGx5XCIgZW5kcyBpbiBcIi1seVwiLCBzbyBcImJyaWdodGx5IGxpdCBoYWxsXCIgc3RheXMgb3BlbiB3aXRoIHplcm8gaHlwaGVuLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ByZXNzJyxcbiAgICBlZGl0aW9uOiAyLFxuICAgIGVkaXRpb25UaXRsZTogRURJVElPTl9USVRMRVNbMl0sXG4gICAgaGVhZGxpbmVOdW1iZXI6IDMsXG4gICAgd29yZHM6IFsnRWRpdG9ycycsICdmaXgnLCAncG9vcmx5JywgJ3dyaXR0ZW4nLCAnZnJvbnQnLCAncGFnZScsICdkcmFmdCddLFxuICAgIHNsb3RzOiBbXG4gICAgICB7XG4gICAgICAgIGFmdGVyV29yZEluZGV4OiAyLCAvLyBwb29ybHkgXyB3cml0dGVuXG4gICAgICAgIGluaXRpYWxIeXBoZW46IHRydWUsXG4gICAgICAgIHRhcmdldEh5cGhlbjogZmFsc2UsXG4gICAgICAgIHJ1bGVUYWc6ICdseS1hZHZlcmInLFxuICAgICAgICBoaW50TGFiZWw6ICctTFk6IERFVEFDSCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgYWZ0ZXJXb3JkSW5kZXg6IDQsIC8vIGZyb250IF8gcGFnZVxuICAgICAgICBpbml0aWFsSHlwaGVuOiBmYWxzZSxcbiAgICAgICAgdGFyZ2V0SHlwaGVuOiB0cnVlLFxuICAgICAgICBydWxlVGFnOiAnYmVmb3JlLW5vdW4nLFxuICAgICAgICBoaW50TGFiZWw6ICdTTkFQIEhZUEhFTicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY2xlYXJDb21pY0tleTogJ2NvbWljX3ByZXNzX2NsZWFyJyxcbiAgICBhYnN1cmRDb21pY0tleTogJ2NvbWljX3ByZXNzX2Fic3VyZCcsXG4gICAgY2xlYXJDYXB0aW9uOiAnQ2xlYXI6IENyaXNwIGdvbGRlbiBmcm9udC1wYWdlIGVkaXRpb25zIHJvbGxpbmcgb2ZmIHRoZSBwcmVzcyEnLFxuICAgIGFic3VyZENhcHRpb246ICdCYWNrZmlyZTogVGFuZ2xlZCBkcmFmdCByaWJib25zIGphbSB0aGUgcm90YXJ5IHByZXNzIScsXG4gICAgYmFja2ZpcmVIZWFkbGluZTogJ1BSRVNTIEpBTSEgQ0hFQ0sgQk9USCBTTE9UUyEnLFxuICAgIHJ1bGVTdW1tYXJ5OiAnRHJvcCB0aGUgaHlwaGVuIGFmdGVyIFwiLWx5XCIgKFwicG9vcmx5IHdyaXR0ZW5cIiksIGFuZCBzbmFwIG9uZSBpbnRvIHRoZSBwcmUtbm91biBtb2RpZmllciAoXCJmcm9udC1wYWdlIGRyYWZ0XCIpLicsXG4gIH0sXG5cbiAgLy8gXHUyNTAwXHUyNTAwXHUyNTAwIEVESVRJT04gSUlJOiBBbWJpZ3VpdHkgTWFzdGVycyBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcbiAge1xuICAgIGlkOiAnb3duZXInLFxuICAgIGVkaXRpb246IDMsXG4gICAgZWRpdGlvblRpdGxlOiBFRElUSU9OX1RJVExFU1szXSxcbiAgICBoZWFkbGluZU51bWJlcjogMSxcbiAgICB3b3JkczogWydNYXlvcicsICdob25vcnMnLCAnc21hbGwnLCAnYnVzaW5lc3MnLCAnb3duZXInLCAndG9kYXknXSxcbiAgICBzbG90czogW1xuICAgICAge1xuICAgICAgICBhZnRlcldvcmRJbmRleDogMiwgLy8gc21hbGwgXyBidXNpbmVzc1xuICAgICAgICBpbml0aWFsSHlwaGVuOiBmYWxzZSxcbiAgICAgICAgdGFyZ2V0SHlwaGVuOiB0cnVlLFxuICAgICAgICBydWxlVGFnOiAnYmVmb3JlLW5vdW4nLFxuICAgICAgICBoaW50TGFiZWw6ICdTTkFQIEhZUEhFTicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBhZnRlcldvcmRJbmRleDogMywgLy8gYnVzaW5lc3MgXyBvd25lclxuICAgICAgICBpbml0aWFsSHlwaGVuOiBmYWxzZSxcbiAgICAgICAgdGFyZ2V0SHlwaGVuOiBmYWxzZSxcbiAgICAgICAgcnVsZVRhZzogJ2JlZm9yZS1ub3VuJyxcbiAgICAgICAgaGludExhYmVsOiAnS0VFUCBPUEVOJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjbGVhckNvbWljS2V5OiAnY29taWNfb3duZXJfY2xlYXInLFxuICAgIGFic3VyZENvbWljS2V5OiAnY29taWNfb3duZXJfYWJzdXJkJyxcbiAgICBjbGVhckNhcHRpb246ICdDbGVhcjogQSBwcm91ZCBvd25lciBvZiBhIGNvenkgbmVpZ2hib3Job29kIGJha2VyeSEnLFxuICAgIGFic3VyZENhcHRpb246ICdMaXRlcmFsOiBBIHRpbnkgNi1pbmNoIGJ1c2luZXNzbWFuIHN0YW5kaW5nIG9uIGEgY29mZmVlIG11ZyEnLFxuICAgIGJhY2tmaXJlSGVhZGxpbmU6ICdXQUlUXHUyMDE0QSBUSU5ZIFNJWC1JTkNIIEJVU0lORVNTTUFOPyEnLFxuICAgIHJ1bGVTdW1tYXJ5OiAnSHlwaGVuYXRlIFwic21hbGwtYnVzaW5lc3Mgb3duZXJcIiBzbyBcInNtYWxsXCIgbW9kaWZpZXMgXCJidXNpbmVzc1wiLCBub3QgdGhlIGhlaWdodCBvZiB0aGUgb3duZXIhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndHJhaW4nLFxuICAgIGVkaXRpb246IDMsXG4gICAgZWRpdGlvblRpdGxlOiBFRElUSU9OX1RJVExFU1szXSxcbiAgICBoZWFkbGluZU51bWJlcjogMixcbiAgICB3b3JkczogWydUaGUnLCAnZXhwcmVzcycsICd0cmFpbicsICd3YXMnLCAnZmFzdCcsICdtb3ZpbmcnLCAnYXQnLCAnZGF3biddLFxuICAgIHNsb3RzOiBbXG4gICAgICB7XG4gICAgICAgIGFmdGVyV29yZEluZGV4OiA0LCAvLyBmYXN0IF8gbW92aW5nXG4gICAgICAgIGluaXRpYWxIeXBoZW46IHRydWUsXG4gICAgICAgIHRhcmdldEh5cGhlbjogZmFsc2UsXG4gICAgICAgIHJ1bGVUYWc6ICdhZnRlci1ub3VuJyxcbiAgICAgICAgaGludExhYmVsOiAnREVUQUNIIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY2xlYXJDb21pY0tleTogJ2NvbWljX3RyYWluX2NsZWFyJyxcbiAgICBhYnN1cmRDb21pY0tleTogJ2NvbWljX3RyYWluX2Fic3VyZCcsXG4gICAgY2xlYXJDYXB0aW9uOiAnQ2xlYXI6IEEgc2xlZWsgZXhwcmVzcyB0cmFpbiBnbGlkaW5nIGFjcm9zcyB0aGUgYnJpZGdlIScsXG4gICAgYWJzdXJkQ2FwdGlvbjogJ0JhY2tmaXJlOiBBIHN0cmF5IGh5cGhlbiBiYXIgc25hZ3MgdGhlIGxvY29tb3RpdmUgdHJhY2tzIScsXG4gICAgYmFja2ZpcmVIZWFkbGluZTogJ1RSQUNLIFNOQUchIE1PRElGSUVSIEZPTExPV1MgVEhFIE5PVU4hJyxcbiAgICBydWxlU3VtbWFyeTogJ1wiRmFzdCBtb3ZpbmdcIiBjb21lcyBBRlRFUiB0aGUgbm91biAoXCJ0cmFpblwiKSwgc28gZGV0YWNoIHRoZSBoeXBoZW4uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2hhbXAnLFxuICAgIGVkaXRpb246IDMsXG4gICAgZWRpdGlvblRpdGxlOiBFRElUSU9OX1RJVExFU1szXSxcbiAgICBoZWFkbGluZU51bWJlcjogMyxcbiAgICB3b3JkczogWydGYW5zJywgJ2NoZWVyJywgJ3dvcmxkJywgJ2ZhbW91cycsICduZXdseScsICdtaW50ZWQnLCAnY2hhbXAnXSxcbiAgICBzbG90czogW1xuICAgICAge1xuICAgICAgICBhZnRlcldvcmRJbmRleDogMiwgLy8gd29ybGQgXyBmYW1vdXNcbiAgICAgICAgaW5pdGlhbEh5cGhlbjogZmFsc2UsXG4gICAgICAgIHRhcmdldEh5cGhlbjogdHJ1ZSxcbiAgICAgICAgcnVsZVRhZzogJ2JlZm9yZS1ub3VuJyxcbiAgICAgICAgaGludExhYmVsOiAnU05BUCBIWVBIRU4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgYWZ0ZXJXb3JkSW5kZXg6IDQsIC8vIG5ld2x5IF8gbWludGVkXG4gICAgICAgIGluaXRpYWxIeXBoZW46IHRydWUsXG4gICAgICAgIHRhcmdldEh5cGhlbjogZmFsc2UsXG4gICAgICAgIHJ1bGVUYWc6ICdseS1hZHZlcmInLFxuICAgICAgICBoaW50TGFiZWw6ICctTFk6IERFVEFDSCEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNsZWFyQ29taWNLZXk6ICdjb21pY19jaGFtcF9jbGVhcicsXG4gICAgYWJzdXJkQ29taWNLZXk6ICdjb21pY19jaGFtcF9hYnN1cmQnLFxuICAgIGNsZWFyQ2FwdGlvbjogJ0NsZWFyOiBBIGNlbGVicmF0ZWQgbmV3IGNoYW1waW9uIGhvaXN0aW5nIHRoZSBnb2xkIHRyb3BoeSEnLFxuICAgIGFic3VyZENhcHRpb246ICdCYWNrZmlyZTogQSBtaW50LWNvdmVyZWQgY2hhbXAgd2F0Y2hlcyB0aGUgZ2xvYmUgcm9sbCBhd2F5IScsXG4gICAgYmFja2ZpcmVIZWFkbGluZTogJ01JTlQgQ0hBT1MhIENIRUNLIEJPVEggTU9ESUZJRVJTIScsXG4gICAgcnVsZVN1bW1hcnk6ICdNYXN0ZXIgY29tYm86IEh5cGhlbmF0ZSBcIndvcmxkLWZhbW91c1wiIGJlZm9yZSB0aGUgbm91biwgYW5kIGxlYXZlIFwiLWx5XCIgYWR2ZXJiIFwibmV3bHkgbWludGVkXCIgb3BlbiEnLFxuICB9LFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL25ld3Nyb29tX2JnbS5tcDMnLFxuICBzbmFwX2luOiAnYXNzZXRzL2F1ZGlvL3NuYXBfaW4ud2F2JyxcbiAgZGV0YWNoOiAnYXNzZXRzL2F1ZGlvL2RldGFjaC53YXYnLFxuICBiYWNrZmlyZTogJ2Fzc2V0cy9hdWRpby9iYWNrZmlyZS53YXYnLFxuICBzdGFtcF9oaW50OiAnYXNzZXRzL2F1ZGlvL3N0YW1wX2hpbnQud2F2JyxcbiAgcHJpbnRfc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9wcmludF9zdWNjZXNzLndhdicsXG4gIGdvbGRlbl9mYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL2dvbGRlbl9mYW5mYXJlLndhdicsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgU3R1ZGlvQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICAgIHNmeFZvbHVtZTogMC44NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnaGVhZGxpbmVfaHlwaGVuX3N0dWRpb19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHVubG9ja0FuZFN0YXJ0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFRSQUNLUyk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zMiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTYWZlIGZhbGxiYWNrIGluIGhlYWRsZXNzL2F1dG9wbGF5LXJlc3RyaWN0ZWQgYnJvd3NlcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW5leHQgJiYgdGhpcy5sb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBwdWJsaWMgcGxheVNuYXAoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc25hcF9pbicsIHsgdm9sdW1lOiAwLjksIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RGV0YWNoKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2RldGFjaCcsIHsgdm9sdW1lOiAwLjg1LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUJhY2tmaXJlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2JhY2tmaXJlJywgeyB2b2x1bWU6IDAuOTUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVN0YW1wKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3N0YW1wX2hpbnQnLCB7IHZvbHVtZTogMC45IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlQcmludFN1Y2Nlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgncHJpbnRfc3VjY2VzcycsIHsgdm9sdW1lOiAwLjkgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUdvbGRlbkZhbmZhcmUoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnZ29sZGVuX2ZhbmZhcmUnLCB7IHZvbHVtZTogMC45NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgndWlfY2xpY2snLCB7IHZvbHVtZTogMC43IH0pO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVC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
