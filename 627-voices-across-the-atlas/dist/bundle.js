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

  // ../tmp/pf-build-phaser-shim-gQUMpG/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-gQUMpG/phaser-global-shim.cjs"(exports, module) {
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
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/events.ts
  var gameEvents = new eventemitter3_default();

  // src/audio.ts
  var TRACKS = {
    bgm: "assets/audio/library_ambience.mp3",
    page_turn: "assets/audio/page_turn.wav",
    quill_scratch: "assets/audio/quill_scratch.wav",
    dossier_unseal: "assets/audio/dossier_unseal.wav",
    pin_chime: "assets/audio/pin_chime.wav",
    tapestry_unfurl: "assets/audio/tapestry_unfurl.wav",
    misread_note: "assets/audio/misread_note.wav"
  };
  var AtlasAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    quillTimer = null;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "voices_atlas_muted",
        defaultSfxMinGapMs: 60
      });
      gameEvents.on("audio:sfx", (name) => {
        this.playSfx(name);
      });
    }
    async unlockAndStart() {
      this.manager.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.manager.load(TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 1200 });
        this.scheduleAmbientQuill();
      }
    }
    playSfx(name) {
      if (!this.loaded) return;
      const volumeMap = {
        page_turn: 0.65,
        quill_scratch: 0.38,
        dossier_unseal: 0.6,
        pin_chime: 0.75,
        tapestry_unfurl: 0.82,
        misread_note: 0.6
      };
      this.manager.playSfx(name, {
        volume: volumeMap[name] ?? 0.65,
        jitter: name === "page_turn" || name === "quill_scratch" ? 0.06 : 0.02
      });
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    scheduleAmbientQuill() {
      if (this.quillTimer !== null) return;
      const loop = () => {
        const delay = 14e3 + Math.random() * 14e3;
        this.quillTimer = window.setTimeout(() => {
          if (!this.manager.isMuted() && document.visibilityState === "visible") {
            this.manager.playSfx("quill_scratch", { volume: 0.16, jitter: 0.08 });
          }
          loop();
        }, delay);
      };
      loop();
    }
    dispose() {
      if (this.quillTimer !== null) {
        window.clearTimeout(this.quillTimer);
        this.quillTimer = null;
      }
      this.manager.dispose();
    }
  };

  // src/data/stories.ts
  var REGIONS = [
    {
      id: "americas",
      name: "The Americas",
      tapestryKey: "tapestry_americas",
      tapestryTitle: "Tapestry of Woven Memory",
      tapestrySubtitle: "The Americas \u2014 Knotted Records & Rooted Diasporas",
      tapestryX: 0.275,
      tapestryY: 0.54,
      tapestryScale: 0.54,
      themeSummary: "Indigenous record-keeping, colonial land shifts, and immigrant cultural endurance.",
      accentColor: 14256694
    },
    {
      id: "europe",
      name: "Europe",
      tapestryKey: "tapestry_europe",
      tapestryTitle: "Tapestry of Bells & Thresholds",
      tapestrySubtitle: "Europe \u2014 Industrial Transitions & Borderland Kinship",
      tapestryX: 0.52,
      tapestryY: 0.23,
      tapestryScale: 0.44,
      themeSummary: "Industrial labor dignity, shifting borders, and enduring folk hospitality.",
      accentColor: 4943784
    },
    {
      id: "africa",
      name: "Africa",
      tapestryKey: "tapestry_africa",
      tapestryTitle: "Tapestry of the Spoken Canopy",
      tapestrySubtitle: "Africa \u2014 Oral Jurisprudence & Ceremonial Presence",
      tapestryX: 0.535,
      tapestryY: 0.65,
      tapestryScale: 0.5,
      themeSummary: "Proverbial oral testimony under colonial rule and hospitality amid urban speed.",
      accentColor: 3902554
    },
    {
      id: "asia",
      name: "Asia",
      tapestryKey: "tapestry_asia",
      tapestryTitle: "Tapestry of Gold & Monsoon",
      tapestrySubtitle: "Asia \u2014 Craftsmanship in Transition & Parted Thresholds",
      tapestryX: 0.77,
      tapestryY: 0.34,
      tapestryScale: 0.52,
      themeSummary: "Artisan grace in an age of steam and poetic remembrance across newly drawn borders.",
      accentColor: 12732475
    }
  ];
  var STORIES = [
    // ===================== AMERICAS =====================
    {
      id: "americas_ledger",
      regionId: "americas",
      title: "The Salt-Glass Ledger",
      author: "Marisol Valenzuela",
      era: "1894",
      setting: "Andean Highlands",
      historicalForce: "Colonialism & Oral Tradition",
      mapX: 0.3,
      mapY: 0.69,
      excerpt: [
        'When the railway surveyor spread his linen deed across the stone wall, the district clerk dipped a steel nib and pointed to the blank line beside Do\xF1a Cayetana\u2019s name. "Just a cross, grandmother," he murmured, glancing at the impatient engineers. "A mark is all the tribunal needs to close the boundary."',
        "Cayetana did not touch the pen. From her shawl she drew a braided length of indigo alpaca cord knotted at seven uneven intervals, pressed its dampened fringe into the inkwell, and laid the dark cord straight across the surveyor\u2019s margin."
      ],
      pivotalMoment: 'Why does Cayetana lay the inked, knotted indigo cord across the deed instead of drawing an "X" with the clerk\u2019s pen?',
      dossiers: [
        {
          category: "customs",
          label: "Customs",
          title: "Knotted-Cord Record Keeping",
          body: "Across the high Andes, elders preserved lineage, tribute, and pasture boundaries in knotted dyed cords long before paper deeds arrived. Each knot spacing encoded a specific terrace, irrigation turn, or ancestral agreement."
        },
        {
          category: "idioms",
          label: "Idioms",
          title: '"A Mark Without Memory"',
          body: 'Highland villagers used the phrase "a mark without memory" for the hasty X forced onto illiterate tenants by outside clerks\u2014a symbol that erased the history of how land was shared and tended.'
        },
        {
          category: "historical_shifts",
          label: "Historical Shifts",
          title: "1890s Highland Railway Enclosures",
          body: 'Late nineteenth-century mineral railways redrew communal pastures into private corridors. Paper tribunals often treated an "X" as full surrender of customary water and grazing rights.'
        }
      ],
      choices: [
        {
          id: "a",
          text: "She is demonstrating that she cannot hold a steel pen and hopes the clerk will forgive her clumsiness.",
          isCorrect: false,
          consequenceTitle: "The Dismissed Testimony",
          consequenceScene: 'Mistaking her gesture for helplessness, the clerk gently lifts the cord aside, wraps his fingers around her wrist, and guides her hand into a trembling "X." By autumn, the seven terraced pastures encoded in her knots are fenced off for coal depots.',
          curatorNote: 'Reading the cord as mere inability overlooks both the Andean knotted-cord archival tradition (Customs) and the villagers\u2019 distrust of an "X" (Idioms).'
        },
        {
          id: "b",
          text: 'She is asserting an older, precise archival record of communal boundaries rather than surrendering them to a blank "X."',
          isCorrect: true,
          insightTitle: "Two Archives Collide",
          insightExplanation: 'By laying her seven-knotted cord directly across the surveyor\u2019s ink, Cayetana refuses to let her community\u2019s history be reduced to an illiterate "X." Her gesture places an Indigenous record system on equal footing with colonial paper law.'
        },
        {
          id: "c",
          text: "She is offering the indigo cord as a woven gift to bribe the railway engineers into sparing her home.",
          isCorrect: false,
          consequenceTitle: "The Misread Tribute",
          consequenceScene: 'The chief engineer pockets the indigo cord with a polite nod, praising "local craft," and orders his crew to drive iron stakes straight through the upper canal at dawn.',
          curatorNote: "Treating the cord as a decorative gift misses its historical function as a legal boundary record during the 1890s enclosures (Customs & Historical Shifts)."
        }
      ]
    },
    {
      id: "americas_lemon",
      regionId: "americas",
      title: "Letters to the Lemon Tree",
      author: "Mateo Cordero",
      era: "1958",
      setting: "Chicago South Side",
      historicalForce: "Migration & Cultural Memory",
      mapX: 0.24,
      mapY: 0.37,
      excerpt: [
        "On the eve of Tom\xE1s\u2019s departure for the state college, snow rattled against the third-floor radiator. Abuela In\xE9s knelt beside the cracked terracotta tub where a spindly dwarf lemon tree barely survived the Illinois winter, pressing three dull copper centavos deep into the potting soil.",
        '"We need every nickel for your bus fare, Abuela," Tom\xE1s whispered, embarrassed by the damp dirt on her knuckles. In\xE9s did not look up. "The bus carries your coat," she answered softly. "The roots carry the address."'
      ],
      pivotalMoment: 'What does Abuela In\xE9s mean by burying three copper coins beneath the potted lemon tree and saying, "The roots carry the address"?',
      dossiers: [
        {
          category: "customs",
          label: "Customs",
          title: "Foundation Coins for a New Threshold",
          body: "In many northern borderland towns, families buried old copper coins beneath a courtyard fruit tree so the household\u2019s luck and lineage remained anchored whenever someone left to seek work far away."
        },
        {
          category: "idioms",
          label: "Idioms",
          title: '"Carrying the Address"',
          body: 'Among mid-century migrant families, "keeping the address" meant more than a street number\u2014it meant remembering who stood behind you so assimilation or distance would not sever your voice.'
        },
        {
          category: "historical_shifts",
          label: "Historical Shifts",
          title: "Post-War Industrial Migration & First-Generation College",
          body: "In the 1950s, families who migrated north to steel mills and rail yards often saw their children enter universities where home languages and rural customs felt out of place."
        }
      ],
      choices: [
        {
          id: "a",
          text: "She is hiding emergency pocket money in the soil because she does not trust banks in Chicago.",
          isCorrect: false,
          consequenceTitle: "The Dug-Up Blessing",
          consequenceScene: "Thinking she has hidden spare change for his trip, Tom\xE1s quietly digs the three pennies back out before dawn and leaves a note promising to repay her. When In\xE9s finds the disturbed soil, she sighs and closes the curtains against the snow.",
          curatorNote: "Reading the coins as literal savings ignores the borderland household custom of anchoring a traveler\u2019s return through buried foundation coins (Customs)."
        },
        {
          id: "b",
          text: "She is scolding Tom\xE1s for leaving the family apartment and insisting he stay in the factory neighborhood.",
          isCorrect: false,
          consequenceTitle: "The Unspoken Rift",
          consequenceScene: "Believing his grandmother resents his scholarship, Tom\xE1s leaves his winter coat in the hall and boards the greyhound without embracing her, convinced he must choose between education and family.",
          curatorNote: "Her words do not oppose his departure; they affirm that his family\u2019s roots will steady him as a first-generation student far from home (Idioms & Historical Shifts)."
        },
        {
          id: "c",
          text: "She is performing a quiet blessing of belonging\u2014anchoring his heritage so he can step into a new world without losing where he comes from.",
          isCorrect: true,
          insightTitle: "Roots That Travel",
          insightExplanation: "Even in a cramped winter apartment, In\xE9s adapts a courtyard blessing to a terracotta pot. She reassures Tom\xE1s that moving forward into university does not erase his family\u2019s soil\u2014it carries their address with him."
        }
      ]
    },
    // ===================== EUROPE =====================
    {
      id: "europe_almanac",
      regionId: "europe",
      title: "The Chimney-Sweep's Almanac",
      author: "Henrik Lindholm",
      era: "1884",
      setting: "Northern Industrial Port",
      historicalForce: "Modernization & Class Shift",
      mapX: 0.485,
      mapY: 0.28,
      excerpt: [
        "When the ironworks syndicate installed the new steam whistle, the foreman sent word that old Master Bregman\u2019s daughter should hand over the brass key to the clock-tower belfry at noon. The entire wharf expected Astrid to march straight to the counting-house.",
        "Instead, as midnight struck, Astrid walked alone through the fog, laid the heavy brass key on the worn limestone step of the parish almshouse, and rang the single small handbell once before walking home."
      ],
      pivotalMoment: "Why does Astrid leave the belfry key on the parish almshouse step at midnight instead of handing it to the syndicate foreman?",
      dossiers: [
        {
          category: "customs",
          label: "Customs",
          title: "The Parish Bell as Shared Time",
          body: "Before factory whistles, northern port towns relied on the parish clock-tower bell\u2014rung by an appointed guild keeper\u2014to mark tides, market hours, and rest days for all citizens alike."
        },
        {
          category: "idioms",
          label: "Idioms",
          title: '"Returning the Key to the Stone"',
          body: 'Guild artisans said "return the key to the stone" when resigning a civic trust: it signified that the office belonged to the whole town, never to a private merchant.'
        },
        {
          category: "historical_shifts",
          label: "Historical Shifts",
          title: "Clock Time vs. Factory Whistle Time",
          body: "In the 1880s, industrial syndicates replaced communal town bells with loud steam whistles synchronized strictly to factory shift quotas, stripping workers of shared civic rhythms."
        }
      ],
      choices: [
        {
          id: "a",
          text: "She is asserting that the town\u2019s time belonged to the whole community\u2014not to the private syndicate replacing it with a steam whistle.",
          isCorrect: true,
          insightTitle: "A Civic Trust, Not Private Property",
          insightExplanation: "By returning the key to the parish stone and sounding one final bell, Astrid honors the guild tradition that civic time belongs to the public\u2014quietly protesting the syndicate\u2019s claim over workers\u2019 hours."
        },
        {
          id: "b",
          text: "She is too intimidated by the foreman to face him in daylight and hides the key where no one will blame her.",
          isCorrect: false,
          consequenceTitle: "The Rumor of Cowardice",
          consequenceScene: "Assuming Astrid fled in fear, the foreman mocks her father\u2019s guild at the morning muster and melts down the belfry chimes for scrap iron before the harbor workers can protest.",
          curatorNote: 'Calling her act timid misses the deliberate public meaning of "returning the key to the stone" in northern guild custom (Customs & Idioms).'
        },
        {
          id: "c",
          text: "She is donating the brass key to the almshouse so the residents can sell it for firewood.",
          isCorrect: false,
          consequenceTitle: "The Misplaced Charity",
          consequenceScene: "The puzzled almshouse warden locks the key in the pantry beside donated pewter spoons, never realizing Astrid was invoking the parish\u2019s ancient stewardship over the town clock.",
          curatorNote: "The almshouse step is a symbolic civic threshold, not a pawnshop drop\u2014the gesture defends communal time against industrial control (Historical Shifts)."
        }
      ]
    },
    {
      id: "europe_threshold",
      regionId: "europe",
      title: "Salt on the Threshold",
      author: "Elena Dragomirova",
      era: "1922",
      setting: "Carpathian Border Town",
      historicalForce: "Migration & Oral Tradition",
      mapX: 0.555,
      mapY: 0.33,
      excerpt: [
        "The new frontier posts stood three miles east of the bakery, painted in fresh stripes that none of the grandmothers recognized. When a dust-coated traveler stepped inside and asked for rye bread in the soft mountain cadence of the upper valley, Toma\u2019s hands paused over the scales.",
        "The traveler laid two new silver coins on the counter. Toma pushed the coins gently back across the oak board, tore a pinch of coarse salt onto a warm loaf, and wrapped it in a braided linen cloth."
      ],
      pivotalMoment: "Why does Toma push the traveler\u2019s silver coins back and wrap the salted loaf in braided linen?",
      dossiers: [
        {
          category: "customs",
          label: "Customs",
          title: "Bread, Salt, and Braided Linen",
          body: "In Carpathian mountain villages, offering bread topped with salt in woven linen was the oldest sign of kinship and safe passage\u2014never a commercial transaction."
        },
        {
          category: "idioms",
          label: "Idioms",
          title: '"Silver Draws a Border"',
          body: 'A local saying warned that "taking coin from a kinsman turns a neighbor into a foreigner," especially when families were suddenly separated by shifting treaties.'
        },
        {
          category: "historical_shifts",
          label: "Historical Shifts",
          title: "Post-1918 Redrawn Frontiers",
          body: "After the First World War, newly drawn European borders split valleys that had shared markets, dialects, and marriages for centuries, turning everyday travel into foreign crossing."
        }
      ],
      choices: [
        {
          id: "a",
          text: "He rejects the new currency as worthless because he only accepts pre-war imperial banknotes.",
          isCorrect: false,
          consequenceTitle: "The Cold Counter",
          consequenceScene: "Thinking the baker scorns his money, the traveler flushes with shame, leaves the bread untouched on the counter, and walks back into the freezing rain without another word.",
          curatorNote: "Toma is not rejecting currency value\u2014he is refusing to treat a fellow valley speaker as a foreign customer (Idioms & Historical Shifts)."
        },
        {
          id: "b",
          text: "He is honoring the traveler as kin across a newly drawn border, refusing to let money turn a shared valley into a foreign transaction.",
          isCorrect: true,
          insightTitle: "Kinship Beyond the Frontier Posts",
          insightExplanation: "Hearing the upper-valley dialect, Toma invokes the mountain custom of bread, salt, and linen. Returning the silver declares that political border posts cannot erase centuries of neighborly belonging."
        },
        {
          id: "c",
          text: "He suspects the traveler is a border inspector and offers a free loaf to avoid a tax audit.",
          isCorrect: false,
          consequenceTitle: "The Suspicious Silence",
          consequenceScene: "Sensing guarded flattery rather than welcome, the traveler stiffens, drops double the coin onto the floorboards, and vows never to speak his home dialect in town again.",
          curatorNote: "Bread and salt in braided linen is an emblem of sacred mountain kinship, not nervous bribery (Customs)."
        }
      ]
    },
    // ===================== AFRICA =====================
    {
      id: "africa_baobab",
      regionId: "africa",
      title: "The Baobab's Two Shadows",
      author: "Kwame Mensah-Boadi",
      era: "1954",
      setting: "West African Coastal Town",
      historicalForce: "Colonialism & Oral Tradition",
      mapX: 0.455,
      mapY: 0.505,
      excerpt: [
        'The district magistrate tapped his brass pencil on the mahogany bench. "Elder Osei, a simple yes or no will suffice. Did your grandfather\u2019s house grant the trading company permanent title to the northern palm grove?"',
        'Osei adjusted the fold of his indigo cloth over his left shoulder and looked calmly around the crowded veranda. "Magistrate," he replied evenly, "a man who lends his talking drum for a festival does not wake up to find the drummer claiming the forest that grew the wood."'
      ],
      pivotalMoment: "Why does Elder Osei answer the magistrate\u2019s yes-or-no question with a proverb about a borrowed talking drum?",
      dossiers: [
        {
          category: "customs",
          label: "Customs",
          title: "Land Stewardship vs. Permanent Sale",
          body: "In many West African customary courts, land was held in sacred trust for ancestors and future generations. Outsiders could be granted seasonal harvesting rights, never permanent ownership of the soil itself."
        },
        {
          category: "idioms",
          label: "Idioms",
          title: "Proverbial Jurisprudence",
          body: "Among coastal elders, answering a weighty dispute with a proverb is the highest form of precision\u2014it frames the moral logic for the entire community listening, rather than reducing truth to a trap."
        },
        {
          category: "historical_shifts",
          label: "Historical Shifts",
          title: "1950s Colonial District Tribunals",
          body: 'Late-colonial courts demanded binary "yes/no" answers modeled on European freehold property law, which often misrepresented temporary hospitality agreements as permanent land transfers.'
        }
      ],
      choices: [
        {
          id: "a",
          text: "He is stalling for time because he has forgotten what his grandfather agreed to decades earlier.",
          isCorrect: false,
          consequenceTitle: "The Stricken Record",
          consequenceScene: 'Impatient with what he calls "evasive storytelling," the magistrate instructs the clerk to record Osei\u2019s silence as "no objection," awarding the palm grove to the trading company by default.',
          curatorNote: "In West African oral jurisprudence, a proverb is not evasion\u2014it is a sharp legal distinction between temporary use and permanent ownership (Idioms & Customs)."
        },
        {
          id: "b",
          text: "He is precisely distinguishing temporary harvest permission from permanent ownership, refusing a yes/no trap built on foreign property law.",
          isCorrect: true,
          insightTitle: "The Precision of the Proverb",
          insightExplanation: "Osei\u2019s proverb dismantles the magistrate\u2019s binary question: lending a drum for a festival mirrors granting seasonal palm rights\u2014it never meant surrendering the living forest itself."
        },
        {
          id: "c",
          text: "He is accusing the trading company of stealing ceremonial drums from the village square.",
          isCorrect: false,
          consequenceTitle: "The Literal Mistake",
          consequenceScene: "The court interpreter translates the proverb literally as a theft complaint; the bewildered magistrate dismisses the testimony as unrelated to the land deed.",
          curatorNote: "Reading the talking drum literally misses how proverbial metaphor encodes customary law in public hearings (Idioms & Historical Shifts)."
        }
      ]
    },
    {
      id: "africa_kettle",
      regionId: "africa",
      title: "The Brass Kettle of Harar",
      author: "Selamawit Tesfaye",
      era: "1971",
      setting: "Horn of Africa Market City",
      historicalForce: "Modernization & Hospitality Customs",
      mapX: 0.595,
      mapY: 0.575,
      excerpt: [
        'Between two shifts at the municipal telegraph office, Mekdes hurried into her flat and poured steaming black tea from a porcelain pot in under five minutes. "Forgive me, Uncle Dawit," she said, checking her wristwatch. "With the new wire schedules, there is no time to roast beans on charcoal."',
        'Uncle Dawit lifted the warm porcelain cup, inhaled its scent respectfully, and gently set it back on the saucer untouched. "Keep your watch on the table, niece," he murmured. "I did not walk across the old wall because I was thirsty."'
      ],
      pivotalMoment: "Why does Uncle Dawit set the untouched teacup down and say he did not walk across the city because he was thirsty?",
      dossiers: [
        {
          category: "customs",
          label: "Customs",
          title: "The Three-Round Coffee Ceremony",
          body: "In Horn of Africa households, washing, roasting, and brewing coffee over glowing charcoal is an unhurried ritual of blessing and conversation\u2014its purpose is shared presence, not caffeine."
        },
        {
          category: "idioms",
          label: "Idioms",
          title: '"Not for Thirst Alone"',
          body: 'Saying "I did not come for thirst" gently reminds a host that the true gift of a visit is unhurried attention and fellowship rather than swift refreshment.'
        },
        {
          category: "historical_shifts",
          label: "Historical Shifts",
          title: "1970s Urban Clockwork & Telegraph Shifts",
          body: "As young urban professionals entered strict salaried timetables in telecommunications and offices, generational tension emerged between industrial punctuality and ceremonial family time."
        }
      ],
      choices: [
        {
          id: "a",
          text: "He dislikes black tea and is offended that Mekdes did not buy expensive imported coffee beans.",
          isCorrect: false,
          consequenceTitle: "The Wasted Errand",
          consequenceScene: "Stung by what she thinks is picky criticism, Mekdes rushes down to the corner shop to buy an expensive tin of instant coffee, spending the last fifteen minutes of his visit away from the room.",
          curatorNote: "Dawit\u2019s quiet gesture is not about beverage preference\u2014it is about the gift of unhurried presence embodied by the coffee ceremony (Customs & Idioms)."
        },
        {
          id: "b",
          text: "He is gently reminding her that he came for unhurried connection\u2014not quick refreshment\u2014highlighting the tension between urban schedules and hospitality.",
          isCorrect: true,
          insightTitle: "Presence Over Speed",
          insightExplanation: "Uncle Dawit\u2019s tender remark reframes hospitality: he does not scold her job, but reminds her that the coffee ceremony was always about pausing the clock to truly see one another."
        },
        {
          id: "c",
          text: "He is warning her that the telegraph office will dismiss her if she takes a break with relatives.",
          isCorrect: false,
          consequenceTitle: "The Hurried Farewell",
          consequenceScene: "Mistaking his calm words for a warning about her supervisor, Mekdes grabs her satchel and hurries back to the telegraph desk ten minutes early, leaving her uncle alone with two cooling cups.",
          curatorNote: 'When Dawit says "keep your watch on the table," he is inviting her to pause industrial urgency, not hurry back to it (Historical Shifts).'
        }
      ]
    },
    // ===================== ASIA =====================
    {
      id: "asia_kintsugi",
      regionId: "asia",
      title: "The Kintsugi Ferryman",
      author: "Haruka Fujimoto",
      era: "1908",
      setting: "Inland Sea Port",
      historicalForce: "Modernization & Craft Tradition",
      mapX: 0.855,
      mapY: 0.38,
      excerpt: [
        "On the morning the iron steam-ferry sounded its horn across the strait, old wooden boatwright Kenzo closed his cedar boathouse for the last time. His rival, the young steam-company clerk who had once dropped a stoneware tea bowl on the pier, braced for bitter words.",
        "Instead, Kenzo placed the clerk\u2019s mended bowl on the shiny brass ticket counter\u2014its jagged fracture now traced in luminous powdered gold\u2014bowed once, and walked toward the cedar hills."
      ],
      pivotalMoment: "Why does Kenzo mend his rival\u2019s broken tea bowl with gold lacquer and leave it on the new steam-ferry counter?",
      dossiers: [
        {
          category: "customs",
          label: "Customs",
          title: "Kintsugi \u2014 Honoring the Fracture",
          body: "In traditional Japanese lacquerware repair (kintsugi), artisans join shattered pottery with tree sap dusted in gold, treating breakage and history as part of an object\u2019s dignity rather than a flaw to hide."
        },
        {
          category: "idioms",
          label: "Idioms",
          title: '"A Seam That Holds Water"',
          body: "Coastal boatwrights praised a vessel whose repaired planks stayed watertight\u2014a metaphor for carrying past craft gracefully into a changed future without bitterness."
        },
        {
          category: "historical_shifts",
          label: "Historical Shifts",
          title: "Meiji-Era Steam Transit & Artisan Guilds",
          body: "Around 1900, iron steam ferries rapidly replaced hand-built wooden skiffs across Japan\u2019s Inland Sea, forcing master craftspeople to decide how their ethos would endure in an industrial era."
        }
      ],
      choices: [
        {
          id: "a",
          text: "He is honoring the passage from hand-built skiffs to steam ferries\u2014showing that disruption and craft can be joined with grace rather than resentment.",
          isCorrect: true,
          insightTitle: "Gold Along the Seam of Change",
          insightExplanation: "Through kintsugi, Kenzo transforms a symbol of rivalry and rupture into an heirloom of continuity. He accepts the steam era without erasing the dignity of the artisan hands that came before."
        },
        {
          id: "b",
          text: "He is subtly shaming the young clerk by pointing out his clumsiness in front of the ferry passengers.",
          isCorrect: false,
          consequenceTitle: "The Hidden Bowl",
          consequenceScene: "Embarrassed by the bright gold seam, the young clerk sweeps the bowl into a drawer under the ticket ledger, assuming the old boatwright meant to mock his youth and haste.",
          curatorNote: "Kintsugi never highlights a crack to shame\u2014it elevates repair as a gesture of respect and continuity (Customs)."
        },
        {
          id: "c",
          text: "He is advertising his lacquer-repair skills because he hopes the steam company will hire him as a painter.",
          isCorrect: false,
          consequenceTitle: "The Misplaced Offer",
          consequenceScene: "The clerk runs after Kenzo waving a brass maintenance contract, completely missing the quiet farewell of a master craftsman closing his boathouse with dignity.",
          curatorNote: "Kenzo walks away into the cedar hills; his gift is an artistic blessing on the new era, not a job application (Historical Shifts & Idioms)."
        }
      ]
    },
    {
      id: "asia_monsoon",
      regionId: "asia",
      title: "Monsoon Over the Courtyard",
      author: "Ananya Deshmukh",
      era: "1946",
      setting: "Bengal Delta Town",
      historicalForce: "Colonialism & Migration",
      mapX: 0.71,
      mapY: 0.48,
      excerpt: [
        "Before the dawn river steamer carried her family west across the newly announced partition line, seventeen-year-old Meera paused beside the mossy courtyard well. The neighbors who would remain watched quietly from the veranda.",
        "Slipping a fresh spray of mango leaves and three folded sheets of her monsoon poems into a cotton cord, Meera tied the bundle high on the well\u2019s iron pulley, just out of reach of the rising rainwater."
      ],
      pivotalMoment: "Why does Meera tie fresh mango leaves and her unmailed poems to the courtyard well\u2019s iron pulley before departing?",
      dossiers: [
        {
          category: "customs",
          label: "Customs",
          title: "Mango Leaves at Thresholds of Blessing",
          body: "In Bengal and across South Asia, fresh mango leaves are strung over doorways and wells to invoke abundance, goodwill, and peaceful welcome for whoever enters next."
        },
        {
          category: "idioms",
          label: "Idioms",
          title: '"Leaving Water Sweet"',
          body: 'A delta proverb counsels departing households to "leave the well water sweet"\u2014meaning to part with grace so shared memory is not poisoned by political grief.'
        },
        {
          category: "historical_shifts",
          label: "Historical Shifts",
          title: "Late-1940s Colonial Partition & Displacement",
          body: "As colonial rule ended in the late 1940s, hastily drawn partition borders uprooted millions of families who had shared courtyards, festivals, and river towns for generations."
        }
      ],
      choices: [
        {
          id: "a",
          text: "She is leaving a blessing of goodwill and shared memory for the neighbors and future families who will draw water from the courtyard.",
          isCorrect: true,
          insightTitle: "Keeping the Well Water Sweet",
          insightExplanation: "By pairing festive mango leaves with her monsoon verses on the shared well, Meera refuses to let partition turn a beloved courtyard into bitterness. Her poems remain a quiet bridge of belonging."
        },
        {
          id: "b",
          text: "She is abandoning her poetry forever because she believes literature has no use during political upheaval.",
          isCorrect: false,
          consequenceTitle: "The Unread Pages",
          consequenceScene: "Assuming Meera discarded old school drafts in despair, the caretaker nearly tosses the damp bundle onto the compost heap before noticing the fresh mango leaves bound around the cord.",
          curatorNote: "Tying the poems alongside auspicious mango leaves high above the floodwater shows reverence and blessing, not abandonment (Customs & Idioms)."
        },
        {
          id: "c",
          text: "She is marking the well as her family\u2019s private property so no new tenants will dare use it.",
          isCorrect: false,
          consequenceTitle: "The Guarded Courtyard",
          consequenceScene: "Fearing a territorial warning, the neighbors draw water from the distant canal for a week, missing the tender farewell Meera wrote for them inside the cotton fold.",
          curatorNote: "Mango leaves symbolize welcome and shared abundance\u2014the exact opposite of an exclusionary claim during partition (Customs & Historical Shifts)."
        }
      ]
    }
  ];
  function getStoriesByRegion(regionId) {
    return STORIES.filter((s) => s.regionId === regionId);
  }
  function getStoryById(storyId) {
    return STORIES.find((s) => s.id === storyId);
  }
  function getRegionById(regionId) {
    return REGIONS.find((r) => r.id === regionId);
  }

  // src/scenes/AtlasScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var AtlasScene = class extends import_phaser.default.Scene {
    mapImage;
    lineGraphics;
    pins = /* @__PURE__ */ new Map();
    tapestries = /* @__PURE__ */ new Map();
    dustMotes = [];
    curatedIds = /* @__PURE__ */ new Set();
    unfurledRegions = /* @__PURE__ */ new Set();
    mapRect = { x: 0, y: 0, width: 1280, height: 640 };
    elapsed = 0;
    isInteractiveEnabled = false;
    highlightedRegion = null;
    highlightTimer = 0;
    boundOnResize;
    boundOnPinCurated;
    boundOnRegionUnfurl;
    boundOnRegionFocus;
    boundOnReset;
    constructor() {
      super("AtlasScene");
    }
    setInitialProgress(curatedIds, unfurledRegions) {
      this.curatedIds = new Set(curatedIds);
      this.unfurledRegions = new Set(unfurledRegions);
    }
    setInteractiveEnabled(enabled) {
      this.isInteractiveEnabled = enabled;
    }
    preload() {
      this.load.image("world_atlas", "assets/backgrounds/world_atlas.png");
      this.load.image("pin_unsettled", "assets/sprites/pin_unsettled.png");
      this.load.image("pin_curated", "assets/sprites/pin_curated.png");
      for (const region of REGIONS) {
        this.load.image(region.tapestryKey, `assets/sprites/${region.tapestryKey}.png`);
      }
    }
    create() {
      this.pins.clear();
      this.tapestries.clear();
      this.dustMotes = [];
      this.elapsed = 0;
      this.cameras.main.setBackgroundColor("#1d140e");
      this.mapImage = this.add.image(0, 0, "world_atlas").setOrigin(0.5, 0.5).setDepth(1);
      this.lineGraphics = this.add.graphics().setDepth(3);
      for (const region of REGIONS) {
        const sprite = this.add.image(0, 0, region.tapestryKey).setOrigin(0.5, 0.5).setDepth(4);
        const alreadyUnfurled = this.unfurledRegions.has(region.id);
        sprite.setVisible(alreadyUnfurled);
        sprite.setAlpha(alreadyUnfurled ? 0.92 : 0);
        this.tapestries.set(region.id, {
          regionId: region.id,
          sprite,
          unfurled: alreadyUnfurled,
          baseScale: region.tapestryScale
        });
      }
      STORIES.forEach((story, index) => {
        const container = this.add.container(0, 0).setDepth(10 + index * 0.1);
        const isCurated = this.curatedIds.has(story.id);
        const glowOuter = this.add.circle(0, -14, 34, 15911788, 0.24);
        const glowInner = this.add.circle(0, -14, 21, 16768896, 0.42);
        if (isCurated) {
          glowOuter.setFillStyle(8115105, 0.16);
          glowInner.setFillStyle(14198338, 0.2);
        }
        const sprite = this.add.image(0, 0, isCurated ? "pin_curated" : "pin_unsettled").setOrigin(0.5, isCurated ? 0.5 : 0.88);
        const labelText = this.add.text(0, 18, story.title, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#fdf3dc",
          align: "center"
        }).setOrigin(0.5, 0.5);
        const padX = 10;
        const labelBg = this.add.rectangle(0, 18, labelText.width + padX * 2, 22, 2364941, 0.88).setStrokeStyle(1, 14198338, 0.75).setOrigin(0.5, 0.5);
        const hitZone = this.add.zone(0, -10, 64, 68).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
        container.add([glowOuter, glowInner, sprite, labelBg, labelText, hitZone]);
        const visual = {
          story,
          container,
          glowOuter,
          glowInner,
          sprite,
          labelBg,
          labelText,
          hitZone,
          pulsePhase: index * 0.85,
          hovered: false
        };
        hitZone.on("pointerover", () => {
          if (!this.isInteractiveEnabled) return;
          visual.hovered = true;
          container.setDepth(30);
        });
        hitZone.on("pointerout", () => {
          visual.hovered = false;
          container.setDepth(10 + index * 0.1);
        });
        hitZone.on("pointerdown", () => {
          if (!this.isInteractiveEnabled) return;
          gameEvents.emit("audio:sfx", "page_turn");
          gameEvents.emit("pin:select", story.id);
        });
        this.pins.set(story.id, visual);
      });
      for (let i = 0; i < 24; i++) {
        const dot = this.add.circle(
          import_phaser.default.Math.Between(0, this.scale.width),
          import_phaser.default.Math.Between(0, this.scale.height),
          import_phaser.default.Math.FloatBetween(1.4, 3),
          16243872,
          0.25
        ).setDepth(20);
        this.dustMotes.push({
          dot,
          vx: import_phaser.default.Math.FloatBetween(-6, 8),
          vy: import_phaser.default.Math.FloatBetween(-10, -3),
          baseAlpha: import_phaser.default.Math.FloatBetween(0.12, 0.34),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.boundOnResize = () => this.layoutAtlas();
      this.scale.on("resize", this.boundOnResize);
      this.boundOnPinCurated = (storyId) => this.markPinCurated(storyId);
      this.boundOnRegionUnfurl = (regionId) => this.unfurlTapestry(regionId);
      this.boundOnRegionFocus = (regionId) => this.pulseRegion(regionId);
      this.boundOnReset = () => this.resetVisuals();
      gameEvents.on("pin:curated", this.boundOnPinCurated);
      gameEvents.on("region:unfurl", this.boundOnRegionUnfurl);
      gameEvents.on("region:focus", this.boundOnRegionFocus);
      gameEvents.on("atlas:reset", this.boundOnReset);
      this.events.once("shutdown", () => {
        if (this.boundOnResize) this.scale.off("resize", this.boundOnResize);
        if (this.boundOnPinCurated) gameEvents.off("pin:curated", this.boundOnPinCurated);
        if (this.boundOnRegionUnfurl) gameEvents.off("region:unfurl", this.boundOnRegionUnfurl);
        if (this.boundOnRegionFocus) gameEvents.off("region:focus", this.boundOnRegionFocus);
        if (this.boundOnReset) gameEvents.off("atlas:reset", this.boundOnReset);
      });
      this.layoutAtlas();
      gameEvents.emit("atlas:ready");
    }
    layoutAtlas() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (w <= 0 || h <= 0 || !this.mapImage) return;
      const topMargin = h < 450 ? 44 : 56;
      const bottomMargin = h < 450 ? 28 : 38;
      const availW = Math.max(320, w - 16);
      const availH = Math.max(220, h - topMargin - bottomMargin);
      const imgW = 2048;
      const imgH = 1024;
      const scale = Math.min(availW / imgW, availH / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      const centerX = w * 0.5;
      const centerY = topMargin + availH * 0.5;
      this.mapImage.setPosition(centerX, centerY).setDisplaySize(drawW, drawH);
      this.mapRect = {
        x: centerX - drawW * 0.5,
        y: centerY - drawH * 0.5,
        width: drawW,
        height: drawH
      };
      const pinScaleBase = import_phaser.default.Math.Clamp(drawW / 1200, 0.58, 1.08);
      for (const region of REGIONS) {
        const tap = this.tapestries.get(region.id);
        if (!tap) continue;
        const tx = this.mapRect.x + region.tapestryX * this.mapRect.width;
        const ty = this.mapRect.y + region.tapestryY * this.mapRect.height;
        tap.sprite.setPosition(tx, ty);
        const s = tap.baseScale * pinScaleBase;
        if (tap.unfurled) {
          tap.sprite.setScale(s, s);
        } else {
          tap.sprite.setScale(0.05, s);
        }
      }
      for (const visual of this.pins.values()) {
        const px = this.mapRect.x + visual.story.mapX * this.mapRect.width;
        const py = this.mapRect.y + visual.story.mapY * this.mapRect.height;
        visual.container.setPosition(px, py);
        const isCurated = this.curatedIds.has(visual.story.id);
        const spriteScale = (isCurated ? 0.17 : 0.22) * pinScaleBase;
        visual.sprite.setScale(spriteScale);
        const compact = w < 680;
        visual.labelText.setFontSize(compact ? "11px" : "12.5px");
        visual.labelBg.setSize(visual.labelText.width + (compact ? 12 : 16), compact ? 18 : 21);
        visual.labelBg.setPosition(0, isCurated ? 24 * pinScaleBase : 15 * pinScaleBase);
        visual.labelText.setPosition(0, isCurated ? 24 * pinScaleBase : 15 * pinScaleBase);
      }
      this.redrawConnections();
    }
    redrawConnections() {
      if (!this.lineGraphics) return;
      this.lineGraphics.clear();
      for (const region of REGIONS) {
        const regionStories = getStoriesByRegion(region.id);
        if (regionStories.length < 2) continue;
        const s0 = regionStories[0];
        const s1 = regionStories[1];
        const bothCurated = this.curatedIds.has(s0.id) && this.curatedIds.has(s1.id);
        const x0 = this.mapRect.x + s0.mapX * this.mapRect.width;
        const y0 = this.mapRect.y + s0.mapY * this.mapRect.height;
        const x1 = this.mapRect.x + s1.mapX * this.mapRect.width;
        const y1 = this.mapRect.y + s1.mapY * this.mapRect.height;
        const mx = (x0 + x1) * 0.5;
        const my = (y0 + y1) * 0.5 - 26;
        this.lineGraphics.lineStyle(
          bothCurated ? 2.5 : 1.5,
          bothCurated ? 15911788 : 8148264,
          bothCurated ? 0.72 : 0.28
        );
        const curve = new import_phaser.default.Curves.QuadraticBezier(
          new import_phaser.default.Math.Vector2(x0, y0),
          new import_phaser.default.Math.Vector2(mx, my),
          new import_phaser.default.Math.Vector2(x1, y1)
        );
        curve.draw(this.lineGraphics, 24);
      }
    }
    markPinCurated(storyId) {
      this.curatedIds.add(storyId);
      const visual = this.pins.get(storyId);
      if (!visual) return;
      visual.sprite.setTexture("pin_curated").setOrigin(0.5, 0.5);
      visual.glowOuter.setFillStyle(8115105, 0.18).setPosition(0, 0);
      visual.glowInner.setFillStyle(15911788, 0.22).setPosition(0, 0);
      this.layoutAtlas();
      this.spawnGoldenBurst(visual.container.x, visual.container.y, 14);
    }
    unfurlTapestry(regionId) {
      this.unfurledRegions.add(regionId);
      const tap = this.tapestries.get(regionId);
      if (!tap) return;
      tap.unfurled = true;
      const pinScaleBase = import_phaser.default.Math.Clamp(this.mapRect.width / 1200, 0.58, 1.08);
      const targetScale = tap.baseScale * pinScaleBase;
      tap.sprite.setVisible(true);
      tap.sprite.setAlpha(0);
      tap.sprite.setScale(0.05, targetScale * 0.92);
      this.tweens.add({
        targets: tap.sprite,
        scaleX: targetScale,
        scaleY: targetScale,
        alpha: 0.92,
        duration: 900,
        ease: "Back.easeOut"
      });
      this.spawnGoldenBurst(tap.sprite.x, tap.sprite.y, 26);
      this.redrawConnections();
    }
    pulseRegion(regionId) {
      this.highlightedRegion = regionId;
      this.highlightTimer = 2.4;
      const regionStories = getStoriesByRegion(regionId);
      for (const s of regionStories) {
        const v = this.pins.get(s.id);
        if (v) {
          this.spawnGoldenBurst(v.container.x, v.container.y - 10, 8);
        }
      }
    }
    resetVisuals() {
      this.curatedIds.clear();
      this.unfurledRegions.clear();
      for (const visual of this.pins.values()) {
        visual.sprite.setTexture("pin_unsettled").setOrigin(0.5, 0.88);
        visual.glowOuter.setFillStyle(15911788, 0.24).setPosition(0, -14);
        visual.glowInner.setFillStyle(16768896, 0.42).setPosition(0, -14);
      }
      for (const tap of this.tapestries.values()) {
        tap.unfurled = false;
        tap.sprite.setVisible(false).setAlpha(0);
      }
      this.layoutAtlas();
    }
    spawnGoldenBurst(x, y, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + import_phaser.default.Math.FloatBetween(-0.2, 0.2);
        const dist = import_phaser.default.Math.FloatBetween(26, 76);
        const p = this.add.circle(x, y, import_phaser.default.Math.FloatBetween(2.2, 4.5), i % 2 === 0 ? 16242812 : 16774351, 0.95).setDepth(35);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          alpha: 0,
          scale: 0.2,
          duration: import_phaser.default.Math.Between(520, 920),
          ease: "Cubic.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    stepSimulation(dtSeconds) {
      this.elapsed += dtSeconds;
      if (this.highlightTimer > 0) {
        this.highlightTimer = Math.max(0, this.highlightTimer - dtSeconds);
        if (this.highlightTimer === 0) this.highlightedRegion = null;
      }
      const pinScaleBase = import_phaser.default.Math.Clamp(this.mapRect.width / 1200, 0.58, 1.08);
      for (const visual of this.pins.values()) {
        const isCurated = this.curatedIds.has(visual.story.id);
        const isRegionHighlighted = this.highlightedRegion === visual.story.regionId;
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * (isRegionHighlighted ? 6.5 : 2.7) + visual.pulsePhase);
        if (!isCurated) {
          const outerScale = (0.94 + pulse * 0.52) * pinScaleBase * (visual.hovered ? 1.2 : 1);
          const innerScale = (0.92 + pulse * 0.3) * pinScaleBase * (visual.hovered ? 1.15 : 1);
          visual.glowOuter.setScale(outerScale).setAlpha(0.24 + pulse * 0.3);
          visual.glowInner.setScale(innerScale).setAlpha(0.36 + pulse * 0.34);
          visual.sprite.y = Math.sin(this.elapsed * 2.2 + visual.pulsePhase) * 2.4 - (visual.hovered ? 5 : 0);
        } else {
          visual.glowOuter.setScale((0.92 + pulse * 0.14) * pinScaleBase).setAlpha(0.12 + pulse * 0.1);
          visual.glowInner.setScale(0.95 * pinScaleBase).setAlpha(0.16);
          visual.sprite.y = visual.hovered ? -3 : 0;
        }
        const targetLabelAlpha = visual.hovered || !isCurated || isRegionHighlighted ? 0.96 : 0.72;
        visual.labelBg.setAlpha(targetLabelAlpha);
        visual.labelText.setAlpha(targetLabelAlpha);
      }
      const w = this.scale.width;
      const h = this.scale.height;
      for (const mote of this.dustMotes) {
        mote.dot.x += mote.vx * dtSeconds;
        mote.dot.y += mote.vy * dtSeconds;
        if (mote.dot.y < -10) mote.dot.y = h + 10;
        if (mote.dot.x < -10) mote.dot.x = w + 10;
        if (mote.dot.x > w + 10) mote.dot.x = -10;
        const twinkle = 0.6 + 0.4 * Math.sin(this.elapsed * 1.4 + mote.phase);
        mote.dot.setAlpha(mote.baseAlpha * twinkle);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.stepSimulation(dt);
    }
  };

  // src/ui/OverlayUI.ts
  var OverlayUI = class {
    callbacks;
    activeStory = null;
    activeDossierCategory = null;
    bannerTimeout = null;
    // DOM elements
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    btnContinue = document.getElementById("btn-continue");
    hudBar = document.getElementById("hud-bar");
    hudCurated = document.getElementById("hud-curated");
    hudScore = document.getElementById("hud-score");
    hudRegions = document.getElementById("hud-regions");
    btnSummary = document.getElementById("btn-summary");
    btnMute = document.getElementById("btn-mute");
    atlasHint = document.getElementById("atlas-hint");
    tapestryBanner = document.getElementById("tapestry-banner");
    bannerTitle = document.getElementById("banner-title");
    bannerSub = document.getElementById("banner-sub");
    storyBackdrop = document.getElementById("story-modal-backdrop");
    cardRegionBadge = document.getElementById("card-region-badge");
    cardForceBadge = document.getElementById("card-force-badge");
    cardCuratedBadge = document.getElementById("card-curated-badge");
    cardTitle = document.getElementById("card-title");
    cardByline = document.getElementById("card-byline");
    cardExcerpt = document.getElementById("card-excerpt");
    cardPivotal = document.getElementById("card-pivotal");
    dossierProgressLabel = document.getElementById("dossier-progress-label");
    dossierTabs = document.getElementById("dossier-tabs");
    dossierPanel = document.getElementById("dossier-panel");
    interpretationSection = document.getElementById("interpretation-section");
    choiceList = document.getElementById("choice-list");
    resultSection = document.getElementById("result-section");
    btnCloseCard = document.getElementById("btn-close-card");
    summaryBackdrop = document.getElementById("summary-modal-backdrop");
    summaryStatsCopy = document.getElementById("summary-stats-copy");
    summaryRegionsGrid = document.getElementById("summary-regions-grid");
    btnAdmire = document.getElementById("btn-admire");
    btnNewCuration = document.getElementById("btn-new-curation");
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindEvents();
      this.refreshTitleButtons();
      this.refreshHud();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        const save = this.callbacks.getSave();
        const hasProgress = save.curatedIds.length > 0;
        if (hasProgress) {
          this.callbacks.onReset();
        }
        this.enterAtlas(false);
      });
      this.btnContinue.addEventListener("click", () => {
        this.enterAtlas(true);
      });
      this.btnCloseCard.addEventListener("click", () => this.closeStoryModal());
      this.storyBackdrop.addEventListener("click", (ev) => {
        if (ev.target === this.storyBackdrop) {
          this.closeStoryModal();
        }
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.updateMuteLabel(muted);
      });
      this.btnSummary.addEventListener("click", () => {
        gameEvents.emit("audio:sfx", "page_turn");
        this.openSummaryModal();
      });
      this.btnAdmire.addEventListener("click", () => {
        gameEvents.emit("audio:sfx", "page_turn");
        this.summaryBackdrop.classList.add("hidden");
        this.callbacks.setScreen("playing");
      });
      this.btnNewCuration.addEventListener("click", () => {
        gameEvents.emit("audio:sfx", "page_turn");
        this.summaryBackdrop.classList.add("hidden");
        this.callbacks.onReset();
        this.refreshHud();
        this.callbacks.setScreen("playing");
      });
      this.titleOverlay.addEventListener("click", (ev) => {
        if (ev.target === this.titleOverlay) {
          const save = this.callbacks.getSave();
          this.enterAtlas(save.curatedIds.length > 0);
        }
      });
      window.addEventListener("keydown", (ev) => {
        if (!this.titleOverlay.classList.contains("hidden") && (ev.key === "Enter" || ev.key === " ")) {
          ev.preventDefault();
          const save = this.callbacks.getSave();
          this.enterAtlas(save.curatedIds.length > 0);
          return;
        }
        if (ev.key === "Escape") {
          if (!this.storyBackdrop.classList.contains("hidden")) {
            this.closeStoryModal();
          } else if (!this.summaryBackdrop.classList.contains("hidden")) {
            this.summaryBackdrop.classList.add("hidden");
            this.callbacks.setScreen("playing");
          }
        }
      });
      gameEvents.on("pin:select", (storyId) => {
        this.openStoryModal(storyId);
      });
    }
    updateMuteLabel(muted) {
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
    }
    refreshTitleButtons() {
      const save = this.callbacks.getSave();
      if (save.curatedIds.length > 0) {
        this.btnContinue.classList.remove("hidden");
        this.btnStart.textContent = "New Curation";
        this.btnContinue.textContent = `Continue (${save.curatedIds.length}/${STORIES.length})`;
      } else {
        this.btnContinue.classList.add("hidden");
        this.btnStart.textContent = "Start Curation";
      }
    }
    enterAtlas(resume) {
      this.titleOverlay.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.atlasHint.classList.remove("hidden");
      this.callbacks.onStart(resume);
      this.refreshHud();
      if (matchMedia("(pointer: coarse)").matches) {
        this.atlasHint.textContent = "Tap a glowing golden map pin to open its story card & dossiers";
      }
    }
    refreshHud() {
      const save = this.callbacks.getSave();
      this.hudCurated.textContent = `${save.curatedIds.length} / ${STORIES.length}`;
      this.hudScore.textContent = String(save.score);
      this.hudRegions.innerHTML = "";
      for (const region of REGIONS) {
        const regionStories = getStoriesByRegion(region.id);
        const doneCount = regionStories.filter((s) => save.curatedIds.includes(s.id)).length;
        const complete = doneCount === regionStories.length;
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = `region-pill${complete ? " complete" : ""}`;
        pill.innerHTML = `<span class="region-dot"></span><span>${region.name} (${doneCount}/${regionStories.length})</span>`;
        pill.addEventListener("click", () => {
          gameEvents.emit("audio:sfx", "quill_scratch");
          gameEvents.emit("region:focus", region.id);
        });
        this.hudRegions.appendChild(pill);
      }
      if (save.curatedIds.length === STORIES.length) {
        this.btnSummary.classList.remove("hidden");
        this.atlasHint.textContent = "All 4 regional tapestries unfurled! Revisit any seal or open the Atlas Summary.";
      } else {
        this.btnSummary.classList.add("hidden");
      }
    }
    openStoryModal(storyId) {
      const story = getStoryById(storyId);
      if (!story) return;
      this.activeStory = story;
      this.activeDossierCategory = null;
      this.callbacks.setActiveStoryId(story.id);
      const save = this.callbacks.getSave();
      const isCurated = save.curatedIds.includes(story.id);
      const region = getRegionById(story.regionId);
      this.cardRegionBadge.textContent = region ? region.name : story.regionId;
      this.cardForceBadge.textContent = story.historicalForce;
      this.cardCuratedBadge.classList.toggle("hidden", !isCurated);
      this.cardTitle.textContent = story.title;
      this.cardByline.textContent = `By ${story.author} \xB7 ${story.setting}, ${story.era}`;
      this.cardExcerpt.innerHTML = story.excerpt.map((p) => `<p>${p}</p>`).join("");
      this.cardPivotal.textContent = story.pivotalMoment;
      this.renderDossiers(story);
      if (isCurated) {
        const correct = story.choices.find((c) => c.isCorrect);
        this.showCuratedInsight(story, correct, null, false);
      } else {
        this.showInterpretationChoices(story);
      }
      this.storyBackdrop.classList.remove("hidden");
    }
    closeStoryModal() {
      if (this.storyBackdrop.classList.contains("hidden")) return;
      gameEvents.emit("audio:sfx", "page_turn");
      this.storyBackdrop.classList.add("hidden");
      this.activeStory = null;
      this.callbacks.setActiveStoryId(null);
    }
    renderDossiers(story) {
      const save = this.callbacks.getSave();
      const inspected = save.inspectedDossiers[story.id] ?? [];
      this.dossierProgressLabel.textContent = `${inspected.length} / ${story.dossiers.length} Inspected`;
      this.dossierTabs.innerHTML = "";
      for (const d of story.dossiers) {
        const isInspected = inspected.includes(d.category);
        const isActive = this.activeDossierCategory === d.category;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `dossier-tab${isActive ? " active" : ""}${isInspected ? " inspected" : ""}`;
        btn.dataset.category = d.category;
        btn.innerHTML = `<span>${d.label}</span><span class="dossier-status">${isInspected ? "Unsealed" : "Sealed"}</span>`;
        btn.addEventListener("click", () => this.selectDossier(d.category));
        this.dossierTabs.appendChild(btn);
      }
      if (this.activeDossierCategory) {
        const current = story.dossiers.find((d) => d.category === this.activeDossierCategory);
        if (current) {
          this.dossierPanel.innerHTML = `<div class="dossier-panel-title">${current.title}</div><div>${current.body}</div>`;
        }
      } else {
        this.dossierPanel.innerHTML = '<div class="dossier-empty">Select a sealed dossier above to examine customs, idioms, or historical shifts before interpreting the scene.</div>';
      }
    }
    selectDossier(category) {
      if (!this.activeStory) return;
      this.activeDossierCategory = category;
      this.callbacks.onRecordDossier(this.activeStory.id, category);
      gameEvents.emit("audio:sfx", "dossier_unseal");
      this.renderDossiers(this.activeStory);
    }
    showInterpretationChoices(story) {
      this.interpretationSection.classList.remove("hidden");
      this.resultSection.classList.add("hidden");
      this.resultSection.innerHTML = "";
      this.choiceList.innerHTML = "";
      const letters = ["A", "B", "C", "D"];
      story.choices.forEach((choice, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.innerHTML = `<span class="choice-letter">${letters[idx] ?? idx + 1}</span><span>${choice.text}</span>`;
        btn.addEventListener("click", () => this.handleChoice(idx));
        this.choiceList.appendChild(btn);
      });
    }
    handleChoice(choiceIndex) {
      if (!this.activeStory) return;
      const choice = this.activeStory.choices[choiceIndex];
      if (!choice) return;
      if (!choice.isCorrect) {
        this.callbacks.onRecordMisread();
        gameEvents.emit("audio:sfx", "misread_note");
        this.showNarrativeConsequence(choice);
        return;
      }
      const save = this.callbacks.getSave();
      const consultedCount = (save.inspectedDossiers[this.activeStory.id] ?? []).length;
      const { regionUnfurled, atlasComplete } = this.callbacks.onCurateStory(this.activeStory, consultedCount);
      this.cardCuratedBadge.classList.remove("hidden");
      this.refreshHud();
      gameEvents.emit("audio:sfx", "pin_chime");
      this.showCuratedInsight(this.activeStory, choice, regionUnfurled, atlasComplete);
    }
    showNarrativeConsequence(choice) {
      this.interpretationSection.classList.add("hidden");
      this.resultSection.classList.remove("hidden");
      this.resultSection.innerHTML = `
      <div class="result-card consequence">
        <div class="result-eyebrow">Narrative Consequence \u2014 Cultural Misreading</div>
        <h3 class="result-title">${choice.consequenceTitle ?? "An Unintended Outcome"}</h3>
        <p class="result-scene">${choice.consequenceScene ?? ""}</p>
        <p class="result-note"><strong>Curator's Note:</strong> ${choice.curatorNote ?? ""}</p>
        <div class="result-actions">
          <button id="btn-retry-interpretation" class="btn btn-primary" type="button">Revisit Dossiers &amp; Try Again</button>
        </div>
      </div>
    `;
      const retryBtn = document.getElementById("btn-retry-interpretation");
      retryBtn?.addEventListener("click", () => {
        if (!this.activeStory) return;
        gameEvents.emit("audio:sfx", "page_turn");
        this.showInterpretationChoices(this.activeStory);
      });
    }
    showCuratedInsight(story, choice, regionUnfurled, atlasComplete) {
      this.interpretationSection.classList.add("hidden");
      this.resultSection.classList.remove("hidden");
      const regionMeta = regionUnfurled ? getRegionById(regionUnfurled) : null;
      const buttonLabel = regionUnfurled ? `Unfurl ${regionMeta?.name ?? "Regional"} Tapestry` : atlasComplete ? "View Complete Atlas" : "Return to Atlas";
      this.resultSection.innerHTML = `
      <div class="result-card insight">
        <div class="result-eyebrow">Story Curated \xB7 Context Linked</div>
        <h3 class="result-title">${choice.insightTitle ?? "Cultural Illumination"}</h3>
        <p class="result-note">${choice.insightExplanation ?? ""}</p>
        <p class="result-note"><strong>Historical Force:</strong> ${story.historicalForce}</p>
        <div class="result-actions">
          <button id="btn-return-atlas" class="btn btn-primary" type="button">${buttonLabel}</button>
        </div>
      </div>
    `;
      const returnBtn = document.getElementById("btn-return-atlas");
      returnBtn?.addEventListener("click", () => {
        this.closeStoryModal();
        if (regionUnfurled) {
          this.triggerTapestryCelebration(regionUnfurled);
        }
        if (atlasComplete) {
          window.setTimeout(() => this.openSummaryModal(), regionUnfurled ? 1500 : 300);
        }
      });
    }
    triggerTapestryCelebration(regionId) {
      const region = getRegionById(regionId);
      if (!region) return;
      gameEvents.emit("region:unfurl", regionId);
      gameEvents.emit("audio:sfx", "tapestry_unfurl");
      this.bannerTitle.textContent = region.tapestryTitle;
      this.bannerSub.textContent = region.tapestrySubtitle;
      this.tapestryBanner.classList.remove("hidden");
      if (this.bannerTimeout !== null) {
        window.clearTimeout(this.bannerTimeout);
      }
      this.bannerTimeout = window.setTimeout(() => {
        this.tapestryBanner.classList.add("hidden");
      }, 4200);
    }
    openSummaryModal() {
      const save = this.callbacks.getSave();
      this.callbacks.setScreen("gameover");
      this.summaryStatsCopy.textContent = `You curated all ${STORIES.length} stories across four continents with ${save.score} Curator Insight points` + (save.misreads === 0 ? " and zero cultural misreadings!" : ` after navigating ${save.misreads} narrative consequence${save.misreads === 1 ? "" : "s"}.`);
      this.summaryRegionsGrid.innerHTML = REGIONS.map(
        (r) => `
      <div class="summary-region-box">
        <div class="summary-region-name">${r.name} \xB7 ${r.tapestryTitle}</div>
        <div class="summary-region-theme">${r.themeSummary}</div>
      </div>`
      ).join("");
      this.summaryBackdrop.classList.remove("hidden");
    }
  };

  // src/main.ts
  var SAVE_KEY = "voices_atlas_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    curatedIds: [],
    inspectedDossiers: {},
    unfurledRegions: [],
    score: 0,
    misreads: 0,
    completedOnce: false
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const validStoryIds = new Set(STORIES.map((s) => s.id));
    const validRegions = new Set(REGIONS.map((r) => r.id));
    const curatedIds = Array.isArray(obj.curatedIds) ? obj.curatedIds.filter((id) => typeof id === "string" && validStoryIds.has(id)) : [];
    const unfurledRegions = Array.isArray(obj.unfurledRegions) ? obj.unfurledRegions.filter((r) => typeof r === "string" && validRegions.has(r)) : [];
    const inspectedDossiers = {};
    if (obj.inspectedDossiers && typeof obj.inspectedDossiers === "object") {
      for (const [k, v] of Object.entries(obj.inspectedDossiers)) {
        if (validStoryIds.has(k) && Array.isArray(v)) {
          inspectedDossiers[k] = v.filter(
            (c) => c === "customs" || c === "idioms" || c === "historical_shifts"
          );
        }
      }
    }
    return {
      schemaVersion: 1,
      curatedIds,
      inspectedDossiers,
      unfurledRegions,
      score: Number.isFinite(obj.score) ? Number(obj.score) : 0,
      misreads: Number.isFinite(obj.misreads) ? Number(obj.misreads) : 0,
      completedOnce: Boolean(obj.completedOnce)
    };
  }
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    let saveData = sanitizeSave(await loadState(SAVE_KEY, DEFAULT_SAVE));
    let screen = "title";
    let activeStoryId = null;
    let paused = false;
    const audio = new AtlasAudio();
    const atlasScene = new AtlasScene();
    atlasScene.setInitialProgress(saveData.curatedIds, saveData.unfurledRegions);
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#1d140e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [atlasScene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const persistCheckpoint = () => {
      void saveState(SAVE_KEY, saveData);
    };
    registerAutoSave(() => ({ [SAVE_KEY]: saveData }), { intervalMs: 12e3 });
    const ui = new OverlayUI({
      onStart: () => {
        screen = "playing";
        atlasScene.setInteractiveEnabled(true);
        void audio.unlockAndStart();
        audio.playSfx("page_turn");
        syncWindowState();
      },
      onRecordDossier: (storyId, category) => {
        const current = saveData.inspectedDossiers[storyId] ?? [];
        if (!current.includes(category)) {
          saveData.inspectedDossiers[storyId] = [...current, category];
          saveData.score += 15;
          persistCheckpoint();
          ui.refreshHud();
          syncWindowState();
        }
      },
      onRecordMisread: () => {
        saveData.misreads += 1;
        persistCheckpoint();
        syncWindowState();
      },
      onCurateStory: (story, consultedCount) => {
        let regionUnfurled = null;
        let atlasComplete = false;
        if (!saveData.curatedIds.includes(story.id)) {
          saveData.curatedIds = [...saveData.curatedIds, story.id];
          saveData.score += 100 + consultedCount * 20;
          gameEvents.emit("pin:curated", story.id, story.regionId);
          const regionStories = getStoriesByRegion(story.regionId);
          const regionDone = regionStories.every((s) => saveData.curatedIds.includes(s.id));
          if (regionDone && !saveData.unfurledRegions.includes(story.regionId)) {
            saveData.unfurledRegions = [...saveData.unfurledRegions, story.regionId];
            saveData.score += 150;
            regionUnfurled = story.regionId;
          }
          if (saveData.curatedIds.length === STORIES.length) {
            saveData.completedOnce = true;
            atlasComplete = true;
          }
          persistCheckpoint();
          syncWindowState();
        }
        return { regionUnfurled, atlasComplete };
      },
      onToggleMute: () => {
        void audio.unlockAndStart();
        return audio.toggleMute();
      },
      onReset: () => {
        saveData = structuredClone(DEFAULT_SAVE);
        void deleteState(SAVE_KEY);
        gameEvents.emit("atlas:reset");
        ui.refreshTitleButtons();
        ui.refreshHud();
        syncWindowState();
      },
      getSave: () => saveData,
      setScreen: (next) => {
        screen = next;
        syncWindowState();
      },
      setActiveStoryId: (id) => {
        activeStoryId = id;
        syncWindowState();
      }
    });
    ui.updateMuteLabel(audio.isMuted());
    const buildState = () => ({
      screen,
      score: saveData.score,
      lives: 3,
      curatedCount: saveData.curatedIds.length,
      totalStories: STORIES.length,
      unfurledRegions: [...saveData.unfurledRegions],
      activeStoryId,
      player: {
        curatedCount: saveData.curatedIds.length,
        unfurledCount: saveData.unfurledRegions.length,
        misreads: saveData.misreads
      }
    });
    const syncWindowState = () => {
      if (window.game) {
        window.game.state = buildState();
      }
    };
    window.game = {
      state: buildState(),
      sim(seconds) {
        if (paused) return;
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          atlasScene.stepSimulation(dt);
        }
        syncWindowState();
      },
      pause() {
        paused = true;
        phaserGame.scene.pause("AtlasScene");
      },
      resume() {
        paused = false;
        phaserGame.scene.resume("AtlasScene");
      },
      startGame() {
        ui.enterAtlas(false);
      },
      openStory(storyId) {
        if (screen === "title") ui.enterAtlas(false);
        ui.openStoryModal(storyId);
      },
      closeStory() {
        ui.closeStoryModal();
      },
      inspectDossier(category) {
        ui.selectDossier(category);
      },
      chooseInterpretation(choiceIndex) {
        ui.handleChoice(choiceIndex);
      },
      resetCuration() {
        saveData = structuredClone(DEFAULT_SAVE);
        void deleteState(SAVE_KEY);
        gameEvents.emit("atlas:reset");
        ui.refreshHud();
        syncWindowState();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWdRVU1wRy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZXZlbnRzLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9zdG9yaWVzLnRzIiwgIi4uL3NyYy9zY2VuZXMvQXRsYXNTY2VuZS50cyIsICIuLi9zcmMvdWkvT3ZlcmxheVVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBkZWxldGVTdGF0ZSwgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEF0bGFzQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFJFR0lPTlMsIFNUT1JJRVMsIGdldFN0b3JpZXNCeVJlZ2lvbiB9IGZyb20gJy4vZGF0YS9zdG9yaWVzJztcbmltcG9ydCB7IGdhbWVFdmVudHMgfSBmcm9tICcuL2V2ZW50cyc7XG5pbXBvcnQgeyBBdGxhc1NjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQXRsYXNTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IEN1cmF0b3JTYXZlRGF0YSwgRG9zc2llckNhdGVnb3J5LCBHYW1lU2NyZWVuLCBSZWdpb25JZCwgU3RvcnlQaW5EYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBPdmVybGF5VUkgfSBmcm9tICcuL3VpL092ZXJsYXlVSSc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3ZvaWNlc19hdGxhc19zYXZlX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBDdXJhdG9yU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGN1cmF0ZWRJZHM6IFtdLFxuICBpbnNwZWN0ZWREb3NzaWVyczoge30sXG4gIHVuZnVybGVkUmVnaW9uczogW10sXG4gIHNjb3JlOiAwLFxuICBtaXNyZWFkczogMCxcbiAgY29tcGxldGVkT25jZTogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogQ3VyYXRvclNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFBhcnRpYWw8Q3VyYXRvclNhdmVEYXRhPjtcbiAgY29uc3QgdmFsaWRTdG9yeUlkcyA9IG5ldyBTZXQoU1RPUklFUy5tYXAoKHMpID0+IHMuaWQpKTtcbiAgY29uc3QgdmFsaWRSZWdpb25zID0gbmV3IFNldDxzdHJpbmc+KFJFR0lPTlMubWFwKChyKSA9PiByLmlkKSk7XG5cbiAgY29uc3QgY3VyYXRlZElkcyA9IEFycmF5LmlzQXJyYXkob2JqLmN1cmF0ZWRJZHMpXG4gICAgPyBvYmouY3VyYXRlZElkcy5maWx0ZXIoKGlkKTogaWQgaXMgc3RyaW5nID0+IHR5cGVvZiBpZCA9PT0gJ3N0cmluZycgJiYgdmFsaWRTdG9yeUlkcy5oYXMoaWQpKVxuICAgIDogW107XG5cbiAgY29uc3QgdW5mdXJsZWRSZWdpb25zID0gQXJyYXkuaXNBcnJheShvYmoudW5mdXJsZWRSZWdpb25zKVxuICAgID8gb2JqLnVuZnVybGVkUmVnaW9ucy5maWx0ZXIoKHIpOiByIGlzIFJlZ2lvbklkID0+IHR5cGVvZiByID09PSAnc3RyaW5nJyAmJiB2YWxpZFJlZ2lvbnMuaGFzKHIpKVxuICAgIDogW107XG5cbiAgY29uc3QgaW5zcGVjdGVkRG9zc2llcnM6IFJlY29yZDxzdHJpbmcsIERvc3NpZXJDYXRlZ29yeVtdPiA9IHt9O1xuICBpZiAob2JqLmluc3BlY3RlZERvc3NpZXJzICYmIHR5cGVvZiBvYmouaW5zcGVjdGVkRG9zc2llcnMgPT09ICdvYmplY3QnKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMob2JqLmluc3BlY3RlZERvc3NpZXJzKSkge1xuICAgICAgaWYgKHZhbGlkU3RvcnlJZHMuaGFzKGspICYmIEFycmF5LmlzQXJyYXkodikpIHtcbiAgICAgICAgaW5zcGVjdGVkRG9zc2llcnNba10gPSB2LmZpbHRlcihcbiAgICAgICAgICAoYyk6IGMgaXMgRG9zc2llckNhdGVnb3J5ID0+IGMgPT09ICdjdXN0b21zJyB8fCBjID09PSAnaWRpb21zJyB8fCBjID09PSAnaGlzdG9yaWNhbF9zaGlmdHMnXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGN1cmF0ZWRJZHMsXG4gICAgaW5zcGVjdGVkRG9zc2llcnMsXG4gICAgdW5mdXJsZWRSZWdpb25zLFxuICAgIHNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLnNjb3JlKSA/IE51bWJlcihvYmouc2NvcmUpIDogMCxcbiAgICBtaXNyZWFkczogTnVtYmVyLmlzRmluaXRlKG9iai5taXNyZWFkcykgPyBOdW1iZXIob2JqLm1pc3JlYWRzKSA6IDAsXG4gICAgY29tcGxldGVkT25jZTogQm9vbGVhbihvYmouY29tcGxldGVkT25jZSksXG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgbG9jYWwgT0ZMIFNwZWN0cmFsIGZvbnQgdG8gZmluaXNoIGxvYWRpbmcgYmVmb3JlIGRyYXdpbmcgUGhhc2VyIGNhbnZhcyBsYWJlbHNcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIGxldCBzYXZlRGF0YSA9IHNhbml0aXplU2F2ZShhd2FpdCBsb2FkU3RhdGU8Q3VyYXRvclNhdmVEYXRhPihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKSk7XG4gIGxldCBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBsZXQgYWN0aXZlU3RvcnlJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBwYXVzZWQgPSBmYWxzZTtcblxuICBjb25zdCBhdWRpbyA9IG5ldyBBdGxhc0F1ZGlvKCk7XG4gIGNvbnN0IGF0bGFzU2NlbmUgPSBuZXcgQXRsYXNTY2VuZSgpO1xuICBhdGxhc1NjZW5lLnNldEluaXRpYWxQcm9ncmVzcyhzYXZlRGF0YS5jdXJhdGVkSWRzLCBzYXZlRGF0YS51bmZ1cmxlZFJlZ2lvbnMpO1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWQxNDBlJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2F0bGFzU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgY29uc3QgcGVyc2lzdENoZWNrcG9pbnQgPSAoKSA9PiB7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHNhdmVEYXRhKTtcbiAgfTtcblxuICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IHNhdmVEYXRhIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuXG4gIGNvbnN0IHVpID0gbmV3IE92ZXJsYXlVSSh7XG4gICAgb25TdGFydDogKCkgPT4ge1xuICAgICAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgYXRsYXNTY2VuZS5zZXRJbnRlcmFjdGl2ZUVuYWJsZWQodHJ1ZSk7XG4gICAgICB2b2lkIGF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdwYWdlX3R1cm4nKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgb25SZWNvcmREb3NzaWVyOiAoc3RvcnlJZDogc3RyaW5nLCBjYXRlZ29yeTogRG9zc2llckNhdGVnb3J5KSA9PiB7XG4gICAgICBjb25zdCBjdXJyZW50ID0gc2F2ZURhdGEuaW5zcGVjdGVkRG9zc2llcnNbc3RvcnlJZF0gPz8gW107XG4gICAgICBpZiAoIWN1cnJlbnQuaW5jbHVkZXMoY2F0ZWdvcnkpKSB7XG4gICAgICAgIHNhdmVEYXRhLmluc3BlY3RlZERvc3NpZXJzW3N0b3J5SWRdID0gWy4uLmN1cnJlbnQsIGNhdGVnb3J5XTtcbiAgICAgICAgc2F2ZURhdGEuc2NvcmUgKz0gMTU7XG4gICAgICAgIHBlcnNpc3RDaGVja3BvaW50KCk7XG4gICAgICAgIHVpLnJlZnJlc2hIdWQoKTtcbiAgICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBvblJlY29yZE1pc3JlYWQ6ICgpID0+IHtcbiAgICAgIHNhdmVEYXRhLm1pc3JlYWRzICs9IDE7XG4gICAgICBwZXJzaXN0Q2hlY2twb2ludCgpO1xuICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSxcbiAgICBvbkN1cmF0ZVN0b3J5OiAoc3Rvcnk6IFN0b3J5UGluRGF0YSwgY29uc3VsdGVkQ291bnQ6IG51bWJlcikgPT4ge1xuICAgICAgbGV0IHJlZ2lvblVuZnVybGVkOiBSZWdpb25JZCB8IG51bGwgPSBudWxsO1xuICAgICAgbGV0IGF0bGFzQ29tcGxldGUgPSBmYWxzZTtcblxuICAgICAgaWYgKCFzYXZlRGF0YS5jdXJhdGVkSWRzLmluY2x1ZGVzKHN0b3J5LmlkKSkge1xuICAgICAgICBzYXZlRGF0YS5jdXJhdGVkSWRzID0gWy4uLnNhdmVEYXRhLmN1cmF0ZWRJZHMsIHN0b3J5LmlkXTtcbiAgICAgICAgc2F2ZURhdGEuc2NvcmUgKz0gMTAwICsgY29uc3VsdGVkQ291bnQgKiAyMDtcbiAgICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdwaW46Y3VyYXRlZCcsIHN0b3J5LmlkLCBzdG9yeS5yZWdpb25JZCk7XG5cbiAgICAgICAgY29uc3QgcmVnaW9uU3RvcmllcyA9IGdldFN0b3JpZXNCeVJlZ2lvbihzdG9yeS5yZWdpb25JZCk7XG4gICAgICAgIGNvbnN0IHJlZ2lvbkRvbmUgPSByZWdpb25TdG9yaWVzLmV2ZXJ5KChzKSA9PiBzYXZlRGF0YS5jdXJhdGVkSWRzLmluY2x1ZGVzKHMuaWQpKTtcbiAgICAgICAgaWYgKHJlZ2lvbkRvbmUgJiYgIXNhdmVEYXRhLnVuZnVybGVkUmVnaW9ucy5pbmNsdWRlcyhzdG9yeS5yZWdpb25JZCkpIHtcbiAgICAgICAgICBzYXZlRGF0YS51bmZ1cmxlZFJlZ2lvbnMgPSBbLi4uc2F2ZURhdGEudW5mdXJsZWRSZWdpb25zLCBzdG9yeS5yZWdpb25JZF07XG4gICAgICAgICAgc2F2ZURhdGEuc2NvcmUgKz0gMTUwO1xuICAgICAgICAgIHJlZ2lvblVuZnVybGVkID0gc3RvcnkucmVnaW9uSWQ7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoc2F2ZURhdGEuY3VyYXRlZElkcy5sZW5ndGggPT09IFNUT1JJRVMubGVuZ3RoKSB7XG4gICAgICAgICAgc2F2ZURhdGEuY29tcGxldGVkT25jZSA9IHRydWU7XG4gICAgICAgICAgYXRsYXNDb21wbGV0ZSA9IHRydWU7XG4gICAgICAgIH1cblxuICAgICAgICBwZXJzaXN0Q2hlY2twb2ludCgpO1xuICAgICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHsgcmVnaW9uVW5mdXJsZWQsIGF0bGFzQ29tcGxldGUgfTtcbiAgICB9LFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgdm9pZCBhdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgcmV0dXJuIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB9LFxuICAgIG9uUmVzZXQ6ICgpID0+IHtcbiAgICAgIHNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgICB2b2lkIGRlbGV0ZVN0YXRlKFNBVkVfS0VZKTtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgnYXRsYXM6cmVzZXQnKTtcbiAgICAgIHVpLnJlZnJlc2hUaXRsZUJ1dHRvbnMoKTtcbiAgICAgIHVpLnJlZnJlc2hIdWQoKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgZ2V0U2F2ZTogKCkgPT4gc2F2ZURhdGEsXG4gICAgc2V0U2NyZWVuOiAobmV4dDogR2FtZVNjcmVlbikgPT4ge1xuICAgICAgc2NyZWVuID0gbmV4dDtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2V0QWN0aXZlU3RvcnlJZDogKGlkOiBzdHJpbmcgfCBudWxsKSA9PiB7XG4gICAgICBhY3RpdmVTdG9yeUlkID0gaWQ7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICB9KTtcblxuICB1aS51cGRhdGVNdXRlTGFiZWwoYXVkaW8uaXNNdXRlZCgpKTtcblxuICBjb25zdCBidWlsZFN0YXRlID0gKCkgPT4gKHtcbiAgICBzY3JlZW4sXG4gICAgc2NvcmU6IHNhdmVEYXRhLnNjb3JlLFxuICAgIGxpdmVzOiAzLFxuICAgIGN1cmF0ZWRDb3VudDogc2F2ZURhdGEuY3VyYXRlZElkcy5sZW5ndGgsXG4gICAgdG90YWxTdG9yaWVzOiBTVE9SSUVTLmxlbmd0aCxcbiAgICB1bmZ1cmxlZFJlZ2lvbnM6IFsuLi5zYXZlRGF0YS51bmZ1cmxlZFJlZ2lvbnNdLFxuICAgIGFjdGl2ZVN0b3J5SWQsXG4gICAgcGxheWVyOiB7XG4gICAgICBjdXJhdGVkQ291bnQ6IHNhdmVEYXRhLmN1cmF0ZWRJZHMubGVuZ3RoLFxuICAgICAgdW5mdXJsZWRDb3VudDogc2F2ZURhdGEudW5mdXJsZWRSZWdpb25zLmxlbmd0aCxcbiAgICAgIG1pc3JlYWRzOiBzYXZlRGF0YS5taXNyZWFkcyxcbiAgICB9LFxuICB9KTtcblxuICBjb25zdCBzeW5jV2luZG93U3RhdGUgPSAoKSA9PiB7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IGJ1aWxkU3RhdGUoKTtcbiAgICB9XG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IGJ1aWxkU3RhdGUoKSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBpZiAocGF1c2VkKSByZXR1cm47XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBhdGxhc1NjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBwYXVzZWQgPSB0cnVlO1xuICAgICAgcGhhc2VyR2FtZS5zY2VuZS5wYXVzZSgnQXRsYXNTY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgcGF1c2VkID0gZmFsc2U7XG4gICAgICBwaGFzZXJHYW1lLnNjZW5lLnJlc3VtZSgnQXRsYXNTY2VuZScpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgdWkuZW50ZXJBdGxhcyhmYWxzZSk7XG4gICAgfSxcbiAgICBvcGVuU3Rvcnkoc3RvcnlJZDogc3RyaW5nKSB7XG4gICAgICBpZiAoc2NyZWVuID09PSAndGl0bGUnKSB1aS5lbnRlckF0bGFzKGZhbHNlKTtcbiAgICAgIHVpLm9wZW5TdG9yeU1vZGFsKHN0b3J5SWQpO1xuICAgIH0sXG4gICAgY2xvc2VTdG9yeSgpIHtcbiAgICAgIHVpLmNsb3NlU3RvcnlNb2RhbCgpO1xuICAgIH0sXG4gICAgaW5zcGVjdERvc3NpZXIoY2F0ZWdvcnk6IERvc3NpZXJDYXRlZ29yeSkge1xuICAgICAgdWkuc2VsZWN0RG9zc2llcihjYXRlZ29yeSk7XG4gICAgfSxcbiAgICBjaG9vc2VJbnRlcnByZXRhdGlvbihjaG9pY2VJbmRleDogbnVtYmVyKSB7XG4gICAgICB1aS5oYW5kbGVDaG9pY2UoY2hvaWNlSW5kZXgpO1xuICAgIH0sXG4gICAgcmVzZXRDdXJhdGlvbigpIHtcbiAgICAgIHNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgICB2b2lkIGRlbGV0ZVN0YXRlKFNBVkVfS0VZKTtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgnYXRsYXM6cmVzZXQnKTtcbiAgICAgIHVpLnJlZnJlc2hIdWQoKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgdHlwZSB7IFJlZ2lvbklkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdwYWdlX3R1cm4nXG4gIHwgJ3F1aWxsX3NjcmF0Y2gnXG4gIHwgJ2Rvc3NpZXJfdW5zZWFsJ1xuICB8ICdwaW5fY2hpbWUnXG4gIHwgJ3RhcGVzdHJ5X3VuZnVybCdcbiAgfCAnbWlzcmVhZF9ub3RlJztcblxuZXhwb3J0IGludGVyZmFjZSBHYW1lRXZlbnRzIHtcbiAgJ2F0bGFzOnJlYWR5JzogKCkgPT4gdm9pZDtcbiAgJ3BpbjpzZWxlY3QnOiAoc3RvcnlJZDogc3RyaW5nKSA9PiB2b2lkO1xuICAncGluOmN1cmF0ZWQnOiAoc3RvcnlJZDogc3RyaW5nLCByZWdpb25JZDogUmVnaW9uSWQpID0+IHZvaWQ7XG4gICdyZWdpb246Zm9jdXMnOiAocmVnaW9uSWQ6IFJlZ2lvbklkKSA9PiB2b2lkO1xuICAncmVnaW9uOnVuZnVybCc6IChyZWdpb25JZDogUmVnaW9uSWQpID0+IHZvaWQ7XG4gICdhdGxhczpyZXNldCc6ICgpID0+IHZvaWQ7XG4gICdhdWRpbzpzZngnOiAobmFtZTogU2Z4TmFtZSkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNvbnN0IGdhbWVFdmVudHMgPSBuZXcgRXZlbnRFbWl0dGVyPEdhbWVFdmVudHM+KCk7XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBnYW1lRXZlbnRzLCB0eXBlIFNmeE5hbWUgfSBmcm9tICcuL2V2ZW50cyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2xpYnJhcnlfYW1iaWVuY2UubXAzJyxcbiAgcGFnZV90dXJuOiAnYXNzZXRzL2F1ZGlvL3BhZ2VfdHVybi53YXYnLFxuICBxdWlsbF9zY3JhdGNoOiAnYXNzZXRzL2F1ZGlvL3F1aWxsX3NjcmF0Y2gud2F2JyxcbiAgZG9zc2llcl91bnNlYWw6ICdhc3NldHMvYXVkaW8vZG9zc2llcl91bnNlYWwud2F2JyxcbiAgcGluX2NoaW1lOiAnYXNzZXRzL2F1ZGlvL3Bpbl9jaGltZS53YXYnLFxuICB0YXBlc3RyeV91bmZ1cmw6ICdhc3NldHMvYXVkaW8vdGFwZXN0cnlfdW5mdXJsLndhdicsXG4gIG1pc3JlYWRfbm90ZTogJ2Fzc2V0cy9hdWRpby9taXNyZWFkX25vdGUud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBBdGxhc0F1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHF1aWxsVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAndm9pY2VzX2F0bGFzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNjAsXG4gICAgfSk7XG5cbiAgICBnYW1lRXZlbnRzLm9uKCdhdWRpbzpzZngnLCAobmFtZTogU2Z4TmFtZSkgPT4ge1xuICAgICAgdGhpcy5wbGF5U2Z4KG5hbWUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHVubG9ja0FuZFN0YXJ0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZChUUkFDS1MpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiAxMjAwIH0pO1xuICAgICAgdGhpcy5zY2hlZHVsZUFtYmllbnRRdWlsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KG5hbWU6IFNmeE5hbWUpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgY29uc3Qgdm9sdW1lTWFwOiBSZWNvcmQ8U2Z4TmFtZSwgbnVtYmVyPiA9IHtcbiAgICAgIHBhZ2VfdHVybjogMC42NSxcbiAgICAgIHF1aWxsX3NjcmF0Y2g6IDAuMzgsXG4gICAgICBkb3NzaWVyX3Vuc2VhbDogMC42LFxuICAgICAgcGluX2NoaW1lOiAwLjc1LFxuICAgICAgdGFwZXN0cnlfdW5mdXJsOiAwLjgyLFxuICAgICAgbWlzcmVhZF9ub3RlOiAwLjYsXG4gICAgfTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChuYW1lLCB7XG4gICAgICB2b2x1bWU6IHZvbHVtZU1hcFtuYW1lXSA/PyAwLjY1LFxuICAgICAgaml0dGVyOiBuYW1lID09PSAncGFnZV90dXJuJyB8fCBuYW1lID09PSAncXVpbGxfc2NyYXRjaCcgPyAwLjA2IDogMC4wMixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2NoZWR1bGVBbWJpZW50UXVpbGwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucXVpbGxUaW1lciAhPT0gbnVsbCkgcmV0dXJuO1xuICAgIGNvbnN0IGxvb3AgPSAoKSA9PiB7XG4gICAgICBjb25zdCBkZWxheSA9IDE0MDAwICsgTWF0aC5yYW5kb20oKSAqIDE0MDAwO1xuICAgICAgdGhpcy5xdWlsbFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMubWFuYWdlci5pc011dGVkKCkgJiYgZG9jdW1lbnQudmlzaWJpbGl0eVN0YXRlID09PSAndmlzaWJsZScpIHtcbiAgICAgICAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgncXVpbGxfc2NyYXRjaCcsIHsgdm9sdW1lOiAwLjE2LCBqaXR0ZXI6IDAuMDggfSk7XG4gICAgICAgIH1cbiAgICAgICAgbG9vcCgpO1xuICAgICAgfSwgZGVsYXkpO1xuICAgIH07XG4gICAgbG9vcCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucXVpbGxUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnF1aWxsVGltZXIpO1xuICAgICAgdGhpcy5xdWlsbFRpbWVyID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgUmVnaW9uTWV0YSwgU3RvcnlQaW5EYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUkVHSU9OUzogUmVnaW9uTWV0YVtdID0gW1xuICB7XG4gICAgaWQ6ICdhbWVyaWNhcycsXG4gICAgbmFtZTogJ1RoZSBBbWVyaWNhcycsXG4gICAgdGFwZXN0cnlLZXk6ICd0YXBlc3RyeV9hbWVyaWNhcycsXG4gICAgdGFwZXN0cnlUaXRsZTogJ1RhcGVzdHJ5IG9mIFdvdmVuIE1lbW9yeScsXG4gICAgdGFwZXN0cnlTdWJ0aXRsZTogJ1RoZSBBbWVyaWNhcyBcdTIwMTQgS25vdHRlZCBSZWNvcmRzICYgUm9vdGVkIERpYXNwb3JhcycsXG4gICAgdGFwZXN0cnlYOiAwLjI3NSxcbiAgICB0YXBlc3RyeVk6IDAuNTQsXG4gICAgdGFwZXN0cnlTY2FsZTogMC41NCxcbiAgICB0aGVtZVN1bW1hcnk6ICdJbmRpZ2Vub3VzIHJlY29yZC1rZWVwaW5nLCBjb2xvbmlhbCBsYW5kIHNoaWZ0cywgYW5kIGltbWlncmFudCBjdWx0dXJhbCBlbmR1cmFuY2UuJyxcbiAgICBhY2NlbnRDb2xvcjogMHhkOThhMzYsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V1cm9wZScsXG4gICAgbmFtZTogJ0V1cm9wZScsXG4gICAgdGFwZXN0cnlLZXk6ICd0YXBlc3RyeV9ldXJvcGUnLFxuICAgIHRhcGVzdHJ5VGl0bGU6ICdUYXBlc3RyeSBvZiBCZWxscyAmIFRocmVzaG9sZHMnLFxuICAgIHRhcGVzdHJ5U3VidGl0bGU6ICdFdXJvcGUgXHUyMDE0IEluZHVzdHJpYWwgVHJhbnNpdGlvbnMgJiBCb3JkZXJsYW5kIEtpbnNoaXAnLFxuICAgIHRhcGVzdHJ5WDogMC41MixcbiAgICB0YXBlc3RyeVk6IDAuMjMsXG4gICAgdGFwZXN0cnlTY2FsZTogMC40NCxcbiAgICB0aGVtZVN1bW1hcnk6ICdJbmR1c3RyaWFsIGxhYm9yIGRpZ25pdHksIHNoaWZ0aW5nIGJvcmRlcnMsIGFuZCBlbmR1cmluZyBmb2xrIGhvc3BpdGFsaXR5LicsXG4gICAgYWNjZW50Q29sb3I6IDB4NGI2ZmE4LFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZnJpY2EnLFxuICAgIG5hbWU6ICdBZnJpY2EnLFxuICAgIHRhcGVzdHJ5S2V5OiAndGFwZXN0cnlfYWZyaWNhJyxcbiAgICB0YXBlc3RyeVRpdGxlOiAnVGFwZXN0cnkgb2YgdGhlIFNwb2tlbiBDYW5vcHknLFxuICAgIHRhcGVzdHJ5U3VidGl0bGU6ICdBZnJpY2EgXHUyMDE0IE9yYWwgSnVyaXNwcnVkZW5jZSAmIENlcmVtb25pYWwgUHJlc2VuY2UnLFxuICAgIHRhcGVzdHJ5WDogMC41MzUsXG4gICAgdGFwZXN0cnlZOiAwLjY1LFxuICAgIHRhcGVzdHJ5U2NhbGU6IDAuNTAsXG4gICAgdGhlbWVTdW1tYXJ5OiAnUHJvdmVyYmlhbCBvcmFsIHRlc3RpbW9ueSB1bmRlciBjb2xvbmlhbCBydWxlIGFuZCBob3NwaXRhbGl0eSBhbWlkIHVyYmFuIHNwZWVkLicsXG4gICAgYWNjZW50Q29sb3I6IDB4M2I4YzVhLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhc2lhJyxcbiAgICBuYW1lOiAnQXNpYScsXG4gICAgdGFwZXN0cnlLZXk6ICd0YXBlc3RyeV9hc2lhJyxcbiAgICB0YXBlc3RyeVRpdGxlOiAnVGFwZXN0cnkgb2YgR29sZCAmIE1vbnNvb24nLFxuICAgIHRhcGVzdHJ5U3VidGl0bGU6ICdBc2lhIFx1MjAxNCBDcmFmdHNtYW5zaGlwIGluIFRyYW5zaXRpb24gJiBQYXJ0ZWQgVGhyZXNob2xkcycsXG4gICAgdGFwZXN0cnlYOiAwLjc3LFxuICAgIHRhcGVzdHJ5WTogMC4zNCxcbiAgICB0YXBlc3RyeVNjYWxlOiAwLjUyLFxuICAgIHRoZW1lU3VtbWFyeTogJ0FydGlzYW4gZ3JhY2UgaW4gYW4gYWdlIG9mIHN0ZWFtIGFuZCBwb2V0aWMgcmVtZW1icmFuY2UgYWNyb3NzIG5ld2x5IGRyYXduIGJvcmRlcnMuJyxcbiAgICBhY2NlbnRDb2xvcjogMHhjMjQ4M2IsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU1RPUklFUzogU3RvcnlQaW5EYXRhW10gPSBbXG4gIC8vID09PT09PT09PT09PT09PT09PT09PSBBTUVSSUNBUyA9PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnYW1lcmljYXNfbGVkZ2VyJyxcbiAgICByZWdpb25JZDogJ2FtZXJpY2FzJyxcbiAgICB0aXRsZTogJ1RoZSBTYWx0LUdsYXNzIExlZGdlcicsXG4gICAgYXV0aG9yOiAnTWFyaXNvbCBWYWxlbnp1ZWxhJyxcbiAgICBlcmE6ICcxODk0JyxcbiAgICBzZXR0aW5nOiAnQW5kZWFuIEhpZ2hsYW5kcycsXG4gICAgaGlzdG9yaWNhbEZvcmNlOiAnQ29sb25pYWxpc20gJiBPcmFsIFRyYWRpdGlvbicsXG4gICAgbWFwWDogMC4zMCxcbiAgICBtYXBZOiAwLjY5LFxuICAgIGV4Y2VycHQ6IFtcbiAgICAgICdXaGVuIHRoZSByYWlsd2F5IHN1cnZleW9yIHNwcmVhZCBoaXMgbGluZW4gZGVlZCBhY3Jvc3MgdGhlIHN0b25lIHdhbGwsIHRoZSBkaXN0cmljdCBjbGVyayBkaXBwZWQgYSBzdGVlbCBuaWIgYW5kIHBvaW50ZWQgdG8gdGhlIGJsYW5rIGxpbmUgYmVzaWRlIERvXHUwMEYxYSBDYXlldGFuYVx1MjAxOXMgbmFtZS4gXCJKdXN0IGEgY3Jvc3MsIGdyYW5kbW90aGVyLFwiIGhlIG11cm11cmVkLCBnbGFuY2luZyBhdCB0aGUgaW1wYXRpZW50IGVuZ2luZWVycy4gXCJBIG1hcmsgaXMgYWxsIHRoZSB0cmlidW5hbCBuZWVkcyB0byBjbG9zZSB0aGUgYm91bmRhcnkuXCInLFxuICAgICAgJ0NheWV0YW5hIGRpZCBub3QgdG91Y2ggdGhlIHBlbi4gRnJvbSBoZXIgc2hhd2wgc2hlIGRyZXcgYSBicmFpZGVkIGxlbmd0aCBvZiBpbmRpZ28gYWxwYWNhIGNvcmQga25vdHRlZCBhdCBzZXZlbiB1bmV2ZW4gaW50ZXJ2YWxzLCBwcmVzc2VkIGl0cyBkYW1wZW5lZCBmcmluZ2UgaW50byB0aGUgaW5rd2VsbCwgYW5kIGxhaWQgdGhlIGRhcmsgY29yZCBzdHJhaWdodCBhY3Jvc3MgdGhlIHN1cnZleW9yXHUyMDE5cyBtYXJnaW4uJ1xuICAgIF0sXG4gICAgcGl2b3RhbE1vbWVudDogJ1doeSBkb2VzIENheWV0YW5hIGxheSB0aGUgaW5rZWQsIGtub3R0ZWQgaW5kaWdvIGNvcmQgYWNyb3NzIHRoZSBkZWVkIGluc3RlYWQgb2YgZHJhd2luZyBhbiBcIlhcIiB3aXRoIHRoZSBjbGVya1x1MjAxOXMgcGVuPycsXG4gICAgZG9zc2llcnM6IFtcbiAgICAgIHtcbiAgICAgICAgY2F0ZWdvcnk6ICdjdXN0b21zJyxcbiAgICAgICAgbGFiZWw6ICdDdXN0b21zJyxcbiAgICAgICAgdGl0bGU6ICdLbm90dGVkLUNvcmQgUmVjb3JkIEtlZXBpbmcnLFxuICAgICAgICBib2R5OiAnQWNyb3NzIHRoZSBoaWdoIEFuZGVzLCBlbGRlcnMgcHJlc2VydmVkIGxpbmVhZ2UsIHRyaWJ1dGUsIGFuZCBwYXN0dXJlIGJvdW5kYXJpZXMgaW4ga25vdHRlZCBkeWVkIGNvcmRzIGxvbmcgYmVmb3JlIHBhcGVyIGRlZWRzIGFycml2ZWQuIEVhY2gga25vdCBzcGFjaW5nIGVuY29kZWQgYSBzcGVjaWZpYyB0ZXJyYWNlLCBpcnJpZ2F0aW9uIHR1cm4sIG9yIGFuY2VzdHJhbCBhZ3JlZW1lbnQuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgY2F0ZWdvcnk6ICdpZGlvbXMnLFxuICAgICAgICBsYWJlbDogJ0lkaW9tcycsXG4gICAgICAgIHRpdGxlOiAnXCJBIE1hcmsgV2l0aG91dCBNZW1vcnlcIicsXG4gICAgICAgIGJvZHk6ICdIaWdobGFuZCB2aWxsYWdlcnMgdXNlZCB0aGUgcGhyYXNlIFwiYSBtYXJrIHdpdGhvdXQgbWVtb3J5XCIgZm9yIHRoZSBoYXN0eSBYIGZvcmNlZCBvbnRvIGlsbGl0ZXJhdGUgdGVuYW50cyBieSBvdXRzaWRlIGNsZXJrc1x1MjAxNGEgc3ltYm9sIHRoYXQgZXJhc2VkIHRoZSBoaXN0b3J5IG9mIGhvdyBsYW5kIHdhcyBzaGFyZWQgYW5kIHRlbmRlZC4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBjYXRlZ29yeTogJ2hpc3RvcmljYWxfc2hpZnRzJyxcbiAgICAgICAgbGFiZWw6ICdIaXN0b3JpY2FsIFNoaWZ0cycsXG4gICAgICAgIHRpdGxlOiAnMTg5MHMgSGlnaGxhbmQgUmFpbHdheSBFbmNsb3N1cmVzJyxcbiAgICAgICAgYm9keTogJ0xhdGUgbmluZXRlZW50aC1jZW50dXJ5IG1pbmVyYWwgcmFpbHdheXMgcmVkcmV3IGNvbW11bmFsIHBhc3R1cmVzIGludG8gcHJpdmF0ZSBjb3JyaWRvcnMuIFBhcGVyIHRyaWJ1bmFscyBvZnRlbiB0cmVhdGVkIGFuIFwiWFwiIGFzIGZ1bGwgc3VycmVuZGVyIG9mIGN1c3RvbWFyeSB3YXRlciBhbmQgZ3JhemluZyByaWdodHMuJ1xuICAgICAgfVxuICAgIF0sXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2EnLFxuICAgICAgICB0ZXh0OiAnU2hlIGlzIGRlbW9uc3RyYXRpbmcgdGhhdCBzaGUgY2Fubm90IGhvbGQgYSBzdGVlbCBwZW4gYW5kIGhvcGVzIHRoZSBjbGVyayB3aWxsIGZvcmdpdmUgaGVyIGNsdW1zaW5lc3MuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgY29uc2VxdWVuY2VUaXRsZTogJ1RoZSBEaXNtaXNzZWQgVGVzdGltb255JyxcbiAgICAgICAgY29uc2VxdWVuY2VTY2VuZTogJ01pc3Rha2luZyBoZXIgZ2VzdHVyZSBmb3IgaGVscGxlc3NuZXNzLCB0aGUgY2xlcmsgZ2VudGx5IGxpZnRzIHRoZSBjb3JkIGFzaWRlLCB3cmFwcyBoaXMgZmluZ2VycyBhcm91bmQgaGVyIHdyaXN0LCBhbmQgZ3VpZGVzIGhlciBoYW5kIGludG8gYSB0cmVtYmxpbmcgXCJYLlwiIEJ5IGF1dHVtbiwgdGhlIHNldmVuIHRlcnJhY2VkIHBhc3R1cmVzIGVuY29kZWQgaW4gaGVyIGtub3RzIGFyZSBmZW5jZWQgb2ZmIGZvciBjb2FsIGRlcG90cy4nLFxuICAgICAgICBjdXJhdG9yTm90ZTogJ1JlYWRpbmcgdGhlIGNvcmQgYXMgbWVyZSBpbmFiaWxpdHkgb3Zlcmxvb2tzIGJvdGggdGhlIEFuZGVhbiBrbm90dGVkLWNvcmQgYXJjaGl2YWwgdHJhZGl0aW9uIChDdXN0b21zKSBhbmQgdGhlIHZpbGxhZ2Vyc1x1MjAxOSBkaXN0cnVzdCBvZiBhbiBcIlhcIiAoSWRpb21zKS4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2InLFxuICAgICAgICB0ZXh0OiAnU2hlIGlzIGFzc2VydGluZyBhbiBvbGRlciwgcHJlY2lzZSBhcmNoaXZhbCByZWNvcmQgb2YgY29tbXVuYWwgYm91bmRhcmllcyByYXRoZXIgdGhhbiBzdXJyZW5kZXJpbmcgdGhlbSB0byBhIGJsYW5rIFwiWC5cIicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgaW5zaWdodFRpdGxlOiAnVHdvIEFyY2hpdmVzIENvbGxpZGUnLFxuICAgICAgICBpbnNpZ2h0RXhwbGFuYXRpb246ICdCeSBsYXlpbmcgaGVyIHNldmVuLWtub3R0ZWQgY29yZCBkaXJlY3RseSBhY3Jvc3MgdGhlIHN1cnZleW9yXHUyMDE5cyBpbmssIENheWV0YW5hIHJlZnVzZXMgdG8gbGV0IGhlciBjb21tdW5pdHlcdTIwMTlzIGhpc3RvcnkgYmUgcmVkdWNlZCB0byBhbiBpbGxpdGVyYXRlIFwiWC5cIiBIZXIgZ2VzdHVyZSBwbGFjZXMgYW4gSW5kaWdlbm91cyByZWNvcmQgc3lzdGVtIG9uIGVxdWFsIGZvb3Rpbmcgd2l0aCBjb2xvbmlhbCBwYXBlciBsYXcuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjJyxcbiAgICAgICAgdGV4dDogJ1NoZSBpcyBvZmZlcmluZyB0aGUgaW5kaWdvIGNvcmQgYXMgYSB3b3ZlbiBnaWZ0IHRvIGJyaWJlIHRoZSByYWlsd2F5IGVuZ2luZWVycyBpbnRvIHNwYXJpbmcgaGVyIGhvbWUuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgY29uc2VxdWVuY2VUaXRsZTogJ1RoZSBNaXNyZWFkIFRyaWJ1dGUnLFxuICAgICAgICBjb25zZXF1ZW5jZVNjZW5lOiAnVGhlIGNoaWVmIGVuZ2luZWVyIHBvY2tldHMgdGhlIGluZGlnbyBjb3JkIHdpdGggYSBwb2xpdGUgbm9kLCBwcmFpc2luZyBcImxvY2FsIGNyYWZ0LFwiIGFuZCBvcmRlcnMgaGlzIGNyZXcgdG8gZHJpdmUgaXJvbiBzdGFrZXMgc3RyYWlnaHQgdGhyb3VnaCB0aGUgdXBwZXIgY2FuYWwgYXQgZGF3bi4nLFxuICAgICAgICBjdXJhdG9yTm90ZTogJ1RyZWF0aW5nIHRoZSBjb3JkIGFzIGEgZGVjb3JhdGl2ZSBnaWZ0IG1pc3NlcyBpdHMgaGlzdG9yaWNhbCBmdW5jdGlvbiBhcyBhIGxlZ2FsIGJvdW5kYXJ5IHJlY29yZCBkdXJpbmcgdGhlIDE4OTBzIGVuY2xvc3VyZXMgKEN1c3RvbXMgJiBIaXN0b3JpY2FsIFNoaWZ0cykuJ1xuICAgICAgfVxuICAgIF1cbiAgfSxcbiAge1xuICAgIGlkOiAnYW1lcmljYXNfbGVtb24nLFxuICAgIHJlZ2lvbklkOiAnYW1lcmljYXMnLFxuICAgIHRpdGxlOiAnTGV0dGVycyB0byB0aGUgTGVtb24gVHJlZScsXG4gICAgYXV0aG9yOiAnTWF0ZW8gQ29yZGVybycsXG4gICAgZXJhOiAnMTk1OCcsXG4gICAgc2V0dGluZzogJ0NoaWNhZ28gU291dGggU2lkZScsXG4gICAgaGlzdG9yaWNhbEZvcmNlOiAnTWlncmF0aW9uICYgQ3VsdHVyYWwgTWVtb3J5JyxcbiAgICBtYXBYOiAwLjI0LFxuICAgIG1hcFk6IDAuMzcsXG4gICAgZXhjZXJwdDogW1xuICAgICAgJ09uIHRoZSBldmUgb2YgVG9tXHUwMEUxc1x1MjAxOXMgZGVwYXJ0dXJlIGZvciB0aGUgc3RhdGUgY29sbGVnZSwgc25vdyByYXR0bGVkIGFnYWluc3QgdGhlIHRoaXJkLWZsb29yIHJhZGlhdG9yLiBBYnVlbGEgSW5cdTAwRTlzIGtuZWx0IGJlc2lkZSB0aGUgY3JhY2tlZCB0ZXJyYWNvdHRhIHR1YiB3aGVyZSBhIHNwaW5kbHkgZHdhcmYgbGVtb24gdHJlZSBiYXJlbHkgc3Vydml2ZWQgdGhlIElsbGlub2lzIHdpbnRlciwgcHJlc3NpbmcgdGhyZWUgZHVsbCBjb3BwZXIgY2VudGF2b3MgZGVlcCBpbnRvIHRoZSBwb3R0aW5nIHNvaWwuJyxcbiAgICAgICdcIldlIG5lZWQgZXZlcnkgbmlja2VsIGZvciB5b3VyIGJ1cyBmYXJlLCBBYnVlbGEsXCIgVG9tXHUwMEUxcyB3aGlzcGVyZWQsIGVtYmFycmFzc2VkIGJ5IHRoZSBkYW1wIGRpcnQgb24gaGVyIGtudWNrbGVzLiBJblx1MDBFOXMgZGlkIG5vdCBsb29rIHVwLiBcIlRoZSBidXMgY2FycmllcyB5b3VyIGNvYXQsXCIgc2hlIGFuc3dlcmVkIHNvZnRseS4gXCJUaGUgcm9vdHMgY2FycnkgdGhlIGFkZHJlc3MuXCInXG4gICAgXSxcbiAgICBwaXZvdGFsTW9tZW50OiAnV2hhdCBkb2VzIEFidWVsYSBJblx1MDBFOXMgbWVhbiBieSBidXJ5aW5nIHRocmVlIGNvcHBlciBjb2lucyBiZW5lYXRoIHRoZSBwb3R0ZWQgbGVtb24gdHJlZSBhbmQgc2F5aW5nLCBcIlRoZSByb290cyBjYXJyeSB0aGUgYWRkcmVzc1wiPycsXG4gICAgZG9zc2llcnM6IFtcbiAgICAgIHtcbiAgICAgICAgY2F0ZWdvcnk6ICdjdXN0b21zJyxcbiAgICAgICAgbGFiZWw6ICdDdXN0b21zJyxcbiAgICAgICAgdGl0bGU6ICdGb3VuZGF0aW9uIENvaW5zIGZvciBhIE5ldyBUaHJlc2hvbGQnLFxuICAgICAgICBib2R5OiAnSW4gbWFueSBub3J0aGVybiBib3JkZXJsYW5kIHRvd25zLCBmYW1pbGllcyBidXJpZWQgb2xkIGNvcHBlciBjb2lucyBiZW5lYXRoIGEgY291cnR5YXJkIGZydWl0IHRyZWUgc28gdGhlIGhvdXNlaG9sZFx1MjAxOXMgbHVjayBhbmQgbGluZWFnZSByZW1haW5lZCBhbmNob3JlZCB3aGVuZXZlciBzb21lb25lIGxlZnQgdG8gc2VlayB3b3JrIGZhciBhd2F5LidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGNhdGVnb3J5OiAnaWRpb21zJyxcbiAgICAgICAgbGFiZWw6ICdJZGlvbXMnLFxuICAgICAgICB0aXRsZTogJ1wiQ2FycnlpbmcgdGhlIEFkZHJlc3NcIicsXG4gICAgICAgIGJvZHk6ICdBbW9uZyBtaWQtY2VudHVyeSBtaWdyYW50IGZhbWlsaWVzLCBcImtlZXBpbmcgdGhlIGFkZHJlc3NcIiBtZWFudCBtb3JlIHRoYW4gYSBzdHJlZXQgbnVtYmVyXHUyMDE0aXQgbWVhbnQgcmVtZW1iZXJpbmcgd2hvIHN0b29kIGJlaGluZCB5b3Ugc28gYXNzaW1pbGF0aW9uIG9yIGRpc3RhbmNlIHdvdWxkIG5vdCBzZXZlciB5b3VyIHZvaWNlLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGNhdGVnb3J5OiAnaGlzdG9yaWNhbF9zaGlmdHMnLFxuICAgICAgICBsYWJlbDogJ0hpc3RvcmljYWwgU2hpZnRzJyxcbiAgICAgICAgdGl0bGU6ICdQb3N0LVdhciBJbmR1c3RyaWFsIE1pZ3JhdGlvbiAmIEZpcnN0LUdlbmVyYXRpb24gQ29sbGVnZScsXG4gICAgICAgIGJvZHk6ICdJbiB0aGUgMTk1MHMsIGZhbWlsaWVzIHdobyBtaWdyYXRlZCBub3J0aCB0byBzdGVlbCBtaWxscyBhbmQgcmFpbCB5YXJkcyBvZnRlbiBzYXcgdGhlaXIgY2hpbGRyZW4gZW50ZXIgdW5pdmVyc2l0aWVzIHdoZXJlIGhvbWUgbGFuZ3VhZ2VzIGFuZCBydXJhbCBjdXN0b21zIGZlbHQgb3V0IG9mIHBsYWNlLidcbiAgICAgIH1cbiAgICBdLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhJyxcbiAgICAgICAgdGV4dDogJ1NoZSBpcyBoaWRpbmcgZW1lcmdlbmN5IHBvY2tldCBtb25leSBpbiB0aGUgc29pbCBiZWNhdXNlIHNoZSBkb2VzIG5vdCB0cnVzdCBiYW5rcyBpbiBDaGljYWdvLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGNvbnNlcXVlbmNlVGl0bGU6ICdUaGUgRHVnLVVwIEJsZXNzaW5nJyxcbiAgICAgICAgY29uc2VxdWVuY2VTY2VuZTogJ1RoaW5raW5nIHNoZSBoYXMgaGlkZGVuIHNwYXJlIGNoYW5nZSBmb3IgaGlzIHRyaXAsIFRvbVx1MDBFMXMgcXVpZXRseSBkaWdzIHRoZSB0aHJlZSBwZW5uaWVzIGJhY2sgb3V0IGJlZm9yZSBkYXduIGFuZCBsZWF2ZXMgYSBub3RlIHByb21pc2luZyB0byByZXBheSBoZXIuIFdoZW4gSW5cdTAwRTlzIGZpbmRzIHRoZSBkaXN0dXJiZWQgc29pbCwgc2hlIHNpZ2hzIGFuZCBjbG9zZXMgdGhlIGN1cnRhaW5zIGFnYWluc3QgdGhlIHNub3cuJyxcbiAgICAgICAgY3VyYXRvck5vdGU6ICdSZWFkaW5nIHRoZSBjb2lucyBhcyBsaXRlcmFsIHNhdmluZ3MgaWdub3JlcyB0aGUgYm9yZGVybGFuZCBob3VzZWhvbGQgY3VzdG9tIG9mIGFuY2hvcmluZyBhIHRyYXZlbGVyXHUyMDE5cyByZXR1cm4gdGhyb3VnaCBidXJpZWQgZm91bmRhdGlvbiBjb2lucyAoQ3VzdG9tcykuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiJyxcbiAgICAgICAgdGV4dDogJ1NoZSBpcyBzY29sZGluZyBUb21cdTAwRTFzIGZvciBsZWF2aW5nIHRoZSBmYW1pbHkgYXBhcnRtZW50IGFuZCBpbnNpc3RpbmcgaGUgc3RheSBpbiB0aGUgZmFjdG9yeSBuZWlnaGJvcmhvb2QuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgY29uc2VxdWVuY2VUaXRsZTogJ1RoZSBVbnNwb2tlbiBSaWZ0JyxcbiAgICAgICAgY29uc2VxdWVuY2VTY2VuZTogJ0JlbGlldmluZyBoaXMgZ3JhbmRtb3RoZXIgcmVzZW50cyBoaXMgc2Nob2xhcnNoaXAsIFRvbVx1MDBFMXMgbGVhdmVzIGhpcyB3aW50ZXIgY29hdCBpbiB0aGUgaGFsbCBhbmQgYm9hcmRzIHRoZSBncmV5aG91bmQgd2l0aG91dCBlbWJyYWNpbmcgaGVyLCBjb252aW5jZWQgaGUgbXVzdCBjaG9vc2UgYmV0d2VlbiBlZHVjYXRpb24gYW5kIGZhbWlseS4nLFxuICAgICAgICBjdXJhdG9yTm90ZTogJ0hlciB3b3JkcyBkbyBub3Qgb3Bwb3NlIGhpcyBkZXBhcnR1cmU7IHRoZXkgYWZmaXJtIHRoYXQgaGlzIGZhbWlseVx1MjAxOXMgcm9vdHMgd2lsbCBzdGVhZHkgaGltIGFzIGEgZmlyc3QtZ2VuZXJhdGlvbiBzdHVkZW50IGZhciBmcm9tIGhvbWUgKElkaW9tcyAmIEhpc3RvcmljYWwgU2hpZnRzKS4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MnLFxuICAgICAgICB0ZXh0OiAnU2hlIGlzIHBlcmZvcm1pbmcgYSBxdWlldCBibGVzc2luZyBvZiBiZWxvbmdpbmdcdTIwMTRhbmNob3JpbmcgaGlzIGhlcml0YWdlIHNvIGhlIGNhbiBzdGVwIGludG8gYSBuZXcgd29ybGQgd2l0aG91dCBsb3Npbmcgd2hlcmUgaGUgY29tZXMgZnJvbS4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGluc2lnaHRUaXRsZTogJ1Jvb3RzIFRoYXQgVHJhdmVsJyxcbiAgICAgICAgaW5zaWdodEV4cGxhbmF0aW9uOiAnRXZlbiBpbiBhIGNyYW1wZWQgd2ludGVyIGFwYXJ0bWVudCwgSW5cdTAwRTlzIGFkYXB0cyBhIGNvdXJ0eWFyZCBibGVzc2luZyB0byBhIHRlcnJhY290dGEgcG90LiBTaGUgcmVhc3N1cmVzIFRvbVx1MDBFMXMgdGhhdCBtb3ZpbmcgZm9yd2FyZCBpbnRvIHVuaXZlcnNpdHkgZG9lcyBub3QgZXJhc2UgaGlzIGZhbWlseVx1MjAxOXMgc29pbFx1MjAxNGl0IGNhcnJpZXMgdGhlaXIgYWRkcmVzcyB3aXRoIGhpbS4nXG4gICAgICB9XG4gICAgXVxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PSBFVVJPUEUgPT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2V1cm9wZV9hbG1hbmFjJyxcbiAgICByZWdpb25JZDogJ2V1cm9wZScsXG4gICAgdGl0bGU6IFwiVGhlIENoaW1uZXktU3dlZXAncyBBbG1hbmFjXCIsXG4gICAgYXV0aG9yOiAnSGVucmlrIExpbmRob2xtJyxcbiAgICBlcmE6ICcxODg0JyxcbiAgICBzZXR0aW5nOiAnTm9ydGhlcm4gSW5kdXN0cmlhbCBQb3J0JyxcbiAgICBoaXN0b3JpY2FsRm9yY2U6ICdNb2Rlcm5pemF0aW9uICYgQ2xhc3MgU2hpZnQnLFxuICAgIG1hcFg6IDAuNDg1LFxuICAgIG1hcFk6IDAuMjgsXG4gICAgZXhjZXJwdDogW1xuICAgICAgJ1doZW4gdGhlIGlyb253b3JrcyBzeW5kaWNhdGUgaW5zdGFsbGVkIHRoZSBuZXcgc3RlYW0gd2hpc3RsZSwgdGhlIGZvcmVtYW4gc2VudCB3b3JkIHRoYXQgb2xkIE1hc3RlciBCcmVnbWFuXHUyMDE5cyBkYXVnaHRlciBzaG91bGQgaGFuZCBvdmVyIHRoZSBicmFzcyBrZXkgdG8gdGhlIGNsb2NrLXRvd2VyIGJlbGZyeSBhdCBub29uLiBUaGUgZW50aXJlIHdoYXJmIGV4cGVjdGVkIEFzdHJpZCB0byBtYXJjaCBzdHJhaWdodCB0byB0aGUgY291bnRpbmctaG91c2UuJyxcbiAgICAgICdJbnN0ZWFkLCBhcyBtaWRuaWdodCBzdHJ1Y2ssIEFzdHJpZCB3YWxrZWQgYWxvbmUgdGhyb3VnaCB0aGUgZm9nLCBsYWlkIHRoZSBoZWF2eSBicmFzcyBrZXkgb24gdGhlIHdvcm4gbGltZXN0b25lIHN0ZXAgb2YgdGhlIHBhcmlzaCBhbG1zaG91c2UsIGFuZCByYW5nIHRoZSBzaW5nbGUgc21hbGwgaGFuZGJlbGwgb25jZSBiZWZvcmUgd2Fsa2luZyBob21lLidcbiAgICBdLFxuICAgIHBpdm90YWxNb21lbnQ6ICdXaHkgZG9lcyBBc3RyaWQgbGVhdmUgdGhlIGJlbGZyeSBrZXkgb24gdGhlIHBhcmlzaCBhbG1zaG91c2Ugc3RlcCBhdCBtaWRuaWdodCBpbnN0ZWFkIG9mIGhhbmRpbmcgaXQgdG8gdGhlIHN5bmRpY2F0ZSBmb3JlbWFuPycsXG4gICAgZG9zc2llcnM6IFtcbiAgICAgIHtcbiAgICAgICAgY2F0ZWdvcnk6ICdjdXN0b21zJyxcbiAgICAgICAgbGFiZWw6ICdDdXN0b21zJyxcbiAgICAgICAgdGl0bGU6ICdUaGUgUGFyaXNoIEJlbGwgYXMgU2hhcmVkIFRpbWUnLFxuICAgICAgICBib2R5OiAnQmVmb3JlIGZhY3Rvcnkgd2hpc3RsZXMsIG5vcnRoZXJuIHBvcnQgdG93bnMgcmVsaWVkIG9uIHRoZSBwYXJpc2ggY2xvY2stdG93ZXIgYmVsbFx1MjAxNHJ1bmcgYnkgYW4gYXBwb2ludGVkIGd1aWxkIGtlZXBlclx1MjAxNHRvIG1hcmsgdGlkZXMsIG1hcmtldCBob3VycywgYW5kIHJlc3QgZGF5cyBmb3IgYWxsIGNpdGl6ZW5zIGFsaWtlLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGNhdGVnb3J5OiAnaWRpb21zJyxcbiAgICAgICAgbGFiZWw6ICdJZGlvbXMnLFxuICAgICAgICB0aXRsZTogJ1wiUmV0dXJuaW5nIHRoZSBLZXkgdG8gdGhlIFN0b25lXCInLFxuICAgICAgICBib2R5OiAnR3VpbGQgYXJ0aXNhbnMgc2FpZCBcInJldHVybiB0aGUga2V5IHRvIHRoZSBzdG9uZVwiIHdoZW4gcmVzaWduaW5nIGEgY2l2aWMgdHJ1c3Q6IGl0IHNpZ25pZmllZCB0aGF0IHRoZSBvZmZpY2UgYmVsb25nZWQgdG8gdGhlIHdob2xlIHRvd24sIG5ldmVyIHRvIGEgcHJpdmF0ZSBtZXJjaGFudC4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBjYXRlZ29yeTogJ2hpc3RvcmljYWxfc2hpZnRzJyxcbiAgICAgICAgbGFiZWw6ICdIaXN0b3JpY2FsIFNoaWZ0cycsXG4gICAgICAgIHRpdGxlOiAnQ2xvY2sgVGltZSB2cy4gRmFjdG9yeSBXaGlzdGxlIFRpbWUnLFxuICAgICAgICBib2R5OiAnSW4gdGhlIDE4ODBzLCBpbmR1c3RyaWFsIHN5bmRpY2F0ZXMgcmVwbGFjZWQgY29tbXVuYWwgdG93biBiZWxscyB3aXRoIGxvdWQgc3RlYW0gd2hpc3RsZXMgc3luY2hyb25pemVkIHN0cmljdGx5IHRvIGZhY3Rvcnkgc2hpZnQgcXVvdGFzLCBzdHJpcHBpbmcgd29ya2VycyBvZiBzaGFyZWQgY2l2aWMgcmh5dGhtcy4nXG4gICAgICB9XG4gICAgXSxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYScsXG4gICAgICAgIHRleHQ6ICdTaGUgaXMgYXNzZXJ0aW5nIHRoYXQgdGhlIHRvd25cdTIwMTlzIHRpbWUgYmVsb25nZWQgdG8gdGhlIHdob2xlIGNvbW11bml0eVx1MjAxNG5vdCB0byB0aGUgcHJpdmF0ZSBzeW5kaWNhdGUgcmVwbGFjaW5nIGl0IHdpdGggYSBzdGVhbSB3aGlzdGxlLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgaW5zaWdodFRpdGxlOiAnQSBDaXZpYyBUcnVzdCwgTm90IFByaXZhdGUgUHJvcGVydHknLFxuICAgICAgICBpbnNpZ2h0RXhwbGFuYXRpb246ICdCeSByZXR1cm5pbmcgdGhlIGtleSB0byB0aGUgcGFyaXNoIHN0b25lIGFuZCBzb3VuZGluZyBvbmUgZmluYWwgYmVsbCwgQXN0cmlkIGhvbm9ycyB0aGUgZ3VpbGQgdHJhZGl0aW9uIHRoYXQgY2l2aWMgdGltZSBiZWxvbmdzIHRvIHRoZSBwdWJsaWNcdTIwMTRxdWlldGx5IHByb3Rlc3RpbmcgdGhlIHN5bmRpY2F0ZVx1MjAxOXMgY2xhaW0gb3ZlciB3b3JrZXJzXHUyMDE5IGhvdXJzLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYicsXG4gICAgICAgIHRleHQ6ICdTaGUgaXMgdG9vIGludGltaWRhdGVkIGJ5IHRoZSBmb3JlbWFuIHRvIGZhY2UgaGltIGluIGRheWxpZ2h0IGFuZCBoaWRlcyB0aGUga2V5IHdoZXJlIG5vIG9uZSB3aWxsIGJsYW1lIGhlci4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBjb25zZXF1ZW5jZVRpdGxlOiAnVGhlIFJ1bW9yIG9mIENvd2FyZGljZScsXG4gICAgICAgIGNvbnNlcXVlbmNlU2NlbmU6ICdBc3N1bWluZyBBc3RyaWQgZmxlZCBpbiBmZWFyLCB0aGUgZm9yZW1hbiBtb2NrcyBoZXIgZmF0aGVyXHUyMDE5cyBndWlsZCBhdCB0aGUgbW9ybmluZyBtdXN0ZXIgYW5kIG1lbHRzIGRvd24gdGhlIGJlbGZyeSBjaGltZXMgZm9yIHNjcmFwIGlyb24gYmVmb3JlIHRoZSBoYXJib3Igd29ya2VycyBjYW4gcHJvdGVzdC4nLFxuICAgICAgICBjdXJhdG9yTm90ZTogJ0NhbGxpbmcgaGVyIGFjdCB0aW1pZCBtaXNzZXMgdGhlIGRlbGliZXJhdGUgcHVibGljIG1lYW5pbmcgb2YgXCJyZXR1cm5pbmcgdGhlIGtleSB0byB0aGUgc3RvbmVcIiBpbiBub3J0aGVybiBndWlsZCBjdXN0b20gKEN1c3RvbXMgJiBJZGlvbXMpLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYycsXG4gICAgICAgIHRleHQ6ICdTaGUgaXMgZG9uYXRpbmcgdGhlIGJyYXNzIGtleSB0byB0aGUgYWxtc2hvdXNlIHNvIHRoZSByZXNpZGVudHMgY2FuIHNlbGwgaXQgZm9yIGZpcmV3b29kLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGNvbnNlcXVlbmNlVGl0bGU6ICdUaGUgTWlzcGxhY2VkIENoYXJpdHknLFxuICAgICAgICBjb25zZXF1ZW5jZVNjZW5lOiAnVGhlIHB1enpsZWQgYWxtc2hvdXNlIHdhcmRlbiBsb2NrcyB0aGUga2V5IGluIHRoZSBwYW50cnkgYmVzaWRlIGRvbmF0ZWQgcGV3dGVyIHNwb29ucywgbmV2ZXIgcmVhbGl6aW5nIEFzdHJpZCB3YXMgaW52b2tpbmcgdGhlIHBhcmlzaFx1MjAxOXMgYW5jaWVudCBzdGV3YXJkc2hpcCBvdmVyIHRoZSB0b3duIGNsb2NrLicsXG4gICAgICAgIGN1cmF0b3JOb3RlOiAnVGhlIGFsbXNob3VzZSBzdGVwIGlzIGEgc3ltYm9saWMgY2l2aWMgdGhyZXNob2xkLCBub3QgYSBwYXduc2hvcCBkcm9wXHUyMDE0dGhlIGdlc3R1cmUgZGVmZW5kcyBjb21tdW5hbCB0aW1lIGFnYWluc3QgaW5kdXN0cmlhbCBjb250cm9sIChIaXN0b3JpY2FsIFNoaWZ0cykuJ1xuICAgICAgfVxuICAgIF1cbiAgfSxcbiAge1xuICAgIGlkOiAnZXVyb3BlX3RocmVzaG9sZCcsXG4gICAgcmVnaW9uSWQ6ICdldXJvcGUnLFxuICAgIHRpdGxlOiAnU2FsdCBvbiB0aGUgVGhyZXNob2xkJyxcbiAgICBhdXRob3I6ICdFbGVuYSBEcmFnb21pcm92YScsXG4gICAgZXJhOiAnMTkyMicsXG4gICAgc2V0dGluZzogJ0NhcnBhdGhpYW4gQm9yZGVyIFRvd24nLFxuICAgIGhpc3RvcmljYWxGb3JjZTogJ01pZ3JhdGlvbiAmIE9yYWwgVHJhZGl0aW9uJyxcbiAgICBtYXBYOiAwLjU1NSxcbiAgICBtYXBZOiAwLjMzLFxuICAgIGV4Y2VycHQ6IFtcbiAgICAgICdUaGUgbmV3IGZyb250aWVyIHBvc3RzIHN0b29kIHRocmVlIG1pbGVzIGVhc3Qgb2YgdGhlIGJha2VyeSwgcGFpbnRlZCBpbiBmcmVzaCBzdHJpcGVzIHRoYXQgbm9uZSBvZiB0aGUgZ3JhbmRtb3RoZXJzIHJlY29nbml6ZWQuIFdoZW4gYSBkdXN0LWNvYXRlZCB0cmF2ZWxlciBzdGVwcGVkIGluc2lkZSBhbmQgYXNrZWQgZm9yIHJ5ZSBicmVhZCBpbiB0aGUgc29mdCBtb3VudGFpbiBjYWRlbmNlIG9mIHRoZSB1cHBlciB2YWxsZXksIFRvbWFcdTIwMTlzIGhhbmRzIHBhdXNlZCBvdmVyIHRoZSBzY2FsZXMuJyxcbiAgICAgICdUaGUgdHJhdmVsZXIgbGFpZCB0d28gbmV3IHNpbHZlciBjb2lucyBvbiB0aGUgY291bnRlci4gVG9tYSBwdXNoZWQgdGhlIGNvaW5zIGdlbnRseSBiYWNrIGFjcm9zcyB0aGUgb2FrIGJvYXJkLCB0b3JlIGEgcGluY2ggb2YgY29hcnNlIHNhbHQgb250byBhIHdhcm0gbG9hZiwgYW5kIHdyYXBwZWQgaXQgaW4gYSBicmFpZGVkIGxpbmVuIGNsb3RoLidcbiAgICBdLFxuICAgIHBpdm90YWxNb21lbnQ6ICdXaHkgZG9lcyBUb21hIHB1c2ggdGhlIHRyYXZlbGVyXHUyMDE5cyBzaWx2ZXIgY29pbnMgYmFjayBhbmQgd3JhcCB0aGUgc2FsdGVkIGxvYWYgaW4gYnJhaWRlZCBsaW5lbj8nLFxuICAgIGRvc3NpZXJzOiBbXG4gICAgICB7XG4gICAgICAgIGNhdGVnb3J5OiAnY3VzdG9tcycsXG4gICAgICAgIGxhYmVsOiAnQ3VzdG9tcycsXG4gICAgICAgIHRpdGxlOiAnQnJlYWQsIFNhbHQsIGFuZCBCcmFpZGVkIExpbmVuJyxcbiAgICAgICAgYm9keTogJ0luIENhcnBhdGhpYW4gbW91bnRhaW4gdmlsbGFnZXMsIG9mZmVyaW5nIGJyZWFkIHRvcHBlZCB3aXRoIHNhbHQgaW4gd292ZW4gbGluZW4gd2FzIHRoZSBvbGRlc3Qgc2lnbiBvZiBraW5zaGlwIGFuZCBzYWZlIHBhc3NhZ2VcdTIwMTRuZXZlciBhIGNvbW1lcmNpYWwgdHJhbnNhY3Rpb24uJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgY2F0ZWdvcnk6ICdpZGlvbXMnLFxuICAgICAgICBsYWJlbDogJ0lkaW9tcycsXG4gICAgICAgIHRpdGxlOiAnXCJTaWx2ZXIgRHJhd3MgYSBCb3JkZXJcIicsXG4gICAgICAgIGJvZHk6ICdBIGxvY2FsIHNheWluZyB3YXJuZWQgdGhhdCBcInRha2luZyBjb2luIGZyb20gYSBraW5zbWFuIHR1cm5zIGEgbmVpZ2hib3IgaW50byBhIGZvcmVpZ25lcixcIiBlc3BlY2lhbGx5IHdoZW4gZmFtaWxpZXMgd2VyZSBzdWRkZW5seSBzZXBhcmF0ZWQgYnkgc2hpZnRpbmcgdHJlYXRpZXMuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgY2F0ZWdvcnk6ICdoaXN0b3JpY2FsX3NoaWZ0cycsXG4gICAgICAgIGxhYmVsOiAnSGlzdG9yaWNhbCBTaGlmdHMnLFxuICAgICAgICB0aXRsZTogJ1Bvc3QtMTkxOCBSZWRyYXduIEZyb250aWVycycsXG4gICAgICAgIGJvZHk6ICdBZnRlciB0aGUgRmlyc3QgV29ybGQgV2FyLCBuZXdseSBkcmF3biBFdXJvcGVhbiBib3JkZXJzIHNwbGl0IHZhbGxleXMgdGhhdCBoYWQgc2hhcmVkIG1hcmtldHMsIGRpYWxlY3RzLCBhbmQgbWFycmlhZ2VzIGZvciBjZW50dXJpZXMsIHR1cm5pbmcgZXZlcnlkYXkgdHJhdmVsIGludG8gZm9yZWlnbiBjcm9zc2luZy4nXG4gICAgICB9XG4gICAgXSxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYScsXG4gICAgICAgIHRleHQ6ICdIZSByZWplY3RzIHRoZSBuZXcgY3VycmVuY3kgYXMgd29ydGhsZXNzIGJlY2F1c2UgaGUgb25seSBhY2NlcHRzIHByZS13YXIgaW1wZXJpYWwgYmFua25vdGVzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGNvbnNlcXVlbmNlVGl0bGU6ICdUaGUgQ29sZCBDb3VudGVyJyxcbiAgICAgICAgY29uc2VxdWVuY2VTY2VuZTogJ1RoaW5raW5nIHRoZSBiYWtlciBzY29ybnMgaGlzIG1vbmV5LCB0aGUgdHJhdmVsZXIgZmx1c2hlcyB3aXRoIHNoYW1lLCBsZWF2ZXMgdGhlIGJyZWFkIHVudG91Y2hlZCBvbiB0aGUgY291bnRlciwgYW5kIHdhbGtzIGJhY2sgaW50byB0aGUgZnJlZXppbmcgcmFpbiB3aXRob3V0IGFub3RoZXIgd29yZC4nLFxuICAgICAgICBjdXJhdG9yTm90ZTogJ1RvbWEgaXMgbm90IHJlamVjdGluZyBjdXJyZW5jeSB2YWx1ZVx1MjAxNGhlIGlzIHJlZnVzaW5nIHRvIHRyZWF0IGEgZmVsbG93IHZhbGxleSBzcGVha2VyIGFzIGEgZm9yZWlnbiBjdXN0b21lciAoSWRpb21zICYgSGlzdG9yaWNhbCBTaGlmdHMpLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYicsXG4gICAgICAgIHRleHQ6ICdIZSBpcyBob25vcmluZyB0aGUgdHJhdmVsZXIgYXMga2luIGFjcm9zcyBhIG5ld2x5IGRyYXduIGJvcmRlciwgcmVmdXNpbmcgdG8gbGV0IG1vbmV5IHR1cm4gYSBzaGFyZWQgdmFsbGV5IGludG8gYSBmb3JlaWduIHRyYW5zYWN0aW9uLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgaW5zaWdodFRpdGxlOiAnS2luc2hpcCBCZXlvbmQgdGhlIEZyb250aWVyIFBvc3RzJyxcbiAgICAgICAgaW5zaWdodEV4cGxhbmF0aW9uOiAnSGVhcmluZyB0aGUgdXBwZXItdmFsbGV5IGRpYWxlY3QsIFRvbWEgaW52b2tlcyB0aGUgbW91bnRhaW4gY3VzdG9tIG9mIGJyZWFkLCBzYWx0LCBhbmQgbGluZW4uIFJldHVybmluZyB0aGUgc2lsdmVyIGRlY2xhcmVzIHRoYXQgcG9saXRpY2FsIGJvcmRlciBwb3N0cyBjYW5ub3QgZXJhc2UgY2VudHVyaWVzIG9mIG5laWdoYm9ybHkgYmVsb25naW5nLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYycsXG4gICAgICAgIHRleHQ6ICdIZSBzdXNwZWN0cyB0aGUgdHJhdmVsZXIgaXMgYSBib3JkZXIgaW5zcGVjdG9yIGFuZCBvZmZlcnMgYSBmcmVlIGxvYWYgdG8gYXZvaWQgYSB0YXggYXVkaXQuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgY29uc2VxdWVuY2VUaXRsZTogJ1RoZSBTdXNwaWNpb3VzIFNpbGVuY2UnLFxuICAgICAgICBjb25zZXF1ZW5jZVNjZW5lOiAnU2Vuc2luZyBndWFyZGVkIGZsYXR0ZXJ5IHJhdGhlciB0aGFuIHdlbGNvbWUsIHRoZSB0cmF2ZWxlciBzdGlmZmVucywgZHJvcHMgZG91YmxlIHRoZSBjb2luIG9udG8gdGhlIGZsb29yYm9hcmRzLCBhbmQgdm93cyBuZXZlciB0byBzcGVhayBoaXMgaG9tZSBkaWFsZWN0IGluIHRvd24gYWdhaW4uJyxcbiAgICAgICAgY3VyYXRvck5vdGU6ICdCcmVhZCBhbmQgc2FsdCBpbiBicmFpZGVkIGxpbmVuIGlzIGFuIGVtYmxlbSBvZiBzYWNyZWQgbW91bnRhaW4ga2luc2hpcCwgbm90IG5lcnZvdXMgYnJpYmVyeSAoQ3VzdG9tcykuJ1xuICAgICAgfVxuICAgIF1cbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT0gQUZSSUNBID09PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6ICdhZnJpY2FfYmFvYmFiJyxcbiAgICByZWdpb25JZDogJ2FmcmljYScsXG4gICAgdGl0bGU6IFwiVGhlIEJhb2JhYidzIFR3byBTaGFkb3dzXCIsXG4gICAgYXV0aG9yOiAnS3dhbWUgTWVuc2FoLUJvYWRpJyxcbiAgICBlcmE6ICcxOTU0JyxcbiAgICBzZXR0aW5nOiAnV2VzdCBBZnJpY2FuIENvYXN0YWwgVG93bicsXG4gICAgaGlzdG9yaWNhbEZvcmNlOiAnQ29sb25pYWxpc20gJiBPcmFsIFRyYWRpdGlvbicsXG4gICAgbWFwWDogMC40NTUsXG4gICAgbWFwWTogMC41MDUsXG4gICAgZXhjZXJwdDogW1xuICAgICAgJ1RoZSBkaXN0cmljdCBtYWdpc3RyYXRlIHRhcHBlZCBoaXMgYnJhc3MgcGVuY2lsIG9uIHRoZSBtYWhvZ2FueSBiZW5jaC4gXCJFbGRlciBPc2VpLCBhIHNpbXBsZSB5ZXMgb3Igbm8gd2lsbCBzdWZmaWNlLiBEaWQgeW91ciBncmFuZGZhdGhlclx1MjAxOXMgaG91c2UgZ3JhbnQgdGhlIHRyYWRpbmcgY29tcGFueSBwZXJtYW5lbnQgdGl0bGUgdG8gdGhlIG5vcnRoZXJuIHBhbG0gZ3JvdmU/XCInLFxuICAgICAgJ09zZWkgYWRqdXN0ZWQgdGhlIGZvbGQgb2YgaGlzIGluZGlnbyBjbG90aCBvdmVyIGhpcyBsZWZ0IHNob3VsZGVyIGFuZCBsb29rZWQgY2FsbWx5IGFyb3VuZCB0aGUgY3Jvd2RlZCB2ZXJhbmRhLiBcIk1hZ2lzdHJhdGUsXCIgaGUgcmVwbGllZCBldmVubHksIFwiYSBtYW4gd2hvIGxlbmRzIGhpcyB0YWxraW5nIGRydW0gZm9yIGEgZmVzdGl2YWwgZG9lcyBub3Qgd2FrZSB1cCB0byBmaW5kIHRoZSBkcnVtbWVyIGNsYWltaW5nIHRoZSBmb3Jlc3QgdGhhdCBncmV3IHRoZSB3b29kLlwiJ1xuICAgIF0sXG4gICAgcGl2b3RhbE1vbWVudDogJ1doeSBkb2VzIEVsZGVyIE9zZWkgYW5zd2VyIHRoZSBtYWdpc3RyYXRlXHUyMDE5cyB5ZXMtb3Itbm8gcXVlc3Rpb24gd2l0aCBhIHByb3ZlcmIgYWJvdXQgYSBib3Jyb3dlZCB0YWxraW5nIGRydW0/JyxcbiAgICBkb3NzaWVyczogW1xuICAgICAge1xuICAgICAgICBjYXRlZ29yeTogJ2N1c3RvbXMnLFxuICAgICAgICBsYWJlbDogJ0N1c3RvbXMnLFxuICAgICAgICB0aXRsZTogJ0xhbmQgU3Rld2FyZHNoaXAgdnMuIFBlcm1hbmVudCBTYWxlJyxcbiAgICAgICAgYm9keTogJ0luIG1hbnkgV2VzdCBBZnJpY2FuIGN1c3RvbWFyeSBjb3VydHMsIGxhbmQgd2FzIGhlbGQgaW4gc2FjcmVkIHRydXN0IGZvciBhbmNlc3RvcnMgYW5kIGZ1dHVyZSBnZW5lcmF0aW9ucy4gT3V0c2lkZXJzIGNvdWxkIGJlIGdyYW50ZWQgc2Vhc29uYWwgaGFydmVzdGluZyByaWdodHMsIG5ldmVyIHBlcm1hbmVudCBvd25lcnNoaXAgb2YgdGhlIHNvaWwgaXRzZWxmLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGNhdGVnb3J5OiAnaWRpb21zJyxcbiAgICAgICAgbGFiZWw6ICdJZGlvbXMnLFxuICAgICAgICB0aXRsZTogJ1Byb3ZlcmJpYWwgSnVyaXNwcnVkZW5jZScsXG4gICAgICAgIGJvZHk6ICdBbW9uZyBjb2FzdGFsIGVsZGVycywgYW5zd2VyaW5nIGEgd2VpZ2h0eSBkaXNwdXRlIHdpdGggYSBwcm92ZXJiIGlzIHRoZSBoaWdoZXN0IGZvcm0gb2YgcHJlY2lzaW9uXHUyMDE0aXQgZnJhbWVzIHRoZSBtb3JhbCBsb2dpYyBmb3IgdGhlIGVudGlyZSBjb21tdW5pdHkgbGlzdGVuaW5nLCByYXRoZXIgdGhhbiByZWR1Y2luZyB0cnV0aCB0byBhIHRyYXAuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgY2F0ZWdvcnk6ICdoaXN0b3JpY2FsX3NoaWZ0cycsXG4gICAgICAgIGxhYmVsOiAnSGlzdG9yaWNhbCBTaGlmdHMnLFxuICAgICAgICB0aXRsZTogJzE5NTBzIENvbG9uaWFsIERpc3RyaWN0IFRyaWJ1bmFscycsXG4gICAgICAgIGJvZHk6ICdMYXRlLWNvbG9uaWFsIGNvdXJ0cyBkZW1hbmRlZCBiaW5hcnkgXCJ5ZXMvbm9cIiBhbnN3ZXJzIG1vZGVsZWQgb24gRXVyb3BlYW4gZnJlZWhvbGQgcHJvcGVydHkgbGF3LCB3aGljaCBvZnRlbiBtaXNyZXByZXNlbnRlZCB0ZW1wb3JhcnkgaG9zcGl0YWxpdHkgYWdyZWVtZW50cyBhcyBwZXJtYW5lbnQgbGFuZCB0cmFuc2ZlcnMuJ1xuICAgICAgfVxuICAgIF0sXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2EnLFxuICAgICAgICB0ZXh0OiAnSGUgaXMgc3RhbGxpbmcgZm9yIHRpbWUgYmVjYXVzZSBoZSBoYXMgZm9yZ290dGVuIHdoYXQgaGlzIGdyYW5kZmF0aGVyIGFncmVlZCB0byBkZWNhZGVzIGVhcmxpZXIuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgY29uc2VxdWVuY2VUaXRsZTogJ1RoZSBTdHJpY2tlbiBSZWNvcmQnLFxuICAgICAgICBjb25zZXF1ZW5jZVNjZW5lOiAnSW1wYXRpZW50IHdpdGggd2hhdCBoZSBjYWxscyBcImV2YXNpdmUgc3Rvcnl0ZWxsaW5nLFwiIHRoZSBtYWdpc3RyYXRlIGluc3RydWN0cyB0aGUgY2xlcmsgdG8gcmVjb3JkIE9zZWlcdTIwMTlzIHNpbGVuY2UgYXMgXCJubyBvYmplY3Rpb24sXCIgYXdhcmRpbmcgdGhlIHBhbG0gZ3JvdmUgdG8gdGhlIHRyYWRpbmcgY29tcGFueSBieSBkZWZhdWx0LicsXG4gICAgICAgIGN1cmF0b3JOb3RlOiAnSW4gV2VzdCBBZnJpY2FuIG9yYWwganVyaXNwcnVkZW5jZSwgYSBwcm92ZXJiIGlzIG5vdCBldmFzaW9uXHUyMDE0aXQgaXMgYSBzaGFycCBsZWdhbCBkaXN0aW5jdGlvbiBiZXR3ZWVuIHRlbXBvcmFyeSB1c2UgYW5kIHBlcm1hbmVudCBvd25lcnNoaXAgKElkaW9tcyAmIEN1c3RvbXMpLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYicsXG4gICAgICAgIHRleHQ6ICdIZSBpcyBwcmVjaXNlbHkgZGlzdGluZ3Vpc2hpbmcgdGVtcG9yYXJ5IGhhcnZlc3QgcGVybWlzc2lvbiBmcm9tIHBlcm1hbmVudCBvd25lcnNoaXAsIHJlZnVzaW5nIGEgeWVzL25vIHRyYXAgYnVpbHQgb24gZm9yZWlnbiBwcm9wZXJ0eSBsYXcuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICBpbnNpZ2h0VGl0bGU6ICdUaGUgUHJlY2lzaW9uIG9mIHRoZSBQcm92ZXJiJyxcbiAgICAgICAgaW5zaWdodEV4cGxhbmF0aW9uOiAnT3NlaVx1MjAxOXMgcHJvdmVyYiBkaXNtYW50bGVzIHRoZSBtYWdpc3RyYXRlXHUyMDE5cyBiaW5hcnkgcXVlc3Rpb246IGxlbmRpbmcgYSBkcnVtIGZvciBhIGZlc3RpdmFsIG1pcnJvcnMgZ3JhbnRpbmcgc2Vhc29uYWwgcGFsbSByaWdodHNcdTIwMTRpdCBuZXZlciBtZWFudCBzdXJyZW5kZXJpbmcgdGhlIGxpdmluZyBmb3Jlc3QgaXRzZWxmLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYycsXG4gICAgICAgIHRleHQ6ICdIZSBpcyBhY2N1c2luZyB0aGUgdHJhZGluZyBjb21wYW55IG9mIHN0ZWFsaW5nIGNlcmVtb25pYWwgZHJ1bXMgZnJvbSB0aGUgdmlsbGFnZSBzcXVhcmUuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgY29uc2VxdWVuY2VUaXRsZTogJ1RoZSBMaXRlcmFsIE1pc3Rha2UnLFxuICAgICAgICBjb25zZXF1ZW5jZVNjZW5lOiAnVGhlIGNvdXJ0IGludGVycHJldGVyIHRyYW5zbGF0ZXMgdGhlIHByb3ZlcmIgbGl0ZXJhbGx5IGFzIGEgdGhlZnQgY29tcGxhaW50OyB0aGUgYmV3aWxkZXJlZCBtYWdpc3RyYXRlIGRpc21pc3NlcyB0aGUgdGVzdGltb255IGFzIHVucmVsYXRlZCB0byB0aGUgbGFuZCBkZWVkLicsXG4gICAgICAgIGN1cmF0b3JOb3RlOiAnUmVhZGluZyB0aGUgdGFsa2luZyBkcnVtIGxpdGVyYWxseSBtaXNzZXMgaG93IHByb3ZlcmJpYWwgbWV0YXBob3IgZW5jb2RlcyBjdXN0b21hcnkgbGF3IGluIHB1YmxpYyBoZWFyaW5ncyAoSWRpb21zICYgSGlzdG9yaWNhbCBTaGlmdHMpLidcbiAgICAgIH1cbiAgICBdXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FmcmljYV9rZXR0bGUnLFxuICAgIHJlZ2lvbklkOiAnYWZyaWNhJyxcbiAgICB0aXRsZTogJ1RoZSBCcmFzcyBLZXR0bGUgb2YgSGFyYXInLFxuICAgIGF1dGhvcjogJ1NlbGFtYXdpdCBUZXNmYXllJyxcbiAgICBlcmE6ICcxOTcxJyxcbiAgICBzZXR0aW5nOiAnSG9ybiBvZiBBZnJpY2EgTWFya2V0IENpdHknLFxuICAgIGhpc3RvcmljYWxGb3JjZTogJ01vZGVybml6YXRpb24gJiBIb3NwaXRhbGl0eSBDdXN0b21zJyxcbiAgICBtYXBYOiAwLjU5NSxcbiAgICBtYXBZOiAwLjU3NSxcbiAgICBleGNlcnB0OiBbXG4gICAgICAnQmV0d2VlbiB0d28gc2hpZnRzIGF0IHRoZSBtdW5pY2lwYWwgdGVsZWdyYXBoIG9mZmljZSwgTWVrZGVzIGh1cnJpZWQgaW50byBoZXIgZmxhdCBhbmQgcG91cmVkIHN0ZWFtaW5nIGJsYWNrIHRlYSBmcm9tIGEgcG9yY2VsYWluIHBvdCBpbiB1bmRlciBmaXZlIG1pbnV0ZXMuIFwiRm9yZ2l2ZSBtZSwgVW5jbGUgRGF3aXQsXCIgc2hlIHNhaWQsIGNoZWNraW5nIGhlciB3cmlzdHdhdGNoLiBcIldpdGggdGhlIG5ldyB3aXJlIHNjaGVkdWxlcywgdGhlcmUgaXMgbm8gdGltZSB0byByb2FzdCBiZWFucyBvbiBjaGFyY29hbC5cIicsXG4gICAgICAnVW5jbGUgRGF3aXQgbGlmdGVkIHRoZSB3YXJtIHBvcmNlbGFpbiBjdXAsIGluaGFsZWQgaXRzIHNjZW50IHJlc3BlY3RmdWxseSwgYW5kIGdlbnRseSBzZXQgaXQgYmFjayBvbiB0aGUgc2F1Y2VyIHVudG91Y2hlZC4gXCJLZWVwIHlvdXIgd2F0Y2ggb24gdGhlIHRhYmxlLCBuaWVjZSxcIiBoZSBtdXJtdXJlZC4gXCJJIGRpZCBub3Qgd2FsayBhY3Jvc3MgdGhlIG9sZCB3YWxsIGJlY2F1c2UgSSB3YXMgdGhpcnN0eS5cIidcbiAgICBdLFxuICAgIHBpdm90YWxNb21lbnQ6ICdXaHkgZG9lcyBVbmNsZSBEYXdpdCBzZXQgdGhlIHVudG91Y2hlZCB0ZWFjdXAgZG93biBhbmQgc2F5IGhlIGRpZCBub3Qgd2FsayBhY3Jvc3MgdGhlIGNpdHkgYmVjYXVzZSBoZSB3YXMgdGhpcnN0eT8nLFxuICAgIGRvc3NpZXJzOiBbXG4gICAgICB7XG4gICAgICAgIGNhdGVnb3J5OiAnY3VzdG9tcycsXG4gICAgICAgIGxhYmVsOiAnQ3VzdG9tcycsXG4gICAgICAgIHRpdGxlOiAnVGhlIFRocmVlLVJvdW5kIENvZmZlZSBDZXJlbW9ueScsXG4gICAgICAgIGJvZHk6ICdJbiBIb3JuIG9mIEFmcmljYSBob3VzZWhvbGRzLCB3YXNoaW5nLCByb2FzdGluZywgYW5kIGJyZXdpbmcgY29mZmVlIG92ZXIgZ2xvd2luZyBjaGFyY29hbCBpcyBhbiB1bmh1cnJpZWQgcml0dWFsIG9mIGJsZXNzaW5nIGFuZCBjb252ZXJzYXRpb25cdTIwMTRpdHMgcHVycG9zZSBpcyBzaGFyZWQgcHJlc2VuY2UsIG5vdCBjYWZmZWluZS4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBjYXRlZ29yeTogJ2lkaW9tcycsXG4gICAgICAgIGxhYmVsOiAnSWRpb21zJyxcbiAgICAgICAgdGl0bGU6ICdcIk5vdCBmb3IgVGhpcnN0IEFsb25lXCInLFxuICAgICAgICBib2R5OiAnU2F5aW5nIFwiSSBkaWQgbm90IGNvbWUgZm9yIHRoaXJzdFwiIGdlbnRseSByZW1pbmRzIGEgaG9zdCB0aGF0IHRoZSB0cnVlIGdpZnQgb2YgYSB2aXNpdCBpcyB1bmh1cnJpZWQgYXR0ZW50aW9uIGFuZCBmZWxsb3dzaGlwIHJhdGhlciB0aGFuIHN3aWZ0IHJlZnJlc2htZW50LidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGNhdGVnb3J5OiAnaGlzdG9yaWNhbF9zaGlmdHMnLFxuICAgICAgICBsYWJlbDogJ0hpc3RvcmljYWwgU2hpZnRzJyxcbiAgICAgICAgdGl0bGU6ICcxOTcwcyBVcmJhbiBDbG9ja3dvcmsgJiBUZWxlZ3JhcGggU2hpZnRzJyxcbiAgICAgICAgYm9keTogJ0FzIHlvdW5nIHVyYmFuIHByb2Zlc3Npb25hbHMgZW50ZXJlZCBzdHJpY3Qgc2FsYXJpZWQgdGltZXRhYmxlcyBpbiB0ZWxlY29tbXVuaWNhdGlvbnMgYW5kIG9mZmljZXMsIGdlbmVyYXRpb25hbCB0ZW5zaW9uIGVtZXJnZWQgYmV0d2VlbiBpbmR1c3RyaWFsIHB1bmN0dWFsaXR5IGFuZCBjZXJlbW9uaWFsIGZhbWlseSB0aW1lLidcbiAgICAgIH1cbiAgICBdLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhJyxcbiAgICAgICAgdGV4dDogJ0hlIGRpc2xpa2VzIGJsYWNrIHRlYSBhbmQgaXMgb2ZmZW5kZWQgdGhhdCBNZWtkZXMgZGlkIG5vdCBidXkgZXhwZW5zaXZlIGltcG9ydGVkIGNvZmZlZSBiZWFucy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBjb25zZXF1ZW5jZVRpdGxlOiAnVGhlIFdhc3RlZCBFcnJhbmQnLFxuICAgICAgICBjb25zZXF1ZW5jZVNjZW5lOiAnU3R1bmcgYnkgd2hhdCBzaGUgdGhpbmtzIGlzIHBpY2t5IGNyaXRpY2lzbSwgTWVrZGVzIHJ1c2hlcyBkb3duIHRvIHRoZSBjb3JuZXIgc2hvcCB0byBidXkgYW4gZXhwZW5zaXZlIHRpbiBvZiBpbnN0YW50IGNvZmZlZSwgc3BlbmRpbmcgdGhlIGxhc3QgZmlmdGVlbiBtaW51dGVzIG9mIGhpcyB2aXNpdCBhd2F5IGZyb20gdGhlIHJvb20uJyxcbiAgICAgICAgY3VyYXRvck5vdGU6ICdEYXdpdFx1MjAxOXMgcXVpZXQgZ2VzdHVyZSBpcyBub3QgYWJvdXQgYmV2ZXJhZ2UgcHJlZmVyZW5jZVx1MjAxNGl0IGlzIGFib3V0IHRoZSBnaWZ0IG9mIHVuaHVycmllZCBwcmVzZW5jZSBlbWJvZGllZCBieSB0aGUgY29mZmVlIGNlcmVtb255IChDdXN0b21zICYgSWRpb21zKS4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2InLFxuICAgICAgICB0ZXh0OiAnSGUgaXMgZ2VudGx5IHJlbWluZGluZyBoZXIgdGhhdCBoZSBjYW1lIGZvciB1bmh1cnJpZWQgY29ubmVjdGlvblx1MjAxNG5vdCBxdWljayByZWZyZXNobWVudFx1MjAxNGhpZ2hsaWdodGluZyB0aGUgdGVuc2lvbiBiZXR3ZWVuIHVyYmFuIHNjaGVkdWxlcyBhbmQgaG9zcGl0YWxpdHkuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICBpbnNpZ2h0VGl0bGU6ICdQcmVzZW5jZSBPdmVyIFNwZWVkJyxcbiAgICAgICAgaW5zaWdodEV4cGxhbmF0aW9uOiAnVW5jbGUgRGF3aXRcdTIwMTlzIHRlbmRlciByZW1hcmsgcmVmcmFtZXMgaG9zcGl0YWxpdHk6IGhlIGRvZXMgbm90IHNjb2xkIGhlciBqb2IsIGJ1dCByZW1pbmRzIGhlciB0aGF0IHRoZSBjb2ZmZWUgY2VyZW1vbnkgd2FzIGFsd2F5cyBhYm91dCBwYXVzaW5nIHRoZSBjbG9jayB0byB0cnVseSBzZWUgb25lIGFub3RoZXIuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjJyxcbiAgICAgICAgdGV4dDogJ0hlIGlzIHdhcm5pbmcgaGVyIHRoYXQgdGhlIHRlbGVncmFwaCBvZmZpY2Ugd2lsbCBkaXNtaXNzIGhlciBpZiBzaGUgdGFrZXMgYSBicmVhayB3aXRoIHJlbGF0aXZlcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBjb25zZXF1ZW5jZVRpdGxlOiAnVGhlIEh1cnJpZWQgRmFyZXdlbGwnLFxuICAgICAgICBjb25zZXF1ZW5jZVNjZW5lOiAnTWlzdGFraW5nIGhpcyBjYWxtIHdvcmRzIGZvciBhIHdhcm5pbmcgYWJvdXQgaGVyIHN1cGVydmlzb3IsIE1la2RlcyBncmFicyBoZXIgc2F0Y2hlbCBhbmQgaHVycmllcyBiYWNrIHRvIHRoZSB0ZWxlZ3JhcGggZGVzayB0ZW4gbWludXRlcyBlYXJseSwgbGVhdmluZyBoZXIgdW5jbGUgYWxvbmUgd2l0aCB0d28gY29vbGluZyBjdXBzLicsXG4gICAgICAgIGN1cmF0b3JOb3RlOiAnV2hlbiBEYXdpdCBzYXlzIFwia2VlcCB5b3VyIHdhdGNoIG9uIHRoZSB0YWJsZSxcIiBoZSBpcyBpbnZpdGluZyBoZXIgdG8gcGF1c2UgaW5kdXN0cmlhbCB1cmdlbmN5LCBub3QgaHVycnkgYmFjayB0byBpdCAoSGlzdG9yaWNhbCBTaGlmdHMpLidcbiAgICAgIH1cbiAgICBdXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09IEFTSUEgPT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2FzaWFfa2ludHN1Z2knLFxuICAgIHJlZ2lvbklkOiAnYXNpYScsXG4gICAgdGl0bGU6ICdUaGUgS2ludHN1Z2kgRmVycnltYW4nLFxuICAgIGF1dGhvcjogJ0hhcnVrYSBGdWppbW90bycsXG4gICAgZXJhOiAnMTkwOCcsXG4gICAgc2V0dGluZzogJ0lubGFuZCBTZWEgUG9ydCcsXG4gICAgaGlzdG9yaWNhbEZvcmNlOiAnTW9kZXJuaXphdGlvbiAmIENyYWZ0IFRyYWRpdGlvbicsXG4gICAgbWFwWDogMC44NTUsXG4gICAgbWFwWTogMC4zOCxcbiAgICBleGNlcnB0OiBbXG4gICAgICAnT24gdGhlIG1vcm5pbmcgdGhlIGlyb24gc3RlYW0tZmVycnkgc291bmRlZCBpdHMgaG9ybiBhY3Jvc3MgdGhlIHN0cmFpdCwgb2xkIHdvb2RlbiBib2F0d3JpZ2h0IEtlbnpvIGNsb3NlZCBoaXMgY2VkYXIgYm9hdGhvdXNlIGZvciB0aGUgbGFzdCB0aW1lLiBIaXMgcml2YWwsIHRoZSB5b3VuZyBzdGVhbS1jb21wYW55IGNsZXJrIHdobyBoYWQgb25jZSBkcm9wcGVkIGEgc3RvbmV3YXJlIHRlYSBib3dsIG9uIHRoZSBwaWVyLCBicmFjZWQgZm9yIGJpdHRlciB3b3Jkcy4nLFxuICAgICAgJ0luc3RlYWQsIEtlbnpvIHBsYWNlZCB0aGUgY2xlcmtcdTIwMTlzIG1lbmRlZCBib3dsIG9uIHRoZSBzaGlueSBicmFzcyB0aWNrZXQgY291bnRlclx1MjAxNGl0cyBqYWdnZWQgZnJhY3R1cmUgbm93IHRyYWNlZCBpbiBsdW1pbm91cyBwb3dkZXJlZCBnb2xkXHUyMDE0Ym93ZWQgb25jZSwgYW5kIHdhbGtlZCB0b3dhcmQgdGhlIGNlZGFyIGhpbGxzLidcbiAgICBdLFxuICAgIHBpdm90YWxNb21lbnQ6ICdXaHkgZG9lcyBLZW56byBtZW5kIGhpcyByaXZhbFx1MjAxOXMgYnJva2VuIHRlYSBib3dsIHdpdGggZ29sZCBsYWNxdWVyIGFuZCBsZWF2ZSBpdCBvbiB0aGUgbmV3IHN0ZWFtLWZlcnJ5IGNvdW50ZXI/JyxcbiAgICBkb3NzaWVyczogW1xuICAgICAge1xuICAgICAgICBjYXRlZ29yeTogJ2N1c3RvbXMnLFxuICAgICAgICBsYWJlbDogJ0N1c3RvbXMnLFxuICAgICAgICB0aXRsZTogJ0tpbnRzdWdpIFx1MjAxNCBIb25vcmluZyB0aGUgRnJhY3R1cmUnLFxuICAgICAgICBib2R5OiAnSW4gdHJhZGl0aW9uYWwgSmFwYW5lc2UgbGFjcXVlcndhcmUgcmVwYWlyIChraW50c3VnaSksIGFydGlzYW5zIGpvaW4gc2hhdHRlcmVkIHBvdHRlcnkgd2l0aCB0cmVlIHNhcCBkdXN0ZWQgaW4gZ29sZCwgdHJlYXRpbmcgYnJlYWthZ2UgYW5kIGhpc3RvcnkgYXMgcGFydCBvZiBhbiBvYmplY3RcdTIwMTlzIGRpZ25pdHkgcmF0aGVyIHRoYW4gYSBmbGF3IHRvIGhpZGUuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgY2F0ZWdvcnk6ICdpZGlvbXMnLFxuICAgICAgICBsYWJlbDogJ0lkaW9tcycsXG4gICAgICAgIHRpdGxlOiAnXCJBIFNlYW0gVGhhdCBIb2xkcyBXYXRlclwiJyxcbiAgICAgICAgYm9keTogJ0NvYXN0YWwgYm9hdHdyaWdodHMgcHJhaXNlZCBhIHZlc3NlbCB3aG9zZSByZXBhaXJlZCBwbGFua3Mgc3RheWVkIHdhdGVydGlnaHRcdTIwMTRhIG1ldGFwaG9yIGZvciBjYXJyeWluZyBwYXN0IGNyYWZ0IGdyYWNlZnVsbHkgaW50byBhIGNoYW5nZWQgZnV0dXJlIHdpdGhvdXQgYml0dGVybmVzcy4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBjYXRlZ29yeTogJ2hpc3RvcmljYWxfc2hpZnRzJyxcbiAgICAgICAgbGFiZWw6ICdIaXN0b3JpY2FsIFNoaWZ0cycsXG4gICAgICAgIHRpdGxlOiAnTWVpamktRXJhIFN0ZWFtIFRyYW5zaXQgJiBBcnRpc2FuIEd1aWxkcycsXG4gICAgICAgIGJvZHk6ICdBcm91bmQgMTkwMCwgaXJvbiBzdGVhbSBmZXJyaWVzIHJhcGlkbHkgcmVwbGFjZWQgaGFuZC1idWlsdCB3b29kZW4gc2tpZmZzIGFjcm9zcyBKYXBhblx1MjAxOXMgSW5sYW5kIFNlYSwgZm9yY2luZyBtYXN0ZXIgY3JhZnRzcGVvcGxlIHRvIGRlY2lkZSBob3cgdGhlaXIgZXRob3Mgd291bGQgZW5kdXJlIGluIGFuIGluZHVzdHJpYWwgZXJhLidcbiAgICAgIH1cbiAgICBdLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhJyxcbiAgICAgICAgdGV4dDogJ0hlIGlzIGhvbm9yaW5nIHRoZSBwYXNzYWdlIGZyb20gaGFuZC1idWlsdCBza2lmZnMgdG8gc3RlYW0gZmVycmllc1x1MjAxNHNob3dpbmcgdGhhdCBkaXNydXB0aW9uIGFuZCBjcmFmdCBjYW4gYmUgam9pbmVkIHdpdGggZ3JhY2UgcmF0aGVyIHRoYW4gcmVzZW50bWVudC4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGluc2lnaHRUaXRsZTogJ0dvbGQgQWxvbmcgdGhlIFNlYW0gb2YgQ2hhbmdlJyxcbiAgICAgICAgaW5zaWdodEV4cGxhbmF0aW9uOiAnVGhyb3VnaCBraW50c3VnaSwgS2Vuem8gdHJhbnNmb3JtcyBhIHN5bWJvbCBvZiByaXZhbHJ5IGFuZCBydXB0dXJlIGludG8gYW4gaGVpcmxvb20gb2YgY29udGludWl0eS4gSGUgYWNjZXB0cyB0aGUgc3RlYW0gZXJhIHdpdGhvdXQgZXJhc2luZyB0aGUgZGlnbml0eSBvZiB0aGUgYXJ0aXNhbiBoYW5kcyB0aGF0IGNhbWUgYmVmb3JlLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYicsXG4gICAgICAgIHRleHQ6ICdIZSBpcyBzdWJ0bHkgc2hhbWluZyB0aGUgeW91bmcgY2xlcmsgYnkgcG9pbnRpbmcgb3V0IGhpcyBjbHVtc2luZXNzIGluIGZyb250IG9mIHRoZSBmZXJyeSBwYXNzZW5nZXJzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGNvbnNlcXVlbmNlVGl0bGU6ICdUaGUgSGlkZGVuIEJvd2wnLFxuICAgICAgICBjb25zZXF1ZW5jZVNjZW5lOiAnRW1iYXJyYXNzZWQgYnkgdGhlIGJyaWdodCBnb2xkIHNlYW0sIHRoZSB5b3VuZyBjbGVyayBzd2VlcHMgdGhlIGJvd2wgaW50byBhIGRyYXdlciB1bmRlciB0aGUgdGlja2V0IGxlZGdlciwgYXNzdW1pbmcgdGhlIG9sZCBib2F0d3JpZ2h0IG1lYW50IHRvIG1vY2sgaGlzIHlvdXRoIGFuZCBoYXN0ZS4nLFxuICAgICAgICBjdXJhdG9yTm90ZTogJ0tpbnRzdWdpIG5ldmVyIGhpZ2hsaWdodHMgYSBjcmFjayB0byBzaGFtZVx1MjAxNGl0IGVsZXZhdGVzIHJlcGFpciBhcyBhIGdlc3R1cmUgb2YgcmVzcGVjdCBhbmQgY29udGludWl0eSAoQ3VzdG9tcykuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjJyxcbiAgICAgICAgdGV4dDogJ0hlIGlzIGFkdmVydGlzaW5nIGhpcyBsYWNxdWVyLXJlcGFpciBza2lsbHMgYmVjYXVzZSBoZSBob3BlcyB0aGUgc3RlYW0gY29tcGFueSB3aWxsIGhpcmUgaGltIGFzIGEgcGFpbnRlci4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBjb25zZXF1ZW5jZVRpdGxlOiAnVGhlIE1pc3BsYWNlZCBPZmZlcicsXG4gICAgICAgIGNvbnNlcXVlbmNlU2NlbmU6ICdUaGUgY2xlcmsgcnVucyBhZnRlciBLZW56byB3YXZpbmcgYSBicmFzcyBtYWludGVuYW5jZSBjb250cmFjdCwgY29tcGxldGVseSBtaXNzaW5nIHRoZSBxdWlldCBmYXJld2VsbCBvZiBhIG1hc3RlciBjcmFmdHNtYW4gY2xvc2luZyBoaXMgYm9hdGhvdXNlIHdpdGggZGlnbml0eS4nLFxuICAgICAgICBjdXJhdG9yTm90ZTogJ0tlbnpvIHdhbGtzIGF3YXkgaW50byB0aGUgY2VkYXIgaGlsbHM7IGhpcyBnaWZ0IGlzIGFuIGFydGlzdGljIGJsZXNzaW5nIG9uIHRoZSBuZXcgZXJhLCBub3QgYSBqb2IgYXBwbGljYXRpb24gKEhpc3RvcmljYWwgU2hpZnRzICYgSWRpb21zKS4nXG4gICAgICB9XG4gICAgXVxuICB9LFxuICB7XG4gICAgaWQ6ICdhc2lhX21vbnNvb24nLFxuICAgIHJlZ2lvbklkOiAnYXNpYScsXG4gICAgdGl0bGU6ICdNb25zb29uIE92ZXIgdGhlIENvdXJ0eWFyZCcsXG4gICAgYXV0aG9yOiAnQW5hbnlhIERlc2htdWtoJyxcbiAgICBlcmE6ICcxOTQ2JyxcbiAgICBzZXR0aW5nOiAnQmVuZ2FsIERlbHRhIFRvd24nLFxuICAgIGhpc3RvcmljYWxGb3JjZTogJ0NvbG9uaWFsaXNtICYgTWlncmF0aW9uJyxcbiAgICBtYXBYOiAwLjcxLFxuICAgIG1hcFk6IDAuNDgsXG4gICAgZXhjZXJwdDogW1xuICAgICAgJ0JlZm9yZSB0aGUgZGF3biByaXZlciBzdGVhbWVyIGNhcnJpZWQgaGVyIGZhbWlseSB3ZXN0IGFjcm9zcyB0aGUgbmV3bHkgYW5ub3VuY2VkIHBhcnRpdGlvbiBsaW5lLCBzZXZlbnRlZW4teWVhci1vbGQgTWVlcmEgcGF1c2VkIGJlc2lkZSB0aGUgbW9zc3kgY291cnR5YXJkIHdlbGwuIFRoZSBuZWlnaGJvcnMgd2hvIHdvdWxkIHJlbWFpbiB3YXRjaGVkIHF1aWV0bHkgZnJvbSB0aGUgdmVyYW5kYS4nLFxuICAgICAgJ1NsaXBwaW5nIGEgZnJlc2ggc3ByYXkgb2YgbWFuZ28gbGVhdmVzIGFuZCB0aHJlZSBmb2xkZWQgc2hlZXRzIG9mIGhlciBtb25zb29uIHBvZW1zIGludG8gYSBjb3R0b24gY29yZCwgTWVlcmEgdGllZCB0aGUgYnVuZGxlIGhpZ2ggb24gdGhlIHdlbGxcdTIwMTlzIGlyb24gcHVsbGV5LCBqdXN0IG91dCBvZiByZWFjaCBvZiB0aGUgcmlzaW5nIHJhaW53YXRlci4nXG4gICAgXSxcbiAgICBwaXZvdGFsTW9tZW50OiAnV2h5IGRvZXMgTWVlcmEgdGllIGZyZXNoIG1hbmdvIGxlYXZlcyBhbmQgaGVyIHVubWFpbGVkIHBvZW1zIHRvIHRoZSBjb3VydHlhcmQgd2VsbFx1MjAxOXMgaXJvbiBwdWxsZXkgYmVmb3JlIGRlcGFydGluZz8nLFxuICAgIGRvc3NpZXJzOiBbXG4gICAgICB7XG4gICAgICAgIGNhdGVnb3J5OiAnY3VzdG9tcycsXG4gICAgICAgIGxhYmVsOiAnQ3VzdG9tcycsXG4gICAgICAgIHRpdGxlOiAnTWFuZ28gTGVhdmVzIGF0IFRocmVzaG9sZHMgb2YgQmxlc3NpbmcnLFxuICAgICAgICBib2R5OiAnSW4gQmVuZ2FsIGFuZCBhY3Jvc3MgU291dGggQXNpYSwgZnJlc2ggbWFuZ28gbGVhdmVzIGFyZSBzdHJ1bmcgb3ZlciBkb29yd2F5cyBhbmQgd2VsbHMgdG8gaW52b2tlIGFidW5kYW5jZSwgZ29vZHdpbGwsIGFuZCBwZWFjZWZ1bCB3ZWxjb21lIGZvciB3aG9ldmVyIGVudGVycyBuZXh0LidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGNhdGVnb3J5OiAnaWRpb21zJyxcbiAgICAgICAgbGFiZWw6ICdJZGlvbXMnLFxuICAgICAgICB0aXRsZTogJ1wiTGVhdmluZyBXYXRlciBTd2VldFwiJyxcbiAgICAgICAgYm9keTogJ0EgZGVsdGEgcHJvdmVyYiBjb3Vuc2VscyBkZXBhcnRpbmcgaG91c2Vob2xkcyB0byBcImxlYXZlIHRoZSB3ZWxsIHdhdGVyIHN3ZWV0XCJcdTIwMTRtZWFuaW5nIHRvIHBhcnQgd2l0aCBncmFjZSBzbyBzaGFyZWQgbWVtb3J5IGlzIG5vdCBwb2lzb25lZCBieSBwb2xpdGljYWwgZ3JpZWYuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgY2F0ZWdvcnk6ICdoaXN0b3JpY2FsX3NoaWZ0cycsXG4gICAgICAgIGxhYmVsOiAnSGlzdG9yaWNhbCBTaGlmdHMnLFxuICAgICAgICB0aXRsZTogJ0xhdGUtMTk0MHMgQ29sb25pYWwgUGFydGl0aW9uICYgRGlzcGxhY2VtZW50JyxcbiAgICAgICAgYm9keTogJ0FzIGNvbG9uaWFsIHJ1bGUgZW5kZWQgaW4gdGhlIGxhdGUgMTk0MHMsIGhhc3RpbHkgZHJhd24gcGFydGl0aW9uIGJvcmRlcnMgdXByb290ZWQgbWlsbGlvbnMgb2YgZmFtaWxpZXMgd2hvIGhhZCBzaGFyZWQgY291cnR5YXJkcywgZmVzdGl2YWxzLCBhbmQgcml2ZXIgdG93bnMgZm9yIGdlbmVyYXRpb25zLidcbiAgICAgIH1cbiAgICBdLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhJyxcbiAgICAgICAgdGV4dDogJ1NoZSBpcyBsZWF2aW5nIGEgYmxlc3Npbmcgb2YgZ29vZHdpbGwgYW5kIHNoYXJlZCBtZW1vcnkgZm9yIHRoZSBuZWlnaGJvcnMgYW5kIGZ1dHVyZSBmYW1pbGllcyB3aG8gd2lsbCBkcmF3IHdhdGVyIGZyb20gdGhlIGNvdXJ0eWFyZC4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGluc2lnaHRUaXRsZTogJ0tlZXBpbmcgdGhlIFdlbGwgV2F0ZXIgU3dlZXQnLFxuICAgICAgICBpbnNpZ2h0RXhwbGFuYXRpb246ICdCeSBwYWlyaW5nIGZlc3RpdmUgbWFuZ28gbGVhdmVzIHdpdGggaGVyIG1vbnNvb24gdmVyc2VzIG9uIHRoZSBzaGFyZWQgd2VsbCwgTWVlcmEgcmVmdXNlcyB0byBsZXQgcGFydGl0aW9uIHR1cm4gYSBiZWxvdmVkIGNvdXJ0eWFyZCBpbnRvIGJpdHRlcm5lc3MuIEhlciBwb2VtcyByZW1haW4gYSBxdWlldCBicmlkZ2Ugb2YgYmVsb25naW5nLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYicsXG4gICAgICAgIHRleHQ6ICdTaGUgaXMgYWJhbmRvbmluZyBoZXIgcG9ldHJ5IGZvcmV2ZXIgYmVjYXVzZSBzaGUgYmVsaWV2ZXMgbGl0ZXJhdHVyZSBoYXMgbm8gdXNlIGR1cmluZyBwb2xpdGljYWwgdXBoZWF2YWwuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgY29uc2VxdWVuY2VUaXRsZTogJ1RoZSBVbnJlYWQgUGFnZXMnLFxuICAgICAgICBjb25zZXF1ZW5jZVNjZW5lOiAnQXNzdW1pbmcgTWVlcmEgZGlzY2FyZGVkIG9sZCBzY2hvb2wgZHJhZnRzIGluIGRlc3BhaXIsIHRoZSBjYXJldGFrZXIgbmVhcmx5IHRvc3NlcyB0aGUgZGFtcCBidW5kbGUgb250byB0aGUgY29tcG9zdCBoZWFwIGJlZm9yZSBub3RpY2luZyB0aGUgZnJlc2ggbWFuZ28gbGVhdmVzIGJvdW5kIGFyb3VuZCB0aGUgY29yZC4nLFxuICAgICAgICBjdXJhdG9yTm90ZTogJ1R5aW5nIHRoZSBwb2VtcyBhbG9uZ3NpZGUgYXVzcGljaW91cyBtYW5nbyBsZWF2ZXMgaGlnaCBhYm92ZSB0aGUgZmxvb2R3YXRlciBzaG93cyByZXZlcmVuY2UgYW5kIGJsZXNzaW5nLCBub3QgYWJhbmRvbm1lbnQgKEN1c3RvbXMgJiBJZGlvbXMpLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYycsXG4gICAgICAgIHRleHQ6ICdTaGUgaXMgbWFya2luZyB0aGUgd2VsbCBhcyBoZXIgZmFtaWx5XHUyMDE5cyBwcml2YXRlIHByb3BlcnR5IHNvIG5vIG5ldyB0ZW5hbnRzIHdpbGwgZGFyZSB1c2UgaXQuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgY29uc2VxdWVuY2VUaXRsZTogJ1RoZSBHdWFyZGVkIENvdXJ0eWFyZCcsXG4gICAgICAgIGNvbnNlcXVlbmNlU2NlbmU6ICdGZWFyaW5nIGEgdGVycml0b3JpYWwgd2FybmluZywgdGhlIG5laWdoYm9ycyBkcmF3IHdhdGVyIGZyb20gdGhlIGRpc3RhbnQgY2FuYWwgZm9yIGEgd2VlaywgbWlzc2luZyB0aGUgdGVuZGVyIGZhcmV3ZWxsIE1lZXJhIHdyb3RlIGZvciB0aGVtIGluc2lkZSB0aGUgY290dG9uIGZvbGQuJyxcbiAgICAgICAgY3VyYXRvck5vdGU6ICdNYW5nbyBsZWF2ZXMgc3ltYm9saXplIHdlbGNvbWUgYW5kIHNoYXJlZCBhYnVuZGFuY2VcdTIwMTR0aGUgZXhhY3Qgb3Bwb3NpdGUgb2YgYW4gZXhjbHVzaW9uYXJ5IGNsYWltIGR1cmluZyBwYXJ0aXRpb24gKEN1c3RvbXMgJiBIaXN0b3JpY2FsIFNoaWZ0cykuJ1xuICAgICAgfVxuICAgIF1cbiAgfVxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFN0b3JpZXNCeVJlZ2lvbihyZWdpb25JZDogc3RyaW5nKTogU3RvcnlQaW5EYXRhW10ge1xuICByZXR1cm4gU1RPUklFUy5maWx0ZXIoKHMpID0+IHMucmVnaW9uSWQgPT09IHJlZ2lvbklkKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFN0b3J5QnlJZChzdG9yeUlkOiBzdHJpbmcpOiBTdG9yeVBpbkRhdGEgfCB1bmRlZmluZWQge1xuICByZXR1cm4gU1RPUklFUy5maW5kKChzKSA9PiBzLmlkID09PSBzdG9yeUlkKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFJlZ2lvbkJ5SWQocmVnaW9uSWQ6IHN0cmluZyk6IFJlZ2lvbk1ldGEgfCB1bmRlZmluZWQge1xuICByZXR1cm4gUkVHSU9OUy5maW5kKChyKSA9PiByLmlkID09PSByZWdpb25JZCk7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgUkVHSU9OUywgU1RPUklFUywgZ2V0U3Rvcmllc0J5UmVnaW9uIH0gZnJvbSAnLi4vZGF0YS9zdG9yaWVzJztcbmltcG9ydCB7IGdhbWVFdmVudHMgfSBmcm9tICcuLi9ldmVudHMnO1xuaW1wb3J0IHR5cGUgeyBSZWdpb25JZCwgU3RvcnlQaW5EYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUGluVmlzdWFsIHtcbiAgc3Rvcnk6IFN0b3J5UGluRGF0YTtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBnbG93T3V0ZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGdsb3dJbm5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxhYmVsQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGxhYmVsVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwdWxzZVBoYXNlOiBudW1iZXI7XG4gIGhvdmVyZWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBUYXBlc3RyeVZpc3VhbCB7XG4gIHJlZ2lvbklkOiBSZWdpb25JZDtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHVuZnVybGVkOiBib29sZWFuO1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgZG90OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBiYXNlQWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEF0bGFzU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIG1hcEltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxpbmVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwaW5zOiBNYXA8c3RyaW5nLCBQaW5WaXN1YWw+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIHRhcGVzdHJpZXM6IE1hcDxSZWdpb25JZCwgVGFwZXN0cnlWaXN1YWw+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIGR1c3RNb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuXG4gIHByaXZhdGUgY3VyYXRlZElkczogU2V0PHN0cmluZz4gPSBuZXcgU2V0KCk7XG4gIHByaXZhdGUgdW5mdXJsZWRSZWdpb25zOiBTZXQ8UmVnaW9uSWQ+ID0gbmV3IFNldCgpO1xuXG4gIHByaXZhdGUgbWFwUmVjdCA9IHsgeDogMCwgeTogMCwgd2lkdGg6IDEyODAsIGhlaWdodDogNjQwIH07XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgaXNJbnRlcmFjdGl2ZUVuYWJsZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBoaWdobGlnaHRlZFJlZ2lvbjogUmVnaW9uSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBoaWdobGlnaHRUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBib3VuZE9uUmVzaXplPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZE9uUGluQ3VyYXRlZD86IChzdG9yeUlkOiBzdHJpbmcsIHJlZ2lvbklkOiBSZWdpb25JZCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZE9uUmVnaW9uVW5mdXJsPzogKHJlZ2lvbklkOiBSZWdpb25JZCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZE9uUmVnaW9uRm9jdXM/OiAocmVnaW9uSWQ6IFJlZ2lvbklkKSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kT25SZXNldD86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0F0bGFzU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRJbml0aWFsUHJvZ3Jlc3MoY3VyYXRlZElkczogc3RyaW5nW10sIHVuZnVybGVkUmVnaW9uczogUmVnaW9uSWRbXSk6IHZvaWQge1xuICAgIHRoaXMuY3VyYXRlZElkcyA9IG5ldyBTZXQoY3VyYXRlZElkcyk7XG4gICAgdGhpcy51bmZ1cmxlZFJlZ2lvbnMgPSBuZXcgU2V0KHVuZnVybGVkUmVnaW9ucyk7XG4gIH1cblxuICBwdWJsaWMgc2V0SW50ZXJhY3RpdmVFbmFibGVkKGVuYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmlzSW50ZXJhY3RpdmVFbmFibGVkID0gZW5hYmxlZDtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd29ybGRfYXRsYXMnLCAnYXNzZXRzL2JhY2tncm91bmRzL3dvcmxkX2F0bGFzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGluX3Vuc2V0dGxlZCcsICdhc3NldHMvc3ByaXRlcy9waW5fdW5zZXR0bGVkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGluX2N1cmF0ZWQnLCAnYXNzZXRzL3Nwcml0ZXMvcGluX2N1cmF0ZWQucG5nJyk7XG4gICAgZm9yIChjb25zdCByZWdpb24gb2YgUkVHSU9OUykge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKHJlZ2lvbi50YXBlc3RyeUtleSwgYGFzc2V0cy9zcHJpdGVzLyR7cmVnaW9uLnRhcGVzdHJ5S2V5fS5wbmdgKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucGlucy5jbGVhcigpO1xuICAgIHRoaXMudGFwZXN0cmllcy5jbGVhcigpO1xuICAgIHRoaXMuZHVzdE1vdGVzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzFkMTQwZScpO1xuXG4gICAgLy8gTWFpbiBpbGx1c3RyYXRlZCB3b3JsZCBhdGxhcyBtYXBcbiAgICB0aGlzLm1hcEltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dvcmxkX2F0bGFzJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxKTtcblxuICAgIC8vIEdvbGRlbi1pbmsgY29ubmVjdGluZyBsaW5lcyBiZXR3ZWVuIGN1cmF0ZWQgc3RvcmllcyBpbiBlYWNoIHJlZ2lvblxuICAgIHRoaXMubGluZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIC8vIFJlZ2lvbmFsIGhpc3RvcmljYWwgdGFwZXN0cmllcyAoaGlkZGVuIHVudGlsIHVuZnVybGVkKVxuICAgIGZvciAoY29uc3QgcmVnaW9uIG9mIFJFR0lPTlMpIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCByZWdpb24udGFwZXN0cnlLZXkpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg0KTtcbiAgICAgIGNvbnN0IGFscmVhZHlVbmZ1cmxlZCA9IHRoaXMudW5mdXJsZWRSZWdpb25zLmhhcyhyZWdpb24uaWQpO1xuICAgICAgc3ByaXRlLnNldFZpc2libGUoYWxyZWFkeVVuZnVybGVkKTtcbiAgICAgIHNwcml0ZS5zZXRBbHBoYShhbHJlYWR5VW5mdXJsZWQgPyAwLjkyIDogMCk7XG4gICAgICB0aGlzLnRhcGVzdHJpZXMuc2V0KHJlZ2lvbi5pZCwge1xuICAgICAgICByZWdpb25JZDogcmVnaW9uLmlkLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHVuZnVybGVkOiBhbHJlYWR5VW5mdXJsZWQsXG4gICAgICAgIGJhc2VTY2FsZTogcmVnaW9uLnRhcGVzdHJ5U2NhbGUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgOCBpbnRlcmFjdGl2ZSBzdG9yeSBwaW5zXG4gICAgU1RPUklFUy5mb3JFYWNoKChzdG9yeSwgaW5kZXgpID0+IHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCArIGluZGV4ICogMC4xKTtcbiAgICAgIGNvbnN0IGlzQ3VyYXRlZCA9IHRoaXMuY3VyYXRlZElkcy5oYXMoc3RvcnkuaWQpO1xuXG4gICAgICBjb25zdCBnbG93T3V0ZXIgPSB0aGlzLmFkZC5jaXJjbGUoMCwgLTE0LCAzNCwgMHhmMmNiNmMsIDAuMjQpO1xuICAgICAgY29uc3QgZ2xvd0lubmVyID0gdGhpcy5hZGQuY2lyY2xlKDAsIC0xNCwgMjEsIDB4ZmZkZjgwLCAwLjQyKTtcbiAgICAgIGlmIChpc0N1cmF0ZWQpIHtcbiAgICAgICAgZ2xvd091dGVyLnNldEZpbGxTdHlsZSgweDdiZDNhMSwgMC4xNik7XG4gICAgICAgIGdsb3dJbm5lci5zZXRGaWxsU3R5bGUoMHhkOGE2NDIsIDAuMik7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCBpc0N1cmF0ZWQgPyAncGluX2N1cmF0ZWQnIDogJ3Bpbl91bnNldHRsZWQnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgaXNDdXJhdGVkID8gMC41IDogMC44OCk7XG5cbiAgICAgIGNvbnN0IGxhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDE4LCBzdG9yeS50aXRsZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmRmM2RjJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCBwYWRYID0gMTA7XG4gICAgICBjb25zdCBsYWJlbEJnID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSgwLCAxOCwgbGFiZWxUZXh0LndpZHRoICsgcGFkWCAqIDIsIDIyLCAweDI0MTYwZCwgMC44OClcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDEsIDB4ZDhhNjQyLCAwLjc1KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgLy8gR2VuZXJvdXMgNTZ4NTYgaGl0IGFyZWEgZm9yIGNvbWZvcnRhYmxlIGRlc2t0b3AgJiBtb2JpbGUgdGFwcGluZ1xuICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAgIC56b25lKDAsIC0xMCwgNjQsIDY4KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtnbG93T3V0ZXIsIGdsb3dJbm5lciwgc3ByaXRlLCBsYWJlbEJnLCBsYWJlbFRleHQsIGhpdFpvbmVdKTtcblxuICAgICAgY29uc3QgdmlzdWFsOiBQaW5WaXN1YWwgPSB7XG4gICAgICAgIHN0b3J5LFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGdsb3dPdXRlcixcbiAgICAgICAgZ2xvd0lubmVyLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGxhYmVsQmcsXG4gICAgICAgIGxhYmVsVGV4dCxcbiAgICAgICAgaGl0Wm9uZSxcbiAgICAgICAgcHVsc2VQaGFzZTogaW5kZXggKiAwLjg1LFxuICAgICAgICBob3ZlcmVkOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuaXNJbnRlcmFjdGl2ZUVuYWJsZWQpIHJldHVybjtcbiAgICAgICAgdmlzdWFsLmhvdmVyZWQgPSB0cnVlO1xuICAgICAgICBjb250YWluZXIuc2V0RGVwdGgoMzApO1xuICAgICAgfSk7XG5cbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIHZpc3VhbC5ob3ZlcmVkID0gZmFsc2U7XG4gICAgICAgIGNvbnRhaW5lci5zZXREZXB0aCgxMCArIGluZGV4ICogMC4xKTtcbiAgICAgIH0pO1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKCF0aGlzLmlzSW50ZXJhY3RpdmVFbmFibGVkKSByZXR1cm47XG4gICAgICAgIGdhbWVFdmVudHMuZW1pdCgnYXVkaW86c2Z4JywgJ3BhZ2VfdHVybicpO1xuICAgICAgICBnYW1lRXZlbnRzLmVtaXQoJ3BpbjpzZWxlY3QnLCBzdG9yeS5pZCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5waW5zLnNldChzdG9yeS5pZCwgdmlzdWFsKTtcbiAgICB9KTtcblxuICAgIC8vIEFtYmllbnQgd2FybSBsaWJyYXJ5IGR1c3QgbW90ZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigwLCB0aGlzLnNjYWxlLndpZHRoKSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIHRoaXMuc2NhbGUuaGVpZ2h0KSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMS40LCAzLjApLFxuICAgICAgICAgIDB4ZjdkY2EwLFxuICAgICAgICAgIDAuMjVcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoMjApO1xuICAgICAgdGhpcy5kdXN0TW90ZXMucHVzaCh7XG4gICAgICAgIGRvdCxcbiAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNiwgOCksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTEwLCAtMyksXG4gICAgICAgIGJhc2VBbHBoYTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMTIsIDAuMzQpLFxuICAgICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEJpbmQgZXZlbnRzIGNsZWFubHkgYW5kIHVuc3Vic2NyaWJlIG9uIHNodXRkb3duXG4gICAgdGhpcy5ib3VuZE9uUmVzaXplID0gKCkgPT4gdGhpcy5sYXlvdXRBdGxhcygpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuYm91bmRPblJlc2l6ZSk7XG5cbiAgICB0aGlzLmJvdW5kT25QaW5DdXJhdGVkID0gKHN0b3J5SWQ6IHN0cmluZykgPT4gdGhpcy5tYXJrUGluQ3VyYXRlZChzdG9yeUlkKTtcbiAgICB0aGlzLmJvdW5kT25SZWdpb25VbmZ1cmwgPSAocmVnaW9uSWQ6IFJlZ2lvbklkKSA9PiB0aGlzLnVuZnVybFRhcGVzdHJ5KHJlZ2lvbklkKTtcbiAgICB0aGlzLmJvdW5kT25SZWdpb25Gb2N1cyA9IChyZWdpb25JZDogUmVnaW9uSWQpID0+IHRoaXMucHVsc2VSZWdpb24ocmVnaW9uSWQpO1xuICAgIHRoaXMuYm91bmRPblJlc2V0ID0gKCkgPT4gdGhpcy5yZXNldFZpc3VhbHMoKTtcblxuICAgIGdhbWVFdmVudHMub24oJ3BpbjpjdXJhdGVkJywgdGhpcy5ib3VuZE9uUGluQ3VyYXRlZCk7XG4gICAgZ2FtZUV2ZW50cy5vbigncmVnaW9uOnVuZnVybCcsIHRoaXMuYm91bmRPblJlZ2lvblVuZnVybCk7XG4gICAgZ2FtZUV2ZW50cy5vbigncmVnaW9uOmZvY3VzJywgdGhpcy5ib3VuZE9uUmVnaW9uRm9jdXMpO1xuICAgIGdhbWVFdmVudHMub24oJ2F0bGFzOnJlc2V0JywgdGhpcy5ib3VuZE9uUmVzZXQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5ib3VuZE9uUmVzaXplKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZE9uUmVzaXplKTtcbiAgICAgIGlmICh0aGlzLmJvdW5kT25QaW5DdXJhdGVkKSBnYW1lRXZlbnRzLm9mZigncGluOmN1cmF0ZWQnLCB0aGlzLmJvdW5kT25QaW5DdXJhdGVkKTtcbiAgICAgIGlmICh0aGlzLmJvdW5kT25SZWdpb25VbmZ1cmwpIGdhbWVFdmVudHMub2ZmKCdyZWdpb246dW5mdXJsJywgdGhpcy5ib3VuZE9uUmVnaW9uVW5mdXJsKTtcbiAgICAgIGlmICh0aGlzLmJvdW5kT25SZWdpb25Gb2N1cykgZ2FtZUV2ZW50cy5vZmYoJ3JlZ2lvbjpmb2N1cycsIHRoaXMuYm91bmRPblJlZ2lvbkZvY3VzKTtcbiAgICAgIGlmICh0aGlzLmJvdW5kT25SZXNldCkgZ2FtZUV2ZW50cy5vZmYoJ2F0bGFzOnJlc2V0JywgdGhpcy5ib3VuZE9uUmVzZXQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sYXlvdXRBdGxhcygpO1xuICAgIGdhbWVFdmVudHMuZW1pdCgnYXRsYXM6cmVhZHknKTtcbiAgfVxuXG4gIHB1YmxpYyBsYXlvdXRBdGxhcygpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgaWYgKHcgPD0gMCB8fCBoIDw9IDAgfHwgIXRoaXMubWFwSW1hZ2UpIHJldHVybjtcblxuICAgIC8vIEZpdCAyOjEgd29ybGRfYXRsYXMgY2xlYW5seSBpbnNpZGUgdmlld3BvcnQgd2l0aCBzdWJ0bGUgdG9wIGJyZWF0aGluZyByb29tIGZvciBIVURcbiAgICBjb25zdCB0b3BNYXJnaW4gPSBoIDwgNDUwID8gNDQgOiA1NjtcbiAgICBjb25zdCBib3R0b21NYXJnaW4gPSBoIDwgNDUwID8gMjggOiAzODtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgzMjAsIHcgLSAxNik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMjIwLCBoIC0gdG9wTWFyZ2luIC0gYm90dG9tTWFyZ2luKTtcblxuICAgIGNvbnN0IGltZ1cgPSAyMDQ4O1xuICAgIGNvbnN0IGltZ0ggPSAxMDI0O1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5taW4oYXZhaWxXIC8gaW1nVywgYXZhaWxIIC8gaW1nSCk7XG4gICAgY29uc3QgZHJhd1cgPSBpbWdXICogc2NhbGU7XG4gICAgY29uc3QgZHJhd0ggPSBpbWdIICogc2NhbGU7XG5cbiAgICBjb25zdCBjZW50ZXJYID0gdyAqIDAuNTtcbiAgICBjb25zdCBjZW50ZXJZID0gdG9wTWFyZ2luICsgYXZhaWxIICogMC41O1xuXG4gICAgdGhpcy5tYXBJbWFnZS5zZXRQb3NpdGlvbihjZW50ZXJYLCBjZW50ZXJZKS5zZXREaXNwbGF5U2l6ZShkcmF3VywgZHJhd0gpO1xuICAgIHRoaXMubWFwUmVjdCA9IHtcbiAgICAgIHg6IGNlbnRlclggLSBkcmF3VyAqIDAuNSxcbiAgICAgIHk6IGNlbnRlclkgLSBkcmF3SCAqIDAuNSxcbiAgICAgIHdpZHRoOiBkcmF3VyxcbiAgICAgIGhlaWdodDogZHJhd0gsXG4gICAgfTtcblxuICAgIGNvbnN0IHBpblNjYWxlQmFzZSA9IFBoYXNlci5NYXRoLkNsYW1wKGRyYXdXIC8gMTIwMCwgMC41OCwgMS4wOCk7XG5cbiAgICAvLyBQb3NpdGlvbiB0YXBlc3RyaWVzXG4gICAgZm9yIChjb25zdCByZWdpb24gb2YgUkVHSU9OUykge1xuICAgICAgY29uc3QgdGFwID0gdGhpcy50YXBlc3RyaWVzLmdldChyZWdpb24uaWQpO1xuICAgICAgaWYgKCF0YXApIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdHggPSB0aGlzLm1hcFJlY3QueCArIHJlZ2lvbi50YXBlc3RyeVggKiB0aGlzLm1hcFJlY3Qud2lkdGg7XG4gICAgICBjb25zdCB0eSA9IHRoaXMubWFwUmVjdC55ICsgcmVnaW9uLnRhcGVzdHJ5WSAqIHRoaXMubWFwUmVjdC5oZWlnaHQ7XG4gICAgICB0YXAuc3ByaXRlLnNldFBvc2l0aW9uKHR4LCB0eSk7XG4gICAgICBjb25zdCBzID0gdGFwLmJhc2VTY2FsZSAqIHBpblNjYWxlQmFzZTtcbiAgICAgIGlmICh0YXAudW5mdXJsZWQpIHtcbiAgICAgICAgdGFwLnNwcml0ZS5zZXRTY2FsZShzLCBzKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRhcC5zcHJpdGUuc2V0U2NhbGUoMC4wNSwgcyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gc3RvcnkgcGluc1xuICAgIGZvciAoY29uc3QgdmlzdWFsIG9mIHRoaXMucGlucy52YWx1ZXMoKSkge1xuICAgICAgY29uc3QgcHggPSB0aGlzLm1hcFJlY3QueCArIHZpc3VhbC5zdG9yeS5tYXBYICogdGhpcy5tYXBSZWN0LndpZHRoO1xuICAgICAgY29uc3QgcHkgPSB0aGlzLm1hcFJlY3QueSArIHZpc3VhbC5zdG9yeS5tYXBZICogdGhpcy5tYXBSZWN0LmhlaWdodDtcbiAgICAgIHZpc3VhbC5jb250YWluZXIuc2V0UG9zaXRpb24ocHgsIHB5KTtcblxuICAgICAgY29uc3QgaXNDdXJhdGVkID0gdGhpcy5jdXJhdGVkSWRzLmhhcyh2aXN1YWwuc3RvcnkuaWQpO1xuICAgICAgY29uc3Qgc3ByaXRlU2NhbGUgPSAoaXNDdXJhdGVkID8gMC4xNyA6IDAuMjIpICogcGluU2NhbGVCYXNlO1xuICAgICAgdmlzdWFsLnNwcml0ZS5zZXRTY2FsZShzcHJpdGVTY2FsZSk7XG5cbiAgICAgIC8vIFNob3cgY29uY2lzZSBsYWJlbHMgY2xlYW5seSBvbiBkZXNrdG9wLCBjb21wYWN0IG9uIG5hcnJvdyBwaG9uZSBzY3JlZW5zXG4gICAgICBjb25zdCBjb21wYWN0ID0gdyA8IDY4MDtcbiAgICAgIHZpc3VhbC5sYWJlbFRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxMi41cHgnKTtcbiAgICAgIHZpc3VhbC5sYWJlbEJnLnNldFNpemUodmlzdWFsLmxhYmVsVGV4dC53aWR0aCArIChjb21wYWN0ID8gMTIgOiAxNiksIGNvbXBhY3QgPyAxOCA6IDIxKTtcbiAgICAgIHZpc3VhbC5sYWJlbEJnLnNldFBvc2l0aW9uKDAsIGlzQ3VyYXRlZCA/IDI0ICogcGluU2NhbGVCYXNlIDogMTUgKiBwaW5TY2FsZUJhc2UpO1xuICAgICAgdmlzdWFsLmxhYmVsVGV4dC5zZXRQb3NpdGlvbigwLCBpc0N1cmF0ZWQgPyAyNCAqIHBpblNjYWxlQmFzZSA6IDE1ICogcGluU2NhbGVCYXNlKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZHJhd0Nvbm5lY3Rpb25zKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0Nvbm5lY3Rpb25zKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5saW5lR3JhcGhpY3MpIHJldHVybjtcbiAgICB0aGlzLmxpbmVHcmFwaGljcy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCByZWdpb24gb2YgUkVHSU9OUykge1xuICAgICAgY29uc3QgcmVnaW9uU3RvcmllcyA9IGdldFN0b3JpZXNCeVJlZ2lvbihyZWdpb24uaWQpO1xuICAgICAgaWYgKHJlZ2lvblN0b3JpZXMubGVuZ3RoIDwgMikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IHMwID0gcmVnaW9uU3Rvcmllc1swXTtcbiAgICAgIGNvbnN0IHMxID0gcmVnaW9uU3Rvcmllc1sxXTtcbiAgICAgIGNvbnN0IGJvdGhDdXJhdGVkID0gdGhpcy5jdXJhdGVkSWRzLmhhcyhzMC5pZCkgJiYgdGhpcy5jdXJhdGVkSWRzLmhhcyhzMS5pZCk7XG4gICAgICBjb25zdCB4MCA9IHRoaXMubWFwUmVjdC54ICsgczAubWFwWCAqIHRoaXMubWFwUmVjdC53aWR0aDtcbiAgICAgIGNvbnN0IHkwID0gdGhpcy5tYXBSZWN0LnkgKyBzMC5tYXBZICogdGhpcy5tYXBSZWN0LmhlaWdodDtcbiAgICAgIGNvbnN0IHgxID0gdGhpcy5tYXBSZWN0LnggKyBzMS5tYXBYICogdGhpcy5tYXBSZWN0LndpZHRoO1xuICAgICAgY29uc3QgeTEgPSB0aGlzLm1hcFJlY3QueSArIHMxLm1hcFkgKiB0aGlzLm1hcFJlY3QuaGVpZ2h0O1xuXG4gICAgICBjb25zdCBteCA9ICh4MCArIHgxKSAqIDAuNTtcbiAgICAgIGNvbnN0IG15ID0gKHkwICsgeTEpICogMC41IC0gMjY7XG5cbiAgICAgIHRoaXMubGluZUdyYXBoaWNzLmxpbmVTdHlsZShcbiAgICAgICAgYm90aEN1cmF0ZWQgPyAyLjUgOiAxLjUsXG4gICAgICAgIGJvdGhDdXJhdGVkID8gMHhmMmNiNmMgOiAweDdjNTUyOCxcbiAgICAgICAgYm90aEN1cmF0ZWQgPyAwLjcyIDogMC4yOFxuICAgICAgKTtcbiAgICAgIGNvbnN0IGN1cnZlID0gbmV3IFBoYXNlci5DdXJ2ZXMuUXVhZHJhdGljQmV6aWVyKFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih4MCwgeTApLFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihteCwgbXkpLFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih4MSwgeTEpXG4gICAgICApO1xuICAgICAgY3VydmUuZHJhdyh0aGlzLmxpbmVHcmFwaGljcywgMjQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbWFya1BpbkN1cmF0ZWQoc3RvcnlJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5jdXJhdGVkSWRzLmFkZChzdG9yeUlkKTtcbiAgICBjb25zdCB2aXN1YWwgPSB0aGlzLnBpbnMuZ2V0KHN0b3J5SWQpO1xuICAgIGlmICghdmlzdWFsKSByZXR1cm47XG5cbiAgICB2aXN1YWwuc3ByaXRlLnNldFRleHR1cmUoJ3Bpbl9jdXJhdGVkJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB2aXN1YWwuZ2xvd091dGVyLnNldEZpbGxTdHlsZSgweDdiZDNhMSwgMC4xOCkuc2V0UG9zaXRpb24oMCwgMCk7XG4gICAgdmlzdWFsLmdsb3dJbm5lci5zZXRGaWxsU3R5bGUoMHhmMmNiNmMsIDAuMjIpLnNldFBvc2l0aW9uKDAsIDApO1xuICAgIHRoaXMubGF5b3V0QXRsYXMoKTtcblxuICAgIC8vIENlbGVicmF0b3J5IGdvbGRlbiBzcGFya2xlIGJ1cnN0IG9uIHRoZSBjdXJhdGVkIHBpblxuICAgIHRoaXMuc3Bhd25Hb2xkZW5CdXJzdCh2aXN1YWwuY29udGFpbmVyLngsIHZpc3VhbC5jb250YWluZXIueSwgMTQpO1xuICB9XG5cbiAgcHJpdmF0ZSB1bmZ1cmxUYXBlc3RyeShyZWdpb25JZDogUmVnaW9uSWQpOiB2b2lkIHtcbiAgICB0aGlzLnVuZnVybGVkUmVnaW9ucy5hZGQocmVnaW9uSWQpO1xuICAgIGNvbnN0IHRhcCA9IHRoaXMudGFwZXN0cmllcy5nZXQocmVnaW9uSWQpO1xuICAgIGlmICghdGFwKSByZXR1cm47XG5cbiAgICB0YXAudW5mdXJsZWQgPSB0cnVlO1xuICAgIGNvbnN0IHBpblNjYWxlQmFzZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMubWFwUmVjdC53aWR0aCAvIDEyMDAsIDAuNTgsIDEuMDgpO1xuICAgIGNvbnN0IHRhcmdldFNjYWxlID0gdGFwLmJhc2VTY2FsZSAqIHBpblNjYWxlQmFzZTtcblxuICAgIHRhcC5zcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0YXAuc3ByaXRlLnNldEFscGhhKDApO1xuICAgIHRhcC5zcHJpdGUuc2V0U2NhbGUoMC4wNSwgdGFyZ2V0U2NhbGUgKiAwLjkyKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0YXAuc3ByaXRlLFxuICAgICAgc2NhbGVYOiB0YXJnZXRTY2FsZSxcbiAgICAgIHNjYWxlWTogdGFyZ2V0U2NhbGUsXG4gICAgICBhbHBoYTogMC45MixcbiAgICAgIGR1cmF0aW9uOiA5MDAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMuc3Bhd25Hb2xkZW5CdXJzdCh0YXAuc3ByaXRlLngsIHRhcC5zcHJpdGUueSwgMjYpO1xuICAgIHRoaXMucmVkcmF3Q29ubmVjdGlvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcHVsc2VSZWdpb24ocmVnaW9uSWQ6IFJlZ2lvbklkKTogdm9pZCB7XG4gICAgdGhpcy5oaWdobGlnaHRlZFJlZ2lvbiA9IHJlZ2lvbklkO1xuICAgIHRoaXMuaGlnaGxpZ2h0VGltZXIgPSAyLjQ7XG4gICAgY29uc3QgcmVnaW9uU3RvcmllcyA9IGdldFN0b3JpZXNCeVJlZ2lvbihyZWdpb25JZCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHJlZ2lvblN0b3JpZXMpIHtcbiAgICAgIGNvbnN0IHYgPSB0aGlzLnBpbnMuZ2V0KHMuaWQpO1xuICAgICAgaWYgKHYpIHtcbiAgICAgICAgdGhpcy5zcGF3bkdvbGRlbkJ1cnN0KHYuY29udGFpbmVyLngsIHYuY29udGFpbmVyLnkgLSAxMCwgOCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNldFZpc3VhbHMoKTogdm9pZCB7XG4gICAgdGhpcy5jdXJhdGVkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy51bmZ1cmxlZFJlZ2lvbnMuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgdmlzdWFsIG9mIHRoaXMucGlucy52YWx1ZXMoKSkge1xuICAgICAgdmlzdWFsLnNwcml0ZS5zZXRUZXh0dXJlKCdwaW5fdW5zZXR0bGVkJykuc2V0T3JpZ2luKDAuNSwgMC44OCk7XG4gICAgICB2aXN1YWwuZ2xvd091dGVyLnNldEZpbGxTdHlsZSgweGYyY2I2YywgMC4yNCkuc2V0UG9zaXRpb24oMCwgLTE0KTtcbiAgICAgIHZpc3VhbC5nbG93SW5uZXIuc2V0RmlsbFN0eWxlKDB4ZmZkZjgwLCAwLjQyKS5zZXRQb3NpdGlvbigwLCAtMTQpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgdGFwIG9mIHRoaXMudGFwZXN0cmllcy52YWx1ZXMoKSkge1xuICAgICAgdGFwLnVuZnVybGVkID0gZmFsc2U7XG4gICAgICB0YXAuc3ByaXRlLnNldFZpc2libGUoZmFsc2UpLnNldEFscGhhKDApO1xuICAgIH1cblxuICAgIHRoaXMubGF5b3V0QXRsYXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Hb2xkZW5CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0wLjIsIDAuMik7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDI2LCA3Nik7XG4gICAgICBjb25zdCBwID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZSh4LCB5LCBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMi4yLCA0LjUpLCBpICUgMiA9PT0gMCA/IDB4ZjdkODdjIDogMHhmZmY0Y2YsIDAuOTUpXG4gICAgICAgIC5zZXREZXB0aCgzNSk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHAsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjIsXG4gICAgICAgIGR1cmF0aW9uOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKDUyMCwgOTIwKSxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBwLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdFNlY29uZHM7XG4gICAgaWYgKHRoaXMuaGlnaGxpZ2h0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmhpZ2hsaWdodFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5oaWdobGlnaHRUaW1lciAtIGR0U2Vjb25kcyk7XG4gICAgICBpZiAodGhpcy5oaWdobGlnaHRUaW1lciA9PT0gMCkgdGhpcy5oaWdobGlnaHRlZFJlZ2lvbiA9IG51bGw7XG4gICAgfVxuXG4gICAgY29uc3QgcGluU2NhbGVCYXNlID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5tYXBSZWN0LndpZHRoIC8gMTIwMCwgMC41OCwgMS4wOCk7XG5cbiAgICAvLyBBbmltYXRlIGdvbGRlbiBwdWxzaW5nIGdsb3cgYXJvdW5kIHVuc2V0dGxlZCBwaW5zICYgZ2VudGxlIGhvdmVyIGxpZnRcbiAgICBmb3IgKGNvbnN0IHZpc3VhbCBvZiB0aGlzLnBpbnMudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IGlzQ3VyYXRlZCA9IHRoaXMuY3VyYXRlZElkcy5oYXModmlzdWFsLnN0b3J5LmlkKTtcbiAgICAgIGNvbnN0IGlzUmVnaW9uSGlnaGxpZ2h0ZWQgPSB0aGlzLmhpZ2hsaWdodGVkUmVnaW9uID09PSB2aXN1YWwuc3RvcnkucmVnaW9uSWQ7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIChpc1JlZ2lvbkhpZ2hsaWdodGVkID8gNi41IDogMi43KSArIHZpc3VhbC5wdWxzZVBoYXNlKTtcblxuICAgICAgaWYgKCFpc0N1cmF0ZWQpIHtcbiAgICAgICAgY29uc3Qgb3V0ZXJTY2FsZSA9ICgwLjk0ICsgcHVsc2UgKiAwLjUyKSAqIHBpblNjYWxlQmFzZSAqICh2aXN1YWwuaG92ZXJlZCA/IDEuMiA6IDEpO1xuICAgICAgICBjb25zdCBpbm5lclNjYWxlID0gKDAuOTIgKyBwdWxzZSAqIDAuMzApICogcGluU2NhbGVCYXNlICogKHZpc3VhbC5ob3ZlcmVkID8gMS4xNSA6IDEpO1xuICAgICAgICB2aXN1YWwuZ2xvd091dGVyLnNldFNjYWxlKG91dGVyU2NhbGUpLnNldEFscGhhKDAuMjQgKyBwdWxzZSAqIDAuMzApO1xuICAgICAgICB2aXN1YWwuZ2xvd0lubmVyLnNldFNjYWxlKGlubmVyU2NhbGUpLnNldEFscGhhKDAuMzYgKyBwdWxzZSAqIDAuMzQpO1xuICAgICAgICB2aXN1YWwuc3ByaXRlLnkgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjIgKyB2aXN1YWwucHVsc2VQaGFzZSkgKiAyLjQgLSAodmlzdWFsLmhvdmVyZWQgPyA1IDogMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2aXN1YWwuZ2xvd091dGVyLnNldFNjYWxlKCgwLjkyICsgcHVsc2UgKiAwLjE0KSAqIHBpblNjYWxlQmFzZSkuc2V0QWxwaGEoMC4xMiArIHB1bHNlICogMC4xKTtcbiAgICAgICAgdmlzdWFsLmdsb3dJbm5lci5zZXRTY2FsZSgwLjk1ICogcGluU2NhbGVCYXNlKS5zZXRBbHBoYSgwLjE2KTtcbiAgICAgICAgdmlzdWFsLnNwcml0ZS55ID0gdmlzdWFsLmhvdmVyZWQgPyAtMyA6IDA7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHRhcmdldExhYmVsQWxwaGEgPSB2aXN1YWwuaG92ZXJlZCB8fCAhaXNDdXJhdGVkIHx8IGlzUmVnaW9uSGlnaGxpZ2h0ZWQgPyAwLjk2IDogMC43MjtcbiAgICAgIHZpc3VhbC5sYWJlbEJnLnNldEFscGhhKHRhcmdldExhYmVsQWxwaGEpO1xuICAgICAgdmlzdWFsLmxhYmVsVGV4dC5zZXRBbHBoYSh0YXJnZXRMYWJlbEFscGhhKTtcbiAgICB9XG5cbiAgICAvLyBEcmlmdCB3YXJtIGR1c3QgbW90ZXMgYWNyb3NzIHRoZSBhdGxhc1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBmb3IgKGNvbnN0IG1vdGUgb2YgdGhpcy5kdXN0TW90ZXMpIHtcbiAgICAgIG1vdGUuZG90LnggKz0gbW90ZS52eCAqIGR0U2Vjb25kcztcbiAgICAgIG1vdGUuZG90LnkgKz0gbW90ZS52eSAqIGR0U2Vjb25kcztcbiAgICAgIGlmIChtb3RlLmRvdC55IDwgLTEwKSBtb3RlLmRvdC55ID0gaCArIDEwO1xuICAgICAgaWYgKG1vdGUuZG90LnggPCAtMTApIG1vdGUuZG90LnggPSB3ICsgMTA7XG4gICAgICBpZiAobW90ZS5kb3QueCA+IHcgKyAxMCkgbW90ZS5kb3QueCA9IC0xMDtcbiAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjYgKyAwLjQgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjQgKyBtb3RlLnBoYXNlKTtcbiAgICAgIG1vdGUuZG90LnNldEFscGhhKG1vdGUuYmFzZUFscGhhICogdHdpbmtsZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBSRUdJT05TLCBTVE9SSUVTLCBnZXRSZWdpb25CeUlkLCBnZXRTdG9yaWVzQnlSZWdpb24sIGdldFN0b3J5QnlJZCB9IGZyb20gJy4uL2RhdGEvc3Rvcmllcyc7XG5pbXBvcnQgeyBnYW1lRXZlbnRzIH0gZnJvbSAnLi4vZXZlbnRzJztcbmltcG9ydCB0eXBlIHtcbiAgQ3VyYXRvclNhdmVEYXRhLFxuICBEb3NzaWVyQ2F0ZWdvcnksXG4gIEdhbWVTY3JlZW4sXG4gIEludGVycHJldGF0aW9uQ2hvaWNlLFxuICBSZWdpb25JZCxcbiAgU3RvcnlQaW5EYXRhLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgT3ZlcmxheUNhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6IChyZXN1bWU6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uQ3VyYXRlU3Rvcnk6IChzdG9yeTogU3RvcnlQaW5EYXRhLCBjb25zdWx0ZWRDb3VudDogbnVtYmVyKSA9PiB7IHJlZ2lvblVuZnVybGVkOiBSZWdpb25JZCB8IG51bGw7IGF0bGFzQ29tcGxldGU6IGJvb2xlYW4gfTtcbiAgb25SZWNvcmREb3NzaWVyOiAoc3RvcnlJZDogc3RyaW5nLCBjYXRlZ29yeTogRG9zc2llckNhdGVnb3J5KSA9PiB2b2lkO1xuICBvblJlY29yZE1pc3JlYWQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25SZXNldDogKCkgPT4gdm9pZDtcbiAgZ2V0U2F2ZTogKCkgPT4gQ3VyYXRvclNhdmVEYXRhO1xuICBzZXRTY3JlZW46IChzY3JlZW46IEdhbWVTY3JlZW4pID0+IHZvaWQ7XG4gIHNldEFjdGl2ZVN0b3J5SWQ6IChpZDogc3RyaW5nIHwgbnVsbCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIE92ZXJsYXlVSSB7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBPdmVybGF5Q2FsbGJhY2tzO1xuICBwcml2YXRlIGFjdGl2ZVN0b3J5OiBTdG9yeVBpbkRhdGEgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhY3RpdmVEb3NzaWVyQ2F0ZWdvcnk6IERvc3NpZXJDYXRlZ29yeSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJhbm5lclRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNvbnRpbnVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb250aW51ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYXInKSE7XG4gIHByaXZhdGUgaHVkQ3VyYXRlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY3VyYXRlZCcpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgaHVkUmVnaW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmVnaW9ucycpITtcbiAgcHJpdmF0ZSBidG5TdW1tYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdW1tYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGF0bGFzSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhdGxhcy1oaW50JykhO1xuXG4gIHByaXZhdGUgdGFwZXN0cnlCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFwZXN0cnktYmFubmVyJykhO1xuICBwcml2YXRlIGJhbm5lclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhbm5lci10aXRsZScpITtcbiAgcHJpdmF0ZSBiYW5uZXJTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFubmVyLXN1YicpITtcblxuICBwcml2YXRlIHN0b3J5QmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RvcnktbW9kYWwtYmFja2Ryb3AnKSE7XG4gIHByaXZhdGUgY2FyZFJlZ2lvbkJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtcmVnaW9uLWJhZGdlJykhO1xuICBwcml2YXRlIGNhcmRGb3JjZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtZm9yY2UtYmFkZ2UnKSE7XG4gIHByaXZhdGUgY2FyZEN1cmF0ZWRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLWN1cmF0ZWQtYmFkZ2UnKSE7XG4gIHByaXZhdGUgY2FyZFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtdGl0bGUnKSE7XG4gIHByaXZhdGUgY2FyZEJ5bGluZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLWJ5bGluZScpITtcbiAgcHJpdmF0ZSBjYXJkRXhjZXJwdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLWV4Y2VycHQnKSE7XG4gIHByaXZhdGUgY2FyZFBpdm90YWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1waXZvdGFsJykhO1xuICBwcml2YXRlIGRvc3NpZXJQcm9ncmVzc0xhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rvc3NpZXItcHJvZ3Jlc3MtbGFiZWwnKSE7XG4gIHByaXZhdGUgZG9zc2llclRhYnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9zc2llci10YWJzJykhO1xuICBwcml2YXRlIGRvc3NpZXJQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb3NzaWVyLXBhbmVsJykhO1xuICBwcml2YXRlIGludGVycHJldGF0aW9uU2VjdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnRlcnByZXRhdGlvbi1zZWN0aW9uJykhO1xuICBwcml2YXRlIGNob2ljZUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hvaWNlLWxpc3QnKSE7XG4gIHByaXZhdGUgcmVzdWx0U2VjdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtc2VjdGlvbicpITtcbiAgcHJpdmF0ZSBidG5DbG9zZUNhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWNhcmQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHN1bW1hcnlCYWNrZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW1vZGFsLWJhY2tkcm9wJykhO1xuICBwcml2YXRlIHN1bW1hcnlTdGF0c0NvcHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1zdGF0cy1jb3B5JykhO1xuICBwcml2YXRlIHN1bW1hcnlSZWdpb25zR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXJlZ2lvbnMtZ3JpZCcpITtcbiAgcHJpdmF0ZSBidG5BZG1pcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFkbWlyZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5ld0N1cmF0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXctY3VyYXRpb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IE92ZXJsYXlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZnJlc2hUaXRsZUJ1dHRvbnMoKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3Qgc2F2ZSA9IHRoaXMuY2FsbGJhY2tzLmdldFNhdmUoKTtcbiAgICAgIGNvbnN0IGhhc1Byb2dyZXNzID0gc2F2ZS5jdXJhdGVkSWRzLmxlbmd0aCA+IDA7XG4gICAgICBpZiAoaGFzUHJvZ3Jlc3MpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXNldCgpO1xuICAgICAgfVxuICAgICAgdGhpcy5lbnRlckF0bGFzKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29udGludWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVudGVyQXRsYXModHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsb3NlQ2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VTdG9yeU1vZGFsKCkpO1xuICAgIHRoaXMuc3RvcnlCYWNrZHJvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChldikgPT4ge1xuICAgICAgaWYgKGV2LnRhcmdldCA9PT0gdGhpcy5zdG9yeUJhY2tkcm9wKSB7XG4gICAgICAgIHRoaXMuY2xvc2VTdG9yeU1vZGFsKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TdW1tYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdhdWRpbzpzZngnLCAncGFnZV90dXJuJyk7XG4gICAgICB0aGlzLm9wZW5TdW1tYXJ5TW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQWRtaXJlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdhdWRpbzpzZngnLCAncGFnZV90dXJuJyk7XG4gICAgICB0aGlzLnN1bW1hcnlCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZXdDdXJhdGlvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgnYXVkaW86c2Z4JywgJ3BhZ2VfdHVybicpO1xuICAgICAgdGhpcy5zdW1tYXJ5QmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlc2V0KCk7XG4gICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZXYpID0+IHtcbiAgICAgIGlmIChldi50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICAgIGNvbnN0IHNhdmUgPSB0aGlzLmNhbGxiYWNrcy5nZXRTYXZlKCk7XG4gICAgICAgIHRoaXMuZW50ZXJBdGxhcyhzYXZlLmN1cmF0ZWRJZHMubGVuZ3RoID4gMCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChldikgPT4ge1xuICAgICAgaWYgKCF0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpICYmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGNvbnN0IHNhdmUgPSB0aGlzLmNhbGxiYWNrcy5nZXRTYXZlKCk7XG4gICAgICAgIHRoaXMuZW50ZXJBdGxhcyhzYXZlLmN1cmF0ZWRJZHMubGVuZ3RoID4gMCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChldi5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIGlmICghdGhpcy5zdG9yeUJhY2tkcm9wLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgICB0aGlzLmNsb3NlU3RvcnlNb2RhbCgpO1xuICAgICAgICB9IGVsc2UgaWYgKCF0aGlzLnN1bW1hcnlCYWNrZHJvcC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgdGhpcy5zdW1tYXJ5QmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Muc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGdhbWVFdmVudHMub24oJ3BpbjpzZWxlY3QnLCAoc3RvcnlJZDogc3RyaW5nKSA9PiB7XG4gICAgICB0aGlzLm9wZW5TdG9yeU1vZGFsKHN0b3J5SWQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZU11dGVMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG4gIH1cblxuICBwdWJsaWMgcmVmcmVzaFRpdGxlQnV0dG9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gdGhpcy5jYWxsYmFja3MuZ2V0U2F2ZSgpO1xuICAgIGlmIChzYXZlLmN1cmF0ZWRJZHMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5idG5Db250aW51ZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnTmV3IEN1cmF0aW9uJztcbiAgICAgIHRoaXMuYnRuQ29udGludWUudGV4dENvbnRlbnQgPSBgQ29udGludWUgKCR7c2F2ZS5jdXJhdGVkSWRzLmxlbmd0aH0vJHtTVE9SSUVTLmxlbmd0aH0pYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5Db250aW51ZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnU3RhcnQgQ3VyYXRpb24nO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBlbnRlckF0bGFzKHJlc3VtZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuYXRsYXNIaW50LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQocmVzdW1lKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICBpZiAobWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzKSB7XG4gICAgICB0aGlzLmF0bGFzSGludC50ZXh0Q29udGVudCA9ICdUYXAgYSBnbG93aW5nIGdvbGRlbiBtYXAgcGluIHRvIG9wZW4gaXRzIHN0b3J5IGNhcmQgJiBkb3NzaWVycyc7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlZnJlc2hIdWQoKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMuY2FsbGJhY2tzLmdldFNhdmUoKTtcbiAgICB0aGlzLmh1ZEN1cmF0ZWQudGV4dENvbnRlbnQgPSBgJHtzYXZlLmN1cmF0ZWRJZHMubGVuZ3RofSAvICR7U1RPUklFUy5sZW5ndGh9YDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNhdmUuc2NvcmUpO1xuXG4gICAgdGhpcy5odWRSZWdpb25zLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgcmVnaW9uIG9mIFJFR0lPTlMpIHtcbiAgICAgIGNvbnN0IHJlZ2lvblN0b3JpZXMgPSBnZXRTdG9yaWVzQnlSZWdpb24ocmVnaW9uLmlkKTtcbiAgICAgIGNvbnN0IGRvbmVDb3VudCA9IHJlZ2lvblN0b3JpZXMuZmlsdGVyKChzKSA9PiBzYXZlLmN1cmF0ZWRJZHMuaW5jbHVkZXMocy5pZCkpLmxlbmd0aDtcbiAgICAgIGNvbnN0IGNvbXBsZXRlID0gZG9uZUNvdW50ID09PSByZWdpb25TdG9yaWVzLmxlbmd0aDtcblxuICAgICAgY29uc3QgcGlsbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgcGlsbC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBwaWxsLmNsYXNzTmFtZSA9IGByZWdpb24tcGlsbCR7Y29tcGxldGUgPyAnIGNvbXBsZXRlJyA6ICcnfWA7XG4gICAgICBwaWxsLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInJlZ2lvbi1kb3RcIj48L3NwYW4+PHNwYW4+JHtyZWdpb24ubmFtZX0gKCR7ZG9uZUNvdW50fS8ke3JlZ2lvblN0b3JpZXMubGVuZ3RofSk8L3NwYW4+YDtcbiAgICAgIHBpbGwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGdhbWVFdmVudHMuZW1pdCgnYXVkaW86c2Z4JywgJ3F1aWxsX3NjcmF0Y2gnKTtcbiAgICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdyZWdpb246Zm9jdXMnLCByZWdpb24uaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmh1ZFJlZ2lvbnMuYXBwZW5kQ2hpbGQocGlsbCk7XG4gICAgfVxuXG4gICAgaWYgKHNhdmUuY3VyYXRlZElkcy5sZW5ndGggPT09IFNUT1JJRVMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmJ0blN1bW1hcnkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmF0bGFzSGludC50ZXh0Q29udGVudCA9ICdBbGwgNCByZWdpb25hbCB0YXBlc3RyaWVzIHVuZnVybGVkISBSZXZpc2l0IGFueSBzZWFsIG9yIG9wZW4gdGhlIEF0bGFzIFN1bW1hcnkuJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5TdW1tYXJ5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBvcGVuU3RvcnlNb2RhbChzdG9yeUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBzdG9yeSA9IGdldFN0b3J5QnlJZChzdG9yeUlkKTtcbiAgICBpZiAoIXN0b3J5KSByZXR1cm47XG5cbiAgICB0aGlzLmFjdGl2ZVN0b3J5ID0gc3Rvcnk7XG4gICAgdGhpcy5hY3RpdmVEb3NzaWVyQ2F0ZWdvcnkgPSBudWxsO1xuICAgIHRoaXMuY2FsbGJhY2tzLnNldEFjdGl2ZVN0b3J5SWQoc3RvcnkuaWQpO1xuXG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMuY2FsbGJhY2tzLmdldFNhdmUoKTtcbiAgICBjb25zdCBpc0N1cmF0ZWQgPSBzYXZlLmN1cmF0ZWRJZHMuaW5jbHVkZXMoc3RvcnkuaWQpO1xuICAgIGNvbnN0IHJlZ2lvbiA9IGdldFJlZ2lvbkJ5SWQoc3RvcnkucmVnaW9uSWQpO1xuXG4gICAgdGhpcy5jYXJkUmVnaW9uQmFkZ2UudGV4dENvbnRlbnQgPSByZWdpb24gPyByZWdpb24ubmFtZSA6IHN0b3J5LnJlZ2lvbklkO1xuICAgIHRoaXMuY2FyZEZvcmNlQmFkZ2UudGV4dENvbnRlbnQgPSBzdG9yeS5oaXN0b3JpY2FsRm9yY2U7XG4gICAgdGhpcy5jYXJkQ3VyYXRlZEJhZGdlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc0N1cmF0ZWQpO1xuXG4gICAgdGhpcy5jYXJkVGl0bGUudGV4dENvbnRlbnQgPSBzdG9yeS50aXRsZTtcbiAgICB0aGlzLmNhcmRCeWxpbmUudGV4dENvbnRlbnQgPSBgQnkgJHtzdG9yeS5hdXRob3J9IFx1MDBCNyAke3N0b3J5LnNldHRpbmd9LCAke3N0b3J5LmVyYX1gO1xuXG4gICAgdGhpcy5jYXJkRXhjZXJwdC5pbm5lckhUTUwgPSBzdG9yeS5leGNlcnB0Lm1hcCgocCkgPT4gYDxwPiR7cH08L3A+YCkuam9pbignJyk7XG4gICAgdGhpcy5jYXJkUGl2b3RhbC50ZXh0Q29udGVudCA9IHN0b3J5LnBpdm90YWxNb21lbnQ7XG5cbiAgICB0aGlzLnJlbmRlckRvc3NpZXJzKHN0b3J5KTtcblxuICAgIGlmIChpc0N1cmF0ZWQpIHtcbiAgICAgIGNvbnN0IGNvcnJlY3QgPSBzdG9yeS5jaG9pY2VzLmZpbmQoKGMpID0+IGMuaXNDb3JyZWN0KSE7XG4gICAgICB0aGlzLnNob3dDdXJhdGVkSW5zaWdodChzdG9yeSwgY29ycmVjdCwgbnVsbCwgZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNob3dJbnRlcnByZXRhdGlvbkNob2ljZXMoc3RvcnkpO1xuICAgIH1cblxuICAgIHRoaXMuc3RvcnlCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZVN0b3J5TW9kYWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RvcnlCYWNrZHJvcC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSByZXR1cm47XG4gICAgZ2FtZUV2ZW50cy5lbWl0KCdhdWRpbzpzZngnLCAncGFnZV90dXJuJyk7XG4gICAgdGhpcy5zdG9yeUJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYWN0aXZlU3RvcnkgPSBudWxsO1xuICAgIHRoaXMuY2FsbGJhY2tzLnNldEFjdGl2ZVN0b3J5SWQobnVsbCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRvc3NpZXJzKHN0b3J5OiBTdG9yeVBpbkRhdGEpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gdGhpcy5jYWxsYmFja3MuZ2V0U2F2ZSgpO1xuICAgIGNvbnN0IGluc3BlY3RlZCA9IHNhdmUuaW5zcGVjdGVkRG9zc2llcnNbc3RvcnkuaWRdID8/IFtdO1xuICAgIHRoaXMuZG9zc2llclByb2dyZXNzTGFiZWwudGV4dENvbnRlbnQgPSBgJHtpbnNwZWN0ZWQubGVuZ3RofSAvICR7c3RvcnkuZG9zc2llcnMubGVuZ3RofSBJbnNwZWN0ZWRgO1xuXG4gICAgdGhpcy5kb3NzaWVyVGFicy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGQgb2Ygc3RvcnkuZG9zc2llcnMpIHtcbiAgICAgIGNvbnN0IGlzSW5zcGVjdGVkID0gaW5zcGVjdGVkLmluY2x1ZGVzKGQuY2F0ZWdvcnkpO1xuICAgICAgY29uc3QgaXNBY3RpdmUgPSB0aGlzLmFjdGl2ZURvc3NpZXJDYXRlZ29yeSA9PT0gZC5jYXRlZ29yeTtcblxuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBkb3NzaWVyLXRhYiR7aXNBY3RpdmUgPyAnIGFjdGl2ZScgOiAnJ30ke2lzSW5zcGVjdGVkID8gJyBpbnNwZWN0ZWQnIDogJyd9YDtcbiAgICAgIGJ0bi5kYXRhc2V0LmNhdGVnb3J5ID0gZC5jYXRlZ29yeTtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPHNwYW4+JHtkLmxhYmVsfTwvc3Bhbj48c3BhbiBjbGFzcz1cImRvc3NpZXItc3RhdHVzXCI+JHtpc0luc3BlY3RlZCA/ICdVbnNlYWxlZCcgOiAnU2VhbGVkJ308L3NwYW4+YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2VsZWN0RG9zc2llcihkLmNhdGVnb3J5KSk7XG4gICAgICB0aGlzLmRvc3NpZXJUYWJzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYWN0aXZlRG9zc2llckNhdGVnb3J5KSB7XG4gICAgICBjb25zdCBjdXJyZW50ID0gc3RvcnkuZG9zc2llcnMuZmluZCgoZCkgPT4gZC5jYXRlZ29yeSA9PT0gdGhpcy5hY3RpdmVEb3NzaWVyQ2F0ZWdvcnkpO1xuICAgICAgaWYgKGN1cnJlbnQpIHtcbiAgICAgICAgdGhpcy5kb3NzaWVyUGFuZWwuaW5uZXJIVE1MID0gYDxkaXYgY2xhc3M9XCJkb3NzaWVyLXBhbmVsLXRpdGxlXCI+JHtjdXJyZW50LnRpdGxlfTwvZGl2PjxkaXY+JHtjdXJyZW50LmJvZHl9PC9kaXY+YDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kb3NzaWVyUGFuZWwuaW5uZXJIVE1MID1cbiAgICAgICAgJzxkaXYgY2xhc3M9XCJkb3NzaWVyLWVtcHR5XCI+U2VsZWN0IGEgc2VhbGVkIGRvc3NpZXIgYWJvdmUgdG8gZXhhbWluZSBjdXN0b21zLCBpZGlvbXMsIG9yIGhpc3RvcmljYWwgc2hpZnRzIGJlZm9yZSBpbnRlcnByZXRpbmcgdGhlIHNjZW5lLjwvZGl2Pic7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNlbGVjdERvc3NpZXIoY2F0ZWdvcnk6IERvc3NpZXJDYXRlZ29yeSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVTdG9yeSkgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlRG9zc2llckNhdGVnb3J5ID0gY2F0ZWdvcnk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25SZWNvcmREb3NzaWVyKHRoaXMuYWN0aXZlU3RvcnkuaWQsIGNhdGVnb3J5KTtcbiAgICBnYW1lRXZlbnRzLmVtaXQoJ2F1ZGlvOnNmeCcsICdkb3NzaWVyX3Vuc2VhbCcpO1xuICAgIHRoaXMucmVuZGVyRG9zc2llcnModGhpcy5hY3RpdmVTdG9yeSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dJbnRlcnByZXRhdGlvbkNob2ljZXMoc3Rvcnk6IFN0b3J5UGluRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuaW50ZXJwcmV0YXRpb25TZWN0aW9uLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdWx0U2VjdGlvbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlc3VsdFNlY3Rpb24uaW5uZXJIVE1MID0gJyc7XG5cbiAgICB0aGlzLmNob2ljZUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgbGV0dGVycyA9IFsnQScsICdCJywgJ0MnLCAnRCddO1xuICAgIHN0b3J5LmNob2ljZXMuZm9yRWFjaCgoY2hvaWNlLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY2hvaWNlLWJ0bic7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwiY2hvaWNlLWxldHRlclwiPiR7bGV0dGVyc1tpZHhdID8/IGlkeCArIDF9PC9zcGFuPjxzcGFuPiR7Y2hvaWNlLnRleHR9PC9zcGFuPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZUNob2ljZShpZHgpKTtcbiAgICAgIHRoaXMuY2hvaWNlTGlzdC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGhhbmRsZUNob2ljZShjaG9pY2VJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZVN0b3J5KSByZXR1cm47XG4gICAgY29uc3QgY2hvaWNlID0gdGhpcy5hY3RpdmVTdG9yeS5jaG9pY2VzW2Nob2ljZUluZGV4XTtcbiAgICBpZiAoIWNob2ljZSkgcmV0dXJuO1xuXG4gICAgaWYgKCFjaG9pY2UuaXNDb3JyZWN0KSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlY29yZE1pc3JlYWQoKTtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgnYXVkaW86c2Z4JywgJ21pc3JlYWRfbm90ZScpO1xuICAgICAgdGhpcy5zaG93TmFycmF0aXZlQ29uc2VxdWVuY2UoY2hvaWNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzYXZlID0gdGhpcy5jYWxsYmFja3MuZ2V0U2F2ZSgpO1xuICAgIGNvbnN0IGNvbnN1bHRlZENvdW50ID0gKHNhdmUuaW5zcGVjdGVkRG9zc2llcnNbdGhpcy5hY3RpdmVTdG9yeS5pZF0gPz8gW10pLmxlbmd0aDtcbiAgICBjb25zdCB7IHJlZ2lvblVuZnVybGVkLCBhdGxhc0NvbXBsZXRlIH0gPSB0aGlzLmNhbGxiYWNrcy5vbkN1cmF0ZVN0b3J5KHRoaXMuYWN0aXZlU3RvcnksIGNvbnN1bHRlZENvdW50KTtcblxuICAgIHRoaXMuY2FyZEN1cmF0ZWRCYWRnZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICBnYW1lRXZlbnRzLmVtaXQoJ2F1ZGlvOnNmeCcsICdwaW5fY2hpbWUnKTtcbiAgICB0aGlzLnNob3dDdXJhdGVkSW5zaWdodCh0aGlzLmFjdGl2ZVN0b3J5LCBjaG9pY2UsIHJlZ2lvblVuZnVybGVkLCBhdGxhc0NvbXBsZXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd05hcnJhdGl2ZUNvbnNlcXVlbmNlKGNob2ljZTogSW50ZXJwcmV0YXRpb25DaG9pY2UpOiB2b2lkIHtcbiAgICB0aGlzLmludGVycHJldGF0aW9uU2VjdGlvbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlc3VsdFNlY3Rpb24uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLnJlc3VsdFNlY3Rpb24uaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInJlc3VsdC1jYXJkIGNvbnNlcXVlbmNlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXN1bHQtZXllYnJvd1wiPk5hcnJhdGl2ZSBDb25zZXF1ZW5jZSBcdTIwMTQgQ3VsdHVyYWwgTWlzcmVhZGluZzwvZGl2PlxuICAgICAgICA8aDMgY2xhc3M9XCJyZXN1bHQtdGl0bGVcIj4ke2Nob2ljZS5jb25zZXF1ZW5jZVRpdGxlID8/ICdBbiBVbmludGVuZGVkIE91dGNvbWUnfTwvaDM+XG4gICAgICAgIDxwIGNsYXNzPVwicmVzdWx0LXNjZW5lXCI+JHtjaG9pY2UuY29uc2VxdWVuY2VTY2VuZSA/PyAnJ308L3A+XG4gICAgICAgIDxwIGNsYXNzPVwicmVzdWx0LW5vdGVcIj48c3Ryb25nPkN1cmF0b3IncyBOb3RlOjwvc3Ryb25nPiAke2Nob2ljZS5jdXJhdG9yTm90ZSA/PyAnJ308L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXN1bHQtYWN0aW9uc1wiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tcmV0cnktaW50ZXJwcmV0YXRpb25cIiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5SZXZpc2l0IERvc3NpZXJzICZhbXA7IFRyeSBBZ2FpbjwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBjb25zdCByZXRyeUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmV0cnktaW50ZXJwcmV0YXRpb24nKTtcbiAgICByZXRyeUJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuYWN0aXZlU3RvcnkpIHJldHVybjtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgnYXVkaW86c2Z4JywgJ3BhZ2VfdHVybicpO1xuICAgICAgdGhpcy5zaG93SW50ZXJwcmV0YXRpb25DaG9pY2VzKHRoaXMuYWN0aXZlU3RvcnkpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93Q3VyYXRlZEluc2lnaHQoXG4gICAgc3Rvcnk6IFN0b3J5UGluRGF0YSxcbiAgICBjaG9pY2U6IEludGVycHJldGF0aW9uQ2hvaWNlLFxuICAgIHJlZ2lvblVuZnVybGVkOiBSZWdpb25JZCB8IG51bGwsXG4gICAgYXRsYXNDb21wbGV0ZTogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICB0aGlzLmludGVycHJldGF0aW9uU2VjdGlvbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlc3VsdFNlY3Rpb24uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCByZWdpb25NZXRhID0gcmVnaW9uVW5mdXJsZWQgPyBnZXRSZWdpb25CeUlkKHJlZ2lvblVuZnVybGVkKSA6IG51bGw7XG4gICAgY29uc3QgYnV0dG9uTGFiZWwgPSByZWdpb25VbmZ1cmxlZFxuICAgICAgPyBgVW5mdXJsICR7cmVnaW9uTWV0YT8ubmFtZSA/PyAnUmVnaW9uYWwnfSBUYXBlc3RyeWBcbiAgICAgIDogYXRsYXNDb21wbGV0ZVxuICAgICAgICA/ICdWaWV3IENvbXBsZXRlIEF0bGFzJ1xuICAgICAgICA6ICdSZXR1cm4gdG8gQXRsYXMnO1xuXG4gICAgdGhpcy5yZXN1bHRTZWN0aW9uLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJyZXN1bHQtY2FyZCBpbnNpZ2h0XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXN1bHQtZXllYnJvd1wiPlN0b3J5IEN1cmF0ZWQgXHUwMEI3IENvbnRleHQgTGlua2VkPC9kaXY+XG4gICAgICAgIDxoMyBjbGFzcz1cInJlc3VsdC10aXRsZVwiPiR7Y2hvaWNlLmluc2lnaHRUaXRsZSA/PyAnQ3VsdHVyYWwgSWxsdW1pbmF0aW9uJ308L2gzPlxuICAgICAgICA8cCBjbGFzcz1cInJlc3VsdC1ub3RlXCI+JHtjaG9pY2UuaW5zaWdodEV4cGxhbmF0aW9uID8/ICcnfTwvcD5cbiAgICAgICAgPHAgY2xhc3M9XCJyZXN1bHQtbm90ZVwiPjxzdHJvbmc+SGlzdG9yaWNhbCBGb3JjZTo8L3N0cm9uZz4gJHtzdG9yeS5oaXN0b3JpY2FsRm9yY2V9PC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVzdWx0LWFjdGlvbnNcIj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXJldHVybi1hdGxhc1wiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPiR7YnV0dG9uTGFiZWx9PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGNvbnN0IHJldHVybkJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmV0dXJuLWF0bGFzJyk7XG4gICAgcmV0dXJuQnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VTdG9yeU1vZGFsKCk7XG4gICAgICBpZiAocmVnaW9uVW5mdXJsZWQpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyVGFwZXN0cnlDZWxlYnJhdGlvbihyZWdpb25VbmZ1cmxlZCk7XG4gICAgICB9XG4gICAgICBpZiAoYXRsYXNDb21wbGV0ZSkge1xuICAgICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB0aGlzLm9wZW5TdW1tYXJ5TW9kYWwoKSwgcmVnaW9uVW5mdXJsZWQgPyAxNTAwIDogMzAwKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyVGFwZXN0cnlDZWxlYnJhdGlvbihyZWdpb25JZDogUmVnaW9uSWQpOiB2b2lkIHtcbiAgICBjb25zdCByZWdpb24gPSBnZXRSZWdpb25CeUlkKHJlZ2lvbklkKTtcbiAgICBpZiAoIXJlZ2lvbikgcmV0dXJuO1xuXG4gICAgZ2FtZUV2ZW50cy5lbWl0KCdyZWdpb246dW5mdXJsJywgcmVnaW9uSWQpO1xuICAgIGdhbWVFdmVudHMuZW1pdCgnYXVkaW86c2Z4JywgJ3RhcGVzdHJ5X3VuZnVybCcpO1xuXG4gICAgdGhpcy5iYW5uZXJUaXRsZS50ZXh0Q29udGVudCA9IHJlZ2lvbi50YXBlc3RyeVRpdGxlO1xuICAgIHRoaXMuYmFubmVyU3ViLnRleHRDb250ZW50ID0gcmVnaW9uLnRhcGVzdHJ5U3VidGl0bGU7XG4gICAgdGhpcy50YXBlc3RyeUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGlmICh0aGlzLmJhbm5lclRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5iYW5uZXJUaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy5iYW5uZXJUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50YXBlc3RyeUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9LCA0MjAwKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuU3VtbWFyeU1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHNhdmUgPSB0aGlzLmNhbGxiYWNrcy5nZXRTYXZlKCk7XG4gICAgdGhpcy5jYWxsYmFja3Muc2V0U2NyZWVuKCdnYW1lb3ZlcicpO1xuXG4gICAgdGhpcy5zdW1tYXJ5U3RhdHNDb3B5LnRleHRDb250ZW50ID1cbiAgICAgIGBZb3UgY3VyYXRlZCBhbGwgJHtTVE9SSUVTLmxlbmd0aH0gc3RvcmllcyBhY3Jvc3MgZm91ciBjb250aW5lbnRzIHdpdGggJHtzYXZlLnNjb3JlfSBDdXJhdG9yIEluc2lnaHQgcG9pbnRzYCArXG4gICAgICAoc2F2ZS5taXNyZWFkcyA9PT0gMFxuICAgICAgICA/ICcgYW5kIHplcm8gY3VsdHVyYWwgbWlzcmVhZGluZ3MhJ1xuICAgICAgICA6IGAgYWZ0ZXIgbmF2aWdhdGluZyAke3NhdmUubWlzcmVhZHN9IG5hcnJhdGl2ZSBjb25zZXF1ZW5jZSR7c2F2ZS5taXNyZWFkcyA9PT0gMSA/ICcnIDogJ3MnfS5gKTtcblxuICAgIHRoaXMuc3VtbWFyeVJlZ2lvbnNHcmlkLmlubmVySFRNTCA9IFJFR0lPTlMubWFwKFxuICAgICAgKHIpID0+IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXJlZ2lvbi1ib3hcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktcmVnaW9uLW5hbWVcIj4ke3IubmFtZX0gXHUwMEI3ICR7ci50YXBlc3RyeVRpdGxlfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1yZWdpb24tdGhlbWVcIj4ke3IudGhlbWVTdW1tYXJ5fTwvZGl2PlxuICAgICAgPC9kaXY+YFxuICAgICkuam9pbignJyk7XG5cbiAgICB0aGlzLnN1bW1hcnlCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFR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VztBQUFBLE1BQ2xDLGNBQWMsUUFBUTtBQUFBLE1BQ3RCLGlCQUFpQixDQUFDLEdBQUcsU0FBUyxlQUFlO0FBQUEsTUFDN0M7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLGNBQWMsU0FBUyxXQUFXO0FBQUEsUUFDbEMsZUFBZSxTQUFTLGdCQUFnQjtBQUFBLFFBQ3hDLFVBQVUsU0FBUztBQUFBLE1BQ3JCO0FBQUEsSUFDRjtBQUVBLFVBQU0sa0JBQWtCLE1BQU07QUFDNUIsVUFBSSxPQUFPLE1BQU07QUFDZixlQUFPLEtBQUssUUFBUSxXQUFXO0FBQUEsTUFDakM7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsTUFDWixPQUFPLFdBQVc7QUFBQSxNQUNsQixJQUFJLFNBQWlCO0FBQ25CLFlBQUksT0FBUTtBQUNaLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHFCQUFXLGVBQWUsRUFBRTtBQUFBLFFBQzlCO0FBQ0Esd0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxNQUNBLFFBQVE7QUFDTixpQkFBUztBQUNULG1CQUFXLE1BQU0sTUFBTSxZQUFZO0FBQUEsTUFDckM7QUFBQSxNQUNBLFNBQVM7QUFDUCxpQkFBUztBQUNULG1CQUFXLE1BQU0sT0FBTyxZQUFZO0FBQUEsTUFDdEM7QUFBQSxNQUNBLFlBQVk7QUFDVixXQUFHLFdBQVcsS0FBSztBQUFBLE1BQ3JCO0FBQUEsTUFDQSxVQUFVLFNBQWlCO0FBQ3pCLFlBQUksV0FBVyxRQUFTLElBQUcsV0FBVyxLQUFLO0FBQzNDLFdBQUcsZUFBZSxPQUFPO0FBQUEsTUFDM0I7QUFBQSxNQUNBLGFBQWE7QUFDWCxXQUFHLGdCQUFnQjtBQUFBLE1BQ3JCO0FBQUEsTUFDQSxlQUFlLFVBQTJCO0FBQ3hDLFdBQUcsY0FBYyxRQUFRO0FBQUEsTUFDM0I7QUFBQSxNQUNBLHFCQUFxQixhQUFxQjtBQUN4QyxXQUFHLGFBQWEsV0FBVztBQUFBLE1BQzdCO0FBQUEsTUFDQSxnQkFBZ0I7QUFDZCxtQkFBVyxnQkFBZ0IsWUFBWTtBQUN2QyxhQUFLLFlBQVksUUFBUTtBQUN6QixtQkFBVyxLQUFLLGFBQWE7QUFDN0IsV0FBRyxXQUFXO0FBQ2Qsd0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
