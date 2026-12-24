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

  // ../tmp/pf-build-phaser-shim-3gmjXG/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-3gmjXG/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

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
  var EditorialAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "proverb_prose_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm_editorial: "assets/audio/bgm_editorial.mp3",
        paper_rustle: "assets/audio/paper_rustle.wav",
        stamp_correct: "assets/audio/stamp_correct.wav",
        error_mark: "assets/audio/error_mark.wav",
        paper_crumple: "assets/audio/paper_crumple.wav",
        coffee_boost: "assets/audio/coffee_boost.wav",
        round_complete: "assets/audio/round_complete.wav",
        ui_click: "assets/audio/ui_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm_editorial", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/data/rounds.ts
  var ROUNDS = [
    {
      number: 1,
      title: "The Academic Desk",
      subtitle: "Distinguish formal-appropriate metaphors from literal translations and casual slang.",
      timeLimitSeconds: 75,
      cards: [
        {
          id: "shed_light",
          idiom: "Shed light on",
          register: "formal",
          registerLabel: "Formal / Academic",
          illustration: "illus_lantern",
          internationalOrigin: "French",
          internationalEquiv: "\xAB Faire la lumi\xE8re sur \xBB \u2014 clarify hidden facts",
          meaningHint: "Clarify or reveal new understanding",
          trapFeedback: '"Shed light on" means to clarify a complex issue \u2014 check what the scenario is actually describing.'
        },
        {
          id: "spill_tea",
          idiom: "Spill the tea",
          register: "slang",
          registerLabel: "Casual Slang",
          illustration: "illus_teacup",
          internationalOrigin: "Colloquial Trap",
          internationalEquiv: "Informal gossip slang \u2014 weakens academic prose",
          meaningHint: "Share juicy gossip casually",
          trapFeedback: 'Register mismatch! "Spill the tea" is casual gossip slang and undermines a formal essay or analysis.'
        },
        {
          id: "double_edged",
          idiom: "A double-edged sword",
          register: "formal",
          registerLabel: "Formal / Academic",
          illustration: "illus_scales",
          internationalOrigin: "Mandarin",
          internationalEquiv: "\xAB \u53CC\u5203\u5251 \xBB (Shu\u0101ng r\xE8n ji\xE0n) \u2014 both benefit and risk",
          meaningHint: "Has both favorable and harmful consequences",
          trapFeedback: '"A double-edged sword" describes something with both benefits and drawbacks \u2014 try another match.'
        },
        {
          id: "bridge_gap",
          idiom: "Bridge the gap",
          register: "formal",
          registerLabel: "Formal / Academic",
          illustration: "illus_bridge",
          internationalOrigin: "Spanish",
          internationalEquiv: "\xAB Tender un puente \xBB \u2014 connect divided groups",
          meaningHint: "Reduce the divide between two sides",
          trapFeedback: '"Bridge the gap" means connecting two separated groups or ideas \u2014 re-read the scenario carefully.'
        }
      ],
      slips: [
        {
          id: "r1_s1",
          contextTag: "Academic Essay",
          targetRegister: "formal",
          targetRegisterLabel: "Needs Formal",
          promptText: 'In a history paper, you want to say the newly archived letters "clarify and reveal" why the treaty stalled.',
          literalTrapNote: 'Avoid slang like "gossiping" \u2014 keep scholarly tone.',
          correctCardId: "shed_light",
          specificWrongFeedback: {
            spill_tea: 'Register trap! "Spill the tea" is casual slang for gossip \u2014 an academic history paper needs "Shed light on".'
          },
          successFeedback: 'Spot on! "Shed light on" carries formal precision and mirrors French \xAB faire la lumi\xE8re sur \xBB.'
        },
        {
          id: "r1_s2",
          contextTag: "Literal-Translation Trap (ZH)",
          targetRegister: "formal",
          targetRegisterLabel: "Needs Formal",
          promptText: 'A draft argues that rapid automation is "a blade with two sharp sides," boosting output while displacing workers.',
          literalTrapNote: "Literal from Mandarin \xAB \u53CC\u5203\u5251 \xBB \u2014 pick the natural English idiom.",
          correctCardId: "double_edged",
          successFeedback: 'Natural bridge! "A double-edged sword" is the exact formal English equivalent of \xAB \u53CC\u5203\u5251 \xBB.'
        },
        {
          id: "r1_s3",
          contextTag: "Policy Brief",
          targetRegister: "formal",
          targetRegisterLabel: "Needs Formal",
          promptText: 'Your editorial recommends bilingual workshops to "close the wide distance" between local clinics and immigrant families.',
          correctCardId: "bridge_gap",
          successFeedback: 'Well edited! "Bridge the gap" conveys constructive connection in formal policy writing.'
        }
      ]
    },
    {
      number: 2,
      title: "Cross-Cultural Bridges",
      subtitle: "Translate international proverbs into natural English without falling for slang.",
      timeLimitSeconds: 70,
      cards: [
        {
          id: "tip_iceberg",
          idiom: "Tip of the iceberg",
          register: "formal",
          registerLabel: "Formal / Academic",
          illustration: "illus_mountain",
          internationalOrigin: "Japanese",
          internationalEquiv: "\xAB \u6C37\u5C71\u306E\u4E00\u89D2 \xBB (Hy\u014Dzan no ikkaku) \u2014 tiny visible part",
          meaningHint: "Small visible sign of a much larger issue",
          trapFeedback: '"Tip of the iceberg" points to a small visible symptom of a much bigger hidden problem.'
        },
        {
          id: "rome_day",
          idiom: "Rome wasn't built in a day",
          register: "conversational",
          registerLabel: "Conversational",
          illustration: "illus_hourglass",
          internationalOrigin: "Mandarin",
          internationalEquiv: "\xAB \u51B0\u51BB\u4E09\u5C3A\uFF0C\u975E\u4E00\u65E5\u4E4B\u5BD2 \xBB \u2014 deep results take time",
          meaningHint: "Great achievements require patient effort",
          trapFeedback: `"Rome wasn't built in a day" counsels patience for long-term work \u2014 check the scenario context.`
        },
        {
          id: "read_lines",
          idiom: "Read between the lines",
          register: "formal",
          registerLabel: "Formal / Academic",
          illustration: "illus_quill",
          internationalOrigin: "Japanese",
          internationalEquiv: "\xAB \u884C\u9593\u3092\u8AAD\u3080 \xBB (Gy\u014Dkan o yomu) \u2014 infer unstated meaning",
          meaningHint: "Detect implied meaning beyond literal words",
          trapFeedback: '"Read between the lines" means inferring unspoken intent \u2014 match it to an implied-meaning scenario.'
        },
        {
          id: "totally_bombed",
          idiom: "Totally bombed",
          register: "slang",
          registerLabel: "Casual Slang",
          illustration: "illus_teacup",
          internationalOrigin: "Colloquial Trap",
          internationalEquiv: "Overly casual slang \u2014 inappropriate in interviews",
          meaningHint: "Failed dramatically (slang)",
          trapFeedback: 'Too casual! "Totally bombed" is informal slang and sounds unprofessional in essays or interviews.'
        }
      ],
      slips: [
        {
          id: "r2_s1",
          contextTag: "Environmental Essay",
          targetRegister: "formal",
          targetRegisterLabel: "Needs Formal",
          promptText: 'Reported coastal flooding is only "one corner of the ice mountain"; deeper aquifer loss remains unmeasured.',
          literalTrapNote: "Literal from Japanese \xAB \u6C37\u5C71\u306E\u4E00\u89D2 \xBB \u2014 smooth into English.",
          correctCardId: "tip_iceberg",
          successFeedback: 'Crisp translation! "Tip of the iceberg" seamlessly bridges Japanese \xAB \u6C37\u5C71\u306E\u4E00\u89D2 \xBB.'
        },
        {
          id: "r2_s2",
          contextTag: "Literary Analysis",
          targetRegister: "formal",
          targetRegisterLabel: "Needs Formal",
          promptText: `To understand the narrator's quiet irony, readers must "read the empty spaces between printed rows."`,
          literalTrapNote: "Literal from \xAB \u884C\u9593\u3092\u8AAD\u3080 \xBB \u2014 use the standard English idiom.",
          correctCardId: "read_lines",
          successFeedback: 'Sharp nuance! "Read between the lines" captures implied subtext cleanly.'
        },
        {
          id: "r2_s3",
          contextTag: "Scholarship Interview",
          targetRegister: "conversational",
          targetRegisterLabel: "Needs Conversational",
          promptText: "Asked how you grew fluent after an early setback, you remind the panel that lasting mastery takes patient time.",
          correctCardId: "rome_day",
          specificWrongFeedback: {
            totally_bombed: `Register trap! Saying you "totally bombed" is too slangy for an interview \u2014 frame growth with "Rome wasn't built in a day".`
          },
          successFeedback: `Composed and warm! "Rome wasn't built in a day" strikes the right conversational interview tone.`
        }
      ]
    },
    {
      number: 3,
      title: "Register & Tone Audit",
      subtitle: "Guard academic essays against casual shortcuts while matching nuanced metaphors.",
      timeLimitSeconds: 65,
      cards: [
        {
          id: "uncharted_waters",
          idiom: "Uncharted waters",
          register: "formal",
          registerLabel: "Formal / Academic",
          illustration: "illus_compass",
          internationalOrigin: "German",
          internationalEquiv: "\xAB Neuland betreten \xBB \u2014 stepping into unfamiliar territory",
          meaningHint: "An unfamiliar situation without precedent",
          trapFeedback: '"Uncharted waters" refers to unfamiliar, unprecedented territory.'
        },
        {
          id: "no_brainer",
          idiom: "A no-brainer",
          register: "slang",
          registerLabel: "Casual Slang",
          illustration: "illus_teacup",
          internationalOrigin: "Colloquial Trap",
          internationalEquiv: "Casual shorthand \u2014 oversimplifies academic arguments",
          meaningHint: "An effortless, obvious choice (slang)",
          trapFeedback: 'Register mismatch! "A no-brainer" is casual slang that weakens evidence-based academic essays.'
        },
        {
          id: "weigh_pros",
          idiom: "Weigh the pros and cons",
          register: "formal",
          registerLabel: "Formal / Academic",
          illustration: "illus_scales",
          internationalOrigin: "French",
          internationalEquiv: "\xAB Peser le pour et le contre \xBB \u2014 evaluate both sides",
          meaningHint: "Carefully compare advantages and drawbacks",
          trapFeedback: '"Weigh the pros and cons" describes balanced evaluation of trade-offs.'
        },
        {
          id: "eleventh_hour",
          idiom: "At the eleventh hour",
          register: "conversational",
          registerLabel: "Conversational",
          illustration: "illus_hourglass",
          internationalOrigin: "Spanish",
          internationalEquiv: "\xAB A \xFAltima hora \xBB \u2014 at the last possible moment",
          meaningHint: "Just before a deadline expires",
          trapFeedback: '"At the eleventh hour" specifically describes something happening right before a deadline.'
        }
      ],
      slips: [
        {
          id: "r3_s1",
          contextTag: "AI Ethics Thesis",
          targetRegister: "formal",
          targetRegisterLabel: "Needs Formal",
          promptText: 'Lawmakers regulating generative biology are "stepping onto unmapped new land" with no historical precedent.',
          literalTrapNote: "Literal from German \xAB Neuland betreten \xBB.",
          correctCardId: "uncharted_waters",
          successFeedback: 'Authoritative tone! "Uncharted waters" conveys unprecedented territory cleanly.'
        },
        {
          id: "r3_s2",
          contextTag: "Economics Essay",
          targetRegister: "formal",
          targetRegisterLabel: "Needs Formal",
          promptText: "Before adopting congestion pricing, city planners must carefully evaluate both benefits and drawbacks.",
          literalTrapNote: "Avoid slang that dismisses complexity.",
          correctCardId: "weigh_pros",
          specificWrongFeedback: {
            no_brainer: 'Register trap! Calling a policy "a no-brainer" is casual slang \u2014 academic essays "weigh the pros and cons".'
          },
          successFeedback: 'Balanced prose! "Weigh the pros and cons" mirrors French \xAB peser le pour et le contre \xBB.'
        },
        {
          id: "r3_s3",
          contextTag: "Newsroom Feature",
          targetRegister: "conversational",
          targetRegisterLabel: "Needs Conversational",
          promptText: "Delegates salvaged the climate accord minutes before midnight, signing the final clause right before the deadline.",
          correctCardId: "eleventh_hour",
          successFeedback: 'Great journalistic pacing! "At the eleventh hour" captures last-minute urgency.'
        }
      ]
    },
    {
      number: 4,
      title: "Diplomatic & Interview Nuance",
      subtitle: "Choose tactful, culturally resonant metaphors for global communications.",
      timeLimitSeconds: 65,
      cards: [
        {
          id: "meet_halfway",
          idiom: "Meet halfway",
          register: "conversational",
          registerLabel: "Conversational",
          illustration: "illus_bridge",
          internationalOrigin: "French",
          internationalEquiv: "\xAB Mettre de l'eau dans son vin \xBB \u2014 moderate demands",
          meaningHint: "Reach a fair mutual compromise",
          trapFeedback: '"Meet halfway" means both parties make concessions to agree.'
        },
        {
          id: "weather_storm",
          idiom: "Weather the storm",
          register: "formal",
          registerLabel: "Formal / Academic",
          illustration: "illus_mountain",
          internationalOrigin: "Arabic",
          internationalEquiv: "\xAB \u0627\u0644\u0635\u0628\u0631 \u0645\u0641\u062A\u0627\u062D \u0627\u0644\u0641\u0631\u062C \xBB \u2014 endure hardship with steadiness",
          meaningHint: "Survive a severe crisis with resilience",
          trapFeedback: '"Weather the storm" highlights enduring a prolonged crisis until conditions improve.'
        },
        {
          id: "hit_nail",
          idiom: "Hit the nail on the head",
          register: "conversational",
          registerLabel: "Conversational",
          illustration: "illus_compass",
          internationalOrigin: "German",
          internationalEquiv: "\xAB Den Nagel auf den Kopf treffen \xBB \u2014 pinpoint exact truth",
          meaningHint: "Identify the exact core of an issue",
          trapFeedback: '"Hit the nail on the head" means pinpointing an exact diagnosis or truth.'
        },
        {
          id: "bite_chew",
          idiom: "Bite off more than one can chew",
          register: "conversational",
          registerLabel: "Conversational",
          illustration: "illus_scales",
          internationalOrigin: "Spanish",
          internationalEquiv: "\xAB Quien mucho abarca, poco aprieta \xBB \u2014 overcommitting",
          meaningHint: "Take on a task too large to handle well",
          trapFeedback: '"Bite off more than one can chew" warns against overcommitting beyond capacity.'
        }
      ],
      slips: [
        {
          id: "r4_s1",
          contextTag: "Cross-Cultural Mediation",
          targetRegister: "conversational",
          targetRegisterLabel: "Needs Conversational",
          promptText: 'To end the stalemate, both unions agreed to "put a little water in their wine" and compromise on scheduling.',
          literalTrapNote: "Literal from French \xAB mettre de l'eau dans son vin \xBB.",
          correctCardId: "meet_halfway",
          successFeedback: 'Diplomatic and clear! "Meet halfway" captures mutual compromise naturally.'
        },
        {
          id: "r4_s2",
          contextTag: "Leadership Case Study",
          targetRegister: "formal",
          targetRegisterLabel: "Needs Formal",
          promptText: "Diversified supply chains helped the regional hospital endure the severe economic downturn intact.",
          correctCardId: "weather_storm",
          successFeedback: 'Strong formal metaphor! "Weather the storm" conveys institutional resilience.'
        },
        {
          id: "r4_s3",
          contextTag: "Project Post-Mortem",
          targetRegister: "conversational",
          targetRegisterLabel: "Needs Conversational",
          promptText: 'In your interview reflection, you admit your team "embraced too much and squeezed too little" by launching four apps at once.',
          literalTrapNote: "Literal from Spanish \xAB quien mucho abarca, poco aprieta \xBB.",
          correctCardId: "bite_chew",
          successFeedback: 'Self-aware and natural! "Bite off more than one can chew" translates that proverb cleanly.'
        }
      ]
    },
    {
      number: 5,
      title: "Chief Editor's Final Proof",
      subtitle: "Master-level rhetorical precision under a tight print deadline.",
      timeLimitSeconds: 60,
      cards: [
        {
          id: "watershed_moment",
          idiom: "A watershed moment",
          register: "formal",
          registerLabel: "Formal / Academic",
          illustration: "illus_bridge",
          internationalOrigin: "Mandarin",
          internationalEquiv: "\xAB \u5206\u6C34\u5CAD \xBB (F\u0113nshu\u01D0l\u01D0ng) \u2014 decisive turning point",
          meaningHint: "An event marking a historic shift",
          trapFeedback: '"A watershed moment" marks a decisive historical turning point.'
        },
        {
          id: "silver_lining",
          idiom: "A silver lining",
          register: "conversational",
          registerLabel: "Conversational",
          illustration: "illus_mountain",
          internationalOrigin: "Japanese",
          internationalEquiv: "\xAB \u798D\u3092\u8EE2\u3058\u3066\u798F\u3068\u70BA\u3059 \xBB \u2014 hidden hope inside misfortune",
          meaningHint: "A hopeful advantage inside a difficult situation",
          trapFeedback: '"A silver lining" points to an unexpected benefit inside a setback.'
        },
        {
          id: "storm_teacup",
          idiom: "Storm in a teacup",
          register: "conversational",
          registerLabel: "Conversational",
          illustration: "illus_teacup",
          internationalOrigin: "French",
          internationalEquiv: "\xAB Une temp\xEAte dans un verre d'eau \xBB \u2014 overblown fuss",
          meaningHint: "Great outrage over a trivial matter",
          trapFeedback: '"Storm in a teacup" dismisses a dramatic fuss over something minor.'
        },
        {
          id: "cut_corners",
          idiom: "Cut corners",
          register: "formal",
          registerLabel: "Formal / Academic",
          illustration: "illus_quill",
          internationalOrigin: "German",
          internationalEquiv: "\xAB Am falschen Ende sparen \xBB \u2014 sacrifice quality to save effort",
          meaningHint: "Skip essential steps to save time or cost",
          trapFeedback: '"Cut corners" means sacrificing quality or safety for a shortcut.'
        }
      ],
      slips: [
        {
          id: "r5_s1",
          contextTag: "Capstone History Essay",
          targetRegister: "formal",
          targetRegisterLabel: "Needs Formal",
          promptText: 'The 1948 Universal Declaration served as "a water-dividing mountain ridge" for modern international law.',
          literalTrapNote: "Literal from Mandarin \xAB \u5206\u6C34\u5CAD \xBB \u2014 use the formal English term.",
          correctCardId: "watershed_moment",
          successFeedback: 'Masterful! "A watershed moment" shares the exact geographical metaphor of \xAB \u5206\u6C34\u5CAD \xBB.'
        },
        {
          id: "r5_s2",
          contextTag: "Editorial Op-Ed",
          targetRegister: "conversational",
          targetRegisterLabel: "Needs Conversational",
          promptText: `The week-long uproar over the library's new font proved to be "a hurricane inside a water glass."`,
          literalTrapNote: "Literal from French \xAB une temp\xEAte dans un verre d'eau \xBB.",
          correctCardId: "storm_teacup",
          successFeedback: 'Witty and exact! "Storm in a teacup" captures that French idiom seamlessly.'
        },
        {
          id: "r5_s3",
          contextTag: "Engineering Ethics Review",
          targetRegister: "formal",
          targetRegisterLabel: "Needs Formal",
          promptText: 'The audit concluded that subcontractors "saved money at the wrong end" by skipping structural weld inspections.',
          literalTrapNote: "Literal from German \xAB am falschen Ende sparen \xBB.",
          correctCardId: "cut_corners",
          successFeedback: 'Publication-ready! "Cut corners" precisely names compromising quality for speed.'
        }
      ]
    }
  ];

  // src/scenes/DeskScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var DeskScene = class extends import_phaser.default.Scene {
    bg;
    boostGlow;
    dustMotes = [];
    confetti = [];
    boostActive = false;
    onResizeBound;
    onTickCallback;
    constructor() {
      super({ key: "DeskScene" });
    }
    setTickCallback(cb) {
      this.onTickCallback = cb;
    }
    preload() {
      if (!this.textures.exists("desk_bg")) {
        this.load.image("desk_bg", "assets/backgrounds/desk_bg.png");
      }
      if (!this.textures.exists("wax_seal")) {
        this.load.image("wax_seal", "assets/sprites/wax_seal.png");
      }
    }
    create() {
      this.dustMotes = [];
      this.confetti = [];
      this.boostActive = false;
      this.ensureProceduralTextures();
      this.bg = this.add.image(0, 0, "desk_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.boostGlow = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 15244077, 0).setOrigin(0, 0).setDepth(5);
      const moteCount = 16;
      for (let i = 0; i < moteCount; i++) {
        const sprite = this.add.image(
          import_phaser.default.Math.Between(0, Math.max(100, this.scale.width)),
          import_phaser.default.Math.Between(0, Math.max(100, this.scale.height)),
          "dust_dot"
        ).setDepth(2).setScale(import_phaser.default.Math.FloatBetween(0.35, 0.95));
        this.dustMotes.push({
          sprite,
          vx: import_phaser.default.Math.FloatBetween(4, 14),
          vy: import_phaser.default.Math.FloatBetween(-5, 5),
          baseAlpha: import_phaser.default.Math.FloatBetween(0.14, 0.34),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.layout(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
          this.onResizeBound = void 0;
        }
      });
    }
    ensureProceduralTextures() {
      if (!this.textures.exists("dust_dot")) {
        const canvasTex = this.textures.createCanvas("dust_dot", 16, 16);
        if (canvasTex) {
          const ctx = canvasTex.getContext();
          const grad = ctx.createRadialGradient(8, 8, 1, 8, 8, 8);
          grad.addColorStop(0, "rgba(255, 245, 220, 0.95)");
          grad.addColorStop(1, "rgba(255, 245, 220, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 16, 16);
          canvasTex.refresh();
        }
      }
    }
    layout(width, height) {
      if (!this.bg || !this.boostGlow) return;
      const w = Math.max(1, width);
      const h = Math.max(1, height);
      this.bg.setPosition(w * 0.5, h * 0.5);
      const texW = this.bg.width || 2048;
      const texH = this.bg.height || 1024;
      const coverScale = Math.max(w / texW, h / texH);
      this.bg.setScale(coverScale);
      this.boostGlow.setPosition(0, 0);
      this.boostGlow.setSize(w, h);
    }
    setCoffeeBoostVisual(active) {
      this.boostActive = active;
      if (!this.boostGlow) return;
      this.tweens.killTweensOf(this.boostGlow);
      if (active) {
        this.tweens.add({
          targets: this.boostGlow,
          alpha: { from: 0.08, to: 0.17 },
          duration: 850,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut"
        });
      } else {
        this.tweens.add({
          targets: this.boostGlow,
          alpha: 0,
          duration: 300
        });
      }
    }
    burstCorrect(x, y) {
      const colors = [4157268, 13931566, 16446696, 7054210];
      for (let i = 0; i < 18; i++) {
        const angle = Math.PI * 2 * i / 18 + import_phaser.default.Math.FloatBetween(-0.2, 0.2);
        const speed = import_phaser.default.Math.FloatBetween(80, 220);
        const piece = this.add.rectangle(x, y, import_phaser.default.Math.Between(6, 11), import_phaser.default.Math.Between(4, 8), import_phaser.default.Utils.Array.GetRandom(colors)).setDepth(20);
        this.confetti.push({
          sprite: piece,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          vr: import_phaser.default.Math.FloatBetween(-6, 6),
          swayPhase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2),
          swayFreq: import_phaser.default.Math.FloatBetween(4, 8),
          swayAmp: import_phaser.default.Math.FloatBetween(12, 32),
          life: 0,
          maxLife: import_phaser.default.Math.FloatBetween(0.7, 1.15)
        });
      }
      if (this.textures.exists("wax_seal")) {
        const seal = this.add.image(x, y, "wax_seal").setDepth(22).setScale(0.12).setAlpha(0.95);
        this.tweens.add({
          targets: seal,
          scale: 0.34,
          alpha: 0,
          angle: import_phaser.default.Math.Between(-14, 14),
          duration: 620,
          ease: "Back.easeOut",
          onComplete: () => seal.destroy()
        });
      }
    }
    burstMistake(x, y) {
      this.cameras.main.shake(180, 5e-3);
      const colors = [12867386, 10370340, 14206891];
      for (let i = 0; i < 12; i++) {
        const angle = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
        const speed = import_phaser.default.Math.FloatBetween(55, 160);
        const piece = this.add.rectangle(x, y, import_phaser.default.Math.Between(5, 9), import_phaser.default.Math.Between(4, 7), import_phaser.default.Utils.Array.GetRandom(colors)).setDepth(20);
        this.confetti.push({
          sprite: piece,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 30,
          vr: import_phaser.default.Math.FloatBetween(-8, 8),
          swayPhase: 0,
          swayFreq: 5,
          swayAmp: 15,
          life: 0,
          maxLife: import_phaser.default.Math.FloatBetween(0.45, 0.75)
        });
      }
    }
    burstCoffeeBoost(x, y) {
      const ring = this.add.circle(x, y, 22, 15244077, 0).setStrokeStyle(4, 15244077, 0.9).setDepth(20);
      this.tweens.add({
        targets: ring,
        scale: 9,
        alpha: 0,
        duration: 680,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
    }
    triggerDraftRejection() {
      this.cameras.main.shake(280, 9e-3);
      const cx = this.scale.width * 0.5;
      const cy = this.scale.height * 0.48;
      const sadPaperColors = [16446696, 15326920, 13944238, 11708057, 9274234, 12867386];
      for (let i = 0; i < 72; i++) {
        const angle = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
        const speed = import_phaser.default.Math.FloatBetween(90, 360);
        const w = import_phaser.default.Math.Between(8, 18);
        const h = import_phaser.default.Math.Between(6, 14);
        const scrap = this.add.rectangle(
          cx + import_phaser.default.Math.FloatBetween(-120, 120),
          cy + import_phaser.default.Math.FloatBetween(-60, 60),
          w,
          h,
          import_phaser.default.Utils.Array.GetRandom(sadPaperColors)
        ).setDepth(30).setAngle(import_phaser.default.Math.Between(0, 360));
        this.confetti.push({
          sprite: scrap,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - import_phaser.default.Math.FloatBetween(100, 240),
          vr: import_phaser.default.Math.FloatBetween(-9, 9),
          swayPhase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2),
          swayFreq: import_phaser.default.Math.FloatBetween(3.5, 7.5),
          swayAmp: import_phaser.default.Math.FloatBetween(35, 85),
          life: 0,
          maxLife: import_phaser.default.Math.FloatBetween(1.8, 3)
        });
      }
    }
    burstRoundPublished() {
      const cx = this.scale.width * 0.5;
      const cy = this.scale.height * 0.4;
      const colors = [4157268, 13931566, 16446696, 12867386];
      for (let i = 0; i < 40; i++) {
        const angle = import_phaser.default.Math.FloatBetween(-Math.PI * 0.9, -Math.PI * 0.1);
        const speed = import_phaser.default.Math.FloatBetween(140, 340);
        const piece = this.add.rectangle(cx + import_phaser.default.Math.Between(-100, 100), cy, import_phaser.default.Math.Between(7, 13), import_phaser.default.Math.Between(5, 9), import_phaser.default.Utils.Array.GetRandom(colors)).setDepth(25);
        this.confetti.push({
          sprite: piece,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          vr: import_phaser.default.Math.FloatBetween(-7, 7),
          swayPhase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2),
          swayFreq: import_phaser.default.Math.FloatBetween(4, 7),
          swayAmp: import_phaser.default.Math.FloatBetween(20, 55),
          life: 0,
          maxLife: import_phaser.default.Math.FloatBetween(1.4, 2.2)
        });
      }
    }
    update(time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      if (this.onTickCallback) {
        this.onTickCallback(dt);
      }
      const w = this.scale.width;
      const h = this.scale.height;
      const moteSpeedMult = this.boostActive ? 0.35 : 1;
      for (const m of this.dustMotes) {
        m.sprite.x += m.vx * dt * moteSpeedMult;
        m.sprite.y += (m.vy + Math.sin(time * 12e-4 + m.phase) * 4) * dt * moteSpeedMult;
        m.sprite.setAlpha(m.baseAlpha * (0.75 + 0.25 * Math.sin(time * 2e-3 + m.phase)));
        if (m.sprite.x > w + 20) m.sprite.x = -20;
        if (m.sprite.y < -20) m.sprite.y = h + 20;
        if (m.sprite.y > h + 20) m.sprite.y = -20;
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.life += dt;
        if (c.life >= c.maxLife) {
          c.sprite.destroy();
          this.confetti.splice(i, 1);
          continue;
        }
        c.vy += 380 * dt;
        c.vx *= 1 - 1.4 * dt;
        const sway = Math.sin(c.life * c.swayFreq + c.swayPhase) * c.swayAmp;
        c.sprite.x += (c.vx + sway) * dt;
        c.sprite.y += c.vy * dt;
        c.sprite.rotation += c.vr * dt;
        const remainRatio = 1 - c.life / c.maxLife;
        c.sprite.setAlpha(Math.min(1, remainRatio * 2.2));
      }
    }
  };

  // src/ui/EditorialUI.ts
  var EditorialUI = class {
    callbacks;
    selectedSlipId = null;
    draggingSlipId = null;
    dragStartX = 0;
    dragStartY = 0;
    isDragging = false;
    hoveredCardId = null;
    activeSlipsMap = /* @__PURE__ */ new Map();
    // Cached DOM references
    hudBar = document.getElementById("hud-bar");
    workspace = document.getElementById("workspace");
    feedbackRibbon = document.getElementById("feedback-ribbon");
    feedbackText = document.getElementById("feedback-text");
    slipsList = document.getElementById("slips-list");
    cardsGrid = document.getElementById("cards-grid");
    dragGhost = document.getElementById("drag-ghost");
    hudRoundNum = document.getElementById("hud-round-num");
    hudRoundTitle = document.getElementById("hud-round-title");
    hudTimerPill = document.getElementById("hud-timer-pill");
    hudTimerVal = document.getElementById("hud-timer-val");
    hudTimerFill = document.getElementById("hud-timer-fill");
    hudSlowTag = document.getElementById("hud-slow-tag");
    hudStrikes = document.getElementById("hud-strikes");
    hudScore = document.getElementById("hud-score");
    hudStreak = document.getElementById("hud-streak");
    slipsRemainingLabel = document.getElementById("slips-remaining-label");
    controlHintLabel = document.getElementById("control-hint-label");
    btnCoffee = document.getElementById("btn-coffee");
    coffeeLabel = document.getElementById("coffee-label");
    coffeeSub = document.getElementById("coffee-sub");
    btnMute = document.getElementById("btn-mute");
    overlayTitle = document.getElementById("overlay-title");
    overlayRoundComplete = document.getElementById("overlay-round-complete");
    overlayRejected = document.getElementById("overlay-rejected");
    overlayVictory = document.getElementById("overlay-victory");
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindStaticControls();
      this.bindGlobalPointerEvents();
      this.applyDeviceCopy();
    }
    applyDeviceCopy() {
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      const titleHint = document.getElementById("title-controls-hint");
      if (isTouch) {
        this.controlHintLabel.textContent = "Drag slip to card, or tap both";
        if (titleHint) {
          titleHint.textContent = "Drag & drop slips onto cards, or tap to pair \xB7 Tap Coffee Boost to slow time";
        }
      }
    }
    bindStaticControls() {
      document.getElementById("btn-start")?.addEventListener("click", () => {
        this.callbacks.onStartGame();
      });
      document.getElementById("btn-next-round")?.addEventListener("click", () => {
        this.callbacks.onNextRound();
      });
      document.getElementById("btn-retry-round")?.addEventListener("click", () => {
        this.callbacks.onRetryRound();
      });
      document.getElementById("btn-restart-all")?.addEventListener("click", () => {
        this.callbacks.onRestartAll();
      });
      document.getElementById("btn-play-again")?.addEventListener("click", () => {
        this.callbacks.onRestartAll();
      });
      this.btnCoffee.addEventListener("click", () => {
        const rect = this.btnCoffee.getBoundingClientRect();
        this.callbacks.onActivateCoffee(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
      });
      this.btnMute.addEventListener("click", () => {
        this.callbacks.onToggleMute();
      });
    }
    bindGlobalPointerEvents() {
      window.addEventListener("pointermove", (e) => {
        if (!this.draggingSlipId) return;
        const dx = e.clientX - this.dragStartX;
        const dy = e.clientY - this.dragStartY;
        if (!this.isDragging && Math.hypot(dx, dy) > 8) {
          this.isDragging = true;
          this.beginVisualDrag(this.draggingSlipId, e.clientX, e.clientY);
        }
        if (this.isDragging) {
          this.dragGhost.style.left = `${e.clientX}px`;
          this.dragGhost.style.top = `${e.clientY}px`;
          this.updateHoveredCard(e.clientX, e.clientY);
        }
      });
      const finishDrag = (e) => {
        if (!this.draggingSlipId) return;
        const slipId = this.draggingSlipId;
        const wasDragging = this.isDragging;
        this.draggingSlipId = null;
        this.isDragging = false;
        this.dragGhost.classList.add("hidden");
        this.clearDragSourceStyling();
        if (wasDragging) {
          const cardEl = this.findCardAtPoint(e.clientX, e.clientY);
          this.clearHoveredCard();
          if (cardEl && !cardEl.classList.contains("solved")) {
            const cardId = cardEl.dataset.cardId;
            const rect = cardEl.getBoundingClientRect();
            this.selectedSlipId = null;
            this.refreshSlipSelectionUI();
            this.callbacks.onAttemptMatch(slipId, cardId, rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
          }
        } else {
          this.selectedSlipId = this.selectedSlipId === slipId ? null : slipId;
          this.callbacks.onSelectSlipSound();
          this.refreshSlipSelectionUI();
        }
      };
      window.addEventListener("pointerup", finishDrag);
      window.addEventListener("pointercancel", finishDrag);
    }
    beginVisualDrag(slipId, x, y) {
      const slip = this.activeSlipsMap.get(slipId);
      if (!slip) return;
      this.callbacks.onSelectSlipSound();
      this.dragGhost.innerHTML = `<div style="font-size:11px;color:#c4573a;margin-bottom:3px;">${slip.contextTag}</div><div>${slip.promptText}</div>`;
      this.dragGhost.style.left = `${x}px`;
      this.dragGhost.style.top = `${y}px`;
      this.dragGhost.classList.remove("hidden");
      const sourceEl = this.slipsList.querySelector(`[data-slip-id="${slipId}"]`);
      sourceEl?.classList.add("dragging-source");
    }
    clearDragSourceStyling() {
      this.slipsList.querySelectorAll(".dragging-source").forEach((el) => el.classList.remove("dragging-source"));
    }
    findCardAtPoint(x, y) {
      const el = document.elementFromPoint(x, y);
      if (!el) return null;
      return el.closest(".idiom-card");
    }
    updateHoveredCard(x, y) {
      const cardEl = this.findCardAtPoint(x, y);
      const nextId = cardEl && !cardEl.classList.contains("solved") ? cardEl.dataset.cardId ?? null : null;
      if (nextId === this.hoveredCardId) return;
      this.clearHoveredCard();
      this.hoveredCardId = nextId;
      if (cardEl && nextId) {
        cardEl.classList.add("drop-hover");
      }
    }
    clearHoveredCard() {
      this.cardsGrid.querySelectorAll(".drop-hover").forEach((el) => el.classList.remove("drop-hover"));
      this.hoveredCardId = null;
    }
    refreshSlipSelectionUI() {
      this.slipsList.querySelectorAll(".scenario-slip").forEach((el) => {
        const htmlEl = el;
        htmlEl.classList.toggle("selected", htmlEl.dataset.slipId === this.selectedSlipId);
      });
      if (this.selectedSlipId) {
        this.controlHintLabel.textContent = "Now click or tap the matching idiom card!";
      } else {
        const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
        this.controlHintLabel.textContent = isTouch ? "Drag slip to card, or tap both" : "Drag a slip onto a card (or click both)";
      }
    }
    updateTitleBestScore(bestScore) {
      const el = document.getElementById("title-best-score");
      if (el) {
        el.textContent = bestScore > 0 ? `Best Editorial Score: ${bestScore}` : "";
      }
    }
    setMuteVisual(muted) {
      this.btnMute.textContent = muted ? "Muted" : "Sound";
      this.btnMute.setAttribute("aria-label", muted ? "Unmute audio" : "Mute audio");
    }
    renderRound(round, matchedSlipIds, solvedCardIds) {
      this.workspace.classList.remove("crumpling");
      this.selectedSlipId = null;
      this.draggingSlipId = null;
      this.isDragging = false;
      this.dragGhost.classList.add("hidden");
      this.activeSlipsMap.clear();
      this.hudRoundNum.textContent = `Round ${round.number} / 5`;
      this.hudRoundTitle.textContent = round.title;
      this.slipsList.innerHTML = "";
      for (const slip of round.slips) {
        this.activeSlipsMap.set(slip.id, slip);
        const div = document.createElement("article");
        div.className = "scenario-slip";
        if (matchedSlipIds.has(slip.id)) div.classList.add("matched");
        div.dataset.slipId = slip.id;
        div.setAttribute("tabindex", "0");
        const literalHtml = slip.literalTrapNote ? `<div class="slip-literal-note">${slip.literalTrapNote}</div>` : "";
        div.innerHTML = `
        <div class="slip-meta-row">
          <span class="slip-context-tag">${slip.contextTag}</span>
          <span class="slip-target-reg ${slip.targetRegister}">${slip.targetRegisterLabel}</span>
        </div>
        <div class="slip-text">${slip.promptText}</div>
        ${literalHtml}
      `;
        div.addEventListener("pointerdown", (e) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          this.draggingSlipId = slip.id;
          this.dragStartX = e.clientX;
          this.dragStartY = e.clientY;
          this.isDragging = false;
        });
        this.slipsList.appendChild(div);
      }
      this.cardsGrid.innerHTML = "";
      for (const card of round.cards) {
        const btn = document.createElement("div");
        btn.className = "idiom-card";
        if (solvedCardIds.has(card.id)) btn.classList.add("solved");
        btn.dataset.cardId = card.id;
        btn.setAttribute("role", "button");
        btn.setAttribute("tabindex", "0");
        const statusHtml = solvedCardIds.has(card.id) ? `<span class="card-solved-stamp">\u2713 Matched</span>` : `<span>Drop slip here</span>`;
        btn.innerHTML = `
        <div class="card-top">
          <div class="card-illus-box">
            <img src="assets/sprites/${card.illustration}.png" alt="${card.idiom} illustration" />
          </div>
          <div class="card-title-col">
            <div class="card-idiom-title">${card.idiom}</div>
            <span class="register-badge ${card.register}">${card.registerLabel}</span>
          </div>
        </div>
        <div class="card-equiv">
          <strong>${card.internationalOrigin}:</strong> ${card.internationalEquiv}
        </div>
        <div class="card-status-strip">
          <span>${card.meaningHint}</span>
          ${statusHtml}
        </div>
      `;
        btn.addEventListener("click", () => {
          if (btn.classList.contains("solved")) return;
          if (!this.selectedSlipId) {
            this.setFeedback("Select or drag a Manuscript Slip on the left first, then drop it on this idiom card.", "neutral");
            return;
          }
          const rect = btn.getBoundingClientRect();
          const slipId = this.selectedSlipId;
          this.selectedSlipId = null;
          this.refreshSlipSelectionUI();
          this.callbacks.onAttemptMatch(slipId, card.id, rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
        });
        this.cardsGrid.appendChild(btn);
      }
      this.updateRemainingSlips(round.slips.length - matchedSlipIds.size);
      this.setFeedback(round.subtitle, "neutral");
      this.refreshSlipSelectionUI();
    }
    markMatched(slipId, cardId, remainingSlips) {
      const slipEl = this.slipsList.querySelector(`[data-slip-id="${slipId}"]`);
      slipEl?.classList.add("matched");
      const cardEl = this.cardsGrid.querySelector(`[data-card-id="${cardId}"]`);
      if (cardEl) {
        cardEl.classList.add("solved");
        const statusStrip = cardEl.querySelector(".card-status-strip");
        if (statusStrip) {
          const lastSpan = statusStrip.lastElementChild;
          if (lastSpan) {
            lastSpan.outerHTML = `<span class="card-solved-stamp">\u2713 Published</span>`;
          }
        }
      }
      this.updateRemainingSlips(remainingSlips);
    }
    shakeCardError(cardId) {
      const cardEl = this.cardsGrid.querySelector(`[data-card-id="${cardId}"]`);
      if (!cardEl) return;
      cardEl.classList.remove("shake-error");
      void cardEl.offsetWidth;
      cardEl.classList.add("shake-error");
      window.setTimeout(() => cardEl.classList.remove("shake-error"), 400);
    }
    triggerPaperCrumple() {
      this.workspace.classList.add("crumpling");
    }
    updateRemainingSlips(remaining) {
      this.slipsRemainingLabel.textContent = remaining === 1 ? "1 slip left" : `${remaining} slips left`;
    }
    setFeedback(message, tone) {
      this.feedbackRibbon.classList.remove("ok", "err", "boost");
      if (tone !== "neutral") {
        this.feedbackRibbon.classList.add(tone);
      }
      this.feedbackText.textContent = message;
    }
    syncHud(state) {
      const secs = Math.max(0, Math.ceil(state.timeLeft));
      this.hudTimerVal.textContent = `${secs}s`;
      const pct = Math.max(0, Math.min(100, state.timeLeft / Math.max(1, state.timeLimit) * 100));
      this.hudTimerFill.style.width = `${pct}%`;
      const isBoosted = state.coffeeActiveRemaining > 0;
      const isUrgent = !isBoosted && state.timeLeft <= 15 && state.screen === "playing";
      this.hudTimerPill.classList.toggle("boosted", isBoosted);
      this.hudTimerPill.classList.toggle("urgent", isUrgent);
      this.hudSlowTag.classList.toggle("hidden", !isBoosted);
      const dots = this.hudStrikes.querySelectorAll(".strike-dot");
      dots.forEach((dot, idx) => {
        dot.classList.toggle("used", idx < state.strikes);
      });
      this.hudScore.textContent = String(state.score);
      this.hudStreak.textContent = String(state.streak);
      if (isBoosted) {
        this.btnCoffee.disabled = true;
        this.btnCoffee.classList.remove("ready");
        this.btnCoffee.classList.add("active-boost");
        this.coffeeLabel.textContent = `Brewing ${Math.ceil(state.coffeeActiveRemaining)}s`;
        this.coffeeSub.textContent = "Timer 0.35\xD7 speed";
      } else if (state.coffeeCups > 0) {
        this.btnCoffee.disabled = false;
        this.btnCoffee.classList.add("ready");
        this.btnCoffee.classList.remove("active-boost");
        this.coffeeLabel.textContent = `Coffee Boost (\xD7${state.coffeeCups})`;
        this.coffeeSub.textContent = "Click or [C] to slow time";
      } else {
        this.btnCoffee.disabled = true;
        this.btnCoffee.classList.remove("ready", "active-boost");
        this.coffeeLabel.textContent = "Coffee Boost";
        this.coffeeSub.textContent = `Charge ${state.coffeeCharge}/2`;
      }
    }
    showScreen(screen, modalData) {
      const playingVisible = screen === "playing";
      this.hudBar.classList.toggle("hidden", screen === "title");
      this.workspace.classList.toggle("hidden", screen === "title");
      this.feedbackRibbon.classList.toggle("hidden", screen === "title");
      this.overlayTitle.classList.toggle("hidden", screen !== "title");
      this.overlayRoundComplete.classList.toggle("hidden", screen !== "round_complete");
      this.overlayRejected.classList.toggle("hidden", screen !== "gameover");
      this.overlayVictory.classList.toggle("hidden", screen !== "victory");
      if (!playingVisible) {
        this.dragGhost.classList.add("hidden");
        this.draggingSlipId = null;
        this.isDragging = false;
      }
      if (screen === "round_complete" && modalData) {
        document.getElementById("rc-title").textContent = `Round ${modalData.roundNumber} Published!`;
        document.getElementById("rc-summary").textContent = `"${modalData.roundTitle}" passed editorial proof with crisp register and natural cross-cultural phrasing.`;
        document.getElementById("rc-time-bonus").textContent = `+${modalData.timeBonus ?? 0}`;
        document.getElementById("rc-accuracy").textContent = `${modalData.accuracy ?? 100}%`;
        document.getElementById("rc-total-score").textContent = String(modalData.score ?? 0);
      }
      if (screen === "gameover" && modalData) {
        document.getElementById("rej-reason").textContent = modalData.rejectionReason ?? "Your manuscript crumpled into sad confetti before going to print.";
        document.getElementById("rej-round").textContent = `${modalData.roundNumber ?? 1} / 5`;
        document.getElementById("rej-score").textContent = String(modalData.score ?? 0);
        document.getElementById("rej-best").textContent = String(modalData.bestScore ?? 0);
      }
      if (screen === "victory" && modalData) {
        document.getElementById("vic-score").textContent = String(modalData.score ?? 0);
        document.getElementById("vic-rank").textContent = modalData.rank ?? "Chief Editor";
        document.getElementById("vic-best").textContent = String(modalData.bestScore ?? 0);
      }
    }
  };

  // src/main.ts
  var MAX_STRIKES = 3;
  var COFFEE_BOOST_DURATION = 10;
  var COFFEE_TIME_SCALE = 0.35;
  var COFFEE_CHARGE_THRESHOLD = 2;
  var MAX_COFFEE_CUPS = 3;
  var ProverbProseGame = class {
    phaserGame;
    deskScene;
    ui;
    audio = new EditorialAudio();
    screen = "title";
    paused = false;
    roundIndex = 0;
    score = 0;
    bestScore = 0;
    highestRound = 1;
    strikes = 0;
    streak = 0;
    coffeeCups = 0;
    coffeeCharge = 0;
    coffeeActiveRemaining = 0;
    timeLeft = ROUNDS[0].timeLimitSeconds;
    timeLimit = ROUNDS[0].timeLimitSeconds;
    matchedSlipIds = /* @__PURE__ */ new Set();
    solvedCardIds = /* @__PURE__ */ new Set();
    roundAttempts = 0;
    roundCorrect = 0;
    rejectionPending = false;
    async boot() {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      const saved = await loadState("proverb_prose_save_v1", {
        bestScore: 0,
        highestRound: 1
      });
      this.bestScore = saved.bestScore || 0;
      this.highestRound = saved.highestRound || 1;
      this.ui = new EditorialUI({
        onStartGame: () => this.startNewRun(),
        onNextRound: () => this.advanceRound(),
        onRetryRound: () => this.retryCurrentRound(),
        onRestartAll: () => this.startNewRun(),
        onAttemptMatch: (slipId, cardId, x, y) => this.handleMatchAttempt(slipId, cardId, x, y),
        onActivateCoffee: (x, y) => this.activateCoffeeBoost(x, y),
        onToggleMute: () => {
          this.audio.unlockAndStartBgm();
          const muted = this.audio.toggleMute();
          this.ui.setMuteVisual(muted);
        },
        onSelectSlipSound: () => {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("paper_rustle", { volume: 0.65, jitter: 0.08 });
        }
      });
      this.ui.updateTitleBestScore(this.bestScore);
      this.ui.setMuteVisual(this.audio.isMuted());
      this.deskScene = new DeskScene();
      this.deskScene.setTickCallback((dt) => this.step(dt));
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-canvas-host",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#5a3d28",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.deskScene]
      });
      const canvas = this.phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
      this.bindKeyboardShortcuts();
      this.registerWindowHandle();
      this.ui.showScreen("title");
      void this.audio.init();
    }
    bindKeyboardShortcuts() {
      window.addEventListener("keydown", (e) => {
        if (e.code === "KeyC" && this.screen === "playing") {
          const btn = document.getElementById("btn-coffee");
          const rect = btn?.getBoundingClientRect();
          this.activateCoffeeBoost(
            rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.8,
            rect ? rect.top + rect.height * 0.5 : 40
          );
        } else if (e.code === "KeyM") {
          this.audio.unlockAndStartBgm();
          const muted = this.audio.toggleMute();
          this.ui.setMuteVisual(muted);
        } else if ((e.code === "Enter" || e.code === "Space") && this.screen === "title") {
          e.preventDefault();
          this.startNewRun();
        }
      });
    }
    registerWindowHandle() {
      window.game = {
        state: this.getSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
          this.syncSnapshot();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startGame: () => this.startNewRun(),
        startRound: (idx) => this.loadRound(Math.max(0, Math.min(ROUNDS.length - 1, idx))),
        submitMatch: (slipId, cardId) => this.handleMatchAttempt(slipId, cardId, window.innerWidth * 0.5, window.innerHeight * 0.5),
        activateCoffeeBoost: () => this.activateCoffeeBoost(window.innerWidth * 0.8, 44)
      };
    }
    getSnapshot() {
      const currentRound = ROUNDS[this.roundIndex] ?? ROUNDS[0];
      return {
        screen: this.screen,
        score: this.score,
        lives: Math.max(0, MAX_STRIKES - this.strikes),
        strikes: this.strikes,
        maxStrikes: MAX_STRIKES,
        round: this.roundIndex + 1,
        totalRounds: ROUNDS.length,
        timeLeft: Number(this.timeLeft.toFixed(2)),
        timeLimit: this.timeLimit,
        streak: this.streak,
        coffeeCups: this.coffeeCups,
        coffeeCharge: this.coffeeCharge,
        coffeeActiveRemaining: Number(this.coffeeActiveRemaining.toFixed(2)),
        matchedCount: this.matchedSlipIds.size,
        totalSlips: currentRound.slips.length,
        player: {
          x: Math.round(window.innerWidth * 0.5),
          y: Math.round(window.innerHeight * 0.5)
        }
      };
    }
    syncSnapshot() {
      const snap = this.getSnapshot();
      if (window.game) {
        window.game.state = snap;
      }
      this.ui.syncHud(snap);
    }
    startNewRun() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("ui_click");
      this.score = 0;
      this.streak = 0;
      this.coffeeCups = 1;
      this.coffeeCharge = 0;
      this.loadRound(0);
    }
    retryCurrentRound() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("ui_click");
      this.streak = 0;
      this.loadRound(this.roundIndex);
    }
    advanceRound() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("ui_click");
      if (this.roundIndex + 1 < ROUNDS.length) {
        this.loadRound(this.roundIndex + 1);
      } else {
        this.triggerVictory();
      }
    }
    loadRound(idx) {
      this.roundIndex = idx;
      const round = ROUNDS[idx];
      this.screen = "playing";
      this.rejectionPending = false;
      this.strikes = 0;
      this.timeLimit = round.timeLimitSeconds;
      this.timeLeft = round.timeLimitSeconds;
      this.coffeeActiveRemaining = 0;
      this.matchedSlipIds.clear();
      this.solvedCardIds.clear();
      this.roundAttempts = 0;
      this.roundCorrect = 0;
      this.deskScene?.setCoffeeBoostVisual(false);
      this.ui.renderRound(round, this.matchedSlipIds, this.solvedCardIds);
      this.ui.showScreen("playing");
      this.syncSnapshot();
    }
    step(dt) {
      if (this.paused || this.screen !== "playing" || this.rejectionPending) return;
      let timeScale = 1;
      if (this.coffeeActiveRemaining > 0) {
        this.coffeeActiveRemaining = Math.max(0, this.coffeeActiveRemaining - dt);
        timeScale = COFFEE_TIME_SCALE;
        if (this.coffeeActiveRemaining === 0) {
          this.deskScene?.setCoffeeBoostVisual(false);
          this.ui.setFeedback("Coffee Boost wore off \u2014 editorial clock back to normal speed.", "neutral");
        }
      }
      this.timeLeft = Math.max(0, this.timeLeft - dt * timeScale);
      this.syncSnapshot();
      if (this.timeLeft <= 0) {
        this.triggerDraftRejection("Deadline expired! The press rolled without your revision and the draft crumpled into sad confetti.");
      }
    }
    handleMatchAttempt(slipId, cardId, dropX, dropY) {
      if (this.screen !== "playing" || this.rejectionPending) return false;
      this.audio.unlockAndStartBgm();
      const round = ROUNDS[this.roundIndex];
      const slip = round.slips.find((s) => s.id === slipId);
      const card = round.cards.find((c) => c.id === cardId);
      if (!slip || !card || this.matchedSlipIds.has(slipId) || this.solvedCardIds.has(cardId)) {
        return false;
      }
      this.roundAttempts += 1;
      if (slip.correctCardId === cardId) {
        this.roundCorrect += 1;
        this.matchedSlipIds.add(slipId);
        this.solvedCardIds.add(cardId);
        this.streak += 1;
        const streakBonus = (this.streak - 1) * 35;
        this.score += 150 + streakBonus;
        if (this.coffeeCups < MAX_COFFEE_CUPS) {
          this.coffeeCharge += 1;
          if (this.coffeeCharge >= COFFEE_CHARGE_THRESHOLD) {
            this.coffeeCharge = 0;
            this.coffeeCups = Math.min(MAX_COFFEE_CUPS, this.coffeeCups + 1);
          }
        }
        this.audio.playSfx("stamp_correct", { volume: 0.78, jitter: 0.04 });
        this.deskScene?.burstCorrect(dropX, dropY);
        const remaining = round.slips.length - this.matchedSlipIds.size;
        this.ui.markMatched(slipId, cardId, remaining);
        this.ui.setFeedback(`\u2713 ${slip.successFeedback}`, "ok");
        this.persistIfBest();
        this.syncSnapshot();
        if (remaining === 0) {
          this.completeCurrentRound();
        }
        return true;
      }
      this.strikes += 1;
      this.streak = 0;
      this.audio.playSfx("error_mark", { volume: 0.75 });
      this.deskScene?.burstMistake(dropX, dropY);
      this.ui.shakeCardError(cardId);
      const specificMsg = slip.specificWrongFeedback?.[cardId];
      const msg = specificMsg ?? card.trapFeedback;
      this.ui.setFeedback(`\u2715 ${msg}`, "err");
      this.syncSnapshot();
      if (this.strikes >= MAX_STRIKES) {
        this.triggerDraftRejection("Three editorial red marks! The chief editor rejected this draft into sad confetti.");
      }
      return false;
    }
    activateCoffeeBoost(x, y) {
      if (this.screen !== "playing" || this.rejectionPending) return false;
      if (this.coffeeCups <= 0 || this.coffeeActiveRemaining > 0) return false;
      this.audio.unlockAndStartBgm();
      this.coffeeCups -= 1;
      this.coffeeActiveRemaining = COFFEE_BOOST_DURATION;
      this.audio.playSfx("coffee_boost", { volume: 0.8 });
      this.deskScene?.burstCoffeeBoost(x, y);
      this.deskScene?.setCoffeeBoostVisual(true);
      this.ui.setFeedback("\u2615 Coffee Boost active! Countdown slowed to 0.35\xD7 for 10 seconds.", "boost");
      this.syncSnapshot();
      return true;
    }
    completeCurrentRound() {
      const round = ROUNDS[this.roundIndex];
      const timeBonus = Math.round(this.timeLeft * 6);
      this.score += timeBonus;
      const accuracy = this.roundAttempts > 0 ? Math.round(this.roundCorrect / this.roundAttempts * 100) : 100;
      this.highestRound = Math.max(this.highestRound, Math.min(ROUNDS.length, this.roundIndex + 2));
      this.persistIfBest();
      this.audio.playSfx("round_complete", { volume: 0.82 });
      this.deskScene?.setCoffeeBoostVisual(false);
      this.deskScene?.burstRoundPublished();
      if (this.roundIndex + 1 >= ROUNDS.length) {
        this.triggerVictory();
        return;
      }
      this.screen = "round_complete";
      this.ui.showScreen("round_complete", {
        roundNumber: round.number,
        roundTitle: round.title,
        timeBonus,
        accuracy,
        score: this.score
      });
      this.syncSnapshot();
    }
    triggerDraftRejection(reason) {
      if (this.rejectionPending) return;
      this.rejectionPending = true;
      this.coffeeActiveRemaining = 0;
      this.deskScene?.setCoffeeBoostVisual(false);
      this.audio.playSfx("paper_crumple", { volume: 0.88 });
      this.ui.triggerPaperCrumple();
      this.deskScene?.triggerDraftRejection();
      this.persistIfBest();
      window.setTimeout(() => {
        this.screen = "gameover";
        this.rejectionPending = false;
        this.ui.showScreen("gameover", {
          roundNumber: this.roundIndex + 1,
          score: this.score,
          bestScore: this.bestScore,
          rejectionReason: reason
        });
        this.syncSnapshot();
      }, 780);
    }
    triggerVictory() {
      this.screen = "victory";
      this.persistIfBest();
      const rank = this.score >= 3400 ? "Chief Editor" : this.score >= 2600 ? "Senior Advisor" : "Managing Proofreader";
      this.ui.showScreen("victory", {
        score: this.score,
        bestScore: this.bestScore,
        rank
      });
      this.syncSnapshot();
    }
    persistIfBest() {
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.ui.updateTitleBestScore(this.bestScore);
      }
      void saveState("proverb_prose_save_v1", {
        bestScore: this.bestScore,
        highestRound: this.highestRound
      });
    }
  };
  var app = new ProverbProseGame();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTNnbWpYRy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEvcm91bmRzLnRzIiwgIi4uL3NyYy9zY2VuZXMvRGVza1NjZW5lLnRzIiwgIi4uL3NyYy91aS9FZGl0b3JpYWxVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgRWRpdG9yaWFsQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFJPVU5EUyB9IGZyb20gJy4vZGF0YS9yb3VuZHMnO1xuaW1wb3J0IHsgRGVza1NjZW5lIH0gZnJvbSAnLi9zY2VuZXMvRGVza1NjZW5lJztcbmltcG9ydCB7IEVkaXRvcmlhbFVJIH0gZnJvbSAnLi91aS9FZGl0b3JpYWxVSSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTY3JlZW4sIEdhbWVTdGF0ZVNuYXBzaG90LCBQZXJzaXN0ZWRQcm9ncmVzcyB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBNQVhfU1RSSUtFUyA9IDM7XG5jb25zdCBDT0ZGRUVfQk9PU1RfRFVSQVRJT04gPSAxMDtcbmNvbnN0IENPRkZFRV9USU1FX1NDQUxFID0gMC4zNTtcbmNvbnN0IENPRkZFRV9DSEFSR0VfVEhSRVNIT0xEID0gMjtcbmNvbnN0IE1BWF9DT0ZGRUVfQ1VQUyA9IDM7XG5cbmNsYXNzIFByb3ZlcmJQcm9zZUdhbWUge1xuICBwcml2YXRlIHBoYXNlckdhbWUhOiBQaGFzZXIuR2FtZTtcbiAgcHJpdmF0ZSBkZXNrU2NlbmUhOiBEZXNrU2NlbmU7XG4gIHByaXZhdGUgdWkhOiBFZGl0b3JpYWxVSTtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBFZGl0b3JpYWxBdWRpbygpO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByb3VuZEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoZXN0Um91bmQgPSAxO1xuICBwcml2YXRlIHN0cmlrZXMgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgY29mZmVlQ3VwcyA9IDA7XG4gIHByaXZhdGUgY29mZmVlQ2hhcmdlID0gMDtcbiAgcHJpdmF0ZSBjb2ZmZWVBY3RpdmVSZW1haW5pbmcgPSAwO1xuICBwcml2YXRlIHRpbWVMZWZ0ID0gUk9VTkRTWzBdLnRpbWVMaW1pdFNlY29uZHM7XG4gIHByaXZhdGUgdGltZUxpbWl0ID0gUk9VTkRTWzBdLnRpbWVMaW1pdFNlY29uZHM7XG5cbiAgcHJpdmF0ZSBtYXRjaGVkU2xpcElkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHNvbHZlZENhcmRJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSByb3VuZEF0dGVtcHRzID0gMDtcbiAgcHJpdmF0ZSByb3VuZENvcnJlY3QgPSAwO1xuICBwcml2YXRlIHJlamVjdGlvblBlbmRpbmcgPSBmYWxzZTtcblxuICBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfVxuXG4gICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGVyc2lzdGVkUHJvZ3Jlc3M+KCdwcm92ZXJiX3Byb3NlX3NhdmVfdjEnLCB7XG4gICAgICBiZXN0U2NvcmU6IDAsXG4gICAgICBoaWdoZXN0Um91bmQ6IDFcbiAgICB9KTtcbiAgICB0aGlzLmJlc3RTY29yZSA9IHNhdmVkLmJlc3RTY29yZSB8fCAwO1xuICAgIHRoaXMuaGlnaGVzdFJvdW5kID0gc2F2ZWQuaGlnaGVzdFJvdW5kIHx8IDE7XG5cbiAgICB0aGlzLnVpID0gbmV3IEVkaXRvcmlhbFVJKHtcbiAgICAgIG9uU3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0TmV3UnVuKCksXG4gICAgICBvbk5leHRSb3VuZDogKCkgPT4gdGhpcy5hZHZhbmNlUm91bmQoKSxcbiAgICAgIG9uUmV0cnlSb3VuZDogKCkgPT4gdGhpcy5yZXRyeUN1cnJlbnRSb3VuZCgpLFxuICAgICAgb25SZXN0YXJ0QWxsOiAoKSA9PiB0aGlzLnN0YXJ0TmV3UnVuKCksXG4gICAgICBvbkF0dGVtcHRNYXRjaDogKHNsaXBJZCwgY2FyZElkLCB4LCB5KSA9PiB0aGlzLmhhbmRsZU1hdGNoQXR0ZW1wdChzbGlwSWQsIGNhcmRJZCwgeCwgeSksXG4gICAgICBvbkFjdGl2YXRlQ29mZmVlOiAoeCwgeSkgPT4gdGhpcy5hY3RpdmF0ZUNvZmZlZUJvb3N0KHgsIHkpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51aS5zZXRNdXRlVmlzdWFsKG11dGVkKTtcbiAgICAgIH0sXG4gICAgICBvblNlbGVjdFNsaXBTb3VuZDogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGFwZXJfcnVzdGxlJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wOCB9KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMudWkudXBkYXRlVGl0bGVCZXN0U2NvcmUodGhpcy5iZXN0U2NvcmUpO1xuICAgIHRoaXMudWkuc2V0TXV0ZVZpc3VhbCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgICB0aGlzLmRlc2tTY2VuZSA9IG5ldyBEZXNrU2NlbmUoKTtcbiAgICB0aGlzLmRlc2tTY2VuZS5zZXRUaWNrQ2FsbGJhY2soKGR0KSA9PiB0aGlzLnN0ZXAoZHQpKTtcblxuICAgIHRoaXMucGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICAgIHBhcmVudDogJ2dhbWUtY2FudmFzLWhvc3QnLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjNWEzZDI4JyxcbiAgICAgIHNjYWxlOiB7XG4gICAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVJcbiAgICAgIH0sXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUidcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3RoaXMuZGVza1NjZW5lXVxuICAgIH0pO1xuXG4gICAgY29uc3QgY2FudmFzID0gdGhpcy5waGFzZXJHYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYmluZEtleWJvYXJkU2hvcnRjdXRzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMudWkuc2hvd1NjcmVlbigndGl0bGUnKTtcblxuICAgIC8vIFByZWxvYWQgYXVkaW8gYnVmZmVycyBpbiBiYWNrZ3JvdW5kXG4gICAgdm9pZCB0aGlzLmF1ZGlvLmluaXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkU2hvcnRjdXRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGU6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmIChlLmNvZGUgPT09ICdLZXlDJyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29mZmVlJyk7XG4gICAgICAgIGNvbnN0IHJlY3QgPSBidG4/LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgICB0aGlzLmFjdGl2YXRlQ29mZmVlQm9vc3QoXG4gICAgICAgICAgcmVjdCA/IHJlY3QubGVmdCArIHJlY3Qud2lkdGggKiAwLjUgOiB3aW5kb3cuaW5uZXJXaWR0aCAqIDAuOCxcbiAgICAgICAgICByZWN0ID8gcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNSA6IDQwXG4gICAgICAgICk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51aS5zZXRNdXRlVmlzdWFsKG11dGVkKTtcbiAgICAgIH0gZWxzZSBpZiAoKGUuY29kZSA9PT0gJ0VudGVyJyB8fCBlLmNvZGUgPT09ICdTcGFjZScpICYmIHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLmdldFNuYXBzaG90KCksXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnN5bmNTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnROZXdSdW4oKSxcbiAgICAgIHN0YXJ0Um91bmQ6IChpZHg6IG51bWJlcikgPT4gdGhpcy5sb2FkUm91bmQoTWF0aC5tYXgoMCwgTWF0aC5taW4oUk9VTkRTLmxlbmd0aCAtIDEsIGlkeCkpKSxcbiAgICAgIHN1Ym1pdE1hdGNoOiAoc2xpcElkOiBzdHJpbmcsIGNhcmRJZDogc3RyaW5nKSA9PlxuICAgICAgICB0aGlzLmhhbmRsZU1hdGNoQXR0ZW1wdChzbGlwSWQsIGNhcmRJZCwgd2luZG93LmlubmVyV2lkdGggKiAwLjUsIHdpbmRvdy5pbm5lckhlaWdodCAqIDAuNSksXG4gICAgICBhY3RpdmF0ZUNvZmZlZUJvb3N0OiAoKSA9PiB0aGlzLmFjdGl2YXRlQ29mZmVlQm9vc3Qod2luZG93LmlubmVyV2lkdGggKiAwLjgsIDQ0KVxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBjdXJyZW50Um91bmQgPSBST1VORFNbdGhpcy5yb3VuZEluZGV4XSA/PyBST1VORFNbMF07XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNQVhfU1RSSUtFUyAtIHRoaXMuc3RyaWtlcyksXG4gICAgICBzdHJpa2VzOiB0aGlzLnN0cmlrZXMsXG4gICAgICBtYXhTdHJpa2VzOiBNQVhfU1RSSUtFUyxcbiAgICAgIHJvdW5kOiB0aGlzLnJvdW5kSW5kZXggKyAxLFxuICAgICAgdG90YWxSb3VuZHM6IFJPVU5EUy5sZW5ndGgsXG4gICAgICB0aW1lTGVmdDogTnVtYmVyKHRoaXMudGltZUxlZnQudG9GaXhlZCgyKSksXG4gICAgICB0aW1lTGltaXQ6IHRoaXMudGltZUxpbWl0LFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGNvZmZlZUN1cHM6IHRoaXMuY29mZmVlQ3VwcyxcbiAgICAgIGNvZmZlZUNoYXJnZTogdGhpcy5jb2ZmZWVDaGFyZ2UsXG4gICAgICBjb2ZmZWVBY3RpdmVSZW1haW5pbmc6IE51bWJlcih0aGlzLmNvZmZlZUFjdGl2ZVJlbWFpbmluZy50b0ZpeGVkKDIpKSxcbiAgICAgIG1hdGNoZWRDb3VudDogdGhpcy5tYXRjaGVkU2xpcElkcy5zaXplLFxuICAgICAgdG90YWxTbGlwczogY3VycmVudFJvdW5kLnNsaXBzLmxlbmd0aCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHdpbmRvdy5pbm5lcldpZHRoICogMC41KSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh3aW5kb3cuaW5uZXJIZWlnaHQgKiAwLjUpXG4gICAgICB9XG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1NuYXBzaG90KCk6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdldFNuYXBzaG90KCk7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHNuYXA7XG4gICAgfVxuICAgIHRoaXMudWkuc3luY0h1ZChzbmFwKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXdSdW4oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5jb2ZmZWVDdXBzID0gMTsgLy8gU3RhcnQgd2l0aCAxIGNvbXBsaW1lbnRhcnkgZXNwcmVzc28gYm9vc3Qgc28gcGxheWVycyBjYW4gdHJ5IGl0IGltbWVkaWF0ZWx5XG4gICAgdGhpcy5jb2ZmZWVDaGFyZ2UgPSAwO1xuICAgIHRoaXMubG9hZFJvdW5kKDApO1xuICB9XG5cbiAgcHJpdmF0ZSByZXRyeUN1cnJlbnRSb3VuZCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmxvYWRSb3VuZCh0aGlzLnJvdW5kSW5kZXgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlUm91bmQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICBpZiAodGhpcy5yb3VuZEluZGV4ICsgMSA8IFJPVU5EUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMubG9hZFJvdW5kKHRoaXMucm91bmRJbmRleCArIDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRyaWdnZXJWaWN0b3J5KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb2FkUm91bmQoaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJvdW5kSW5kZXggPSBpZHg7XG4gICAgY29uc3Qgcm91bmQgPSBST1VORFNbaWR4XTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnJlamVjdGlvblBlbmRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnN0cmlrZXMgPSAwO1xuICAgIHRoaXMudGltZUxpbWl0ID0gcm91bmQudGltZUxpbWl0U2Vjb25kcztcbiAgICB0aGlzLnRpbWVMZWZ0ID0gcm91bmQudGltZUxpbWl0U2Vjb25kcztcbiAgICB0aGlzLmNvZmZlZUFjdGl2ZVJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5tYXRjaGVkU2xpcElkcy5jbGVhcigpO1xuICAgIHRoaXMuc29sdmVkQ2FyZElkcy5jbGVhcigpO1xuICAgIHRoaXMucm91bmRBdHRlbXB0cyA9IDA7XG4gICAgdGhpcy5yb3VuZENvcnJlY3QgPSAwO1xuXG4gICAgdGhpcy5kZXNrU2NlbmU/LnNldENvZmZlZUJvb3N0VmlzdWFsKGZhbHNlKTtcbiAgICB0aGlzLnVpLnJlbmRlclJvdW5kKHJvdW5kLCB0aGlzLm1hdGNoZWRTbGlwSWRzLCB0aGlzLnNvbHZlZENhcmRJZHMpO1xuICAgIHRoaXMudWkuc2hvd1NjcmVlbigncGxheWluZycpO1xuICAgIHRoaXMuc3luY1NuYXBzaG90KCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucmVqZWN0aW9uUGVuZGluZykgcmV0dXJuO1xuXG4gICAgbGV0IHRpbWVTY2FsZSA9IDEuMDtcbiAgICBpZiAodGhpcy5jb2ZmZWVBY3RpdmVSZW1haW5pbmcgPiAwKSB7XG4gICAgICB0aGlzLmNvZmZlZUFjdGl2ZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMuY29mZmVlQWN0aXZlUmVtYWluaW5nIC0gZHQpO1xuICAgICAgdGltZVNjYWxlID0gQ09GRkVFX1RJTUVfU0NBTEU7XG4gICAgICBpZiAodGhpcy5jb2ZmZWVBY3RpdmVSZW1haW5pbmcgPT09IDApIHtcbiAgICAgICAgdGhpcy5kZXNrU2NlbmU/LnNldENvZmZlZUJvb3N0VmlzdWFsKGZhbHNlKTtcbiAgICAgICAgdGhpcy51aS5zZXRGZWVkYmFjaygnQ29mZmVlIEJvb3N0IHdvcmUgb2ZmIFx1MjAxNCBlZGl0b3JpYWwgY2xvY2sgYmFjayB0byBub3JtYWwgc3BlZWQuJywgJ25ldXRyYWwnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnRpbWVMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lTGVmdCAtIGR0ICogdGltZVNjYWxlKTtcbiAgICB0aGlzLnN5bmNTbmFwc2hvdCgpO1xuXG4gICAgaWYgKHRoaXMudGltZUxlZnQgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyRHJhZnRSZWplY3Rpb24oJ0RlYWRsaW5lIGV4cGlyZWQhIFRoZSBwcmVzcyByb2xsZWQgd2l0aG91dCB5b3VyIHJldmlzaW9uIGFuZCB0aGUgZHJhZnQgY3J1bXBsZWQgaW50byBzYWQgY29uZmV0dGkuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVNYXRjaEF0dGVtcHQoc2xpcElkOiBzdHJpbmcsIGNhcmRJZDogc3RyaW5nLCBkcm9wWDogbnVtYmVyLCBkcm9wWTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5yZWplY3Rpb25QZW5kaW5nKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgY29uc3Qgcm91bmQgPSBST1VORFNbdGhpcy5yb3VuZEluZGV4XTtcbiAgICBjb25zdCBzbGlwID0gcm91bmQuc2xpcHMuZmluZCgocykgPT4gcy5pZCA9PT0gc2xpcElkKTtcbiAgICBjb25zdCBjYXJkID0gcm91bmQuY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gY2FyZElkKTtcbiAgICBpZiAoIXNsaXAgfHwgIWNhcmQgfHwgdGhpcy5tYXRjaGVkU2xpcElkcy5oYXMoc2xpcElkKSB8fCB0aGlzLnNvbHZlZENhcmRJZHMuaGFzKGNhcmRJZCkpIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLnJvdW5kQXR0ZW1wdHMgKz0gMTtcblxuICAgIGlmIChzbGlwLmNvcnJlY3RDYXJkSWQgPT09IGNhcmRJZCkge1xuICAgICAgdGhpcy5yb3VuZENvcnJlY3QgKz0gMTtcbiAgICAgIHRoaXMubWF0Y2hlZFNsaXBJZHMuYWRkKHNsaXBJZCk7XG4gICAgICB0aGlzLnNvbHZlZENhcmRJZHMuYWRkKGNhcmRJZCk7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuXG4gICAgICBjb25zdCBzdHJlYWtCb251cyA9ICh0aGlzLnN0cmVhayAtIDEpICogMzU7XG4gICAgICB0aGlzLnNjb3JlICs9IDE1MCArIHN0cmVha0JvbnVzO1xuXG4gICAgICAvLyBDaGFyZ2UgQ29mZmVlIEJvb3N0IHZpYSBzdHJlYWtzXG4gICAgICBpZiAodGhpcy5jb2ZmZWVDdXBzIDwgTUFYX0NPRkZFRV9DVVBTKSB7XG4gICAgICAgIHRoaXMuY29mZmVlQ2hhcmdlICs9IDE7XG4gICAgICAgIGlmICh0aGlzLmNvZmZlZUNoYXJnZSA+PSBDT0ZGRUVfQ0hBUkdFX1RIUkVTSE9MRCkge1xuICAgICAgICAgIHRoaXMuY29mZmVlQ2hhcmdlID0gMDtcbiAgICAgICAgICB0aGlzLmNvZmZlZUN1cHMgPSBNYXRoLm1pbihNQVhfQ09GRkVFX0NVUFMsIHRoaXMuY29mZmVlQ3VwcyArIDEpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3RhbXBfY29ycmVjdCcsIHsgdm9sdW1lOiAwLjc4LCBqaXR0ZXI6IDAuMDQgfSk7XG4gICAgICB0aGlzLmRlc2tTY2VuZT8uYnVyc3RDb3JyZWN0KGRyb3BYLCBkcm9wWSk7XG4gICAgICBjb25zdCByZW1haW5pbmcgPSByb3VuZC5zbGlwcy5sZW5ndGggLSB0aGlzLm1hdGNoZWRTbGlwSWRzLnNpemU7XG4gICAgICB0aGlzLnVpLm1hcmtNYXRjaGVkKHNsaXBJZCwgY2FyZElkLCByZW1haW5pbmcpO1xuICAgICAgdGhpcy51aS5zZXRGZWVkYmFjayhgXHUyNzEzICR7c2xpcC5zdWNjZXNzRmVlZGJhY2t9YCwgJ29rJyk7XG4gICAgICB0aGlzLnBlcnNpc3RJZkJlc3QoKTtcbiAgICAgIHRoaXMuc3luY1NuYXBzaG90KCk7XG5cbiAgICAgIGlmIChyZW1haW5pbmcgPT09IDApIHtcbiAgICAgICAgdGhpcy5jb21wbGV0ZUN1cnJlbnRSb3VuZCgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgLy8gSW5jb3JyZWN0IG1hdGNoXG4gICAgdGhpcy5zdHJpa2VzICs9IDE7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZXJyb3JfbWFyaycsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICAgIHRoaXMuZGVza1NjZW5lPy5idXJzdE1pc3Rha2UoZHJvcFgsIGRyb3BZKTtcbiAgICB0aGlzLnVpLnNoYWtlQ2FyZEVycm9yKGNhcmRJZCk7XG5cbiAgICBjb25zdCBzcGVjaWZpY01zZyA9IHNsaXAuc3BlY2lmaWNXcm9uZ0ZlZWRiYWNrPy5bY2FyZElkXTtcbiAgICBjb25zdCBtc2cgPSBzcGVjaWZpY01zZyA/PyBjYXJkLnRyYXBGZWVkYmFjaztcbiAgICB0aGlzLnVpLnNldEZlZWRiYWNrKGBcdTI3MTUgJHttc2d9YCwgJ2VycicpO1xuICAgIHRoaXMuc3luY1NuYXBzaG90KCk7XG5cbiAgICBpZiAodGhpcy5zdHJpa2VzID49IE1BWF9TVFJJS0VTKSB7XG4gICAgICB0aGlzLnRyaWdnZXJEcmFmdFJlamVjdGlvbignVGhyZWUgZWRpdG9yaWFsIHJlZCBtYXJrcyEgVGhlIGNoaWVmIGVkaXRvciByZWplY3RlZCB0aGlzIGRyYWZ0IGludG8gc2FkIGNvbmZldHRpLicpO1xuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGFjdGl2YXRlQ29mZmVlQm9vc3QoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnJlamVjdGlvblBlbmRpbmcpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5jb2ZmZWVDdXBzIDw9IDAgfHwgdGhpcy5jb2ZmZWVBY3RpdmVSZW1haW5pbmcgPiAwKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5jb2ZmZWVDdXBzIC09IDE7XG4gICAgdGhpcy5jb2ZmZWVBY3RpdmVSZW1haW5pbmcgPSBDT0ZGRUVfQk9PU1RfRFVSQVRJT047XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjb2ZmZWVfYm9vc3QnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgIHRoaXMuZGVza1NjZW5lPy5idXJzdENvZmZlZUJvb3N0KHgsIHkpO1xuICAgIHRoaXMuZGVza1NjZW5lPy5zZXRDb2ZmZWVCb29zdFZpc3VhbCh0cnVlKTtcbiAgICB0aGlzLnVpLnNldEZlZWRiYWNrKCdcdTI2MTUgQ29mZmVlIEJvb3N0IGFjdGl2ZSEgQ291bnRkb3duIHNsb3dlZCB0byAwLjM1XHUwMEQ3IGZvciAxMCBzZWNvbmRzLicsICdib29zdCcpO1xuICAgIHRoaXMuc3luY1NuYXBzaG90KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlQ3VycmVudFJvdW5kKCk6IHZvaWQge1xuICAgIGNvbnN0IHJvdW5kID0gUk9VTkRTW3RoaXMucm91bmRJbmRleF07XG4gICAgY29uc3QgdGltZUJvbnVzID0gTWF0aC5yb3VuZCh0aGlzLnRpbWVMZWZ0ICogNik7XG4gICAgdGhpcy5zY29yZSArPSB0aW1lQm9udXM7XG4gICAgY29uc3QgYWNjdXJhY3kgPSB0aGlzLnJvdW5kQXR0ZW1wdHMgPiAwID8gTWF0aC5yb3VuZCgodGhpcy5yb3VuZENvcnJlY3QgLyB0aGlzLnJvdW5kQXR0ZW1wdHMpICogMTAwKSA6IDEwMDtcbiAgICB0aGlzLmhpZ2hlc3RSb3VuZCA9IE1hdGgubWF4KHRoaXMuaGlnaGVzdFJvdW5kLCBNYXRoLm1pbihST1VORFMubGVuZ3RoLCB0aGlzLnJvdW5kSW5kZXggKyAyKSk7XG4gICAgdGhpcy5wZXJzaXN0SWZCZXN0KCk7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3JvdW5kX2NvbXBsZXRlJywgeyB2b2x1bWU6IDAuODIgfSk7XG4gICAgdGhpcy5kZXNrU2NlbmU/LnNldENvZmZlZUJvb3N0VmlzdWFsKGZhbHNlKTtcbiAgICB0aGlzLmRlc2tTY2VuZT8uYnVyc3RSb3VuZFB1Ymxpc2hlZCgpO1xuXG4gICAgaWYgKHRoaXMucm91bmRJbmRleCArIDEgPj0gUk9VTkRTLmxlbmd0aCkge1xuICAgICAgdGhpcy50cmlnZ2VyVmljdG9yeSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc2NyZWVuID0gJ3JvdW5kX2NvbXBsZXRlJztcbiAgICB0aGlzLnVpLnNob3dTY3JlZW4oJ3JvdW5kX2NvbXBsZXRlJywge1xuICAgICAgcm91bmROdW1iZXI6IHJvdW5kLm51bWJlcixcbiAgICAgIHJvdW5kVGl0bGU6IHJvdW5kLnRpdGxlLFxuICAgICAgdGltZUJvbnVzLFxuICAgICAgYWNjdXJhY3ksXG4gICAgICBzY29yZTogdGhpcy5zY29yZVxuICAgIH0pO1xuICAgIHRoaXMuc3luY1NuYXBzaG90KCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJEcmFmdFJlamVjdGlvbihyZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJlamVjdGlvblBlbmRpbmcpIHJldHVybjtcbiAgICB0aGlzLnJlamVjdGlvblBlbmRpbmcgPSB0cnVlO1xuICAgIHRoaXMuY29mZmVlQWN0aXZlUmVtYWluaW5nID0gMDtcbiAgICB0aGlzLmRlc2tTY2VuZT8uc2V0Q29mZmVlQm9vc3RWaXN1YWwoZmFsc2UpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGFwZXJfY3J1bXBsZScsIHsgdm9sdW1lOiAwLjg4IH0pO1xuICAgIHRoaXMudWkudHJpZ2dlclBhcGVyQ3J1bXBsZSgpO1xuICAgIHRoaXMuZGVza1NjZW5lPy50cmlnZ2VyRHJhZnRSZWplY3Rpb24oKTtcbiAgICB0aGlzLnBlcnNpc3RJZkJlc3QoKTtcblxuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMucmVqZWN0aW9uUGVuZGluZyA9IGZhbHNlO1xuICAgICAgdGhpcy51aS5zaG93U2NyZWVuKCdnYW1lb3ZlcicsIHtcbiAgICAgICAgcm91bmROdW1iZXI6IHRoaXMucm91bmRJbmRleCArIDEsXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBiZXN0U2NvcmU6IHRoaXMuYmVzdFNjb3JlLFxuICAgICAgICByZWplY3Rpb25SZWFzb246IHJlYXNvblxuICAgICAgfSk7XG4gICAgICB0aGlzLnN5bmNTbmFwc2hvdCgpO1xuICAgIH0sIDc4MCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJWaWN0b3J5KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgIHRoaXMucGVyc2lzdElmQmVzdCgpO1xuICAgIGNvbnN0IHJhbmsgPVxuICAgICAgdGhpcy5zY29yZSA+PSAzNDAwID8gJ0NoaWVmIEVkaXRvcicgOiB0aGlzLnNjb3JlID49IDI2MDAgPyAnU2VuaW9yIEFkdmlzb3InIDogJ01hbmFnaW5nIFByb29mcmVhZGVyJztcbiAgICB0aGlzLnVpLnNob3dTY3JlZW4oJ3ZpY3RvcnknLCB7XG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICByYW5rXG4gICAgfSk7XG4gICAgdGhpcy5zeW5jU25hcHNob3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdElmQmVzdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICB0aGlzLnVpLnVwZGF0ZVRpdGxlQmVzdFNjb3JlKHRoaXMuYmVzdFNjb3JlKTtcbiAgICB9XG4gICAgdm9pZCBzYXZlU3RhdGU8UGVyc2lzdGVkUHJvZ3Jlc3M+KCdwcm92ZXJiX3Byb3NlX3NhdmVfdjEnLCB7XG4gICAgICBiZXN0U2NvcmU6IHRoaXMuYmVzdFNjb3JlLFxuICAgICAgaGlnaGVzdFJvdW5kOiB0aGlzLmhpZ2hlc3RSb3VuZFxuICAgIH0pO1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBQcm92ZXJiUHJvc2VHYW1lKCk7XG52b2lkIGFwcC5ib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdwYXBlcl9ydXN0bGUnXG4gIHwgJ3N0YW1wX2NvcnJlY3QnXG4gIHwgJ2Vycm9yX21hcmsnXG4gIHwgJ3BhcGVyX2NydW1wbGUnXG4gIHwgJ2NvZmZlZV9ib29zdCdcbiAgfCAncm91bmRfY29tcGxldGUnXG4gIHwgJ3VpX2NsaWNrJztcblxuZXhwb3J0IGNsYXNzIEVkaXRvcmlhbEF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncHJvdmVyYl9wcm9zZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1XG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICBiZ21fZWRpdG9yaWFsOiAnYXNzZXRzL2F1ZGlvL2JnbV9lZGl0b3JpYWwubXAzJyxcbiAgICAgIHBhcGVyX3J1c3RsZTogJ2Fzc2V0cy9hdWRpby9wYXBlcl9ydXN0bGUud2F2JyxcbiAgICAgIHN0YW1wX2NvcnJlY3Q6ICdhc3NldHMvYXVkaW8vc3RhbXBfY29ycmVjdC53YXYnLFxuICAgICAgZXJyb3JfbWFyazogJ2Fzc2V0cy9hdWRpby9lcnJvcl9tYXJrLndhdicsXG4gICAgICBwYXBlcl9jcnVtcGxlOiAnYXNzZXRzL2F1ZGlvL3BhcGVyX2NydW1wbGUud2F2JyxcbiAgICAgIGNvZmZlZV9ib29zdDogJ2Fzc2V0cy9hdWRpby9jb2ZmZWVfYm9vc3Qud2F2JyxcbiAgICAgIHJvdW5kX2NvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL3JvdW5kX2NvbXBsZXRlLndhdicsXG4gICAgICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtX2VkaXRvcmlhbCcsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5U2Z4KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBSb3VuZERhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBST1VORFM6IFJvdW5kRGF0YVtdID0gW1xuICB7XG4gICAgbnVtYmVyOiAxLFxuICAgIHRpdGxlOiAnVGhlIEFjYWRlbWljIERlc2snLFxuICAgIHN1YnRpdGxlOiAnRGlzdGluZ3Vpc2ggZm9ybWFsLWFwcHJvcHJpYXRlIG1ldGFwaG9ycyBmcm9tIGxpdGVyYWwgdHJhbnNsYXRpb25zIGFuZCBjYXN1YWwgc2xhbmcuJyxcbiAgICB0aW1lTGltaXRTZWNvbmRzOiA3NSxcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3NoZWRfbGlnaHQnLFxuICAgICAgICBpZGlvbTogJ1NoZWQgbGlnaHQgb24nLFxuICAgICAgICByZWdpc3RlcjogJ2Zvcm1hbCcsXG4gICAgICAgIHJlZ2lzdGVyTGFiZWw6ICdGb3JtYWwgLyBBY2FkZW1pYycsXG4gICAgICAgIGlsbHVzdHJhdGlvbjogJ2lsbHVzX2xhbnRlcm4nLFxuICAgICAgICBpbnRlcm5hdGlvbmFsT3JpZ2luOiAnRnJlbmNoJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbEVxdWl2OiAnXHUwMEFCIEZhaXJlIGxhIGx1bWlcdTAwRThyZSBzdXIgXHUwMEJCIFx1MjAxNCBjbGFyaWZ5IGhpZGRlbiBmYWN0cycsXG4gICAgICAgIG1lYW5pbmdIaW50OiAnQ2xhcmlmeSBvciByZXZlYWwgbmV3IHVuZGVyc3RhbmRpbmcnLFxuICAgICAgICB0cmFwRmVlZGJhY2s6ICdcIlNoZWQgbGlnaHQgb25cIiBtZWFucyB0byBjbGFyaWZ5IGEgY29tcGxleCBpc3N1ZSBcdTIwMTQgY2hlY2sgd2hhdCB0aGUgc2NlbmFyaW8gaXMgYWN0dWFsbHkgZGVzY3JpYmluZy4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NwaWxsX3RlYScsXG4gICAgICAgIGlkaW9tOiAnU3BpbGwgdGhlIHRlYScsXG4gICAgICAgIHJlZ2lzdGVyOiAnc2xhbmcnLFxuICAgICAgICByZWdpc3RlckxhYmVsOiAnQ2FzdWFsIFNsYW5nJyxcbiAgICAgICAgaWxsdXN0cmF0aW9uOiAnaWxsdXNfdGVhY3VwJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbE9yaWdpbjogJ0NvbGxvcXVpYWwgVHJhcCcsXG4gICAgICAgIGludGVybmF0aW9uYWxFcXVpdjogJ0luZm9ybWFsIGdvc3NpcCBzbGFuZyBcdTIwMTQgd2Vha2VucyBhY2FkZW1pYyBwcm9zZScsXG4gICAgICAgIG1lYW5pbmdIaW50OiAnU2hhcmUganVpY3kgZ29zc2lwIGNhc3VhbGx5JyxcbiAgICAgICAgdHJhcEZlZWRiYWNrOiAnUmVnaXN0ZXIgbWlzbWF0Y2ghIFwiU3BpbGwgdGhlIHRlYVwiIGlzIGNhc3VhbCBnb3NzaXAgc2xhbmcgYW5kIHVuZGVybWluZXMgYSBmb3JtYWwgZXNzYXkgb3IgYW5hbHlzaXMuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkb3VibGVfZWRnZWQnLFxuICAgICAgICBpZGlvbTogJ0EgZG91YmxlLWVkZ2VkIHN3b3JkJyxcbiAgICAgICAgcmVnaXN0ZXI6ICdmb3JtYWwnLFxuICAgICAgICByZWdpc3RlckxhYmVsOiAnRm9ybWFsIC8gQWNhZGVtaWMnLFxuICAgICAgICBpbGx1c3RyYXRpb246ICdpbGx1c19zY2FsZXMnLFxuICAgICAgICBpbnRlcm5hdGlvbmFsT3JpZ2luOiAnTWFuZGFyaW4nLFxuICAgICAgICBpbnRlcm5hdGlvbmFsRXF1aXY6ICdcdTAwQUIgXHU1M0NDXHU1MjAzXHU1MjUxIFx1MDBCQiAoU2h1XHUwMTAxbmcgclx1MDBFOG4gamlcdTAwRTBuKSBcdTIwMTQgYm90aCBiZW5lZml0IGFuZCByaXNrJyxcbiAgICAgICAgbWVhbmluZ0hpbnQ6ICdIYXMgYm90aCBmYXZvcmFibGUgYW5kIGhhcm1mdWwgY29uc2VxdWVuY2VzJyxcbiAgICAgICAgdHJhcEZlZWRiYWNrOiAnXCJBIGRvdWJsZS1lZGdlZCBzd29yZFwiIGRlc2NyaWJlcyBzb21ldGhpbmcgd2l0aCBib3RoIGJlbmVmaXRzIGFuZCBkcmF3YmFja3MgXHUyMDE0IHRyeSBhbm90aGVyIG1hdGNoLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYnJpZGdlX2dhcCcsXG4gICAgICAgIGlkaW9tOiAnQnJpZGdlIHRoZSBnYXAnLFxuICAgICAgICByZWdpc3RlcjogJ2Zvcm1hbCcsXG4gICAgICAgIHJlZ2lzdGVyTGFiZWw6ICdGb3JtYWwgLyBBY2FkZW1pYycsXG4gICAgICAgIGlsbHVzdHJhdGlvbjogJ2lsbHVzX2JyaWRnZScsXG4gICAgICAgIGludGVybmF0aW9uYWxPcmlnaW46ICdTcGFuaXNoJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbEVxdWl2OiAnXHUwMEFCIFRlbmRlciB1biBwdWVudGUgXHUwMEJCIFx1MjAxNCBjb25uZWN0IGRpdmlkZWQgZ3JvdXBzJyxcbiAgICAgICAgbWVhbmluZ0hpbnQ6ICdSZWR1Y2UgdGhlIGRpdmlkZSBiZXR3ZWVuIHR3byBzaWRlcycsXG4gICAgICAgIHRyYXBGZWVkYmFjazogJ1wiQnJpZGdlIHRoZSBnYXBcIiBtZWFucyBjb25uZWN0aW5nIHR3byBzZXBhcmF0ZWQgZ3JvdXBzIG9yIGlkZWFzIFx1MjAxNCByZS1yZWFkIHRoZSBzY2VuYXJpbyBjYXJlZnVsbHkuJ1xuICAgICAgfVxuICAgIF0sXG4gICAgc2xpcHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyMV9zMScsXG4gICAgICAgIGNvbnRleHRUYWc6ICdBY2FkZW1pYyBFc3NheScsXG4gICAgICAgIHRhcmdldFJlZ2lzdGVyOiAnZm9ybWFsJyxcbiAgICAgICAgdGFyZ2V0UmVnaXN0ZXJMYWJlbDogJ05lZWRzIEZvcm1hbCcsXG4gICAgICAgIHByb21wdFRleHQ6ICdJbiBhIGhpc3RvcnkgcGFwZXIsIHlvdSB3YW50IHRvIHNheSB0aGUgbmV3bHkgYXJjaGl2ZWQgbGV0dGVycyBcImNsYXJpZnkgYW5kIHJldmVhbFwiIHdoeSB0aGUgdHJlYXR5IHN0YWxsZWQuJyxcbiAgICAgICAgbGl0ZXJhbFRyYXBOb3RlOiAnQXZvaWQgc2xhbmcgbGlrZSBcImdvc3NpcGluZ1wiIFx1MjAxNCBrZWVwIHNjaG9sYXJseSB0b25lLicsXG4gICAgICAgIGNvcnJlY3RDYXJkSWQ6ICdzaGVkX2xpZ2h0JyxcbiAgICAgICAgc3BlY2lmaWNXcm9uZ0ZlZWRiYWNrOiB7XG4gICAgICAgICAgc3BpbGxfdGVhOiAnUmVnaXN0ZXIgdHJhcCEgXCJTcGlsbCB0aGUgdGVhXCIgaXMgY2FzdWFsIHNsYW5nIGZvciBnb3NzaXAgXHUyMDE0IGFuIGFjYWRlbWljIGhpc3RvcnkgcGFwZXIgbmVlZHMgXCJTaGVkIGxpZ2h0IG9uXCIuJ1xuICAgICAgICB9LFxuICAgICAgICBzdWNjZXNzRmVlZGJhY2s6ICdTcG90IG9uISBcIlNoZWQgbGlnaHQgb25cIiBjYXJyaWVzIGZvcm1hbCBwcmVjaXNpb24gYW5kIG1pcnJvcnMgRnJlbmNoIFx1MDBBQiBmYWlyZSBsYSBsdW1pXHUwMEU4cmUgc3VyIFx1MDBCQi4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3IxX3MyJyxcbiAgICAgICAgY29udGV4dFRhZzogJ0xpdGVyYWwtVHJhbnNsYXRpb24gVHJhcCAoWkgpJyxcbiAgICAgICAgdGFyZ2V0UmVnaXN0ZXI6ICdmb3JtYWwnLFxuICAgICAgICB0YXJnZXRSZWdpc3RlckxhYmVsOiAnTmVlZHMgRm9ybWFsJyxcbiAgICAgICAgcHJvbXB0VGV4dDogJ0EgZHJhZnQgYXJndWVzIHRoYXQgcmFwaWQgYXV0b21hdGlvbiBpcyBcImEgYmxhZGUgd2l0aCB0d28gc2hhcnAgc2lkZXMsXCIgYm9vc3Rpbmcgb3V0cHV0IHdoaWxlIGRpc3BsYWNpbmcgd29ya2Vycy4nLFxuICAgICAgICBsaXRlcmFsVHJhcE5vdGU6ICdMaXRlcmFsIGZyb20gTWFuZGFyaW4gXHUwMEFCIFx1NTNDQ1x1NTIwM1x1NTI1MSBcdTAwQkIgXHUyMDE0IHBpY2sgdGhlIG5hdHVyYWwgRW5nbGlzaCBpZGlvbS4nLFxuICAgICAgICBjb3JyZWN0Q2FyZElkOiAnZG91YmxlX2VkZ2VkJyxcbiAgICAgICAgc3VjY2Vzc0ZlZWRiYWNrOiAnTmF0dXJhbCBicmlkZ2UhIFwiQSBkb3VibGUtZWRnZWQgc3dvcmRcIiBpcyB0aGUgZXhhY3QgZm9ybWFsIEVuZ2xpc2ggZXF1aXZhbGVudCBvZiBcdTAwQUIgXHU1M0NDXHU1MjAzXHU1MjUxIFx1MDBCQi4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3IxX3MzJyxcbiAgICAgICAgY29udGV4dFRhZzogJ1BvbGljeSBCcmllZicsXG4gICAgICAgIHRhcmdldFJlZ2lzdGVyOiAnZm9ybWFsJyxcbiAgICAgICAgdGFyZ2V0UmVnaXN0ZXJMYWJlbDogJ05lZWRzIEZvcm1hbCcsXG4gICAgICAgIHByb21wdFRleHQ6ICdZb3VyIGVkaXRvcmlhbCByZWNvbW1lbmRzIGJpbGluZ3VhbCB3b3Jrc2hvcHMgdG8gXCJjbG9zZSB0aGUgd2lkZSBkaXN0YW5jZVwiIGJldHdlZW4gbG9jYWwgY2xpbmljcyBhbmQgaW1taWdyYW50IGZhbWlsaWVzLicsXG4gICAgICAgIGNvcnJlY3RDYXJkSWQ6ICdicmlkZ2VfZ2FwJyxcbiAgICAgICAgc3VjY2Vzc0ZlZWRiYWNrOiAnV2VsbCBlZGl0ZWQhIFwiQnJpZGdlIHRoZSBnYXBcIiBjb252ZXlzIGNvbnN0cnVjdGl2ZSBjb25uZWN0aW9uIGluIGZvcm1hbCBwb2xpY3kgd3JpdGluZy4nXG4gICAgICB9XG4gICAgXVxuICB9LFxuICB7XG4gICAgbnVtYmVyOiAyLFxuICAgIHRpdGxlOiAnQ3Jvc3MtQ3VsdHVyYWwgQnJpZGdlcycsXG4gICAgc3VidGl0bGU6ICdUcmFuc2xhdGUgaW50ZXJuYXRpb25hbCBwcm92ZXJicyBpbnRvIG5hdHVyYWwgRW5nbGlzaCB3aXRob3V0IGZhbGxpbmcgZm9yIHNsYW5nLicsXG4gICAgdGltZUxpbWl0U2Vjb25kczogNzAsXG4gICAgY2FyZHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0aXBfaWNlYmVyZycsXG4gICAgICAgIGlkaW9tOiAnVGlwIG9mIHRoZSBpY2ViZXJnJyxcbiAgICAgICAgcmVnaXN0ZXI6ICdmb3JtYWwnLFxuICAgICAgICByZWdpc3RlckxhYmVsOiAnRm9ybWFsIC8gQWNhZGVtaWMnLFxuICAgICAgICBpbGx1c3RyYXRpb246ICdpbGx1c19tb3VudGFpbicsXG4gICAgICAgIGludGVybmF0aW9uYWxPcmlnaW46ICdKYXBhbmVzZScsXG4gICAgICAgIGludGVybmF0aW9uYWxFcXVpdjogJ1x1MDBBQiBcdTZDMzdcdTVDNzFcdTMwNkVcdTRFMDBcdTg5RDIgXHUwMEJCIChIeVx1MDE0RHphbiBubyBpa2tha3UpIFx1MjAxNCB0aW55IHZpc2libGUgcGFydCcsXG4gICAgICAgIG1lYW5pbmdIaW50OiAnU21hbGwgdmlzaWJsZSBzaWduIG9mIGEgbXVjaCBsYXJnZXIgaXNzdWUnLFxuICAgICAgICB0cmFwRmVlZGJhY2s6ICdcIlRpcCBvZiB0aGUgaWNlYmVyZ1wiIHBvaW50cyB0byBhIHNtYWxsIHZpc2libGUgc3ltcHRvbSBvZiBhIG11Y2ggYmlnZ2VyIGhpZGRlbiBwcm9ibGVtLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncm9tZV9kYXknLFxuICAgICAgICBpZGlvbTogXCJSb21lIHdhc24ndCBidWlsdCBpbiBhIGRheVwiLFxuICAgICAgICByZWdpc3RlcjogJ2NvbnZlcnNhdGlvbmFsJyxcbiAgICAgICAgcmVnaXN0ZXJMYWJlbDogJ0NvbnZlcnNhdGlvbmFsJyxcbiAgICAgICAgaWxsdXN0cmF0aW9uOiAnaWxsdXNfaG91cmdsYXNzJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbE9yaWdpbjogJ01hbmRhcmluJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbEVxdWl2OiAnXHUwMEFCIFx1NTFCMFx1NTFCQlx1NEUwOVx1NUMzQVx1RkYwQ1x1OTc1RVx1NEUwMFx1NjVFNVx1NEU0Qlx1NUJEMiBcdTAwQkIgXHUyMDE0IGRlZXAgcmVzdWx0cyB0YWtlIHRpbWUnLFxuICAgICAgICBtZWFuaW5nSGludDogJ0dyZWF0IGFjaGlldmVtZW50cyByZXF1aXJlIHBhdGllbnQgZWZmb3J0JyxcbiAgICAgICAgdHJhcEZlZWRiYWNrOiAnXCJSb21lIHdhc25cXCd0IGJ1aWx0IGluIGEgZGF5XCIgY291bnNlbHMgcGF0aWVuY2UgZm9yIGxvbmctdGVybSB3b3JrIFx1MjAxNCBjaGVjayB0aGUgc2NlbmFyaW8gY29udGV4dC4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JlYWRfbGluZXMnLFxuICAgICAgICBpZGlvbTogJ1JlYWQgYmV0d2VlbiB0aGUgbGluZXMnLFxuICAgICAgICByZWdpc3RlcjogJ2Zvcm1hbCcsXG4gICAgICAgIHJlZ2lzdGVyTGFiZWw6ICdGb3JtYWwgLyBBY2FkZW1pYycsXG4gICAgICAgIGlsbHVzdHJhdGlvbjogJ2lsbHVzX3F1aWxsJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbE9yaWdpbjogJ0phcGFuZXNlJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbEVxdWl2OiAnXHUwMEFCIFx1ODg0Q1x1OTU5M1x1MzA5Mlx1OEFBRFx1MzA4MCBcdTAwQkIgKEd5XHUwMTREa2FuIG8geW9tdSkgXHUyMDE0IGluZmVyIHVuc3RhdGVkIG1lYW5pbmcnLFxuICAgICAgICBtZWFuaW5nSGludDogJ0RldGVjdCBpbXBsaWVkIG1lYW5pbmcgYmV5b25kIGxpdGVyYWwgd29yZHMnLFxuICAgICAgICB0cmFwRmVlZGJhY2s6ICdcIlJlYWQgYmV0d2VlbiB0aGUgbGluZXNcIiBtZWFucyBpbmZlcnJpbmcgdW5zcG9rZW4gaW50ZW50IFx1MjAxNCBtYXRjaCBpdCB0byBhbiBpbXBsaWVkLW1lYW5pbmcgc2NlbmFyaW8uJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0b3RhbGx5X2JvbWJlZCcsXG4gICAgICAgIGlkaW9tOiAnVG90YWxseSBib21iZWQnLFxuICAgICAgICByZWdpc3RlcjogJ3NsYW5nJyxcbiAgICAgICAgcmVnaXN0ZXJMYWJlbDogJ0Nhc3VhbCBTbGFuZycsXG4gICAgICAgIGlsbHVzdHJhdGlvbjogJ2lsbHVzX3RlYWN1cCcsXG4gICAgICAgIGludGVybmF0aW9uYWxPcmlnaW46ICdDb2xsb3F1aWFsIFRyYXAnLFxuICAgICAgICBpbnRlcm5hdGlvbmFsRXF1aXY6ICdPdmVybHkgY2FzdWFsIHNsYW5nIFx1MjAxNCBpbmFwcHJvcHJpYXRlIGluIGludGVydmlld3MnLFxuICAgICAgICBtZWFuaW5nSGludDogJ0ZhaWxlZCBkcmFtYXRpY2FsbHkgKHNsYW5nKScsXG4gICAgICAgIHRyYXBGZWVkYmFjazogJ1RvbyBjYXN1YWwhIFwiVG90YWxseSBib21iZWRcIiBpcyBpbmZvcm1hbCBzbGFuZyBhbmQgc291bmRzIHVucHJvZmVzc2lvbmFsIGluIGVzc2F5cyBvciBpbnRlcnZpZXdzLidcbiAgICAgIH1cbiAgICBdLFxuICAgIHNsaXBzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncjJfczEnLFxuICAgICAgICBjb250ZXh0VGFnOiAnRW52aXJvbm1lbnRhbCBFc3NheScsXG4gICAgICAgIHRhcmdldFJlZ2lzdGVyOiAnZm9ybWFsJyxcbiAgICAgICAgdGFyZ2V0UmVnaXN0ZXJMYWJlbDogJ05lZWRzIEZvcm1hbCcsXG4gICAgICAgIHByb21wdFRleHQ6ICdSZXBvcnRlZCBjb2FzdGFsIGZsb29kaW5nIGlzIG9ubHkgXCJvbmUgY29ybmVyIG9mIHRoZSBpY2UgbW91bnRhaW5cIjsgZGVlcGVyIGFxdWlmZXIgbG9zcyByZW1haW5zIHVubWVhc3VyZWQuJyxcbiAgICAgICAgbGl0ZXJhbFRyYXBOb3RlOiAnTGl0ZXJhbCBmcm9tIEphcGFuZXNlIFx1MDBBQiBcdTZDMzdcdTVDNzFcdTMwNkVcdTRFMDBcdTg5RDIgXHUwMEJCIFx1MjAxNCBzbW9vdGggaW50byBFbmdsaXNoLicsXG4gICAgICAgIGNvcnJlY3RDYXJkSWQ6ICd0aXBfaWNlYmVyZycsXG4gICAgICAgIHN1Y2Nlc3NGZWVkYmFjazogJ0NyaXNwIHRyYW5zbGF0aW9uISBcIlRpcCBvZiB0aGUgaWNlYmVyZ1wiIHNlYW1sZXNzbHkgYnJpZGdlcyBKYXBhbmVzZSBcdTAwQUIgXHU2QzM3XHU1QzcxXHUzMDZFXHU0RTAwXHU4OUQyIFx1MDBCQi4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3IyX3MyJyxcbiAgICAgICAgY29udGV4dFRhZzogJ0xpdGVyYXJ5IEFuYWx5c2lzJyxcbiAgICAgICAgdGFyZ2V0UmVnaXN0ZXI6ICdmb3JtYWwnLFxuICAgICAgICB0YXJnZXRSZWdpc3RlckxhYmVsOiAnTmVlZHMgRm9ybWFsJyxcbiAgICAgICAgcHJvbXB0VGV4dDogJ1RvIHVuZGVyc3RhbmQgdGhlIG5hcnJhdG9yXFwncyBxdWlldCBpcm9ueSwgcmVhZGVycyBtdXN0IFwicmVhZCB0aGUgZW1wdHkgc3BhY2VzIGJldHdlZW4gcHJpbnRlZCByb3dzLlwiJyxcbiAgICAgICAgbGl0ZXJhbFRyYXBOb3RlOiAnTGl0ZXJhbCBmcm9tIFx1MDBBQiBcdTg4NENcdTk1OTNcdTMwOTJcdThBQURcdTMwODAgXHUwMEJCIFx1MjAxNCB1c2UgdGhlIHN0YW5kYXJkIEVuZ2xpc2ggaWRpb20uJyxcbiAgICAgICAgY29ycmVjdENhcmRJZDogJ3JlYWRfbGluZXMnLFxuICAgICAgICBzdWNjZXNzRmVlZGJhY2s6ICdTaGFycCBudWFuY2UhIFwiUmVhZCBiZXR3ZWVuIHRoZSBsaW5lc1wiIGNhcHR1cmVzIGltcGxpZWQgc3VidGV4dCBjbGVhbmx5LidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjJfczMnLFxuICAgICAgICBjb250ZXh0VGFnOiAnU2Nob2xhcnNoaXAgSW50ZXJ2aWV3JyxcbiAgICAgICAgdGFyZ2V0UmVnaXN0ZXI6ICdjb252ZXJzYXRpb25hbCcsXG4gICAgICAgIHRhcmdldFJlZ2lzdGVyTGFiZWw6ICdOZWVkcyBDb252ZXJzYXRpb25hbCcsXG4gICAgICAgIHByb21wdFRleHQ6ICdBc2tlZCBob3cgeW91IGdyZXcgZmx1ZW50IGFmdGVyIGFuIGVhcmx5IHNldGJhY2ssIHlvdSByZW1pbmQgdGhlIHBhbmVsIHRoYXQgbGFzdGluZyBtYXN0ZXJ5IHRha2VzIHBhdGllbnQgdGltZS4nLFxuICAgICAgICBjb3JyZWN0Q2FyZElkOiAncm9tZV9kYXknLFxuICAgICAgICBzcGVjaWZpY1dyb25nRmVlZGJhY2s6IHtcbiAgICAgICAgICB0b3RhbGx5X2JvbWJlZDogJ1JlZ2lzdGVyIHRyYXAhIFNheWluZyB5b3UgXCJ0b3RhbGx5IGJvbWJlZFwiIGlzIHRvbyBzbGFuZ3kgZm9yIGFuIGludGVydmlldyBcdTIwMTQgZnJhbWUgZ3Jvd3RoIHdpdGggXCJSb21lIHdhc25cXCd0IGJ1aWx0IGluIGEgZGF5XCIuJ1xuICAgICAgICB9LFxuICAgICAgICBzdWNjZXNzRmVlZGJhY2s6ICdDb21wb3NlZCBhbmQgd2FybSEgXCJSb21lIHdhc25cXCd0IGJ1aWx0IGluIGEgZGF5XCIgc3RyaWtlcyB0aGUgcmlnaHQgY29udmVyc2F0aW9uYWwgaW50ZXJ2aWV3IHRvbmUuJ1xuICAgICAgfVxuICAgIF1cbiAgfSxcbiAge1xuICAgIG51bWJlcjogMyxcbiAgICB0aXRsZTogJ1JlZ2lzdGVyICYgVG9uZSBBdWRpdCcsXG4gICAgc3VidGl0bGU6ICdHdWFyZCBhY2FkZW1pYyBlc3NheXMgYWdhaW5zdCBjYXN1YWwgc2hvcnRjdXRzIHdoaWxlIG1hdGNoaW5nIG51YW5jZWQgbWV0YXBob3JzLicsXG4gICAgdGltZUxpbWl0U2Vjb25kczogNjUsXG4gICAgY2FyZHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd1bmNoYXJ0ZWRfd2F0ZXJzJyxcbiAgICAgICAgaWRpb206ICdVbmNoYXJ0ZWQgd2F0ZXJzJyxcbiAgICAgICAgcmVnaXN0ZXI6ICdmb3JtYWwnLFxuICAgICAgICByZWdpc3RlckxhYmVsOiAnRm9ybWFsIC8gQWNhZGVtaWMnLFxuICAgICAgICBpbGx1c3RyYXRpb246ICdpbGx1c19jb21wYXNzJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbE9yaWdpbjogJ0dlcm1hbicsXG4gICAgICAgIGludGVybmF0aW9uYWxFcXVpdjogJ1x1MDBBQiBOZXVsYW5kIGJldHJldGVuIFx1MDBCQiBcdTIwMTQgc3RlcHBpbmcgaW50byB1bmZhbWlsaWFyIHRlcnJpdG9yeScsXG4gICAgICAgIG1lYW5pbmdIaW50OiAnQW4gdW5mYW1pbGlhciBzaXR1YXRpb24gd2l0aG91dCBwcmVjZWRlbnQnLFxuICAgICAgICB0cmFwRmVlZGJhY2s6ICdcIlVuY2hhcnRlZCB3YXRlcnNcIiByZWZlcnMgdG8gdW5mYW1pbGlhciwgdW5wcmVjZWRlbnRlZCB0ZXJyaXRvcnkuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdub19icmFpbmVyJyxcbiAgICAgICAgaWRpb206ICdBIG5vLWJyYWluZXInLFxuICAgICAgICByZWdpc3RlcjogJ3NsYW5nJyxcbiAgICAgICAgcmVnaXN0ZXJMYWJlbDogJ0Nhc3VhbCBTbGFuZycsXG4gICAgICAgIGlsbHVzdHJhdGlvbjogJ2lsbHVzX3RlYWN1cCcsXG4gICAgICAgIGludGVybmF0aW9uYWxPcmlnaW46ICdDb2xsb3F1aWFsIFRyYXAnLFxuICAgICAgICBpbnRlcm5hdGlvbmFsRXF1aXY6ICdDYXN1YWwgc2hvcnRoYW5kIFx1MjAxNCBvdmVyc2ltcGxpZmllcyBhY2FkZW1pYyBhcmd1bWVudHMnLFxuICAgICAgICBtZWFuaW5nSGludDogJ0FuIGVmZm9ydGxlc3MsIG9idmlvdXMgY2hvaWNlIChzbGFuZyknLFxuICAgICAgICB0cmFwRmVlZGJhY2s6ICdSZWdpc3RlciBtaXNtYXRjaCEgXCJBIG5vLWJyYWluZXJcIiBpcyBjYXN1YWwgc2xhbmcgdGhhdCB3ZWFrZW5zIGV2aWRlbmNlLWJhc2VkIGFjYWRlbWljIGVzc2F5cy4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3dlaWdoX3Byb3MnLFxuICAgICAgICBpZGlvbTogJ1dlaWdoIHRoZSBwcm9zIGFuZCBjb25zJyxcbiAgICAgICAgcmVnaXN0ZXI6ICdmb3JtYWwnLFxuICAgICAgICByZWdpc3RlckxhYmVsOiAnRm9ybWFsIC8gQWNhZGVtaWMnLFxuICAgICAgICBpbGx1c3RyYXRpb246ICdpbGx1c19zY2FsZXMnLFxuICAgICAgICBpbnRlcm5hdGlvbmFsT3JpZ2luOiAnRnJlbmNoJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbEVxdWl2OiAnXHUwMEFCIFBlc2VyIGxlIHBvdXIgZXQgbGUgY29udHJlIFx1MDBCQiBcdTIwMTQgZXZhbHVhdGUgYm90aCBzaWRlcycsXG4gICAgICAgIG1lYW5pbmdIaW50OiAnQ2FyZWZ1bGx5IGNvbXBhcmUgYWR2YW50YWdlcyBhbmQgZHJhd2JhY2tzJyxcbiAgICAgICAgdHJhcEZlZWRiYWNrOiAnXCJXZWlnaCB0aGUgcHJvcyBhbmQgY29uc1wiIGRlc2NyaWJlcyBiYWxhbmNlZCBldmFsdWF0aW9uIG9mIHRyYWRlLW9mZnMuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlbGV2ZW50aF9ob3VyJyxcbiAgICAgICAgaWRpb206ICdBdCB0aGUgZWxldmVudGggaG91cicsXG4gICAgICAgIHJlZ2lzdGVyOiAnY29udmVyc2F0aW9uYWwnLFxuICAgICAgICByZWdpc3RlckxhYmVsOiAnQ29udmVyc2F0aW9uYWwnLFxuICAgICAgICBpbGx1c3RyYXRpb246ICdpbGx1c19ob3VyZ2xhc3MnLFxuICAgICAgICBpbnRlcm5hdGlvbmFsT3JpZ2luOiAnU3BhbmlzaCcsXG4gICAgICAgIGludGVybmF0aW9uYWxFcXVpdjogJ1x1MDBBQiBBIFx1MDBGQWx0aW1hIGhvcmEgXHUwMEJCIFx1MjAxNCBhdCB0aGUgbGFzdCBwb3NzaWJsZSBtb21lbnQnLFxuICAgICAgICBtZWFuaW5nSGludDogJ0p1c3QgYmVmb3JlIGEgZGVhZGxpbmUgZXhwaXJlcycsXG4gICAgICAgIHRyYXBGZWVkYmFjazogJ1wiQXQgdGhlIGVsZXZlbnRoIGhvdXJcIiBzcGVjaWZpY2FsbHkgZGVzY3JpYmVzIHNvbWV0aGluZyBoYXBwZW5pbmcgcmlnaHQgYmVmb3JlIGEgZGVhZGxpbmUuJ1xuICAgICAgfVxuICAgIF0sXG4gICAgc2xpcHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyM19zMScsXG4gICAgICAgIGNvbnRleHRUYWc6ICdBSSBFdGhpY3MgVGhlc2lzJyxcbiAgICAgICAgdGFyZ2V0UmVnaXN0ZXI6ICdmb3JtYWwnLFxuICAgICAgICB0YXJnZXRSZWdpc3RlckxhYmVsOiAnTmVlZHMgRm9ybWFsJyxcbiAgICAgICAgcHJvbXB0VGV4dDogJ0xhd21ha2VycyByZWd1bGF0aW5nIGdlbmVyYXRpdmUgYmlvbG9neSBhcmUgXCJzdGVwcGluZyBvbnRvIHVubWFwcGVkIG5ldyBsYW5kXCIgd2l0aCBubyBoaXN0b3JpY2FsIHByZWNlZGVudC4nLFxuICAgICAgICBsaXRlcmFsVHJhcE5vdGU6ICdMaXRlcmFsIGZyb20gR2VybWFuIFx1MDBBQiBOZXVsYW5kIGJldHJldGVuIFx1MDBCQi4nLFxuICAgICAgICBjb3JyZWN0Q2FyZElkOiAndW5jaGFydGVkX3dhdGVycycsXG4gICAgICAgIHN1Y2Nlc3NGZWVkYmFjazogJ0F1dGhvcml0YXRpdmUgdG9uZSEgXCJVbmNoYXJ0ZWQgd2F0ZXJzXCIgY29udmV5cyB1bnByZWNlZGVudGVkIHRlcnJpdG9yeSBjbGVhbmx5LidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjNfczInLFxuICAgICAgICBjb250ZXh0VGFnOiAnRWNvbm9taWNzIEVzc2F5JyxcbiAgICAgICAgdGFyZ2V0UmVnaXN0ZXI6ICdmb3JtYWwnLFxuICAgICAgICB0YXJnZXRSZWdpc3RlckxhYmVsOiAnTmVlZHMgRm9ybWFsJyxcbiAgICAgICAgcHJvbXB0VGV4dDogJ0JlZm9yZSBhZG9wdGluZyBjb25nZXN0aW9uIHByaWNpbmcsIGNpdHkgcGxhbm5lcnMgbXVzdCBjYXJlZnVsbHkgZXZhbHVhdGUgYm90aCBiZW5lZml0cyBhbmQgZHJhd2JhY2tzLicsXG4gICAgICAgIGxpdGVyYWxUcmFwTm90ZTogJ0F2b2lkIHNsYW5nIHRoYXQgZGlzbWlzc2VzIGNvbXBsZXhpdHkuJyxcbiAgICAgICAgY29ycmVjdENhcmRJZDogJ3dlaWdoX3Byb3MnLFxuICAgICAgICBzcGVjaWZpY1dyb25nRmVlZGJhY2s6IHtcbiAgICAgICAgICBub19icmFpbmVyOiAnUmVnaXN0ZXIgdHJhcCEgQ2FsbGluZyBhIHBvbGljeSBcImEgbm8tYnJhaW5lclwiIGlzIGNhc3VhbCBzbGFuZyBcdTIwMTQgYWNhZGVtaWMgZXNzYXlzIFwid2VpZ2ggdGhlIHByb3MgYW5kIGNvbnNcIi4nXG4gICAgICAgIH0sXG4gICAgICAgIHN1Y2Nlc3NGZWVkYmFjazogJ0JhbGFuY2VkIHByb3NlISBcIldlaWdoIHRoZSBwcm9zIGFuZCBjb25zXCIgbWlycm9ycyBGcmVuY2ggXHUwMEFCIHBlc2VyIGxlIHBvdXIgZXQgbGUgY29udHJlIFx1MDBCQi4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3IzX3MzJyxcbiAgICAgICAgY29udGV4dFRhZzogJ05ld3Nyb29tIEZlYXR1cmUnLFxuICAgICAgICB0YXJnZXRSZWdpc3RlcjogJ2NvbnZlcnNhdGlvbmFsJyxcbiAgICAgICAgdGFyZ2V0UmVnaXN0ZXJMYWJlbDogJ05lZWRzIENvbnZlcnNhdGlvbmFsJyxcbiAgICAgICAgcHJvbXB0VGV4dDogJ0RlbGVnYXRlcyBzYWx2YWdlZCB0aGUgY2xpbWF0ZSBhY2NvcmQgbWludXRlcyBiZWZvcmUgbWlkbmlnaHQsIHNpZ25pbmcgdGhlIGZpbmFsIGNsYXVzZSByaWdodCBiZWZvcmUgdGhlIGRlYWRsaW5lLicsXG4gICAgICAgIGNvcnJlY3RDYXJkSWQ6ICdlbGV2ZW50aF9ob3VyJyxcbiAgICAgICAgc3VjY2Vzc0ZlZWRiYWNrOiAnR3JlYXQgam91cm5hbGlzdGljIHBhY2luZyEgXCJBdCB0aGUgZWxldmVudGggaG91clwiIGNhcHR1cmVzIGxhc3QtbWludXRlIHVyZ2VuY3kuJ1xuICAgICAgfVxuICAgIF1cbiAgfSxcbiAge1xuICAgIG51bWJlcjogNCxcbiAgICB0aXRsZTogJ0RpcGxvbWF0aWMgJiBJbnRlcnZpZXcgTnVhbmNlJyxcbiAgICBzdWJ0aXRsZTogJ0Nob29zZSB0YWN0ZnVsLCBjdWx0dXJhbGx5IHJlc29uYW50IG1ldGFwaG9ycyBmb3IgZ2xvYmFsIGNvbW11bmljYXRpb25zLicsXG4gICAgdGltZUxpbWl0U2Vjb25kczogNjUsXG4gICAgY2FyZHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtZWV0X2hhbGZ3YXknLFxuICAgICAgICBpZGlvbTogJ01lZXQgaGFsZndheScsXG4gICAgICAgIHJlZ2lzdGVyOiAnY29udmVyc2F0aW9uYWwnLFxuICAgICAgICByZWdpc3RlckxhYmVsOiAnQ29udmVyc2F0aW9uYWwnLFxuICAgICAgICBpbGx1c3RyYXRpb246ICdpbGx1c19icmlkZ2UnLFxuICAgICAgICBpbnRlcm5hdGlvbmFsT3JpZ2luOiAnRnJlbmNoJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbEVxdWl2OiAnXHUwMEFCIE1ldHRyZSBkZSBsXFwnZWF1IGRhbnMgc29uIHZpbiBcdTAwQkIgXHUyMDE0IG1vZGVyYXRlIGRlbWFuZHMnLFxuICAgICAgICBtZWFuaW5nSGludDogJ1JlYWNoIGEgZmFpciBtdXR1YWwgY29tcHJvbWlzZScsXG4gICAgICAgIHRyYXBGZWVkYmFjazogJ1wiTWVldCBoYWxmd2F5XCIgbWVhbnMgYm90aCBwYXJ0aWVzIG1ha2UgY29uY2Vzc2lvbnMgdG8gYWdyZWUuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3ZWF0aGVyX3N0b3JtJyxcbiAgICAgICAgaWRpb206ICdXZWF0aGVyIHRoZSBzdG9ybScsXG4gICAgICAgIHJlZ2lzdGVyOiAnZm9ybWFsJyxcbiAgICAgICAgcmVnaXN0ZXJMYWJlbDogJ0Zvcm1hbCAvIEFjYWRlbWljJyxcbiAgICAgICAgaWxsdXN0cmF0aW9uOiAnaWxsdXNfbW91bnRhaW4nLFxuICAgICAgICBpbnRlcm5hdGlvbmFsT3JpZ2luOiAnQXJhYmljJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbEVxdWl2OiAnXHUwMEFCIFx1MDYyN1x1MDY0NFx1MDYzNVx1MDYyOFx1MDYzMSBcdTA2NDVcdTA2NDFcdTA2MkFcdTA2MjdcdTA2MkQgXHUwNjI3XHUwNjQ0XHUwNjQxXHUwNjMxXHUwNjJDIFx1MDBCQiBcdTIwMTQgZW5kdXJlIGhhcmRzaGlwIHdpdGggc3RlYWRpbmVzcycsXG4gICAgICAgIG1lYW5pbmdIaW50OiAnU3Vydml2ZSBhIHNldmVyZSBjcmlzaXMgd2l0aCByZXNpbGllbmNlJyxcbiAgICAgICAgdHJhcEZlZWRiYWNrOiAnXCJXZWF0aGVyIHRoZSBzdG9ybVwiIGhpZ2hsaWdodHMgZW5kdXJpbmcgYSBwcm9sb25nZWQgY3Jpc2lzIHVudGlsIGNvbmRpdGlvbnMgaW1wcm92ZS4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2hpdF9uYWlsJyxcbiAgICAgICAgaWRpb206ICdIaXQgdGhlIG5haWwgb24gdGhlIGhlYWQnLFxuICAgICAgICByZWdpc3RlcjogJ2NvbnZlcnNhdGlvbmFsJyxcbiAgICAgICAgcmVnaXN0ZXJMYWJlbDogJ0NvbnZlcnNhdGlvbmFsJyxcbiAgICAgICAgaWxsdXN0cmF0aW9uOiAnaWxsdXNfY29tcGFzcycsXG4gICAgICAgIGludGVybmF0aW9uYWxPcmlnaW46ICdHZXJtYW4nLFxuICAgICAgICBpbnRlcm5hdGlvbmFsRXF1aXY6ICdcdTAwQUIgRGVuIE5hZ2VsIGF1ZiBkZW4gS29wZiB0cmVmZmVuIFx1MDBCQiBcdTIwMTQgcGlucG9pbnQgZXhhY3QgdHJ1dGgnLFxuICAgICAgICBtZWFuaW5nSGludDogJ0lkZW50aWZ5IHRoZSBleGFjdCBjb3JlIG9mIGFuIGlzc3VlJyxcbiAgICAgICAgdHJhcEZlZWRiYWNrOiAnXCJIaXQgdGhlIG5haWwgb24gdGhlIGhlYWRcIiBtZWFucyBwaW5wb2ludGluZyBhbiBleGFjdCBkaWFnbm9zaXMgb3IgdHJ1dGguJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiaXRlX2NoZXcnLFxuICAgICAgICBpZGlvbTogJ0JpdGUgb2ZmIG1vcmUgdGhhbiBvbmUgY2FuIGNoZXcnLFxuICAgICAgICByZWdpc3RlcjogJ2NvbnZlcnNhdGlvbmFsJyxcbiAgICAgICAgcmVnaXN0ZXJMYWJlbDogJ0NvbnZlcnNhdGlvbmFsJyxcbiAgICAgICAgaWxsdXN0cmF0aW9uOiAnaWxsdXNfc2NhbGVzJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbE9yaWdpbjogJ1NwYW5pc2gnLFxuICAgICAgICBpbnRlcm5hdGlvbmFsRXF1aXY6ICdcdTAwQUIgUXVpZW4gbXVjaG8gYWJhcmNhLCBwb2NvIGFwcmlldGEgXHUwMEJCIFx1MjAxNCBvdmVyY29tbWl0dGluZycsXG4gICAgICAgIG1lYW5pbmdIaW50OiAnVGFrZSBvbiBhIHRhc2sgdG9vIGxhcmdlIHRvIGhhbmRsZSB3ZWxsJyxcbiAgICAgICAgdHJhcEZlZWRiYWNrOiAnXCJCaXRlIG9mZiBtb3JlIHRoYW4gb25lIGNhbiBjaGV3XCIgd2FybnMgYWdhaW5zdCBvdmVyY29tbWl0dGluZyBiZXlvbmQgY2FwYWNpdHkuJ1xuICAgICAgfVxuICAgIF0sXG4gICAgc2xpcHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyNF9zMScsXG4gICAgICAgIGNvbnRleHRUYWc6ICdDcm9zcy1DdWx0dXJhbCBNZWRpYXRpb24nLFxuICAgICAgICB0YXJnZXRSZWdpc3RlcjogJ2NvbnZlcnNhdGlvbmFsJyxcbiAgICAgICAgdGFyZ2V0UmVnaXN0ZXJMYWJlbDogJ05lZWRzIENvbnZlcnNhdGlvbmFsJyxcbiAgICAgICAgcHJvbXB0VGV4dDogJ1RvIGVuZCB0aGUgc3RhbGVtYXRlLCBib3RoIHVuaW9ucyBhZ3JlZWQgdG8gXCJwdXQgYSBsaXR0bGUgd2F0ZXIgaW4gdGhlaXIgd2luZVwiIGFuZCBjb21wcm9taXNlIG9uIHNjaGVkdWxpbmcuJyxcbiAgICAgICAgbGl0ZXJhbFRyYXBOb3RlOiAnTGl0ZXJhbCBmcm9tIEZyZW5jaCBcdTAwQUIgbWV0dHJlIGRlIGxcXCdlYXUgZGFucyBzb24gdmluIFx1MDBCQi4nLFxuICAgICAgICBjb3JyZWN0Q2FyZElkOiAnbWVldF9oYWxmd2F5JyxcbiAgICAgICAgc3VjY2Vzc0ZlZWRiYWNrOiAnRGlwbG9tYXRpYyBhbmQgY2xlYXIhIFwiTWVldCBoYWxmd2F5XCIgY2FwdHVyZXMgbXV0dWFsIGNvbXByb21pc2UgbmF0dXJhbGx5LidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjRfczInLFxuICAgICAgICBjb250ZXh0VGFnOiAnTGVhZGVyc2hpcCBDYXNlIFN0dWR5JyxcbiAgICAgICAgdGFyZ2V0UmVnaXN0ZXI6ICdmb3JtYWwnLFxuICAgICAgICB0YXJnZXRSZWdpc3RlckxhYmVsOiAnTmVlZHMgRm9ybWFsJyxcbiAgICAgICAgcHJvbXB0VGV4dDogJ0RpdmVyc2lmaWVkIHN1cHBseSBjaGFpbnMgaGVscGVkIHRoZSByZWdpb25hbCBob3NwaXRhbCBlbmR1cmUgdGhlIHNldmVyZSBlY29ub21pYyBkb3dudHVybiBpbnRhY3QuJyxcbiAgICAgICAgY29ycmVjdENhcmRJZDogJ3dlYXRoZXJfc3Rvcm0nLFxuICAgICAgICBzdWNjZXNzRmVlZGJhY2s6ICdTdHJvbmcgZm9ybWFsIG1ldGFwaG9yISBcIldlYXRoZXIgdGhlIHN0b3JtXCIgY29udmV5cyBpbnN0aXR1dGlvbmFsIHJlc2lsaWVuY2UuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyNF9zMycsXG4gICAgICAgIGNvbnRleHRUYWc6ICdQcm9qZWN0IFBvc3QtTW9ydGVtJyxcbiAgICAgICAgdGFyZ2V0UmVnaXN0ZXI6ICdjb252ZXJzYXRpb25hbCcsXG4gICAgICAgIHRhcmdldFJlZ2lzdGVyTGFiZWw6ICdOZWVkcyBDb252ZXJzYXRpb25hbCcsXG4gICAgICAgIHByb21wdFRleHQ6ICdJbiB5b3VyIGludGVydmlldyByZWZsZWN0aW9uLCB5b3UgYWRtaXQgeW91ciB0ZWFtIFwiZW1icmFjZWQgdG9vIG11Y2ggYW5kIHNxdWVlemVkIHRvbyBsaXR0bGVcIiBieSBsYXVuY2hpbmcgZm91ciBhcHBzIGF0IG9uY2UuJyxcbiAgICAgICAgbGl0ZXJhbFRyYXBOb3RlOiAnTGl0ZXJhbCBmcm9tIFNwYW5pc2ggXHUwMEFCIHF1aWVuIG11Y2hvIGFiYXJjYSwgcG9jbyBhcHJpZXRhIFx1MDBCQi4nLFxuICAgICAgICBjb3JyZWN0Q2FyZElkOiAnYml0ZV9jaGV3JyxcbiAgICAgICAgc3VjY2Vzc0ZlZWRiYWNrOiAnU2VsZi1hd2FyZSBhbmQgbmF0dXJhbCEgXCJCaXRlIG9mZiBtb3JlIHRoYW4gb25lIGNhbiBjaGV3XCIgdHJhbnNsYXRlcyB0aGF0IHByb3ZlcmIgY2xlYW5seS4nXG4gICAgICB9XG4gICAgXVxuICB9LFxuICB7XG4gICAgbnVtYmVyOiA1LFxuICAgIHRpdGxlOiBcIkNoaWVmIEVkaXRvcidzIEZpbmFsIFByb29mXCIsXG4gICAgc3VidGl0bGU6ICdNYXN0ZXItbGV2ZWwgcmhldG9yaWNhbCBwcmVjaXNpb24gdW5kZXIgYSB0aWdodCBwcmludCBkZWFkbGluZS4nLFxuICAgIHRpbWVMaW1pdFNlY29uZHM6IDYwLFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnd2F0ZXJzaGVkX21vbWVudCcsXG4gICAgICAgIGlkaW9tOiAnQSB3YXRlcnNoZWQgbW9tZW50JyxcbiAgICAgICAgcmVnaXN0ZXI6ICdmb3JtYWwnLFxuICAgICAgICByZWdpc3RlckxhYmVsOiAnRm9ybWFsIC8gQWNhZGVtaWMnLFxuICAgICAgICBpbGx1c3RyYXRpb246ICdpbGx1c19icmlkZ2UnLFxuICAgICAgICBpbnRlcm5hdGlvbmFsT3JpZ2luOiAnTWFuZGFyaW4nLFxuICAgICAgICBpbnRlcm5hdGlvbmFsRXF1aXY6ICdcdTAwQUIgXHU1MjA2XHU2QzM0XHU1Q0FEIFx1MDBCQiAoRlx1MDExM25zaHVcdTAxRDBsXHUwMUQwbmcpIFx1MjAxNCBkZWNpc2l2ZSB0dXJuaW5nIHBvaW50JyxcbiAgICAgICAgbWVhbmluZ0hpbnQ6ICdBbiBldmVudCBtYXJraW5nIGEgaGlzdG9yaWMgc2hpZnQnLFxuICAgICAgICB0cmFwRmVlZGJhY2s6ICdcIkEgd2F0ZXJzaGVkIG1vbWVudFwiIG1hcmtzIGEgZGVjaXNpdmUgaGlzdG9yaWNhbCB0dXJuaW5nIHBvaW50LidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2lsdmVyX2xpbmluZycsXG4gICAgICAgIGlkaW9tOiAnQSBzaWx2ZXIgbGluaW5nJyxcbiAgICAgICAgcmVnaXN0ZXI6ICdjb252ZXJzYXRpb25hbCcsXG4gICAgICAgIHJlZ2lzdGVyTGFiZWw6ICdDb252ZXJzYXRpb25hbCcsXG4gICAgICAgIGlsbHVzdHJhdGlvbjogJ2lsbHVzX21vdW50YWluJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbE9yaWdpbjogJ0phcGFuZXNlJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbEVxdWl2OiAnXHUwMEFCIFx1Nzk4RFx1MzA5Mlx1OEVFMlx1MzA1OFx1MzA2Nlx1Nzk4Rlx1MzA2OFx1NzBCQVx1MzA1OSBcdTAwQkIgXHUyMDE0IGhpZGRlbiBob3BlIGluc2lkZSBtaXNmb3J0dW5lJyxcbiAgICAgICAgbWVhbmluZ0hpbnQ6ICdBIGhvcGVmdWwgYWR2YW50YWdlIGluc2lkZSBhIGRpZmZpY3VsdCBzaXR1YXRpb24nLFxuICAgICAgICB0cmFwRmVlZGJhY2s6ICdcIkEgc2lsdmVyIGxpbmluZ1wiIHBvaW50cyB0byBhbiB1bmV4cGVjdGVkIGJlbmVmaXQgaW5zaWRlIGEgc2V0YmFjay4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3N0b3JtX3RlYWN1cCcsXG4gICAgICAgIGlkaW9tOiAnU3Rvcm0gaW4gYSB0ZWFjdXAnLFxuICAgICAgICByZWdpc3RlcjogJ2NvbnZlcnNhdGlvbmFsJyxcbiAgICAgICAgcmVnaXN0ZXJMYWJlbDogJ0NvbnZlcnNhdGlvbmFsJyxcbiAgICAgICAgaWxsdXN0cmF0aW9uOiAnaWxsdXNfdGVhY3VwJyxcbiAgICAgICAgaW50ZXJuYXRpb25hbE9yaWdpbjogJ0ZyZW5jaCcsXG4gICAgICAgIGludGVybmF0aW9uYWxFcXVpdjogJ1x1MDBBQiBVbmUgdGVtcFx1MDBFQXRlIGRhbnMgdW4gdmVycmUgZFxcJ2VhdSBcdTAwQkIgXHUyMDE0IG92ZXJibG93biBmdXNzJyxcbiAgICAgICAgbWVhbmluZ0hpbnQ6ICdHcmVhdCBvdXRyYWdlIG92ZXIgYSB0cml2aWFsIG1hdHRlcicsXG4gICAgICAgIHRyYXBGZWVkYmFjazogJ1wiU3Rvcm0gaW4gYSB0ZWFjdXBcIiBkaXNtaXNzZXMgYSBkcmFtYXRpYyBmdXNzIG92ZXIgc29tZXRoaW5nIG1pbm9yLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY3V0X2Nvcm5lcnMnLFxuICAgICAgICBpZGlvbTogJ0N1dCBjb3JuZXJzJyxcbiAgICAgICAgcmVnaXN0ZXI6ICdmb3JtYWwnLFxuICAgICAgICByZWdpc3RlckxhYmVsOiAnRm9ybWFsIC8gQWNhZGVtaWMnLFxuICAgICAgICBpbGx1c3RyYXRpb246ICdpbGx1c19xdWlsbCcsXG4gICAgICAgIGludGVybmF0aW9uYWxPcmlnaW46ICdHZXJtYW4nLFxuICAgICAgICBpbnRlcm5hdGlvbmFsRXF1aXY6ICdcdTAwQUIgQW0gZmFsc2NoZW4gRW5kZSBzcGFyZW4gXHUwMEJCIFx1MjAxNCBzYWNyaWZpY2UgcXVhbGl0eSB0byBzYXZlIGVmZm9ydCcsXG4gICAgICAgIG1lYW5pbmdIaW50OiAnU2tpcCBlc3NlbnRpYWwgc3RlcHMgdG8gc2F2ZSB0aW1lIG9yIGNvc3QnLFxuICAgICAgICB0cmFwRmVlZGJhY2s6ICdcIkN1dCBjb3JuZXJzXCIgbWVhbnMgc2FjcmlmaWNpbmcgcXVhbGl0eSBvciBzYWZldHkgZm9yIGEgc2hvcnRjdXQuJ1xuICAgICAgfVxuICAgIF0sXG4gICAgc2xpcHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyNV9zMScsXG4gICAgICAgIGNvbnRleHRUYWc6ICdDYXBzdG9uZSBIaXN0b3J5IEVzc2F5JyxcbiAgICAgICAgdGFyZ2V0UmVnaXN0ZXI6ICdmb3JtYWwnLFxuICAgICAgICB0YXJnZXRSZWdpc3RlckxhYmVsOiAnTmVlZHMgRm9ybWFsJyxcbiAgICAgICAgcHJvbXB0VGV4dDogJ1RoZSAxOTQ4IFVuaXZlcnNhbCBEZWNsYXJhdGlvbiBzZXJ2ZWQgYXMgXCJhIHdhdGVyLWRpdmlkaW5nIG1vdW50YWluIHJpZGdlXCIgZm9yIG1vZGVybiBpbnRlcm5hdGlvbmFsIGxhdy4nLFxuICAgICAgICBsaXRlcmFsVHJhcE5vdGU6ICdMaXRlcmFsIGZyb20gTWFuZGFyaW4gXHUwMEFCIFx1NTIwNlx1NkMzNFx1NUNBRCBcdTAwQkIgXHUyMDE0IHVzZSB0aGUgZm9ybWFsIEVuZ2xpc2ggdGVybS4nLFxuICAgICAgICBjb3JyZWN0Q2FyZElkOiAnd2F0ZXJzaGVkX21vbWVudCcsXG4gICAgICAgIHN1Y2Nlc3NGZWVkYmFjazogJ01hc3RlcmZ1bCEgXCJBIHdhdGVyc2hlZCBtb21lbnRcIiBzaGFyZXMgdGhlIGV4YWN0IGdlb2dyYXBoaWNhbCBtZXRhcGhvciBvZiBcdTAwQUIgXHU1MjA2XHU2QzM0XHU1Q0FEIFx1MDBCQi4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3I1X3MyJyxcbiAgICAgICAgY29udGV4dFRhZzogJ0VkaXRvcmlhbCBPcC1FZCcsXG4gICAgICAgIHRhcmdldFJlZ2lzdGVyOiAnY29udmVyc2F0aW9uYWwnLFxuICAgICAgICB0YXJnZXRSZWdpc3RlckxhYmVsOiAnTmVlZHMgQ29udmVyc2F0aW9uYWwnLFxuICAgICAgICBwcm9tcHRUZXh0OiAnVGhlIHdlZWstbG9uZyB1cHJvYXIgb3ZlciB0aGUgbGlicmFyeVxcJ3MgbmV3IGZvbnQgcHJvdmVkIHRvIGJlIFwiYSBodXJyaWNhbmUgaW5zaWRlIGEgd2F0ZXIgZ2xhc3MuXCInLFxuICAgICAgICBsaXRlcmFsVHJhcE5vdGU6ICdMaXRlcmFsIGZyb20gRnJlbmNoIFx1MDBBQiB1bmUgdGVtcFx1MDBFQXRlIGRhbnMgdW4gdmVycmUgZFxcJ2VhdSBcdTAwQkIuJyxcbiAgICAgICAgY29ycmVjdENhcmRJZDogJ3N0b3JtX3RlYWN1cCcsXG4gICAgICAgIHN1Y2Nlc3NGZWVkYmFjazogJ1dpdHR5IGFuZCBleGFjdCEgXCJTdG9ybSBpbiBhIHRlYWN1cFwiIGNhcHR1cmVzIHRoYXQgRnJlbmNoIGlkaW9tIHNlYW1sZXNzbHkuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyNV9zMycsXG4gICAgICAgIGNvbnRleHRUYWc6ICdFbmdpbmVlcmluZyBFdGhpY3MgUmV2aWV3JyxcbiAgICAgICAgdGFyZ2V0UmVnaXN0ZXI6ICdmb3JtYWwnLFxuICAgICAgICB0YXJnZXRSZWdpc3RlckxhYmVsOiAnTmVlZHMgRm9ybWFsJyxcbiAgICAgICAgcHJvbXB0VGV4dDogJ1RoZSBhdWRpdCBjb25jbHVkZWQgdGhhdCBzdWJjb250cmFjdG9ycyBcInNhdmVkIG1vbmV5IGF0IHRoZSB3cm9uZyBlbmRcIiBieSBza2lwcGluZyBzdHJ1Y3R1cmFsIHdlbGQgaW5zcGVjdGlvbnMuJyxcbiAgICAgICAgbGl0ZXJhbFRyYXBOb3RlOiAnTGl0ZXJhbCBmcm9tIEdlcm1hbiBcdTAwQUIgYW0gZmFsc2NoZW4gRW5kZSBzcGFyZW4gXHUwMEJCLicsXG4gICAgICAgIGNvcnJlY3RDYXJkSWQ6ICdjdXRfY29ybmVycycsXG4gICAgICAgIHN1Y2Nlc3NGZWVkYmFjazogJ1B1YmxpY2F0aW9uLXJlYWR5ISBcIkN1dCBjb3JuZXJzXCIgcHJlY2lzZWx5IG5hbWVzIGNvbXByb21pc2luZyBxdWFsaXR5IGZvciBzcGVlZC4nXG4gICAgICB9XG4gICAgXVxuICB9XG5dO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGJhc2VBbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ29uZmV0dGlQaWVjZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgdnI6IG51bWJlcjtcbiAgc3dheVBoYXNlOiBudW1iZXI7XG4gIHN3YXlGcmVxOiBudW1iZXI7XG4gIHN3YXlBbXA6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBEZXNrU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJvb3N0R2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgZHVzdE1vdGVzOiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgY29uZmV0dGk6IENvbmZldHRpUGllY2VbXSA9IFtdO1xuICBwcml2YXRlIGJvb3N0QWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uVGlja0NhbGxiYWNrPzogKGR0U2Vjb25kczogbnVtYmVyKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnRGVza1NjZW5lJyB9KTtcbiAgfVxuXG4gIHNldFRpY2tDYWxsYmFjayhjYjogKGR0U2Vjb25kczogbnVtYmVyKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5vblRpY2tDYWxsYmFjayA9IGNiO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdkZXNrX2JnJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnZGVza19iZycsICdhc3NldHMvYmFja2dyb3VuZHMvZGVza19iZy5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnd2F4X3NlYWwnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCd3YXhfc2VhbCcsICdhc3NldHMvc3ByaXRlcy93YXhfc2VhbC5wbmcnKTtcbiAgICB9XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5kdXN0TW90ZXMgPSBbXTtcbiAgICB0aGlzLmNvbmZldHRpID0gW107XG4gICAgdGhpcy5ib29zdEFjdGl2ZSA9IGZhbHNlO1xuXG4gICAgdGhpcy5lbnN1cmVQcm9jZWR1cmFsVGV4dHVyZXMoKTtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGVza19iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBTdWJ0bGUgd2FybSBhbWJlciBvdmVybGF5IHdoZW4gQ29mZmVlIEJvb3N0IGlzIGFjdGl2ZVxuICAgIHRoaXMuYm9vc3RHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgdGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQsIDB4ZTg5YjJkLCAwKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgLy8gQW1iaWVudCBzdW5saXQgZHVzdCBtb3Rlc1xuICAgIGNvbnN0IG1vdGVDb3VudCA9IDE2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbW90ZUNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIE1hdGgubWF4KDEwMCwgdGhpcy5zY2FsZS53aWR0aCkpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMCwgTWF0aC5tYXgoMTAwLCB0aGlzLnNjYWxlLmhlaWdodCkpLFxuICAgICAgICAgICdkdXN0X2RvdCdcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoMilcbiAgICAgICAgLnNldFNjYWxlKFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjM1LCAwLjk1KSk7XG4gICAgICB0aGlzLmR1c3RNb3Rlcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDQsIDE0KSxcbiAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNSwgNSksXG4gICAgICAgIGJhc2VBbHBoYTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMTQsIDAuMzQpLFxuICAgICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICAgIHRoaXMub25SZXNpemVCb3VuZCA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlUHJvY2VkdXJhbFRleHR1cmVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2R1c3RfZG90JykpIHtcbiAgICAgIGNvbnN0IGNhbnZhc1RleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdkdXN0X2RvdCcsIDE2LCAxNik7XG4gICAgICBpZiAoY2FudmFzVGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IGNhbnZhc1RleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoOCwgOCwgMSwgOCwgOCwgOCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjQ1LCAyMjAsIDAuOTUpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMjQ1LCAyMjAsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgMTYsIDE2KTtcbiAgICAgICAgY2FudmFzVGV4LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZyB8fCAhdGhpcy5ib29zdEdsb3cpIHJldHVybjtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMSwgd2lkdGgpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgxLCBoZWlnaHQpO1xuXG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KTtcbiAgICBjb25zdCB0ZXhXID0gdGhpcy5iZy53aWR0aCB8fCAyMDQ4O1xuICAgIGNvbnN0IHRleEggPSB0aGlzLmJnLmhlaWdodCB8fCAxMDI0O1xuICAgIGNvbnN0IGNvdmVyU2NhbGUgPSBNYXRoLm1heCh3IC8gdGV4VywgaCAvIHRleEgpO1xuICAgIHRoaXMuYmcuc2V0U2NhbGUoY292ZXJTY2FsZSk7XG5cbiAgICB0aGlzLmJvb3N0R2xvdy5zZXRQb3NpdGlvbigwLCAwKTtcbiAgICB0aGlzLmJvb3N0R2xvdy5zZXRTaXplKHcsIGgpO1xuICB9XG5cbiAgc2V0Q29mZmVlQm9vc3RWaXN1YWwoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5ib29zdEFjdGl2ZSA9IGFjdGl2ZTtcbiAgICBpZiAoIXRoaXMuYm9vc3RHbG93KSByZXR1cm47XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuYm9vc3RHbG93KTtcbiAgICBpZiAoYWN0aXZlKSB7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLmJvb3N0R2xvdyxcbiAgICAgICAgYWxwaGE6IHsgZnJvbTogMC4wOCwgdG86IDAuMTcgfSxcbiAgICAgICAgZHVyYXRpb246IDg1MCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0J1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuYm9vc3RHbG93LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDMwMFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgYnVyc3RDb3JyZWN0KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29sb3JzID0gWzB4M2Y2ZjU0LCAweGQ0OTQyZSwgMHhmYWY0ZTgsIDB4NmJhMzgyXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyAxOCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4yLCAwLjIpO1xuICAgICAgY29uc3Qgc3BlZWQgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oODAsIDIyMCk7XG4gICAgICBjb25zdCBwaWVjZSA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoeCwgeSwgUGhhc2VyLk1hdGguQmV0d2Vlbig2LCAxMSksIFBoYXNlci5NYXRoLkJldHdlZW4oNCwgOCksIFBoYXNlci5VdGlscy5BcnJheS5HZXRSYW5kb20oY29sb3JzKSlcbiAgICAgICAgLnNldERlcHRoKDIwKTtcbiAgICAgIHRoaXMuY29uZmV0dGkucHVzaCh7XG4gICAgICAgIHNwcml0ZTogcGllY2UsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gNjAsXG4gICAgICAgIHZyOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTYsIDYpLFxuICAgICAgICBzd2F5UGhhc2U6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMiksXG4gICAgICAgIHN3YXlGcmVxOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oNCwgOCksXG4gICAgICAgIHN3YXlBbXA6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxMiwgMzIpLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC43LCAxLjE1KVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gUG9wIGEgcXVpY2sgd2F4IHNlYWwgc3RhbXAgb24gdGhlIGRlc2tcbiAgICBpZiAodGhpcy50ZXh0dXJlcy5leGlzdHMoJ3dheF9zZWFsJykpIHtcbiAgICAgIGNvbnN0IHNlYWwgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCAnd2F4X3NlYWwnKS5zZXREZXB0aCgyMikuc2V0U2NhbGUoMC4xMikuc2V0QWxwaGEoMC45NSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzZWFsLFxuICAgICAgICBzY2FsZTogMC4zNCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGFuZ2xlOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xNCwgMTQpLFxuICAgICAgICBkdXJhdGlvbjogNjIwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc2VhbC5kZXN0cm95KClcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIGJ1cnN0TWlzdGFrZSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDUpO1xuICAgIGNvbnN0IGNvbG9ycyA9IFsweGM0NTczYSwgMHg5ZTNkMjQsIDB4ZDhjN2FiXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGNvbnN0IHNwZWVkID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDU1LCAxNjApO1xuICAgICAgY29uc3QgcGllY2UgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKHgsIHksIFBoYXNlci5NYXRoLkJldHdlZW4oNSwgOSksIFBoYXNlci5NYXRoLkJldHdlZW4oNCwgNyksIFBoYXNlci5VdGlscy5BcnJheS5HZXRSYW5kb20oY29sb3JzKSlcbiAgICAgICAgLnNldERlcHRoKDIwKTtcbiAgICAgIHRoaXMuY29uZmV0dGkucHVzaCh7XG4gICAgICAgIHNwcml0ZTogcGllY2UsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gMzAsXG4gICAgICAgIHZyOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTgsIDgpLFxuICAgICAgICBzd2F5UGhhc2U6IDAsXG4gICAgICAgIHN3YXlGcmVxOiA1LFxuICAgICAgICBzd2F5QW1wOiAxNSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuNDUsIDAuNzUpXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBidXJzdENvZmZlZUJvb3N0KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCAyMiwgMHhlODliMmQsIDApLnNldFN0cm9rZVN0eWxlKDQsIDB4ZTg5YjJkLCAwLjkpLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcmluZyxcbiAgICAgIHNjYWxlOiA5LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogNjgwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gcmluZy5kZXN0cm95KClcbiAgICB9KTtcbiAgfVxuXG4gIHRyaWdnZXJEcmFmdFJlamVjdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyODAsIDAuMDA5KTtcbiAgICBjb25zdCBjeCA9IHRoaXMuc2NhbGUud2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSB0aGlzLnNjYWxlLmhlaWdodCAqIDAuNDg7XG4gICAgLy8gVG9ybiBwYXJjaG1lbnQsIG11dGVkIGdyZXksIGNyZWFtLCBhbmQgdGVycmFjb3R0YSBzYWQgY29uZmV0dGkgc2NyYXBzXG4gICAgY29uc3Qgc2FkUGFwZXJDb2xvcnMgPSBbMHhmYWY0ZTgsIDB4ZTlkZWM4LCAweGQ0YzVhZSwgMHhiMmE2OTksIDB4OGQ4MzdhLCAweGM0NTczYV07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA3MjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBzcGVlZCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig5MCwgMzYwKTtcbiAgICAgIGNvbnN0IHcgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDgsIDE4KTtcbiAgICAgIGNvbnN0IGggPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDYsIDE0KTtcbiAgICAgIGNvbnN0IHNjcmFwID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZShcbiAgICAgICAgICBjeCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTIwLCAxMjApLFxuICAgICAgICAgIGN5ICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC02MCwgNjApLFxuICAgICAgICAgIHcsXG4gICAgICAgICAgaCxcbiAgICAgICAgICBQaGFzZXIuVXRpbHMuQXJyYXkuR2V0UmFuZG9tKHNhZFBhcGVyQ29sb3JzKVxuICAgICAgICApXG4gICAgICAgIC5zZXREZXB0aCgzMClcbiAgICAgICAgLnNldEFuZ2xlKFBoYXNlci5NYXRoLkJldHdlZW4oMCwgMzYwKSk7XG4gICAgICB0aGlzLmNvbmZldHRpLnB1c2goe1xuICAgICAgICBzcHJpdGU6IHNjcmFwLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxMDAsIDI0MCksXG4gICAgICAgIHZyOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTksIDkpLFxuICAgICAgICBzd2F5UGhhc2U6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMiksXG4gICAgICAgIHN3YXlGcmVxOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMy41LCA3LjUpLFxuICAgICAgICBzd2F5QW1wOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMzUsIDg1KSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEuOCwgMy4wKVxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgYnVyc3RSb3VuZFB1Ymxpc2hlZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHRoaXMuc2NhbGUud2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSB0aGlzLnNjYWxlLmhlaWdodCAqIDAuNDtcbiAgICBjb25zdCBjb2xvcnMgPSBbMHgzZjZmNTQsIDB4ZDQ5NDJlLCAweGZhZjRlOCwgMHhjNDU3M2FdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDA7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLU1hdGguUEkgKiAwLjksIC1NYXRoLlBJICogMC4xKTtcbiAgICAgIGNvbnN0IHNwZWVkID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDE0MCwgMzQwKTtcbiAgICAgIGNvbnN0IHBpZWNlID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZShjeCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTEwMCwgMTAwKSwgY3ksIFBoYXNlci5NYXRoLkJldHdlZW4oNywgMTMpLCBQaGFzZXIuTWF0aC5CZXR3ZWVuKDUsIDkpLCBQaGFzZXIuVXRpbHMuQXJyYXkuR2V0UmFuZG9tKGNvbG9ycykpXG4gICAgICAgIC5zZXREZXB0aCgyNSk7XG4gICAgICB0aGlzLmNvbmZldHRpLnB1c2goe1xuICAgICAgICBzcHJpdGU6IHBpZWNlLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnI6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNywgNyksXG4gICAgICAgIHN3YXlQaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgICAgc3dheUZyZXE6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig0LCA3KSxcbiAgICAgICAgc3dheUFtcDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDIwLCA1NSksXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjQsIDIuMilcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZSh0aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4xKTtcblxuICAgIGlmICh0aGlzLm9uVGlja0NhbGxiYWNrKSB7XG4gICAgICB0aGlzLm9uVGlja0NhbGxiYWNrKGR0KTtcbiAgICB9XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgbW90ZVNwZWVkTXVsdCA9IHRoaXMuYm9vc3RBY3RpdmUgPyAwLjM1IDogMS4wO1xuXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdE1vdGVzKSB7XG4gICAgICBtLnNwcml0ZS54ICs9IG0udnggKiBkdCAqIG1vdGVTcGVlZE11bHQ7XG4gICAgICBtLnNwcml0ZS55ICs9IChtLnZ5ICsgTWF0aC5zaW4odGltZSAqIDAuMDAxMiArIG0ucGhhc2UpICogNCkgKiBkdCAqIG1vdGVTcGVlZE11bHQ7XG4gICAgICBtLnNwcml0ZS5zZXRBbHBoYShtLmJhc2VBbHBoYSAqICgwLjc1ICsgMC4yNSAqIE1hdGguc2luKHRpbWUgKiAwLjAwMiArIG0ucGhhc2UpKSk7XG4gICAgICBpZiAobS5zcHJpdGUueCA+IHcgKyAyMCkgbS5zcHJpdGUueCA9IC0yMDtcbiAgICAgIGlmIChtLnNwcml0ZS55IDwgLTIwKSBtLnNwcml0ZS55ID0gaCArIDIwO1xuICAgICAgaWYgKG0uc3ByaXRlLnkgPiBoICsgMjApIG0uc3ByaXRlLnkgPSAtMjA7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY29uZmV0dGkubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNvbmZldHRpW2ldO1xuICAgICAgYy5saWZlICs9IGR0O1xuICAgICAgaWYgKGMubGlmZSA+PSBjLm1heExpZmUpIHtcbiAgICAgICAgYy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNvbmZldHRpLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjLnZ5ICs9IDM4MCAqIGR0O1xuICAgICAgYy52eCAqPSAxIC0gMS40ICogZHQ7XG4gICAgICBjb25zdCBzd2F5ID0gTWF0aC5zaW4oYy5saWZlICogYy5zd2F5RnJlcSArIGMuc3dheVBoYXNlKSAqIGMuc3dheUFtcDtcbiAgICAgIGMuc3ByaXRlLnggKz0gKGMudnggKyBzd2F5KSAqIGR0O1xuICAgICAgYy5zcHJpdGUueSArPSBjLnZ5ICogZHQ7XG4gICAgICBjLnNwcml0ZS5yb3RhdGlvbiArPSBjLnZyICogZHQ7XG4gICAgICBjb25zdCByZW1haW5SYXRpbyA9IDEgLSBjLmxpZmUgLyBjLm1heExpZmU7XG4gICAgICBjLnNwcml0ZS5zZXRBbHBoYShNYXRoLm1pbigxLCByZW1haW5SYXRpbyAqIDIuMikpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgR2FtZVN0YXRlU25hcHNob3QsIFJvdW5kRGF0YSwgU2NlbmFyaW9TbGlwRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBFZGl0b3JpYWxVSUNhbGxiYWNrcyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvbk5leHRSb3VuZDogKCkgPT4gdm9pZDtcbiAgb25SZXRyeVJvdW5kOiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnRBbGw6ICgpID0+IHZvaWQ7XG4gIG9uQXR0ZW1wdE1hdGNoOiAoc2xpcElkOiBzdHJpbmcsIGNhcmRJZDogc3RyaW5nLCBkcm9wWDogbnVtYmVyLCBkcm9wWTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkFjdGl2YXRlQ29mZmVlOiAoYnRuWDogbnVtYmVyLCBidG5ZOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RTbGlwU291bmQ6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBFZGl0b3JpYWxVSSB7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBFZGl0b3JpYWxVSUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBzZWxlY3RlZFNsaXBJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ2dpbmdTbGlwSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdTdGFydFggPSAwO1xuICBwcml2YXRlIGRyYWdTdGFydFkgPSAwO1xuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBob3ZlcmVkQ2FyZElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhY3RpdmVTbGlwc01hcCA9IG5ldyBNYXA8c3RyaW5nLCBTY2VuYXJpb1NsaXBEYXRhPigpO1xuXG4gIC8vIENhY2hlZCBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIGh1ZEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYmFyJykhO1xuICBwcml2YXRlIHdvcmtzcGFjZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3Jrc3BhY2UnKSE7XG4gIHByaXZhdGUgZmVlZGJhY2tSaWJib24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stcmliYm9uJykhO1xuICBwcml2YXRlIGZlZWRiYWNrVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay10ZXh0JykhO1xuICBwcml2YXRlIHNsaXBzTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlwcy1saXN0JykhO1xuICBwcml2YXRlIGNhcmRzR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkcy1ncmlkJykhO1xuICBwcml2YXRlIGRyYWdHaG9zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcmFnLWdob3N0JykhO1xuXG4gIHByaXZhdGUgaHVkUm91bmROdW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvdW5kLW51bScpITtcbiAgcHJpdmF0ZSBodWRSb3VuZFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb3VuZC10aXRsZScpITtcbiAgcHJpdmF0ZSBodWRUaW1lclBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWVyLXBpbGwnKSE7XG4gIHByaXZhdGUgaHVkVGltZXJWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWVyLXZhbCcpITtcbiAgcHJpdmF0ZSBodWRUaW1lckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWVyLWZpbGwnKSE7XG4gIHByaXZhdGUgaHVkU2xvd1RhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2xvdy10YWcnKSE7XG4gIHByaXZhdGUgaHVkU3RyaWtlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyaWtlcycpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgaHVkU3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdHJlYWsnKSE7XG4gIHByaXZhdGUgc2xpcHNSZW1haW5pbmdMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlwcy1yZW1haW5pbmctbGFiZWwnKSE7XG4gIHByaXZhdGUgY29udHJvbEhpbnRMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLWhpbnQtbGFiZWwnKSE7XG5cbiAgcHJpdmF0ZSBidG5Db2ZmZWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvZmZlZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNvZmZlZUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvZmZlZS1sYWJlbCcpITtcbiAgcHJpdmF0ZSBjb2ZmZWVTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29mZmVlLXN1YicpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBvdmVybGF5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS10aXRsZScpITtcbiAgcHJpdmF0ZSBvdmVybGF5Um91bmRDb21wbGV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdmVybGF5LXJvdW5kLWNvbXBsZXRlJykhO1xuICBwcml2YXRlIG92ZXJsYXlSZWplY3RlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdmVybGF5LXJlamVjdGVkJykhO1xuICBwcml2YXRlIG92ZXJsYXlWaWN0b3J5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktdmljdG9yeScpITtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEVkaXRvcmlhbFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5iaW5kU3RhdGljQ29udHJvbHMoKTtcbiAgICB0aGlzLmJpbmRHbG9iYWxQb2ludGVyRXZlbnRzKCk7XG4gICAgdGhpcy5hcHBseURldmljZUNvcHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlEZXZpY2VDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgY29uc3QgdGl0bGVIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2xzLWhpbnQnKTtcbiAgICBpZiAoaXNUb3VjaCkge1xuICAgICAgdGhpcy5jb250cm9sSGludExhYmVsLnRleHRDb250ZW50ID0gJ0RyYWcgc2xpcCB0byBjYXJkLCBvciB0YXAgYm90aCc7XG4gICAgICBpZiAodGl0bGVIaW50KSB7XG4gICAgICAgIHRpdGxlSGludC50ZXh0Q29udGVudCA9ICdEcmFnICYgZHJvcCBzbGlwcyBvbnRvIGNhcmRzLCBvciB0YXAgdG8gcGFpciBcdTAwQjcgVGFwIENvZmZlZSBCb29zdCB0byBzbG93IHRpbWUnO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZFN0YXRpY0NvbnRyb2xzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1yb3VuZCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTmV4dFJvdW5kKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXRyeS1yb3VuZCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmV0cnlSb3VuZCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydC1hbGwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlc3RhcnRBbGwoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktYWdhaW4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlc3RhcnRBbGwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29mZmVlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuYnRuQ29mZmVlLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25BY3RpdmF0ZUNvZmZlZShyZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41LCByZWN0LnRvcCArIHJlY3QuaGVpZ2h0ICogMC41KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kR2xvYmFsUG9pbnRlckV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdTbGlwSWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGR4ID0gZS5jbGllbnRYIC0gdGhpcy5kcmFnU3RhcnRYO1xuICAgICAgY29uc3QgZHkgPSBlLmNsaWVudFkgLSB0aGlzLmRyYWdTdGFydFk7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZyAmJiBNYXRoLmh5cG90KGR4LCBkeSkgPiA4KSB7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IHRydWU7XG4gICAgICAgIHRoaXMuYmVnaW5WaXN1YWxEcmFnKHRoaXMuZHJhZ2dpbmdTbGlwSWQsIGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmcpIHtcbiAgICAgICAgdGhpcy5kcmFnR2hvc3Quc3R5bGUubGVmdCA9IGAke2UuY2xpZW50WH1weGA7XG4gICAgICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLnRvcCA9IGAke2UuY2xpZW50WX1weGA7XG4gICAgICAgIHRoaXMudXBkYXRlSG92ZXJlZENhcmQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgZmluaXNoRHJhZyA9IChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZ1NsaXBJZCkgcmV0dXJuO1xuICAgICAgY29uc3Qgc2xpcElkID0gdGhpcy5kcmFnZ2luZ1NsaXBJZDtcbiAgICAgIGNvbnN0IHdhc0RyYWdnaW5nID0gdGhpcy5pc0RyYWdnaW5nO1xuICAgICAgdGhpcy5kcmFnZ2luZ1NsaXBJZCA9IG51bGw7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jbGVhckRyYWdTb3VyY2VTdHlsaW5nKCk7XG5cbiAgICAgIGlmICh3YXNEcmFnZ2luZykge1xuICAgICAgICBjb25zdCBjYXJkRWwgPSB0aGlzLmZpbmRDYXJkQXRQb2ludChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICAgIHRoaXMuY2xlYXJIb3ZlcmVkQ2FyZCgpO1xuICAgICAgICBpZiAoY2FyZEVsICYmICFjYXJkRWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdzb2x2ZWQnKSkge1xuICAgICAgICAgIGNvbnN0IGNhcmRJZCA9IGNhcmRFbC5kYXRhc2V0LmNhcmRJZCE7XG4gICAgICAgICAgY29uc3QgcmVjdCA9IGNhcmRFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkU2xpcElkID0gbnVsbDtcbiAgICAgICAgICB0aGlzLnJlZnJlc2hTbGlwU2VsZWN0aW9uVUkoKTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkF0dGVtcHRNYXRjaChzbGlwSWQsIGNhcmRJZCwgcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNSwgcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFRyZWF0IGFzIGEgdGFwL2NsaWNrIHRvIHNlbGVjdCB0aGlzIHNsaXBcbiAgICAgICAgdGhpcy5zZWxlY3RlZFNsaXBJZCA9IHRoaXMuc2VsZWN0ZWRTbGlwSWQgPT09IHNsaXBJZCA/IG51bGwgOiBzbGlwSWQ7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0U2xpcFNvdW5kKCk7XG4gICAgICAgIHRoaXMucmVmcmVzaFNsaXBTZWxlY3Rpb25VSSgpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZmluaXNoRHJhZyk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBmaW5pc2hEcmFnKTtcbiAgfVxuXG4gIHByaXZhdGUgYmVnaW5WaXN1YWxEcmFnKHNsaXBJZDogc3RyaW5nLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNsaXAgPSB0aGlzLmFjdGl2ZVNsaXBzTWFwLmdldChzbGlwSWQpO1xuICAgIGlmICghc2xpcCkgcmV0dXJuO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0U2xpcFNvdW5kKCk7XG4gICAgdGhpcy5kcmFnR2hvc3QuaW5uZXJIVE1MID0gYDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTFweDtjb2xvcjojYzQ1NzNhO21hcmdpbi1ib3R0b206M3B4O1wiPiR7c2xpcC5jb250ZXh0VGFnfTwvZGl2PjxkaXY+JHtzbGlwLnByb21wdFRleHR9PC9kaXY+YDtcbiAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS5sZWZ0ID0gYCR7eH1weGA7XG4gICAgdGhpcy5kcmFnR2hvc3Quc3R5bGUudG9wID0gYCR7eX1weGA7XG4gICAgdGhpcy5kcmFnR2hvc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCBzb3VyY2VFbCA9IHRoaXMuc2xpcHNMaXN0LnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLXNsaXAtaWQ9XCIke3NsaXBJZH1cIl1gKTtcbiAgICBzb3VyY2VFbD8uY2xhc3NMaXN0LmFkZCgnZHJhZ2dpbmctc291cmNlJyk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyRHJhZ1NvdXJjZVN0eWxpbmcoKTogdm9pZCB7XG4gICAgdGhpcy5zbGlwc0xpc3QucXVlcnlTZWxlY3RvckFsbCgnLmRyYWdnaW5nLXNvdXJjZScpLmZvckVhY2goKGVsKSA9PiBlbC5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnZ2luZy1zb3VyY2UnKSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmRDYXJkQXRQb2ludCh4OiBudW1iZXIsIHk6IG51bWJlcik6IEhUTUxFbGVtZW50IHwgbnVsbCB7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5lbGVtZW50RnJvbVBvaW50KHgsIHkpIGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICBpZiAoIWVsKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gZWwuY2xvc2VzdCgnLmlkaW9tLWNhcmQnKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhvdmVyZWRDYXJkKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2FyZEVsID0gdGhpcy5maW5kQ2FyZEF0UG9pbnQoeCwgeSk7XG4gICAgY29uc3QgbmV4dElkID0gY2FyZEVsICYmICFjYXJkRWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdzb2x2ZWQnKSA/IGNhcmRFbC5kYXRhc2V0LmNhcmRJZCA/PyBudWxsIDogbnVsbDtcbiAgICBpZiAobmV4dElkID09PSB0aGlzLmhvdmVyZWRDYXJkSWQpIHJldHVybjtcbiAgICB0aGlzLmNsZWFySG92ZXJlZENhcmQoKTtcbiAgICB0aGlzLmhvdmVyZWRDYXJkSWQgPSBuZXh0SWQ7XG4gICAgaWYgKGNhcmRFbCAmJiBuZXh0SWQpIHtcbiAgICAgIGNhcmRFbC5jbGFzc0xpc3QuYWRkKCdkcm9wLWhvdmVyJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckhvdmVyZWRDYXJkKCk6IHZvaWQge1xuICAgIHRoaXMuY2FyZHNHcmlkLnF1ZXJ5U2VsZWN0b3JBbGwoJy5kcm9wLWhvdmVyJykuZm9yRWFjaCgoZWwpID0+IGVsLmNsYXNzTGlzdC5yZW1vdmUoJ2Ryb3AtaG92ZXInKSk7XG4gICAgdGhpcy5ob3ZlcmVkQ2FyZElkID0gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFNsaXBTZWxlY3Rpb25VSSgpOiB2b2lkIHtcbiAgICB0aGlzLnNsaXBzTGlzdC5xdWVyeVNlbGVjdG9yQWxsKCcuc2NlbmFyaW8tc2xpcCcpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBjb25zdCBodG1sRWwgPSBlbCBhcyBIVE1MRWxlbWVudDtcbiAgICAgIGh0bWxFbC5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIGh0bWxFbC5kYXRhc2V0LnNsaXBJZCA9PT0gdGhpcy5zZWxlY3RlZFNsaXBJZCk7XG4gICAgfSk7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRTbGlwSWQpIHtcbiAgICAgIHRoaXMuY29udHJvbEhpbnRMYWJlbC50ZXh0Q29udGVudCA9ICdOb3cgY2xpY2sgb3IgdGFwIHRoZSBtYXRjaGluZyBpZGlvbSBjYXJkISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgICB0aGlzLmNvbnRyb2xIaW50TGFiZWwudGV4dENvbnRlbnQgPSBpc1RvdWNoXG4gICAgICAgID8gJ0RyYWcgc2xpcCB0byBjYXJkLCBvciB0YXAgYm90aCdcbiAgICAgICAgOiAnRHJhZyBhIHNsaXAgb250byBhIGNhcmQgKG9yIGNsaWNrIGJvdGgpJztcbiAgICB9XG4gIH1cblxuICB1cGRhdGVUaXRsZUJlc3RTY29yZShiZXN0U2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3Qtc2NvcmUnKTtcbiAgICBpZiAoZWwpIHtcbiAgICAgIGVsLnRleHRDb250ZW50ID0gYmVzdFNjb3JlID4gMCA/IGBCZXN0IEVkaXRvcmlhbCBTY29yZTogJHtiZXN0U2NvcmV9YCA6ICcnO1xuICAgIH1cbiAgfVxuXG4gIHNldE11dGVWaXN1YWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNdXRlZCcgOiAnU291bmQnO1xuICAgIHRoaXMuYnRuTXV0ZS5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBtdXRlZCA/ICdVbm11dGUgYXVkaW8nIDogJ011dGUgYXVkaW8nKTtcbiAgfVxuXG4gIHJlbmRlclJvdW5kKHJvdW5kOiBSb3VuZERhdGEsIG1hdGNoZWRTbGlwSWRzOiBTZXQ8c3RyaW5nPiwgc29sdmVkQ2FyZElkczogU2V0PHN0cmluZz4pOiB2b2lkIHtcbiAgICB0aGlzLndvcmtzcGFjZS5jbGFzc0xpc3QucmVtb3ZlKCdjcnVtcGxpbmcnKTtcbiAgICB0aGlzLnNlbGVjdGVkU2xpcElkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nU2xpcElkID0gbnVsbDtcbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdHaG9zdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmFjdGl2ZVNsaXBzTWFwLmNsZWFyKCk7XG5cbiAgICB0aGlzLmh1ZFJvdW5kTnVtLnRleHRDb250ZW50ID0gYFJvdW5kICR7cm91bmQubnVtYmVyfSAvIDVgO1xuICAgIHRoaXMuaHVkUm91bmRUaXRsZS50ZXh0Q29udGVudCA9IHJvdW5kLnRpdGxlO1xuXG4gICAgLy8gUmVuZGVyIHNjZW5hcmlvIHNsaXBzXG4gICAgdGhpcy5zbGlwc0xpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBzbGlwIG9mIHJvdW5kLnNsaXBzKSB7XG4gICAgICB0aGlzLmFjdGl2ZVNsaXBzTWFwLnNldChzbGlwLmlkLCBzbGlwKTtcbiAgICAgIGNvbnN0IGRpdiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2FydGljbGUnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSAnc2NlbmFyaW8tc2xpcCc7XG4gICAgICBpZiAobWF0Y2hlZFNsaXBJZHMuaGFzKHNsaXAuaWQpKSBkaXYuY2xhc3NMaXN0LmFkZCgnbWF0Y2hlZCcpO1xuICAgICAgZGl2LmRhdGFzZXQuc2xpcElkID0gc2xpcC5pZDtcbiAgICAgIGRpdi5zZXRBdHRyaWJ1dGUoJ3RhYmluZGV4JywgJzAnKTtcblxuICAgICAgY29uc3QgbGl0ZXJhbEh0bWwgPSBzbGlwLmxpdGVyYWxUcmFwTm90ZVxuICAgICAgICA/IGA8ZGl2IGNsYXNzPVwic2xpcC1saXRlcmFsLW5vdGVcIj4ke3NsaXAubGl0ZXJhbFRyYXBOb3RlfTwvZGl2PmBcbiAgICAgICAgOiAnJztcblxuICAgICAgZGl2LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaXAtbWV0YS1yb3dcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaXAtY29udGV4dC10YWdcIj4ke3NsaXAuY29udGV4dFRhZ308L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlwLXRhcmdldC1yZWcgJHtzbGlwLnRhcmdldFJlZ2lzdGVyfVwiPiR7c2xpcC50YXJnZXRSZWdpc3RlckxhYmVsfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzbGlwLXRleHRcIj4ke3NsaXAucHJvbXB0VGV4dH08L2Rpdj5cbiAgICAgICAgJHtsaXRlcmFsSHRtbH1cbiAgICAgIGA7XG5cbiAgICAgIGRpdi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgICAgaWYgKGUuYnV0dG9uICE9PSAwICYmIGUucG9pbnRlclR5cGUgPT09ICdtb3VzZScpIHJldHVybjtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ1NsaXBJZCA9IHNsaXAuaWQ7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IGUuY2xpZW50WDtcbiAgICAgICAgdGhpcy5kcmFnU3RhcnRZID0gZS5jbGllbnRZO1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnNsaXBzTGlzdC5hcHBlbmRDaGlsZChkaXYpO1xuICAgIH1cblxuICAgIC8vIFJlbmRlciBpbGx1c3RyYXRlZCBpZGlvbSBjYXJkc1xuICAgIHRoaXMuY2FyZHNHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgY2FyZCBvZiByb3VuZC5jYXJkcykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2lkaW9tLWNhcmQnO1xuICAgICAgaWYgKHNvbHZlZENhcmRJZHMuaGFzKGNhcmQuaWQpKSBidG4uY2xhc3NMaXN0LmFkZCgnc29sdmVkJyk7XG4gICAgICBidG4uZGF0YXNldC5jYXJkSWQgPSBjYXJkLmlkO1xuICAgICAgYnRuLnNldEF0dHJpYnV0ZSgncm9sZScsICdidXR0b24nKTtcbiAgICAgIGJ0bi5zZXRBdHRyaWJ1dGUoJ3RhYmluZGV4JywgJzAnKTtcblxuICAgICAgY29uc3Qgc3RhdHVzSHRtbCA9IHNvbHZlZENhcmRJZHMuaGFzKGNhcmQuaWQpXG4gICAgICAgID8gYDxzcGFuIGNsYXNzPVwiY2FyZC1zb2x2ZWQtc3RhbXBcIj5cdTI3MTMgTWF0Y2hlZDwvc3Bhbj5gXG4gICAgICAgIDogYDxzcGFuPkRyb3Agc2xpcCBoZXJlPC9zcGFuPmA7XG5cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLXRvcFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWlsbHVzLWJveFwiPlxuICAgICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy8ke2NhcmQuaWxsdXN0cmF0aW9ufS5wbmdcIiBhbHQ9XCIke2NhcmQuaWRpb219IGlsbHVzdHJhdGlvblwiIC8+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtdGl0bGUtY29sXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1pZGlvbS10aXRsZVwiPiR7Y2FyZC5pZGlvbX08L2Rpdj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicmVnaXN0ZXItYmFkZ2UgJHtjYXJkLnJlZ2lzdGVyfVwiPiR7Y2FyZC5yZWdpc3RlckxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWVxdWl2XCI+XG4gICAgICAgICAgPHN0cm9uZz4ke2NhcmQuaW50ZXJuYXRpb25hbE9yaWdpbn06PC9zdHJvbmc+ICR7Y2FyZC5pbnRlcm5hdGlvbmFsRXF1aXZ9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1zdGF0dXMtc3RyaXBcIj5cbiAgICAgICAgICA8c3Bhbj4ke2NhcmQubWVhbmluZ0hpbnR9PC9zcGFuPlxuICAgICAgICAgICR7c3RhdHVzSHRtbH1cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmIChidG4uY2xhc3NMaXN0LmNvbnRhaW5zKCdzb2x2ZWQnKSkgcmV0dXJuO1xuICAgICAgICBpZiAoIXRoaXMuc2VsZWN0ZWRTbGlwSWQpIHtcbiAgICAgICAgICB0aGlzLnNldEZlZWRiYWNrKCdTZWxlY3Qgb3IgZHJhZyBhIE1hbnVzY3JpcHQgU2xpcCBvbiB0aGUgbGVmdCBmaXJzdCwgdGhlbiBkcm9wIGl0IG9uIHRoaXMgaWRpb20gY2FyZC4nLCAnbmV1dHJhbCcpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCByZWN0ID0gYnRuLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgICBjb25zdCBzbGlwSWQgPSB0aGlzLnNlbGVjdGVkU2xpcElkO1xuICAgICAgICB0aGlzLnNlbGVjdGVkU2xpcElkID0gbnVsbDtcbiAgICAgICAgdGhpcy5yZWZyZXNoU2xpcFNlbGVjdGlvblVJKCk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQXR0ZW1wdE1hdGNoKHNsaXBJZCwgY2FyZC5pZCwgcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNSwgcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNSk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5jYXJkc0dyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVJlbWFpbmluZ1NsaXBzKHJvdW5kLnNsaXBzLmxlbmd0aCAtIG1hdGNoZWRTbGlwSWRzLnNpemUpO1xuICAgIHRoaXMuc2V0RmVlZGJhY2socm91bmQuc3VidGl0bGUsICduZXV0cmFsJyk7XG4gICAgdGhpcy5yZWZyZXNoU2xpcFNlbGVjdGlvblVJKCk7XG4gIH1cblxuICBtYXJrTWF0Y2hlZChzbGlwSWQ6IHN0cmluZywgY2FyZElkOiBzdHJpbmcsIHJlbWFpbmluZ1NsaXBzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzbGlwRWwgPSB0aGlzLnNsaXBzTGlzdC5xdWVyeVNlbGVjdG9yKGBbZGF0YS1zbGlwLWlkPVwiJHtzbGlwSWR9XCJdYCk7XG4gICAgc2xpcEVsPy5jbGFzc0xpc3QuYWRkKCdtYXRjaGVkJyk7XG5cbiAgICBjb25zdCBjYXJkRWwgPSB0aGlzLmNhcmRzR3JpZC5xdWVyeVNlbGVjdG9yKGBbZGF0YS1jYXJkLWlkPVwiJHtjYXJkSWR9XCJdYCk7XG4gICAgaWYgKGNhcmRFbCkge1xuICAgICAgY2FyZEVsLmNsYXNzTGlzdC5hZGQoJ3NvbHZlZCcpO1xuICAgICAgY29uc3Qgc3RhdHVzU3RyaXAgPSBjYXJkRWwucXVlcnlTZWxlY3RvcignLmNhcmQtc3RhdHVzLXN0cmlwJyk7XG4gICAgICBpZiAoc3RhdHVzU3RyaXApIHtcbiAgICAgICAgY29uc3QgbGFzdFNwYW4gPSBzdGF0dXNTdHJpcC5sYXN0RWxlbWVudENoaWxkO1xuICAgICAgICBpZiAobGFzdFNwYW4pIHtcbiAgICAgICAgICBsYXN0U3Bhbi5vdXRlckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJjYXJkLXNvbHZlZC1zdGFtcFwiPlx1MjcxMyBQdWJsaXNoZWQ8L3NwYW4+YDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnVwZGF0ZVJlbWFpbmluZ1NsaXBzKHJlbWFpbmluZ1NsaXBzKTtcbiAgfVxuXG4gIHNoYWtlQ2FyZEVycm9yKGNhcmRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgY2FyZEVsID0gdGhpcy5jYXJkc0dyaWQucXVlcnlTZWxlY3RvcihgW2RhdGEtY2FyZC1pZD1cIiR7Y2FyZElkfVwiXWApIGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICBpZiAoIWNhcmRFbCkgcmV0dXJuO1xuICAgIGNhcmRFbC5jbGFzc0xpc3QucmVtb3ZlKCdzaGFrZS1lcnJvcicpO1xuICAgIHZvaWQgY2FyZEVsLm9mZnNldFdpZHRoO1xuICAgIGNhcmRFbC5jbGFzc0xpc3QuYWRkKCdzaGFrZS1lcnJvcicpO1xuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IGNhcmRFbC5jbGFzc0xpc3QucmVtb3ZlKCdzaGFrZS1lcnJvcicpLCA0MDApO1xuICB9XG5cbiAgdHJpZ2dlclBhcGVyQ3J1bXBsZSgpOiB2b2lkIHtcbiAgICB0aGlzLndvcmtzcGFjZS5jbGFzc0xpc3QuYWRkKCdjcnVtcGxpbmcnKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUmVtYWluaW5nU2xpcHMocmVtYWluaW5nOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNsaXBzUmVtYWluaW5nTGFiZWwudGV4dENvbnRlbnQgPSByZW1haW5pbmcgPT09IDEgPyAnMSBzbGlwIGxlZnQnIDogYCR7cmVtYWluaW5nfSBzbGlwcyBsZWZ0YDtcbiAgfVxuXG4gIHNldEZlZWRiYWNrKG1lc3NhZ2U6IHN0cmluZywgdG9uZTogJ25ldXRyYWwnIHwgJ29rJyB8ICdlcnInIHwgJ2Jvb3N0Jyk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tSaWJib24uY2xhc3NMaXN0LnJlbW92ZSgnb2snLCAnZXJyJywgJ2Jvb3N0Jyk7XG4gICAgaWYgKHRvbmUgIT09ICduZXV0cmFsJykge1xuICAgICAgdGhpcy5mZWVkYmFja1JpYmJvbi5jbGFzc0xpc3QuYWRkKHRvbmUpO1xuICAgIH1cbiAgICB0aGlzLmZlZWRiYWNrVGV4dC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gIH1cblxuICBzeW5jSHVkKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHNlY3MgPSBNYXRoLm1heCgwLCBNYXRoLmNlaWwoc3RhdGUudGltZUxlZnQpKTtcbiAgICB0aGlzLmh1ZFRpbWVyVmFsLnRleHRDb250ZW50ID0gYCR7c2Vjc31zYDtcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIChzdGF0ZS50aW1lTGVmdCAvIE1hdGgubWF4KDEsIHN0YXRlLnRpbWVMaW1pdCkpICogMTAwKSk7XG4gICAgdGhpcy5odWRUaW1lckZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG5cbiAgICBjb25zdCBpc0Jvb3N0ZWQgPSBzdGF0ZS5jb2ZmZWVBY3RpdmVSZW1haW5pbmcgPiAwO1xuICAgIGNvbnN0IGlzVXJnZW50ID0gIWlzQm9vc3RlZCAmJiBzdGF0ZS50aW1lTGVmdCA8PSAxNSAmJiBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICB0aGlzLmh1ZFRpbWVyUGlsbC5jbGFzc0xpc3QudG9nZ2xlKCdib29zdGVkJywgaXNCb29zdGVkKTtcbiAgICB0aGlzLmh1ZFRpbWVyUGlsbC5jbGFzc0xpc3QudG9nZ2xlKCd1cmdlbnQnLCBpc1VyZ2VudCk7XG4gICAgdGhpcy5odWRTbG93VGFnLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc0Jvb3N0ZWQpO1xuXG4gICAgY29uc3QgZG90cyA9IHRoaXMuaHVkU3RyaWtlcy5xdWVyeVNlbGVjdG9yQWxsKCcuc3RyaWtlLWRvdCcpO1xuICAgIGRvdHMuZm9yRWFjaCgoZG90LCBpZHgpID0+IHtcbiAgICAgIGRvdC5jbGFzc0xpc3QudG9nZ2xlKCd1c2VkJywgaWR4IDwgc3RhdGUuc3RyaWtlcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnNjb3JlKTtcbiAgICB0aGlzLmh1ZFN0cmVhay50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5zdHJlYWspO1xuXG4gICAgLy8gQ29mZmVlIEJvb3N0IGJ1dHRvbiBzdGF0ZVxuICAgIGlmIChpc0Jvb3N0ZWQpIHtcbiAgICAgIHRoaXMuYnRuQ29mZmVlLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYnRuQ29mZmVlLmNsYXNzTGlzdC5yZW1vdmUoJ3JlYWR5Jyk7XG4gICAgICB0aGlzLmJ0bkNvZmZlZS5jbGFzc0xpc3QuYWRkKCdhY3RpdmUtYm9vc3QnKTtcbiAgICAgIHRoaXMuY29mZmVlTGFiZWwudGV4dENvbnRlbnQgPSBgQnJld2luZyAke01hdGguY2VpbChzdGF0ZS5jb2ZmZWVBY3RpdmVSZW1haW5pbmcpfXNgO1xuICAgICAgdGhpcy5jb2ZmZWVTdWIudGV4dENvbnRlbnQgPSAnVGltZXIgMC4zNVx1MDBENyBzcGVlZCc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5jb2ZmZWVDdXBzID4gMCkge1xuICAgICAgdGhpcy5idG5Db2ZmZWUuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuQ29mZmVlLmNsYXNzTGlzdC5hZGQoJ3JlYWR5Jyk7XG4gICAgICB0aGlzLmJ0bkNvZmZlZS5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUtYm9vc3QnKTtcbiAgICAgIHRoaXMuY29mZmVlTGFiZWwudGV4dENvbnRlbnQgPSBgQ29mZmVlIEJvb3N0IChcdTAwRDcke3N0YXRlLmNvZmZlZUN1cHN9KWA7XG4gICAgICB0aGlzLmNvZmZlZVN1Yi50ZXh0Q29udGVudCA9ICdDbGljayBvciBbQ10gdG8gc2xvdyB0aW1lJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5Db2ZmZWUuZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5idG5Db2ZmZWUuY2xhc3NMaXN0LnJlbW92ZSgncmVhZHknLCAnYWN0aXZlLWJvb3N0Jyk7XG4gICAgICB0aGlzLmNvZmZlZUxhYmVsLnRleHRDb250ZW50ID0gJ0NvZmZlZSBCb29zdCc7XG4gICAgICB0aGlzLmNvZmZlZVN1Yi50ZXh0Q29udGVudCA9IGBDaGFyZ2UgJHtzdGF0ZS5jb2ZmZWVDaGFyZ2V9LzJgO1xuICAgIH1cbiAgfVxuXG4gIHNob3dTY3JlZW4oXG4gICAgc2NyZWVuOiBHYW1lU3RhdGVTbmFwc2hvdFsnc2NyZWVuJ10sXG4gICAgbW9kYWxEYXRhPzoge1xuICAgICAgcm91bmROdW1iZXI/OiBudW1iZXI7XG4gICAgICByb3VuZFRpdGxlPzogc3RyaW5nO1xuICAgICAgdGltZUJvbnVzPzogbnVtYmVyO1xuICAgICAgYWNjdXJhY3k/OiBudW1iZXI7XG4gICAgICBzY29yZT86IG51bWJlcjtcbiAgICAgIGJlc3RTY29yZT86IG51bWJlcjtcbiAgICAgIHJlamVjdGlvblJlYXNvbj86IHN0cmluZztcbiAgICAgIHJhbms/OiBzdHJpbmc7XG4gICAgfVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwbGF5aW5nVmlzaWJsZSA9IHNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy53b3Jrc3BhY2UuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICB0aGlzLmZlZWRiYWNrUmliYm9uLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiA9PT0gJ3RpdGxlJyk7XG5cbiAgICB0aGlzLm92ZXJsYXlUaXRsZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMub3ZlcmxheVJvdW5kQ29tcGxldGUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAncm91bmRfY29tcGxldGUnKTtcbiAgICB0aGlzLm92ZXJsYXlSZWplY3RlZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuICAgIHRoaXMub3ZlcmxheVZpY3RvcnkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndmljdG9yeScpO1xuXG4gICAgaWYgKCFwbGF5aW5nVmlzaWJsZSkge1xuICAgICAgdGhpcy5kcmFnR2hvc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmRyYWdnaW5nU2xpcElkID0gbnVsbDtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIH1cblxuICAgIGlmIChzY3JlZW4gPT09ICdyb3VuZF9jb21wbGV0ZScgJiYgbW9kYWxEYXRhKSB7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmMtdGl0bGUnKSEudGV4dENvbnRlbnQgPSBgUm91bmQgJHttb2RhbERhdGEucm91bmROdW1iZXJ9IFB1Ymxpc2hlZCFgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JjLXN1bW1hcnknKSEudGV4dENvbnRlbnQgPSBgXCIke21vZGFsRGF0YS5yb3VuZFRpdGxlfVwiIHBhc3NlZCBlZGl0b3JpYWwgcHJvb2Ygd2l0aCBjcmlzcCByZWdpc3RlciBhbmQgbmF0dXJhbCBjcm9zcy1jdWx0dXJhbCBwaHJhc2luZy5gO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JjLXRpbWUtYm9udXMnKSEudGV4dENvbnRlbnQgPSBgKyR7bW9kYWxEYXRhLnRpbWVCb251cyA/PyAwfWA7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmMtYWNjdXJhY3knKSEudGV4dENvbnRlbnQgPSBgJHttb2RhbERhdGEuYWNjdXJhY3kgPz8gMTAwfSVgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JjLXRvdGFsLXNjb3JlJykhLnRleHRDb250ZW50ID0gU3RyaW5nKG1vZGFsRGF0YS5zY29yZSA/PyAwKTtcbiAgICB9XG5cbiAgICBpZiAoc2NyZWVuID09PSAnZ2FtZW92ZXInICYmIG1vZGFsRGF0YSkge1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlai1yZWFzb24nKSEudGV4dENvbnRlbnQgPVxuICAgICAgICBtb2RhbERhdGEucmVqZWN0aW9uUmVhc29uID8/ICdZb3VyIG1hbnVzY3JpcHQgY3J1bXBsZWQgaW50byBzYWQgY29uZmV0dGkgYmVmb3JlIGdvaW5nIHRvIHByaW50Lic7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVqLXJvdW5kJykhLnRleHRDb250ZW50ID0gYCR7bW9kYWxEYXRhLnJvdW5kTnVtYmVyID8/IDF9IC8gNWA7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVqLXNjb3JlJykhLnRleHRDb250ZW50ID0gU3RyaW5nKG1vZGFsRGF0YS5zY29yZSA/PyAwKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWotYmVzdCcpIS50ZXh0Q29udGVudCA9IFN0cmluZyhtb2RhbERhdGEuYmVzdFNjb3JlID8/IDApO1xuICAgIH1cblxuICAgIGlmIChzY3JlZW4gPT09ICd2aWN0b3J5JyAmJiBtb2RhbERhdGEpIHtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWMtc2NvcmUnKSEudGV4dENvbnRlbnQgPSBTdHJpbmcobW9kYWxEYXRhLnNjb3JlID8/IDApO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpYy1yYW5rJykhLnRleHRDb250ZW50ID0gbW9kYWxEYXRhLnJhbmsgPz8gJ0NoaWVmIEVkaXRvcic7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljLWJlc3QnKSEudGV4dENvbnRlbnQgPSBTdHJpbmcobW9kYWxEYXRhLmJlc3RTY29yZSA/PyAwKTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FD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QUFLLFNBQVM7QUFDZCxXQUFLLEdBQUcsV0FBVyxrQkFBa0I7QUFBQSxRQUNuQyxhQUFhLE1BQU07QUFBQSxRQUNuQixZQUFZLE1BQU07QUFBQSxRQUNsQjtBQUFBLFFBQ0E7QUFBQSxRQUNBLE9BQU8sS0FBSztBQUFBLE1BQ2QsQ0FBQztBQUNELFdBQUssYUFBYTtBQUFBLElBQ3BCO0FBQUEsSUFFUSxzQkFBc0IsUUFBc0I7QUFDbEQsVUFBSSxLQUFLLGlCQUFrQjtBQUMzQixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLHdCQUF3QjtBQUM3QixXQUFLLFdBQVcscUJBQXFCLEtBQUs7QUFDMUMsV0FBSyxNQUFNLFFBQVEsaUJBQWlCLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFDcEQsV0FBSyxHQUFHLG9CQUFvQjtBQUM1QixXQUFLLFdBQVcsc0JBQXNCO0FBQ3RDLFdBQUssY0FBYztBQUVuQixhQUFPLFdBQVcsTUFBTTtBQUN0QixhQUFLLFNBQVM7QUFDZCxhQUFLLG1CQUFtQjtBQUN4QixhQUFLLEdBQUcsV0FBVyxZQUFZO0FBQUEsVUFDN0IsYUFBYSxLQUFLLGFBQWE7QUFBQSxVQUMvQixPQUFPLEtBQUs7QUFBQSxVQUNaLFdBQVcsS0FBSztBQUFBLFVBQ2hCLGlCQUFpQjtBQUFBLFFBQ25CLENBQUM7QUFDRCxhQUFLLGFBQWE7QUFBQSxNQUNwQixHQUFHLEdBQUc7QUFBQSxJQUNSO0FBQUEsSUFFUSxpQkFBdUI7QUFDN0IsV0FBSyxTQUFTO0FBQ2QsV0FBSyxjQUFjO0FBQ25CLFlBQU0sT0FDSixLQUFLLFNBQVMsT0FBTyxpQkFBaUIsS0FBSyxTQUFTLE9BQU8sbUJBQW1CO0FBQ2hGLFdBQUssR0FBRyxXQUFXLFdBQVc7QUFBQSxRQUM1QixPQUFPLEtBQUs7QUFBQSxRQUNaLFdBQVcsS0FBSztBQUFBLFFBQ2hCO0FBQUEsTUFDRixDQUFDO0FBQ0QsV0FBSyxhQUFhO0FBQUEsSUFDcEI7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixVQUFJLEtBQUssUUFBUSxLQUFLLFdBQVc7QUFDL0IsYUFBSyxZQUFZLEtBQUs7QUFDdEIsYUFBSyxHQUFHLHFCQUFxQixLQUFLLFNBQVM7QUFBQSxNQUM3QztBQUNBLFdBQUssVUFBNkIseUJBQXlCO0FBQUEsUUFDekQsV0FBVyxLQUFLO0FBQUEsUUFDaEIsY0FBYyxLQUFLO0FBQUEsTUFDckIsQ0FBQztBQUFBLElBQ0g7QUFBQSxFQUNGO0FBRUEsTUFBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLE9BQUssSUFBSSxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
