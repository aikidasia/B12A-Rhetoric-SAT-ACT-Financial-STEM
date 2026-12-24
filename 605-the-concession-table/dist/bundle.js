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

  // ../tmp/pf-build-phaser-shim-fWtxZq/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-fWtxZq/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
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
  var TRACKS = {
    bgm: "assets/audio/chamber_bgm.mp3",
    gavel: "assets/audio/sfx_gavel.wav",
    card: "assets/audio/sfx_card.wav",
    shiftUp: "assets/audio/sfx_shift_up.wav",
    shiftDown: "assets/audio/sfx_shift_down.wav",
    newsFlash: "assets/audio/sfx_news_flash.wav",
    victory: "assets/audio/sfx_victory.wav"
  };
  var ChamberAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.78,
        muteStorageKey: "concession_table_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async initAndUnlock() {
      this.manager.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.manager.load(TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playCard() {
      this.manager.playSfx("card", { volume: 0.65, rate: 0.96, jitter: 0.08 });
    }
    playGavel() {
      this.manager.playSfx("gavel", { volume: 0.95, rate: 1, jitter: 0.03 });
    }
    playShiftUp() {
      this.manager.playSfx("shiftUp", { volume: 0.72 });
    }
    playShiftDown() {
      this.manager.playSfx("shiftDown", { volume: 0.75 });
    }
    playNewsFlash() {
      this.manager.playSfx("newsFlash", { volume: 0.75 });
    }
    playVictory() {
      this.manager.playSfx("victory", { volume: 0.8 });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/scenes/ChamberScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/scenarios.ts
  var STAKEHOLDERS = [
    {
      id: "vance",
      name: "Councilor Vance",
      role: "Fiscal Hawk",
      portraitFrame: 0,
      initialSentiment: 48,
      priority: "Budget discipline & verifiable payback",
      accentColor: 10172986
    },
    {
      id: "morales",
      name: "Director Morales",
      role: "Union Rep",
      portraitFrame: 1,
      initialSentiment: 46,
      priority: "Wage security & worker transition rights",
      accentColor: 3894412
    },
    {
      id: "chen",
      name: "Architect Chen",
      role: "Civic Planner",
      portraitFrame: 2,
      initialSentiment: 52,
      priority: "Long-term urban resilience & equity",
      accentColor: 3897943
    },
    {
      id: "okafor",
      name: "Envoy Okafor",
      role: "Small-Business Envoy",
      portraitFrame: 3,
      initialSentiment: 44,
      priority: "Street foot traffic & compliance relief",
      accentColor: 12880699
    }
  ];
  var POLICY_ROUNDS = [
    {
      id: "clean-transit",
      roundNumber: 1,
      policyTitle: "Clean Transit Grid",
      policySummary: "Electrifying municipal bus corridors and depot charging hubs.",
      speakerId: "vance",
      objection: '"Replacing diesel buses and upgrading depots will spike capital outlays this fiscal year\u2014our taxpayers cannot absorb an open-ended deficit."',
      sympatheticIds: ["chen", "okafor"],
      concessions: [
        {
          id: "r1-c-strong",
          kind: "concession",
          text: "Although upfront fleet and depot costs rise in year one,",
          quality: "strong",
          feedbackTag: "Directly acknowledges the short-term capital outlay concern."
        },
        {
          id: "r1-c-brittle",
          kind: "concession",
          text: "Because budget critics always exaggerate transit spending,",
          quality: "brittle",
          feedbackTag: "Dismissive all-or-nothing rhetoric that alienates fiscal voters."
        },
        {
          id: "r1-c-mismatch",
          kind: "concession",
          text: "While repainting bus shelters takes a few extra weekends,",
          quality: "mismatched",
          feedbackTag: "Concedes a trivial detail instead of the actual budget objection."
        }
      ],
      evidences: [
        {
          id: "r1-e-strong",
          kind: "evidence",
          text: "independent fleet audits show maintenance and fuel drop 40%, recouping the bond in five years.",
          quality: "strong",
          feedbackTag: "Qualified audit data that directly resolves the payback concern."
        },
        {
          id: "r1-e-weak",
          kind: "evidence",
          text: "everyone agrees clean buses are simply the right vision for a modern city.",
          quality: "weak",
          feedbackTag: "Unsupported slogan without concrete fiscal evidence."
        },
        {
          id: "r1-e-mismatch",
          kind: "evidence",
          text: "new downtown bike racks will brighten our summer festival brochure.",
          quality: "mismatched",
          feedbackTag: "Off-topic claim that ignores transit maintenance and debt."
        }
      ],
      strongFeedback: "Masterful pivot: you validated Councilor Vance\u2019s year-one capital pressure before countering with audited 40% operating savings and a clear five-year payback.",
      partialFeedback: "Half the brief resonated, but a complete diplomatic pivot needs both an accurate concession to the fiscal concern and concrete payback evidence.",
      brittleFeedback: "Brittle all-or-nothing rhetoric backfired. Dismissing Councilor Vance\u2019s budget warning hardened opposition and cost political credibility.",
      weakFeedback: "Your brief missed the core fiscal objection. Without acknowledging year-one costs and citing verifiable savings, undecided seats stayed skeptical."
    },
    {
      id: "housing-trust",
      roundNumber: 2,
      policyTitle: "Municipal Housing Trust",
      policySummary: "Converting underused civic lots into mixed-income housing near transit.",
      speakerId: "okafor",
      objection: '"Two years of construction barricades along Main Street will choke parking and cut foot traffic for family-owned storefronts."',
      sympatheticIds: ["vance", "chen"],
      twist: {
        id: "twist-budget-cut",
        kicker: "Urgent Fiscal Dispatch \u2014 Budget Cut",
        title: "State Infrastructure Grant Trimmed by 15%",
        description: "A surprise mid-quarter state revenue shortfall trims our municipal match grant. Budget hawks and planners tighten their stance before the housing vote.",
        impacts: { vance: -10, chen: -6 }
      },
      concessions: [
        {
          id: "r2-c-strong",
          kind: "concession",
          text: "Even though phased construction will temporarily tighten curbside parking,",
          quality: "strong",
          feedbackTag: "Validates storefront disruption with precise, qualified phrasing."
        },
        {
          id: "r2-c-brittle",
          kind: "concession",
          text: "Since shop owners resist every improvement to this district,",
          quality: "brittle",
          feedbackTag: "Combative generalization that provokes small-business pushback."
        },
        {
          id: "r2-c-mismatch",
          kind: "concession",
          text: "Though rooftop solar panels require seasonal inspection,",
          quality: "mismatched",
          feedbackTag: "Unrelated to Main Street foot traffic or construction access."
        }
      ],
      evidences: [
        {
          id: "r2-e-strong",
          kind: "evidence",
          text: "staggered loading bays protect access now, and 600 new residents add an estimated $4.2M in local retail spend.",
          quality: "strong",
          feedbackTag: "Pairs immediate mitigation with quantified local customer growth."
        },
        {
          id: "r2-e-weak",
          kind: "evidence",
          text: "neighborhood shops will probably bounce back once the dust settles.",
          quality: "weak",
          feedbackTag: "Vague reassurance with no mitigation plan or numbers."
        },
        {
          id: "r2-e-mismatch",
          kind: "evidence",
          text: "regional highway tolls outside the city are already under review.",
          quality: "mismatched",
          feedbackTag: "Irrelevant to downtown merchant survival during construction."
        }
      ],
      strongFeedback: "Strong consensus builder: you acknowledged temporary curbside disruption and pivoted to both staggered loading mitigation and $4.2M in new neighborhood foot traffic.",
      partialFeedback: "Envoy Okafor appreciated part of your framing, yet merchants need both explicit recognition of construction strain and concrete revenue/access proof.",
      brittleFeedback: "Accusing small businesses of resisting progress triggered immediate pushback across the table and eroded your credibility.",
      weakFeedback: "Vague reassurances failed to calm storefront owners. Pair a targeted concession on parking disruption with measurable merchant safeguards."
    },
    {
      id: "workforce-retraining",
      roundNumber: 3,
      policyTitle: "Automation & Retraining Compact",
      policySummary: "Modernizing city logistics with an employer-funded worker reskilling guarantee.",
      speakerId: "morales",
      objection: '"Automated dispatch software sounds efficient on paper, but veteran clerks fear they will be pushed into lower-wage roles or laid off."',
      sympatheticIds: ["okafor", "vance"],
      twist: {
        id: "twist-lobbyist",
        kicker: "Chamber Disruption \u2014 Rival Lobbyist Twist",
        title: "Industry Coalition Circulates Anti-Compact Memo",
        description: "A rival logistics lobby distributes a last-minute brief claiming retraining mandates stall hiring, rattling both labor and small-business representatives.",
        impacts: { morales: -10, okafor: -8 }
      },
      concessions: [
        {
          id: "r3-c-strong",
          kind: "concession",
          text: "While automated scheduling undeniably displaces routine clerical tasks,",
          quality: "strong",
          feedbackTag: "Honestly concedes task displacement without minimizing worker anxiety."
        },
        {
          id: "r3-c-brittle",
          kind: "concession",
          text: "Because no union can stand in the way of technological progress,",
          quality: "brittle",
          feedbackTag: "All-or-nothing ultimatum that alienates Director Morales."
        },
        {
          id: "r3-c-mismatch",
          kind: "concession",
          text: "Although server rooms consume additional air-conditioning in July,",
          quality: "mismatched",
          feedbackTag: "Ignores wages and job security completely."
        }
      ],
      evidences: [
        {
          id: "r3-e-strong",
          kind: "evidence",
          text: "the compact locks in paid 12-week technical certification and a binding zero-layoff wage floor for all current staff.",
          quality: "strong",
          feedbackTag: "Concrete contractual protection that directly answers layoff fears."
        },
        {
          id: "r3-e-weak",
          kind: "evidence",
          text: "modern software usually creates exciting new opportunities somewhere in the economy.",
          quality: "weak",
          feedbackTag: "Abstract optimism with no enforceable guarantee for current clerks."
        },
        {
          id: "r3-e-mismatch",
          kind: "evidence",
          text: "city hall\u2019s public website will load two seconds faster on mobile phones.",
          quality: "mismatched",
          feedbackTag: "Completely unrelated to clerical wages or job retention."
        }
      ],
      strongFeedback: "Decisive gavel moment: acknowledging clerical task displacement while anchoring on paid reskilling and a binding wage floor won over Director Morales and undecided moderates.",
      partialFeedback: "Some councilors nodded, but labor delegates require both honest acknowledgment of job disruption and enforceable wage protections.",
      brittleFeedback: "Framing automation as an unstoppable ultimatum inflamed the labor bench and cost a Credibility Seal.",
      weakFeedback: "Abstract promises about future jobs did not reassure veteran clerks. Anchor on concrete retraining and wage guarantees."
    },
    {
      id: "open-data-privacy",
      roundNumber: 4,
      policyTitle: "Open-Data Privacy Charter",
      policySummary: "Publishing anonymized civic transit and clinic metrics to guide public investment.",
      speakerId: "chen",
      objection: '"Open civic datasets can guide equitable planning, yet poorly scrubbed location logs risk re-identifying residents in smaller neighborhoods."',
      sympatheticIds: ["vance", "morales"],
      twist: {
        id: "twist-news-flash",
        kicker: "Breaking News Flash \u2014 Audit Leak",
        title: "Neighboring City Suffers Transit Data Re-Identification Scare",
        description: "A breaking headline reports a neighboring municipality leaked commuter routes from an unencrypted portal. Council sentiment dips sharply ahead of the final vote.",
        impacts: { chen: -8, vance: -8, okafor: -6 }
      },
      concessions: [
        {
          id: "r4-c-strong",
          kind: "concession",
          text: "Granted that raw, granular location logs could expose residents in low-density blocks,",
          quality: "strong",
          feedbackTag: "Precisely concedes the re-identification risk in small neighborhoods."
        },
        {
          id: "r4-c-brittle",
          kind: "concession",
          text: "Since privacy fears are merely an excuse to hide city performance,",
          quality: "brittle",
          feedbackTag: "Hostile framing that dismisses legitimate resident privacy."
        },
        {
          id: "r4-c-mismatch",
          kind: "concession",
          text: "Although printing annual reports uses recycled matte paper,",
          quality: "mismatched",
          feedbackTag: "Misses the digital privacy and re-identification concern."
        }
      ],
      evidences: [
        {
          id: "r4-e-strong",
          kind: "evidence",
          text: "mandatory differential-privacy noise and 500-household aggregation thresholds pass independent cryptographic audits before release.",
          quality: "strong",
          feedbackTag: "Specific technical safeguard + independent pre-release verification."
        },
        {
          id: "r4-e-weak",
          kind: "evidence",
          text: "our IT department promises to be very careful with every spreadsheet.",
          quality: "weak",
          feedbackTag: "Informal assurance instead of verifiable privacy standards."
        },
        {
          id: "r4-e-mismatch",
          kind: "evidence",
          text: "public libraries will stay open an extra hour on Thursday evenings.",
          quality: "mismatched",
          feedbackTag: "Unrelated policy detail that leaves the data leak risk unaddressed."
        }
      ],
      strongFeedback: "Textbook qualified claim: you conceded granular re-identification risks and refuted the threat with differential-privacy thresholds and pre-release audits.",
      partialFeedback: "Partial headway\u2014following the breaking news leak, the council needed both a precise privacy concession and auditable technical safeguards.",
      brittleFeedback: "Dismissing resident privacy fears right after a data-leak headline caused a sharp revolt at the table.",
      weakFeedback: "Informal promises cannot overcome a breaking data-leak scare. Pair a clear risk concession with audited technical thresholds."
    }
  ];

  // src/scenes/ChamberScene.ts
  var SEAT_ANCHORS = {
    // Positioned cleanly around the upper & side blotters of the mahogany table,
    // leaving the bottom ~42% free for the player's Brief-Crafting Desk.
    vance: { nx: 0.16, ny: 0.43 },
    morales: { nx: 0.37, ny: 0.24 },
    chen: { nx: 0.63, ny: 0.24 },
    okafor: { nx: 0.84, ny: 0.43 }
  };
  var ChamberScene = class extends import_phaser.default.Scene {
    engine;
    onReadyCallback;
    bg;
    tableFlash;
    vignette;
    treatyScroll;
    gavelSprite;
    shockwaveRing;
    shockwaveRing2;
    seats = /* @__PURE__ */ new Map();
    dustMotes = [];
    activeSpeakerId = null;
    elapsed = 0;
    resizeHandler;
    constructor() {
      super({ key: "ChamberScene" });
    }
    setDependencies(engine, onReady) {
      this.engine = engine;
      this.onReadyCallback = onReady;
    }
    preload() {
      this.load.image("chamber_bg", "assets/backgrounds/chamber_bg.png");
      this.load.image("gavel", "assets/sprites/gavel.png");
      this.load.image("treaty_scroll", "assets/sprites/treaty_scroll.png");
      this.load.spritesheet("councilors", "assets/sprites/councilors_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.seats.clear();
      this.dustMotes = [];
      this.elapsed = 0;
      this.bg = this.add.image(0, 0, "chamber_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.vignette = this.add.graphics().setDepth(1);
      this.treatyScroll = this.add.image(0, 0, "treaty_scroll").setOrigin(0.5, 0.5).setDepth(4);
      this.gavelSprite = this.add.image(0, 0, "gavel").setOrigin(0.5, 0.5).setDepth(6);
      this.shockwaveRing = this.add.circle(0, 0, 24, 15911019, 0).setStrokeStyle(5, 16768910, 0).setDepth(5);
      this.shockwaveRing2 = this.add.circle(0, 0, 24, 16777215, 0).setStrokeStyle(3, 16774614, 0).setDepth(5);
      this.tableFlash = this.add.rectangle(0, 0, 100, 100, 16768138, 0).setOrigin(0, 0).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(18);
      for (let i = 0; i < 16; i++) {
        const mote = this.add.circle(
          import_phaser.default.Math.Between(100, 1180),
          import_phaser.default.Math.Between(80, 520),
          import_phaser.default.Math.FloatBetween(1.4, 2.8),
          16110730,
          import_phaser.default.Math.FloatBetween(0.12, 0.32)
        ).setDepth(7);
        this.dustMotes.push({
          sprite: mote,
          vx: import_phaser.default.Math.FloatBetween(-6, 6),
          vy: import_phaser.default.Math.FloatBetween(-4, 4),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      for (const cfg of STAKEHOLDERS) {
        const state = this.engine.stakeholders[cfg.id];
        this.createSeatVisual(state);
      }
      this.layoutScene(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.engine.on("roundReady", this.handleRoundReady, this);
      this.engine.on("twistTriggered", this.handleTwistTriggered, this);
      this.engine.on("briefResolved", this.handleBriefResolved, this);
      this.engine.on("stateChanged", this.handleStateChanged, this);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.engine.off("roundReady", this.handleRoundReady, this);
        this.engine.off("twistTriggered", this.handleTwistTriggered, this);
        this.engine.off("briefResolved", this.handleBriefResolved, this);
        this.engine.off("stateChanged", this.handleStateChanged, this);
      });
      this.onReadyCallback?.();
    }
    createSeatVisual(state) {
      const container = this.add.container(0, 0).setDepth(10);
      const glowRing = this.add.circle(0, 0, 52, 15516772, 0).setStrokeStyle(3, 16768904, 0);
      const portrait = this.add.sprite(0, 0, "councilors", state.portraitFrame).setDisplaySize(90, 90);
      portrait.setInteractive({ useHandCursor: true });
      const namePlateBg = this.add.graphics();
      namePlateBg.fillStyle(1773064, 0.92);
      namePlateBg.lineStyle(1.5, 13213003, 0.95);
      namePlateBg.fillRoundedRect(-74, 44, 148, 52, 7);
      namePlateBg.strokeRoundedRect(-74, 44, 148, 52, 7);
      const nameText = this.add.text(0, 52, state.name, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f5ebd6"
      }).setOrigin(0.5, 0.5);
      const roleText = this.add.text(0, 65, state.role, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "11px",
        color: "#d9b87c"
      }).setOrigin(0.5, 0.5);
      const meterBg = this.add.graphics();
      meterBg.fillStyle(787972, 0.95);
      meterBg.lineStyle(1, 9399350, 0.8);
      meterBg.fillRoundedRect(-64, 75, 92, 9, 4);
      meterBg.strokeRoundedRect(-64, 75, 92, 9, 4);
      const meterFill = this.add.graphics();
      const pctText = this.add.text(65, 79, `${state.sentiment}%`, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f5ebd6"
      }).setOrigin(1, 0.5);
      const statusText = this.add.text(-64, 89, "UNDECIDED", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "9px",
        fontStyle: "bold",
        color: "#e3b35c"
      }).setOrigin(0, 0.5);
      const tooltipPlate = this.add.container(0, -64).setVisible(false);
      const tipBg = this.add.graphics();
      tipBg.fillStyle(2232843, 0.96);
      tipBg.lineStyle(1.5, 15189114, 1);
      tipBg.fillRoundedRect(-96, -18, 192, 34, 6);
      tipBg.strokeRoundedRect(-96, -18, 192, 34, 6);
      const tipTxt = this.add.text(0, -1, `Priority: ${state.priority}`, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "11px",
        color: "#f5ebd6",
        align: "center",
        wordWrap: { width: 180 }
      }).setOrigin(0.5, 0.5);
      tooltipPlate.add([tipBg, tipTxt]);
      portrait.on("pointerover", () => tooltipPlate.setVisible(true));
      portrait.on("pointerout", () => tooltipPlate.setVisible(false));
      portrait.on("pointerdown", () => {
        tooltipPlate.setVisible(!tooltipPlate.visible);
      });
      container.add([
        glowRing,
        portrait,
        namePlateBg,
        nameText,
        roleText,
        meterBg,
        meterFill,
        pctText,
        statusText,
        tooltipPlate
      ]);
      const seat = {
        id: state.id,
        container,
        glowRing,
        portrait,
        namePlateBg,
        nameText,
        roleText,
        meterBg,
        meterFill,
        statusText,
        pctText,
        tooltipPlate,
        displayedPct: state.sentiment,
        targetPct: state.sentiment,
        baseX: 0,
        baseY: 0
      };
      this.drawSeatMeter(seat, state.sentiment);
      this.seats.set(state.id, seat);
    }
    drawSeatMeter(seat, value) {
      const pct = import_phaser.default.Math.Clamp(value, 0, 100);
      let fillColor = 13207084;
      let label = "UNDECIDED";
      let labelColor = "#f0c46c";
      if (pct >= 70) {
        fillColor = 4105066;
        label = "CONSENSUS";
        labelColor = "#8ce8b3";
      } else if (pct < 40) {
        fillColor = 12862018;
        label = "OPPOSED";
        labelColor = "#ff9c9c";
      }
      seat.meterFill.clear();
      const w = Math.max(4, Math.round(pct / 100 * 90));
      seat.meterFill.fillStyle(fillColor, 1);
      seat.meterFill.fillRoundedRect(-63, 76, w, 7, 3);
      seat.meterFill.fillStyle(16774358, 0.9);
      seat.meterFill.fillRect(-63 + Math.round(0.7 * 90), 75, 1.5, 9);
      seat.pctText.setText(`${Math.round(pct)}%`);
      seat.statusText.setText(label).setColor(labelColor);
    }
    layoutScene(width, height) {
      const w = Math.max(320, width);
      const h = Math.max(240, height);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w * 0.5, h * 0.44).setScale(bgScale);
      this.vignette.clear();
      this.vignette.fillStyle(1050372, 0.28);
      this.vignette.fillRect(0, 0, w, h);
      this.tableFlash.setPosition(0, 0).setSize(w, h);
      const isShort = h < 500;
      const uiScale = import_phaser.default.Math.Clamp(Math.min(w / 1180, h / 660), 0.54, 1.05);
      const tableCenterX = w * 0.5;
      const tableCenterY = isShort ? h * 0.24 : h * 0.42;
      this.treatyScroll.setPosition(tableCenterX - (isShort ? 38 : 54) * uiScale, tableCenterY + 4 * uiScale).setScale((isShort ? 0.34 : 0.46) * uiScale).setAngle(-4);
      this.gavelSprite.setPosition(tableCenterX + (isShort ? 44 : 64) * uiScale, tableCenterY + 4 * uiScale).setScale((isShort ? 0.34 : 0.46) * uiScale).setAngle(-12);
      this.shockwaveRing.setPosition(this.gavelSprite.x, this.gavelSprite.y);
      this.shockwaveRing2.setPosition(this.gavelSprite.x, this.gavelSprite.y);
      const shortAnchors = {
        vance: { nx: 0.13, ny: 0.23 },
        morales: { nx: 0.34, ny: 0.22 },
        chen: { nx: 0.66, ny: 0.22 },
        okafor: { nx: 0.87, ny: 0.23 }
      };
      for (const [id, seat] of this.seats.entries()) {
        const anchor = isShort ? shortAnchors[id] : SEAT_ANCHORS[id];
        const sx = w * anchor.nx;
        const sy = h * anchor.ny;
        seat.baseX = sx;
        seat.baseY = sy;
        seat.container.setPosition(sx, sy).setScale(uiScale * (isShort ? 0.88 : 0.92));
      }
    }
    handleRoundReady() {
      this.activeSpeakerId = this.engine.currentRound.speakerId;
      this.syncAllSeats();
    }
    handleStateChanged() {
      if (this.engine.screen === "title") {
        this.activeSpeakerId = null;
      }
      this.syncAllSeats();
    }
    syncAllSeats() {
      for (const [id, seat] of this.seats.entries()) {
        const st = this.engine.stakeholders[id];
        seat.targetPct = st.sentiment;
      }
    }
    handleTwistTriggered(_twist, deltas) {
      this.cameras.main.shake(260, 45e-4);
      this.tableFlash.setFillStyle(14240568, 0.32);
      this.tweens.add({
        targets: this.tableFlash,
        alpha: { from: 0.32, to: 0 },
        duration: 520,
        ease: "Cubic.easeOut"
      });
      for (const [id, delta] of Object.entries(deltas)) {
        if (delta !== 0) {
          this.spawnDeltaPopup(id, delta);
        }
      }
      this.syncAllSeats();
    }
    handleBriefResolved(outcome) {
      if (outcome.gavelStrike) {
        this.triggerGavelStrike();
      } else if (outcome.verdict === "pushback") {
        this.cameras.main.shake(220, 4e-3);
        this.tableFlash.setFillStyle(12071474, 0.26);
        this.tweens.add({
          targets: this.tableFlash,
          alpha: { from: 0.26, to: 0 },
          duration: 420,
          ease: "Quad.easeOut"
        });
      } else {
        this.tableFlash.setFillStyle(14262854, 0.16);
        this.tweens.add({
          targets: this.tableFlash,
          alpha: { from: 0.16, to: 0 },
          duration: 340,
          ease: "Quad.easeOut"
        });
      }
      for (const [id, delta] of Object.entries(outcome.deltas)) {
        if (delta !== 0) {
          this.spawnDeltaPopup(id, delta);
        }
      }
      this.syncAllSeats();
    }
    triggerGavelStrike() {
      const baseScale = this.gavelSprite.scaleX;
      const gx = this.gavelSprite.x;
      const gy = this.gavelSprite.y;
      this.tweens.killTweensOf(this.gavelSprite);
      this.tweens.chain({
        targets: this.gavelSprite,
        tweens: [
          {
            scaleX: baseScale * 1.24,
            scaleY: baseScale * 1.24,
            angle: -34,
            y: gy - 14,
            duration: 130,
            ease: "Back.easeOut"
          },
          {
            scaleX: baseScale * 0.94,
            scaleY: baseScale * 0.94,
            angle: 8,
            y: gy + 3,
            duration: 75,
            ease: "Expo.easeIn",
            onComplete: () => {
              this.cameras.main.shake(240, 6e-3);
              this.tableFlash.setFillStyle(16769428, 0.45);
              this.tweens.add({
                targets: this.tableFlash,
                alpha: { from: 0.45, to: 0 },
                duration: 560,
                ease: "Cubic.easeOut"
              });
              this.shockwaveRing.setPosition(gx, gy).setScale(0.5).setAlpha(1).setStrokeStyle(5, 16768910, 0.95);
              this.tweens.add({
                targets: this.shockwaveRing,
                scale: 12,
                alpha: 0,
                duration: 620,
                ease: "Cubic.easeOut"
              });
              this.shockwaveRing2.setPosition(gx, gy).setScale(0.35).setAlpha(0.9).setStrokeStyle(3, 16774614, 0.85);
              this.tweens.add({
                targets: this.shockwaveRing2,
                scale: 8.5,
                alpha: 0,
                duration: 460,
                delay: 45,
                ease: "Quad.easeOut"
              });
              for (let i = 0; i < 14; i++) {
                const ang = Math.PI * 2 * i / 14 + import_phaser.default.Math.FloatBetween(-0.15, 0.15);
                const dist = import_phaser.default.Math.FloatBetween(55, 145);
                const spark = this.add.circle(gx, gy, import_phaser.default.Math.FloatBetween(2.2, 4.2), 16770206, 0.95).setDepth(16);
                this.tweens.add({
                  targets: spark,
                  x: gx + Math.cos(ang) * dist,
                  y: gy + Math.sin(ang) * dist,
                  alpha: 0,
                  scale: 0.2,
                  duration: import_phaser.default.Math.Between(360, 620),
                  ease: "Cubic.easeOut",
                  onComplete: () => spark.destroy()
                });
              }
            }
          },
          {
            scaleX: baseScale,
            scaleY: baseScale,
            angle: -12,
            y: gy,
            duration: 210,
            ease: "Bounce.easeOut"
          }
        ]
      });
    }
    spawnDeltaPopup(id, delta) {
      const seat = this.seats.get(id);
      if (!seat) return;
      const isPos = delta > 0;
      const text = this.add.text(seat.baseX, seat.baseY - 46, `${isPos ? "+" : ""}${delta}%`, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: isPos ? "#94f2bc" : "#ff9898",
        stroke: "#1a0c07",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(22);
      this.tweens.add({
        targets: text,
        y: seat.baseY - 92,
        alpha: { from: 1, to: 0 },
        duration: 1250,
        ease: "Cubic.easeOut",
        onComplete: () => text.destroy()
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      for (const m of this.dustMotes) {
        m.sprite.x += m.vx * dt;
        m.sprite.y += m.vy * dt;
        m.sprite.alpha = 0.14 + 0.14 * Math.sin(this.elapsed * 1.4 + m.phase);
        if (m.sprite.x < 0) m.sprite.x = w;
        if (m.sprite.x > w) m.sprite.x = 0;
        if (m.sprite.y < 0) m.sprite.y = h * 0.65;
        if (m.sprite.y > h * 0.65) m.sprite.y = 0;
      }
      for (const [id, seat] of this.seats.entries()) {
        const diff = seat.targetPct - seat.displayedPct;
        if (Math.abs(diff) > 0.15) {
          seat.displayedPct += diff * Math.min(1, dt * 6.5);
          this.drawSeatMeter(seat, seat.displayedPct);
        }
        const isSpeaker = this.engine.screen === "playing" && this.engine.phase === "crafting" && id === this.activeSpeakerId;
        if (isSpeaker) {
          const pulse = 0.55 + 0.35 * Math.sin(this.elapsed * 4.2);
          seat.glowRing.setFillStyle(15516772, 0.16 * pulse);
          seat.glowRing.setStrokeStyle(3.5, 16769162, 0.85 * pulse);
          seat.glowRing.setScale(1 + 0.06 * Math.sin(this.elapsed * 4.2));
        } else {
          seat.glowRing.setFillStyle(15516772, 0);
          seat.glowRing.setStrokeStyle(0, 16769162, 0);
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/state.ts
  function sentimentToTier(val) {
    if (val >= 70) return "consensus";
    if (val >= 40) return "undecided";
    return "opposed";
  }
  function clampSentiment(val) {
    return Math.max(0, Math.min(100, Math.round(val)));
  }
  function shuffleCards(items, seedOffset) {
    const arr = [...items];
    let s = (Date.now() ^ seedOffset * 2654435761) >>> 0;
    for (let i = arr.length - 1; i > 0; i--) {
      s = Math.imul(s, 1664525) + 1013904223 >>> 0;
      const j = s % (i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }
  var NegotiationEngine = class extends eventemitter3_default {
    screen = "title";
    phase = "crafting";
    roundIndex = 0;
    score = 0;
    lives = 3;
    maxLives = 3;
    gavelCount = 0;
    won = false;
    endReason = "consensus";
    stakeholders;
    currentConcessions = [];
    currentEvidences = [];
    selectedConcessionId = null;
    selectedEvidenceId = null;
    lastOutcome = null;
    activeTwist = null;
    constructor() {
      super();
      this.stakeholders = this.createInitialStakeholders();
    }
    createInitialStakeholders() {
      const map = {};
      for (const cfg of STAKEHOLDERS) {
        map[cfg.id] = {
          ...cfg,
          sentiment: cfg.initialSentiment,
          tier: sentimentToTier(cfg.initialSentiment)
        };
      }
      return map;
    }
    get currentRound() {
      return POLICY_ROUNDS[Math.min(this.roundIndex, POLICY_ROUNDS.length - 1)];
    }
    getAvgConsensus() {
      const vals = Object.values(this.stakeholders).map((s) => s.sentiment);
      return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    }
    getConsensusSeats() {
      return Object.values(this.stakeholders).filter((s) => s.sentiment >= 70).length;
    }
    snapshot() {
      const st = {};
      for (const [id, s] of Object.entries(this.stakeholders)) {
        st[id] = { sentiment: s.sentiment, tier: s.tier };
      }
      return {
        screen: this.screen,
        phase: this.phase,
        roundIndex: this.roundIndex,
        totalRounds: POLICY_ROUNDS.length,
        score: this.score,
        lives: this.lives,
        maxLives: this.maxLives,
        gavelCount: this.gavelCount,
        avgConsensus: this.getAvgConsensus(),
        consensusSeats: this.getConsensusSeats(),
        won: this.won,
        player: {
          selectedConcessionId: this.selectedConcessionId,
          selectedEvidenceId: this.selectedEvidenceId
        },
        stakeholders: st
      };
    }
    startSession() {
      this.stakeholders = this.createInitialStakeholders();
      this.screen = "playing";
      this.roundIndex = 0;
      this.score = 0;
      this.lives = this.maxLives;
      this.gavelCount = 0;
      this.won = false;
      this.lastOutcome = null;
      this.activeTwist = null;
      this.beginRound(0);
    }
    beginRound(index) {
      this.roundIndex = index;
      const round = this.currentRound;
      this.selectedConcessionId = null;
      this.selectedEvidenceId = null;
      this.currentConcessions = shuffleCards(round.concessions, index * 7 + 1);
      this.currentEvidences = shuffleCards(round.evidences, index * 7 + 3);
      if (round.twist) {
        this.phase = "twist";
        this.activeTwist = round.twist;
        for (const [id, delta] of Object.entries(round.twist.impacts)) {
          const s = this.stakeholders[id];
          s.sentiment = clampSentiment(s.sentiment + delta);
          s.tier = sentimentToTier(s.sentiment);
        }
        this.emit("twistTriggered", round.twist, round.twist.impacts);
        this.emit("stateChanged", this.snapshot());
      } else {
        this.activeTwist = null;
        this.enterCraftingPhase();
      }
    }
    acknowledgeTwist() {
      if (this.screen !== "playing" || this.phase !== "twist") return;
      this.activeTwist = null;
      this.enterCraftingPhase();
    }
    enterCraftingPhase() {
      this.phase = "crafting";
      this.emit("roundReady", this.currentRound, this.currentConcessions, this.currentEvidences);
      this.emit("selectionChanged", null, null);
      this.emit("stateChanged", this.snapshot());
    }
    selectConcession(cardId) {
      if (this.screen !== "playing" || this.phase !== "crafting") return;
      if (!this.currentConcessions.some((c) => c.id === cardId)) return;
      this.selectedConcessionId = cardId;
      this.emitSelection();
    }
    selectEvidence(cardId) {
      if (this.screen !== "playing" || this.phase !== "crafting") return;
      if (!this.currentEvidences.some((c) => c.id === cardId)) return;
      this.selectedEvidenceId = cardId;
      this.emitSelection();
    }
    emitSelection() {
      const c = this.currentConcessions.find((x) => x.id === this.selectedConcessionId) ?? null;
      const e = this.currentEvidences.find((x) => x.id === this.selectedEvidenceId) ?? null;
      this.emit("selectionChanged", c, e);
      this.emit("stateChanged", this.snapshot());
    }
    deliverBrief() {
      if (this.screen !== "playing" || this.phase !== "crafting") return null;
      const concession = this.currentConcessions.find((x) => x.id === this.selectedConcessionId);
      const evidence = this.currentEvidences.find((x) => x.id === this.selectedEvidenceId);
      if (!concession || !evidence) return null;
      const round = this.currentRound;
      const combinedSentence = `"${concession.text} ${evidence.text}"`;
      const deltas = {
        vance: 0,
        morales: 0,
        chen: 0,
        okafor: 0
      };
      let verdict;
      let verdictKicker;
      let verdictTitle;
      let analysis;
      let credibilityDelta = 0;
      let scoreDelta = 0;
      let gavelStrike = false;
      const isStrongC = concession.quality === "strong";
      const isStrongE = evidence.quality === "strong";
      const isBrittle = concession.quality === "brittle";
      if (isStrongC && isStrongE) {
        verdict = "gavel";
        verdictKicker = "Gavel Strike \u2014 Council Support Surges";
        verdictTitle = "Balanced Concession & Pivot";
        analysis = round.strongFeedback;
        gavelStrike = true;
        this.gavelCount += 1;
        scoreDelta = 300;
        deltas[round.speakerId] = 28;
        for (const id of round.sympatheticIds) {
          deltas[id] = 15;
        }
        for (const id of Object.keys(deltas)) {
          if (deltas[id] === 0) deltas[id] = 8;
        }
      } else if (isBrittle) {
        verdict = "pushback";
        verdictKicker = "Order! Brittle Rhetoric Rejected";
        verdictTitle = "All-or-Nothing Backfire";
        analysis = `${round.brittleFeedback} (${concession.feedbackTag})`;
        credibilityDelta = -1;
        scoreDelta = 0;
        deltas[round.speakerId] = -14;
        for (const id of round.sympatheticIds) {
          deltas[id] = -6;
        }
      } else if (isStrongC || isStrongE) {
        verdict = "partial";
        verdictKicker = "Partial Movement \u2014 Undecided Hold";
        verdictTitle = isStrongC ? "Fair Concession, Soft Pivot" : "Good Evidence, Missed Concession";
        const detail = isStrongC ? evidence.feedbackTag : concession.feedbackTag;
        analysis = `${round.partialFeedback} Note: ${detail}`;
        scoreDelta = 120;
        deltas[round.speakerId] = 9;
        for (const id of round.sympatheticIds) {
          deltas[id] = 5;
        }
      } else {
        verdict = "pushback";
        verdictKicker = "Brief Falls Flat";
        verdictTitle = "Unpersuasive Pairing";
        analysis = `${round.weakFeedback}`;
        credibilityDelta = -1;
        scoreDelta = 25;
        deltas[round.speakerId] = -10;
        for (const id of round.sympatheticIds) {
          deltas[id] = -4;
        }
      }
      for (const [id, delta] of Object.entries(deltas)) {
        const s = this.stakeholders[id];
        s.sentiment = clampSentiment(s.sentiment + delta);
        s.tier = sentimentToTier(s.sentiment);
      }
      this.lives = Math.max(0, this.lives + credibilityDelta);
      this.score += scoreDelta;
      const outcome = {
        roundNumber: round.roundNumber,
        policyTitle: round.policyTitle,
        combinedSentence,
        verdict,
        verdictTitle,
        verdictKicker,
        analysis,
        deltas,
        credibilityDelta,
        scoreDelta,
        gavelStrike
      };
      this.lastOutcome = outcome;
      this.phase = "debrief";
      this.emit("briefResolved", outcome);
      this.emit("stateChanged", this.snapshot());
      return outcome;
    }
    proceedAfterDebrief() {
      if (this.screen !== "playing" || this.phase !== "debrief") return;
      if (this.lives <= 0) {
        this.finishSession("credibility");
        return;
      }
      if (this.roundIndex + 1 < POLICY_ROUNDS.length) {
        this.beginRound(this.roundIndex + 1);
      } else {
        const avg = this.getAvgConsensus();
        const seats = this.getConsensusSeats();
        const passed = avg >= 70 || seats >= 3;
        this.finishSession(passed ? "consensus" : "deadlock");
      }
    }
    finishSession(reason) {
      this.screen = "gameover";
      this.endReason = reason;
      this.won = reason === "consensus";
      if (this.won) {
        this.score += this.lives * 100 + this.getAvgConsensus() * 5;
      }
      const snap = this.snapshot();
      this.emit("sessionEnded", snap, reason);
      this.emit("stateChanged", snap);
    }
  };

  // src/ui/DeskUI.ts
  var DeskUI = class {
    engine;
    audio;
    // HUD
    topHud = document.getElementById("top-hud");
    hudRound = document.getElementById("hud-round");
    hudPolicy = document.getElementById("hud-policy");
    hudConsensusFill = document.getElementById("hud-consensus-fill");
    hudConsensusVal = document.getElementById("hud-consensus-val");
    btnMute = document.getElementById("btn-mute");
    sealDots = [
      document.getElementById("seal-0"),
      document.getElementById("seal-1"),
      document.getElementById("seal-2")
    ];
    // Desk
    deskArea = document.getElementById("desk-area");
    objectionSpeaker = document.getElementById("objection-speaker");
    objectionQuote = document.getElementById("objection-quote");
    concessionList = document.getElementById("concession-list");
    evidenceList = document.getElementById("evidence-list");
    briefPreviewText = document.getElementById("brief-preview-text");
    btnDeliver = document.getElementById("btn-deliver");
    // Modals
    modalTitle = document.getElementById("modal-title");
    btnStart = document.getElementById("btn-start");
    modalTwist = document.getElementById("modal-twist");
    twistKicker = document.getElementById("twist-kicker");
    twistTitle = document.getElementById("twist-title");
    twistDesc = document.getElementById("twist-desc");
    twistImpacts = document.getElementById("twist-impacts");
    btnTwistContinue = document.getElementById("btn-twist-continue");
    modalDebrief = document.getElementById("modal-debrief");
    debriefKicker = document.getElementById("debrief-kicker");
    debriefTitle = document.getElementById("debrief-title");
    debriefQuote = document.getElementById("debrief-quote");
    debriefAnalysis = document.getElementById("debrief-analysis");
    debriefImpacts = document.getElementById("debrief-impacts");
    btnDebriefNext = document.getElementById("btn-debrief-next");
    modalSummary = document.getElementById("modal-summary");
    summaryKicker = document.getElementById("summary-kicker");
    summaryTitle = document.getElementById("summary-title");
    summaryDesc = document.getElementById("summary-desc");
    statConsensus = document.getElementById("stat-consensus");
    statGavel = document.getElementById("stat-gavel");
    statScore = document.getElementById("stat-score");
    summaryCouncil = document.getElementById("summary-council");
    btnPlayAgain = document.getElementById("btn-play-again");
    sceneReady = false;
    constructor(engine, audio) {
      this.engine = engine;
      this.audio = audio;
      this.bindDomEvents();
      this.bindEngineEvents();
      this.updateMuteLabel();
    }
    markSceneReady() {
      this.sceneReady = true;
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Take Your Seat";
    }
    bindDomEvents() {
      const startGame = () => {
        if (!this.sceneReady) return;
        void this.audio.initAndUnlock();
        this.audio.playCard();
        this.modalTitle.classList.add("hidden");
        this.modalSummary.classList.add("hidden");
        this.engine.startSession();
      };
      this.btnStart.addEventListener("click", startGame);
      this.btnPlayAgain.addEventListener("click", startGame);
      this.btnMute.addEventListener("click", () => {
        void this.audio.initAndUnlock();
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      this.btnTwistContinue.addEventListener("click", () => {
        this.audio.playCard();
        this.modalTwist.classList.add("hidden");
        this.engine.acknowledgeTwist();
      });
      this.btnDeliver.addEventListener("click", () => {
        this.engine.deliverBrief();
      });
      this.btnDebriefNext.addEventListener("click", () => {
        this.audio.playCard();
        this.modalDebrief.classList.add("hidden");
        this.engine.proceedAfterDebrief();
      });
      window.addEventListener("keydown", (e) => {
        if (this.engine.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          if (this.sceneReady) {
            e.preventDefault();
            startGame();
          }
          return;
        }
        if (this.engine.screen !== "playing") return;
        if (this.engine.phase === "twist" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.btnTwistContinue.click();
          return;
        }
        if (this.engine.phase === "debrief" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.btnDebriefNext.click();
          return;
        }
        if (this.engine.phase === "crafting") {
          if (e.key === "1" || e.key === "2" || e.key === "3") {
            const idx = Number(e.key) - 1;
            const card = this.engine.currentConcessions[idx];
            if (card) {
              this.audio.playCard();
              this.engine.selectConcession(card.id);
            }
          } else if (e.key.toLowerCase() === "q" || e.key.toLowerCase() === "w" || e.key.toLowerCase() === "e") {
            const map = { q: 0, w: 1, e: 2 };
            const card = this.engine.currentEvidences[map[e.key.toLowerCase()]];
            if (card) {
              this.audio.playCard();
              this.engine.selectEvidence(card.id);
            }
          } else if (e.key === "Enter" && !this.btnDeliver.disabled) {
            e.preventDefault();
            this.engine.deliverBrief();
          }
        }
      });
    }
    bindEngineEvents() {
      this.engine.on("stateChanged", (snap) => this.renderHud(snap));
      this.engine.on(
        "roundReady",
        (round, concessions, evidences) => this.renderCraftingRound(round, concessions, evidences)
      );
      this.engine.on(
        "selectionChanged",
        (concession, evidence) => this.renderSelection(concession, evidence)
      );
      this.engine.on("twistTriggered", (twist, deltas) => this.renderTwist(twist, deltas));
      this.engine.on("briefResolved", (outcome) => this.renderDebrief(outcome));
      this.engine.on("sessionEnded", (snap, reason) => this.renderSummary(snap, reason));
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "Muted" : "Sound On";
    }
    renderHud(snap) {
      const inGame = snap.screen === "playing";
      this.topHud.classList.toggle("hidden", !inGame);
      if (!inGame) {
        this.deskArea.classList.add("hidden");
        return;
      }
      const round = this.engine.currentRound;
      this.hudRound.textContent = `Round ${round.roundNumber} / ${snap.totalRounds}`;
      this.hudPolicy.textContent = round.policyTitle;
      this.hudConsensusFill.style.width = `${snap.avgConsensus}%`;
      this.hudConsensusVal.textContent = `${snap.avgConsensus}%`;
      this.sealDots.forEach((dot, idx) => {
        dot.classList.toggle("lost", idx >= snap.lives);
      });
    }
    renderTwist(twist, deltas) {
      this.audio.playNewsFlash();
      this.deskArea.classList.add("hidden");
      this.modalDebrief.classList.add("hidden");
      this.modalTwist.classList.remove("hidden");
      this.twistKicker.textContent = twist.kicker;
      this.twistTitle.textContent = twist.title;
      this.twistDesc.textContent = twist.description;
      this.twistImpacts.innerHTML = "";
      for (const [id, delta] of Object.entries(deltas)) {
        if (!delta) continue;
        const st = this.engine.stakeholders[id];
        const pill = document.createElement("span");
        pill.className = `impact-pill ${delta > 0 ? "pos" : "neg"}`;
        pill.textContent = `${st.name} ${delta > 0 ? "+" : ""}${delta}%`;
        this.twistImpacts.appendChild(pill);
      }
    }
    renderCraftingRound(round, concessions, evidences) {
      this.modalTwist.classList.add("hidden");
      this.modalDebrief.classList.add("hidden");
      this.deskArea.classList.remove("hidden");
      const speaker = this.engine.stakeholders[round.speakerId];
      this.objectionSpeaker.textContent = `${speaker.name} \u2022 ${speaker.role}`;
      this.objectionQuote.textContent = round.objection;
      this.concessionList.innerHTML = "";
      concessions.forEach((card, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "brief-card";
        btn.dataset.cardId = card.id;
        btn.innerHTML = `<span class="card-key">${idx + 1}</span><span>${card.text}</span>`;
        btn.addEventListener("click", () => {
          this.audio.playCard();
          this.engine.selectConcession(card.id);
        });
        this.concessionList.appendChild(btn);
      });
      const evKeys = ["Q", "W", "E"];
      this.evidenceList.innerHTML = "";
      evidences.forEach((card, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "brief-card";
        btn.dataset.cardId = card.id;
        btn.innerHTML = `<span class="card-key">${evKeys[idx]}</span><span>${card.text}</span>`;
        btn.addEventListener("click", () => {
          this.audio.playCard();
          this.engine.selectEvidence(card.id);
        });
        this.evidenceList.appendChild(btn);
      });
      this.renderSelection(null, null);
    }
    renderSelection(concession, evidence) {
      this.concessionList.querySelectorAll(".brief-card").forEach((btn) => {
        btn.classList.toggle("selected", btn.dataset.cardId === concession?.id);
      });
      this.evidenceList.querySelectorAll(".brief-card").forEach((btn) => {
        btn.classList.toggle("selected", btn.dataset.cardId === evidence?.id);
      });
      if (!concession && !evidence) {
        this.briefPreviewText.innerHTML = '<span class="preview-placeholder">Select 1 Concession Clause and 1 Counter-Evidence card to assemble your brief\u2026</span>';
      } else {
        const cHtml = concession ? `<span class="preview-concession">"${concession.text}</span>` : '<span class="preview-placeholder">"[Choose Concession Clause],</span>';
        const eHtml = evidence ? `<span class="preview-evidence">${evidence.text}"</span>` : '<span class="preview-placeholder">[Choose Counter-Evidence]"</span>';
        this.briefPreviewText.innerHTML = `${cHtml} ${eHtml}`;
      }
      this.btnDeliver.disabled = !(concession && evidence);
    }
    renderDebrief(outcome) {
      this.deskArea.classList.add("hidden");
      if (outcome.gavelStrike) {
        this.audio.playGavel();
        window.setTimeout(() => this.audio.playShiftUp(), 160);
      } else if (outcome.verdict === "pushback") {
        this.audio.playShiftDown();
      } else {
        this.audio.playShiftUp();
      }
      this.debriefKicker.textContent = outcome.verdictKicker;
      this.debriefTitle.textContent = outcome.verdictTitle;
      this.debriefQuote.textContent = outcome.combinedSentence;
      this.debriefAnalysis.textContent = outcome.analysis;
      this.debriefImpacts.innerHTML = "";
      for (const [id, delta] of Object.entries(outcome.deltas)) {
        if (!delta) continue;
        const st = this.engine.stakeholders[id];
        const pill = document.createElement("span");
        pill.className = `impact-pill ${delta > 0 ? "pos" : "neg"}`;
        pill.textContent = `${st.name} ${delta > 0 ? "+" : ""}${delta}%`;
        this.debriefImpacts.appendChild(pill);
      }
      if (outcome.credibilityDelta < 0) {
        const pill = document.createElement("span");
        pill.className = "impact-pill neg";
        pill.textContent = `Credibility ${outcome.credibilityDelta} Seal`;
        this.debriefImpacts.appendChild(pill);
      }
      const isLast = this.engine.lives <= 0 || this.engine.roundIndex + 1 >= this.engine.snapshot().totalRounds;
      this.btnDebriefNext.textContent = isLast ? "View Final Treaty" : "Next Policy Round";
      const delayMs = outcome.gavelStrike ? 620 : 280;
      window.setTimeout(() => {
        if (this.engine.screen === "playing" && this.engine.phase === "debrief") {
          this.modalDebrief.classList.remove("hidden");
        }
      }, delayMs);
    }
    renderSummary(snap, reason) {
      this.modalDebrief.classList.add("hidden");
      this.modalTwist.classList.add("hidden");
      this.deskArea.classList.add("hidden");
      this.modalSummary.classList.remove("hidden");
      if (reason === "consensus") {
        this.audio.playVictory();
        this.summaryKicker.textContent = "Treaty Ratified \u2014 Consensus Achieved";
        this.summaryTitle.textContent = "Council Accord Signed";
        this.summaryDesc.textContent = "Your balanced concessions and evidence-backed pivots bridged rival factions and carried the municipal treaty across the threshold.";
      } else if (reason === "credibility") {
        this.audio.playShiftDown();
        this.summaryKicker.textContent = "Vote of No Confidence";
        this.summaryTitle.textContent = "Credibility Exhausted";
        this.summaryDesc.textContent = "Brittle all-or-nothing rhetoric eroded trust at the table before the final vote. Acknowledge legitimate concerns first, then pivot with proof.";
      } else {
        this.audio.playShiftDown();
        this.summaryKicker.textContent = "Council Deadlocked";
        this.summaryTitle.textContent = "Short of Consensus";
        this.summaryDesc.textContent = "The session ended below the 70% consensus threshold. Sharpen your concession-and-pivot pairings to sway undecided councilors.";
      }
      this.statConsensus.textContent = `${snap.avgConsensus}%`;
      this.statGavel.textContent = `${snap.gavelCount} / ${snap.totalRounds}`;
      this.statScore.textContent = `${snap.score}`;
      this.summaryCouncil.innerHTML = "";
      for (const st of Object.values(this.engine.stakeholders)) {
        const row = document.createElement("div");
        row.className = "summary-member";
        row.innerHTML = `<span><strong>${st.name}</strong> (${st.sentiment}%)</span><span class="tier-badge tier-${st.tier}">${st.tier}</span>`;
        this.summaryCouncil.appendChild(row);
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const engine = new NegotiationEngine();
    const audio = new ChamberAudio();
    const ui = new DeskUI(engine, audio);
    const chamberScene = new ChamberScene();
    chamberScene.setDependencies(engine, () => {
      ui.markSceneReady();
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1e110b",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [chamberScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
    });
    window.game = {
      get state() {
        return engine.snapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          game.step(performance.now() + i * 16.666, 16.666);
        }
      },
      pause() {
        game.scene.pause("ChamberScene");
      },
      resume() {
        game.scene.resume("ChamberScene");
      },
      startNewSession() {
        engine.startSession();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWZXdHhacS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2hhbWJlclNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL3NjZW5hcmlvcy50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zdGF0ZS50cyIsICIuLi9zcmMvdWkvRGVza1VJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDaGFtYmVyQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENoYW1iZXJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0NoYW1iZXJTY2VuZSc7XG5pbXBvcnQgeyBOZWdvdGlhdGlvbkVuZ2luZSB9IGZyb20gJy4vc3RhdGUnO1xuaW1wb3J0IHsgRGVza1VJIH0gZnJvbSAnLi91aS9EZXNrVUknO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIG9mZmxpbmUgU3BlY3RyYWwgT0ZMIGZvbnRzIGJlZm9yZSByZW5kZXJpbmcgY2FudmFzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGxiYWNrIHRvIEdlb3JnaWEgc2VyaWZcbiAgICB9XG4gIH1cblxuICBjb25zdCBlbmdpbmUgPSBuZXcgTmVnb3RpYXRpb25FbmdpbmUoKTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgQ2hhbWJlckF1ZGlvKCk7XG4gIGNvbnN0IHVpID0gbmV3IERlc2tVSShlbmdpbmUsIGF1ZGlvKTtcbiAgY29uc3QgY2hhbWJlclNjZW5lID0gbmV3IENoYW1iZXJTY2VuZSgpO1xuXG4gIGNoYW1iZXJTY2VuZS5zZXREZXBlbmRlbmNpZXMoZW5naW5lLCAoKSA9PiB7XG4gICAgdWkubWFya1NjZW5lUmVhZHkoKTtcbiAgfSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWUxMTBiJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbY2hhbWJlclNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2ZW50KSA9PiB7XG4gICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwZi1pbnNwZWN0IGFuZCBwZi1wbGF5dGVzdFxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gZW5naW5lLnNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgZ2FtZS5zdGVwKHBlcmZvcm1hbmNlLm5vdygpICsgaSAqIDE2LjY2NiwgMTYuNjY2KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnQ2hhbWJlclNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnQ2hhbWJlclNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydE5ld1Nlc3Npb24oKSB7XG4gICAgICBlbmdpbmUuc3RhcnRTZXNzaW9uKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUyA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2NoYW1iZXJfYmdtLm1wMycsXG4gIGdhdmVsOiAnYXNzZXRzL2F1ZGlvL3NmeF9nYXZlbC53YXYnLFxuICBjYXJkOiAnYXNzZXRzL2F1ZGlvL3NmeF9jYXJkLndhdicsXG4gIHNoaWZ0VXA6ICdhc3NldHMvYXVkaW8vc2Z4X3NoaWZ0X3VwLndhdicsXG4gIHNoaWZ0RG93bjogJ2Fzc2V0cy9hdWRpby9zZnhfc2hpZnRfZG93bi53YXYnLFxuICBuZXdzRmxhc2g6ICdhc3NldHMvYXVkaW8vc2Z4X25ld3NfZmxhc2gud2F2JyxcbiAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNsYXNzIENoYW1iZXJBdWRpbyB7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzgsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NvbmNlc3Npb25fdGFibGVfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXRBbmRVbmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKFRSQUNLUyk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5Q2FyZCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnY2FyZCcsIHsgdm9sdW1lOiAwLjY1LCByYXRlOiAwLjk2LCBqaXR0ZXI6IDAuMDggfSk7XG4gIH1cblxuICBwbGF5R2F2ZWwoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2dhdmVsJywgeyB2b2x1bWU6IDAuOTUsIHJhdGU6IDEuMCwgaml0dGVyOiAwLjAzIH0pO1xuICB9XG5cbiAgcGxheVNoaWZ0VXAoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3NoaWZ0VXAnLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgfVxuXG4gIHBsYXlTaGlmdERvd24oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3NoaWZ0RG93bicsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICB9XG5cbiAgcGxheU5ld3NGbGFzaCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnbmV3c0ZsYXNoJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gIH1cblxuICBwbGF5VmljdG9yeSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgndmljdG9yeScsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNUQUtFSE9MREVSUyB9IGZyb20gJy4uL2RhdGEvc2NlbmFyaW9zJztcbmltcG9ydCB0eXBlIHsgTmVnb3RpYXRpb25FbmdpbmUgfSBmcm9tICcuLi9zdGF0ZSc7XG5pbXBvcnQgdHlwZSB7IEJyaWVmT3V0Y29tZSwgU3Rha2Vob2xkZXJJZCwgU3Rha2Vob2xkZXJTdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFNlYXRWaXN1YWwge1xuICBpZDogU3Rha2Vob2xkZXJJZDtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBnbG93UmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcG9ydHJhaXQ6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIG5hbWVQbGF0ZUJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIG5hbWVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcm9sZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBtZXRlckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIG1ldGVyRmlsbDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBzdGF0dXNUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcGN0VGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHRvb2x0aXBQbGF0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgZGlzcGxheWVkUGN0OiBudW1iZXI7XG4gIHRhcmdldFBjdDogbnVtYmVyO1xuICBiYXNlWDogbnVtYmVyO1xuICBiYXNlWTogbnVtYmVyO1xufVxuXG5jb25zdCBTRUFUX0FOQ0hPUlM6IFJlY29yZDxTdGFrZWhvbGRlcklkLCB7IG54OiBudW1iZXI7IG55OiBudW1iZXIgfT4gPSB7XG4gIC8vIFBvc2l0aW9uZWQgY2xlYW5seSBhcm91bmQgdGhlIHVwcGVyICYgc2lkZSBibG90dGVycyBvZiB0aGUgbWFob2dhbnkgdGFibGUsXG4gIC8vIGxlYXZpbmcgdGhlIGJvdHRvbSB+NDIlIGZyZWUgZm9yIHRoZSBwbGF5ZXIncyBCcmllZi1DcmFmdGluZyBEZXNrLlxuICB2YW5jZTogeyBueDogMC4xNiwgbnk6IDAuNDMgfSxcbiAgbW9yYWxlczogeyBueDogMC4zNywgbnk6IDAuMjQgfSxcbiAgY2hlbjogeyBueDogMC42Mywgbnk6IDAuMjQgfSxcbiAgb2thZm9yOiB7IG54OiAwLjg0LCBueTogMC40MyB9LFxufTtcblxuZXhwb3J0IGNsYXNzIENoYW1iZXJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgZW5naW5lITogTmVnb3RpYXRpb25FbmdpbmU7XG4gIHByaXZhdGUgb25SZWFkeUNhbGxiYWNrPzogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRhYmxlRmxhc2ghOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHZpZ25ldHRlITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRyZWF0eVNjcm9sbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnYXZlbFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzaG9ja3dhdmVSaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBzaG9ja3dhdmVSaW5nMiE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByaXZhdGUgc2VhdHM6IE1hcDxTdGFrZWhvbGRlcklkLCBTZWF0VmlzdWFsPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBkdXN0TW90ZXM6IHsgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH1bXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZVNwZWFrZXJJZDogU3Rha2Vob2xkZXJJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0NoYW1iZXJTY2VuZScgfSk7XG4gIH1cblxuICBzZXREZXBlbmRlbmNpZXMoZW5naW5lOiBOZWdvdGlhdGlvbkVuZ2luZSwgb25SZWFkeTogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMuZW5naW5lID0gZW5naW5lO1xuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrID0gb25SZWFkeTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaGFtYmVyX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jaGFtYmVyX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ2F2ZWwnLCAnYXNzZXRzL3Nwcml0ZXMvZ2F2ZWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0cmVhdHlfc2Nyb2xsJywgJ2Fzc2V0cy9zcHJpdGVzL3RyZWF0eV9zY3JvbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdjb3VuY2lsb3JzJywgJ2Fzc2V0cy9zcHJpdGVzL2NvdW5jaWxvcnNfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zZWF0cy5jbGVhcigpO1xuICAgIHRoaXMuZHVzdE1vdGVzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcblxuICAgIC8vIDEuIEJhY2tncm91bmQgbWFob2dhbnkgY291bmNpbCBjaGFtYmVyXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjaGFtYmVyX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIHJhZGlhbCB2aWduZXR0ZSBvdmVybGF5XG4gICAgdGhpcy52aWduZXR0ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyAyLiBDZW50ZXIgdGFibGUgcHJvcHM6IFRyZWF0eSBGb2xpbyAmIENlcmVtb25pYWwgR2F2ZWxcbiAgICB0aGlzLnRyZWF0eVNjcm9sbCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0cmVhdHlfc2Nyb2xsJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmdhdmVsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2dhdmVsJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg2KTtcblxuICAgIC8vIEV4cGFuZGluZyBzaG9ja3dhdmUgcmluZ3MgZm9yIEdhdmVsIFN0cmlrZVxuICAgIHRoaXMuc2hvY2t3YXZlUmluZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDAsIDAsIDI0LCAweGYyYzg2YiwgMClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSg1LCAweGZmZGY4ZSwgMClcbiAgICAgIC5zZXREZXB0aCg1KTtcbiAgICB0aGlzLnNob2Nrd2F2ZVJpbmcyID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoMCwgMCwgMjQsIDB4ZmZmZmZmLCAwKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4ZmZmNWQ2LCAwKVxuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgLy8gRHJhbWF0aWMgdGFibGUgZmxhc2ggb3ZlcmxheVxuICAgIHRoaXMudGFibGVGbGFzaCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCAweGZmZGM4YSwgMClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldERlcHRoKDE4KTtcblxuICAgIC8vIDMuIEFtYmllbnQgd2FybSBjaGFuZGVsaWVyIGR1c3QgbW90ZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIGNvbnN0IG1vdGUgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMTAwLCAxMTgwKSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDgwLCA1MjApLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjQsIDIuOCksXG4gICAgICAgICAgMHhmNWQ0OGEsXG4gICAgICAgICAgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMTIsIDAuMzIpXG4gICAgICAgIClcbiAgICAgICAgLnNldERlcHRoKDcpO1xuICAgICAgdGhpcy5kdXN0TW90ZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogbW90ZSxcbiAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNiwgNiksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTQsIDQpLFxuICAgICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDQuIENyZWF0ZSB0aGUgNCBpbnRlcmFjdGl2ZSBzdGFrZWhvbGRlciBzZWF0cyBhcm91bmQgdGhlIGNvdW5jaWwgdGFibGVcbiAgICBmb3IgKGNvbnN0IGNmZyBvZiBTVEFLRUhPTERFUlMpIHtcbiAgICAgIGNvbnN0IHN0YXRlID0gdGhpcy5lbmdpbmUuc3Rha2Vob2xkZXJzW2NmZy5pZF07XG4gICAgICB0aGlzLmNyZWF0ZVNlYXRWaXN1YWwoc3RhdGUpO1xuICAgIH1cblxuICAgIC8vIEJpbmQgcmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgLy8gQmluZCBlbmdpbmUgZXZlbnRzXG4gICAgdGhpcy5lbmdpbmUub24oJ3JvdW5kUmVhZHknLCB0aGlzLmhhbmRsZVJvdW5kUmVhZHksIHRoaXMpO1xuICAgIHRoaXMuZW5naW5lLm9uKCd0d2lzdFRyaWdnZXJlZCcsIHRoaXMuaGFuZGxlVHdpc3RUcmlnZ2VyZWQsIHRoaXMpO1xuICAgIHRoaXMuZW5naW5lLm9uKCdicmllZlJlc29sdmVkJywgdGhpcy5oYW5kbGVCcmllZlJlc29sdmVkLCB0aGlzKTtcbiAgICB0aGlzLmVuZ2luZS5vbignc3RhdGVDaGFuZ2VkJywgdGhpcy5oYW5kbGVTdGF0ZUNoYW5nZWQsIHRoaXMpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgdGhpcy5lbmdpbmUub2ZmKCdyb3VuZFJlYWR5JywgdGhpcy5oYW5kbGVSb3VuZFJlYWR5LCB0aGlzKTtcbiAgICAgIHRoaXMuZW5naW5lLm9mZigndHdpc3RUcmlnZ2VyZWQnLCB0aGlzLmhhbmRsZVR3aXN0VHJpZ2dlcmVkLCB0aGlzKTtcbiAgICAgIHRoaXMuZW5naW5lLm9mZignYnJpZWZSZXNvbHZlZCcsIHRoaXMuaGFuZGxlQnJpZWZSZXNvbHZlZCwgdGhpcyk7XG4gICAgICB0aGlzLmVuZ2luZS5vZmYoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuaGFuZGxlU3RhdGVDaGFuZ2VkLCB0aGlzKTtcbiAgICB9KTtcblxuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrPy4oKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU2VhdFZpc3VhbChzdGF0ZTogU3Rha2Vob2xkZXJTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyBHb2xkZW4gc3BlYWtpbmcgaGlnaGxpZ2h0IHJpbmcgYmVoaW5kIHBvcnRyYWl0XG4gICAgY29uc3QgZ2xvd1JpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgNTIsIDB4ZWNjNDY0LCAwKS5zZXRTdHJva2VTdHlsZSgzLCAweGZmZGY4OCwgMCk7XG5cbiAgICAvLyBQb3J0cmFpdCBtZWRhbGxpb24gc3ByaXRlXG4gICAgY29uc3QgcG9ydHJhaXQgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ2NvdW5jaWxvcnMnLCBzdGF0ZS5wb3J0cmFpdEZyYW1lKS5zZXREaXNwbGF5U2l6ZSg5MCwgOTApO1xuICAgIHBvcnRyYWl0LnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIC8vIERpZWdldGljIGRhcmsgbWFob2dhbnkgbmFtZXBsYXRlICsgc2VudGltZW50IG1ldGVyIHJpZ2h0IGJlbG93IHBvcnRyYWl0XG4gICAgY29uc3QgbmFtZVBsYXRlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIG5hbWVQbGF0ZUJnLmZpbGxTdHlsZSgweDFiMGUwOCwgMC45Mik7XG4gICAgbmFtZVBsYXRlQmcubGluZVN0eWxlKDEuNSwgMHhjOTlkNGIsIDAuOTUpO1xuICAgIG5hbWVQbGF0ZUJnLmZpbGxSb3VuZGVkUmVjdCgtNzQsIDQ0LCAxNDgsIDUyLCA3KTtcbiAgICBuYW1lUGxhdGVCZy5zdHJva2VSb3VuZGVkUmVjdCgtNzQsIDQ0LCAxNDgsIDUyLCA3KTtcblxuICAgIGNvbnN0IG5hbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDUyLCBzdGF0ZS5uYW1lLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjVlYmQ2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IHJvbGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDY1LCBzdGF0ZS5yb2xlLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNkOWI4N2MnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgbWV0ZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbWV0ZXJCZy5maWxsU3R5bGUoMHgwYzA2MDQsIDAuOTUpO1xuICAgIG1ldGVyQmcubGluZVN0eWxlKDEsIDB4OGY2YzM2LCAwLjgpO1xuICAgIG1ldGVyQmcuZmlsbFJvdW5kZWRSZWN0KC02NCwgNzUsIDkyLCA5LCA0KTtcbiAgICBtZXRlckJnLnN0cm9rZVJvdW5kZWRSZWN0KC02NCwgNzUsIDkyLCA5LCA0KTtcblxuICAgIGNvbnN0IG1ldGVyRmlsbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICBjb25zdCBwY3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDY1LCA3OSwgYCR7c3RhdGUuc2VudGltZW50fSVgLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjVlYmQ2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICBjb25zdCBzdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC02NCwgODksICdVTkRFQ0lERUQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzlweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlM2IzNWMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIC8vIEludGVyYWN0aXZlIHByaW9yaXR5IHRvb2x0aXAgd2hlbiBjbGlja2luZy9ob3ZlcmluZyBhIGNvdW5jaWxvclxuICAgIGNvbnN0IHRvb2x0aXBQbGF0ZSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAtNjQpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IHRpcEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aXBCZy5maWxsU3R5bGUoMHgyMjEyMGIsIDAuOTYpO1xuICAgIHRpcEJnLmxpbmVTdHlsZSgxLjUsIDB4ZTdjNDdhLCAxKTtcbiAgICB0aXBCZy5maWxsUm91bmRlZFJlY3QoLTk2LCAtMTgsIDE5MiwgMzQsIDYpO1xuICAgIHRpcEJnLnN0cm9rZVJvdW5kZWRSZWN0KC05NiwgLTE4LCAxOTIsIDM0LCA2KTtcbiAgICBjb25zdCB0aXBUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEsIGBQcmlvcml0eTogJHtzdGF0ZS5wcmlvcml0eX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNmNWViZDYnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiAxODAgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0b29sdGlwUGxhdGUuYWRkKFt0aXBCZywgdGlwVHh0XSk7XG5cbiAgICBwb3J0cmFpdC5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB0b29sdGlwUGxhdGUuc2V0VmlzaWJsZSh0cnVlKSk7XG4gICAgcG9ydHJhaXQub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB0b29sdGlwUGxhdGUuc2V0VmlzaWJsZShmYWxzZSkpO1xuICAgIHBvcnRyYWl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRvb2x0aXBQbGF0ZS5zZXRWaXNpYmxlKCF0b29sdGlwUGxhdGUudmlzaWJsZSk7XG4gICAgfSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtcbiAgICAgIGdsb3dSaW5nLFxuICAgICAgcG9ydHJhaXQsXG4gICAgICBuYW1lUGxhdGVCZyxcbiAgICAgIG5hbWVUZXh0LFxuICAgICAgcm9sZVRleHQsXG4gICAgICBtZXRlckJnLFxuICAgICAgbWV0ZXJGaWxsLFxuICAgICAgcGN0VGV4dCxcbiAgICAgIHN0YXR1c1RleHQsXG4gICAgICB0b29sdGlwUGxhdGUsXG4gICAgXSk7XG5cbiAgICBjb25zdCBzZWF0OiBTZWF0VmlzdWFsID0ge1xuICAgICAgaWQ6IHN0YXRlLmlkLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgZ2xvd1JpbmcsXG4gICAgICBwb3J0cmFpdCxcbiAgICAgIG5hbWVQbGF0ZUJnLFxuICAgICAgbmFtZVRleHQsXG4gICAgICByb2xlVGV4dCxcbiAgICAgIG1ldGVyQmcsXG4gICAgICBtZXRlckZpbGwsXG4gICAgICBzdGF0dXNUZXh0LFxuICAgICAgcGN0VGV4dCxcbiAgICAgIHRvb2x0aXBQbGF0ZSxcbiAgICAgIGRpc3BsYXllZFBjdDogc3RhdGUuc2VudGltZW50LFxuICAgICAgdGFyZ2V0UGN0OiBzdGF0ZS5zZW50aW1lbnQsXG4gICAgICBiYXNlWDogMCxcbiAgICAgIGJhc2VZOiAwLFxuICAgIH07XG5cbiAgICB0aGlzLmRyYXdTZWF0TWV0ZXIoc2VhdCwgc3RhdGUuc2VudGltZW50KTtcbiAgICB0aGlzLnNlYXRzLnNldChzdGF0ZS5pZCwgc2VhdCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTZWF0TWV0ZXIoc2VhdDogU2VhdFZpc3VhbCwgdmFsdWU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBjdCA9IFBoYXNlci5NYXRoLkNsYW1wKHZhbHVlLCAwLCAxMDApO1xuICAgIGxldCBmaWxsQ29sb3IgPSAweGM5ODYyYzsgLy8gVW5kZWNpZGVkIGFtYmVyXG4gICAgbGV0IGxhYmVsID0gJ1VOREVDSURFRCc7XG4gICAgbGV0IGxhYmVsQ29sb3IgPSAnI2YwYzQ2Yyc7XG5cbiAgICBpZiAocGN0ID49IDcwKSB7XG4gICAgICBmaWxsQ29sb3IgPSAweDNlYTM2YTsgLy8gQ29uc2Vuc3VzIGVtZXJhbGRcbiAgICAgIGxhYmVsID0gJ0NPTlNFTlNVUyc7XG4gICAgICBsYWJlbENvbG9yID0gJyM4Y2U4YjMnO1xuICAgIH0gZWxzZSBpZiAocGN0IDwgNDApIHtcbiAgICAgIGZpbGxDb2xvciA9IDB4YzQ0MjQyOyAvLyBPcHBvc2VkIGNyaW1zb25cbiAgICAgIGxhYmVsID0gJ09QUE9TRUQnO1xuICAgICAgbGFiZWxDb2xvciA9ICcjZmY5YzljJztcbiAgICB9XG5cbiAgICBzZWF0Lm1ldGVyRmlsbC5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCg0LCBNYXRoLnJvdW5kKChwY3QgLyAxMDApICogOTApKTtcbiAgICBzZWF0Lm1ldGVyRmlsbC5maWxsU3R5bGUoZmlsbENvbG9yLCAxKTtcbiAgICBzZWF0Lm1ldGVyRmlsbC5maWxsUm91bmRlZFJlY3QoLTYzLCA3NiwgdywgNywgMyk7XG5cbiAgICAvLyA3MCUgdGhyZXNob2xkIHRpY2sgbWFyayBvbiBtZXRlclxuICAgIHNlYXQubWV0ZXJGaWxsLmZpbGxTdHlsZSgweGZmZjRkNiwgMC45KTtcbiAgICBzZWF0Lm1ldGVyRmlsbC5maWxsUmVjdCgtNjMgKyBNYXRoLnJvdW5kKDAuNyAqIDkwKSwgNzUsIDEuNSwgOSk7XG5cbiAgICBzZWF0LnBjdFRleHQuc2V0VGV4dChgJHtNYXRoLnJvdW5kKHBjdCl9JWApO1xuICAgIHNlYXQuc3RhdHVzVGV4dC5zZXRUZXh0KGxhYmVsKS5zZXRDb2xvcihsYWJlbENvbG9yKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMzIwLCB3aWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDI0MCwgaGVpZ2h0KTtcblxuICAgIC8vIENvdmVyLXNjYWxlIHRoZSAyMDQ4eDEwMjQgY291bmNpbCBjaGFtYmVyIGJhY2tncm91bmQsIGJpYXNlZCBzbGlnaHRseSB1cHdhcmQgc28gdGhlIHRhYmxlIHNpdHMgaW4gdGhlIHVwcGVyIHBsYXlmaWVsZFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNDQpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gVmlnbmV0dGUgJiB0YWJsZSBmbGFzaFxuICAgIHRoaXMudmlnbmV0dGUuY2xlYXIoKTtcbiAgICB0aGlzLnZpZ25ldHRlLmZpbGxTdHlsZSgweDEwMDcwNCwgMC4yOCk7XG4gICAgdGhpcy52aWduZXR0ZS5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIHRoaXMudGFibGVGbGFzaC5zZXRQb3NpdGlvbigwLCAwKS5zZXRTaXplKHcsIGgpO1xuXG4gICAgLy8gQ29tcGFjdCBzY2FsZSBmYWN0b3IgZm9yIHNtYWxsZXIgLyBtb2JpbGUgbGFuZHNjYXBlIHZpZXdwb3J0c1xuICAgIGNvbnN0IGlzU2hvcnQgPSBoIDwgNTAwO1xuICAgIGNvbnN0IHVpU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih3IC8gMTE4MCwgaCAvIDY2MCksIDAuNTQsIDEuMDUpO1xuXG4gICAgLy8gQ2VudGVyIHRhYmxlIHByb3BzIChUcmVhdHkgRm9saW8gKyBDZXJlbW9uaWFsIEdhdmVsKVxuICAgIGNvbnN0IHRhYmxlQ2VudGVyWCA9IHcgKiAwLjU7XG4gICAgY29uc3QgdGFibGVDZW50ZXJZID0gaXNTaG9ydCA/IGggKiAwLjI0IDogaCAqIDAuNDI7XG5cbiAgICB0aGlzLnRyZWF0eVNjcm9sbFxuICAgICAgLnNldFBvc2l0aW9uKHRhYmxlQ2VudGVyWCAtIChpc1Nob3J0ID8gMzggOiA1NCkgKiB1aVNjYWxlLCB0YWJsZUNlbnRlclkgKyA0ICogdWlTY2FsZSlcbiAgICAgIC5zZXRTY2FsZSgoaXNTaG9ydCA/IDAuMzQgOiAwLjQ2KSAqIHVpU2NhbGUpXG4gICAgICAuc2V0QW5nbGUoLTQpO1xuXG4gICAgdGhpcy5nYXZlbFNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKHRhYmxlQ2VudGVyWCArIChpc1Nob3J0ID8gNDQgOiA2NCkgKiB1aVNjYWxlLCB0YWJsZUNlbnRlclkgKyA0ICogdWlTY2FsZSlcbiAgICAgIC5zZXRTY2FsZSgoaXNTaG9ydCA/IDAuMzQgOiAwLjQ2KSAqIHVpU2NhbGUpXG4gICAgICAuc2V0QW5nbGUoLTEyKTtcblxuICAgIHRoaXMuc2hvY2t3YXZlUmluZy5zZXRQb3NpdGlvbih0aGlzLmdhdmVsU3ByaXRlLngsIHRoaXMuZ2F2ZWxTcHJpdGUueSk7XG4gICAgdGhpcy5zaG9ja3dhdmVSaW5nMi5zZXRQb3NpdGlvbih0aGlzLmdhdmVsU3ByaXRlLngsIHRoaXMuZ2F2ZWxTcHJpdGUueSk7XG5cbiAgICAvLyBQb3NpdGlvbiB0aGUgNCBjb3VuY2lsb3Igc2VhdHMgY2xlYW5seSBhYm92ZSB0aGUgYm90dG9tIGRlc2sgYXJlYVxuICAgIGNvbnN0IHNob3J0QW5jaG9yczogUmVjb3JkPFN0YWtlaG9sZGVySWQsIHsgbng6IG51bWJlcjsgbnk6IG51bWJlciB9PiA9IHtcbiAgICAgIHZhbmNlOiB7IG54OiAwLjEzLCBueTogMC4yMyB9LFxuICAgICAgbW9yYWxlczogeyBueDogMC4zNCwgbnk6IDAuMjIgfSxcbiAgICAgIGNoZW46IHsgbng6IDAuNjYsIG55OiAwLjIyIH0sXG4gICAgICBva2Fmb3I6IHsgbng6IDAuODcsIG55OiAwLjIzIH0sXG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgW2lkLCBzZWF0XSBvZiB0aGlzLnNlYXRzLmVudHJpZXMoKSkge1xuICAgICAgY29uc3QgYW5jaG9yID0gaXNTaG9ydCA/IHNob3J0QW5jaG9yc1tpZF0gOiBTRUFUX0FOQ0hPUlNbaWRdO1xuICAgICAgY29uc3Qgc3ggPSB3ICogYW5jaG9yLm54O1xuICAgICAgY29uc3Qgc3kgPSBoICogYW5jaG9yLm55O1xuICAgICAgc2VhdC5iYXNlWCA9IHN4O1xuICAgICAgc2VhdC5iYXNlWSA9IHN5O1xuICAgICAgc2VhdC5jb250YWluZXIuc2V0UG9zaXRpb24oc3gsIHN5KS5zZXRTY2FsZSh1aVNjYWxlICogKGlzU2hvcnQgPyAwLjg4IDogMC45MikpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUm91bmRSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZVNwZWFrZXJJZCA9IHRoaXMuZW5naW5lLmN1cnJlbnRSb3VuZC5zcGVha2VySWQ7XG4gICAgdGhpcy5zeW5jQWxsU2VhdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU3RhdGVDaGFuZ2VkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmVuZ2luZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuYWN0aXZlU3BlYWtlcklkID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5zeW5jQWxsU2VhdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0FsbFNlYXRzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgW2lkLCBzZWF0XSBvZiB0aGlzLnNlYXRzLmVudHJpZXMoKSkge1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLmVuZ2luZS5zdGFrZWhvbGRlcnNbaWRdO1xuICAgICAgc2VhdC50YXJnZXRQY3QgPSBzdC5zZW50aW1lbnQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVUd2lzdFRyaWdnZXJlZChcbiAgICBfdHdpc3Q6IHVua25vd24sXG4gICAgZGVsdGFzOiBQYXJ0aWFsPFJlY29yZDxTdGFrZWhvbGRlcklkLCBudW1iZXI+PlxuICApOiB2b2lkIHtcbiAgICAvLyBEcmFtYXRpYyBjcmltc29uL2FtYmVyIGNoYW1iZXIgYWxlcnQgcHVsc2UgKyBzaGFrZVxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDI2MCwgMC4wMDQ1KTtcbiAgICB0aGlzLnRhYmxlRmxhc2guc2V0RmlsbFN0eWxlKDB4ZDk0YjM4LCAwLjMyKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy50YWJsZUZsYXNoLFxuICAgICAgYWxwaGE6IHsgZnJvbTogMC4zMiwgdG86IDAgfSxcbiAgICAgIGR1cmF0aW9uOiA1MjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IFtpZCwgZGVsdGFdIG9mIE9iamVjdC5lbnRyaWVzKGRlbHRhcykgYXMgW1N0YWtlaG9sZGVySWQsIG51bWJlcl1bXSkge1xuICAgICAgaWYgKGRlbHRhICE9PSAwKSB7XG4gICAgICAgIHRoaXMuc3Bhd25EZWx0YVBvcHVwKGlkLCBkZWx0YSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuc3luY0FsbFNlYXRzKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUJyaWVmUmVzb2x2ZWQob3V0Y29tZTogQnJpZWZPdXRjb21lKTogdm9pZCB7XG4gICAgaWYgKG91dGNvbWUuZ2F2ZWxTdHJpa2UpIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhdmVsU3RyaWtlKCk7XG4gICAgfSBlbHNlIGlmIChvdXRjb21lLnZlcmRpY3QgPT09ICdwdXNoYmFjaycpIHtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMDQpO1xuICAgICAgdGhpcy50YWJsZUZsYXNoLnNldEZpbGxTdHlsZSgweGI4MzIzMiwgMC4yNik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLnRhYmxlRmxhc2gsXG4gICAgICAgIGFscGhhOiB7IGZyb206IDAuMjYsIHRvOiAwIH0sXG4gICAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGFibGVGbGFzaC5zZXRGaWxsU3R5bGUoMHhkOWEyNDYsIDAuMTYpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy50YWJsZUZsYXNoLFxuICAgICAgICBhbHBoYTogeyBmcm9tOiAwLjE2LCB0bzogMCB9LFxuICAgICAgICBkdXJhdGlvbjogMzQwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgW2lkLCBkZWx0YV0gb2YgT2JqZWN0LmVudHJpZXMob3V0Y29tZS5kZWx0YXMpIGFzIFtTdGFrZWhvbGRlcklkLCBudW1iZXJdW10pIHtcbiAgICAgIGlmIChkZWx0YSAhPT0gMCkge1xuICAgICAgICB0aGlzLnNwYXduRGVsdGFQb3B1cChpZCwgZGVsdGEpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnN5bmNBbGxTZWF0cygpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJHYXZlbFN0cmlrZSgpOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlU2NhbGUgPSB0aGlzLmdhdmVsU3ByaXRlLnNjYWxlWDtcbiAgICBjb25zdCBneCA9IHRoaXMuZ2F2ZWxTcHJpdGUueDtcbiAgICBjb25zdCBneSA9IHRoaXMuZ2F2ZWxTcHJpdGUueTtcblxuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLmdhdmVsU3ByaXRlKTtcblxuICAgIC8vIDEuIExpZnQgZ2F2ZWwgYmFjaywgdGhlbiBzbGFtIHNoYXJwbHkgb250byBzb3VuZGluZyBibG9ja1xuICAgIHRoaXMudHdlZW5zLmNoYWluKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuZ2F2ZWxTcHJpdGUsXG4gICAgICB0d2VlbnM6IFtcbiAgICAgICAge1xuICAgICAgICAgIHNjYWxlWDogYmFzZVNjYWxlICogMS4yNCxcbiAgICAgICAgICBzY2FsZVk6IGJhc2VTY2FsZSAqIDEuMjQsXG4gICAgICAgICAgYW5nbGU6IC0zNCxcbiAgICAgICAgICB5OiBneSAtIDE0LFxuICAgICAgICAgIGR1cmF0aW9uOiAxMzAsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBzY2FsZVg6IGJhc2VTY2FsZSAqIDAuOTQsXG4gICAgICAgICAgc2NhbGVZOiBiYXNlU2NhbGUgKiAwLjk0LFxuICAgICAgICAgIGFuZ2xlOiA4LFxuICAgICAgICAgIHk6IGd5ICsgMyxcbiAgICAgICAgICBkdXJhdGlvbjogNzUsXG4gICAgICAgICAgZWFzZTogJ0V4cG8uZWFzZUluJyxcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgICAvLyBEcmFtYXRpYyB0YWJsZSBmbGFzaCArIGNhbWVyYSBpbXBhY3QgdGh1bXAgKyBleHBhbmRpbmcgZ29sZGVuIHNob2Nrd2F2ZXNcbiAgICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDI0MCwgMC4wMDYpO1xuICAgICAgICAgICAgdGhpcy50YWJsZUZsYXNoLnNldEZpbGxTdHlsZSgweGZmZTE5NCwgMC40NSk7XG4gICAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgICB0YXJnZXRzOiB0aGlzLnRhYmxlRmxhc2gsXG4gICAgICAgICAgICAgIGFscGhhOiB7IGZyb206IDAuNDUsIHRvOiAwIH0sXG4gICAgICAgICAgICAgIGR1cmF0aW9uOiA1NjAsXG4gICAgICAgICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgICB0aGlzLnNob2Nrd2F2ZVJpbmdcbiAgICAgICAgICAgICAgLnNldFBvc2l0aW9uKGd4LCBneSlcbiAgICAgICAgICAgICAgLnNldFNjYWxlKDAuNSlcbiAgICAgICAgICAgICAgLnNldEFscGhhKDEpXG4gICAgICAgICAgICAgIC5zZXRTdHJva2VTdHlsZSg1LCAweGZmZGY4ZSwgMC45NSk7XG4gICAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgICB0YXJnZXRzOiB0aGlzLnNob2Nrd2F2ZVJpbmcsXG4gICAgICAgICAgICAgIHNjYWxlOiAxMixcbiAgICAgICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgICAgIGR1cmF0aW9uOiA2MjAsXG4gICAgICAgICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgICB0aGlzLnNob2Nrd2F2ZVJpbmcyXG4gICAgICAgICAgICAgIC5zZXRQb3NpdGlvbihneCwgZ3kpXG4gICAgICAgICAgICAgIC5zZXRTY2FsZSgwLjM1KVxuICAgICAgICAgICAgICAuc2V0QWxwaGEoMC45KVxuICAgICAgICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZmY1ZDYsIDAuODUpO1xuICAgICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgICAgdGFyZ2V0czogdGhpcy5zaG9ja3dhdmVSaW5nMixcbiAgICAgICAgICAgICAgc2NhbGU6IDguNSxcbiAgICAgICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgICAgIGR1cmF0aW9uOiA0NjAsXG4gICAgICAgICAgICAgIGRlbGF5OiA0NSxcbiAgICAgICAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgICAgICB9KTtcblxuICAgICAgICAgICAgLy8gR29sZCBpbmsvc3BhcmtsZSBidXJzdCByYWRpYXRpbmcgZnJvbSB0aGUgZ2F2ZWwgYmxvY2tcbiAgICAgICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTQ7IGkrKykge1xuICAgICAgICAgICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDE0ICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0wLjE1LCAwLjE1KTtcbiAgICAgICAgICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig1NSwgMTQ1KTtcbiAgICAgICAgICAgICAgY29uc3Qgc3BhcmsgPSB0aGlzLmFkZFxuICAgICAgICAgICAgICAgIC5jaXJjbGUoZ3gsIGd5LCBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMi4yLCA0LjIpLCAweGZmZTQ5ZSwgMC45NSlcbiAgICAgICAgICAgICAgICAuc2V0RGVwdGgoMTYpO1xuICAgICAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgICAgIHRhcmdldHM6IHNwYXJrLFxuICAgICAgICAgICAgICAgIHg6IGd4ICsgTWF0aC5jb3MoYW5nKSAqIGRpc3QsXG4gICAgICAgICAgICAgICAgeTogZ3kgKyBNYXRoLnNpbihhbmcpICogZGlzdCxcbiAgICAgICAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICAgICAgICBzY2FsZTogMC4yLFxuICAgICAgICAgICAgICAgIGR1cmF0aW9uOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKDM2MCwgNjIwKSxcbiAgICAgICAgICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc3BhcmsuZGVzdHJveSgpLFxuICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9LFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgc2NhbGVYOiBiYXNlU2NhbGUsXG4gICAgICAgICAgc2NhbGVZOiBiYXNlU2NhbGUsXG4gICAgICAgICAgYW5nbGU6IC0xMixcbiAgICAgICAgICB5OiBneSxcbiAgICAgICAgICBkdXJhdGlvbjogMjEwLFxuICAgICAgICAgIGVhc2U6ICdCb3VuY2UuZWFzZU91dCcsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkRlbHRhUG9wdXAoaWQ6IFN0YWtlaG9sZGVySWQsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzZWF0ID0gdGhpcy5zZWF0cy5nZXQoaWQpO1xuICAgIGlmICghc2VhdCkgcmV0dXJuO1xuXG4gICAgY29uc3QgaXNQb3MgPSBkZWx0YSA+IDA7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChzZWF0LmJhc2VYLCBzZWF0LmJhc2VZIC0gNDYsIGAke2lzUG9zID8gJysnIDogJyd9JHtkZWx0YX0lYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBpc1BvcyA/ICcjOTRmMmJjJyA6ICcjZmY5ODk4JyxcbiAgICAgICAgc3Ryb2tlOiAnIzFhMGMwNycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0ZXh0LFxuICAgICAgeTogc2VhdC5iYXNlWSAtIDkyLFxuICAgICAgYWxwaGE6IHsgZnJvbTogMSwgdG86IDAgfSxcbiAgICAgIGR1cmF0aW9uOiAxMjUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdGV4dC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgY2hhbmRlbGllciBkdXN0IG1vdGVzIGRyaWZ0XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3RNb3Rlcykge1xuICAgICAgbS5zcHJpdGUueCArPSBtLnZ4ICogZHQ7XG4gICAgICBtLnNwcml0ZS55ICs9IG0udnkgKiBkdDtcbiAgICAgIG0uc3ByaXRlLmFscGhhID0gMC4xNCArIDAuMTQgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjQgKyBtLnBoYXNlKTtcbiAgICAgIGlmIChtLnNwcml0ZS54IDwgMCkgbS5zcHJpdGUueCA9IHc7XG4gICAgICBpZiAobS5zcHJpdGUueCA+IHcpIG0uc3ByaXRlLnggPSAwO1xuICAgICAgaWYgKG0uc3ByaXRlLnkgPCAwKSBtLnNwcml0ZS55ID0gaCAqIDAuNjU7XG4gICAgICBpZiAobS5zcHJpdGUueSA+IGggKiAwLjY1KSBtLnNwcml0ZS55ID0gMDtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGhseSBhbmltYXRlIGVhY2ggc3Rha2Vob2xkZXIncyBzZW50aW1lbnQgYmFyICsgYWN0aXZlIHNwZWFrZXIgZ29sZGVuIHB1bHNlXG4gICAgZm9yIChjb25zdCBbaWQsIHNlYXRdIG9mIHRoaXMuc2VhdHMuZW50cmllcygpKSB7XG4gICAgICBjb25zdCBkaWZmID0gc2VhdC50YXJnZXRQY3QgLSBzZWF0LmRpc3BsYXllZFBjdDtcbiAgICAgIGlmIChNYXRoLmFicyhkaWZmKSA+IDAuMTUpIHtcbiAgICAgICAgc2VhdC5kaXNwbGF5ZWRQY3QgKz0gZGlmZiAqIE1hdGgubWluKDEsIGR0ICogNi41KTtcbiAgICAgICAgdGhpcy5kcmF3U2VhdE1ldGVyKHNlYXQsIHNlYXQuZGlzcGxheWVkUGN0KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgaXNTcGVha2VyID1cbiAgICAgICAgdGhpcy5lbmdpbmUuc2NyZWVuID09PSAncGxheWluZycgJiZcbiAgICAgICAgdGhpcy5lbmdpbmUucGhhc2UgPT09ICdjcmFmdGluZycgJiZcbiAgICAgICAgaWQgPT09IHRoaXMuYWN0aXZlU3BlYWtlcklkO1xuXG4gICAgICBpZiAoaXNTcGVha2VyKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA0LjIpO1xuICAgICAgICBzZWF0Lmdsb3dSaW5nLnNldEZpbGxTdHlsZSgweGVjYzQ2NCwgMC4xNiAqIHB1bHNlKTtcbiAgICAgICAgc2VhdC5nbG93UmluZy5zZXRTdHJva2VTdHlsZSgzLjUsIDB4ZmZlMDhhLCAwLjg1ICogcHVsc2UpO1xuICAgICAgICBzZWF0Lmdsb3dSaW5nLnNldFNjYWxlKDEuMCArIDAuMDYgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA0LjIpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlYXQuZ2xvd1Jpbmcuc2V0RmlsbFN0eWxlKDB4ZWNjNDY0LCAwKTtcbiAgICAgICAgc2VhdC5nbG93UmluZy5zZXRTdHJva2VTdHlsZSgwLCAweGZmZTA4YSwgMCk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBQb2xpY3lSb3VuZCwgU3Rha2Vob2xkZXJDb25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTVEFLRUhPTERFUlM6IFN0YWtlaG9sZGVyQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ3ZhbmNlJyxcbiAgICBuYW1lOiAnQ291bmNpbG9yIFZhbmNlJyxcbiAgICByb2xlOiAnRmlzY2FsIEhhd2snLFxuICAgIHBvcnRyYWl0RnJhbWU6IDAsXG4gICAgaW5pdGlhbFNlbnRpbWVudDogNDgsXG4gICAgcHJpb3JpdHk6ICdCdWRnZXQgZGlzY2lwbGluZSAmIHZlcmlmaWFibGUgcGF5YmFjaycsXG4gICAgYWNjZW50Q29sb3I6IDB4OWIzYTNhLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtb3JhbGVzJyxcbiAgICBuYW1lOiAnRGlyZWN0b3IgTW9yYWxlcycsXG4gICAgcm9sZTogJ1VuaW9uIFJlcCcsXG4gICAgcG9ydHJhaXRGcmFtZTogMSxcbiAgICBpbml0aWFsU2VudGltZW50OiA0NixcbiAgICBwcmlvcml0eTogJ1dhZ2Ugc2VjdXJpdHkgJiB3b3JrZXIgdHJhbnNpdGlvbiByaWdodHMnLFxuICAgIGFjY2VudENvbG9yOiAweDNiNmM4YyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2hlbicsXG4gICAgbmFtZTogJ0FyY2hpdGVjdCBDaGVuJyxcbiAgICByb2xlOiAnQ2l2aWMgUGxhbm5lcicsXG4gICAgcG9ydHJhaXRGcmFtZTogMixcbiAgICBpbml0aWFsU2VudGltZW50OiA1MixcbiAgICBwcmlvcml0eTogJ0xvbmctdGVybSB1cmJhbiByZXNpbGllbmNlICYgZXF1aXR5JyxcbiAgICBhY2NlbnRDb2xvcjogMHgzYjdhNTcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ29rYWZvcicsXG4gICAgbmFtZTogJ0Vudm95IE9rYWZvcicsXG4gICAgcm9sZTogJ1NtYWxsLUJ1c2luZXNzIEVudm95JyxcbiAgICBwb3J0cmFpdEZyYW1lOiAzLFxuICAgIGluaXRpYWxTZW50aW1lbnQ6IDQ0LFxuICAgIHByaW9yaXR5OiAnU3RyZWV0IGZvb3QgdHJhZmZpYyAmIGNvbXBsaWFuY2UgcmVsaWVmJyxcbiAgICBhY2NlbnRDb2xvcjogMHhjNDhiM2IsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUE9MSUNZX1JPVU5EUzogUG9saWN5Um91bmRbXSA9IFtcbiAge1xuICAgIGlkOiAnY2xlYW4tdHJhbnNpdCcsXG4gICAgcm91bmROdW1iZXI6IDEsXG4gICAgcG9saWN5VGl0bGU6ICdDbGVhbiBUcmFuc2l0IEdyaWQnLFxuICAgIHBvbGljeVN1bW1hcnk6ICdFbGVjdHJpZnlpbmcgbXVuaWNpcGFsIGJ1cyBjb3JyaWRvcnMgYW5kIGRlcG90IGNoYXJnaW5nIGh1YnMuJyxcbiAgICBzcGVha2VySWQ6ICd2YW5jZScsXG4gICAgb2JqZWN0aW9uOlxuICAgICAgJ1wiUmVwbGFjaW5nIGRpZXNlbCBidXNlcyBhbmQgdXBncmFkaW5nIGRlcG90cyB3aWxsIHNwaWtlIGNhcGl0YWwgb3V0bGF5cyB0aGlzIGZpc2NhbCB5ZWFyXHUyMDE0b3VyIHRheHBheWVycyBjYW5ub3QgYWJzb3JiIGFuIG9wZW4tZW5kZWQgZGVmaWNpdC5cIicsXG4gICAgc3ltcGF0aGV0aWNJZHM6IFsnY2hlbicsICdva2Fmb3InXSxcbiAgICBjb25jZXNzaW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3IxLWMtc3Ryb25nJyxcbiAgICAgICAga2luZDogJ2NvbmNlc3Npb24nLFxuICAgICAgICB0ZXh0OiAnQWx0aG91Z2ggdXBmcm9udCBmbGVldCBhbmQgZGVwb3QgY29zdHMgcmlzZSBpbiB5ZWFyIG9uZSwnLFxuICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgZmVlZGJhY2tUYWc6ICdEaXJlY3RseSBhY2tub3dsZWRnZXMgdGhlIHNob3J0LXRlcm0gY2FwaXRhbCBvdXRsYXkgY29uY2Vybi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyMS1jLWJyaXR0bGUnLFxuICAgICAgICBraW5kOiAnY29uY2Vzc2lvbicsXG4gICAgICAgIHRleHQ6ICdCZWNhdXNlIGJ1ZGdldCBjcml0aWNzIGFsd2F5cyBleGFnZ2VyYXRlIHRyYW5zaXQgc3BlbmRpbmcsJyxcbiAgICAgICAgcXVhbGl0eTogJ2JyaXR0bGUnLFxuICAgICAgICBmZWVkYmFja1RhZzogJ0Rpc21pc3NpdmUgYWxsLW9yLW5vdGhpbmcgcmhldG9yaWMgdGhhdCBhbGllbmF0ZXMgZmlzY2FsIHZvdGVycy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyMS1jLW1pc21hdGNoJyxcbiAgICAgICAga2luZDogJ2NvbmNlc3Npb24nLFxuICAgICAgICB0ZXh0OiAnV2hpbGUgcmVwYWludGluZyBidXMgc2hlbHRlcnMgdGFrZXMgYSBmZXcgZXh0cmEgd2Vla2VuZHMsJyxcbiAgICAgICAgcXVhbGl0eTogJ21pc21hdGNoZWQnLFxuICAgICAgICBmZWVkYmFja1RhZzogJ0NvbmNlZGVzIGEgdHJpdmlhbCBkZXRhaWwgaW5zdGVhZCBvZiB0aGUgYWN0dWFsIGJ1ZGdldCBvYmplY3Rpb24uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBldmlkZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyMS1lLXN0cm9uZycsXG4gICAgICAgIGtpbmQ6ICdldmlkZW5jZScsXG4gICAgICAgIHRleHQ6ICdpbmRlcGVuZGVudCBmbGVldCBhdWRpdHMgc2hvdyBtYWludGVuYW5jZSBhbmQgZnVlbCBkcm9wIDQwJSwgcmVjb3VwaW5nIHRoZSBib25kIGluIGZpdmUgeWVhcnMuJyxcbiAgICAgICAgcXVhbGl0eTogJ3N0cm9uZycsXG4gICAgICAgIGZlZWRiYWNrVGFnOiAnUXVhbGlmaWVkIGF1ZGl0IGRhdGEgdGhhdCBkaXJlY3RseSByZXNvbHZlcyB0aGUgcGF5YmFjayBjb25jZXJuLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3IxLWUtd2VhaycsXG4gICAgICAgIGtpbmQ6ICdldmlkZW5jZScsXG4gICAgICAgIHRleHQ6ICdldmVyeW9uZSBhZ3JlZXMgY2xlYW4gYnVzZXMgYXJlIHNpbXBseSB0aGUgcmlnaHQgdmlzaW9uIGZvciBhIG1vZGVybiBjaXR5LicsXG4gICAgICAgIHF1YWxpdHk6ICd3ZWFrJyxcbiAgICAgICAgZmVlZGJhY2tUYWc6ICdVbnN1cHBvcnRlZCBzbG9nYW4gd2l0aG91dCBjb25jcmV0ZSBmaXNjYWwgZXZpZGVuY2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjEtZS1taXNtYXRjaCcsXG4gICAgICAgIGtpbmQ6ICdldmlkZW5jZScsXG4gICAgICAgIHRleHQ6ICduZXcgZG93bnRvd24gYmlrZSByYWNrcyB3aWxsIGJyaWdodGVuIG91ciBzdW1tZXIgZmVzdGl2YWwgYnJvY2h1cmUuJyxcbiAgICAgICAgcXVhbGl0eTogJ21pc21hdGNoZWQnLFxuICAgICAgICBmZWVkYmFja1RhZzogJ09mZi10b3BpYyBjbGFpbSB0aGF0IGlnbm9yZXMgdHJhbnNpdCBtYWludGVuYW5jZSBhbmQgZGVidC4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHN0cm9uZ0ZlZWRiYWNrOlxuICAgICAgJ01hc3RlcmZ1bCBwaXZvdDogeW91IHZhbGlkYXRlZCBDb3VuY2lsb3IgVmFuY2VcdTIwMTlzIHllYXItb25lIGNhcGl0YWwgcHJlc3N1cmUgYmVmb3JlIGNvdW50ZXJpbmcgd2l0aCBhdWRpdGVkIDQwJSBvcGVyYXRpbmcgc2F2aW5ncyBhbmQgYSBjbGVhciBmaXZlLXllYXIgcGF5YmFjay4nLFxuICAgIHBhcnRpYWxGZWVkYmFjazpcbiAgICAgICdIYWxmIHRoZSBicmllZiByZXNvbmF0ZWQsIGJ1dCBhIGNvbXBsZXRlIGRpcGxvbWF0aWMgcGl2b3QgbmVlZHMgYm90aCBhbiBhY2N1cmF0ZSBjb25jZXNzaW9uIHRvIHRoZSBmaXNjYWwgY29uY2VybiBhbmQgY29uY3JldGUgcGF5YmFjayBldmlkZW5jZS4nLFxuICAgIGJyaXR0bGVGZWVkYmFjazpcbiAgICAgICdCcml0dGxlIGFsbC1vci1ub3RoaW5nIHJoZXRvcmljIGJhY2tmaXJlZC4gRGlzbWlzc2luZyBDb3VuY2lsb3IgVmFuY2VcdTIwMTlzIGJ1ZGdldCB3YXJuaW5nIGhhcmRlbmVkIG9wcG9zaXRpb24gYW5kIGNvc3QgcG9saXRpY2FsIGNyZWRpYmlsaXR5LicsXG4gICAgd2Vha0ZlZWRiYWNrOlxuICAgICAgJ1lvdXIgYnJpZWYgbWlzc2VkIHRoZSBjb3JlIGZpc2NhbCBvYmplY3Rpb24uIFdpdGhvdXQgYWNrbm93bGVkZ2luZyB5ZWFyLW9uZSBjb3N0cyBhbmQgY2l0aW5nIHZlcmlmaWFibGUgc2F2aW5ncywgdW5kZWNpZGVkIHNlYXRzIHN0YXllZCBza2VwdGljYWwuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaG91c2luZy10cnVzdCcsXG4gICAgcm91bmROdW1iZXI6IDIsXG4gICAgcG9saWN5VGl0bGU6ICdNdW5pY2lwYWwgSG91c2luZyBUcnVzdCcsXG4gICAgcG9saWN5U3VtbWFyeTogJ0NvbnZlcnRpbmcgdW5kZXJ1c2VkIGNpdmljIGxvdHMgaW50byBtaXhlZC1pbmNvbWUgaG91c2luZyBuZWFyIHRyYW5zaXQuJyxcbiAgICBzcGVha2VySWQ6ICdva2Fmb3InLFxuICAgIG9iamVjdGlvbjpcbiAgICAgICdcIlR3byB5ZWFycyBvZiBjb25zdHJ1Y3Rpb24gYmFycmljYWRlcyBhbG9uZyBNYWluIFN0cmVldCB3aWxsIGNob2tlIHBhcmtpbmcgYW5kIGN1dCBmb290IHRyYWZmaWMgZm9yIGZhbWlseS1vd25lZCBzdG9yZWZyb250cy5cIicsXG4gICAgc3ltcGF0aGV0aWNJZHM6IFsndmFuY2UnLCAnY2hlbiddLFxuICAgIHR3aXN0OiB7XG4gICAgICBpZDogJ3R3aXN0LWJ1ZGdldC1jdXQnLFxuICAgICAga2lja2VyOiAnVXJnZW50IEZpc2NhbCBEaXNwYXRjaCBcdTIwMTQgQnVkZ2V0IEN1dCcsXG4gICAgICB0aXRsZTogJ1N0YXRlIEluZnJhc3RydWN0dXJlIEdyYW50IFRyaW1tZWQgYnkgMTUlJyxcbiAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAnQSBzdXJwcmlzZSBtaWQtcXVhcnRlciBzdGF0ZSByZXZlbnVlIHNob3J0ZmFsbCB0cmltcyBvdXIgbXVuaWNpcGFsIG1hdGNoIGdyYW50LiBCdWRnZXQgaGF3a3MgYW5kIHBsYW5uZXJzIHRpZ2h0ZW4gdGhlaXIgc3RhbmNlIGJlZm9yZSB0aGUgaG91c2luZyB2b3RlLicsXG4gICAgICBpbXBhY3RzOiB7IHZhbmNlOiAtMTAsIGNoZW46IC02IH0sXG4gICAgfSxcbiAgICBjb25jZXNzaW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3IyLWMtc3Ryb25nJyxcbiAgICAgICAga2luZDogJ2NvbmNlc3Npb24nLFxuICAgICAgICB0ZXh0OiAnRXZlbiB0aG91Z2ggcGhhc2VkIGNvbnN0cnVjdGlvbiB3aWxsIHRlbXBvcmFyaWx5IHRpZ2h0ZW4gY3VyYnNpZGUgcGFya2luZywnLFxuICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgZmVlZGJhY2tUYWc6ICdWYWxpZGF0ZXMgc3RvcmVmcm9udCBkaXNydXB0aW9uIHdpdGggcHJlY2lzZSwgcXVhbGlmaWVkIHBocmFzaW5nLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3IyLWMtYnJpdHRsZScsXG4gICAgICAgIGtpbmQ6ICdjb25jZXNzaW9uJyxcbiAgICAgICAgdGV4dDogJ1NpbmNlIHNob3Agb3duZXJzIHJlc2lzdCBldmVyeSBpbXByb3ZlbWVudCB0byB0aGlzIGRpc3RyaWN0LCcsXG4gICAgICAgIHF1YWxpdHk6ICdicml0dGxlJyxcbiAgICAgICAgZmVlZGJhY2tUYWc6ICdDb21iYXRpdmUgZ2VuZXJhbGl6YXRpb24gdGhhdCBwcm92b2tlcyBzbWFsbC1idXNpbmVzcyBwdXNoYmFjay4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyMi1jLW1pc21hdGNoJyxcbiAgICAgICAga2luZDogJ2NvbmNlc3Npb24nLFxuICAgICAgICB0ZXh0OiAnVGhvdWdoIHJvb2Z0b3Agc29sYXIgcGFuZWxzIHJlcXVpcmUgc2Vhc29uYWwgaW5zcGVjdGlvbiwnLFxuICAgICAgICBxdWFsaXR5OiAnbWlzbWF0Y2hlZCcsXG4gICAgICAgIGZlZWRiYWNrVGFnOiAnVW5yZWxhdGVkIHRvIE1haW4gU3RyZWV0IGZvb3QgdHJhZmZpYyBvciBjb25zdHJ1Y3Rpb24gYWNjZXNzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZXZpZGVuY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncjItZS1zdHJvbmcnLFxuICAgICAgICBraW5kOiAnZXZpZGVuY2UnLFxuICAgICAgICB0ZXh0OiAnc3RhZ2dlcmVkIGxvYWRpbmcgYmF5cyBwcm90ZWN0IGFjY2VzcyBub3csIGFuZCA2MDAgbmV3IHJlc2lkZW50cyBhZGQgYW4gZXN0aW1hdGVkICQ0LjJNIGluIGxvY2FsIHJldGFpbCBzcGVuZC4nLFxuICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgZmVlZGJhY2tUYWc6ICdQYWlycyBpbW1lZGlhdGUgbWl0aWdhdGlvbiB3aXRoIHF1YW50aWZpZWQgbG9jYWwgY3VzdG9tZXIgZ3Jvd3RoLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3IyLWUtd2VhaycsXG4gICAgICAgIGtpbmQ6ICdldmlkZW5jZScsXG4gICAgICAgIHRleHQ6ICduZWlnaGJvcmhvb2Qgc2hvcHMgd2lsbCBwcm9iYWJseSBib3VuY2UgYmFjayBvbmNlIHRoZSBkdXN0IHNldHRsZXMuJyxcbiAgICAgICAgcXVhbGl0eTogJ3dlYWsnLFxuICAgICAgICBmZWVkYmFja1RhZzogJ1ZhZ3VlIHJlYXNzdXJhbmNlIHdpdGggbm8gbWl0aWdhdGlvbiBwbGFuIG9yIG51bWJlcnMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjItZS1taXNtYXRjaCcsXG4gICAgICAgIGtpbmQ6ICdldmlkZW5jZScsXG4gICAgICAgIHRleHQ6ICdyZWdpb25hbCBoaWdod2F5IHRvbGxzIG91dHNpZGUgdGhlIGNpdHkgYXJlIGFscmVhZHkgdW5kZXIgcmV2aWV3LicsXG4gICAgICAgIHF1YWxpdHk6ICdtaXNtYXRjaGVkJyxcbiAgICAgICAgZmVlZGJhY2tUYWc6ICdJcnJlbGV2YW50IHRvIGRvd250b3duIG1lcmNoYW50IHN1cnZpdmFsIGR1cmluZyBjb25zdHJ1Y3Rpb24uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBzdHJvbmdGZWVkYmFjazpcbiAgICAgICdTdHJvbmcgY29uc2Vuc3VzIGJ1aWxkZXI6IHlvdSBhY2tub3dsZWRnZWQgdGVtcG9yYXJ5IGN1cmJzaWRlIGRpc3J1cHRpb24gYW5kIHBpdm90ZWQgdG8gYm90aCBzdGFnZ2VyZWQgbG9hZGluZyBtaXRpZ2F0aW9uIGFuZCAkNC4yTSBpbiBuZXcgbmVpZ2hib3Job29kIGZvb3QgdHJhZmZpYy4nLFxuICAgIHBhcnRpYWxGZWVkYmFjazpcbiAgICAgICdFbnZveSBPa2Fmb3IgYXBwcmVjaWF0ZWQgcGFydCBvZiB5b3VyIGZyYW1pbmcsIHlldCBtZXJjaGFudHMgbmVlZCBib3RoIGV4cGxpY2l0IHJlY29nbml0aW9uIG9mIGNvbnN0cnVjdGlvbiBzdHJhaW4gYW5kIGNvbmNyZXRlIHJldmVudWUvYWNjZXNzIHByb29mLicsXG4gICAgYnJpdHRsZUZlZWRiYWNrOlxuICAgICAgJ0FjY3VzaW5nIHNtYWxsIGJ1c2luZXNzZXMgb2YgcmVzaXN0aW5nIHByb2dyZXNzIHRyaWdnZXJlZCBpbW1lZGlhdGUgcHVzaGJhY2sgYWNyb3NzIHRoZSB0YWJsZSBhbmQgZXJvZGVkIHlvdXIgY3JlZGliaWxpdHkuJyxcbiAgICB3ZWFrRmVlZGJhY2s6XG4gICAgICAnVmFndWUgcmVhc3N1cmFuY2VzIGZhaWxlZCB0byBjYWxtIHN0b3JlZnJvbnQgb3duZXJzLiBQYWlyIGEgdGFyZ2V0ZWQgY29uY2Vzc2lvbiBvbiBwYXJraW5nIGRpc3J1cHRpb24gd2l0aCBtZWFzdXJhYmxlIG1lcmNoYW50IHNhZmVndWFyZHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnd29ya2ZvcmNlLXJldHJhaW5pbmcnLFxuICAgIHJvdW5kTnVtYmVyOiAzLFxuICAgIHBvbGljeVRpdGxlOiAnQXV0b21hdGlvbiAmIFJldHJhaW5pbmcgQ29tcGFjdCcsXG4gICAgcG9saWN5U3VtbWFyeTogJ01vZGVybml6aW5nIGNpdHkgbG9naXN0aWNzIHdpdGggYW4gZW1wbG95ZXItZnVuZGVkIHdvcmtlciByZXNraWxsaW5nIGd1YXJhbnRlZS4nLFxuICAgIHNwZWFrZXJJZDogJ21vcmFsZXMnLFxuICAgIG9iamVjdGlvbjpcbiAgICAgICdcIkF1dG9tYXRlZCBkaXNwYXRjaCBzb2Z0d2FyZSBzb3VuZHMgZWZmaWNpZW50IG9uIHBhcGVyLCBidXQgdmV0ZXJhbiBjbGVya3MgZmVhciB0aGV5IHdpbGwgYmUgcHVzaGVkIGludG8gbG93ZXItd2FnZSByb2xlcyBvciBsYWlkIG9mZi5cIicsXG4gICAgc3ltcGF0aGV0aWNJZHM6IFsnb2thZm9yJywgJ3ZhbmNlJ10sXG4gICAgdHdpc3Q6IHtcbiAgICAgIGlkOiAndHdpc3QtbG9iYnlpc3QnLFxuICAgICAga2lja2VyOiAnQ2hhbWJlciBEaXNydXB0aW9uIFx1MjAxNCBSaXZhbCBMb2JieWlzdCBUd2lzdCcsXG4gICAgICB0aXRsZTogJ0luZHVzdHJ5IENvYWxpdGlvbiBDaXJjdWxhdGVzIEFudGktQ29tcGFjdCBNZW1vJyxcbiAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAnQSByaXZhbCBsb2dpc3RpY3MgbG9iYnkgZGlzdHJpYnV0ZXMgYSBsYXN0LW1pbnV0ZSBicmllZiBjbGFpbWluZyByZXRyYWluaW5nIG1hbmRhdGVzIHN0YWxsIGhpcmluZywgcmF0dGxpbmcgYm90aCBsYWJvciBhbmQgc21hbGwtYnVzaW5lc3MgcmVwcmVzZW50YXRpdmVzLicsXG4gICAgICBpbXBhY3RzOiB7IG1vcmFsZXM6IC0xMCwgb2thZm9yOiAtOCB9LFxuICAgIH0sXG4gICAgY29uY2Vzc2lvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyMy1jLXN0cm9uZycsXG4gICAgICAgIGtpbmQ6ICdjb25jZXNzaW9uJyxcbiAgICAgICAgdGV4dDogJ1doaWxlIGF1dG9tYXRlZCBzY2hlZHVsaW5nIHVuZGVuaWFibHkgZGlzcGxhY2VzIHJvdXRpbmUgY2xlcmljYWwgdGFza3MsJyxcbiAgICAgICAgcXVhbGl0eTogJ3N0cm9uZycsXG4gICAgICAgIGZlZWRiYWNrVGFnOiAnSG9uZXN0bHkgY29uY2VkZXMgdGFzayBkaXNwbGFjZW1lbnQgd2l0aG91dCBtaW5pbWl6aW5nIHdvcmtlciBhbnhpZXR5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3IzLWMtYnJpdHRsZScsXG4gICAgICAgIGtpbmQ6ICdjb25jZXNzaW9uJyxcbiAgICAgICAgdGV4dDogJ0JlY2F1c2Ugbm8gdW5pb24gY2FuIHN0YW5kIGluIHRoZSB3YXkgb2YgdGVjaG5vbG9naWNhbCBwcm9ncmVzcywnLFxuICAgICAgICBxdWFsaXR5OiAnYnJpdHRsZScsXG4gICAgICAgIGZlZWRiYWNrVGFnOiAnQWxsLW9yLW5vdGhpbmcgdWx0aW1hdHVtIHRoYXQgYWxpZW5hdGVzIERpcmVjdG9yIE1vcmFsZXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjMtYy1taXNtYXRjaCcsXG4gICAgICAgIGtpbmQ6ICdjb25jZXNzaW9uJyxcbiAgICAgICAgdGV4dDogJ0FsdGhvdWdoIHNlcnZlciByb29tcyBjb25zdW1lIGFkZGl0aW9uYWwgYWlyLWNvbmRpdGlvbmluZyBpbiBKdWx5LCcsXG4gICAgICAgIHF1YWxpdHk6ICdtaXNtYXRjaGVkJyxcbiAgICAgICAgZmVlZGJhY2tUYWc6ICdJZ25vcmVzIHdhZ2VzIGFuZCBqb2Igc2VjdXJpdHkgY29tcGxldGVseS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGV2aWRlbmNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3IzLWUtc3Ryb25nJyxcbiAgICAgICAga2luZDogJ2V2aWRlbmNlJyxcbiAgICAgICAgdGV4dDogJ3RoZSBjb21wYWN0IGxvY2tzIGluIHBhaWQgMTItd2VlayB0ZWNobmljYWwgY2VydGlmaWNhdGlvbiBhbmQgYSBiaW5kaW5nIHplcm8tbGF5b2ZmIHdhZ2UgZmxvb3IgZm9yIGFsbCBjdXJyZW50IHN0YWZmLicsXG4gICAgICAgIHF1YWxpdHk6ICdzdHJvbmcnLFxuICAgICAgICBmZWVkYmFja1RhZzogJ0NvbmNyZXRlIGNvbnRyYWN0dWFsIHByb3RlY3Rpb24gdGhhdCBkaXJlY3RseSBhbnN3ZXJzIGxheW9mZiBmZWFycy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyMy1lLXdlYWsnLFxuICAgICAgICBraW5kOiAnZXZpZGVuY2UnLFxuICAgICAgICB0ZXh0OiAnbW9kZXJuIHNvZnR3YXJlIHVzdWFsbHkgY3JlYXRlcyBleGNpdGluZyBuZXcgb3Bwb3J0dW5pdGllcyBzb21ld2hlcmUgaW4gdGhlIGVjb25vbXkuJyxcbiAgICAgICAgcXVhbGl0eTogJ3dlYWsnLFxuICAgICAgICBmZWVkYmFja1RhZzogJ0Fic3RyYWN0IG9wdGltaXNtIHdpdGggbm8gZW5mb3JjZWFibGUgZ3VhcmFudGVlIGZvciBjdXJyZW50IGNsZXJrcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyMy1lLW1pc21hdGNoJyxcbiAgICAgICAga2luZDogJ2V2aWRlbmNlJyxcbiAgICAgICAgdGV4dDogJ2NpdHkgaGFsbFx1MjAxOXMgcHVibGljIHdlYnNpdGUgd2lsbCBsb2FkIHR3byBzZWNvbmRzIGZhc3RlciBvbiBtb2JpbGUgcGhvbmVzLicsXG4gICAgICAgIHF1YWxpdHk6ICdtaXNtYXRjaGVkJyxcbiAgICAgICAgZmVlZGJhY2tUYWc6ICdDb21wbGV0ZWx5IHVucmVsYXRlZCB0byBjbGVyaWNhbCB3YWdlcyBvciBqb2IgcmV0ZW50aW9uLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgc3Ryb25nRmVlZGJhY2s6XG4gICAgICAnRGVjaXNpdmUgZ2F2ZWwgbW9tZW50OiBhY2tub3dsZWRnaW5nIGNsZXJpY2FsIHRhc2sgZGlzcGxhY2VtZW50IHdoaWxlIGFuY2hvcmluZyBvbiBwYWlkIHJlc2tpbGxpbmcgYW5kIGEgYmluZGluZyB3YWdlIGZsb29yIHdvbiBvdmVyIERpcmVjdG9yIE1vcmFsZXMgYW5kIHVuZGVjaWRlZCBtb2RlcmF0ZXMuJyxcbiAgICBwYXJ0aWFsRmVlZGJhY2s6XG4gICAgICAnU29tZSBjb3VuY2lsb3JzIG5vZGRlZCwgYnV0IGxhYm9yIGRlbGVnYXRlcyByZXF1aXJlIGJvdGggaG9uZXN0IGFja25vd2xlZGdtZW50IG9mIGpvYiBkaXNydXB0aW9uIGFuZCBlbmZvcmNlYWJsZSB3YWdlIHByb3RlY3Rpb25zLicsXG4gICAgYnJpdHRsZUZlZWRiYWNrOlxuICAgICAgJ0ZyYW1pbmcgYXV0b21hdGlvbiBhcyBhbiB1bnN0b3BwYWJsZSB1bHRpbWF0dW0gaW5mbGFtZWQgdGhlIGxhYm9yIGJlbmNoIGFuZCBjb3N0IGEgQ3JlZGliaWxpdHkgU2VhbC4nLFxuICAgIHdlYWtGZWVkYmFjazpcbiAgICAgICdBYnN0cmFjdCBwcm9taXNlcyBhYm91dCBmdXR1cmUgam9icyBkaWQgbm90IHJlYXNzdXJlIHZldGVyYW4gY2xlcmtzLiBBbmNob3Igb24gY29uY3JldGUgcmV0cmFpbmluZyBhbmQgd2FnZSBndWFyYW50ZWVzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ29wZW4tZGF0YS1wcml2YWN5JyxcbiAgICByb3VuZE51bWJlcjogNCxcbiAgICBwb2xpY3lUaXRsZTogJ09wZW4tRGF0YSBQcml2YWN5IENoYXJ0ZXInLFxuICAgIHBvbGljeVN1bW1hcnk6ICdQdWJsaXNoaW5nIGFub255bWl6ZWQgY2l2aWMgdHJhbnNpdCBhbmQgY2xpbmljIG1ldHJpY3MgdG8gZ3VpZGUgcHVibGljIGludmVzdG1lbnQuJyxcbiAgICBzcGVha2VySWQ6ICdjaGVuJyxcbiAgICBvYmplY3Rpb246XG4gICAgICAnXCJPcGVuIGNpdmljIGRhdGFzZXRzIGNhbiBndWlkZSBlcXVpdGFibGUgcGxhbm5pbmcsIHlldCBwb29ybHkgc2NydWJiZWQgbG9jYXRpb24gbG9ncyByaXNrIHJlLWlkZW50aWZ5aW5nIHJlc2lkZW50cyBpbiBzbWFsbGVyIG5laWdoYm9yaG9vZHMuXCInLFxuICAgIHN5bXBhdGhldGljSWRzOiBbJ3ZhbmNlJywgJ21vcmFsZXMnXSxcbiAgICB0d2lzdDoge1xuICAgICAgaWQ6ICd0d2lzdC1uZXdzLWZsYXNoJyxcbiAgICAgIGtpY2tlcjogJ0JyZWFraW5nIE5ld3MgRmxhc2ggXHUyMDE0IEF1ZGl0IExlYWsnLFxuICAgICAgdGl0bGU6ICdOZWlnaGJvcmluZyBDaXR5IFN1ZmZlcnMgVHJhbnNpdCBEYXRhIFJlLUlkZW50aWZpY2F0aW9uIFNjYXJlJyxcbiAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAnQSBicmVha2luZyBoZWFkbGluZSByZXBvcnRzIGEgbmVpZ2hib3JpbmcgbXVuaWNpcGFsaXR5IGxlYWtlZCBjb21tdXRlciByb3V0ZXMgZnJvbSBhbiB1bmVuY3J5cHRlZCBwb3J0YWwuIENvdW5jaWwgc2VudGltZW50IGRpcHMgc2hhcnBseSBhaGVhZCBvZiB0aGUgZmluYWwgdm90ZS4nLFxuICAgICAgaW1wYWN0czogeyBjaGVuOiAtOCwgdmFuY2U6IC04LCBva2Fmb3I6IC02IH0sXG4gICAgfSxcbiAgICBjb25jZXNzaW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3I0LWMtc3Ryb25nJyxcbiAgICAgICAga2luZDogJ2NvbmNlc3Npb24nLFxuICAgICAgICB0ZXh0OiAnR3JhbnRlZCB0aGF0IHJhdywgZ3JhbnVsYXIgbG9jYXRpb24gbG9ncyBjb3VsZCBleHBvc2UgcmVzaWRlbnRzIGluIGxvdy1kZW5zaXR5IGJsb2NrcywnLFxuICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgZmVlZGJhY2tUYWc6ICdQcmVjaXNlbHkgY29uY2VkZXMgdGhlIHJlLWlkZW50aWZpY2F0aW9uIHJpc2sgaW4gc21hbGwgbmVpZ2hib3Job29kcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyNC1jLWJyaXR0bGUnLFxuICAgICAgICBraW5kOiAnY29uY2Vzc2lvbicsXG4gICAgICAgIHRleHQ6ICdTaW5jZSBwcml2YWN5IGZlYXJzIGFyZSBtZXJlbHkgYW4gZXhjdXNlIHRvIGhpZGUgY2l0eSBwZXJmb3JtYW5jZSwnLFxuICAgICAgICBxdWFsaXR5OiAnYnJpdHRsZScsXG4gICAgICAgIGZlZWRiYWNrVGFnOiAnSG9zdGlsZSBmcmFtaW5nIHRoYXQgZGlzbWlzc2VzIGxlZ2l0aW1hdGUgcmVzaWRlbnQgcHJpdmFjeS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyNC1jLW1pc21hdGNoJyxcbiAgICAgICAga2luZDogJ2NvbmNlc3Npb24nLFxuICAgICAgICB0ZXh0OiAnQWx0aG91Z2ggcHJpbnRpbmcgYW5udWFsIHJlcG9ydHMgdXNlcyByZWN5Y2xlZCBtYXR0ZSBwYXBlciwnLFxuICAgICAgICBxdWFsaXR5OiAnbWlzbWF0Y2hlZCcsXG4gICAgICAgIGZlZWRiYWNrVGFnOiAnTWlzc2VzIHRoZSBkaWdpdGFsIHByaXZhY3kgYW5kIHJlLWlkZW50aWZpY2F0aW9uIGNvbmNlcm4uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBldmlkZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyNC1lLXN0cm9uZycsXG4gICAgICAgIGtpbmQ6ICdldmlkZW5jZScsXG4gICAgICAgIHRleHQ6ICdtYW5kYXRvcnkgZGlmZmVyZW50aWFsLXByaXZhY3kgbm9pc2UgYW5kIDUwMC1ob3VzZWhvbGQgYWdncmVnYXRpb24gdGhyZXNob2xkcyBwYXNzIGluZGVwZW5kZW50IGNyeXB0b2dyYXBoaWMgYXVkaXRzIGJlZm9yZSByZWxlYXNlLicsXG4gICAgICAgIHF1YWxpdHk6ICdzdHJvbmcnLFxuICAgICAgICBmZWVkYmFja1RhZzogJ1NwZWNpZmljIHRlY2huaWNhbCBzYWZlZ3VhcmQgKyBpbmRlcGVuZGVudCBwcmUtcmVsZWFzZSB2ZXJpZmljYXRpb24uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjQtZS13ZWFrJyxcbiAgICAgICAga2luZDogJ2V2aWRlbmNlJyxcbiAgICAgICAgdGV4dDogJ291ciBJVCBkZXBhcnRtZW50IHByb21pc2VzIHRvIGJlIHZlcnkgY2FyZWZ1bCB3aXRoIGV2ZXJ5IHNwcmVhZHNoZWV0LicsXG4gICAgICAgIHF1YWxpdHk6ICd3ZWFrJyxcbiAgICAgICAgZmVlZGJhY2tUYWc6ICdJbmZvcm1hbCBhc3N1cmFuY2UgaW5zdGVhZCBvZiB2ZXJpZmlhYmxlIHByaXZhY3kgc3RhbmRhcmRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3I0LWUtbWlzbWF0Y2gnLFxuICAgICAgICBraW5kOiAnZXZpZGVuY2UnLFxuICAgICAgICB0ZXh0OiAncHVibGljIGxpYnJhcmllcyB3aWxsIHN0YXkgb3BlbiBhbiBleHRyYSBob3VyIG9uIFRodXJzZGF5IGV2ZW5pbmdzLicsXG4gICAgICAgIHF1YWxpdHk6ICdtaXNtYXRjaGVkJyxcbiAgICAgICAgZmVlZGJhY2tUYWc6ICdVbnJlbGF0ZWQgcG9saWN5IGRldGFpbCB0aGF0IGxlYXZlcyB0aGUgZGF0YSBsZWFrIHJpc2sgdW5hZGRyZXNzZWQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBzdHJvbmdGZWVkYmFjazpcbiAgICAgICdUZXh0Ym9vayBxdWFsaWZpZWQgY2xhaW06IHlvdSBjb25jZWRlZCBncmFudWxhciByZS1pZGVudGlmaWNhdGlvbiByaXNrcyBhbmQgcmVmdXRlZCB0aGUgdGhyZWF0IHdpdGggZGlmZmVyZW50aWFsLXByaXZhY3kgdGhyZXNob2xkcyBhbmQgcHJlLXJlbGVhc2UgYXVkaXRzLicsXG4gICAgcGFydGlhbEZlZWRiYWNrOlxuICAgICAgJ1BhcnRpYWwgaGVhZHdheVx1MjAxNGZvbGxvd2luZyB0aGUgYnJlYWtpbmcgbmV3cyBsZWFrLCB0aGUgY291bmNpbCBuZWVkZWQgYm90aCBhIHByZWNpc2UgcHJpdmFjeSBjb25jZXNzaW9uIGFuZCBhdWRpdGFibGUgdGVjaG5pY2FsIHNhZmVndWFyZHMuJyxcbiAgICBicml0dGxlRmVlZGJhY2s6XG4gICAgICAnRGlzbWlzc2luZyByZXNpZGVudCBwcml2YWN5IGZlYXJzIHJpZ2h0IGFmdGVyIGEgZGF0YS1sZWFrIGhlYWRsaW5lIGNhdXNlZCBhIHNoYXJwIHJldm9sdCBhdCB0aGUgdGFibGUuJyxcbiAgICB3ZWFrRmVlZGJhY2s6XG4gICAgICAnSW5mb3JtYWwgcHJvbWlzZXMgY2Fubm90IG92ZXJjb21lIGEgYnJlYWtpbmcgZGF0YS1sZWFrIHNjYXJlLiBQYWlyIGEgY2xlYXIgcmlzayBjb25jZXNzaW9uIHdpdGggYXVkaXRlZCB0ZWNobmljYWwgdGhyZXNob2xkcy4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgUE9MSUNZX1JPVU5EUywgU1RBS0VIT0xERVJTIH0gZnJvbSAnLi9kYXRhL3NjZW5hcmlvcyc7XG5pbXBvcnQgdHlwZSB7XG4gIEJyaWVmQ2FyZCxcbiAgQnJpZWZPdXRjb21lLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU25hcHNob3QsXG4gIFBsYXlQaGFzZSxcbiAgUG9saWN5Um91bmQsXG4gIFNlbnRpbWVudFRpZXIsXG4gIFN0YWtlaG9sZGVySWQsXG4gIFN0YWtlaG9sZGVyU3RhdGUsXG4gIFR3aXN0RXZlbnQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE5lZ290aWF0aW9uRXZlbnRzIHtcbiAgc3RhdGVDaGFuZ2VkOiAoc25hcHNob3Q6IEdhbWVTbmFwc2hvdCkgPT4gdm9pZDtcbiAgcm91bmRSZWFkeTogKHJvdW5kOiBQb2xpY3lSb3VuZCwgY29uY2Vzc2lvbnM6IEJyaWVmQ2FyZFtdLCBldmlkZW5jZXM6IEJyaWVmQ2FyZFtdKSA9PiB2b2lkO1xuICB0d2lzdFRyaWdnZXJlZDogKHR3aXN0OiBUd2lzdEV2ZW50LCBkZWx0YXM6IFBhcnRpYWw8UmVjb3JkPFN0YWtlaG9sZGVySWQsIG51bWJlcj4+KSA9PiB2b2lkO1xuICBicmllZlJlc29sdmVkOiAob3V0Y29tZTogQnJpZWZPdXRjb21lKSA9PiB2b2lkO1xuICBzZXNzaW9uRW5kZWQ6IChzbmFwc2hvdDogR2FtZVNuYXBzaG90LCByZWFzb246ICdjb25zZW5zdXMnIHwgJ2RlYWRsb2NrJyB8ICdjcmVkaWJpbGl0eScpID0+IHZvaWQ7XG4gIHNlbGVjdGlvbkNoYW5nZWQ6IChjb25jZXNzaW9uOiBCcmllZkNhcmQgfCBudWxsLCBldmlkZW5jZTogQnJpZWZDYXJkIHwgbnVsbCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNlbnRpbWVudFRvVGllcih2YWw6IG51bWJlcik6IFNlbnRpbWVudFRpZXIge1xuICBpZiAodmFsID49IDcwKSByZXR1cm4gJ2NvbnNlbnN1cyc7XG4gIGlmICh2YWwgPj0gNDApIHJldHVybiAndW5kZWNpZGVkJztcbiAgcmV0dXJuICdvcHBvc2VkJztcbn1cblxuZnVuY3Rpb24gY2xhbXBTZW50aW1lbnQodmFsOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHZhbCkpKTtcbn1cblxuZnVuY3Rpb24gc2h1ZmZsZUNhcmRzPFQ+KGl0ZW1zOiBUW10sIHNlZWRPZmZzZXQ6IG51bWJlcik6IFRbXSB7XG4gIGNvbnN0IGFyciA9IFsuLi5pdGVtc107XG4gIC8vIERldGVybWluaXN0aWMtZnJpZW5kbHkgbGlnaHQgc2h1ZmZsZSBtaXhlZCB3aXRoIHNlc3Npb24gZW50cm9weVxuICBsZXQgcyA9IChEYXRlLm5vdygpIF4gKHNlZWRPZmZzZXQgKiAyNjU0NDM1NzYxKSkgPj4+IDA7XG4gIGZvciAobGV0IGkgPSBhcnIubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIHMgPSAoTWF0aC5pbXVsKHMsIDE2NjQ1MjUpICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgY29uc3QgaiA9IHMgJSAoaSArIDEpO1xuICAgIGNvbnN0IHRtcCA9IGFycltpXTtcbiAgICBhcnJbaV0gPSBhcnJbal07XG4gICAgYXJyW2pdID0gdG1wO1xuICB9XG4gIHJldHVybiBhcnI7XG59XG5cbmV4cG9ydCBjbGFzcyBOZWdvdGlhdGlvbkVuZ2luZSBleHRlbmRzIEV2ZW50RW1pdHRlcjxOZWdvdGlhdGlvbkV2ZW50cz4ge1xuICBwdWJsaWMgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHVibGljIHBoYXNlOiBQbGF5UGhhc2UgPSAnY3JhZnRpbmcnO1xuICBwdWJsaWMgcm91bmRJbmRleCA9IDA7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBsaXZlcyA9IDM7XG4gIHB1YmxpYyByZWFkb25seSBtYXhMaXZlcyA9IDM7XG4gIHB1YmxpYyBnYXZlbENvdW50ID0gMDtcbiAgcHVibGljIHdvbiA9IGZhbHNlO1xuICBwdWJsaWMgZW5kUmVhc29uOiAnY29uc2Vuc3VzJyB8ICdkZWFkbG9jaycgfCAnY3JlZGliaWxpdHknID0gJ2NvbnNlbnN1cyc7XG5cbiAgcHVibGljIHN0YWtlaG9sZGVyczogUmVjb3JkPFN0YWtlaG9sZGVySWQsIFN0YWtlaG9sZGVyU3RhdGU+O1xuICBwdWJsaWMgY3VycmVudENvbmNlc3Npb25zOiBCcmllZkNhcmRbXSA9IFtdO1xuICBwdWJsaWMgY3VycmVudEV2aWRlbmNlczogQnJpZWZDYXJkW10gPSBbXTtcbiAgcHVibGljIHNlbGVjdGVkQ29uY2Vzc2lvbklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIHNlbGVjdGVkRXZpZGVuY2VJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBsYXN0T3V0Y29tZTogQnJpZWZPdXRjb21lIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBhY3RpdmVUd2lzdDogVHdpc3RFdmVudCB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5zdGFrZWhvbGRlcnMgPSB0aGlzLmNyZWF0ZUluaXRpYWxTdGFrZWhvbGRlcnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbFN0YWtlaG9sZGVycygpOiBSZWNvcmQ8U3Rha2Vob2xkZXJJZCwgU3Rha2Vob2xkZXJTdGF0ZT4ge1xuICAgIGNvbnN0IG1hcCA9IHt9IGFzIFJlY29yZDxTdGFrZWhvbGRlcklkLCBTdGFrZWhvbGRlclN0YXRlPjtcbiAgICBmb3IgKGNvbnN0IGNmZyBvZiBTVEFLRUhPTERFUlMpIHtcbiAgICAgIG1hcFtjZmcuaWRdID0ge1xuICAgICAgICAuLi5jZmcsXG4gICAgICAgIHNlbnRpbWVudDogY2ZnLmluaXRpYWxTZW50aW1lbnQsXG4gICAgICAgIHRpZXI6IHNlbnRpbWVudFRvVGllcihjZmcuaW5pdGlhbFNlbnRpbWVudCksXG4gICAgICB9O1xuICAgIH1cbiAgICByZXR1cm4gbWFwO1xuICB9XG5cbiAgZ2V0IGN1cnJlbnRSb3VuZCgpOiBQb2xpY3lSb3VuZCB7XG4gICAgcmV0dXJuIFBPTElDWV9ST1VORFNbTWF0aC5taW4odGhpcy5yb3VuZEluZGV4LCBQT0xJQ1lfUk9VTkRTLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIGdldEF2Z0NvbnNlbnN1cygpOiBudW1iZXIge1xuICAgIGNvbnN0IHZhbHMgPSBPYmplY3QudmFsdWVzKHRoaXMuc3Rha2Vob2xkZXJzKS5tYXAoKHMpID0+IHMuc2VudGltZW50KTtcbiAgICByZXR1cm4gTWF0aC5yb3VuZCh2YWxzLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApIC8gdmFscy5sZW5ndGgpO1xuICB9XG5cbiAgZ2V0Q29uc2Vuc3VzU2VhdHMoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gT2JqZWN0LnZhbHVlcyh0aGlzLnN0YWtlaG9sZGVycykuZmlsdGVyKChzKSA9PiBzLnNlbnRpbWVudCA+PSA3MCkubGVuZ3RoO1xuICB9XG5cbiAgc25hcHNob3QoKTogR2FtZVNuYXBzaG90IHtcbiAgICBjb25zdCBzdCA9IHt9IGFzIFJlY29yZDxTdGFrZWhvbGRlcklkLCB7IHNlbnRpbWVudDogbnVtYmVyOyB0aWVyOiBTZW50aW1lbnRUaWVyIH0+O1xuICAgIGZvciAoY29uc3QgW2lkLCBzXSBvZiBPYmplY3QuZW50cmllcyh0aGlzLnN0YWtlaG9sZGVycykgYXMgW1N0YWtlaG9sZGVySWQsIFN0YWtlaG9sZGVyU3RhdGVdW10pIHtcbiAgICAgIHN0W2lkXSA9IHsgc2VudGltZW50OiBzLnNlbnRpbWVudCwgdGllcjogcy50aWVyIH07XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICByb3VuZEluZGV4OiB0aGlzLnJvdW5kSW5kZXgsXG4gICAgICB0b3RhbFJvdW5kczogUE9MSUNZX1JPVU5EUy5sZW5ndGgsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgbWF4TGl2ZXM6IHRoaXMubWF4TGl2ZXMsXG4gICAgICBnYXZlbENvdW50OiB0aGlzLmdhdmVsQ291bnQsXG4gICAgICBhdmdDb25zZW5zdXM6IHRoaXMuZ2V0QXZnQ29uc2Vuc3VzKCksXG4gICAgICBjb25zZW5zdXNTZWF0czogdGhpcy5nZXRDb25zZW5zdXNTZWF0cygpLFxuICAgICAgd29uOiB0aGlzLndvbixcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBzZWxlY3RlZENvbmNlc3Npb25JZDogdGhpcy5zZWxlY3RlZENvbmNlc3Npb25JZCxcbiAgICAgICAgc2VsZWN0ZWRFdmlkZW5jZUlkOiB0aGlzLnNlbGVjdGVkRXZpZGVuY2VJZCxcbiAgICAgIH0sXG4gICAgICBzdGFrZWhvbGRlcnM6IHN0LFxuICAgIH07XG4gIH1cblxuICBzdGFydFNlc3Npb24oKTogdm9pZCB7XG4gICAgdGhpcy5zdGFrZWhvbGRlcnMgPSB0aGlzLmNyZWF0ZUluaXRpYWxTdGFrZWhvbGRlcnMoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnJvdW5kSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSB0aGlzLm1heExpdmVzO1xuICAgIHRoaXMuZ2F2ZWxDb3VudCA9IDA7XG4gICAgdGhpcy53b24gPSBmYWxzZTtcbiAgICB0aGlzLmxhc3RPdXRjb21lID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZVR3aXN0ID0gbnVsbDtcbiAgICB0aGlzLmJlZ2luUm91bmQoMCk7XG4gIH1cblxuICBwcml2YXRlIGJlZ2luUm91bmQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucm91bmRJbmRleCA9IGluZGV4O1xuICAgIGNvbnN0IHJvdW5kID0gdGhpcy5jdXJyZW50Um91bmQ7XG4gICAgdGhpcy5zZWxlY3RlZENvbmNlc3Npb25JZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZEV2aWRlbmNlSWQgPSBudWxsO1xuICAgIHRoaXMuY3VycmVudENvbmNlc3Npb25zID0gc2h1ZmZsZUNhcmRzKHJvdW5kLmNvbmNlc3Npb25zLCBpbmRleCAqIDcgKyAxKTtcbiAgICB0aGlzLmN1cnJlbnRFdmlkZW5jZXMgPSBzaHVmZmxlQ2FyZHMocm91bmQuZXZpZGVuY2VzLCBpbmRleCAqIDcgKyAzKTtcblxuICAgIGlmIChyb3VuZC50d2lzdCkge1xuICAgICAgdGhpcy5waGFzZSA9ICd0d2lzdCc7XG4gICAgICB0aGlzLmFjdGl2ZVR3aXN0ID0gcm91bmQudHdpc3Q7XG4gICAgICBmb3IgKGNvbnN0IFtpZCwgZGVsdGFdIG9mIE9iamVjdC5lbnRyaWVzKHJvdW5kLnR3aXN0LmltcGFjdHMpIGFzIFtTdGFrZWhvbGRlcklkLCBudW1iZXJdW10pIHtcbiAgICAgICAgY29uc3QgcyA9IHRoaXMuc3Rha2Vob2xkZXJzW2lkXTtcbiAgICAgICAgcy5zZW50aW1lbnQgPSBjbGFtcFNlbnRpbWVudChzLnNlbnRpbWVudCArIGRlbHRhKTtcbiAgICAgICAgcy50aWVyID0gc2VudGltZW50VG9UaWVyKHMuc2VudGltZW50KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdCgndHdpc3RUcmlnZ2VyZWQnLCByb3VuZC50d2lzdCwgcm91bmQudHdpc3QuaW1wYWN0cyk7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc25hcHNob3QoKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWN0aXZlVHdpc3QgPSBudWxsO1xuICAgICAgdGhpcy5lbnRlckNyYWZ0aW5nUGhhc2UoKTtcbiAgICB9XG4gIH1cblxuICBhY2tub3dsZWRnZVR3aXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICd0d2lzdCcpIHJldHVybjtcbiAgICB0aGlzLmFjdGl2ZVR3aXN0ID0gbnVsbDtcbiAgICB0aGlzLmVudGVyQ3JhZnRpbmdQaGFzZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnRlckNyYWZ0aW5nUGhhc2UoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdjcmFmdGluZyc7XG4gICAgdGhpcy5lbWl0KCdyb3VuZFJlYWR5JywgdGhpcy5jdXJyZW50Um91bmQsIHRoaXMuY3VycmVudENvbmNlc3Npb25zLCB0aGlzLmN1cnJlbnRFdmlkZW5jZXMpO1xuICAgIHRoaXMuZW1pdCgnc2VsZWN0aW9uQ2hhbmdlZCcsIG51bGwsIG51bGwpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHNlbGVjdENvbmNlc3Npb24oY2FyZElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnY3JhZnRpbmcnKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRDb25jZXNzaW9ucy5zb21lKChjKSA9PiBjLmlkID09PSBjYXJkSWQpKSByZXR1cm47XG4gICAgdGhpcy5zZWxlY3RlZENvbmNlc3Npb25JZCA9IGNhcmRJZDtcbiAgICB0aGlzLmVtaXRTZWxlY3Rpb24oKTtcbiAgfVxuXG4gIHNlbGVjdEV2aWRlbmNlKGNhcmRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2NyYWZ0aW5nJykgcmV0dXJuO1xuICAgIGlmICghdGhpcy5jdXJyZW50RXZpZGVuY2VzLnNvbWUoKGMpID0+IGMuaWQgPT09IGNhcmRJZCkpIHJldHVybjtcbiAgICB0aGlzLnNlbGVjdGVkRXZpZGVuY2VJZCA9IGNhcmRJZDtcbiAgICB0aGlzLmVtaXRTZWxlY3Rpb24oKTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFNlbGVjdGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5jdXJyZW50Q29uY2Vzc2lvbnMuZmluZCgoeCkgPT4geC5pZCA9PT0gdGhpcy5zZWxlY3RlZENvbmNlc3Npb25JZCkgPz8gbnVsbDtcbiAgICBjb25zdCBlID0gdGhpcy5jdXJyZW50RXZpZGVuY2VzLmZpbmQoKHgpID0+IHguaWQgPT09IHRoaXMuc2VsZWN0ZWRFdmlkZW5jZUlkKSA/PyBudWxsO1xuICAgIHRoaXMuZW1pdCgnc2VsZWN0aW9uQ2hhbmdlZCcsIGMsIGUpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zbmFwc2hvdCgpKTtcbiAgfVxuXG4gIGRlbGl2ZXJCcmllZigpOiBCcmllZk91dGNvbWUgfCBudWxsIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnY3JhZnRpbmcnKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjb25jZXNzaW9uID0gdGhpcy5jdXJyZW50Q29uY2Vzc2lvbnMuZmluZCgoeCkgPT4geC5pZCA9PT0gdGhpcy5zZWxlY3RlZENvbmNlc3Npb25JZCk7XG4gICAgY29uc3QgZXZpZGVuY2UgPSB0aGlzLmN1cnJlbnRFdmlkZW5jZXMuZmluZCgoeCkgPT4geC5pZCA9PT0gdGhpcy5zZWxlY3RlZEV2aWRlbmNlSWQpO1xuICAgIGlmICghY29uY2Vzc2lvbiB8fCAhZXZpZGVuY2UpIHJldHVybiBudWxsO1xuXG4gICAgY29uc3Qgcm91bmQgPSB0aGlzLmN1cnJlbnRSb3VuZDtcbiAgICBjb25zdCBjb21iaW5lZFNlbnRlbmNlID0gYFwiJHtjb25jZXNzaW9uLnRleHR9ICR7ZXZpZGVuY2UudGV4dH1cImA7XG4gICAgY29uc3QgZGVsdGFzOiBSZWNvcmQ8U3Rha2Vob2xkZXJJZCwgbnVtYmVyPiA9IHtcbiAgICAgIHZhbmNlOiAwLFxuICAgICAgbW9yYWxlczogMCxcbiAgICAgIGNoZW46IDAsXG4gICAgICBva2Fmb3I6IDAsXG4gICAgfTtcblxuICAgIGxldCB2ZXJkaWN0OiAnZ2F2ZWwnIHwgJ3BhcnRpYWwnIHwgJ3B1c2hiYWNrJztcbiAgICBsZXQgdmVyZGljdEtpY2tlcjogc3RyaW5nO1xuICAgIGxldCB2ZXJkaWN0VGl0bGU6IHN0cmluZztcbiAgICBsZXQgYW5hbHlzaXM6IHN0cmluZztcbiAgICBsZXQgY3JlZGliaWxpdHlEZWx0YSA9IDA7XG4gICAgbGV0IHNjb3JlRGVsdGEgPSAwO1xuICAgIGxldCBnYXZlbFN0cmlrZSA9IGZhbHNlO1xuXG4gICAgY29uc3QgaXNTdHJvbmdDID0gY29uY2Vzc2lvbi5xdWFsaXR5ID09PSAnc3Ryb25nJztcbiAgICBjb25zdCBpc1N0cm9uZ0UgPSBldmlkZW5jZS5xdWFsaXR5ID09PSAnc3Ryb25nJztcbiAgICBjb25zdCBpc0JyaXR0bGUgPSBjb25jZXNzaW9uLnF1YWxpdHkgPT09ICdicml0dGxlJztcblxuICAgIGlmIChpc1N0cm9uZ0MgJiYgaXNTdHJvbmdFKSB7XG4gICAgICB2ZXJkaWN0ID0gJ2dhdmVsJztcbiAgICAgIHZlcmRpY3RLaWNrZXIgPSAnR2F2ZWwgU3RyaWtlIFx1MjAxNCBDb3VuY2lsIFN1cHBvcnQgU3VyZ2VzJztcbiAgICAgIHZlcmRpY3RUaXRsZSA9ICdCYWxhbmNlZCBDb25jZXNzaW9uICYgUGl2b3QnO1xuICAgICAgYW5hbHlzaXMgPSByb3VuZC5zdHJvbmdGZWVkYmFjaztcbiAgICAgIGdhdmVsU3RyaWtlID0gdHJ1ZTtcbiAgICAgIHRoaXMuZ2F2ZWxDb3VudCArPSAxO1xuICAgICAgc2NvcmVEZWx0YSA9IDMwMDtcblxuICAgICAgLy8gU3Ryb25nIHBlcnN1YXNpdmUgYnJpZWYgc3dpbmdzIHNwZWFrZXIgc3Ryb25nbHkgYW5kIGxpZnRzIHN5bXBhdGhldGljICsgb3RoZXIgdW5kZWNpZGVkIGNvdW5jaWxvcnNcbiAgICAgIGRlbHRhc1tyb3VuZC5zcGVha2VySWRdID0gMjg7XG4gICAgICBmb3IgKGNvbnN0IGlkIG9mIHJvdW5kLnN5bXBhdGhldGljSWRzKSB7XG4gICAgICAgIGRlbHRhc1tpZF0gPSAxNTtcbiAgICAgIH1cbiAgICAgIGZvciAoY29uc3QgaWQgb2YgT2JqZWN0LmtleXMoZGVsdGFzKSBhcyBTdGFrZWhvbGRlcklkW10pIHtcbiAgICAgICAgaWYgKGRlbHRhc1tpZF0gPT09IDApIGRlbHRhc1tpZF0gPSA4O1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoaXNCcml0dGxlKSB7XG4gICAgICB2ZXJkaWN0ID0gJ3B1c2hiYWNrJztcbiAgICAgIHZlcmRpY3RLaWNrZXIgPSAnT3JkZXIhIEJyaXR0bGUgUmhldG9yaWMgUmVqZWN0ZWQnO1xuICAgICAgdmVyZGljdFRpdGxlID0gJ0FsbC1vci1Ob3RoaW5nIEJhY2tmaXJlJztcbiAgICAgIGFuYWx5c2lzID0gYCR7cm91bmQuYnJpdHRsZUZlZWRiYWNrfSAoJHtjb25jZXNzaW9uLmZlZWRiYWNrVGFnfSlgO1xuICAgICAgY3JlZGliaWxpdHlEZWx0YSA9IC0xO1xuICAgICAgc2NvcmVEZWx0YSA9IDA7XG5cbiAgICAgIGRlbHRhc1tyb3VuZC5zcGVha2VySWRdID0gLTE0O1xuICAgICAgZm9yIChjb25zdCBpZCBvZiByb3VuZC5zeW1wYXRoZXRpY0lkcykge1xuICAgICAgICBkZWx0YXNbaWRdID0gLTY7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChpc1N0cm9uZ0MgfHwgaXNTdHJvbmdFKSB7XG4gICAgICB2ZXJkaWN0ID0gJ3BhcnRpYWwnO1xuICAgICAgdmVyZGljdEtpY2tlciA9ICdQYXJ0aWFsIE1vdmVtZW50IFx1MjAxNCBVbmRlY2lkZWQgSG9sZCc7XG4gICAgICB2ZXJkaWN0VGl0bGUgPSBpc1N0cm9uZ0MgPyAnRmFpciBDb25jZXNzaW9uLCBTb2Z0IFBpdm90JyA6ICdHb29kIEV2aWRlbmNlLCBNaXNzZWQgQ29uY2Vzc2lvbic7XG4gICAgICBjb25zdCBkZXRhaWwgPSBpc1N0cm9uZ0MgPyBldmlkZW5jZS5mZWVkYmFja1RhZyA6IGNvbmNlc3Npb24uZmVlZGJhY2tUYWc7XG4gICAgICBhbmFseXNpcyA9IGAke3JvdW5kLnBhcnRpYWxGZWVkYmFja30gTm90ZTogJHtkZXRhaWx9YDtcbiAgICAgIHNjb3JlRGVsdGEgPSAxMjA7XG5cbiAgICAgIGRlbHRhc1tyb3VuZC5zcGVha2VySWRdID0gOTtcbiAgICAgIGZvciAoY29uc3QgaWQgb2Ygcm91bmQuc3ltcGF0aGV0aWNJZHMpIHtcbiAgICAgICAgZGVsdGFzW2lkXSA9IDU7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHZlcmRpY3QgPSAncHVzaGJhY2snO1xuICAgICAgdmVyZGljdEtpY2tlciA9ICdCcmllZiBGYWxscyBGbGF0JztcbiAgICAgIHZlcmRpY3RUaXRsZSA9ICdVbnBlcnN1YXNpdmUgUGFpcmluZyc7XG4gICAgICBhbmFseXNpcyA9IGAke3JvdW5kLndlYWtGZWVkYmFja31gO1xuICAgICAgY3JlZGliaWxpdHlEZWx0YSA9IC0xO1xuICAgICAgc2NvcmVEZWx0YSA9IDI1O1xuXG4gICAgICBkZWx0YXNbcm91bmQuc3BlYWtlcklkXSA9IC0xMDtcbiAgICAgIGZvciAoY29uc3QgaWQgb2Ygcm91bmQuc3ltcGF0aGV0aWNJZHMpIHtcbiAgICAgICAgZGVsdGFzW2lkXSA9IC00O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFwcGx5IGRlbHRhc1xuICAgIGZvciAoY29uc3QgW2lkLCBkZWx0YV0gb2YgT2JqZWN0LmVudHJpZXMoZGVsdGFzKSBhcyBbU3Rha2Vob2xkZXJJZCwgbnVtYmVyXVtdKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zdGFrZWhvbGRlcnNbaWRdO1xuICAgICAgcy5zZW50aW1lbnQgPSBjbGFtcFNlbnRpbWVudChzLnNlbnRpbWVudCArIGRlbHRhKTtcbiAgICAgIHMudGllciA9IHNlbnRpbWVudFRvVGllcihzLnNlbnRpbWVudCk7XG4gICAgfVxuXG4gICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgKyBjcmVkaWJpbGl0eURlbHRhKTtcbiAgICB0aGlzLnNjb3JlICs9IHNjb3JlRGVsdGE7XG5cbiAgICBjb25zdCBvdXRjb21lOiBCcmllZk91dGNvbWUgPSB7XG4gICAgICByb3VuZE51bWJlcjogcm91bmQucm91bmROdW1iZXIsXG4gICAgICBwb2xpY3lUaXRsZTogcm91bmQucG9saWN5VGl0bGUsXG4gICAgICBjb21iaW5lZFNlbnRlbmNlLFxuICAgICAgdmVyZGljdCxcbiAgICAgIHZlcmRpY3RUaXRsZSxcbiAgICAgIHZlcmRpY3RLaWNrZXIsXG4gICAgICBhbmFseXNpcyxcbiAgICAgIGRlbHRhcyxcbiAgICAgIGNyZWRpYmlsaXR5RGVsdGEsXG4gICAgICBzY29yZURlbHRhLFxuICAgICAgZ2F2ZWxTdHJpa2UsXG4gICAgfTtcblxuICAgIHRoaXMubGFzdE91dGNvbWUgPSBvdXRjb21lO1xuICAgIHRoaXMucGhhc2UgPSAnZGVicmllZic7XG4gICAgdGhpcy5lbWl0KCdicmllZlJlc29sdmVkJywgb3V0Y29tZSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnNuYXBzaG90KCkpO1xuICAgIHJldHVybiBvdXRjb21lO1xuICB9XG5cbiAgcHJvY2VlZEFmdGVyRGVicmllZigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnZGVicmllZicpIHJldHVybjtcblxuICAgIC8vIEVhcmx5IGxvc3MgaWYgYWxsIENyZWRpYmlsaXR5IFNlYWxzIGFyZSBsb3N0XG4gICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy5maW5pc2hTZXNzaW9uKCdjcmVkaWJpbGl0eScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgdG8gbmV4dCByb3VuZCBvciBmaW5pc2ggc2Vzc2lvblxuICAgIGlmICh0aGlzLnJvdW5kSW5kZXggKyAxIDwgUE9MSUNZX1JPVU5EUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuYmVnaW5Sb3VuZCh0aGlzLnJvdW5kSW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgYXZnID0gdGhpcy5nZXRBdmdDb25zZW5zdXMoKTtcbiAgICAgIGNvbnN0IHNlYXRzID0gdGhpcy5nZXRDb25zZW5zdXNTZWF0cygpO1xuICAgICAgY29uc3QgcGFzc2VkID0gYXZnID49IDcwIHx8IHNlYXRzID49IDM7XG4gICAgICB0aGlzLmZpbmlzaFNlc3Npb24ocGFzc2VkID8gJ2NvbnNlbnN1cycgOiAnZGVhZGxvY2snKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFNlc3Npb24ocmVhc29uOiAnY29uc2Vuc3VzJyB8ICdkZWFkbG9jaycgfCAnY3JlZGliaWxpdHknKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuZW5kUmVhc29uID0gcmVhc29uO1xuICAgIHRoaXMud29uID0gcmVhc29uID09PSAnY29uc2Vuc3VzJztcbiAgICBpZiAodGhpcy53b24pIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gdGhpcy5saXZlcyAqIDEwMCArIHRoaXMuZ2V0QXZnQ29uc2Vuc3VzKCkgKiA1O1xuICAgIH1cbiAgICBjb25zdCBzbmFwID0gdGhpcy5zbmFwc2hvdCgpO1xuICAgIHRoaXMuZW1pdCgnc2Vzc2lvbkVuZGVkJywgc25hcCwgcmVhc29uKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHNuYXApO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDaGFtYmVyQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IE5lZ290aWF0aW9uRW5naW5lIH0gZnJvbSAnLi4vc3RhdGUnO1xuaW1wb3J0IHR5cGUgeyBCcmllZkNhcmQsIEJyaWVmT3V0Y29tZSwgR2FtZVNuYXBzaG90LCBQb2xpY3lSb3VuZCwgU3Rha2Vob2xkZXJJZCwgVHdpc3RFdmVudCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIERlc2tVSSB7XG4gIHByaXZhdGUgcmVhZG9ubHkgZW5naW5lOiBOZWdvdGlhdGlvbkVuZ2luZTtcbiAgcHJpdmF0ZSByZWFkb25seSBhdWRpbzogQ2hhbWJlckF1ZGlvO1xuXG4gIC8vIEhVRFxuICBwcml2YXRlIHJlYWRvbmx5IHRvcEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtaHVkJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZFJvdW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb3VuZCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRQb2xpY3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBvbGljeScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRDb25zZW5zdXNGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jb25zZW5zdXMtZmlsbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRDb25zZW5zdXNWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNvbnNlbnN1cy12YWwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHNlYWxEb3RzID0gW1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWFsLTAnKSEsXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlYWwtMScpISxcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VhbC0yJykhLFxuICBdO1xuXG4gIC8vIERlc2tcbiAgcHJpdmF0ZSByZWFkb25seSBkZXNrQXJlYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXNrLWFyZWEnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgb2JqZWN0aW9uU3BlYWtlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYmplY3Rpb24tc3BlYWtlcicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBvYmplY3Rpb25RdW90ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYmplY3Rpb24tcXVvdGUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgY29uY2Vzc2lvbkxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2Vzc2lvbi1saXN0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGV2aWRlbmNlTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmlkZW5jZS1saXN0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJyaWVmUHJldmlld1RleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnJpZWYtcHJldmlldy10ZXh0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkRlbGl2ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRlbGl2ZXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBNb2RhbHNcbiAgcHJpdmF0ZSByZWFkb25seSBtb2RhbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRpdGxlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgbW9kYWxUd2lzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC10d2lzdCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSB0d2lzdEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0d2lzdC1raWNrZXInKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdHdpc3RUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0d2lzdC10aXRsZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSB0d2lzdERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHdpc3QtZGVzYycpITtcbiAgcHJpdmF0ZSByZWFkb25seSB0d2lzdEltcGFjdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHdpc3QtaW1wYWN0cycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5Ud2lzdENvbnRpbnVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10d2lzdC1jb250aW51ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgbW9kYWxEZWJyaWVmID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWRlYnJpZWYnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZGVicmllZktpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWJyaWVmLWtpY2tlcicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBkZWJyaWVmVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVicmllZi10aXRsZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBkZWJyaWVmUXVvdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVicmllZi1xdW90ZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBkZWJyaWVmQW5hbHlzaXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVicmllZi1hbmFseXNpcycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBkZWJyaWVmSW1wYWN0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWJyaWVmLWltcGFjdHMnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuRGVicmllZk5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRlYnJpZWYtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgbW9kYWxTdW1tYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXN1bW1hcnknKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3VtbWFyeUtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWtpY2tlcicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzdW1tYXJ5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS10aXRsZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzdW1tYXJ5RGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWRlc2MnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3RhdENvbnNlbnN1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWNvbnNlbnN1cycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzdGF0R2F2ZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1nYXZlbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzdGF0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zY29yZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzdW1tYXJ5Q291bmNpbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWNvdW5jaWwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuUGxheUFnYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzY2VuZVJlYWR5ID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoZW5naW5lOiBOZWdvdGlhdGlvbkVuZ2luZSwgYXVkaW86IENoYW1iZXJBdWRpbykge1xuICAgIHRoaXMuZW5naW5lID0gZW5naW5lO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcblxuICAgIHRoaXMuYmluZERvbUV2ZW50cygpO1xuICAgIHRoaXMuYmluZEVuZ2luZUV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gIH1cblxuICBwdWJsaWMgbWFya1NjZW5lUmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5zY2VuZVJlYWR5ID0gdHJ1ZTtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdUYWtlIFlvdXIgU2VhdCc7XG4gIH1cblxuICBwcml2YXRlIGJpbmREb21FdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRHYW1lID0gKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lUmVhZHkpIHJldHVybjtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDYXJkKCk7XG4gICAgICB0aGlzLm1vZGFsVGl0bGUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm1vZGFsU3VtbWFyeS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZW5naW5lLnN0YXJ0U2Vzc2lvbigpO1xuICAgIH07XG5cbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgc3RhcnRHYW1lKTtcbiAgICB0aGlzLmJ0blBsYXlBZ2Fpbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0R2FtZSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Ud2lzdENvbnRpbnVlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2FyZCgpO1xuICAgICAgdGhpcy5tb2RhbFR3aXN0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbmdpbmUuYWNrbm93bGVkZ2VUd2lzdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5EZWxpdmVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbmdpbmUuZGVsaXZlckJyaWVmKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkRlYnJpZWZOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2FyZCgpO1xuICAgICAgdGhpcy5tb2RhbERlYnJpZWYuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVuZ2luZS5wcm9jZWVkQWZ0ZXJEZWJyaWVmKCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgZGlwbG9tYWN5IHNwZWVkXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuZW5naW5lLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgaWYgKHRoaXMuc2NlbmVSZWFkeSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBzdGFydEdhbWUoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5lbmdpbmUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKHRoaXMuZW5naW5lLnBoYXNlID09PSAndHdpc3QnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYnRuVHdpc3RDb250aW51ZS5jbGljaygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmVuZ2luZS5waGFzZSA9PT0gJ2RlYnJpZWYnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYnRuRGVicmllZk5leHQuY2xpY2soKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5lbmdpbmUucGhhc2UgPT09ICdjcmFmdGluZycpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnMScgfHwgZS5rZXkgPT09ICcyJyB8fCBlLmtleSA9PT0gJzMnKSB7XG4gICAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGUua2V5KSAtIDE7XG4gICAgICAgICAgY29uc3QgY2FyZCA9IHRoaXMuZW5naW5lLmN1cnJlbnRDb25jZXNzaW9uc1tpZHhdO1xuICAgICAgICAgIGlmIChjYXJkKSB7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDYXJkKCk7XG4gICAgICAgICAgICB0aGlzLmVuZ2luZS5zZWxlY3RDb25jZXNzaW9uKGNhcmQuaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAncScgfHwgZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ3cnIHx8IGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdlJykge1xuICAgICAgICAgIGNvbnN0IG1hcDogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHsgcTogMCwgdzogMSwgZTogMiB9O1xuICAgICAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmVuZ2luZS5jdXJyZW50RXZpZGVuY2VzW21hcFtlLmtleS50b0xvd2VyQ2FzZSgpXV07XG4gICAgICAgICAgaWYgKGNhcmQpIHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUNhcmQoKTtcbiAgICAgICAgICAgIHRoaXMuZW5naW5lLnNlbGVjdEV2aWRlbmNlKGNhcmQuaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJyAmJiAhdGhpcy5idG5EZWxpdmVyLmRpc2FibGVkKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuZW5naW5lLmRlbGl2ZXJCcmllZigpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFbmdpbmVFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5lbmdpbmUub24oJ3N0YXRlQ2hhbmdlZCcsIChzbmFwKSA9PiB0aGlzLnJlbmRlckh1ZChzbmFwKSk7XG4gICAgdGhpcy5lbmdpbmUub24oJ3JvdW5kUmVhZHknLCAocm91bmQsIGNvbmNlc3Npb25zLCBldmlkZW5jZXMpID0+XG4gICAgICB0aGlzLnJlbmRlckNyYWZ0aW5nUm91bmQocm91bmQsIGNvbmNlc3Npb25zLCBldmlkZW5jZXMpXG4gICAgKTtcbiAgICB0aGlzLmVuZ2luZS5vbignc2VsZWN0aW9uQ2hhbmdlZCcsIChjb25jZXNzaW9uLCBldmlkZW5jZSkgPT5cbiAgICAgIHRoaXMucmVuZGVyU2VsZWN0aW9uKGNvbmNlc3Npb24sIGV2aWRlbmNlKVxuICAgICk7XG4gICAgdGhpcy5lbmdpbmUub24oJ3R3aXN0VHJpZ2dlcmVkJywgKHR3aXN0LCBkZWx0YXMpID0+IHRoaXMucmVuZGVyVHdpc3QodHdpc3QsIGRlbHRhcykpO1xuICAgIHRoaXMuZW5naW5lLm9uKCdicmllZlJlc29sdmVkJywgKG91dGNvbWUpID0+IHRoaXMucmVuZGVyRGVicmllZihvdXRjb21lKSk7XG4gICAgdGhpcy5lbmdpbmUub24oJ3Nlc3Npb25FbmRlZCcsIChzbmFwLCByZWFzb24pID0+IHRoaXMucmVuZGVyU3VtbWFyeShzbmFwLCByZWFzb24pKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ011dGVkJyA6ICdTb3VuZCBPbic7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZChzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBpbkdhbWUgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpbkdhbWUpO1xuXG4gICAgaWYgKCFpbkdhbWUpIHtcbiAgICAgIHRoaXMuZGVza0FyZWEuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgcm91bmQgPSB0aGlzLmVuZ2luZS5jdXJyZW50Um91bmQ7XG4gICAgdGhpcy5odWRSb3VuZC50ZXh0Q29udGVudCA9IGBSb3VuZCAke3JvdW5kLnJvdW5kTnVtYmVyfSAvICR7c25hcC50b3RhbFJvdW5kc31gO1xuICAgIHRoaXMuaHVkUG9saWN5LnRleHRDb250ZW50ID0gcm91bmQucG9saWN5VGl0bGU7XG4gICAgdGhpcy5odWRDb25zZW5zdXNGaWxsLnN0eWxlLndpZHRoID0gYCR7c25hcC5hdmdDb25zZW5zdXN9JWA7XG4gICAgdGhpcy5odWRDb25zZW5zdXNWYWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLmF2Z0NvbnNlbnN1c30lYDtcblxuICAgIHRoaXMuc2VhbERvdHMuZm9yRWFjaCgoZG90LCBpZHgpID0+IHtcbiAgICAgIGRvdC5jbGFzc0xpc3QudG9nZ2xlKCdsb3N0JywgaWR4ID49IHNuYXAubGl2ZXMpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUd2lzdCh0d2lzdDogVHdpc3RFdmVudCwgZGVsdGFzOiBQYXJ0aWFsPFJlY29yZDxTdGFrZWhvbGRlcklkLCBudW1iZXI+Pik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheU5ld3NGbGFzaCgpO1xuICAgIHRoaXMuZGVza0FyZWEuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbERlYnJpZWYuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbFR3aXN0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy50d2lzdEtpY2tlci50ZXh0Q29udGVudCA9IHR3aXN0LmtpY2tlcjtcbiAgICB0aGlzLnR3aXN0VGl0bGUudGV4dENvbnRlbnQgPSB0d2lzdC50aXRsZTtcbiAgICB0aGlzLnR3aXN0RGVzYy50ZXh0Q29udGVudCA9IHR3aXN0LmRlc2NyaXB0aW9uO1xuXG4gICAgdGhpcy50d2lzdEltcGFjdHMuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBbaWQsIGRlbHRhXSBvZiBPYmplY3QuZW50cmllcyhkZWx0YXMpIGFzIFtTdGFrZWhvbGRlcklkLCBudW1iZXJdW10pIHtcbiAgICAgIGlmICghZGVsdGEpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLmVuZ2luZS5zdGFrZWhvbGRlcnNbaWRdO1xuICAgICAgY29uc3QgcGlsbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHBpbGwuY2xhc3NOYW1lID0gYGltcGFjdC1waWxsICR7ZGVsdGEgPiAwID8gJ3BvcycgOiAnbmVnJ31gO1xuICAgICAgcGlsbC50ZXh0Q29udGVudCA9IGAke3N0Lm5hbWV9ICR7ZGVsdGEgPiAwID8gJysnIDogJyd9JHtkZWx0YX0lYDtcbiAgICAgIHRoaXMudHdpc3RJbXBhY3RzLmFwcGVuZENoaWxkKHBpbGwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ3JhZnRpbmdSb3VuZChcbiAgICByb3VuZDogUG9saWN5Um91bmQsXG4gICAgY29uY2Vzc2lvbnM6IEJyaWVmQ2FyZFtdLFxuICAgIGV2aWRlbmNlczogQnJpZWZDYXJkW11cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFR3aXN0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxEZWJyaWVmLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZGVza0FyZWEuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCBzcGVha2VyID0gdGhpcy5lbmdpbmUuc3Rha2Vob2xkZXJzW3JvdW5kLnNwZWFrZXJJZF07XG4gICAgdGhpcy5vYmplY3Rpb25TcGVha2VyLnRleHRDb250ZW50ID0gYCR7c3BlYWtlci5uYW1lfSBcdTIwMjIgJHtzcGVha2VyLnJvbGV9YDtcbiAgICB0aGlzLm9iamVjdGlvblF1b3RlLnRleHRDb250ZW50ID0gcm91bmQub2JqZWN0aW9uO1xuXG4gICAgdGhpcy5jb25jZXNzaW9uTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBjb25jZXNzaW9ucy5mb3JFYWNoKChjYXJkLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnJpZWYtY2FyZCc7XG4gICAgICBidG4uZGF0YXNldC5jYXJkSWQgPSBjYXJkLmlkO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImNhcmQta2V5XCI+JHtpZHggKyAxfTwvc3Bhbj48c3Bhbj4ke2NhcmQudGV4dH08L3NwYW4+YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2FyZCgpO1xuICAgICAgICB0aGlzLmVuZ2luZS5zZWxlY3RDb25jZXNzaW9uKGNhcmQuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmNvbmNlc3Npb25MaXN0LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG5cbiAgICBjb25zdCBldktleXMgPSBbJ1EnLCAnVycsICdFJ107XG4gICAgdGhpcy5ldmlkZW5jZUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZXZpZGVuY2VzLmZvckVhY2goKGNhcmQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdicmllZi1jYXJkJztcbiAgICAgIGJ0bi5kYXRhc2V0LmNhcmRJZCA9IGNhcmQuaWQ7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwiY2FyZC1rZXlcIj4ke2V2S2V5c1tpZHhdfTwvc3Bhbj48c3Bhbj4ke2NhcmQudGV4dH08L3NwYW4+YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2FyZCgpO1xuICAgICAgICB0aGlzLmVuZ2luZS5zZWxlY3RFdmlkZW5jZShjYXJkLmlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5ldmlkZW5jZUxpc3QuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVuZGVyU2VsZWN0aW9uKG51bGwsIG51bGwpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTZWxlY3Rpb24oY29uY2Vzc2lvbjogQnJpZWZDYXJkIHwgbnVsbCwgZXZpZGVuY2U6IEJyaWVmQ2FyZCB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlc3Npb25MaXN0LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuYnJpZWYtY2FyZCcpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgYnRuLmRhdGFzZXQuY2FyZElkID09PSBjb25jZXNzaW9uPy5pZCk7XG4gICAgfSk7XG4gICAgdGhpcy5ldmlkZW5jZUxpc3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5icmllZi1jYXJkJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBidG4uZGF0YXNldC5jYXJkSWQgPT09IGV2aWRlbmNlPy5pZCk7XG4gICAgfSk7XG5cbiAgICBpZiAoIWNvbmNlc3Npb24gJiYgIWV2aWRlbmNlKSB7XG4gICAgICB0aGlzLmJyaWVmUHJldmlld1RleHQuaW5uZXJIVE1MID1cbiAgICAgICAgJzxzcGFuIGNsYXNzPVwicHJldmlldy1wbGFjZWhvbGRlclwiPlNlbGVjdCAxIENvbmNlc3Npb24gQ2xhdXNlIGFuZCAxIENvdW50ZXItRXZpZGVuY2UgY2FyZCB0byBhc3NlbWJsZSB5b3VyIGJyaWVmXHUyMDI2PC9zcGFuPic7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGNIdG1sID0gY29uY2Vzc2lvblxuICAgICAgICA/IGA8c3BhbiBjbGFzcz1cInByZXZpZXctY29uY2Vzc2lvblwiPlwiJHtjb25jZXNzaW9uLnRleHR9PC9zcGFuPmBcbiAgICAgICAgOiAnPHNwYW4gY2xhc3M9XCJwcmV2aWV3LXBsYWNlaG9sZGVyXCI+XCJbQ2hvb3NlIENvbmNlc3Npb24gQ2xhdXNlXSw8L3NwYW4+JztcbiAgICAgIGNvbnN0IGVIdG1sID0gZXZpZGVuY2VcbiAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJwcmV2aWV3LWV2aWRlbmNlXCI+JHtldmlkZW5jZS50ZXh0fVwiPC9zcGFuPmBcbiAgICAgICAgOiAnPHNwYW4gY2xhc3M9XCJwcmV2aWV3LXBsYWNlaG9sZGVyXCI+W0Nob29zZSBDb3VudGVyLUV2aWRlbmNlXVwiPC9zcGFuPic7XG4gICAgICB0aGlzLmJyaWVmUHJldmlld1RleHQuaW5uZXJIVE1MID0gYCR7Y0h0bWx9ICR7ZUh0bWx9YDtcbiAgICB9XG5cbiAgICB0aGlzLmJ0bkRlbGl2ZXIuZGlzYWJsZWQgPSAhKGNvbmNlc3Npb24gJiYgZXZpZGVuY2UpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEZWJyaWVmKG91dGNvbWU6IEJyaWVmT3V0Y29tZSk6IHZvaWQge1xuICAgIHRoaXMuZGVza0FyZWEuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICBpZiAob3V0Y29tZS5nYXZlbFN0cmlrZSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5R2F2ZWwoKTtcbiAgICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHRoaXMuYXVkaW8ucGxheVNoaWZ0VXAoKSwgMTYwKTtcbiAgICB9IGVsc2UgaWYgKG91dGNvbWUudmVyZGljdCA9PT0gJ3B1c2hiYWNrJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2hpZnREb3duKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNoaWZ0VXAoKTtcbiAgICB9XG5cbiAgICB0aGlzLmRlYnJpZWZLaWNrZXIudGV4dENvbnRlbnQgPSBvdXRjb21lLnZlcmRpY3RLaWNrZXI7XG4gICAgdGhpcy5kZWJyaWVmVGl0bGUudGV4dENvbnRlbnQgPSBvdXRjb21lLnZlcmRpY3RUaXRsZTtcbiAgICB0aGlzLmRlYnJpZWZRdW90ZS50ZXh0Q29udGVudCA9IG91dGNvbWUuY29tYmluZWRTZW50ZW5jZTtcbiAgICB0aGlzLmRlYnJpZWZBbmFseXNpcy50ZXh0Q29udGVudCA9IG91dGNvbWUuYW5hbHlzaXM7XG5cbiAgICB0aGlzLmRlYnJpZWZJbXBhY3RzLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgW2lkLCBkZWx0YV0gb2YgT2JqZWN0LmVudHJpZXMob3V0Y29tZS5kZWx0YXMpIGFzIFtTdGFrZWhvbGRlcklkLCBudW1iZXJdW10pIHtcbiAgICAgIGlmICghZGVsdGEpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLmVuZ2luZS5zdGFrZWhvbGRlcnNbaWRdO1xuICAgICAgY29uc3QgcGlsbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHBpbGwuY2xhc3NOYW1lID0gYGltcGFjdC1waWxsICR7ZGVsdGEgPiAwID8gJ3BvcycgOiAnbmVnJ31gO1xuICAgICAgcGlsbC50ZXh0Q29udGVudCA9IGAke3N0Lm5hbWV9ICR7ZGVsdGEgPiAwID8gJysnIDogJyd9JHtkZWx0YX0lYDtcbiAgICAgIHRoaXMuZGVicmllZkltcGFjdHMuYXBwZW5kQ2hpbGQocGlsbCk7XG4gICAgfVxuICAgIGlmIChvdXRjb21lLmNyZWRpYmlsaXR5RGVsdGEgPCAwKSB7XG4gICAgICBjb25zdCBwaWxsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgcGlsbC5jbGFzc05hbWUgPSAnaW1wYWN0LXBpbGwgbmVnJztcbiAgICAgIHBpbGwudGV4dENvbnRlbnQgPSBgQ3JlZGliaWxpdHkgJHtvdXRjb21lLmNyZWRpYmlsaXR5RGVsdGF9IFNlYWxgO1xuICAgICAgdGhpcy5kZWJyaWVmSW1wYWN0cy5hcHBlbmRDaGlsZChwaWxsKTtcbiAgICB9XG5cbiAgICBjb25zdCBpc0xhc3QgPVxuICAgICAgdGhpcy5lbmdpbmUubGl2ZXMgPD0gMCB8fCB0aGlzLmVuZ2luZS5yb3VuZEluZGV4ICsgMSA+PSB0aGlzLmVuZ2luZS5zbmFwc2hvdCgpLnRvdGFsUm91bmRzO1xuICAgIHRoaXMuYnRuRGVicmllZk5leHQudGV4dENvbnRlbnQgPSBpc0xhc3QgPyAnVmlldyBGaW5hbCBUcmVhdHknIDogJ05leHQgUG9saWN5IFJvdW5kJztcblxuICAgIC8vIFNob3J0IGRlbGF5IHdoZW4gYSBnYXZlbCBzdHJpa2UgaGFwcGVucyBzbyB0aGUgcGxheWVyIHNlZXMgdGhlIGRyYW1hdGljIHRhYmxlIGZsYXNoIGZpcnN0IVxuICAgIGNvbnN0IGRlbGF5TXMgPSBvdXRjb21lLmdhdmVsU3RyaWtlID8gNjIwIDogMjgwO1xuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmICh0aGlzLmVuZ2luZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmVuZ2luZS5waGFzZSA9PT0gJ2RlYnJpZWYnKSB7XG4gICAgICAgIHRoaXMubW9kYWxEZWJyaWVmLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH0sIGRlbGF5TXMpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdW1tYXJ5KFxuICAgIHNuYXA6IEdhbWVTbmFwc2hvdCxcbiAgICByZWFzb246ICdjb25zZW5zdXMnIHwgJ2RlYWRsb2NrJyB8ICdjcmVkaWJpbGl0eSdcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbERlYnJpZWYuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbFR3aXN0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZGVza0FyZWEuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbFN1bW1hcnkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBpZiAocmVhc29uID09PSAnY29uc2Vuc3VzJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VmljdG9yeSgpO1xuICAgICAgdGhpcy5zdW1tYXJ5S2lja2VyLnRleHRDb250ZW50ID0gJ1RyZWF0eSBSYXRpZmllZCBcdTIwMTQgQ29uc2Vuc3VzIEFjaGlldmVkJztcbiAgICAgIHRoaXMuc3VtbWFyeVRpdGxlLnRleHRDb250ZW50ID0gJ0NvdW5jaWwgQWNjb3JkIFNpZ25lZCc7XG4gICAgICB0aGlzLnN1bW1hcnlEZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1lvdXIgYmFsYW5jZWQgY29uY2Vzc2lvbnMgYW5kIGV2aWRlbmNlLWJhY2tlZCBwaXZvdHMgYnJpZGdlZCByaXZhbCBmYWN0aW9ucyBhbmQgY2FycmllZCB0aGUgbXVuaWNpcGFsIHRyZWF0eSBhY3Jvc3MgdGhlIHRocmVzaG9sZC4nO1xuICAgIH0gZWxzZSBpZiAocmVhc29uID09PSAnY3JlZGliaWxpdHknKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTaGlmdERvd24oKTtcbiAgICAgIHRoaXMuc3VtbWFyeUtpY2tlci50ZXh0Q29udGVudCA9ICdWb3RlIG9mIE5vIENvbmZpZGVuY2UnO1xuICAgICAgdGhpcy5zdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSAnQ3JlZGliaWxpdHkgRXhoYXVzdGVkJztcbiAgICAgIHRoaXMuc3VtbWFyeURlc2MudGV4dENvbnRlbnQgPVxuICAgICAgICAnQnJpdHRsZSBhbGwtb3Itbm90aGluZyByaGV0b3JpYyBlcm9kZWQgdHJ1c3QgYXQgdGhlIHRhYmxlIGJlZm9yZSB0aGUgZmluYWwgdm90ZS4gQWNrbm93bGVkZ2UgbGVnaXRpbWF0ZSBjb25jZXJucyBmaXJzdCwgdGhlbiBwaXZvdCB3aXRoIHByb29mLic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNoaWZ0RG93bigpO1xuICAgICAgdGhpcy5zdW1tYXJ5S2lja2VyLnRleHRDb250ZW50ID0gJ0NvdW5jaWwgRGVhZGxvY2tlZCc7XG4gICAgICB0aGlzLnN1bW1hcnlUaXRsZS50ZXh0Q29udGVudCA9ICdTaG9ydCBvZiBDb25zZW5zdXMnO1xuICAgICAgdGhpcy5zdW1tYXJ5RGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgICdUaGUgc2Vzc2lvbiBlbmRlZCBiZWxvdyB0aGUgNzAlIGNvbnNlbnN1cyB0aHJlc2hvbGQuIFNoYXJwZW4geW91ciBjb25jZXNzaW9uLWFuZC1waXZvdCBwYWlyaW5ncyB0byBzd2F5IHVuZGVjaWRlZCBjb3VuY2lsb3JzLic7XG4gICAgfVxuXG4gICAgdGhpcy5zdGF0Q29uc2Vuc3VzLnRleHRDb250ZW50ID0gYCR7c25hcC5hdmdDb25zZW5zdXN9JWA7XG4gICAgdGhpcy5zdGF0R2F2ZWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLmdhdmVsQ291bnR9IC8gJHtzbmFwLnRvdGFsUm91bmRzfWA7XG4gICAgdGhpcy5zdGF0U2NvcmUudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNjb3JlfWA7XG5cbiAgICB0aGlzLnN1bW1hcnlDb3VuY2lsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3Qgc3Qgb2YgT2JqZWN0LnZhbHVlcyh0aGlzLmVuZ2luZS5zdGFrZWhvbGRlcnMpKSB7XG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5jbGFzc05hbWUgPSAnc3VtbWFyeS1tZW1iZXInO1xuICAgICAgcm93LmlubmVySFRNTCA9IGA8c3Bhbj48c3Ryb25nPiR7c3QubmFtZX08L3N0cm9uZz4gKCR7c3Quc2VudGltZW50fSUpPC9zcGFuPjxzcGFuIGNsYXNzPVwidGllci1iYWRnZSB0aWVyLSR7c3QudGllcn1cIj4ke3N0LnRpZXJ9PC9zcGFuPmA7XG4gICAgICB0aGlzLnN1bW1hcnlDb3VuY2lsLmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUUsR0FBSSxTQUFRLFFBQVEsR0FBRyxFQUFFLEtBQUssUUFBUTtBQUFBLFlBQ2hFLFNBQVEsUUFBUSxHQUFHLElBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxHQUFHLFFBQVE7QUFFM0QsZUFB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Y0FBYyxHQUFHLFNBQVMseUNBQXlDLEdBQUcsSUFBSSxLQUFLLEdBQUcsSUFBSTtBQUM5SCxhQUFLLGVBQWUsWUFBWSxHQUFHO0FBQUEsTUFDckM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FSN1dBLGlCQUFlLFlBQTJCO0FBRXhDLFFBQUksU0FBUyxPQUFPLE9BQU87QUFDekIsVUFBSTtBQUNGLGNBQU0sU0FBUyxNQUFNO0FBQUEsTUFDdkIsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsVUFBTSxTQUFTLElBQUksa0JBQWtCO0FBQ3JDLFVBQU0sUUFBUSxJQUFJLGFBQWE7QUFDL0IsVUFBTSxLQUFLLElBQUksT0FBTyxRQUFRLEtBQUs7QUFDbkMsVUFBTSxlQUFlLElBQUksYUFBYTtBQUV0QyxpQkFBYSxnQkFBZ0IsUUFBUSxNQUFNO0FBQ3pDLFNBQUcsZUFBZTtBQUFBLElBQ3BCLENBQUM7QUFFRCxVQUFNLE9BQU8sSUFBSSxlQUFBQyxRQUFPLEtBQUs7QUFBQSxNQUMzQixNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLE9BQU8sT0FBTztBQUFBLE1BQ2QsUUFBUSxPQUFPO0FBQUEsTUFDZixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFlBQVk7QUFBQSxJQUN0QixDQUFDO0FBR0QsU0FBSyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxVQUFVO0FBQzNELFlBQU0sZUFBZTtBQUFBLElBQ3ZCLENBQUM7QUFHRCxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGVBQU8sT0FBTyxTQUFTO0FBQUEsTUFDekI7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsZUFBSyxLQUFLLFlBQVksSUFBSSxJQUFJLElBQUksUUFBUSxNQUFNO0FBQUEsUUFDbEQ7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sYUFBSyxNQUFNLE1BQU0sY0FBYztBQUFBLE1BQ2pDO0FBQUEsTUFDQSxTQUFTO0FBQ1AsYUFBSyxNQUFNLE9BQU8sY0FBYztBQUFBLE1BQ2xDO0FBQUEsTUFDQSxrQkFBa0I7QUFDaEIsZUFBTyxhQUFhO0FBQUEsTUFDdEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
