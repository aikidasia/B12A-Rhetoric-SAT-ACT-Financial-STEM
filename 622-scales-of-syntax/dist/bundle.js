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

  // ../tmp/pf-build-phaser-shim-LIVv51/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-LIVv51/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/articles.ts
  var TREATY_ARTICLES = [
    {
      id: "article-1",
      numeral: "I",
      title: "Article I \xB7 The Maritime Census Accord",
      subtitle: "Establishing merchant tonnage parity and envoy appointment",
      comparison: {
        sentenceBefore: "The merchant fleet of Veridia is larger than ",
        sentenceAfter: ".",
        leftPanText: "The merchant fleet of Veridia",
        leftCategory: "Fleet",
        options: [
          {
            id: "a1-c1",
            text: "Aurelia",
            category: "Nation",
            valid: false,
            weightBias: -1,
            feedback: 'Category Mismatch: You compared a fleet to an entire nation. Use "that of Aurelia" for parallel parity.'
          },
          {
            id: "a1-c2",
            text: "that of Aurelia",
            category: "Fleet",
            valid: true,
            weightBias: 0,
            feedback: 'Parity Verified! "that of Aurelia" cleanly parallels "the merchant fleet of Veridia." Stamp the wax seal!'
          },
          {
            id: "a1-c3",
            text: "Aurelia's harbors",
            category: "Harbors",
            valid: false,
            weightBias: 1,
            feedback: "Category Mismatch: Comparing a merchant fleet to harbors mixes two different nouns."
          }
        ]
      },
      clause: {
        grammarLabel: "Mandative Subjunctive",
        sentenceBefore: "The admiralty demanded that the envoy ",
        sentenceAfter: " before the harbor bells sound.",
        options: [
          {
            id: "a1-s1",
            text: "is appointed",
            valid: false,
            feedback: 'Indicative "is appointed" fails the mandative subjunctive after "demanded that." Use the base form "be."'
          },
          {
            id: "a1-s2",
            text: "be appointed",
            valid: true,
            feedback: 'Mandative Subjunctive Locked! "demanded that the envoy be appointed" uses the formal base subjunctive.'
          },
          {
            id: "a1-s3",
            text: "was appointed",
            valid: false,
            feedback: 'Past indicative "was appointed" states a past fact rather than a formal diplomatic mandate.'
          }
        ]
      }
    },
    {
      id: "article-2",
      numeral: "II",
      title: "Article II \xB7 The Northern Trade Charter",
      subtitle: "Reconciling plural tariff schedules and counterfactual terms",
      comparison: {
        sentenceBefore: "The tariff schedules of the Northern Accord are stricter than ",
        sentenceAfter: ".",
        leftPanText: "The tariff schedules of the Northern Accord",
        leftCategory: "Schedules (Plural)",
        options: [
          {
            id: "a2-c1",
            text: "the Southern Pact",
            category: "Treaty",
            valid: false,
            weightBias: -1,
            feedback: "Category Mismatch: Comparing tariff schedules to a treaty itself creates a faulty comparison."
          },
          {
            id: "a2-c2",
            text: "that of the Southern Pact",
            category: "Singular Pronoun",
            valid: false,
            weightBias: 1,
            feedback: 'Number Mismatch: "tariff schedules" is plural, so singular "that of" cannot balance it\u2014use "those of."'
          },
          {
            id: "a2-c3",
            text: "those of the Southern Pact",
            category: "Schedules (Plural)",
            valid: true,
            weightBias: 0,
            feedback: 'Parity Verified! Plural "those of" matches plural "tariff schedules." Ready for crimson wax!'
          }
        ]
      },
      clause: {
        grammarLabel: "Counterfactual Conditional",
        sentenceBefore: "If the charter ",
        sentenceAfter: " today, border tolls would cease at once.",
        options: [
          {
            id: "a2-s1",
            text: "were ratified",
            valid: true,
            feedback: 'Counterfactual Conditional Locked! Formal contrary-to-fact "if" clauses require subjunctive "were."'
          },
          {
            id: "a2-s2",
            text: "was ratified",
            valid: false,
            feedback: 'Informal "was ratified" breaks formal treaty counterfactual mood. Use "were ratified."'
          },
          {
            id: "a2-s3",
            text: "would be ratified",
            valid: false,
            feedback: 'Avoid "would" inside the "if"-clause of a counterfactual conditional; reserve "would" for the result clause.'
          }
        ]
      }
    },
    {
      id: "article-3",
      numeral: "III",
      title: "Article III \xB7 The Archival Sovereignty Pact",
      subtitle: "Preserving historical records and executive attestation",
      comparison: {
        sentenceBefore: "The diplomatic archives of Solis are far older than ",
        sentenceAfter: ".",
        leftPanText: "The diplomatic archives of Solis",
        leftCategory: "Archives (Plural)",
        options: [
          {
            id: "a3-c1",
            text: "those of Castellan",
            category: "Archives (Plural)",
            valid: true,
            weightBias: 0,
            feedback: 'Parity Verified! "those of Castellan" accurately compares archives to archives.'
          },
          {
            id: "a3-c2",
            text: "Castellan",
            category: "Realm",
            valid: false,
            weightBias: -1,
            feedback: "Category Mismatch: You compared diplomatic archives to the realm of Castellan itself."
          },
          {
            id: "a3-c3",
            text: "Castellan's citizens",
            category: "Citizens",
            valid: false,
            weightBias: 1,
            feedback: "Category Mismatch: Comparing historical archives to citizens breaks grammatical parallelism."
          }
        ]
      },
      clause: {
        grammarLabel: "Mandative Subjunctive",
        sentenceBefore: "It is imperative that the chancellor ",
        sentenceAfter: " every ledger personally.",
        options: [
          {
            id: "a3-s1",
            text: "signs",
            valid: false,
            feedback: 'Indicative "signs" adds -s; after "It is imperative that," use the bare base verb "sign."'
          },
          {
            id: "a3-s2",
            text: "signed",
            valid: false,
            feedback: 'Past tense "signed" cannot express a standing formal requirement in a mandative clause.'
          },
          {
            id: "a3-s3",
            text: "sign",
            valid: true,
            feedback: 'Mandative Subjunctive Locked! "that the chancellor sign" uses the crisp third-person base verb.'
          }
        ]
      }
    },
    {
      id: "article-4",
      numeral: "IV",
      title: "Article IV \xB7 The Alpine Rail Convention",
      subtitle: "Balancing gerund clauses and inverted past counterfactuals",
      comparison: {
        sentenceBefore: "Drafting a multilateral treaty requires more patience than ",
        sentenceAfter: ".",
        leftPanText: "Drafting a multilateral treaty",
        leftCategory: "Gerund Action",
        options: [
          {
            id: "a4-c1",
            text: "a local decree",
            category: "Document Noun",
            valid: false,
            weightBias: -1,
            feedback: 'Category Mismatch: "Drafting..." is a gerund action; it must be balanced against another gerund action.'
          },
          {
            id: "a4-c2",
            text: "amending a local decree",
            category: "Gerund Action",
            valid: true,
            weightBias: 0,
            feedback: 'Parity Verified! Gerund "Drafting..." balances cleanly against gerund "amending..."'
          },
          {
            id: "a4-c3",
            text: "to amend a local decree",
            category: "Infinitive",
            valid: false,
            weightBias: 1,
            feedback: 'Form Mismatch: Pairing a gerund ("Drafting") with an infinitive ("to amend") tips structural parallelism.'
          }
        ]
      },
      clause: {
        grammarLabel: "Counterfactual Conditional",
        sentenceBefore: "Had the delegates ",
        sentenceAfter: " of the secret annex, they would have abstained.",
        options: [
          {
            id: "a4-s1",
            text: "would have known",
            valid: false,
            feedback: 'Never place "would have" inside the inverted past-perfect condition ("Had the delegates...").'
          },
          {
            id: "a4-s2",
            text: "known",
            valid: true,
            feedback: 'Counterfactual Conditional Locked! Inverted "Had the delegates known" cleanly replaces "If they had known."'
          },
          {
            id: "a4-s3",
            text: "knew",
            valid: false,
            feedback: 'Simple past "knew" cannot pair with auxiliary "Had"; use past participle "known."'
          }
        ]
      }
    },
    {
      id: "article-5",
      numeral: "V",
      title: "Article V \xB7 The Grand Concordance Statute",
      subtitle: "Final population parity and negative mandative mandate",
      comparison: {
        sentenceBefore: "The population of Kestrel City now exceeds ",
        sentenceAfter: ".",
        leftPanText: "The population of Kestrel City",
        leftCategory: "Population (Singular)",
        options: [
          {
            id: "a5-c1",
            text: "the entire Eastern Province",
            category: "Region",
            valid: false,
            weightBias: -1,
            feedback: "Category Mismatch: Comparing a city's population directly to a geographic province compares apples to oranges."
          },
          {
            id: "a5-c2",
            text: "those of the Eastern Province",
            category: "Plural Pronoun",
            valid: false,
            weightBias: 1,
            feedback: 'Number Mismatch: "population" is singular, so plural "those of" tips the scale\u2014use "that of."'
          },
          {
            id: "a5-c3",
            text: "that of the Eastern Province",
            category: "Population (Singular)",
            valid: true,
            weightBias: 0,
            feedback: 'Parity Verified! Singular "that of the Eastern Province" perfectly mirrors "the population of Kestrel City."'
          }
        ]
      },
      clause: {
        grammarLabel: "Mandative Subjunctive",
        sentenceBefore: "The tribunal recommended that the disputed clause ",
        sentenceAfter: " from the final text.",
        options: [
          {
            id: "a5-s1",
            text: "is not omitted",
            valid: false,
            feedback: 'Indicative "is not omitted" breaks the negative mandative subjunctive after "recommended that."'
          },
          {
            id: "a5-s2",
            text: "not be omitted",
            valid: true,
            feedback: 'Mandative Subjunctive Locked! Negative subjunctive places "not" directly before base verb "be."'
          },
          {
            id: "a5-s3",
            text: "would not be omitted",
            valid: false,
            feedback: 'Modal "would" softens the formal mandative subjunctive; use concise "not be omitted."'
          }
        ]
      }
    }
  ];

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
  var DiplomaticAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "scales_of_syntax_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load({
          bgm: "assets/audio/chamber_theme.mp3",
          clink: "assets/audio/sfx_clink.wav",
          balance: "assets/audio/sfx_balance.wav",
          parchment: "assets/audio/sfx_parchment.wav",
          seal: "assets/audio/sfx_seal.wav",
          error: "assets/audio/sfx_error.wav",
          distort: "assets/audio/sfx_distort.wav",
          fanfare: "assets/audio/sfx_fanfare.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playClink() {
      this.manager.playSfx("clink", { volume: 0.7, jitter: 0.06 });
    }
    playBalance() {
      this.manager.playSfx("balance", { volume: 0.85 });
    }
    playParchment() {
      this.manager.playSfx("parchment", { volume: 0.65, jitter: 0.08 });
    }
    playSeal() {
      this.manager.playSfx("seal", { volume: 0.9 });
    }
    playError() {
      this.manager.playSfx("error", { volume: 0.8 });
    }
    playDistort() {
      this.manager.playSfx("distort", { volume: 0.65 });
    }
    playFanfare() {
      this.manager.playSfx("fanfare", { volume: 0.85 });
    }
    toggleMute() {
      const next = !this.manager.isMuted();
      this.manager.setMuted(next);
      return next;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/scenes/DeskScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var DeskScene = class extends import_phaser.default.Scene {
    bg;
    glowAura;
    scaleBase;
    scaleBeam;
    leftPan;
    rightPan;
    leftWeightSlip;
    rightWeightSlip;
    dustMotes = [];
    targetAngle = -0.14;
    beamAngle = -0.14;
    beamVelocity = 0;
    panSway = 0;
    isGameplayMode = false;
    scaleXRatio = 0.265;
    targetXRatio = 0.265;
    isBalanced = false;
    rightPanLoaded = false;
    distortionLevel = 0;
    elapsed = 0;
    onReadyCallback;
    constructor(onReady) {
      super({ key: "DeskScene" });
      this.onReadyCallback = onReady;
    }
    preload() {
      this.load.image("desk_bg", "assets/backgrounds/diplomatic_desk.png");
      this.load.image("scale_base", "assets/sprites/scale_base.png");
      this.load.image("scale_beam", "assets/sprites/scale_beam.png");
      this.load.image("scale_pan", "assets/sprites/scale_pan.png");
      this.load.image("wax_seal", "assets/sprites/wax_seal.png");
    }
    create() {
      this.ensureProceduralTextures();
      this.bg = this.add.image(0, 0, "desk_bg").setOrigin(0.5, 0.5);
      this.glowAura = this.add.image(0, 0, "soft_glow").setOrigin(0.5, 0.5).setBlendMode(import_phaser.default.BlendModes.ADD).setAlpha(0).setTint(16109426);
      this.scaleBase = this.add.image(0, 0, "scale_base").setOrigin(0.5, 0.99);
      this.leftPan = this.add.image(0, 0, "scale_pan").setOrigin(0.5, 0.402);
      this.rightPan = this.add.image(0, 0, "scale_pan").setOrigin(0.5, 0.402);
      this.scaleBeam = this.add.image(0, 0, "scale_beam").setOrigin(0.5, 0.61);
      this.leftWeightSlip = this.add.rectangle(0, 0, 44, 14, 16182226).setStrokeStyle(1.5, 10253362).setAlpha(0.95);
      this.rightWeightSlip = this.add.rectangle(0, 0, 44, 14, 16182226).setStrokeStyle(1.5, 10253362).setAlpha(0);
      this.dustMotes = [];
      for (let i = 0; i < 22; i++) {
        const m = this.add.image(
          import_phaser.default.Math.Between(0, Math.max(320, this.scale.width)),
          import_phaser.default.Math.Between(0, Math.max(240, this.scale.height)),
          "soft_glow"
        ).setScale(import_phaser.default.Math.FloatBetween(0.05, 0.14)).setTint(16045453).setBlendMode(import_phaser.default.BlendModes.ADD);
        this.dustMotes.push({
          sprite: m,
          vx: import_phaser.default.Math.FloatBetween(-6, 9),
          vy: import_phaser.default.Math.FloatBetween(-8, -2),
          baseAlpha: import_phaser.default.Math.FloatBetween(0.08, 0.26),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.layoutScene(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.onReadyCallback?.();
    }
    ensureProceduralTextures() {
      if (!this.textures.exists("soft_glow")) {
        const tex = this.textures.createCanvas("soft_glow", 128, 128);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
          grad.addColorStop(0, "rgba(255, 248, 220, 1)");
          grad.addColorStop(0.4, "rgba(255, 220, 130, 0.45)");
          grad.addColorStop(1, "rgba(255, 200, 90, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 128, 128);
          tex.refresh();
        }
      }
    }
    handleResize(gameSize) {
      this.layoutScene(gameSize.width, gameSize.height);
    }
    layoutScene(width, height) {
      if (!this.bg) return;
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bg.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      this.updateScaleTransform(width, height);
    }
    updateScaleTransform(width, height) {
      if (!this.scaleBase || !this.scaleBeam) return;
      const compact = height < 470 || width < 880;
      const scaleUnit = compact ? Math.min(width / 1100, height / 640) * 0.86 : Math.min(width / 1280, height / 720) * 0.94;
      const baseScale = Math.max(0.36, Math.min(0.82, scaleUnit * 0.8));
      const beamScale = baseScale * 0.88;
      const panScale = baseScale * 0.72;
      const deskAnchorY = compact ? height * 0.81 : height * 0.82;
      const anchorX = width * this.scaleXRatio;
      this.scaleBase.setPosition(anchorX, deskAnchorY).setScale(baseScale);
      const fulcrumX = anchorX;
      const fulcrumY = deskAnchorY - 294 * baseScale;
      this.scaleBeam.setPosition(fulcrumX, fulcrumY).setScale(beamScale).setRotation(this.beamAngle);
      this.glowAura.setPosition(fulcrumX, fulcrumY + 12 * baseScale).setScale(baseScale * 3.1);
      const hookDx = 236 * beamScale;
      const hookDy = 26 * beamScale;
      const cos = Math.cos(this.beamAngle);
      const sin = Math.sin(this.beamAngle);
      const leftHookX = fulcrumX + (-hookDx * cos - hookDy * sin);
      const leftHookY = fulcrumY + (-hookDx * sin + hookDy * cos);
      const rightHookX = fulcrumX + (hookDx * cos - hookDy * sin);
      const rightHookY = fulcrumY + (hookDx * sin + hookDy * cos);
      this.leftPan.setPosition(leftHookX, leftHookY).setScale(panScale).setRotation(this.panSway);
      this.rightPan.setPosition(rightHookX, rightHookY).setScale(panScale).setRotation(this.panSway);
      const dishDrop = 252 * panScale;
      const slipW = Math.max(30, 68 * panScale);
      const slipH = Math.max(8, 16 * panScale);
      this.leftWeightSlip.setSize(slipW, slipH).setPosition(
        leftHookX - Math.sin(this.panSway) * dishDrop,
        leftHookY + Math.cos(this.panSway) * dishDrop
      ).setRotation(this.panSway);
      this.rightWeightSlip.setSize(slipW, slipH).setPosition(
        rightHookX - Math.sin(this.panSway) * dishDrop,
        rightHookY + Math.cos(this.panSway) * dishDrop
      ).setRotation(this.panSway).setAlpha(this.rightPanLoaded ? 0.96 : 0);
    }
    setMode(gameplay) {
      this.isGameplayMode = gameplay;
      this.targetXRatio = 0.265;
      if (!gameplay) {
        this.isBalanced = false;
        this.rightPanLoaded = false;
        this.targetAngle = 0;
      }
    }
    resetScaleForArticle() {
      this.isBalanced = false;
      this.rightPanLoaded = false;
      this.targetAngle = -0.15;
      this.beamVelocity -= 0.45;
    }
    applyScaleComparison(valid, weightBias) {
      this.rightPanLoaded = true;
      if (valid) {
        this.isBalanced = true;
        this.targetAngle = 0;
        this.beamVelocity += 0.35;
        this.emitGoldenBurst(this.scaleBeam.x, this.scaleBeam.y, 18, 16242812);
      } else {
        this.isBalanced = false;
        const tipDir = weightBias >= 0 ? 1 : -1;
        this.targetAngle = tipDir * 0.24;
        this.beamVelocity += tipDir * 1.45;
        this.emitGoldenBurst(this.rightPan.x, this.rightPan.y + 80, 10, 14239816);
      }
    }
    triggerWaxSealEffect(section) {
      if (!this.scale) return;
      const x = section === "scale" ? this.scale.width * 0.255 : this.scale.width * 0.74;
      const y = section === "scale" ? this.scale.height * 0.42 : this.scale.height * 0.45;
      const stamp = this.add.image(x, y, "wax_seal").setScale(0.92).setAlpha(0.95).setDepth(20);
      this.tweens.add({
        targets: stamp,
        scale: 0.44,
        duration: 180,
        ease: "Back.easeIn",
        onComplete: () => {
          this.emitGoldenBurst(x, y, 22, 15911272);
          this.emitGoldenBurst(x, y, 12, 13184048);
          this.cameras.main.shake(120, 4e-3);
          this.tweens.add({
            targets: stamp,
            alpha: 0,
            scale: 0.56,
            duration: 520,
            delay: 140,
            ease: "Cubic.easeOut",
            onComplete: () => stamp.destroy()
          });
        }
      });
    }
    setDistortionLevel(ratio) {
      this.distortionLevel = import_phaser.default.Math.Clamp(ratio, 0, 1);
    }
    emitGoldenBurst(x, y, count, tint) {
      for (let i = 0; i < count; i++) {
        const p = this.add.image(x, y, "soft_glow").setScale(import_phaser.default.Math.FloatBetween(0.08, 0.22)).setTint(tint).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(25);
        const angle = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
        const speed = import_phaser.default.Math.FloatBetween(45, 165);
        const tx = x + Math.cos(angle) * speed;
        const ty = y + Math.sin(angle) * speed - 20;
        this.tweens.add({
          targets: p,
          x: tx,
          y: ty,
          alpha: 0,
          scale: 0.02,
          duration: import_phaser.default.Math.Between(360, 680),
          ease: "Cubic.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      this.scaleXRatio += (this.targetXRatio - this.scaleXRatio) * Math.min(1, dt * 6);
      const desired = this.isGameplayMode ? this.targetAngle + (this.isBalanced ? 0 : Math.sin(this.elapsed * 2.1) * 0.012) : Math.sin(this.elapsed * 1.15) * 0.065;
      const stiffness = 26;
      const damping = 4.6;
      const accel = (desired - this.beamAngle) * stiffness - this.beamVelocity * damping;
      this.beamVelocity += accel * dt;
      this.beamAngle += this.beamVelocity * dt;
      const targetSway = import_phaser.default.Math.Clamp(-this.beamVelocity * 0.14, -0.18, 0.18);
      this.panSway += (targetSway - this.panSway) * Math.min(1, dt * 10);
      const targetAura = this.isBalanced ? 0.42 + Math.sin(this.elapsed * 3.8) * 0.14 : this.distortionLevel > 0.45 ? 0.12 + this.distortionLevel * 0.22 : 0;
      this.glowAura.setTint(this.isBalanced ? 16109426 : 14235706);
      this.glowAura.setAlpha(import_phaser.default.Math.Linear(this.glowAura.alpha, targetAura, Math.min(1, dt * 5)));
      this.updateScaleTransform(this.scale.width, this.scale.height);
      const w = this.scale.width;
      const h = this.scale.height;
      for (const m of this.dustMotes) {
        m.sprite.x += m.vx * dt;
        m.sprite.y += m.vy * dt;
        if (m.sprite.y < -20) m.sprite.y = h + 15;
        if (m.sprite.x < -20) m.sprite.x = w + 15;
        if (m.sprite.x > w + 20) m.sprite.x = -15;
        const flicker = 0.65 + 0.35 * Math.sin(this.elapsed * 1.7 + m.phase);
        m.sprite.setAlpha(m.baseAlpha * flicker);
      }
    }
  };

  // src/ui/OverlayController.ts
  var OverlayController = class {
    hudBar;
    workspace;
    feedbackBar;
    titleModal;
    endModal;
    hudArticle;
    hudScore;
    energyText;
    energyFill;
    distortionText;
    distortionFill;
    integritySeals;
    muteBtn;
    scaleStatus;
    comparisonSentence;
    leftPanText;
    rightPanText;
    rightPanDrop;
    comparisonSlips;
    sealScaleBtn;
    scaleSealBadge;
    folioTitle;
    folioSubtitle;
    clauseTypeTag;
    clauseStatus;
    clauseSentence;
    clauseDropZone;
    clauseSlips;
    sealClauseBtn;
    clauseSealBadge;
    endTitle;
    endSubtitle;
    statScore;
    statArticles;
    statAccuracy;
    callbacks;
    isCoarsePointer = false;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.hudBar = this.mustGet("hud-bar");
      this.workspace = this.mustGet("workspace");
      this.feedbackBar = this.mustGet("feedback-bar");
      this.titleModal = this.mustGet("title-modal");
      this.endModal = this.mustGet("end-modal");
      this.hudArticle = this.mustGet("hud-article");
      this.hudScore = this.mustGet("hud-score");
      this.energyText = this.mustGet("energy-text");
      this.energyFill = this.mustGet("energy-fill");
      this.distortionText = this.mustGet("distortion-text");
      this.distortionFill = this.mustGet("distortion-fill");
      this.integritySeals = this.mustGet("integrity-seals");
      this.muteBtn = this.mustGet("mute-btn");
      this.scaleStatus = this.mustGet("scale-status");
      this.comparisonSentence = this.mustGet("comparison-sentence");
      this.leftPanText = this.mustGet("left-pan-text");
      this.rightPanText = this.mustGet("right-pan-text");
      this.rightPanDrop = this.mustGet("right-pan-drop");
      this.comparisonSlips = this.mustGet("comparison-slips");
      this.sealScaleBtn = this.mustGet("seal-scale-btn");
      this.scaleSealBadge = this.mustGet("scale-seal-badge");
      this.folioTitle = this.mustGet("folio-article-title");
      this.folioSubtitle = this.mustGet("folio-article-subtitle");
      this.clauseTypeTag = this.mustGet("clause-type-tag");
      this.clauseStatus = this.mustGet("clause-status");
      this.clauseSentence = this.mustGet("clause-sentence");
      this.clauseDropZone = this.mustGet("clause-drop-zone");
      this.clauseSlips = this.mustGet("clause-slips");
      this.sealClauseBtn = this.mustGet("seal-clause-btn");
      this.clauseSealBadge = this.mustGet("clause-seal-badge");
      this.endTitle = this.mustGet("end-title");
      this.endSubtitle = this.mustGet("end-subtitle");
      this.statScore = this.mustGet("stat-score");
      this.statArticles = this.mustGet("stat-articles");
      this.statAccuracy = this.mustGet("stat-accuracy");
      this.bindStaticEvents();
      this.updatePointerCopy();
    }
    mustGet(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required UI element #${id}`);
      return el;
    }
    updatePointerCopy() {
      const scaleHint = document.getElementById("scale-tray-hint");
      const clauseHint = document.getElementById("clause-tray-hint");
      if (this.isCoarsePointer) {
        if (scaleHint) scaleHint.textContent = "Tap a comparison slip to weigh on the right pan:";
        if (clauseHint) clauseHint.textContent = "Tap the formal clause to insert into the treaty slot:";
      }
    }
    bindStaticEvents() {
      const startBtn = this.mustGet("start-btn");
      const restartBtn = this.mustGet("restart-btn");
      startBtn.addEventListener("click", () => this.callbacks.onStart());
      restartBtn.addEventListener("click", () => this.callbacks.onRestart());
      this.muteBtn.addEventListener("click", () => this.callbacks.onToggleMute());
      this.sealScaleBtn.addEventListener("click", () => this.callbacks.onSealSection("scale"));
      this.sealClauseBtn.addEventListener("click", () => this.callbacks.onSealSection("clause"));
      this.rightPanDrop.addEventListener("dragover", (e) => {
        e.preventDefault();
        this.rightPanDrop.classList.add("drag-over");
      });
      this.rightPanDrop.addEventListener("dragleave", () => {
        this.rightPanDrop.classList.remove("drag-over");
      });
      this.rightPanDrop.addEventListener("drop", (e) => {
        e.preventDefault();
        this.rightPanDrop.classList.remove("drag-over");
        const payload = e.dataTransfer?.getData("text/plain");
        if (payload && payload.startsWith("cmp:")) {
          this.callbacks.onSelectComparison(payload.slice(4));
        }
      });
      this.clauseDropZone.addEventListener("dragover", (e) => {
        e.preventDefault();
        this.clauseDropZone.classList.add("drag-over");
      });
      this.clauseDropZone.addEventListener("dragleave", () => {
        this.clauseDropZone.classList.remove("drag-over");
      });
      this.clauseDropZone.addEventListener("drop", (e) => {
        e.preventDefault();
        this.clauseDropZone.classList.remove("drag-over");
        const payload = e.dataTransfer?.getData("text/plain");
        if (payload && payload.startsWith("cls:")) {
          this.callbacks.onSelectClause(payload.slice(4));
        }
      });
    }
    setFeedback(text, tone = "neutral") {
      this.feedbackBar.textContent = text;
      this.feedbackBar.classList.remove("ok", "err");
      if (tone === "ok") this.feedbackBar.classList.add("ok");
      if (tone === "err") this.feedbackBar.classList.add("err");
    }
    render(state, article) {
      const isTitle = state.screen === "title";
      const isPlaying = state.screen === "playing";
      const isOver = state.screen === "gameover";
      this.titleModal.classList.toggle("hidden", !isTitle);
      this.endModal.classList.toggle("hidden", !isOver);
      this.hudBar.classList.toggle("hidden", !isPlaying);
      this.workspace.classList.toggle("hidden", !isPlaying);
      this.feedbackBar.classList.toggle("hidden", !isPlaying);
      this.muteBtn.textContent = state.muted ? "SFX OFF" : "SFX ON";
      if (isOver) {
        const ratified = state.outcome === "ratified";
        this.endTitle.textContent = ratified ? "Treaty Ratified" : "Treaty Rejected";
        this.endSubtitle.textContent = ratified ? "Every clause and comparison passed diplomatic muster and bears your crimson seal." : "Distortion corrupted the unsealed articles. Re-draft the accord with steadier seals.";
        this.statScore.textContent = String(state.score);
        this.statArticles.textContent = `${state.player.articlesSealed} / ${state.totalArticles}`;
        const acc = state.attempts > 0 ? Math.round(state.correctChecks / state.attempts * 100) : 100;
        this.statAccuracy.textContent = `${acc}%`;
        return;
      }
      if (!isPlaying) return;
      this.hudArticle.textContent = `${article.numeral} / V`;
      this.hudScore.textContent = String(state.score);
      this.energyText.textContent = `${Math.round(state.energy)}`;
      this.energyFill.style.width = `${state.energy / state.maxEnergy * 100}%`;
      const distPct = Math.round(state.distortion);
      this.distortionText.textContent = `${distPct}%`;
      this.distortionFill.style.width = `${distPct}%`;
      const dots = this.integritySeals.querySelectorAll(".integrity-dot");
      dots.forEach((dot, idx) => {
        dot.classList.toggle("lost", idx >= state.lives);
      });
      this.leftPanText.textContent = `${article.comparison.leftPanText} (${article.comparison.leftCategory})`;
      const chosenCmp = article.comparison.options.find((o) => o.id === state.selectedComparisonId);
      this.scaleStatus.className = "status-badge";
      if (state.scaleState === "sealed") {
        this.scaleStatus.textContent = "Sealed";
        this.scaleStatus.classList.add("sealed");
      } else if (state.scaleState === "verified") {
        this.scaleStatus.textContent = "Balanced \xB7 Seal Now";
        this.scaleStatus.classList.add("verified");
      } else {
        this.scaleStatus.textContent = "Unbalanced";
      }
      const cmpBlankClass = state.scaleState === "verified" || state.scaleState === "sealed" ? "blank-highlight filled" : chosenCmp && !chosenCmp.valid ? "blank-highlight error" : "blank-highlight";
      this.comparisonSentence.innerHTML = `${this.escapeHtml(article.comparison.sentenceBefore)}<span class="${cmpBlankClass}">${this.escapeHtml(chosenCmp ? chosenCmp.text : "___________")}</span>${this.escapeHtml(article.comparison.sentenceAfter)}`;
      this.rightPanDrop.classList.toggle("balanced", state.scaleState === "verified" || state.scaleState === "sealed");
      if (chosenCmp) {
        this.rightPanText.textContent = `${chosenCmp.text} (${chosenCmp.category})`;
      } else {
        this.rightPanText.textContent = "Awaiting match\u2026";
      }
      const canSealScale = state.scaleState === "verified" && state.energy >= 20;
      this.sealScaleBtn.classList.toggle("hidden", state.scaleState !== "verified");
      this.sealScaleBtn.disabled = !canSealScale;
      this.sealScaleBtn.classList.toggle("pulse", canSealScale);
      this.scaleSealBadge.classList.toggle("hidden", state.scaleState !== "sealed");
      this.renderComparisonSlips(state, article);
      this.folioTitle.textContent = article.title;
      this.folioSubtitle.textContent = article.subtitle;
      this.clauseTypeTag.textContent = `Section II \xB7 ${article.clause.grammarLabel}`;
      this.clauseStatus.className = "status-badge";
      if (state.clauseState === "sealed") {
        this.clauseStatus.textContent = "Sealed";
        this.clauseStatus.classList.add("sealed");
      } else if (state.clauseState === "verified") {
        this.clauseStatus.textContent = "Verified \xB7 Seal Now";
        this.clauseStatus.classList.add("verified");
      } else {
        this.clauseStatus.textContent = "Draft";
      }
      const chosenCls = article.clause.options.find((o) => o.id === state.selectedClauseId);
      const clsBlankClass = state.clauseState === "verified" || state.clauseState === "sealed" ? "blank-highlight filled" : chosenCls && !chosenCls.valid ? "blank-highlight error" : "blank-highlight";
      this.clauseSentence.innerHTML = `${this.escapeHtml(article.clause.sentenceBefore)}<span class="${clsBlankClass}">${this.escapeHtml(chosenCls ? chosenCls.text : "___________")}</span>${this.escapeHtml(article.clause.sentenceAfter)}`;
      const canSealClause = state.clauseState === "verified" && state.energy >= 20;
      this.sealClauseBtn.classList.toggle("hidden", state.clauseState !== "verified");
      this.sealClauseBtn.disabled = !canSealClause;
      this.sealClauseBtn.classList.toggle("pulse", canSealClause);
      this.clauseSealBadge.classList.toggle("hidden", state.clauseState !== "sealed");
      const ledgerScaleDot = document.getElementById("ledger-scale-dot");
      const ledgerClauseDot = document.getElementById("ledger-clause-dot");
      ledgerScaleDot?.classList.toggle("done", state.scaleState === "sealed");
      ledgerClauseDot?.classList.toggle("done", state.clauseState === "sealed");
      this.renderClauseSlips(state, article);
    }
    renderComparisonSlips(state, article) {
      const locked = state.scaleState === "sealed";
      const highDistortion = state.distortion >= 60 && state.scaleState === "verified";
      this.comparisonSlips.innerHTML = "";
      for (const opt of article.comparison.options) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-slip";
        btn.textContent = opt.text;
        btn.disabled = locked;
        btn.draggable = !locked;
        if (state.selectedComparisonId === opt.id) {
          btn.classList.add(opt.valid ? "selected-ok" : "selected-err");
        }
        if (highDistortion && opt.valid) {
          btn.classList.add("distorted");
        }
        btn.addEventListener("dragstart", (e) => {
          e.dataTransfer?.setData("text/plain", `cmp:${opt.id}`);
        });
        btn.addEventListener("click", () => {
          if (!locked) this.callbacks.onSelectComparison(opt.id);
        });
        this.comparisonSlips.appendChild(btn);
      }
    }
    renderClauseSlips(state, article) {
      const locked = state.clauseState === "sealed";
      const highDistortion = state.distortion >= 60 && state.clauseState === "verified";
      this.clauseSlips.innerHTML = "";
      for (const opt of article.clause.options) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-slip";
        btn.textContent = opt.text;
        btn.disabled = locked;
        btn.draggable = !locked;
        if (state.selectedClauseId === opt.id) {
          btn.classList.add(opt.valid ? "selected-ok" : "selected-err");
        }
        if (highDistortion && opt.valid) {
          btn.classList.add("distorted");
        }
        btn.addEventListener("dragstart", (e) => {
          e.dataTransfer?.setData("text/plain", `cls:${opt.id}`);
        });
        btn.addEventListener("click", () => {
          if (!locked) this.callbacks.onSelectClause(opt.id);
        });
        this.clauseSlips.appendChild(btn);
      }
    }
    escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
  };

  // src/main.ts
  var SEAL_ENERGY_COST = 20;
  var ENERGY_REGEN_PER_SEC = 4.2;
  var ScalesOfSyntaxApp = class {
    audio;
    scene;
    overlay;
    phaserGame;
    rafId = 0;
    lastTime = 0;
    advanceTimer = null;
    state;
    constructor() {
      this.audio = new DiplomaticAudio();
      this.state = this.createInitialState();
      this.overlay = new OverlayController({
        onStart: () => this.startGame(),
        onRestart: () => this.startGame(),
        onSelectComparison: (id) => this.selectComparison(id),
        onSelectClause: (id) => this.selectClause(id),
        onSealSection: (sec) => this.sealSection(sec),
        onToggleMute: () => this.toggleMute()
      });
      this.scene = new DeskScene(() => {
        this.scene.setMode(this.state.screen === "playing");
      });
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#1d120c",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          mipmapFilter: "LINEAR_MIPMAP_LINEAR",
          antialias: true
        },
        scene: [this.scene]
      });
      const canvas = this.phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
      this.bindKeyboard();
      this.registerGameHandle();
      this.audio.preload();
      this.syncUI();
      this.lastTime = performance.now();
      this.loop(this.lastTime);
    }
    createInitialState() {
      return {
        screen: "title",
        outcome: "none",
        score: 0,
        lives: 3,
        maxLives: 3,
        energy: 100,
        maxEnergy: 100,
        distortion: 0,
        articleIndex: 0,
        totalArticles: TREATY_ARTICLES.length,
        scaleState: "unverified",
        clauseState: "unverified",
        selectedComparisonId: null,
        selectedClauseId: null,
        attempts: 0,
        correctChecks: 0,
        muted: this.audio.isMuted(),
        paused: false,
        player: {
          energy: 100,
          integrity: 3,
          articlesSealed: 0
        }
      };
    }
    currentArticle() {
      return TREATY_ARTICLES[Math.min(this.state.articleIndex, TREATY_ARTICLES.length - 1)];
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (this.state.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.state.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.state.screen !== "playing") return;
        if (e.key === "m" || e.key === "M") {
          this.toggleMute();
        } else if (e.key === "s" || e.key === "S") {
          if (this.state.scaleState === "verified") {
            this.sealSection("scale");
          } else if (this.state.clauseState === "verified") {
            this.sealSection("clause");
          }
        }
      });
    }
    startGame() {
      if (this.advanceTimer !== null) {
        window.clearTimeout(this.advanceTimer);
        this.advanceTimer = null;
      }
      this.audio.unlockAndStartBgm();
      this.audio.playParchment();
      this.state = this.createInitialState();
      this.state.screen = "playing";
      this.scene.setMode(true);
      this.scene.resetScaleForArticle();
      this.scene.setDistortionLevel(0);
      this.overlay.setFeedback(
        "Article I ready: Balance identical grammatical categories on the brass scale, verify the formal clause, then stamp crimson wax seals.",
        "neutral"
      );
      this.syncUI();
    }
    selectComparison(optionId) {
      if (this.state.screen !== "playing" || this.state.scaleState === "sealed") return;
      const article = this.currentArticle();
      const opt = article.comparison.options.find((o) => o.id === optionId);
      if (!opt) return;
      this.audio.unlockAndStartBgm();
      this.audio.playClink();
      this.state.selectedComparisonId = opt.id;
      this.state.attempts += 1;
      if (opt.valid) {
        this.state.scaleState = "verified";
        this.state.correctChecks += 1;
        this.state.score += 100;
        this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + 12);
        this.scene.applyScaleComparison(true, 0);
        this.audio.playBalance();
        this.overlay.setFeedback(opt.feedback, "ok");
      } else {
        this.state.scaleState = "unverified";
        this.state.distortion = Math.min(100, this.state.distortion + 14);
        this.state.energy = Math.max(0, this.state.energy - 8);
        this.scene.applyScaleComparison(false, opt.weightBias);
        this.audio.playError();
        this.overlay.setFeedback(opt.feedback, "err");
        this.checkDistortionOverflow();
      }
      this.syncUI();
    }
    selectClause(optionId) {
      if (this.state.screen !== "playing" || this.state.clauseState === "sealed") return;
      const article = this.currentArticle();
      const opt = article.clause.options.find((o) => o.id === optionId);
      if (!opt) return;
      this.audio.unlockAndStartBgm();
      this.audio.playParchment();
      this.state.selectedClauseId = opt.id;
      this.state.attempts += 1;
      if (opt.valid) {
        this.state.clauseState = "verified";
        this.state.correctChecks += 1;
        this.state.score += 100;
        this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + 12);
        this.audio.playBalance();
        this.overlay.setFeedback(opt.feedback, "ok");
      } else {
        this.state.clauseState = "unverified";
        this.state.distortion = Math.min(100, this.state.distortion + 14);
        this.state.energy = Math.max(0, this.state.energy - 8);
        this.audio.playError();
        this.overlay.setFeedback(opt.feedback, "err");
        this.checkDistortionOverflow();
      }
      this.syncUI();
    }
    sealSection(section) {
      if (this.state.screen !== "playing") return;
      const isScale = section === "scale";
      const current = isScale ? this.state.scaleState : this.state.clauseState;
      if (current !== "verified") return;
      if (this.state.energy < SEAL_ENERGY_COST) {
        this.audio.playError();
        this.overlay.setFeedback("Insufficient Ink Energy (need 20). Wait briefly for ink to replenish.", "err");
        return;
      }
      this.audio.unlockAndStartBgm();
      this.state.energy = Math.max(0, this.state.energy - SEAL_ENERGY_COST);
      this.state.distortion = Math.max(0, this.state.distortion - 32);
      this.state.score += 150;
      if (isScale) {
        this.state.scaleState = "sealed";
      } else {
        this.state.clauseState = "sealed";
      }
      this.audio.playSeal();
      this.scene.triggerWaxSealEffect(section);
      navigator.vibrate?.(18);
      const bothSealed = this.state.scaleState === "sealed" && this.state.clauseState === "sealed";
      if (bothSealed) {
        this.state.player.articlesSealed += 1;
        this.state.score += 200;
        this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + 25);
        this.state.distortion = 0;
        if (this.state.articleIndex + 1 >= TREATY_ARTICLES.length) {
          this.state.screen = "gameover";
          this.state.outcome = "ratified";
          this.audio.playFanfare();
          this.scene.setDistortionLevel(0);
          this.syncUI();
          return;
        }
        this.overlay.setFeedback(
          `Article ${this.currentArticle().numeral} sealed and ratified! Preparing next diplomatic folio\u2026`,
          "ok"
        );
        this.syncUI();
        this.advanceTimer = window.setTimeout(() => {
          this.advanceTimer = null;
          if (this.state.screen !== "playing") return;
          this.advanceToNextArticle();
        }, 950);
        return;
      }
      this.overlay.setFeedback(
        isScale ? "Crimson wax seal stamped on Parity Scale! Now verify and seal Section II." : "Crimson wax seal stamped on Treaty Clause! Now balance and seal Section I.",
        "ok"
      );
      this.syncUI();
    }
    advanceToNextArticle() {
      this.state.articleIndex += 1;
      this.state.scaleState = "unverified";
      this.state.clauseState = "unverified";
      this.state.selectedComparisonId = null;
      this.state.selectedClauseId = null;
      this.state.distortion = 0;
      this.scene.resetScaleForArticle();
      this.scene.setDistortionLevel(0);
      this.audio.playParchment();
      this.overlay.setFeedback(
        `Article ${this.currentArticle().numeral}: ${this.currentArticle().subtitle}.`,
        "neutral"
      );
      this.syncUI();
    }
    checkDistortionOverflow() {
      if (this.state.distortion < 100) return;
      this.state.distortion = 0;
      this.state.lives = Math.max(0, this.state.lives - 1);
      this.audio.playDistort();
      if (this.state.scaleState === "verified") {
        this.state.scaleState = "unverified";
        this.state.selectedComparisonId = null;
        this.scene.resetScaleForArticle();
      }
      if (this.state.clauseState === "verified") {
        this.state.clauseState = "unverified";
        this.state.selectedClauseId = null;
      }
      if (this.state.lives <= 0) {
        this.state.screen = "gameover";
        this.state.outcome = "rejected";
        this.scene.setDistortionLevel(0);
        this.overlay.setFeedback("Treaty Integrity lost. The accord has been rejected.", "err");
      } else {
        this.overlay.setFeedback(
          "Scribal Distortion! An unsealed section was scrambled and 1 Integrity seal broke. Stamp wax seals promptly!",
          "err"
        );
      }
    }
    toggleMute() {
      this.state.muted = this.audio.toggleMute();
      this.syncUI();
    }
    stepSimulation(dtSeconds) {
      if (this.state.paused || this.state.screen !== "playing") return;
      this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + ENERGY_REGEN_PER_SEC * dtSeconds);
      const unsealedVerifiedCount = (this.state.scaleState === "verified" ? 1 : 0) + (this.state.clauseState === "verified" ? 1 : 0);
      const articleEscalation = 1 + this.state.articleIndex * 0.16;
      const baseRate = unsealedVerifiedCount > 0 ? 5.2 * unsealedVerifiedCount : 1.15;
      this.state.distortion = Math.min(100, this.state.distortion + baseRate * articleEscalation * dtSeconds);
      this.scene.setDistortionLevel(this.state.distortion / 100);
      this.checkDistortionOverflow();
      this.syncUI();
    }
    loop = (now) => {
      const dt = Math.min((now - this.lastTime) / 1e3, 0.1);
      this.lastTime = now;
      if (this.state.screen === "playing" && !this.state.paused) {
        this.stepSimulation(dt);
      }
      this.rafId = window.requestAnimationFrame(this.loop);
    };
    syncUI() {
      this.state.player.energy = Math.round(this.state.energy);
      this.state.player.integrity = this.state.lives;
      this.overlay.render(this.state, this.currentArticle());
    }
    registerGameHandle() {
      const self = this;
      const handle = {
        get state() {
          return self.state;
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
        },
        pause() {
          self.state.paused = true;
        },
        resume() {
          self.state.paused = false;
        },
        startGame() {
          self.startGame();
        },
        selectComparison(optionId) {
          self.selectComparison(optionId);
        },
        selectClause(optionId) {
          self.selectClause(optionId);
        },
        sealSection(section) {
          self.sealSection(section);
        }
      };
      window.game = handle;
    }
    destroy() {
      window.cancelAnimationFrame(this.rafId);
      this.audio.dispose();
      this.phaserGame.destroy(true);
    }
  };
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    new ScalesOfSyntaxApp();
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUxJVnY1MS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9kYXRhL2FydGljbGVzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9EZXNrU2NlbmUudHMiLCAiLi4vc3JjL3VpL092ZXJsYXlDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFRSRUFUWV9BUlRJQ0xFUyB9IGZyb20gJy4vZGF0YS9hcnRpY2xlcyc7XG5pbXBvcnQgeyBEaXBsb21hdGljQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IERlc2tTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Rlc2tTY2VuZSc7XG5pbXBvcnQgeyBPdmVybGF5Q29udHJvbGxlciB9IGZyb20gJy4vdWkvT3ZlcmxheUNvbnRyb2xsZXInO1xuaW1wb3J0IHsgR2FtZUhhbmRsZSwgR2FtZVN0YXRlU25hcHNob3QgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0VBTF9FTkVSR1lfQ09TVCA9IDIwO1xuY29uc3QgRU5FUkdZX1JFR0VOX1BFUl9TRUMgPSA0LjI7XG5cbmNsYXNzIFNjYWxlc09mU3ludGF4QXBwIHtcbiAgcHJpdmF0ZSBhdWRpbzogRGlwbG9tYXRpY0F1ZGlvO1xuICBwcml2YXRlIHNjZW5lOiBEZXNrU2NlbmU7XG4gIHByaXZhdGUgb3ZlcmxheTogT3ZlcmxheUNvbnRyb2xsZXI7XG4gIHByaXZhdGUgcGhhc2VyR2FtZTogUGhhc2VyLkdhbWU7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RUaW1lID0gMDtcbiAgcHJpdmF0ZSBhZHZhbmNlVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IERpcGxvbWF0aWNBdWRpbygpO1xuICAgIHRoaXMuc3RhdGUgPSB0aGlzLmNyZWF0ZUluaXRpYWxTdGF0ZSgpO1xuXG4gICAgdGhpcy5vdmVybGF5ID0gbmV3IE92ZXJsYXlDb250cm9sbGVyKHtcbiAgICAgIG9uU3RhcnQ6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBvblJlc3RhcnQ6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBvblNlbGVjdENvbXBhcmlzb246IChpZCkgPT4gdGhpcy5zZWxlY3RDb21wYXJpc29uKGlkKSxcbiAgICAgIG9uU2VsZWN0Q2xhdXNlOiAoaWQpID0+IHRoaXMuc2VsZWN0Q2xhdXNlKGlkKSxcbiAgICAgIG9uU2VhbFNlY3Rpb246IChzZWMpID0+IHRoaXMuc2VhbFNlY3Rpb24oc2VjKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdGhpcy50b2dnbGVNdXRlKClcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUgPSBuZXcgRGVza1NjZW5lKCgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc2V0TW9kZSh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcbiAgICB9KTtcblxuICAgIHRoaXMucGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzFkMTIwYycsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSXG4gICAgICB9LFxuICAgICAgcmVuZGVyOiB7XG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlXG4gICAgICB9LFxuICAgICAgc2NlbmU6IFt0aGlzLnNjZW5lXVxuICAgIH0pO1xuXG4gICAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gICAgY29uc3QgY2FudmFzID0gdGhpcy5waGFzZXJHYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG4gICAgdGhpcy5yZWdpc3RlckdhbWVIYW5kbGUoKTtcbiAgICB0aGlzLmF1ZGlvLnByZWxvYWQoKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuXG4gICAgdGhpcy5sYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMubG9vcCh0aGlzLmxhc3RUaW1lKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbFN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgb3V0Y29tZTogJ25vbmUnLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBsaXZlczogMyxcbiAgICAgIG1heExpdmVzOiAzLFxuICAgICAgZW5lcmd5OiAxMDAsXG4gICAgICBtYXhFbmVyZ3k6IDEwMCxcbiAgICAgIGRpc3RvcnRpb246IDAsXG4gICAgICBhcnRpY2xlSW5kZXg6IDAsXG4gICAgICB0b3RhbEFydGljbGVzOiBUUkVBVFlfQVJUSUNMRVMubGVuZ3RoLFxuICAgICAgc2NhbGVTdGF0ZTogJ3VudmVyaWZpZWQnLFxuICAgICAgY2xhdXNlU3RhdGU6ICd1bnZlcmlmaWVkJyxcbiAgICAgIHNlbGVjdGVkQ29tcGFyaXNvbklkOiBudWxsLFxuICAgICAgc2VsZWN0ZWRDbGF1c2VJZDogbnVsbCxcbiAgICAgIGF0dGVtcHRzOiAwLFxuICAgICAgY29ycmVjdENoZWNrczogMCxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIHBhdXNlZDogZmFsc2UsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgZW5lcmd5OiAxMDAsXG4gICAgICAgIGludGVncml0eTogMyxcbiAgICAgICAgYXJ0aWNsZXNTZWFsZWQ6IDBcbiAgICAgIH1cbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjdXJyZW50QXJ0aWNsZSgpIHtcbiAgICByZXR1cm4gVFJFQVRZX0FSVElDTEVTW01hdGgubWluKHRoaXMuc3RhdGUuYXJ0aWNsZUluZGV4LCBUUkVBVFlfQVJUSUNMRVMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kS2V5Ym9hcmQoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlTXV0ZSgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ3MnIHx8IGUua2V5ID09PSAnUycpIHtcbiAgICAgICAgaWYgKHRoaXMuc3RhdGUuc2NhbGVTdGF0ZSA9PT0gJ3ZlcmlmaWVkJykge1xuICAgICAgICAgIHRoaXMuc2VhbFNlY3Rpb24oJ3NjYWxlJyk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0ZS5jbGF1c2VTdGF0ZSA9PT0gJ3ZlcmlmaWVkJykge1xuICAgICAgICAgIHRoaXMuc2VhbFNlY3Rpb24oJ2NsYXVzZScpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFkdmFuY2VUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmFkdmFuY2VUaW1lcik7XG4gICAgICB0aGlzLmFkdmFuY2VUaW1lciA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlQYXJjaG1lbnQoKTtcblxuICAgIHRoaXMuc3RhdGUgPSB0aGlzLmNyZWF0ZUluaXRpYWxTdGF0ZSgpO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuXG4gICAgdGhpcy5zY2VuZS5zZXRNb2RlKHRydWUpO1xuICAgIHRoaXMuc2NlbmUucmVzZXRTY2FsZUZvckFydGljbGUoKTtcbiAgICB0aGlzLnNjZW5lLnNldERpc3RvcnRpb25MZXZlbCgwKTtcblxuICAgIHRoaXMub3ZlcmxheS5zZXRGZWVkYmFjayhcbiAgICAgICdBcnRpY2xlIEkgcmVhZHk6IEJhbGFuY2UgaWRlbnRpY2FsIGdyYW1tYXRpY2FsIGNhdGVnb3JpZXMgb24gdGhlIGJyYXNzIHNjYWxlLCB2ZXJpZnkgdGhlIGZvcm1hbCBjbGF1c2UsIHRoZW4gc3RhbXAgY3JpbXNvbiB3YXggc2VhbHMuJyxcbiAgICAgICduZXV0cmFsJ1xuICAgICk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RDb21wYXJpc29uKG9wdGlvbklkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLnNjYWxlU3RhdGUgPT09ICdzZWFsZWQnKSByZXR1cm47XG4gICAgY29uc3QgYXJ0aWNsZSA9IHRoaXMuY3VycmVudEFydGljbGUoKTtcbiAgICBjb25zdCBvcHQgPSBhcnRpY2xlLmNvbXBhcmlzb24ub3B0aW9ucy5maW5kKChvKSA9PiBvLmlkID09PSBvcHRpb25JZCk7XG4gICAgaWYgKCFvcHQpIHJldHVybjtcblxuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGluaygpO1xuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRDb21wYXJpc29uSWQgPSBvcHQuaWQ7XG4gICAgdGhpcy5zdGF0ZS5hdHRlbXB0cyArPSAxO1xuXG4gICAgaWYgKG9wdC52YWxpZCkge1xuICAgICAgdGhpcy5zdGF0ZS5zY2FsZVN0YXRlID0gJ3ZlcmlmaWVkJztcbiAgICAgIHRoaXMuc3RhdGUuY29ycmVjdENoZWNrcyArPSAxO1xuICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSAxMDA7XG4gICAgICB0aGlzLnN0YXRlLmVuZXJneSA9IE1hdGgubWluKHRoaXMuc3RhdGUubWF4RW5lcmd5LCB0aGlzLnN0YXRlLmVuZXJneSArIDEyKTtcbiAgICAgIHRoaXMuc2NlbmUuYXBwbHlTY2FsZUNvbXBhcmlzb24odHJ1ZSwgMCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCYWxhbmNlKCk7XG4gICAgICB0aGlzLm92ZXJsYXkuc2V0RmVlZGJhY2sob3B0LmZlZWRiYWNrLCAnb2snKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0ZS5zY2FsZVN0YXRlID0gJ3VudmVyaWZpZWQnO1xuICAgICAgdGhpcy5zdGF0ZS5kaXN0b3J0aW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YXRlLmRpc3RvcnRpb24gKyAxNCk7XG4gICAgICB0aGlzLnN0YXRlLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUuZW5lcmd5IC0gOCk7XG4gICAgICB0aGlzLnNjZW5lLmFwcGx5U2NhbGVDb21wYXJpc29uKGZhbHNlLCBvcHQud2VpZ2h0Qmlhcyk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlFcnJvcigpO1xuICAgICAgdGhpcy5vdmVybGF5LnNldEZlZWRiYWNrKG9wdC5mZWVkYmFjaywgJ2VycicpO1xuICAgICAgdGhpcy5jaGVja0Rpc3RvcnRpb25PdmVyZmxvdygpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0Q2xhdXNlKG9wdGlvbklkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLmNsYXVzZVN0YXRlID09PSAnc2VhbGVkJykgcmV0dXJuO1xuICAgIGNvbnN0IGFydGljbGUgPSB0aGlzLmN1cnJlbnRBcnRpY2xlKCk7XG4gICAgY29uc3Qgb3B0ID0gYXJ0aWNsZS5jbGF1c2Uub3B0aW9ucy5maW5kKChvKSA9PiBvLmlkID09PSBvcHRpb25JZCk7XG4gICAgaWYgKCFvcHQpIHJldHVybjtcblxuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlQYXJjaG1lbnQoKTtcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkQ2xhdXNlSWQgPSBvcHQuaWQ7XG4gICAgdGhpcy5zdGF0ZS5hdHRlbXB0cyArPSAxO1xuXG4gICAgaWYgKG9wdC52YWxpZCkge1xuICAgICAgdGhpcy5zdGF0ZS5jbGF1c2VTdGF0ZSA9ICd2ZXJpZmllZCc7XG4gICAgICB0aGlzLnN0YXRlLmNvcnJlY3RDaGVja3MgKz0gMTtcbiAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gMTAwO1xuICAgICAgdGhpcy5zdGF0ZS5lbmVyZ3kgPSBNYXRoLm1pbih0aGlzLnN0YXRlLm1heEVuZXJneSwgdGhpcy5zdGF0ZS5lbmVyZ3kgKyAxMik7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCYWxhbmNlKCk7XG4gICAgICB0aGlzLm92ZXJsYXkuc2V0RmVlZGJhY2sob3B0LmZlZWRiYWNrLCAnb2snKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0ZS5jbGF1c2VTdGF0ZSA9ICd1bnZlcmlmaWVkJztcbiAgICAgIHRoaXMuc3RhdGUuZGlzdG9ydGlvbiA9IE1hdGgubWluKDEwMCwgdGhpcy5zdGF0ZS5kaXN0b3J0aW9uICsgMTQpO1xuICAgICAgdGhpcy5zdGF0ZS5lbmVyZ3kgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmVuZXJneSAtIDgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3IoKTtcbiAgICAgIHRoaXMub3ZlcmxheS5zZXRGZWVkYmFjayhvcHQuZmVlZGJhY2ssICdlcnInKTtcbiAgICAgIHRoaXMuY2hlY2tEaXN0b3J0aW9uT3ZlcmZsb3coKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHVibGljIHNlYWxTZWN0aW9uKHNlY3Rpb246ICdzY2FsZScgfCAnY2xhdXNlJyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgaXNTY2FsZSA9IHNlY3Rpb24gPT09ICdzY2FsZSc7XG4gICAgY29uc3QgY3VycmVudCA9IGlzU2NhbGUgPyB0aGlzLnN0YXRlLnNjYWxlU3RhdGUgOiB0aGlzLnN0YXRlLmNsYXVzZVN0YXRlO1xuICAgIGlmIChjdXJyZW50ICE9PSAndmVyaWZpZWQnKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5lbmVyZ3kgPCBTRUFMX0VORVJHWV9DT1NUKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlFcnJvcigpO1xuICAgICAgdGhpcy5vdmVybGF5LnNldEZlZWRiYWNrKCdJbnN1ZmZpY2llbnQgSW5rIEVuZXJneSAobmVlZCAyMCkuIFdhaXQgYnJpZWZseSBmb3IgaW5rIHRvIHJlcGxlbmlzaC4nLCAnZXJyJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc3RhdGUuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5lbmVyZ3kgLSBTRUFMX0VORVJHWV9DT1NUKTtcbiAgICB0aGlzLnN0YXRlLmRpc3RvcnRpb24gPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmRpc3RvcnRpb24gLSAzMik7XG4gICAgdGhpcy5zdGF0ZS5zY29yZSArPSAxNTA7XG5cbiAgICBpZiAoaXNTY2FsZSkge1xuICAgICAgdGhpcy5zdGF0ZS5zY2FsZVN0YXRlID0gJ3NlYWxlZCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdGUuY2xhdXNlU3RhdGUgPSAnc2VhbGVkJztcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlTZWFsKCk7XG4gICAgdGhpcy5zY2VuZS50cmlnZ2VyV2F4U2VhbEVmZmVjdChzZWN0aW9uKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE4KTtcblxuICAgIGNvbnN0IGJvdGhTZWFsZWQgPSB0aGlzLnN0YXRlLnNjYWxlU3RhdGUgPT09ICdzZWFsZWQnICYmIHRoaXMuc3RhdGUuY2xhdXNlU3RhdGUgPT09ICdzZWFsZWQnO1xuICAgIGlmIChib3RoU2VhbGVkKSB7XG4gICAgICB0aGlzLnN0YXRlLnBsYXllci5hcnRpY2xlc1NlYWxlZCArPSAxO1xuICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSAyMDA7XG4gICAgICB0aGlzLnN0YXRlLmVuZXJneSA9IE1hdGgubWluKHRoaXMuc3RhdGUubWF4RW5lcmd5LCB0aGlzLnN0YXRlLmVuZXJneSArIDI1KTtcbiAgICAgIHRoaXMuc3RhdGUuZGlzdG9ydGlvbiA9IDA7XG5cbiAgICAgIGlmICh0aGlzLnN0YXRlLmFydGljbGVJbmRleCArIDEgPj0gVFJFQVRZX0FSVElDTEVTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgIHRoaXMuc3RhdGUub3V0Y29tZSA9ICdyYXRpZmllZCc7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUZhbmZhcmUoKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXREaXN0b3J0aW9uTGV2ZWwoMCk7XG4gICAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgdGhpcy5vdmVybGF5LnNldEZlZWRiYWNrKFxuICAgICAgICBgQXJ0aWNsZSAke3RoaXMuY3VycmVudEFydGljbGUoKS5udW1lcmFsfSBzZWFsZWQgYW5kIHJhdGlmaWVkISBQcmVwYXJpbmcgbmV4dCBkaXBsb21hdGljIGZvbGlvXHUyMDI2YCxcbiAgICAgICAgJ29rJ1xuICAgICAgKTtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG5cbiAgICAgIHRoaXMuYWR2YW5jZVRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICB0aGlzLmFkdmFuY2VUaW1lciA9IG51bGw7XG4gICAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIHRoaXMuYWR2YW5jZVRvTmV4dEFydGljbGUoKTtcbiAgICAgIH0sIDk1MCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5vdmVybGF5LnNldEZlZWRiYWNrKFxuICAgICAgaXNTY2FsZVxuICAgICAgICA/ICdDcmltc29uIHdheCBzZWFsIHN0YW1wZWQgb24gUGFyaXR5IFNjYWxlISBOb3cgdmVyaWZ5IGFuZCBzZWFsIFNlY3Rpb24gSUkuJ1xuICAgICAgICA6ICdDcmltc29uIHdheCBzZWFsIHN0YW1wZWQgb24gVHJlYXR5IENsYXVzZSEgTm93IGJhbGFuY2UgYW5kIHNlYWwgU2VjdGlvbiBJLicsXG4gICAgICAnb2snXG4gICAgKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVG9OZXh0QXJ0aWNsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLmFydGljbGVJbmRleCArPSAxO1xuICAgIHRoaXMuc3RhdGUuc2NhbGVTdGF0ZSA9ICd1bnZlcmlmaWVkJztcbiAgICB0aGlzLnN0YXRlLmNsYXVzZVN0YXRlID0gJ3VudmVyaWZpZWQnO1xuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRDb21wYXJpc29uSWQgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRDbGF1c2VJZCA9IG51bGw7XG4gICAgdGhpcy5zdGF0ZS5kaXN0b3J0aW9uID0gMDtcbiAgICB0aGlzLnNjZW5lLnJlc2V0U2NhbGVGb3JBcnRpY2xlKCk7XG4gICAgdGhpcy5zY2VuZS5zZXREaXN0b3J0aW9uTGV2ZWwoMCk7XG4gICAgdGhpcy5hdWRpby5wbGF5UGFyY2htZW50KCk7XG4gICAgdGhpcy5vdmVybGF5LnNldEZlZWRiYWNrKFxuICAgICAgYEFydGljbGUgJHt0aGlzLmN1cnJlbnRBcnRpY2xlKCkubnVtZXJhbH06ICR7dGhpcy5jdXJyZW50QXJ0aWNsZSgpLnN1YnRpdGxlfS5gLFxuICAgICAgJ25ldXRyYWwnXG4gICAgKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0Rpc3RvcnRpb25PdmVyZmxvdygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5kaXN0b3J0aW9uIDwgMTAwKSByZXR1cm47XG5cbiAgICB0aGlzLnN0YXRlLmRpc3RvcnRpb24gPSAwO1xuICAgIHRoaXMuc3RhdGUubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmxpdmVzIC0gMSk7XG4gICAgdGhpcy5hdWRpby5wbGF5RGlzdG9ydCgpO1xuXG4gICAgLy8gQ29ycnVwdCBhbnkgdW5zZWFsZWQgdmVyaWZpZWQgc2VjdGlvbnNcbiAgICBpZiAodGhpcy5zdGF0ZS5zY2FsZVN0YXRlID09PSAndmVyaWZpZWQnKSB7XG4gICAgICB0aGlzLnN0YXRlLnNjYWxlU3RhdGUgPSAndW52ZXJpZmllZCc7XG4gICAgICB0aGlzLnN0YXRlLnNlbGVjdGVkQ29tcGFyaXNvbklkID0gbnVsbDtcbiAgICAgIHRoaXMuc2NlbmUucmVzZXRTY2FsZUZvckFydGljbGUoKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhdGUuY2xhdXNlU3RhdGUgPT09ICd2ZXJpZmllZCcpIHtcbiAgICAgIHRoaXMuc3RhdGUuY2xhdXNlU3RhdGUgPSAndW52ZXJpZmllZCc7XG4gICAgICB0aGlzLnN0YXRlLnNlbGVjdGVkQ2xhdXNlSWQgPSBudWxsO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnN0YXRlLmxpdmVzIDw9IDApIHtcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc3RhdGUub3V0Y29tZSA9ICdyZWplY3RlZCc7XG4gICAgICB0aGlzLnNjZW5lLnNldERpc3RvcnRpb25MZXZlbCgwKTtcbiAgICAgIHRoaXMub3ZlcmxheS5zZXRGZWVkYmFjaygnVHJlYXR5IEludGVncml0eSBsb3N0LiBUaGUgYWNjb3JkIGhhcyBiZWVuIHJlamVjdGVkLicsICdlcnInKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vdmVybGF5LnNldEZlZWRiYWNrKFxuICAgICAgICAnU2NyaWJhbCBEaXN0b3J0aW9uISBBbiB1bnNlYWxlZCBzZWN0aW9uIHdhcyBzY3JhbWJsZWQgYW5kIDEgSW50ZWdyaXR5IHNlYWwgYnJva2UuIFN0YW1wIHdheCBzZWFscyBwcm9tcHRseSEnLFxuICAgICAgICAnZXJyJ1xuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLm11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnBhdXNlZCB8fCB0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAvLyBHZW50bGUgSW5rIEVuZXJneSByZWdlbmVyYXRpb25cbiAgICB0aGlzLnN0YXRlLmVuZXJneSA9IE1hdGgubWluKHRoaXMuc3RhdGUubWF4RW5lcmd5LCB0aGlzLnN0YXRlLmVuZXJneSArIEVORVJHWV9SRUdFTl9QRVJfU0VDICogZHRTZWNvbmRzKTtcblxuICAgIC8vIERpc3RvcnRpb24gcHJlc3N1cmUgYnVpbGRzIGdlbnRseSwgZmFzdGVyIHdoZW4gYSB2ZXJpZmllZCBzZWN0aW9uIGlzIGxlZnQgdW5zZWFsZWRcbiAgICBjb25zdCB1bnNlYWxlZFZlcmlmaWVkQ291bnQgPVxuICAgICAgKHRoaXMuc3RhdGUuc2NhbGVTdGF0ZSA9PT0gJ3ZlcmlmaWVkJyA/IDEgOiAwKSArXG4gICAgICAodGhpcy5zdGF0ZS5jbGF1c2VTdGF0ZSA9PT0gJ3ZlcmlmaWVkJyA/IDEgOiAwKTtcbiAgICBjb25zdCBhcnRpY2xlRXNjYWxhdGlvbiA9IDEgKyB0aGlzLnN0YXRlLmFydGljbGVJbmRleCAqIDAuMTY7XG4gICAgY29uc3QgYmFzZVJhdGUgPSB1bnNlYWxlZFZlcmlmaWVkQ291bnQgPiAwID8gNS4yICogdW5zZWFsZWRWZXJpZmllZENvdW50IDogMS4xNTtcbiAgICB0aGlzLnN0YXRlLmRpc3RvcnRpb24gPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RhdGUuZGlzdG9ydGlvbiArIGJhc2VSYXRlICogYXJ0aWNsZUVzY2FsYXRpb24gKiBkdFNlY29uZHMpO1xuXG4gICAgdGhpcy5zY2VuZS5zZXREaXN0b3J0aW9uTGV2ZWwodGhpcy5zdGF0ZS5kaXN0b3J0aW9uIC8gMTAwKTtcbiAgICB0aGlzLmNoZWNrRGlzdG9ydGlvbk92ZXJmbG93KCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9IChub3c6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oKG5vdyAtIHRoaXMubGFzdFRpbWUpIC8gMTAwMCwgMC4xKTtcbiAgICB0aGlzLmxhc3RUaW1lID0gbm93O1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnN0YXRlLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgfVxuICAgIHRoaXMucmFmSWQgPSB3aW5kb3cucmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBzeW5jVUkoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIuZW5lcmd5ID0gTWF0aC5yb3VuZCh0aGlzLnN0YXRlLmVuZXJneSk7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIuaW50ZWdyaXR5ID0gdGhpcy5zdGF0ZS5saXZlcztcbiAgICB0aGlzLm92ZXJsYXkucmVuZGVyKHRoaXMuc3RhdGUsIHRoaXMuY3VycmVudEFydGljbGUoKSk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLnN0YXRlO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5zdGF0ZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5zdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKSB7XG4gICAgICAgIHNlbGYuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgc2VsZWN0Q29tcGFyaXNvbihvcHRpb25JZDogc3RyaW5nKSB7XG4gICAgICAgIHNlbGYuc2VsZWN0Q29tcGFyaXNvbihvcHRpb25JZCk7XG4gICAgICB9LFxuICAgICAgc2VsZWN0Q2xhdXNlKG9wdGlvbklkOiBzdHJpbmcpIHtcbiAgICAgICAgc2VsZi5zZWxlY3RDbGF1c2Uob3B0aW9uSWQpO1xuICAgICAgfSxcbiAgICAgIHNlYWxTZWN0aW9uKHNlY3Rpb246ICdzY2FsZScgfCAnY2xhdXNlJykge1xuICAgICAgICBzZWxmLnNlYWxTZWN0aW9uKHNlY3Rpb24pO1xuICAgICAgfVxuICAgIH07XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gICAgdGhpcy5waGFzZXJHYW1lLmRlc3Ryb3kodHJ1ZSk7XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIHdpdGggZmFsbGJhY2sgc2VyaWZcbiAgICB9XG4gIH1cbiAgbmV3IFNjYWxlc09mU3ludGF4QXBwKCk7XG59XG5cbmJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCB7IFRyZWF0eUFydGljbGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUUkVBVFlfQVJUSUNMRVM6IFRyZWF0eUFydGljbGVbXSA9IFtcbiAge1xuICAgIGlkOiAnYXJ0aWNsZS0xJyxcbiAgICBudW1lcmFsOiAnSScsXG4gICAgdGl0bGU6ICdBcnRpY2xlIEkgXHUwMEI3IFRoZSBNYXJpdGltZSBDZW5zdXMgQWNjb3JkJyxcbiAgICBzdWJ0aXRsZTogJ0VzdGFibGlzaGluZyBtZXJjaGFudCB0b25uYWdlIHBhcml0eSBhbmQgZW52b3kgYXBwb2ludG1lbnQnLFxuICAgIGNvbXBhcmlzb246IHtcbiAgICAgIHNlbnRlbmNlQmVmb3JlOiAnVGhlIG1lcmNoYW50IGZsZWV0IG9mIFZlcmlkaWEgaXMgbGFyZ2VyIHRoYW4gJyxcbiAgICAgIHNlbnRlbmNlQWZ0ZXI6ICcuJyxcbiAgICAgIGxlZnRQYW5UZXh0OiAnVGhlIG1lcmNoYW50IGZsZWV0IG9mIFZlcmlkaWEnLFxuICAgICAgbGVmdENhdGVnb3J5OiAnRmxlZXQnLFxuICAgICAgb3B0aW9uczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdhMS1jMScsXG4gICAgICAgICAgdGV4dDogJ0F1cmVsaWEnLFxuICAgICAgICAgIGNhdGVnb3J5OiAnTmF0aW9uJyxcbiAgICAgICAgICB2YWxpZDogZmFsc2UsXG4gICAgICAgICAgd2VpZ2h0QmlhczogLTEsXG4gICAgICAgICAgZmVlZGJhY2s6ICdDYXRlZ29yeSBNaXNtYXRjaDogWW91IGNvbXBhcmVkIGEgZmxlZXQgdG8gYW4gZW50aXJlIG5hdGlvbi4gVXNlIFwidGhhdCBvZiBBdXJlbGlhXCIgZm9yIHBhcmFsbGVsIHBhcml0eS4nXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2ExLWMyJyxcbiAgICAgICAgICB0ZXh0OiAndGhhdCBvZiBBdXJlbGlhJyxcbiAgICAgICAgICBjYXRlZ29yeTogJ0ZsZWV0JyxcbiAgICAgICAgICB2YWxpZDogdHJ1ZSxcbiAgICAgICAgICB3ZWlnaHRCaWFzOiAwLFxuICAgICAgICAgIGZlZWRiYWNrOiAnUGFyaXR5IFZlcmlmaWVkISBcInRoYXQgb2YgQXVyZWxpYVwiIGNsZWFubHkgcGFyYWxsZWxzIFwidGhlIG1lcmNoYW50IGZsZWV0IG9mIFZlcmlkaWEuXCIgU3RhbXAgdGhlIHdheCBzZWFsISdcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnYTEtYzMnLFxuICAgICAgICAgIHRleHQ6IFwiQXVyZWxpYSdzIGhhcmJvcnNcIixcbiAgICAgICAgICBjYXRlZ29yeTogJ0hhcmJvcnMnLFxuICAgICAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgICAgICB3ZWlnaHRCaWFzOiAxLFxuICAgICAgICAgIGZlZWRiYWNrOiAnQ2F0ZWdvcnkgTWlzbWF0Y2g6IENvbXBhcmluZyBhIG1lcmNoYW50IGZsZWV0IHRvIGhhcmJvcnMgbWl4ZXMgdHdvIGRpZmZlcmVudCBub3Vucy4nXG4gICAgICAgIH1cbiAgICAgIF1cbiAgICB9LFxuICAgIGNsYXVzZToge1xuICAgICAgZ3JhbW1hckxhYmVsOiAnTWFuZGF0aXZlIFN1Ymp1bmN0aXZlJyxcbiAgICAgIHNlbnRlbmNlQmVmb3JlOiAnVGhlIGFkbWlyYWx0eSBkZW1hbmRlZCB0aGF0IHRoZSBlbnZveSAnLFxuICAgICAgc2VudGVuY2VBZnRlcjogJyBiZWZvcmUgdGhlIGhhcmJvciBiZWxscyBzb3VuZC4nLFxuICAgICAgb3B0aW9uczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdhMS1zMScsXG4gICAgICAgICAgdGV4dDogJ2lzIGFwcG9pbnRlZCcsXG4gICAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnSW5kaWNhdGl2ZSBcImlzIGFwcG9pbnRlZFwiIGZhaWxzIHRoZSBtYW5kYXRpdmUgc3VianVuY3RpdmUgYWZ0ZXIgXCJkZW1hbmRlZCB0aGF0LlwiIFVzZSB0aGUgYmFzZSBmb3JtIFwiYmUuXCInXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2ExLXMyJyxcbiAgICAgICAgICB0ZXh0OiAnYmUgYXBwb2ludGVkJyxcbiAgICAgICAgICB2YWxpZDogdHJ1ZSxcbiAgICAgICAgICBmZWVkYmFjazogJ01hbmRhdGl2ZSBTdWJqdW5jdGl2ZSBMb2NrZWQhIFwiZGVtYW5kZWQgdGhhdCB0aGUgZW52b3kgYmUgYXBwb2ludGVkXCIgdXNlcyB0aGUgZm9ybWFsIGJhc2Ugc3VianVuY3RpdmUuJ1xuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdhMS1zMycsXG4gICAgICAgICAgdGV4dDogJ3dhcyBhcHBvaW50ZWQnLFxuICAgICAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgICAgICBmZWVkYmFjazogJ1Bhc3QgaW5kaWNhdGl2ZSBcIndhcyBhcHBvaW50ZWRcIiBzdGF0ZXMgYSBwYXN0IGZhY3QgcmF0aGVyIHRoYW4gYSBmb3JtYWwgZGlwbG9tYXRpYyBtYW5kYXRlLidcbiAgICAgICAgfVxuICAgICAgXVxuICAgIH1cbiAgfSxcbiAge1xuICAgIGlkOiAnYXJ0aWNsZS0yJyxcbiAgICBudW1lcmFsOiAnSUknLFxuICAgIHRpdGxlOiAnQXJ0aWNsZSBJSSBcdTAwQjcgVGhlIE5vcnRoZXJuIFRyYWRlIENoYXJ0ZXInLFxuICAgIHN1YnRpdGxlOiAnUmVjb25jaWxpbmcgcGx1cmFsIHRhcmlmZiBzY2hlZHVsZXMgYW5kIGNvdW50ZXJmYWN0dWFsIHRlcm1zJyxcbiAgICBjb21wYXJpc29uOiB7XG4gICAgICBzZW50ZW5jZUJlZm9yZTogJ1RoZSB0YXJpZmYgc2NoZWR1bGVzIG9mIHRoZSBOb3J0aGVybiBBY2NvcmQgYXJlIHN0cmljdGVyIHRoYW4gJyxcbiAgICAgIHNlbnRlbmNlQWZ0ZXI6ICcuJyxcbiAgICAgIGxlZnRQYW5UZXh0OiAnVGhlIHRhcmlmZiBzY2hlZHVsZXMgb2YgdGhlIE5vcnRoZXJuIEFjY29yZCcsXG4gICAgICBsZWZ0Q2F0ZWdvcnk6ICdTY2hlZHVsZXMgKFBsdXJhbCknLFxuICAgICAgb3B0aW9uczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdhMi1jMScsXG4gICAgICAgICAgdGV4dDogJ3RoZSBTb3V0aGVybiBQYWN0JyxcbiAgICAgICAgICBjYXRlZ29yeTogJ1RyZWF0eScsXG4gICAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICAgIHdlaWdodEJpYXM6IC0xLFxuICAgICAgICAgIGZlZWRiYWNrOiAnQ2F0ZWdvcnkgTWlzbWF0Y2g6IENvbXBhcmluZyB0YXJpZmYgc2NoZWR1bGVzIHRvIGEgdHJlYXR5IGl0c2VsZiBjcmVhdGVzIGEgZmF1bHR5IGNvbXBhcmlzb24uJ1xuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdhMi1jMicsXG4gICAgICAgICAgdGV4dDogJ3RoYXQgb2YgdGhlIFNvdXRoZXJuIFBhY3QnLFxuICAgICAgICAgIGNhdGVnb3J5OiAnU2luZ3VsYXIgUHJvbm91bicsXG4gICAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICAgIHdlaWdodEJpYXM6IDEsXG4gICAgICAgICAgZmVlZGJhY2s6ICdOdW1iZXIgTWlzbWF0Y2g6IFwidGFyaWZmIHNjaGVkdWxlc1wiIGlzIHBsdXJhbCwgc28gc2luZ3VsYXIgXCJ0aGF0IG9mXCIgY2Fubm90IGJhbGFuY2UgaXRcdTIwMTR1c2UgXCJ0aG9zZSBvZi5cIidcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnYTItYzMnLFxuICAgICAgICAgIHRleHQ6ICd0aG9zZSBvZiB0aGUgU291dGhlcm4gUGFjdCcsXG4gICAgICAgICAgY2F0ZWdvcnk6ICdTY2hlZHVsZXMgKFBsdXJhbCknLFxuICAgICAgICAgIHZhbGlkOiB0cnVlLFxuICAgICAgICAgIHdlaWdodEJpYXM6IDAsXG4gICAgICAgICAgZmVlZGJhY2s6ICdQYXJpdHkgVmVyaWZpZWQhIFBsdXJhbCBcInRob3NlIG9mXCIgbWF0Y2hlcyBwbHVyYWwgXCJ0YXJpZmYgc2NoZWR1bGVzLlwiIFJlYWR5IGZvciBjcmltc29uIHdheCEnXG4gICAgICAgIH1cbiAgICAgIF1cbiAgICB9LFxuICAgIGNsYXVzZToge1xuICAgICAgZ3JhbW1hckxhYmVsOiAnQ291bnRlcmZhY3R1YWwgQ29uZGl0aW9uYWwnLFxuICAgICAgc2VudGVuY2VCZWZvcmU6ICdJZiB0aGUgY2hhcnRlciAnLFxuICAgICAgc2VudGVuY2VBZnRlcjogJyB0b2RheSwgYm9yZGVyIHRvbGxzIHdvdWxkIGNlYXNlIGF0IG9uY2UuJyxcbiAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnYTItczEnLFxuICAgICAgICAgIHRleHQ6ICd3ZXJlIHJhdGlmaWVkJyxcbiAgICAgICAgICB2YWxpZDogdHJ1ZSxcbiAgICAgICAgICBmZWVkYmFjazogJ0NvdW50ZXJmYWN0dWFsIENvbmRpdGlvbmFsIExvY2tlZCEgRm9ybWFsIGNvbnRyYXJ5LXRvLWZhY3QgXCJpZlwiIGNsYXVzZXMgcmVxdWlyZSBzdWJqdW5jdGl2ZSBcIndlcmUuXCInXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2EyLXMyJyxcbiAgICAgICAgICB0ZXh0OiAnd2FzIHJhdGlmaWVkJyxcbiAgICAgICAgICB2YWxpZDogZmFsc2UsXG4gICAgICAgICAgZmVlZGJhY2s6ICdJbmZvcm1hbCBcIndhcyByYXRpZmllZFwiIGJyZWFrcyBmb3JtYWwgdHJlYXR5IGNvdW50ZXJmYWN0dWFsIG1vb2QuIFVzZSBcIndlcmUgcmF0aWZpZWQuXCInXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2EyLXMzJyxcbiAgICAgICAgICB0ZXh0OiAnd291bGQgYmUgcmF0aWZpZWQnLFxuICAgICAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgICAgICBmZWVkYmFjazogJ0F2b2lkIFwid291bGRcIiBpbnNpZGUgdGhlIFwiaWZcIi1jbGF1c2Ugb2YgYSBjb3VudGVyZmFjdHVhbCBjb25kaXRpb25hbDsgcmVzZXJ2ZSBcIndvdWxkXCIgZm9yIHRoZSByZXN1bHQgY2xhdXNlLidcbiAgICAgICAgfVxuICAgICAgXVxuICAgIH1cbiAgfSxcbiAge1xuICAgIGlkOiAnYXJ0aWNsZS0zJyxcbiAgICBudW1lcmFsOiAnSUlJJyxcbiAgICB0aXRsZTogJ0FydGljbGUgSUlJIFx1MDBCNyBUaGUgQXJjaGl2YWwgU292ZXJlaWdudHkgUGFjdCcsXG4gICAgc3VidGl0bGU6ICdQcmVzZXJ2aW5nIGhpc3RvcmljYWwgcmVjb3JkcyBhbmQgZXhlY3V0aXZlIGF0dGVzdGF0aW9uJyxcbiAgICBjb21wYXJpc29uOiB7XG4gICAgICBzZW50ZW5jZUJlZm9yZTogJ1RoZSBkaXBsb21hdGljIGFyY2hpdmVzIG9mIFNvbGlzIGFyZSBmYXIgb2xkZXIgdGhhbiAnLFxuICAgICAgc2VudGVuY2VBZnRlcjogJy4nLFxuICAgICAgbGVmdFBhblRleHQ6ICdUaGUgZGlwbG9tYXRpYyBhcmNoaXZlcyBvZiBTb2xpcycsXG4gICAgICBsZWZ0Q2F0ZWdvcnk6ICdBcmNoaXZlcyAoUGx1cmFsKScsXG4gICAgICBvcHRpb25zOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2EzLWMxJyxcbiAgICAgICAgICB0ZXh0OiAndGhvc2Ugb2YgQ2FzdGVsbGFuJyxcbiAgICAgICAgICBjYXRlZ29yeTogJ0FyY2hpdmVzIChQbHVyYWwpJyxcbiAgICAgICAgICB2YWxpZDogdHJ1ZSxcbiAgICAgICAgICB3ZWlnaHRCaWFzOiAwLFxuICAgICAgICAgIGZlZWRiYWNrOiAnUGFyaXR5IFZlcmlmaWVkISBcInRob3NlIG9mIENhc3RlbGxhblwiIGFjY3VyYXRlbHkgY29tcGFyZXMgYXJjaGl2ZXMgdG8gYXJjaGl2ZXMuJ1xuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdhMy1jMicsXG4gICAgICAgICAgdGV4dDogJ0Nhc3RlbGxhbicsXG4gICAgICAgICAgY2F0ZWdvcnk6ICdSZWFsbScsXG4gICAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICAgIHdlaWdodEJpYXM6IC0xLFxuICAgICAgICAgIGZlZWRiYWNrOiAnQ2F0ZWdvcnkgTWlzbWF0Y2g6IFlvdSBjb21wYXJlZCBkaXBsb21hdGljIGFyY2hpdmVzIHRvIHRoZSByZWFsbSBvZiBDYXN0ZWxsYW4gaXRzZWxmLidcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnYTMtYzMnLFxuICAgICAgICAgIHRleHQ6IFwiQ2FzdGVsbGFuJ3MgY2l0aXplbnNcIixcbiAgICAgICAgICBjYXRlZ29yeTogJ0NpdGl6ZW5zJyxcbiAgICAgICAgICB2YWxpZDogZmFsc2UsXG4gICAgICAgICAgd2VpZ2h0QmlhczogMSxcbiAgICAgICAgICBmZWVkYmFjazogJ0NhdGVnb3J5IE1pc21hdGNoOiBDb21wYXJpbmcgaGlzdG9yaWNhbCBhcmNoaXZlcyB0byBjaXRpemVucyBicmVha3MgZ3JhbW1hdGljYWwgcGFyYWxsZWxpc20uJ1xuICAgICAgICB9XG4gICAgICBdXG4gICAgfSxcbiAgICBjbGF1c2U6IHtcbiAgICAgIGdyYW1tYXJMYWJlbDogJ01hbmRhdGl2ZSBTdWJqdW5jdGl2ZScsXG4gICAgICBzZW50ZW5jZUJlZm9yZTogJ0l0IGlzIGltcGVyYXRpdmUgdGhhdCB0aGUgY2hhbmNlbGxvciAnLFxuICAgICAgc2VudGVuY2VBZnRlcjogJyBldmVyeSBsZWRnZXIgcGVyc29uYWxseS4nLFxuICAgICAgb3B0aW9uczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdhMy1zMScsXG4gICAgICAgICAgdGV4dDogJ3NpZ25zJyxcbiAgICAgICAgICB2YWxpZDogZmFsc2UsXG4gICAgICAgICAgZmVlZGJhY2s6ICdJbmRpY2F0aXZlIFwic2lnbnNcIiBhZGRzIC1zOyBhZnRlciBcIkl0IGlzIGltcGVyYXRpdmUgdGhhdCxcIiB1c2UgdGhlIGJhcmUgYmFzZSB2ZXJiIFwic2lnbi5cIidcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnYTMtczInLFxuICAgICAgICAgIHRleHQ6ICdzaWduZWQnLFxuICAgICAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgICAgICBmZWVkYmFjazogJ1Bhc3QgdGVuc2UgXCJzaWduZWRcIiBjYW5ub3QgZXhwcmVzcyBhIHN0YW5kaW5nIGZvcm1hbCByZXF1aXJlbWVudCBpbiBhIG1hbmRhdGl2ZSBjbGF1c2UuJ1xuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdhMy1zMycsXG4gICAgICAgICAgdGV4dDogJ3NpZ24nLFxuICAgICAgICAgIHZhbGlkOiB0cnVlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnTWFuZGF0aXZlIFN1Ymp1bmN0aXZlIExvY2tlZCEgXCJ0aGF0IHRoZSBjaGFuY2VsbG9yIHNpZ25cIiB1c2VzIHRoZSBjcmlzcCB0aGlyZC1wZXJzb24gYmFzZSB2ZXJiLidcbiAgICAgICAgfVxuICAgICAgXVxuICAgIH1cbiAgfSxcbiAge1xuICAgIGlkOiAnYXJ0aWNsZS00JyxcbiAgICBudW1lcmFsOiAnSVYnLFxuICAgIHRpdGxlOiAnQXJ0aWNsZSBJViBcdTAwQjcgVGhlIEFscGluZSBSYWlsIENvbnZlbnRpb24nLFxuICAgIHN1YnRpdGxlOiAnQmFsYW5jaW5nIGdlcnVuZCBjbGF1c2VzIGFuZCBpbnZlcnRlZCBwYXN0IGNvdW50ZXJmYWN0dWFscycsXG4gICAgY29tcGFyaXNvbjoge1xuICAgICAgc2VudGVuY2VCZWZvcmU6ICdEcmFmdGluZyBhIG11bHRpbGF0ZXJhbCB0cmVhdHkgcmVxdWlyZXMgbW9yZSBwYXRpZW5jZSB0aGFuICcsXG4gICAgICBzZW50ZW5jZUFmdGVyOiAnLicsXG4gICAgICBsZWZ0UGFuVGV4dDogJ0RyYWZ0aW5nIGEgbXVsdGlsYXRlcmFsIHRyZWF0eScsXG4gICAgICBsZWZ0Q2F0ZWdvcnk6ICdHZXJ1bmQgQWN0aW9uJyxcbiAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnYTQtYzEnLFxuICAgICAgICAgIHRleHQ6ICdhIGxvY2FsIGRlY3JlZScsXG4gICAgICAgICAgY2F0ZWdvcnk6ICdEb2N1bWVudCBOb3VuJyxcbiAgICAgICAgICB2YWxpZDogZmFsc2UsXG4gICAgICAgICAgd2VpZ2h0QmlhczogLTEsXG4gICAgICAgICAgZmVlZGJhY2s6ICdDYXRlZ29yeSBNaXNtYXRjaDogXCJEcmFmdGluZy4uLlwiIGlzIGEgZ2VydW5kIGFjdGlvbjsgaXQgbXVzdCBiZSBiYWxhbmNlZCBhZ2FpbnN0IGFub3RoZXIgZ2VydW5kIGFjdGlvbi4nXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2E0LWMyJyxcbiAgICAgICAgICB0ZXh0OiAnYW1lbmRpbmcgYSBsb2NhbCBkZWNyZWUnLFxuICAgICAgICAgIGNhdGVnb3J5OiAnR2VydW5kIEFjdGlvbicsXG4gICAgICAgICAgdmFsaWQ6IHRydWUsXG4gICAgICAgICAgd2VpZ2h0QmlhczogMCxcbiAgICAgICAgICBmZWVkYmFjazogJ1Bhcml0eSBWZXJpZmllZCEgR2VydW5kIFwiRHJhZnRpbmcuLi5cIiBiYWxhbmNlcyBjbGVhbmx5IGFnYWluc3QgZ2VydW5kIFwiYW1lbmRpbmcuLi5cIidcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnYTQtYzMnLFxuICAgICAgICAgIHRleHQ6ICd0byBhbWVuZCBhIGxvY2FsIGRlY3JlZScsXG4gICAgICAgICAgY2F0ZWdvcnk6ICdJbmZpbml0aXZlJyxcbiAgICAgICAgICB2YWxpZDogZmFsc2UsXG4gICAgICAgICAgd2VpZ2h0QmlhczogMSxcbiAgICAgICAgICBmZWVkYmFjazogJ0Zvcm0gTWlzbWF0Y2g6IFBhaXJpbmcgYSBnZXJ1bmQgKFwiRHJhZnRpbmdcIikgd2l0aCBhbiBpbmZpbml0aXZlIChcInRvIGFtZW5kXCIpIHRpcHMgc3RydWN0dXJhbCBwYXJhbGxlbGlzbS4nXG4gICAgICAgIH1cbiAgICAgIF1cbiAgICB9LFxuICAgIGNsYXVzZToge1xuICAgICAgZ3JhbW1hckxhYmVsOiAnQ291bnRlcmZhY3R1YWwgQ29uZGl0aW9uYWwnLFxuICAgICAgc2VudGVuY2VCZWZvcmU6ICdIYWQgdGhlIGRlbGVnYXRlcyAnLFxuICAgICAgc2VudGVuY2VBZnRlcjogJyBvZiB0aGUgc2VjcmV0IGFubmV4LCB0aGV5IHdvdWxkIGhhdmUgYWJzdGFpbmVkLicsXG4gICAgICBvcHRpb25zOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2E0LXMxJyxcbiAgICAgICAgICB0ZXh0OiAnd291bGQgaGF2ZSBrbm93bicsXG4gICAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnTmV2ZXIgcGxhY2UgXCJ3b3VsZCBoYXZlXCIgaW5zaWRlIHRoZSBpbnZlcnRlZCBwYXN0LXBlcmZlY3QgY29uZGl0aW9uIChcIkhhZCB0aGUgZGVsZWdhdGVzLi4uXCIpLidcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnYTQtczInLFxuICAgICAgICAgIHRleHQ6ICdrbm93bicsXG4gICAgICAgICAgdmFsaWQ6IHRydWUsXG4gICAgICAgICAgZmVlZGJhY2s6ICdDb3VudGVyZmFjdHVhbCBDb25kaXRpb25hbCBMb2NrZWQhIEludmVydGVkIFwiSGFkIHRoZSBkZWxlZ2F0ZXMga25vd25cIiBjbGVhbmx5IHJlcGxhY2VzIFwiSWYgdGhleSBoYWQga25vd24uXCInXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2E0LXMzJyxcbiAgICAgICAgICB0ZXh0OiAna25ldycsXG4gICAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnU2ltcGxlIHBhc3QgXCJrbmV3XCIgY2Fubm90IHBhaXIgd2l0aCBhdXhpbGlhcnkgXCJIYWRcIjsgdXNlIHBhc3QgcGFydGljaXBsZSBcImtub3duLlwiJ1xuICAgICAgICB9XG4gICAgICBdXG4gICAgfVxuICB9LFxuICB7XG4gICAgaWQ6ICdhcnRpY2xlLTUnLFxuICAgIG51bWVyYWw6ICdWJyxcbiAgICB0aXRsZTogJ0FydGljbGUgViBcdTAwQjcgVGhlIEdyYW5kIENvbmNvcmRhbmNlIFN0YXR1dGUnLFxuICAgIHN1YnRpdGxlOiAnRmluYWwgcG9wdWxhdGlvbiBwYXJpdHkgYW5kIG5lZ2F0aXZlIG1hbmRhdGl2ZSBtYW5kYXRlJyxcbiAgICBjb21wYXJpc29uOiB7XG4gICAgICBzZW50ZW5jZUJlZm9yZTogJ1RoZSBwb3B1bGF0aW9uIG9mIEtlc3RyZWwgQ2l0eSBub3cgZXhjZWVkcyAnLFxuICAgICAgc2VudGVuY2VBZnRlcjogJy4nLFxuICAgICAgbGVmdFBhblRleHQ6ICdUaGUgcG9wdWxhdGlvbiBvZiBLZXN0cmVsIENpdHknLFxuICAgICAgbGVmdENhdGVnb3J5OiAnUG9wdWxhdGlvbiAoU2luZ3VsYXIpJyxcbiAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnYTUtYzEnLFxuICAgICAgICAgIHRleHQ6ICd0aGUgZW50aXJlIEVhc3Rlcm4gUHJvdmluY2UnLFxuICAgICAgICAgIGNhdGVnb3J5OiAnUmVnaW9uJyxcbiAgICAgICAgICB2YWxpZDogZmFsc2UsXG4gICAgICAgICAgd2VpZ2h0QmlhczogLTEsXG4gICAgICAgICAgZmVlZGJhY2s6ICdDYXRlZ29yeSBNaXNtYXRjaDogQ29tcGFyaW5nIGEgY2l0eVxcJ3MgcG9wdWxhdGlvbiBkaXJlY3RseSB0byBhIGdlb2dyYXBoaWMgcHJvdmluY2UgY29tcGFyZXMgYXBwbGVzIHRvIG9yYW5nZXMuJ1xuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdhNS1jMicsXG4gICAgICAgICAgdGV4dDogJ3Rob3NlIG9mIHRoZSBFYXN0ZXJuIFByb3ZpbmNlJyxcbiAgICAgICAgICBjYXRlZ29yeTogJ1BsdXJhbCBQcm9ub3VuJyxcbiAgICAgICAgICB2YWxpZDogZmFsc2UsXG4gICAgICAgICAgd2VpZ2h0QmlhczogMSxcbiAgICAgICAgICBmZWVkYmFjazogJ051bWJlciBNaXNtYXRjaDogXCJwb3B1bGF0aW9uXCIgaXMgc2luZ3VsYXIsIHNvIHBsdXJhbCBcInRob3NlIG9mXCIgdGlwcyB0aGUgc2NhbGVcdTIwMTR1c2UgXCJ0aGF0IG9mLlwiJ1xuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdhNS1jMycsXG4gICAgICAgICAgdGV4dDogJ3RoYXQgb2YgdGhlIEVhc3Rlcm4gUHJvdmluY2UnLFxuICAgICAgICAgIGNhdGVnb3J5OiAnUG9wdWxhdGlvbiAoU2luZ3VsYXIpJyxcbiAgICAgICAgICB2YWxpZDogdHJ1ZSxcbiAgICAgICAgICB3ZWlnaHRCaWFzOiAwLFxuICAgICAgICAgIGZlZWRiYWNrOiAnUGFyaXR5IFZlcmlmaWVkISBTaW5ndWxhciBcInRoYXQgb2YgdGhlIEVhc3Rlcm4gUHJvdmluY2VcIiBwZXJmZWN0bHkgbWlycm9ycyBcInRoZSBwb3B1bGF0aW9uIG9mIEtlc3RyZWwgQ2l0eS5cIidcbiAgICAgICAgfVxuICAgICAgXVxuICAgIH0sXG4gICAgY2xhdXNlOiB7XG4gICAgICBncmFtbWFyTGFiZWw6ICdNYW5kYXRpdmUgU3VianVuY3RpdmUnLFxuICAgICAgc2VudGVuY2VCZWZvcmU6ICdUaGUgdHJpYnVuYWwgcmVjb21tZW5kZWQgdGhhdCB0aGUgZGlzcHV0ZWQgY2xhdXNlICcsXG4gICAgICBzZW50ZW5jZUFmdGVyOiAnIGZyb20gdGhlIGZpbmFsIHRleHQuJyxcbiAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnYTUtczEnLFxuICAgICAgICAgIHRleHQ6ICdpcyBub3Qgb21pdHRlZCcsXG4gICAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnSW5kaWNhdGl2ZSBcImlzIG5vdCBvbWl0dGVkXCIgYnJlYWtzIHRoZSBuZWdhdGl2ZSBtYW5kYXRpdmUgc3VianVuY3RpdmUgYWZ0ZXIgXCJyZWNvbW1lbmRlZCB0aGF0LlwiJ1xuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdhNS1zMicsXG4gICAgICAgICAgdGV4dDogJ25vdCBiZSBvbWl0dGVkJyxcbiAgICAgICAgICB2YWxpZDogdHJ1ZSxcbiAgICAgICAgICBmZWVkYmFjazogJ01hbmRhdGl2ZSBTdWJqdW5jdGl2ZSBMb2NrZWQhIE5lZ2F0aXZlIHN1Ymp1bmN0aXZlIHBsYWNlcyBcIm5vdFwiIGRpcmVjdGx5IGJlZm9yZSBiYXNlIHZlcmIgXCJiZS5cIidcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnYTUtczMnLFxuICAgICAgICAgIHRleHQ6ICd3b3VsZCBub3QgYmUgb21pdHRlZCcsXG4gICAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnTW9kYWwgXCJ3b3VsZFwiIHNvZnRlbnMgdGhlIGZvcm1hbCBtYW5kYXRpdmUgc3VianVuY3RpdmU7IHVzZSBjb25jaXNlIFwibm90IGJlIG9taXR0ZWQuXCInXG4gICAgICAgIH1cbiAgICAgIF1cbiAgICB9XG4gIH1cbl07XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgRGlwbG9tYXRpY0F1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc2NhbGVzX29mX3N5bnRheF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2NoYW1iZXJfdGhlbWUubXAzJyxcbiAgICAgICAgY2xpbms6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaW5rLndhdicsXG4gICAgICAgIGJhbGFuY2U6ICdhc3NldHMvYXVkaW8vc2Z4X2JhbGFuY2Uud2F2JyxcbiAgICAgICAgcGFyY2htZW50OiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXJjaG1lbnQud2F2JyxcbiAgICAgICAgc2VhbDogJ2Fzc2V0cy9hdWRpby9zZnhfc2VhbC53YXYnLFxuICAgICAgICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9zZnhfZXJyb3Iud2F2JyxcbiAgICAgICAgZGlzdG9ydDogJ2Fzc2V0cy9hdWRpby9zZnhfZGlzdG9ydC53YXYnLFxuICAgICAgICBmYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL3NmeF9mYW5mYXJlLndhdidcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU2FmZSBmYWxsYmFjayBpZiBicm93c2VyIGJsb2NrcyBlYXJseSBkZWNvZGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaW5rKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdjbGluaycsIHsgdm9sdW1lOiAwLjcsIGppdHRlcjogMC4wNiB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5QmFsYW5jZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnYmFsYW5jZScsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlQYXJjaG1lbnQoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3BhcmNobWVudCcsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNlYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3NlYWwnLCB7IHZvbHVtZTogMC45IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlFcnJvcigpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnZXJyb3InLCB7IHZvbHVtZTogMC44IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlEaXN0b3J0KCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdkaXN0b3J0JywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUZhbmZhcmUoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2ZhbmZhcmUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSAhdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm1hbmFnZXIuc2V0TXV0ZWQobmV4dCk7XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBiYXNlQWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIERlc2tTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2xvd0F1cmEhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2NhbGVCYXNlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNjYWxlQmVhbSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsZWZ0UGFuITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJpZ2h0UGFuITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxlZnRXZWlnaHRTbGlwITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSByaWdodFdlaWdodFNsaXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGR1c3RNb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuXG4gIHByaXZhdGUgdGFyZ2V0QW5nbGUgPSAtMC4xNDtcbiAgcHJpdmF0ZSBiZWFtQW5nbGUgPSAtMC4xNDtcbiAgcHJpdmF0ZSBiZWFtVmVsb2NpdHkgPSAwO1xuICBwcml2YXRlIHBhblN3YXkgPSAwO1xuXG4gIHByaXZhdGUgaXNHYW1lcGxheU1vZGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzY2FsZVhSYXRpbyA9IDAuMjY1O1xuICBwcml2YXRlIHRhcmdldFhSYXRpbyA9IDAuMjY1O1xuICBwcml2YXRlIGlzQmFsYW5jZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByaWdodFBhbkxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGRpc3RvcnRpb25MZXZlbCA9IDA7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgb25SZWFkeUNhbGxiYWNrPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihvblJlYWR5PzogKCkgPT4gdm9pZCkge1xuICAgIHN1cGVyKHsga2V5OiAnRGVza1NjZW5lJyB9KTtcbiAgICB0aGlzLm9uUmVhZHlDYWxsYmFjayA9IG9uUmVhZHk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Rlc2tfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2RpcGxvbWF0aWNfZGVzay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NjYWxlX2Jhc2UnLCAnYXNzZXRzL3Nwcml0ZXMvc2NhbGVfYmFzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NjYWxlX2JlYW0nLCAnYXNzZXRzL3Nwcml0ZXMvc2NhbGVfYmVhbS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NjYWxlX3BhbicsICdhc3NldHMvc3ByaXRlcy9zY2FsZV9wYW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3YXhfc2VhbCcsICdhc3NldHMvc3ByaXRlcy93YXhfc2VhbC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbnN1cmVQcm9jZWR1cmFsVGV4dHVyZXMoKTtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGVza19iZycpLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmdsb3dBdXJhID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc29mdF9nbG93JylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXRBbHBoYSgwKVxuICAgICAgLnNldFRpbnQoMHhmNWNmNzIpO1xuXG4gICAgdGhpcy5zY2FsZUJhc2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc2NhbGVfYmFzZScpLnNldE9yaWdpbigwLjUsIDAuOTkpO1xuICAgIHRoaXMubGVmdFBhbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzY2FsZV9wYW4nKS5zZXRPcmlnaW4oMC41LCAwLjQwMik7XG4gICAgdGhpcy5yaWdodFBhbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzY2FsZV9wYW4nKS5zZXRPcmlnaW4oMC41LCAwLjQwMik7XG4gICAgdGhpcy5zY2FsZUJlYW0gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc2NhbGVfYmVhbScpLnNldE9yaWdpbigwLjUsIDAuNjEpO1xuXG4gICAgLy8gU3VidGxlIHBhcmNobWVudCBzbGlwIHNpbGhvdWV0dGVzIHNpdHRpbmcgaW5zaWRlIHRoZSBicmFzcyBkaXNoZXNcbiAgICB0aGlzLmxlZnRXZWlnaHRTbGlwID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNDQsIDE0LCAweGY2ZWJkMilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4OWM3NDMyKVxuICAgICAgLnNldEFscGhhKDAuOTUpO1xuICAgIHRoaXMucmlnaHRXZWlnaHRTbGlwID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNDQsIDE0LCAweGY2ZWJkMilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4OWM3NDMyKVxuICAgICAgLnNldEFscGhhKDApO1xuXG4gICAgLy8gV2FybSBjYW5kbGVsaWdodCBkdXN0IG1vdGVzXG4gICAgdGhpcy5kdXN0TW90ZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDIyOyBpKyspIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigwLCBNYXRoLm1heCgzMjAsIHRoaXMuc2NhbGUud2lkdGgpKSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIE1hdGgubWF4KDI0MCwgdGhpcy5zY2FsZS5oZWlnaHQpKSxcbiAgICAgICAgICAnc29mdF9nbG93J1xuICAgICAgICApXG4gICAgICAgIC5zZXRTY2FsZShQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4wNSwgMC4xNCkpXG4gICAgICAgIC5zZXRUaW50KDB4ZjRkNThkKVxuICAgICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG4gICAgICB0aGlzLmR1c3RNb3Rlcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBtLFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC02LCA5KSxcbiAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtOCwgLTIpLFxuICAgICAgICBiYXNlQWxwaGE6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjA4LCAwLjI2KSxcbiAgICAgICAgcGhhc2U6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMilcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm9uUmVhZHlDYWxsYmFjaz8uKCk7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZVByb2NlZHVyYWxUZXh0dXJlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzb2Z0X2dsb3cnKSkge1xuICAgICAgY29uc3QgdGV4ID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ3NvZnRfZ2xvdycsIDEyOCwgMTI4KTtcbiAgICAgIGlmICh0ZXgpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gdGV4LmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCg2NCwgNjQsIDIsIDY0LCA2NCwgNjIpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDI0OCwgMjIwLCAxKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjQsICdyZ2JhKDI1NSwgMjIwLCAxMzAsIDAuNDUpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMjAwLCA5MCwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCAxMjgsIDEyOCk7XG4gICAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZykgcmV0dXJuO1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIDIwNDgsIGhlaWdodCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgdGhpcy51cGRhdGVTY2FsZVRyYW5zZm9ybSh3aWR0aCwgaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU2NhbGVUcmFuc2Zvcm0od2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NhbGVCYXNlIHx8ICF0aGlzLnNjYWxlQmVhbSkgcmV0dXJuO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IGhlaWdodCA8IDQ3MCB8fCB3aWR0aCA8IDg4MDtcbiAgICBjb25zdCBzY2FsZVVuaXQgPSBjb21wYWN0XG4gICAgICA/IE1hdGgubWluKHdpZHRoIC8gMTEwMCwgaGVpZ2h0IC8gNjQwKSAqIDAuODZcbiAgICAgIDogTWF0aC5taW4od2lkdGggLyAxMjgwLCBoZWlnaHQgLyA3MjApICogMC45NDtcblxuICAgIGNvbnN0IGJhc2VTY2FsZSA9IE1hdGgubWF4KDAuMzYsIE1hdGgubWluKDAuODIsIHNjYWxlVW5pdCAqIDAuOCkpO1xuICAgIGNvbnN0IGJlYW1TY2FsZSA9IGJhc2VTY2FsZSAqIDAuODg7XG4gICAgY29uc3QgcGFuU2NhbGUgPSBiYXNlU2NhbGUgKiAwLjcyO1xuXG4gICAgY29uc3QgZGVza0FuY2hvclkgPSBjb21wYWN0ID8gaGVpZ2h0ICogMC44MSA6IGhlaWdodCAqIDAuODI7XG4gICAgY29uc3QgYW5jaG9yWCA9IHdpZHRoICogdGhpcy5zY2FsZVhSYXRpbztcblxuICAgIHRoaXMuc2NhbGVCYXNlLnNldFBvc2l0aW9uKGFuY2hvclgsIGRlc2tBbmNob3JZKS5zZXRTY2FsZShiYXNlU2NhbGUpO1xuXG4gICAgLy8gRnVsY3J1bSBwaXZvdCBzaXRzIGF0IDI5NHB4IGFib3ZlIGJvdHRvbSBvZiA1MTJweCBzY2FsZV9iYXNlXG4gICAgY29uc3QgZnVsY3J1bVggPSBhbmNob3JYO1xuICAgIGNvbnN0IGZ1bGNydW1ZID0gZGVza0FuY2hvclkgLSAyOTQgKiBiYXNlU2NhbGU7XG5cbiAgICB0aGlzLnNjYWxlQmVhbVxuICAgICAgLnNldFBvc2l0aW9uKGZ1bGNydW1YLCBmdWxjcnVtWSlcbiAgICAgIC5zZXRTY2FsZShiZWFtU2NhbGUpXG4gICAgICAuc2V0Um90YXRpb24odGhpcy5iZWFtQW5nbGUpO1xuXG4gICAgdGhpcy5nbG93QXVyYVxuICAgICAgLnNldFBvc2l0aW9uKGZ1bGNydW1YLCBmdWxjcnVtWSArIDEyICogYmFzZVNjYWxlKVxuICAgICAgLnNldFNjYWxlKGJhc2VTY2FsZSAqIDMuMSk7XG5cbiAgICAvLyBIb29rIGVuZHBvaW50cyBpbiBzb3VyY2UgcGl4ZWxzIHJlbGF0aXZlIHRvIGJlYW0gcGl2b3QgKDI1NiwgNzgpXG4gICAgY29uc3QgaG9va0R4ID0gMjM2ICogYmVhbVNjYWxlO1xuICAgIGNvbnN0IGhvb2tEeSA9IDI2ICogYmVhbVNjYWxlO1xuICAgIGNvbnN0IGNvcyA9IE1hdGguY29zKHRoaXMuYmVhbUFuZ2xlKTtcbiAgICBjb25zdCBzaW4gPSBNYXRoLnNpbih0aGlzLmJlYW1BbmdsZSk7XG5cbiAgICBjb25zdCBsZWZ0SG9va1ggPSBmdWxjcnVtWCArICgtaG9va0R4ICogY29zIC0gaG9va0R5ICogc2luKTtcbiAgICBjb25zdCBsZWZ0SG9va1kgPSBmdWxjcnVtWSArICgtaG9va0R4ICogc2luICsgaG9va0R5ICogY29zKTtcblxuICAgIGNvbnN0IHJpZ2h0SG9va1ggPSBmdWxjcnVtWCArIChob29rRHggKiBjb3MgLSBob29rRHkgKiBzaW4pO1xuICAgIGNvbnN0IHJpZ2h0SG9va1kgPSBmdWxjcnVtWSArIChob29rRHggKiBzaW4gKyBob29rRHkgKiBjb3MpO1xuXG4gICAgdGhpcy5sZWZ0UGFuXG4gICAgICAuc2V0UG9zaXRpb24obGVmdEhvb2tYLCBsZWZ0SG9va1kpXG4gICAgICAuc2V0U2NhbGUocGFuU2NhbGUpXG4gICAgICAuc2V0Um90YXRpb24odGhpcy5wYW5Td2F5KTtcblxuICAgIHRoaXMucmlnaHRQYW5cbiAgICAgIC5zZXRQb3NpdGlvbihyaWdodEhvb2tYLCByaWdodEhvb2tZKVxuICAgICAgLnNldFNjYWxlKHBhblNjYWxlKVxuICAgICAgLnNldFJvdGF0aW9uKHRoaXMucGFuU3dheSk7XG5cbiAgICAvLyBQYXJjaG1lbnQgc2xpcHMgcmVzdGluZyBpbnNpZGUgdGhlIGJyYXNzIGRpc2hlcyAoMjU4cHggYmVsb3cgcmluZyBpbiA1MTJweCBwYW4gc3ByaXRlKVxuICAgIGNvbnN0IGRpc2hEcm9wID0gMjUyICogcGFuU2NhbGU7XG4gICAgY29uc3Qgc2xpcFcgPSBNYXRoLm1heCgzMCwgNjggKiBwYW5TY2FsZSk7XG4gICAgY29uc3Qgc2xpcEggPSBNYXRoLm1heCg4LCAxNiAqIHBhblNjYWxlKTtcblxuICAgIHRoaXMubGVmdFdlaWdodFNsaXBcbiAgICAgIC5zZXRTaXplKHNsaXBXLCBzbGlwSClcbiAgICAgIC5zZXRQb3NpdGlvbihcbiAgICAgICAgbGVmdEhvb2tYIC0gTWF0aC5zaW4odGhpcy5wYW5Td2F5KSAqIGRpc2hEcm9wLFxuICAgICAgICBsZWZ0SG9va1kgKyBNYXRoLmNvcyh0aGlzLnBhblN3YXkpICogZGlzaERyb3BcbiAgICAgIClcbiAgICAgIC5zZXRSb3RhdGlvbih0aGlzLnBhblN3YXkpO1xuXG4gICAgdGhpcy5yaWdodFdlaWdodFNsaXBcbiAgICAgIC5zZXRTaXplKHNsaXBXLCBzbGlwSClcbiAgICAgIC5zZXRQb3NpdGlvbihcbiAgICAgICAgcmlnaHRIb29rWCAtIE1hdGguc2luKHRoaXMucGFuU3dheSkgKiBkaXNoRHJvcCxcbiAgICAgICAgcmlnaHRIb29rWSArIE1hdGguY29zKHRoaXMucGFuU3dheSkgKiBkaXNoRHJvcFxuICAgICAgKVxuICAgICAgLnNldFJvdGF0aW9uKHRoaXMucGFuU3dheSlcbiAgICAgIC5zZXRBbHBoYSh0aGlzLnJpZ2h0UGFuTG9hZGVkID8gMC45NiA6IDApO1xuICB9XG5cbiAgcHVibGljIHNldE1vZGUoZ2FtZXBsYXk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmlzR2FtZXBsYXlNb2RlID0gZ2FtZXBsYXk7XG4gICAgdGhpcy50YXJnZXRYUmF0aW8gPSAwLjI2NTtcbiAgICBpZiAoIWdhbWVwbGF5KSB7XG4gICAgICB0aGlzLmlzQmFsYW5jZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMucmlnaHRQYW5Mb2FkZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMudGFyZ2V0QW5nbGUgPSAwO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNldFNjYWxlRm9yQXJ0aWNsZSgpOiB2b2lkIHtcbiAgICB0aGlzLmlzQmFsYW5jZWQgPSBmYWxzZTtcbiAgICB0aGlzLnJpZ2h0UGFuTG9hZGVkID0gZmFsc2U7XG4gICAgdGhpcy50YXJnZXRBbmdsZSA9IC0wLjE1O1xuICAgIHRoaXMuYmVhbVZlbG9jaXR5IC09IDAuNDU7XG4gIH1cblxuICBwdWJsaWMgYXBwbHlTY2FsZUNvbXBhcmlzb24odmFsaWQ6IGJvb2xlYW4sIHdlaWdodEJpYXM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmlnaHRQYW5Mb2FkZWQgPSB0cnVlO1xuICAgIGlmICh2YWxpZCkge1xuICAgICAgdGhpcy5pc0JhbGFuY2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMudGFyZ2V0QW5nbGUgPSAwO1xuICAgICAgdGhpcy5iZWFtVmVsb2NpdHkgKz0gMC4zNTtcbiAgICAgIHRoaXMuZW1pdEdvbGRlbkJ1cnN0KHRoaXMuc2NhbGVCZWFtLngsIHRoaXMuc2NhbGVCZWFtLnksIDE4LCAweGY3ZDg3Yyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaXNCYWxhbmNlZCA9IGZhbHNlO1xuICAgICAgY29uc3QgdGlwRGlyID0gd2VpZ2h0QmlhcyA+PSAwID8gMSA6IC0xO1xuICAgICAgdGhpcy50YXJnZXRBbmdsZSA9IHRpcERpciAqIDAuMjQ7XG4gICAgICB0aGlzLmJlYW1WZWxvY2l0eSArPSB0aXBEaXIgKiAxLjQ1O1xuICAgICAgdGhpcy5lbWl0R29sZGVuQnVyc3QodGhpcy5yaWdodFBhbi54LCB0aGlzLnJpZ2h0UGFuLnkgKyA4MCwgMTAsIDB4ZDk0ODQ4KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlcldheFNlYWxFZmZlY3Qoc2VjdGlvbjogJ3NjYWxlJyB8ICdjbGF1c2UnKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNjYWxlKSByZXR1cm47XG4gICAgY29uc3QgeCA9IHNlY3Rpb24gPT09ICdzY2FsZScgPyB0aGlzLnNjYWxlLndpZHRoICogMC4yNTUgOiB0aGlzLnNjYWxlLndpZHRoICogMC43NDtcbiAgICBjb25zdCB5ID0gc2VjdGlvbiA9PT0gJ3NjYWxlJyA/IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40MiA6IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40NTtcblxuICAgIGNvbnN0IHN0YW1wID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh4LCB5LCAnd2F4X3NlYWwnKVxuICAgICAgLnNldFNjYWxlKDAuOTIpXG4gICAgICAuc2V0QWxwaGEoMC45NSlcbiAgICAgIC5zZXREZXB0aCgyMCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogc3RhbXAsXG4gICAgICBzY2FsZTogMC40NCxcbiAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlSW4nLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmVtaXRHb2xkZW5CdXJzdCh4LCB5LCAyMiwgMHhmMmM5NjgpO1xuICAgICAgICB0aGlzLmVtaXRHb2xkZW5CdXJzdCh4LCB5LCAxMiwgMHhjOTJjMzApO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMjAsIDAuMDA0KTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBzdGFtcCxcbiAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICBzY2FsZTogMC41NixcbiAgICAgICAgICBkdXJhdGlvbjogNTIwLFxuICAgICAgICAgIGRlbGF5OiAxNDAsXG4gICAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHN0YW1wLmRlc3Ryb3koKVxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXREaXN0b3J0aW9uTGV2ZWwocmF0aW86IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZGlzdG9ydGlvbkxldmVsID0gUGhhc2VyLk1hdGguQ2xhbXAocmF0aW8sIDAsIDEpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0R29sZGVuQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIsIHRpbnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh4LCB5LCAnc29mdF9nbG93JylcbiAgICAgICAgLnNldFNjYWxlKFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjA4LCAwLjIyKSlcbiAgICAgICAgLnNldFRpbnQodGludClcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAgIC5zZXREZXB0aCgyNSk7XG4gICAgICBjb25zdCBhbmdsZSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBzcGVlZCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig0NSwgMTY1KTtcbiAgICAgIGNvbnN0IHR4ID0geCArIE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkO1xuICAgICAgY29uc3QgdHkgPSB5ICsgTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAyMDtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHAsXG4gICAgICAgIHg6IHR4LFxuICAgICAgICB5OiB0eSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjAyLFxuICAgICAgICBkdXJhdGlvbjogUGhhc2VyLk1hdGguQmV0d2VlbigzNjAsIDY4MCksXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcC5kZXN0cm95KClcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBTbW9vdGggaG9yaXpvbnRhbCBnbGlkZSBiZXR3ZWVuIHRpdGxlIGNlbnRlciBhbmQgZ2FtZXBsYXkgbGVmdC1zdGFnZVxuICAgIHRoaXMuc2NhbGVYUmF0aW8gKz0gKHRoaXMudGFyZ2V0WFJhdGlvIC0gdGhpcy5zY2FsZVhSYXRpbykgKiBNYXRoLm1pbigxLCBkdCAqIDYpO1xuXG4gICAgLy8gR2VudGxlIGlkbGUgYnJlYXRoaW5nIG9uIHRpdGxlIHNjcmVlbiwgY3Jpc3Agc3ByaW5nLWRhbXBlciBpbiBnYW1lcGxheVxuICAgIGNvbnN0IGRlc2lyZWQgPSB0aGlzLmlzR2FtZXBsYXlNb2RlXG4gICAgICA/IHRoaXMudGFyZ2V0QW5nbGUgKyAodGhpcy5pc0JhbGFuY2VkID8gMCA6IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMSkgKiAwLjAxMilcbiAgICAgIDogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS4xNSkgKiAwLjA2NTtcblxuICAgIGNvbnN0IHN0aWZmbmVzcyA9IDI2O1xuICAgIGNvbnN0IGRhbXBpbmcgPSA0LjY7XG4gICAgY29uc3QgYWNjZWwgPSAoZGVzaXJlZCAtIHRoaXMuYmVhbUFuZ2xlKSAqIHN0aWZmbmVzcyAtIHRoaXMuYmVhbVZlbG9jaXR5ICogZGFtcGluZztcbiAgICB0aGlzLmJlYW1WZWxvY2l0eSArPSBhY2NlbCAqIGR0O1xuICAgIHRoaXMuYmVhbUFuZ2xlICs9IHRoaXMuYmVhbVZlbG9jaXR5ICogZHQ7XG5cbiAgICBjb25zdCB0YXJnZXRTd2F5ID0gUGhhc2VyLk1hdGguQ2xhbXAoLXRoaXMuYmVhbVZlbG9jaXR5ICogMC4xNCwgLTAuMTgsIDAuMTgpO1xuICAgIHRoaXMucGFuU3dheSArPSAodGFyZ2V0U3dheSAtIHRoaXMucGFuU3dheSkgKiBNYXRoLm1pbigxLCBkdCAqIDEwKTtcblxuICAgIC8vIEdvbGRlbiBiYWxhbmNlIGdsb3cgcHVsc2VcbiAgICBjb25zdCB0YXJnZXRBdXJhID0gdGhpcy5pc0JhbGFuY2VkXG4gICAgICA/IDAuNDIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAzLjgpICogMC4xNFxuICAgICAgOiB0aGlzLmRpc3RvcnRpb25MZXZlbCA+IDAuNDVcbiAgICAgICAgPyAwLjEyICsgdGhpcy5kaXN0b3J0aW9uTGV2ZWwgKiAwLjIyXG4gICAgICAgIDogMDtcbiAgICB0aGlzLmdsb3dBdXJhLnNldFRpbnQodGhpcy5pc0JhbGFuY2VkID8gMHhmNWNmNzIgOiAweGQ5MzgzYSk7XG4gICAgdGhpcy5nbG93QXVyYS5zZXRBbHBoYShQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5nbG93QXVyYS5hbHBoYSwgdGFyZ2V0QXVyYSwgTWF0aC5taW4oMSwgZHQgKiA1KSkpO1xuXG4gICAgdGhpcy51cGRhdGVTY2FsZVRyYW5zZm9ybSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyBEcmlmdCBhbWJpZW50IGR1c3QgbW90ZXNcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdE1vdGVzKSB7XG4gICAgICBtLnNwcml0ZS54ICs9IG0udnggKiBkdDtcbiAgICAgIG0uc3ByaXRlLnkgKz0gbS52eSAqIGR0O1xuICAgICAgaWYgKG0uc3ByaXRlLnkgPCAtMjApIG0uc3ByaXRlLnkgPSBoICsgMTU7XG4gICAgICBpZiAobS5zcHJpdGUueCA8IC0yMCkgbS5zcHJpdGUueCA9IHcgKyAxNTtcbiAgICAgIGlmIChtLnNwcml0ZS54ID4gdyArIDIwKSBtLnNwcml0ZS54ID0gLTE1O1xuICAgICAgY29uc3QgZmxpY2tlciA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS43ICsgbS5waGFzZSk7XG4gICAgICBtLnNwcml0ZS5zZXRBbHBoYShtLmJhc2VBbHBoYSAqIGZsaWNrZXIpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IEdhbWVTdGF0ZVNuYXBzaG90LCBUcmVhdHlBcnRpY2xlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE92ZXJsYXlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0Q29tcGFyaXNvbjogKG9wdGlvbklkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uU2VsZWN0Q2xhdXNlOiAob3B0aW9uSWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25TZWFsU2VjdGlvbjogKHNlY3Rpb246ICdzY2FsZScgfCAnY2xhdXNlJykgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgT3ZlcmxheUNvbnRyb2xsZXIge1xuICBwcml2YXRlIGh1ZEJhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd29ya3NwYWNlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja0JhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kTW9kYWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkQXJ0aWNsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZXJneVRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZXJneUZpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRpc3RvcnRpb25UZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkaXN0b3J0aW9uRmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW50ZWdyaXR5U2VhbHM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc2NhbGVTdGF0dXM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXBhcmlzb25TZW50ZW5jZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGVmdFBhblRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJpZ2h0UGFuVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmlnaHRQYW5Ecm9wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wYXJpc29uU2xpcHM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNlYWxTY2FsZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc2NhbGVTZWFsQmFkZ2U6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZm9saW9UaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZm9saW9TdWJ0aXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2xhdXNlVHlwZVRhZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2xhdXNlU3RhdHVzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGF1c2VTZW50ZW5jZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2xhdXNlRHJvcFpvbmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsYXVzZVNsaXBzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzZWFsQ2xhdXNlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGF1c2VTZWFsQmFkZ2U6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZW5kVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZFN1YnRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0U2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXRBcnRpY2xlczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdEFjY3VyYWN5OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGNhbGxiYWNrczogT3ZlcmxheUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBpc0NvYXJzZVBvaW50ZXIgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IE92ZXJsYXlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcblxuICAgIHRoaXMuaHVkQmFyID0gdGhpcy5tdXN0R2V0KCdodWQtYmFyJyk7XG4gICAgdGhpcy53b3Jrc3BhY2UgPSB0aGlzLm11c3RHZXQoJ3dvcmtzcGFjZScpO1xuICAgIHRoaXMuZmVlZGJhY2tCYXIgPSB0aGlzLm11c3RHZXQoJ2ZlZWRiYWNrLWJhcicpO1xuICAgIHRoaXMudGl0bGVNb2RhbCA9IHRoaXMubXVzdEdldCgndGl0bGUtbW9kYWwnKTtcbiAgICB0aGlzLmVuZE1vZGFsID0gdGhpcy5tdXN0R2V0KCdlbmQtbW9kYWwnKTtcblxuICAgIHRoaXMuaHVkQXJ0aWNsZSA9IHRoaXMubXVzdEdldCgnaHVkLWFydGljbGUnKTtcbiAgICB0aGlzLmh1ZFNjb3JlID0gdGhpcy5tdXN0R2V0KCdodWQtc2NvcmUnKTtcbiAgICB0aGlzLmVuZXJneVRleHQgPSB0aGlzLm11c3RHZXQoJ2VuZXJneS10ZXh0Jyk7XG4gICAgdGhpcy5lbmVyZ3lGaWxsID0gdGhpcy5tdXN0R2V0KCdlbmVyZ3ktZmlsbCcpO1xuICAgIHRoaXMuZGlzdG9ydGlvblRleHQgPSB0aGlzLm11c3RHZXQoJ2Rpc3RvcnRpb24tdGV4dCcpO1xuICAgIHRoaXMuZGlzdG9ydGlvbkZpbGwgPSB0aGlzLm11c3RHZXQoJ2Rpc3RvcnRpb24tZmlsbCcpO1xuICAgIHRoaXMuaW50ZWdyaXR5U2VhbHMgPSB0aGlzLm11c3RHZXQoJ2ludGVncml0eS1zZWFscycpO1xuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMubXVzdEdldCgnbXV0ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuc2NhbGVTdGF0dXMgPSB0aGlzLm11c3RHZXQoJ3NjYWxlLXN0YXR1cycpO1xuICAgIHRoaXMuY29tcGFyaXNvblNlbnRlbmNlID0gdGhpcy5tdXN0R2V0KCdjb21wYXJpc29uLXNlbnRlbmNlJyk7XG4gICAgdGhpcy5sZWZ0UGFuVGV4dCA9IHRoaXMubXVzdEdldCgnbGVmdC1wYW4tdGV4dCcpO1xuICAgIHRoaXMucmlnaHRQYW5UZXh0ID0gdGhpcy5tdXN0R2V0KCdyaWdodC1wYW4tdGV4dCcpO1xuICAgIHRoaXMucmlnaHRQYW5Ecm9wID0gdGhpcy5tdXN0R2V0KCdyaWdodC1wYW4tZHJvcCcpO1xuICAgIHRoaXMuY29tcGFyaXNvblNsaXBzID0gdGhpcy5tdXN0R2V0KCdjb21wYXJpc29uLXNsaXBzJyk7XG4gICAgdGhpcy5zZWFsU2NhbGVCdG4gPSB0aGlzLm11c3RHZXQoJ3NlYWwtc2NhbGUtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5zY2FsZVNlYWxCYWRnZSA9IHRoaXMubXVzdEdldCgnc2NhbGUtc2VhbC1iYWRnZScpO1xuXG4gICAgdGhpcy5mb2xpb1RpdGxlID0gdGhpcy5tdXN0R2V0KCdmb2xpby1hcnRpY2xlLXRpdGxlJyk7XG4gICAgdGhpcy5mb2xpb1N1YnRpdGxlID0gdGhpcy5tdXN0R2V0KCdmb2xpby1hcnRpY2xlLXN1YnRpdGxlJyk7XG4gICAgdGhpcy5jbGF1c2VUeXBlVGFnID0gdGhpcy5tdXN0R2V0KCdjbGF1c2UtdHlwZS10YWcnKTtcbiAgICB0aGlzLmNsYXVzZVN0YXR1cyA9IHRoaXMubXVzdEdldCgnY2xhdXNlLXN0YXR1cycpO1xuICAgIHRoaXMuY2xhdXNlU2VudGVuY2UgPSB0aGlzLm11c3RHZXQoJ2NsYXVzZS1zZW50ZW5jZScpO1xuICAgIHRoaXMuY2xhdXNlRHJvcFpvbmUgPSB0aGlzLm11c3RHZXQoJ2NsYXVzZS1kcm9wLXpvbmUnKTtcbiAgICB0aGlzLmNsYXVzZVNsaXBzID0gdGhpcy5tdXN0R2V0KCdjbGF1c2Utc2xpcHMnKTtcbiAgICB0aGlzLnNlYWxDbGF1c2VCdG4gPSB0aGlzLm11c3RHZXQoJ3NlYWwtY2xhdXNlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuY2xhdXNlU2VhbEJhZGdlID0gdGhpcy5tdXN0R2V0KCdjbGF1c2Utc2VhbC1iYWRnZScpO1xuXG4gICAgdGhpcy5lbmRUaXRsZSA9IHRoaXMubXVzdEdldCgnZW5kLXRpdGxlJyk7XG4gICAgdGhpcy5lbmRTdWJ0aXRsZSA9IHRoaXMubXVzdEdldCgnZW5kLXN1YnRpdGxlJyk7XG4gICAgdGhpcy5zdGF0U2NvcmUgPSB0aGlzLm11c3RHZXQoJ3N0YXQtc2NvcmUnKTtcbiAgICB0aGlzLnN0YXRBcnRpY2xlcyA9IHRoaXMubXVzdEdldCgnc3RhdC1hcnRpY2xlcycpO1xuICAgIHRoaXMuc3RhdEFjY3VyYWN5ID0gdGhpcy5tdXN0R2V0KCdzdGF0LWFjY3VyYWN5Jyk7XG5cbiAgICB0aGlzLmJpbmRTdGF0aWNFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZVBvaW50ZXJDb3B5KCk7XG4gIH1cblxuICBwcml2YXRlIG11c3RHZXQoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgcmVxdWlyZWQgVUkgZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWw7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBvaW50ZXJDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IHNjYWxlSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2FsZS10cmF5LWhpbnQnKTtcbiAgICBjb25zdCBjbGF1c2VIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsYXVzZS10cmF5LWhpbnQnKTtcbiAgICBpZiAodGhpcy5pc0NvYXJzZVBvaW50ZXIpIHtcbiAgICAgIGlmIChzY2FsZUhpbnQpIHNjYWxlSGludC50ZXh0Q29udGVudCA9ICdUYXAgYSBjb21wYXJpc29uIHNsaXAgdG8gd2VpZ2ggb24gdGhlIHJpZ2h0IHBhbjonO1xuICAgICAgaWYgKGNsYXVzZUhpbnQpIGNsYXVzZUhpbnQudGV4dENvbnRlbnQgPSAnVGFwIHRoZSBmb3JtYWwgY2xhdXNlIHRvIGluc2VydCBpbnRvIHRoZSB0cmVhdHkgc2xvdDonO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZFN0YXRpY0V2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMubXVzdEdldCgnc3RhcnQtYnRuJyk7XG4gICAgY29uc3QgcmVzdGFydEJ0biA9IHRoaXMubXVzdEdldCgncmVzdGFydC1idG4nKTtcblxuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TdGFydCgpKTtcbiAgICByZXN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0KCkpO1xuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpKTtcblxuICAgIHRoaXMuc2VhbFNjYWxlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TZWFsU2VjdGlvbignc2NhbGUnKSk7XG4gICAgdGhpcy5zZWFsQ2xhdXNlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TZWFsU2VjdGlvbignY2xhdXNlJykpO1xuXG4gICAgLy8gRHJhZy1hbmQtZHJvcCBzdXBwb3J0IGZvciBSaWdodCBTY2FsZSBQYW5cbiAgICB0aGlzLnJpZ2h0UGFuRHJvcC5hZGRFdmVudExpc3RlbmVyKCdkcmFnb3ZlcicsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnJpZ2h0UGFuRHJvcC5jbGFzc0xpc3QuYWRkKCdkcmFnLW92ZXInKTtcbiAgICB9KTtcbiAgICB0aGlzLnJpZ2h0UGFuRHJvcC5hZGRFdmVudExpc3RlbmVyKCdkcmFnbGVhdmUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnJpZ2h0UGFuRHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnLW92ZXInKTtcbiAgICB9KTtcbiAgICB0aGlzLnJpZ2h0UGFuRHJvcC5hZGRFdmVudExpc3RlbmVyKCdkcm9wJywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMucmlnaHRQYW5Ecm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWctb3ZlcicpO1xuICAgICAgY29uc3QgcGF5bG9hZCA9IGUuZGF0YVRyYW5zZmVyPy5nZXREYXRhKCd0ZXh0L3BsYWluJyk7XG4gICAgICBpZiAocGF5bG9hZCAmJiBwYXlsb2FkLnN0YXJ0c1dpdGgoJ2NtcDonKSkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdENvbXBhcmlzb24ocGF5bG9hZC5zbGljZSg0KSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBEcmFnLWFuZC1kcm9wIHN1cHBvcnQgZm9yIFRyZWF0eSBDbGF1c2UgRHJvcCBab25lXG4gICAgdGhpcy5jbGF1c2VEcm9wWm9uZS5hZGRFdmVudExpc3RlbmVyKCdkcmFnb3ZlcicsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmNsYXVzZURyb3Bab25lLmNsYXNzTGlzdC5hZGQoJ2RyYWctb3ZlcicpO1xuICAgIH0pO1xuICAgIHRoaXMuY2xhdXNlRHJvcFpvbmUuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ2xlYXZlJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbGF1c2VEcm9wWm9uZS5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnLW92ZXInKTtcbiAgICB9KTtcbiAgICB0aGlzLmNsYXVzZURyb3Bab25lLmFkZEV2ZW50TGlzdGVuZXIoJ2Ryb3AnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5jbGF1c2VEcm9wWm9uZS5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnLW92ZXInKTtcbiAgICAgIGNvbnN0IHBheWxvYWQgPSBlLmRhdGFUcmFuc2Zlcj8uZ2V0RGF0YSgndGV4dC9wbGFpbicpO1xuICAgICAgaWYgKHBheWxvYWQgJiYgcGF5bG9hZC5zdGFydHNXaXRoKCdjbHM6JykpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RDbGF1c2UocGF5bG9hZC5zbGljZSg0KSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0RmVlZGJhY2sodGV4dDogc3RyaW5nLCB0b25lOiAnbmV1dHJhbCcgfCAnb2snIHwgJ2VycicgPSAnbmV1dHJhbCcpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrQmFyLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLmZlZWRiYWNrQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ29rJywgJ2VycicpO1xuICAgIGlmICh0b25lID09PSAnb2snKSB0aGlzLmZlZWRiYWNrQmFyLmNsYXNzTGlzdC5hZGQoJ29rJyk7XG4gICAgaWYgKHRvbmUgPT09ICdlcnInKSB0aGlzLmZlZWRiYWNrQmFyLmNsYXNzTGlzdC5hZGQoJ2VycicpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QsIGFydGljbGU6IFRyZWF0eUFydGljbGUpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RpdGxlID0gc3RhdGUuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIGNvbnN0IGlzUGxheWluZyA9IHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIGNvbnN0IGlzT3ZlciA9IHN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJztcblxuICAgIHRoaXMudGl0bGVNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy5lbmRNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNPdmVyKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNQbGF5aW5nKTtcbiAgICB0aGlzLndvcmtzcGFjZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNQbGF5aW5nKTtcbiAgICB0aGlzLmZlZWRiYWNrQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuXG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gc3RhdGUubXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcblxuICAgIGlmIChpc092ZXIpIHtcbiAgICAgIGNvbnN0IHJhdGlmaWVkID0gc3RhdGUub3V0Y29tZSA9PT0gJ3JhdGlmaWVkJztcbiAgICAgIHRoaXMuZW5kVGl0bGUudGV4dENvbnRlbnQgPSByYXRpZmllZCA/ICdUcmVhdHkgUmF0aWZpZWQnIDogJ1RyZWF0eSBSZWplY3RlZCc7XG4gICAgICB0aGlzLmVuZFN1YnRpdGxlLnRleHRDb250ZW50ID0gcmF0aWZpZWRcbiAgICAgICAgPyAnRXZlcnkgY2xhdXNlIGFuZCBjb21wYXJpc29uIHBhc3NlZCBkaXBsb21hdGljIG11c3RlciBhbmQgYmVhcnMgeW91ciBjcmltc29uIHNlYWwuJ1xuICAgICAgICA6ICdEaXN0b3J0aW9uIGNvcnJ1cHRlZCB0aGUgdW5zZWFsZWQgYXJ0aWNsZXMuIFJlLWRyYWZ0IHRoZSBhY2NvcmQgd2l0aCBzdGVhZGllciBzZWFscy4nO1xuICAgICAgdGhpcy5zdGF0U2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuc2NvcmUpO1xuICAgICAgdGhpcy5zdGF0QXJ0aWNsZXMudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5wbGF5ZXIuYXJ0aWNsZXNTZWFsZWR9IC8gJHtzdGF0ZS50b3RhbEFydGljbGVzfWA7XG4gICAgICBjb25zdCBhY2MgPSBzdGF0ZS5hdHRlbXB0cyA+IDAgPyBNYXRoLnJvdW5kKChzdGF0ZS5jb3JyZWN0Q2hlY2tzIC8gc3RhdGUuYXR0ZW1wdHMpICogMTAwKSA6IDEwMDtcbiAgICAgIHRoaXMuc3RhdEFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7YWNjfSVgO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICghaXNQbGF5aW5nKSByZXR1cm47XG5cbiAgICAvLyBIVUQgQ291bnRlcnMgJiBNZXRlcnNcbiAgICB0aGlzLmh1ZEFydGljbGUudGV4dENvbnRlbnQgPSBgJHthcnRpY2xlLm51bWVyYWx9IC8gVmA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5zY29yZSk7XG4gICAgdGhpcy5lbmVyZ3lUZXh0LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0ZS5lbmVyZ3kpfWA7XG4gICAgdGhpcy5lbmVyZ3lGaWxsLnN0eWxlLndpZHRoID0gYCR7KHN0YXRlLmVuZXJneSAvIHN0YXRlLm1heEVuZXJneSkgKiAxMDB9JWA7XG4gICAgY29uc3QgZGlzdFBjdCA9IE1hdGgucm91bmQoc3RhdGUuZGlzdG9ydGlvbik7XG4gICAgdGhpcy5kaXN0b3J0aW9uVGV4dC50ZXh0Q29udGVudCA9IGAke2Rpc3RQY3R9JWA7XG4gICAgdGhpcy5kaXN0b3J0aW9uRmlsbC5zdHlsZS53aWR0aCA9IGAke2Rpc3RQY3R9JWA7XG5cbiAgICBjb25zdCBkb3RzID0gdGhpcy5pbnRlZ3JpdHlTZWFscy5xdWVyeVNlbGVjdG9yQWxsKCcuaW50ZWdyaXR5LWRvdCcpO1xuICAgIGRvdHMuZm9yRWFjaCgoZG90LCBpZHgpID0+IHtcbiAgICAgIGRvdC5jbGFzc0xpc3QudG9nZ2xlKCdsb3N0JywgaWR4ID49IHN0YXRlLmxpdmVzKTtcbiAgICB9KTtcblxuICAgIC8vIFNlY3Rpb24gSTogUGFyaXR5IEJhbGFuY2UgU2NhbGVcbiAgICB0aGlzLmxlZnRQYW5UZXh0LnRleHRDb250ZW50ID0gYCR7YXJ0aWNsZS5jb21wYXJpc29uLmxlZnRQYW5UZXh0fSAoJHthcnRpY2xlLmNvbXBhcmlzb24ubGVmdENhdGVnb3J5fSlgO1xuICAgIGNvbnN0IGNob3NlbkNtcCA9IGFydGljbGUuY29tcGFyaXNvbi5vcHRpb25zLmZpbmQoKG8pID0+IG8uaWQgPT09IHN0YXRlLnNlbGVjdGVkQ29tcGFyaXNvbklkKTtcblxuICAgIHRoaXMuc2NhbGVTdGF0dXMuY2xhc3NOYW1lID0gJ3N0YXR1cy1iYWRnZSc7XG4gICAgaWYgKHN0YXRlLnNjYWxlU3RhdGUgPT09ICdzZWFsZWQnKSB7XG4gICAgICB0aGlzLnNjYWxlU3RhdHVzLnRleHRDb250ZW50ID0gJ1NlYWxlZCc7XG4gICAgICB0aGlzLnNjYWxlU3RhdHVzLmNsYXNzTGlzdC5hZGQoJ3NlYWxlZCcpO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuc2NhbGVTdGF0ZSA9PT0gJ3ZlcmlmaWVkJykge1xuICAgICAgdGhpcy5zY2FsZVN0YXR1cy50ZXh0Q29udGVudCA9ICdCYWxhbmNlZCBcdTAwQjcgU2VhbCBOb3cnO1xuICAgICAgdGhpcy5zY2FsZVN0YXR1cy5jbGFzc0xpc3QuYWRkKCd2ZXJpZmllZCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjYWxlU3RhdHVzLnRleHRDb250ZW50ID0gJ1VuYmFsYW5jZWQnO1xuICAgIH1cblxuICAgIGNvbnN0IGNtcEJsYW5rQ2xhc3MgPVxuICAgICAgc3RhdGUuc2NhbGVTdGF0ZSA9PT0gJ3ZlcmlmaWVkJyB8fCBzdGF0ZS5zY2FsZVN0YXRlID09PSAnc2VhbGVkJ1xuICAgICAgICA/ICdibGFuay1oaWdobGlnaHQgZmlsbGVkJ1xuICAgICAgICA6IGNob3NlbkNtcCAmJiAhY2hvc2VuQ21wLnZhbGlkXG4gICAgICAgICAgPyAnYmxhbmstaGlnaGxpZ2h0IGVycm9yJ1xuICAgICAgICAgIDogJ2JsYW5rLWhpZ2hsaWdodCc7XG5cbiAgICB0aGlzLmNvbXBhcmlzb25TZW50ZW5jZS5pbm5lckhUTUwgPSBgJHt0aGlzLmVzY2FwZUh0bWwoYXJ0aWNsZS5jb21wYXJpc29uLnNlbnRlbmNlQmVmb3JlKX08c3BhbiBjbGFzcz1cIiR7Y21wQmxhbmtDbGFzc31cIj4ke3RoaXMuZXNjYXBlSHRtbChjaG9zZW5DbXAgPyBjaG9zZW5DbXAudGV4dCA6ICdfX19fX19fX19fXycpfTwvc3Bhbj4ke3RoaXMuZXNjYXBlSHRtbChhcnRpY2xlLmNvbXBhcmlzb24uc2VudGVuY2VBZnRlcil9YDtcblxuICAgIHRoaXMucmlnaHRQYW5Ecm9wLmNsYXNzTGlzdC50b2dnbGUoJ2JhbGFuY2VkJywgc3RhdGUuc2NhbGVTdGF0ZSA9PT0gJ3ZlcmlmaWVkJyB8fCBzdGF0ZS5zY2FsZVN0YXRlID09PSAnc2VhbGVkJyk7XG4gICAgaWYgKGNob3NlbkNtcCkge1xuICAgICAgdGhpcy5yaWdodFBhblRleHQudGV4dENvbnRlbnQgPSBgJHtjaG9zZW5DbXAudGV4dH0gKCR7Y2hvc2VuQ21wLmNhdGVnb3J5fSlgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJpZ2h0UGFuVGV4dC50ZXh0Q29udGVudCA9ICdBd2FpdGluZyBtYXRjaFx1MjAyNic7XG4gICAgfVxuXG4gICAgY29uc3QgY2FuU2VhbFNjYWxlID0gc3RhdGUuc2NhbGVTdGF0ZSA9PT0gJ3ZlcmlmaWVkJyAmJiBzdGF0ZS5lbmVyZ3kgPj0gMjA7XG4gICAgdGhpcy5zZWFsU2NhbGVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUuc2NhbGVTdGF0ZSAhPT0gJ3ZlcmlmaWVkJyk7XG4gICAgdGhpcy5zZWFsU2NhbGVCdG4uZGlzYWJsZWQgPSAhY2FuU2VhbFNjYWxlO1xuICAgIHRoaXMuc2VhbFNjYWxlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ3B1bHNlJywgY2FuU2VhbFNjYWxlKTtcbiAgICB0aGlzLnNjYWxlU2VhbEJhZGdlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YXRlLnNjYWxlU3RhdGUgIT09ICdzZWFsZWQnKTtcblxuICAgIHRoaXMucmVuZGVyQ29tcGFyaXNvblNsaXBzKHN0YXRlLCBhcnRpY2xlKTtcblxuICAgIC8vIFNlY3Rpb24gSUk6IFRyZWF0eSBGb2xpbyBDbGF1c2VcbiAgICB0aGlzLmZvbGlvVGl0bGUudGV4dENvbnRlbnQgPSBhcnRpY2xlLnRpdGxlO1xuICAgIHRoaXMuZm9saW9TdWJ0aXRsZS50ZXh0Q29udGVudCA9IGFydGljbGUuc3VidGl0bGU7XG4gICAgdGhpcy5jbGF1c2VUeXBlVGFnLnRleHRDb250ZW50ID0gYFNlY3Rpb24gSUkgXHUwMEI3ICR7YXJ0aWNsZS5jbGF1c2UuZ3JhbW1hckxhYmVsfWA7XG5cbiAgICB0aGlzLmNsYXVzZVN0YXR1cy5jbGFzc05hbWUgPSAnc3RhdHVzLWJhZGdlJztcbiAgICBpZiAoc3RhdGUuY2xhdXNlU3RhdGUgPT09ICdzZWFsZWQnKSB7XG4gICAgICB0aGlzLmNsYXVzZVN0YXR1cy50ZXh0Q29udGVudCA9ICdTZWFsZWQnO1xuICAgICAgdGhpcy5jbGF1c2VTdGF0dXMuY2xhc3NMaXN0LmFkZCgnc2VhbGVkJyk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5jbGF1c2VTdGF0ZSA9PT0gJ3ZlcmlmaWVkJykge1xuICAgICAgdGhpcy5jbGF1c2VTdGF0dXMudGV4dENvbnRlbnQgPSAnVmVyaWZpZWQgXHUwMEI3IFNlYWwgTm93JztcbiAgICAgIHRoaXMuY2xhdXNlU3RhdHVzLmNsYXNzTGlzdC5hZGQoJ3ZlcmlmaWVkJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2xhdXNlU3RhdHVzLnRleHRDb250ZW50ID0gJ0RyYWZ0JztcbiAgICB9XG5cbiAgICBjb25zdCBjaG9zZW5DbHMgPSBhcnRpY2xlLmNsYXVzZS5vcHRpb25zLmZpbmQoKG8pID0+IG8uaWQgPT09IHN0YXRlLnNlbGVjdGVkQ2xhdXNlSWQpO1xuICAgIGNvbnN0IGNsc0JsYW5rQ2xhc3MgPVxuICAgICAgc3RhdGUuY2xhdXNlU3RhdGUgPT09ICd2ZXJpZmllZCcgfHwgc3RhdGUuY2xhdXNlU3RhdGUgPT09ICdzZWFsZWQnXG4gICAgICAgID8gJ2JsYW5rLWhpZ2hsaWdodCBmaWxsZWQnXG4gICAgICAgIDogY2hvc2VuQ2xzICYmICFjaG9zZW5DbHMudmFsaWRcbiAgICAgICAgICA/ICdibGFuay1oaWdobGlnaHQgZXJyb3InXG4gICAgICAgICAgOiAnYmxhbmstaGlnaGxpZ2h0JztcblxuICAgIHRoaXMuY2xhdXNlU2VudGVuY2UuaW5uZXJIVE1MID0gYCR7dGhpcy5lc2NhcGVIdG1sKGFydGljbGUuY2xhdXNlLnNlbnRlbmNlQmVmb3JlKX08c3BhbiBjbGFzcz1cIiR7Y2xzQmxhbmtDbGFzc31cIj4ke3RoaXMuZXNjYXBlSHRtbChjaG9zZW5DbHMgPyBjaG9zZW5DbHMudGV4dCA6ICdfX19fX19fX19fXycpfTwvc3Bhbj4ke3RoaXMuZXNjYXBlSHRtbChhcnRpY2xlLmNsYXVzZS5zZW50ZW5jZUFmdGVyKX1gO1xuXG4gICAgY29uc3QgY2FuU2VhbENsYXVzZSA9IHN0YXRlLmNsYXVzZVN0YXRlID09PSAndmVyaWZpZWQnICYmIHN0YXRlLmVuZXJneSA+PSAyMDtcbiAgICB0aGlzLnNlYWxDbGF1c2VCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUuY2xhdXNlU3RhdGUgIT09ICd2ZXJpZmllZCcpO1xuICAgIHRoaXMuc2VhbENsYXVzZUJ0bi5kaXNhYmxlZCA9ICFjYW5TZWFsQ2xhdXNlO1xuICAgIHRoaXMuc2VhbENsYXVzZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdwdWxzZScsIGNhblNlYWxDbGF1c2UpO1xuICAgIHRoaXMuY2xhdXNlU2VhbEJhZGdlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YXRlLmNsYXVzZVN0YXRlICE9PSAnc2VhbGVkJyk7XG5cbiAgICBjb25zdCBsZWRnZXJTY2FsZURvdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZWRnZXItc2NhbGUtZG90Jyk7XG4gICAgY29uc3QgbGVkZ2VyQ2xhdXNlRG90ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xlZGdlci1jbGF1c2UtZG90Jyk7XG4gICAgbGVkZ2VyU2NhbGVEb3Q/LmNsYXNzTGlzdC50b2dnbGUoJ2RvbmUnLCBzdGF0ZS5zY2FsZVN0YXRlID09PSAnc2VhbGVkJyk7XG4gICAgbGVkZ2VyQ2xhdXNlRG90Py5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgc3RhdGUuY2xhdXNlU3RhdGUgPT09ICdzZWFsZWQnKTtcblxuICAgIHRoaXMucmVuZGVyQ2xhdXNlU2xpcHMoc3RhdGUsIGFydGljbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb21wYXJpc29uU2xpcHMoc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90LCBhcnRpY2xlOiBUcmVhdHlBcnRpY2xlKTogdm9pZCB7XG4gICAgY29uc3QgbG9ja2VkID0gc3RhdGUuc2NhbGVTdGF0ZSA9PT0gJ3NlYWxlZCc7XG4gICAgY29uc3QgaGlnaERpc3RvcnRpb24gPSBzdGF0ZS5kaXN0b3J0aW9uID49IDYwICYmIHN0YXRlLnNjYWxlU3RhdGUgPT09ICd2ZXJpZmllZCc7XG4gICAgdGhpcy5jb21wYXJpc29uU2xpcHMuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IG9wdCBvZiBhcnRpY2xlLmNvbXBhcmlzb24ub3B0aW9ucykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjaG9pY2Utc2xpcCc7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBvcHQudGV4dDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IGxvY2tlZDtcbiAgICAgIGJ0bi5kcmFnZ2FibGUgPSAhbG9ja2VkO1xuXG4gICAgICBpZiAoc3RhdGUuc2VsZWN0ZWRDb21wYXJpc29uSWQgPT09IG9wdC5pZCkge1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZChvcHQudmFsaWQgPyAnc2VsZWN0ZWQtb2snIDogJ3NlbGVjdGVkLWVycicpO1xuICAgICAgfVxuICAgICAgaWYgKGhpZ2hEaXN0b3J0aW9uICYmIG9wdC52YWxpZCkge1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnZGlzdG9ydGVkJyk7XG4gICAgICB9XG5cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdkcmFnc3RhcnQnLCAoZSkgPT4ge1xuICAgICAgICBlLmRhdGFUcmFuc2Zlcj8uc2V0RGF0YSgndGV4dC9wbGFpbicsIGBjbXA6JHtvcHQuaWR9YCk7XG4gICAgICB9KTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKCFsb2NrZWQpIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0Q29tcGFyaXNvbihvcHQuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmNvbXBhcmlzb25TbGlwcy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ2xhdXNlU2xpcHMoc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90LCBhcnRpY2xlOiBUcmVhdHlBcnRpY2xlKTogdm9pZCB7XG4gICAgY29uc3QgbG9ja2VkID0gc3RhdGUuY2xhdXNlU3RhdGUgPT09ICdzZWFsZWQnO1xuICAgIGNvbnN0IGhpZ2hEaXN0b3J0aW9uID0gc3RhdGUuZGlzdG9ydGlvbiA+PSA2MCAmJiBzdGF0ZS5jbGF1c2VTdGF0ZSA9PT0gJ3ZlcmlmaWVkJztcbiAgICB0aGlzLmNsYXVzZVNsaXBzLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBvcHQgb2YgYXJ0aWNsZS5jbGF1c2Uub3B0aW9ucykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjaG9pY2Utc2xpcCc7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBvcHQudGV4dDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IGxvY2tlZDtcbiAgICAgIGJ0bi5kcmFnZ2FibGUgPSAhbG9ja2VkO1xuXG4gICAgICBpZiAoc3RhdGUuc2VsZWN0ZWRDbGF1c2VJZCA9PT0gb3B0LmlkKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKG9wdC52YWxpZCA/ICdzZWxlY3RlZC1vaycgOiAnc2VsZWN0ZWQtZXJyJyk7XG4gICAgICB9XG4gICAgICBpZiAoaGlnaERpc3RvcnRpb24gJiYgb3B0LnZhbGlkKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdkaXN0b3J0ZWQnKTtcbiAgICAgIH1cblxuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdzdGFydCcsIChlKSA9PiB7XG4gICAgICAgIGUuZGF0YVRyYW5zZmVyPy5zZXREYXRhKCd0ZXh0L3BsYWluJywgYGNsczoke29wdC5pZH1gKTtcbiAgICAgIH0pO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAoIWxvY2tlZCkgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RDbGF1c2Uob3B0LmlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5jbGF1c2VTbGlwcy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZXNjYXBlSHRtbChzdHI6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHN0clxuICAgICAgLnJlcGxhY2UoLyYvZywgJyZhbXA7JylcbiAgICAgIC5yZXBsYWNlKC88L2csICcmbHQ7JylcbiAgICAgIC5yZXBsYWNlKC8+L2csICcmZ3Q7JylcbiAgICAgIC5yZXBsYWNlKC9cIi9nLCAnJnF1b3Q7Jyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDRVosTUFBTSxrQkFBbUM7QUFBQSxJQUM5QztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osU0FBUztBQUFBLE1BQ1QsT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLFFBQ1YsZ0JBQWdCO0FBQUEsUUFDaEIsZUFBZTtBQUFBLFFBQ2YsYUFBYTtBQUFBLFFBQ2IsY0FBYztBQUFBLFFBQ2QsU0FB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
