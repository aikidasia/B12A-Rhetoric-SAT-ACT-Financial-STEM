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

  // ../tmp/pf-build-phaser-shim-MlOFSe/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-MlOFSe/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/sfx.ts
  var StudioAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "tailor_the_talk_mute",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_keynote.mp3"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        void this.preload().then(() => {
          this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
        });
      }
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    withSfxContext(fn) {
      if (this.audio.isMuted()) return;
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || ctx.state !== "running") return;
      fn(ctx, dest, ctx.currentTime);
    }
    playDialClick() {
      this.withSfxContext((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.055);
      });
    }
    playGreenLock() {
      this.withSfxContext((ctx, dest, now) => {
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          const t = now + i * 0.055;
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(1e-3, t);
          gain.gain.linearRampToValueAtTime(0.16, t + 0.018);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.24);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.26);
        });
      });
    }
    playHecklerAlert() {
      this.withSfxContext((ctx, dest, now) => {
        const freqs = [440, 587.33];
        freqs.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(1400, now);
          const t = now + i * 0.11;
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.16, t);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.14);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.16);
        });
      });
    }
    playApplause() {
      this.withSfxContext((ctx, dest, now) => {
        const dur = 0.75;
        const sampleCount = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < sampleCount; i++) {
          const env = Math.sin(i / sampleCount * Math.PI);
          const clapMod = 0.65 + 0.35 * Math.sin(i * 0.015);
          data[i] = (Math.random() * 2 - 1) * env * clapMod * 0.45;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1250, now);
        bp.Q.setValueAtTime(0.9, now);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.26, now);
        ng.gain.exponentialRampToValueAtTime(1e-3, now + dur);
        noise.connect(bp);
        bp.connect(ng);
        ng.connect(dest);
        noise.start(now);
        const chord = [523.25, 659.25, 783.99, 1046.5];
        chord.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "triangle";
          const t = now + idx * 0.04;
          osc.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.11, t);
          g.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
          osc.connect(g);
          g.connect(dest);
          osc.start(t);
          osc.stop(t + 0.48);
        });
      });
    }
    playMiss() {
      this.withSfxContext((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(195, now);
        osc.frequency.exponentialRampToValueAtTime(115, now + 0.24);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.26);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.28);
      });
    }
    playDrowsyWarning() {
      this.withSfxContext((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.linearRampToValueAtTime(175, now + 0.35);
        gain.gain.setValueAtTime(0.13, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.38);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.4);
      });
    }
    playUpgradeBuy() {
      this.withSfxContext((ctx, dest, now) => {
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          const t = now + idx * 0.05;
          osc.frequency.setValueAtTime(f, t);
          gain.gain.setValueAtTime(0.16, t);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.22);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.25);
        });
      });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/AuditoriumScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/gameData.ts
  var GREEN_ZONE_MIN = 65;
  var DROWSY_COMP_THRESHOLD = 44;
  var TOTAL_SEATS = 24;
  var DIAL_CATEGORIES = [
    {
      key: "jargon",
      title: "Jargon Density",
      options: [
        { id: "low", label: "Low (Everyday)", shortLabel: "Low" },
        { id: "balanced", label: "Balanced (Executive)", shortLabel: "Balanced" },
        { id: "high", label: "High (Technical)", shortLabel: "High" }
      ]
    },
    {
      key: "signposts",
      title: "Visual Signposts",
      options: [
        { id: "minimal", label: "Minimal Slides", shortLabel: "Minimal" },
        { id: "roadmap", label: "Clear Roadmap", shortLabel: "Roadmap" },
        { id: "interactive", label: "Interactive Callouts", shortLabel: "Interactive" }
      ]
    },
    {
      key: "hook",
      title: "Opening Hook",
      options: [
        { id: "data_shock", label: "Data Shock", shortLabel: "Data Shock" },
        { id: "story_analogy", label: "Story Analogy", shortLabel: "Analogy" },
        { id: "live_demo", label: "Live Demo", shortLabel: "Live Demo" }
      ]
    },
    {
      key: "evidence",
      title: "Evidence Type",
      options: [
        { id: "benchmarks", label: "Benchmarks & Specs", shortLabel: "Benchmarks" },
        { id: "budget_roi", label: "Budget & ROI", shortLabel: "Budget/ROI" },
        { id: "real_world", label: "Real-World Impact", shortLabel: "Impact" }
      ]
    }
  ];
  var UPGRADES = [
    {
      id: "stage_charisma",
      name: "Stage Charisma",
      description: "+25% Opening Hook boost & start every room with +8 Engagement.",
      cost: 100
    },
    {
      id: "laser_pointer",
      name: "Laser Pointer",
      description: "+30% Visual Signpost clarity & 25% slower Comprehension decay.",
      cost: 120
    },
    {
      id: "quick_wit",
      name: "Quick Wit",
      description: "+3.5s Heckler timer & +50% meter and point bonus on witty pivots.",
      cost: 110
    }
  ];
  var ROOMS = [
    {
      id: "engineering_panel",
      index: 0,
      name: "Technical Engineering Panel",
      shortName: "Engineering Panel",
      briefing: "IEEE-level grid engineers. They expect High Jargon, rigorous Benchmarks & Specs, a sharp Data Shock hook, and structured Signposts. Oversimplified analogies bore them.",
      durationSec: 38,
      accentColor: 3718648,
      matrix: {
        jargon: {
          low: { eng: -0.75, comp: 0.35 },
          balanced: { eng: 0.15, comp: 0.45 },
          high: { eng: 0.95, comp: 0.85 }
        },
        signposts: {
          minimal: { eng: -0.35, comp: -0.65 },
          roadmap: { eng: 0.65, comp: 0.9 },
          interactive: { eng: 0.55, comp: 0.6 }
        },
        hook: {
          data_shock: { eng: 0.95, comp: 0.7 },
          story_analogy: { eng: -0.65, comp: 0.1 },
          live_demo: { eng: 0.55, comp: 0.5 }
        },
        evidence: {
          benchmarks: { eng: 1, comp: 0.95 },
          budget_roi: { eng: -0.15, comp: 0.2 },
          real_world: { eng: -0.45, comp: 0.15 }
        }
      },
      segments: [
        {
          name: "Opening Hook",
          callout: "OPENING: Hook the engineers with hard performance numbers!",
          durationRatio: 0.25,
          dialWeights: { jargon: 0.8, signposts: 0.7, hook: 1.6, evidence: 0.9 }
        },
        {
          name: "System Architecture",
          callout: "ARCHITECTURE: Ramp technical precision & clear roadmap signposts.",
          durationRatio: 0.28,
          dialWeights: { jargon: 1.4, signposts: 1.3, hook: 0.6, evidence: 1 }
        },
        {
          name: "Benchmark Deep-Dive",
          callout: "BENCHMARKS: Prove thermal efficiency with rigorous specs!",
          durationRatio: 0.27,
          dialWeights: { jargon: 1.2, signposts: 1, hook: 0.5, evidence: 1.6 }
        },
        {
          name: "Closing Synthesis",
          callout: "CLOSING: Lock in interactive callouts & live hardware proof!",
          durationRatio: 0.2,
          dialWeights: { jargon: 1, signposts: 1.2, hook: 1, evidence: 1.1 },
          bonusPreference: { hook: "live_demo", signposts: "interactive" }
        }
      ],
      hecklers: [
        {
          id: "eng_h1",
          speaker: "Dr. Patel (Front Row)",
          question: '"Your cycle-life curve ignores inverter switching losses at peak load!"',
          choices: [
            {
              text: '"Great catch\u2014Slide 14 isolates 98.4% SiC inverter efficiency under 2C surge."',
              quality: "best",
              feedback: "Panel nods approvingly! Rigor respected."
            },
            {
              text: '"Think of the battery like a marathon runner pacing its breath!"',
              quality: "miss",
              feedback: "Engineers groan at the vague metaphor."
            },
            {
              text: '"We will email the full loss appendix right after this session."',
              quality: "ok",
              feedback: "Polite dodge\u2014keeps the room steady."
            }
          ]
        },
        {
          id: "eng_h2",
          speaker: "Lead Grid Architect",
          question: '"How does your thermal runaway containment hold up against UL 9540A?"',
          choices: [
            {
              text: '"Zero cell-to-cell propagation across 12 burn tests\u2014metrics are on the callout."',
              quality: "best",
              feedback: "Crisp benchmark data wins over the room!"
            },
            {
              text: '"Our safety team feels very confident about the neighborhood rollout."',
              quality: "miss",
              feedback: "Too hand-wavy for a technical review!"
            },
            {
              text: '"It meets current municipal fire codes with room to spare."',
              quality: "ok",
              feedback: "Acceptable, though they wanted test numbers."
            }
          ]
        }
      ]
    },
    {
      id: "city_council",
      index: 1,
      name: "City-Council Budget Committee",
      shortName: "City Budget Council",
      briefing: "Municipal lawmakers deciding public funding. Use Balanced Jargon, a Clear Roadmap, and Budget & ROI evidence. Deep technical minutiae will confuse them fast!",
      durationSec: 40,
      accentColor: 8490232,
      matrix: {
        jargon: {
          low: { eng: 0.25, comp: 0.65 },
          balanced: { eng: 0.9, comp: 0.95 },
          high: { eng: -0.5, comp: -0.95 }
        },
        signposts: {
          minimal: { eng: -0.45, comp: -0.7 },
          roadmap: { eng: 0.9, comp: 0.95 },
          interactive: { eng: 0.45, comp: 0.5 }
        },
        hook: {
          data_shock: { eng: 0.7, comp: 0.55 },
          story_analogy: { eng: 0.85, comp: 0.85 },
          live_demo: { eng: 0.3, comp: 0.25 }
        },
        evidence: {
          benchmarks: { eng: -0.4, comp: -0.7 },
          budget_roi: { eng: 1, comp: 0.95 },
          real_world: { eng: 0.55, comp: 0.6 }
        }
      },
      segments: [
        {
          name: "Executive Framing",
          callout: "FRAMING: Open with a relatable civic story or outage cost shock!",
          durationRatio: 0.25,
          dialWeights: { jargon: 1, signposts: 0.9, hook: 1.5, evidence: 0.8 }
        },
        {
          name: "Fiscal Cost-Benefit",
          callout: "BUDGET REVIEW: Highlight Budget & ROI with a Clear Roadmap.",
          durationRatio: 0.3,
          dialWeights: { jargon: 1.1, signposts: 1.3, hook: 0.6, evidence: 1.7 }
        },
        {
          name: "District Rollout Plan",
          callout: "ROLLOUT: Keep jargon Balanced\u2014avoid dense engineering acronyms!",
          durationRatio: 0.25,
          dialWeights: { jargon: 1.5, signposts: 1.2, hook: 0.7, evidence: 1.1 },
          bonusPreference: { evidence: "real_world" }
        },
        {
          name: "Vote Recommendation",
          callout: "FINAL PITCH: Tie ROI back to clear taxpayer milestones!",
          durationRatio: 0.2,
          dialWeights: { jargon: 1, signposts: 1.1, hook: 0.9, evidence: 1.4 }
        }
      ],
      hecklers: [
        {
          id: "council_h1",
          speaker: "Councilmember Reyes",
          question: '"Why should taxpayers fund battery packs when potholes need paving now?"',
          choices: [
            {
              text: '"Peak-shaving saves $2.4M/year in utility fees\u2014enough to pave 18 extra miles."',
              quality: "best",
              feedback: "Brilliant ROI pivot! Council nods along."
            },
            {
              text: '"Because lithium-iron-phosphate cathode stoichiometry lowers impedance!"',
              quality: "miss",
              feedback: "Eyes glaze over\u2014way too much jargon!"
            },
            {
              text: '"This grant comes from a separate federal clean-energy line item."',
              quality: "ok",
              feedback: "Solid fiscal clarification."
            }
          ]
        },
        {
          id: "council_h2",
          speaker: "Budget Chair Vance",
          question: '"What happens if the vendor folds three years into a ten-year bond?"',
          choices: [
            {
              text: '"Our modular open-standard spec lets any certified contractor swap units under warranty."',
              quality: "best",
              feedback: "Risk neutralized with plain executive clarity!"
            },
            {
              text: '"Let me pull up our 40-page thermodynamic failure tree!"',
              quality: "miss",
              feedback: "Committee loses the thread completely."
            },
            {
              text: '"We included a 15% contingency reserve in Phase 2."',
              quality: "ok",
              feedback: "Prudent, keeps the committee calm."
            }
          ]
        }
      ]
    },
    {
      id: "high_school_assembly",
      index: 2,
      name: "High-School Assembly",
      shortName: "High-School Assembly",
      briefing: "400 energetic students! They thrive on Low Jargon, Live Demos or Story Analogies, Interactive Callouts, and Real-World Impact. Dry spreadsheets put them right to sleep!",
      durationSec: 40,
      accentColor: 3462041,
      matrix: {
        jargon: {
          low: { eng: 0.95, comp: 0.95 },
          balanced: { eng: 0.15, comp: 0.35 },
          high: { eng: -0.85, comp: -1 }
        },
        signposts: {
          minimal: { eng: -0.6, comp: -0.6 },
          roadmap: { eng: 0.35, comp: 0.55 },
          interactive: { eng: 1, comp: 0.95 }
        },
        hook: {
          data_shock: { eng: -0.15, comp: 0.15 },
          story_analogy: { eng: 0.8, comp: 0.9 },
          live_demo: { eng: 1, comp: 0.85 }
        },
        evidence: {
          benchmarks: { eng: -0.7, comp: -0.8 },
          budget_roi: { eng: -0.8, comp: -0.55 },
          real_world: { eng: 1, comp: 0.95 }
        }
      },
      segments: [
        {
          name: "Attention Grabber",
          callout: "STAGE SPARK: Grab their attention with a Live Demo & Low Jargon!",
          durationRatio: 0.25,
          dialWeights: { jargon: 1.1, signposts: 0.9, hook: 1.7, evidence: 0.8 }
        },
        {
          name: "How It Works",
          callout: "STORY TIME: Use a Story Analogy & Interactive Callouts!",
          durationRatio: 0.25,
          dialWeights: { jargon: 1.5, signposts: 1.4, hook: 1.1, evidence: 0.9 },
          bonusPreference: { hook: "story_analogy" }
        },
        {
          name: "Live Demo Moment",
          callout: "LIVE DEMO: Show Real-World Impact\u2014keep those spreadsheets away!",
          durationRatio: 0.3,
          dialWeights: { jargon: 1.1, signposts: 1.2, hook: 1.3, evidence: 1.5 },
          bonusPreference: { hook: "live_demo" }
        },
        {
          name: "Future Careers",
          callout: "FINALE: Inspire the bleachers with Real-World Impact!",
          durationRatio: 0.2,
          dialWeights: { jargon: 1, signposts: 1.1, hook: 1, evidence: 1.5 }
        }
      ],
      hecklers: [
        {
          id: "hs_h1",
          speaker: "Bleacher Heckler",
          question: '"Wait\u2014is this gonna be on the AP Physics test, or do we actually see sparks?"',
          choices: [
            {
              text: '"No quiz\u2014watch this pocket micro-grid power the gym soundboard right now!"',
              quality: "best",
              feedback: "The bleachers erupt in cheers!"
            },
            {
              text: '"Please silence your phones and copy the kilowatt amortization table."',
              quality: "miss",
              feedback: "Instant yawns ripple across the gym."
            },
            {
              text: '"Only if your teacher offers extra credit for clean energy!"',
              quality: "ok",
              feedback: "Gets a few laughs and keeps them listening."
            }
          ]
        },
        {
          id: "hs_h2",
          speaker: "Robotics Club Captain",
          question: '"Can a neighborhood micro-grid keep Wi-Fi and gaming servers up during a storm?"',
          choices: [
            {
              text: '"Zero lag\u2014it switches in 4 milliseconds, faster than a single game frame!"',
              quality: "best",
              feedback: "Crowd loves the gaming-frame comparison!"
            },
            {
              text: '"It stabilizes 60Hz reactive power via synchronous phase-locked loops."',
              quality: "miss",
              feedback: "Way too technical\u2014half the row tunes out."
            },
            {
              text: '"Yep, routers and lights stay right on during blackouts."',
              quality: "ok",
              feedback: "Clear and relatable answer."
            }
          ]
        }
      ]
    }
  ];

  // src/scenes/AuditoriumScene.ts
  var MOOD_FRAME = {
    engaged: 0,
    neutral: 1,
    confused: 2,
    sleepy: 3
  };
  var AuditoriumScene = class extends import_phaser.default.Scene {
    sim;
    bg;
    podium;
    spotlightGfx;
    waveformGfx;
    waveformLabel;
    seats = [];
    floatingZs = [];
    sparkleGfx;
    sparkles = [];
    elapsed = 0;
    resizeHandler;
    constructor() {
      super({ key: "AuditoriumScene" });
    }
    init(data) {
      if (data?.sim) {
        this.sim = data.sim;
      }
      this.seats = [];
      this.floatingZs = [];
      this.sparkles = [];
      this.elapsed = 0;
    }
    preload() {
      this.load.image("auditorium_bg", "assets/backgrounds/auditorium_bg.png");
      this.load.image("presenter_podium", "assets/sprites/presenter_podium.png");
      this.load.spritesheet("audience_a", "assets/sprites/audience_states_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("audience_b", "assets/sprites/audience_states_b_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bg = this.add.image(w / 2, h / 2, "auditorium_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.spotlightGfx = this.add.graphics().setDepth(2);
      this.podium = this.add.image(w * 0.31, h * 0.34, "presenter_podium").setOrigin(0.5, 0.75).setDepth(5);
      this.buildAudienceSeats();
      this.waveformGfx = this.add.graphics().setDepth(25);
      this.waveformLabel = this.add.text(0, 0, "LIVE AUDIENCE WAVEFORMS", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "10px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0, 0).setDepth(26);
      this.sparkleGfx = this.add.graphics().setDepth(24);
      this.layoutScene(w, h);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
    }
    buildAudienceSeats() {
      const rows = [
        { yStart: 0.48, yEnd: 0.38, xStart: 0.14, xEnd: 0.74, scale: 0.19, depth: 8 },
        { yStart: 0.58, yEnd: 0.45, xStart: 0.19, xEnd: 0.82, scale: 0.215, depth: 11 },
        { yStart: 0.69, yEnd: 0.54, xStart: 0.25, xEnd: 0.89, scale: 0.24, depth: 14 }
      ];
      let idx = 0;
      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        const count = 8;
        for (let c = 0; c < count && idx < TOTAL_SEATS; c++) {
          const t = c / (count - 1);
          const arcY = Math.sin(t * Math.PI) * 0.045;
          const normX = import_phaser.default.Math.Linear(row.xStart, row.xEnd, t);
          const normY = import_phaser.default.Math.Linear(row.yStart, row.yEnd, t) + arcY;
          const variant = (idx + r) % 2 === 0 ? "a" : "b";
          const key = variant === "a" ? "audience_a" : "audience_b";
          const sprite = this.add.sprite(0, 0, key, 1).setOrigin(0.5, 0.78).setFlipX(true).setDepth(row.depth + c % 2 * 0.1);
          this.seats.push({
            sprite,
            normX,
            normY,
            baseScale: row.scale,
            variant,
            zCooldown: 0.4 + idx % 5 * 0.35
          });
          idx++;
        }
      }
    }
    layoutScene(w, h) {
      if (!this.bg) return;
      const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const drawW = this.bg.width * bgScale;
      const drawH = this.bg.height * bgScale;
      const left = w * 0.5 - drawW * 0.5;
      const top = h * 0.5 - drawH * 0.5;
      const podiumScale = Math.max(0.28, Math.min(0.52, Math.min(w, h) / 720 * 0.42));
      this.podium.setPosition(left + drawW * 0.29, top + drawH * 0.31).setScale(podiumScale);
      const seatScaleFactor = Math.max(0.65, Math.min(1.25, Math.min(w / 1280, h / 720)));
      for (const seat of this.seats) {
        const sx = left + drawW * seat.normX;
        const sy = top + drawH * seat.normY;
        seat.sprite.setPosition(sx, sy);
        seat.sprite.setScale(seat.baseScale * seatScaleFactor);
      }
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.1);
      this.elapsed += dt;
      if (this.sim) {
        this.sim.step(dt);
        this.syncAudience(dt);
        this.drawSpotlights();
        this.drawLiveWaveforms();
        this.updateFloatingZs(dt);
        this.updateSparkles(dt);
      }
    }
    syncAudience(dt) {
      for (let i = 0; i < this.seats.length; i++) {
        const seat = this.seats[i];
        const mood = this.sim.seatMoods[i] ?? "neutral";
        const targetFrame = MOOD_FRAME[mood];
        if (seat.sprite.frame.name !== String(targetFrame)) {
          seat.sprite.setFrame(targetFrame);
        }
        const bobSpeed = mood === "engaged" ? 4.2 : mood === "confused" ? 2.8 : 1.1;
        const bobAmp = mood === "engaged" ? 2.2 : mood === "sleepy" ? 0.5 : 1;
        seat.sprite.y += Math.sin(this.elapsed * bobSpeed + i * 0.7) * bobAmp * dt * 2.4;
        if (mood === "sleepy" && this.sim.screen === "playing") {
          seat.zCooldown -= dt;
          if (seat.zCooldown <= 0) {
            seat.zCooldown = 1.15 + Math.random() * 0.9;
            this.spawnFloatingZ(seat.sprite.x, seat.sprite.y - seat.sprite.displayHeight * 0.55);
          }
        }
        if (mood === "engaged" && this.sim.inGreenZone && this.sim.screen === "playing") {
          if (Math.random() < dt * 0.7 && this.sparkles.length < 28) {
            this.sparkles.push({
              x: seat.sprite.x + (Math.random() - 0.5) * 24,
              y: seat.sprite.y - seat.sprite.displayHeight * 0.45,
              vy: -26 - Math.random() * 24,
              alpha: 0.9,
              color: Math.random() > 0.4 ? 3462041 : 3718648,
              size: 2.5 + Math.random() * 2.5
            });
          }
        }
      }
    }
    spawnFloatingZ(x, y) {
      if (this.floatingZs.length >= 26) return;
      const label = Math.random() > 0.45 ? "Z" : "z";
      const text = this.add.text(x, y, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: label === "Z" ? "18px" : "14px",
        fontStyle: "bold",
        color: "#a5b4fc",
        stroke: "#0f172a",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(22);
      this.floatingZs.push({
        text,
        vy: -28 - Math.random() * 14,
        vx: (Math.random() - 0.5) * 8,
        life: 0,
        maxLife: 1.85,
        baseX: x,
        phase: Math.random() * Math.PI * 2
      });
    }
    updateFloatingZs(dt) {
      for (let i = this.floatingZs.length - 1; i >= 0; i--) {
        const z = this.floatingZs[i];
        z.life += dt;
        const t = z.life / z.maxLife;
        z.text.y += z.vy * dt;
        z.text.x = z.baseX + Math.sin(z.life * 3.4 + z.phase) * 9 + z.vx * z.life;
        z.text.setAlpha(t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8));
        z.text.setScale(0.8 + t * 0.45);
        if (z.life >= z.maxLife) {
          z.text.destroy();
          this.floatingZs.splice(i, 1);
        }
      }
    }
    updateSparkles(dt) {
      this.sparkleGfx.clear();
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const sp = this.sparkles[i];
        sp.y += sp.vy * dt;
        sp.alpha -= dt * 0.9;
        if (sp.alpha <= 0) {
          this.sparkles.splice(i, 1);
          continue;
        }
        this.sparkleGfx.fillStyle(sp.color, sp.alpha);
        this.sparkleGfx.fillCircle(sp.x, sp.y, sp.size);
      }
    }
    drawSpotlights() {
      this.spotlightGfx.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      let tint = 3718648;
      let alpha = 0.08;
      if (this.sim.screen === "playing") {
        if (this.sim.inGreenZone) {
          tint = 3462041;
          alpha = 0.14 + Math.sin(this.elapsed * 3.5) * 0.03;
        } else if (this.sim.isDrowsy) {
          tint = 16478597;
          alpha = 0.12 + Math.sin(this.elapsed * 5) * 0.04;
        } else {
          tint = this.sim.currentRoom.accentColor;
          alpha = 0.09;
        }
      }
      const sway = Math.sin(this.elapsed * 0.9) * w * 0.025;
      this.spotlightGfx.fillStyle(tint, alpha);
      this.spotlightGfx.beginPath();
      this.spotlightGfx.moveTo(w * 0.24, 0);
      this.spotlightGfx.lineTo(w * 0.36, 0);
      this.spotlightGfx.lineTo(w * 0.46 + sway, h * 0.42);
      this.spotlightGfx.lineTo(w * 0.14 + sway, h * 0.42);
      this.spotlightGfx.closePath();
      this.spotlightGfx.fillPath();
    }
    drawLiveWaveforms() {
      this.waveformGfx.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      const isCompact = h < 480;
      const panelW = Math.min(340, Math.max(190, w * 0.28));
      const panelH = isCompact ? 48 : Math.min(86, Math.max(58, h * 0.12));
      const x0 = w - panelW - 18;
      const y0 = isCompact ? 108 : 138;
      this.waveformLabel.setPosition(x0 + 10, y0 + 5);
      this.waveformLabel.setVisible(this.sim.screen === "playing");
      this.waveformGfx.fillStyle(593434, 0.74);
      this.waveformGfx.fillRoundedRect(x0, y0, panelW, panelH, 10);
      this.waveformGfx.lineStyle(1, this.sim.inGreenZone ? 3462041 : 3718648, 0.48);
      this.waveformGfx.strokeRoundedRect(x0, y0, panelW, panelH, 10);
      const padX = 10;
      const padTop = 20;
      const padBottom = 8;
      const innerW = panelW - padX * 2;
      const innerH = panelH - padTop - padBottom;
      const greenTopY = y0 + padTop;
      const greenH = innerH * 0.35;
      this.waveformGfx.fillStyle(1096065, 0.15);
      this.waveformGfx.fillRect(x0 + padX, greenTopY, innerW, greenH);
      this.waveformGfx.lineStyle(1, 3462041, 0.55);
      this.waveformGfx.beginPath();
      this.waveformGfx.moveTo(x0 + padX, greenTopY + greenH);
      this.waveformGfx.lineTo(x0 + padX + innerW, greenTopY + greenH);
      this.waveformGfx.strokePath();
      this.drawWaveTrace(
        this.sim.engWave,
        x0 + padX,
        y0 + padTop,
        innerW,
        innerH,
        this.sim.inGreenZone ? 3462041 : 3718648,
        0
      );
      this.drawWaveTrace(
        this.sim.compWave,
        x0 + padX,
        y0 + padTop,
        innerW,
        innerH,
        this.sim.isDrowsy ? 16478597 : 8490232,
        1.9
      );
    }
    drawWaveTrace(samples, x0, y0, width, height, color, phaseOffset) {
      if (samples.length < 2) return;
      this.waveformGfx.lineStyle(2.2, color, 0.95);
      this.waveformGfx.beginPath();
      for (let i = 0; i < samples.length; i++) {
        const px = x0 + i / (samples.length - 1) * width;
        const ripple = Math.sin(this.elapsed * 5.2 + i * 0.35 + phaseOffset) * 2.4;
        const norm = import_phaser.default.Math.Clamp((samples[i] + ripple) / 100, 0.04, 0.96);
        const py = y0 + height - norm * height;
        if (i === 0) this.waveformGfx.moveTo(px, py);
        else this.waveformGfx.lineTo(px, py);
      }
      this.waveformGfx.strokePath();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim/gameSim.ts
  var WAVEFORM_POINTS = 72;
  var GameSim = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    roomIndex = 0;
    segmentIndex = 0;
    roomElapsed = 0;
    timeRemaining = ROOMS[0].durationSec;
    engagement = 58;
    comprehension = 58;
    engDelta = 0;
    compDelta = 0;
    inGreenZone = false;
    wasInGreenZone = false;
    isDrowsy = false;
    wasDrowsy = false;
    score = 0;
    roomScore = 0;
    presentationPoints = 0;
    greenStreakSec = 0;
    peakStreak = 1;
    streakMultiplier = 1;
    greenTimeAccum = 0;
    sleepySecondsAccum = 0;
    hecklersWonThisRoom = 0;
    dials = {
      jargon: "balanced",
      signposts: "roadmap",
      hook: "story_analogy",
      evidence: "budget_roi"
    };
    upgrades = {
      stage_charisma: false,
      laser_pointer: false,
      quick_wit: false
    };
    roomResults = [];
    highScore = 0;
    activeHeckler = null;
    hecklerSchedule = [];
    nextHecklerIdx = 0;
    bannerText = "";
    bannerTimer = 0;
    /** Ring buffers (0..100) for live auditorium waveforms */
    engWave = new Array(WAVEFORM_POINTS).fill(58);
    compWave = new Array(WAVEFORM_POINTS).fill(58);
    waveSampleAccum = 0;
    simTime = 0;
    /** Per-seat current mood for auditorium rendering */
    seatMoods = new Array(TOTAL_SEATS).fill("neutral");
    seatSeeds = Array.from({ length: TOTAL_SEATS }, (_, i) => i * 37 % 100 / 100);
    setHighScore(val) {
      this.highScore = Math.max(this.highScore, Math.floor(val));
    }
    get currentRoom() {
      return ROOMS[Math.min(this.roomIndex, ROOMS.length - 1)];
    }
    startTour() {
      this.score = 0;
      this.presentationPoints = 0;
      this.roomResults = [];
      this.upgrades = {
        stage_charisma: false,
        laser_pointer: false,
        quick_wit: false
      };
      this.startRoom(0);
    }
    startRoom(index) {
      this.roomIndex = Math.max(0, Math.min(index, ROOMS.length - 1));
      const room = this.currentRoom;
      this.screen = "playing";
      this.paused = false;
      this.roomElapsed = 0;
      this.timeRemaining = room.durationSec;
      this.segmentIndex = 0;
      this.engagement = 54 + (this.upgrades.stage_charisma ? 8 : 0);
      this.comprehension = 56;
      this.engDelta = 0;
      this.compDelta = 0;
      this.inGreenZone = false;
      this.wasInGreenZone = false;
      this.isDrowsy = false;
      this.wasDrowsy = false;
      this.roomScore = 0;
      this.greenStreakSec = 0;
      this.peakStreak = 1;
      this.streakMultiplier = 1;
      this.greenTimeAccum = 0;
      this.sleepySecondsAccum = 0;
      this.hecklersWonThisRoom = 0;
      this.activeHeckler = null;
      this.dials = {
        jargon: "balanced",
        signposts: "minimal",
        hook: "story_analogy",
        evidence: "budget_roi"
      };
      this.hecklerSchedule = [
        room.durationSec * 0.32,
        room.durationSec * 0.68
      ];
      this.nextHecklerIdx = 0;
      this.bannerText = room.segments[0].callout;
      this.bannerTimer = 4.2;
      this.engWave.fill(this.engagement);
      this.compWave.fill(this.comprehension);
      this.updateSeatMoods();
      this.emit("snapshot", this.getSnapshot());
    }
    setDial(key, value) {
      if (this.screen !== "playing") return;
      const prev = this.dials[key];
      if (prev === value) return;
      this.dials[key] = value;
      this.emit("dialChanged", key, value);
      this.emit("snapshot", this.getSnapshot());
    }
    resolveHeckler(choiceIdx) {
      if (!this.activeHeckler || this.screen !== "playing") return;
      const choice = this.activeHeckler.def.choices[choiceIdx];
      if (!choice) return;
      const witMult = this.upgrades.quick_wit ? 1.5 : 1;
      if (choice.quality === "best") {
        this.engagement = Math.min(100, this.engagement + 14 * witMult);
        this.comprehension = Math.min(100, this.comprehension + 11 * witMult);
        const bonus = Math.round(250 * this.streakMultiplier * witMult);
        this.roomScore += bonus;
        this.score += bonus;
        this.presentationPoints += Math.round(35 * witMult);
        this.hecklersWonThisRoom += 1;
        this.bannerText = `WITTY PIVOT! +${bonus} \xB7 ${choice.feedback}`;
      } else if (choice.quality === "ok") {
        this.engagement = Math.min(100, this.engagement + 4);
        this.comprehension = Math.min(100, this.comprehension + 4);
        const bonus = 80;
        this.roomScore += bonus;
        this.score += bonus;
        this.bannerText = `STEADY RECOVERY \xB7 ${choice.feedback}`;
      } else {
        this.engagement = Math.max(8, this.engagement - 12);
        this.comprehension = Math.max(8, this.comprehension - 10);
        this.greenStreakSec = Math.max(0, this.greenStreakSec - 4);
        this.bannerText = `ROUGH LANDING \xB7 ${choice.feedback}`;
      }
      this.bannerTimer = 3.6;
      this.activeHeckler = null;
      this.emit("hecklerResolved", choice.quality, choice.feedback);
      this.updateSeatMoods();
      this.emit("snapshot", this.getSnapshot());
    }
    buyUpgrade(id) {
      if (this.screen !== "upgrade") return false;
      if (this.upgrades[id]) return false;
      const def = UPGRADES.find((u) => u.id === id);
      if (!def || this.presentationPoints < def.cost) return false;
      this.presentationPoints -= def.cost;
      this.upgrades[id] = true;
      this.emit("upgradePurchased", id);
      this.emit("snapshot", this.getSnapshot());
      return true;
    }
    advanceFromUpgrade() {
      if (this.screen !== "upgrade") return;
      if (this.roomIndex + 1 < ROOMS.length) {
        this.startRoom(this.roomIndex + 1);
      } else {
        this.screen = "gameover";
        this.emit("tourComplete", this.roomResults, this.score);
        this.emit("snapshot", this.getSnapshot());
      }
    }
    step(dt) {
      const safeDt = Math.min(Math.max(dt, 0), 0.1);
      this.simTime += safeDt;
      if (this.screen !== "playing" || this.paused) {
        this.waveSampleAccum += safeDt;
        if (this.waveSampleAccum >= 0.08) {
          this.waveSampleAccum = 0;
          const idleEng = 62 + Math.sin(this.simTime * 1.9) * 14 + Math.cos(this.simTime * 0.7) * 6;
          const idleComp = 68 + Math.cos(this.simTime * 1.5) * 10 + Math.sin(this.simTime * 2.3) * 4;
          this.pushWaveSample(idleEng, idleComp);
        }
        return;
      }
      const room = this.currentRoom;
      if (this.bannerTimer > 0) {
        this.bannerTimer = Math.max(0, this.bannerTimer - safeDt);
        if (this.bannerTimer === 0) this.bannerText = "";
      }
      if (this.activeHeckler) {
        this.activeHeckler.timeRemaining -= safeDt;
        if (this.activeHeckler.timeRemaining <= 0) {
          this.engagement = Math.max(8, this.engagement - 11);
          this.comprehension = Math.max(8, this.comprehension - 10);
          this.greenStreakSec = 0;
          this.bannerText = "HESITATED! The heckler stole the room momentum.";
          this.bannerTimer = 3.2;
          this.activeHeckler = null;
          this.emit("hecklerResolved", "miss", "Timed out");
        }
      }
      const clockScale = this.activeHeckler ? 0.35 : 1;
      this.roomElapsed += safeDt * clockScale;
      this.timeRemaining = Math.max(0, room.durationSec - this.roomElapsed);
      const newSeg = this.computeSegmentIndex(room, this.roomElapsed / room.durationSec);
      if (newSeg !== this.segmentIndex) {
        this.segmentIndex = newSeg;
        const segDef = room.segments[newSeg];
        this.bannerText = segDef.callout;
        this.bannerTimer = 4.2;
        this.engagement = Math.max(15, this.engagement - 4.5);
        this.comprehension = Math.max(15, this.comprehension - 3.5);
      }
      if (!this.activeHeckler && this.nextHecklerIdx < this.hecklerSchedule.length && this.nextHecklerIdx < room.hecklers.length && this.roomElapsed >= this.hecklerSchedule[this.nextHecklerIdx]) {
        const def = room.hecklers[this.nextHecklerIdx];
        this.nextHecklerIdx += 1;
        const maxTime = 8.5 + (this.upgrades.quick_wit ? 3.5 : 0);
        this.activeHeckler = { def, timeRemaining: maxTime, maxTime };
        this.emit("hecklerTriggered", this.activeHeckler);
      }
      const seg = room.segments[this.segmentIndex];
      const rates = this.evaluateDialRates(room, seg);
      this.engDelta = rates.engRate;
      this.compDelta = rates.compRate;
      const compDecayScale = this.upgrades.laser_pointer ? 0.75 : 1;
      const naturalEngDrift = -1.6;
      const naturalCompDrift = -1.35 * compDecayScale;
      this.engagement = clamp(this.engagement + (rates.engRate + naturalEngDrift) * safeDt, 4, 100);
      this.comprehension = clamp(this.comprehension + (rates.compRate + naturalCompDrift) * safeDt, 4, 100);
      this.inGreenZone = this.engagement >= GREEN_ZONE_MIN && this.comprehension >= GREEN_ZONE_MIN;
      if (this.inGreenZone) {
        if (!this.wasInGreenZone) {
          this.emit("greenZoneEntered");
        }
        this.greenTimeAccum += safeDt;
        this.greenStreakSec += safeDt;
        this.streakMultiplier = Math.min(4, 1 + Math.floor(this.greenStreakSec / 3) * 0.5);
        this.peakStreak = Math.max(this.peakStreak, this.streakMultiplier);
        const tickPoints = 48 * this.streakMultiplier * safeDt;
        this.roomScore += tickPoints;
        this.score += tickPoints;
      } else {
        this.greenStreakSec = Math.max(0, this.greenStreakSec - safeDt * 1.5);
        this.streakMultiplier = Math.max(1, 1 + Math.floor(this.greenStreakSec / 3) * 0.5);
        if (this.comprehension >= DROWSY_COMP_THRESHOLD) {
          const baseTick = 10 * safeDt;
          this.roomScore += baseTick;
          this.score += baseTick;
        }
      }
      this.wasInGreenZone = this.inGreenZone;
      this.isDrowsy = this.comprehension < DROWSY_COMP_THRESHOLD;
      if (this.isDrowsy) {
        if (!this.wasDrowsy) {
          this.emit("drowsyAlert");
        }
        this.sleepySecondsAccum += safeDt;
      }
      this.wasDrowsy = this.isDrowsy;
      this.updateSeatMoods();
      this.waveSampleAccum += safeDt;
      if (this.waveSampleAccum >= 0.08) {
        this.waveSampleAccum = 0;
        const jitterE = Math.sin(this.simTime * 8.5) * 1.8;
        const jitterC = Math.cos(this.simTime * 7.1) * 1.6;
        this.pushWaveSample(clamp(this.engagement + jitterE, 4, 100), clamp(this.comprehension + jitterC, 4, 100));
      }
      if (this.timeRemaining <= 0) {
        this.finishCurrentRoom();
        return;
      }
      this.emit("snapshot", this.getSnapshot());
    }
    pushWaveSample(eng, comp) {
      this.engWave.shift();
      this.engWave.push(eng);
      this.compWave.shift();
      this.compWave.push(comp);
    }
    computeSegmentIndex(room, progress) {
      let acc = 0;
      for (let i = 0; i < room.segments.length; i++) {
        acc += room.segments[i].durationRatio;
        if (progress <= acc || i === room.segments.length - 1) {
          return i;
        }
      }
      return room.segments.length - 1;
    }
    evaluateDialRates(room, seg) {
      const j = room.matrix.jargon[this.dials.jargon];
      const s = room.matrix.signposts[this.dials.signposts];
      const h = room.matrix.hook[this.dials.hook];
      const e = room.matrix.evidence[this.dials.evidence];
      const charismaMult = this.upgrades.stage_charisma ? 1.25 : 1;
      const laserMult = this.upgrades.laser_pointer ? 1.3 : 1;
      let bonusEng = 0;
      let bonusComp = 0;
      if (seg.bonusPreference) {
        if (seg.bonusPreference.hook && this.dials.hook === seg.bonusPreference.hook) {
          bonusEng += 0.35;
          bonusComp += 0.25;
        }
        if (seg.bonusPreference.signposts && this.dials.signposts === seg.bonusPreference.signposts) {
          bonusEng += 0.25;
          bonusComp += 0.35;
        }
        if (seg.bonusPreference.evidence && this.dials.evidence === seg.bonusPreference.evidence) {
          bonusEng += 0.3;
          bonusComp += 0.3;
        }
      }
      const totalWeight = seg.dialWeights.jargon + seg.dialWeights.signposts + seg.dialWeights.hook + seg.dialWeights.evidence;
      const weightedEng = (j.eng * seg.dialWeights.jargon + s.eng * seg.dialWeights.signposts * laserMult + h.eng * seg.dialWeights.hook * charismaMult + e.eng * seg.dialWeights.evidence) / totalWeight + bonusEng;
      const weightedComp = (j.comp * seg.dialWeights.jargon + s.comp * seg.dialWeights.signposts * laserMult + h.comp * seg.dialWeights.hook * charismaMult + e.comp * seg.dialWeights.evidence) / totalWeight + bonusComp;
      return {
        engRate: weightedEng * 12.5,
        compRate: weightedComp * 12.5
      };
    }
    evaluateDialFeedback() {
      const room = this.currentRoom;
      const scoreOf = (v) => {
        const avg = (v.eng + v.comp) * 0.5;
        if (avg >= 0.55) return "good";
        if (avg >= 0.05) return "warn";
        return "bad";
      };
      return {
        jargon: scoreOf(room.matrix.jargon[this.dials.jargon]),
        signposts: scoreOf(room.matrix.signposts[this.dials.signposts]),
        hook: scoreOf(room.matrix.hook[this.dials.hook]),
        evidence: scoreOf(room.matrix.evidence[this.dials.evidence])
      };
    }
    updateSeatMoods() {
      const sleepyRatio = this.comprehension < DROWSY_COMP_THRESHOLD ? clamp((DROWSY_COMP_THRESHOLD - this.comprehension) / 34, 0.12, 0.92) : 0;
      const confusedRatio = this.comprehension < 62 ? clamp((62 - this.comprehension) / 38, 0, 0.55) : 0;
      const engagedRatio = this.engagement >= 62 && this.comprehension >= 56 ? clamp(((this.engagement + this.comprehension) * 0.5 - 55) / 35, 0.15, 1) : 0;
      for (let i = 0; i < TOTAL_SEATS; i++) {
        const r = this.seatSeeds[i];
        if (r < sleepyRatio) {
          this.seatMoods[i] = "sleepy";
        } else if (r < sleepyRatio + confusedRatio) {
          this.seatMoods[i] = "confused";
        } else if (r < engagedRatio) {
          this.seatMoods[i] = "engaged";
        } else {
          this.seatMoods[i] = "neutral";
        }
      }
    }
    countSleepySeats() {
      let count = 0;
      for (let i = 0; i < this.seatMoods.length; i++) {
        if (this.seatMoods[i] === "sleepy") count++;
      }
      return count;
    }
    finishCurrentRoom() {
      const room = this.currentRoom;
      const greenRatio = clamp(this.greenTimeAccum / room.durationSec, 0, 1);
      const sleepyPenalty = Math.round(this.sleepySecondsAccum * 42);
      const netRoomScore = Math.max(100, Math.round(this.roomScore) - sleepyPenalty);
      const scoreDiff = netRoomScore - Math.round(this.roomScore);
      this.score = Math.max(0, Math.round(this.score) + scoreDiff);
      let grade = "C";
      if (greenRatio >= 0.72 && sleepyPenalty < 80) grade = "S";
      else if (greenRatio >= 0.55 && sleepyPenalty < 180) grade = "A";
      else if (greenRatio >= 0.36) grade = "B";
      else if (greenRatio < 0.18 && sleepyPenalty > 240) grade = "D";
      const ppEarned = Math.max(55, Math.round(80 + greenRatio * 95 + this.hecklersWonThisRoom * 20));
      this.presentationPoints += ppEarned;
      const result = {
        roomId: room.id,
        roomName: room.name,
        score: netRoomScore,
        grade,
        greenRatio,
        sleepyPenalty,
        peakStreak: this.peakStreak,
        hecklersWon: this.hecklersWonThisRoom,
        ppEarned
      };
      this.roomResults.push(result);
      this.activeHeckler = null;
      if (this.roomIndex + 1 < ROOMS.length) {
        this.screen = "upgrade";
        this.emit("roundComplete", result);
      } else {
        this.screen = "gameover";
        if (this.score > this.highScore) {
          this.highScore = Math.round(this.score);
        }
        this.emit("roundComplete", result);
        this.emit("tourComplete", this.roomResults, Math.round(this.score));
      }
      this.emit("snapshot", this.getSnapshot());
    }
    getSnapshot() {
      const room = this.currentRoom;
      const seg = room.segments[this.segmentIndex] || room.segments[0];
      return {
        screen: this.screen,
        roomIndex: this.roomIndex,
        roomName: room.name,
        segmentIndex: this.segmentIndex,
        segmentName: seg.name,
        timeRemaining: this.timeRemaining,
        engagement: this.engagement,
        comprehension: this.comprehension,
        engDelta: this.engDelta,
        compDelta: this.compDelta,
        inGreenZone: this.inGreenZone,
        isDrowsy: this.isDrowsy,
        sleepySeats: this.countSleepySeats(),
        totalSeats: TOTAL_SEATS,
        score: Math.round(this.score),
        roomScore: Math.round(this.roomScore),
        presentationPoints: Math.round(this.presentationPoints),
        streakMultiplier: this.streakMultiplier,
        greenStreakSec: this.greenStreakSec,
        dials: { ...this.dials },
        dialFeedback: this.evaluateDialFeedback(),
        activeHeckler: this.activeHeckler ? { ...this.activeHeckler } : null,
        upgrades: { ...this.upgrades },
        roomResults: [...this.roomResults],
        highScore: this.highScore,
        bannerText: this.bannerText,
        bannerTimer: this.bannerTimer
      };
    }
  };
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  // src/ui/consoleUI.ts
  var ConsoleUI = class {
    sim;
    audio;
    // Containers
    hudTop = document.getElementById("hud-top");
    consoleDeck = document.getElementById("console-deck");
    titleModal = document.getElementById("title-modal");
    upgradeModal = document.getElementById("upgrade-modal");
    summaryModal = document.getElementById("summary-modal");
    hecklerModal = document.getElementById("heckler-modal");
    segmentBanner = document.getElementById("segment-banner");
    // HUD fields
    hudRoomPill = document.getElementById("hud-room-pill");
    hudRoomName = document.getElementById("hud-room-name");
    hudRoomSegment = document.getElementById("hud-room-segment");
    hudTimer = document.getElementById("hud-timer");
    hudStreak = document.getElementById("hud-streak");
    hudScore = document.getElementById("hud-score");
    hudPp = document.getElementById("hud-pp");
    btnMute = document.getElementById("btn-mute");
    // Gauges
    cardEng = document.getElementById("card-engagement");
    cardComp = document.getElementById("card-comprehension");
    valEng = document.getElementById("val-engagement");
    valComp = document.getElementById("val-comprehension");
    deltaEng = document.getElementById("delta-engagement");
    deltaComp = document.getElementById("delta-comprehension");
    fillEng = document.getElementById("fill-engagement");
    fillComp = document.getElementById("fill-comprehension");
    statusPill = document.getElementById("card-status-pill");
    statusBadge = document.getElementById("status-badge");
    statusSub = document.getElementById("status-sub");
    // Heckler elements
    hecklerTimerText = document.getElementById("heckler-timer-text");
    hecklerTimerFill = document.getElementById("heckler-timer-fill");
    hecklerQuestion = document.getElementById("heckler-question");
    hecklerChoices = document.getElementById("heckler-choices");
    renderedHecklerId = null;
    // Modals
    titleHighscore = document.getElementById("title-highscore");
    btnStart = document.getElementById("btn-start-keynote");
    btnNextRoom = document.getElementById("btn-next-room");
    btnPlayAgain = document.getElementById("btn-play-again");
    dialButtons = /* @__PURE__ */ new Map();
    dialSignals = /* @__PURE__ */ new Map();
    lastScreen = "";
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.buildConsoleDeck();
      this.bindEvents();
      this.updateMuteButton();
      this.render(this.sim.getSnapshot());
    }
    buildConsoleDeck() {
      this.consoleDeck.innerHTML = "";
      for (const cat of DIAL_CATEGORIES) {
        const mod = document.createElement("div");
        mod.className = "dial-module";
        const header = document.createElement("div");
        header.className = "dial-header";
        const title = document.createElement("span");
        title.className = "dial-title";
        title.textContent = cat.title;
        const sig = document.createElement("span");
        sig.className = "dial-signal";
        sig.textContent = "TUNING";
        this.dialSignals.set(cat.key, sig);
        header.append(title, sig);
        mod.appendChild(header);
        const opts = document.createElement("div");
        opts.className = "dial-options";
        for (const opt of cat.options) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "dial-btn";
          btn.dataset.dial = cat.key;
          btn.dataset.value = opt.id;
          btn.innerHTML = `<span>${opt.label}</span><span class="dial-led"></span>`;
          btn.addEventListener("click", () => {
            this.audio.unlockAndStartBgm();
            this.sim.setDial(cat.key, opt.id);
          });
          this.dialButtons.set(`${cat.key}:${opt.id}`, btn);
          opts.appendChild(btn);
        }
        mod.appendChild(opts);
        this.consoleDeck.appendChild(mod);
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playDialClick();
        this.sim.startTour();
      });
      this.btnNextRoom.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playDialClick();
        this.sim.advanceFromUpgrade();
      });
      this.btnPlayAgain.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playDialClick();
        this.sim.startTour();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      window.addEventListener("keydown", (ev) => {
        if (ev.repeat) return;
        const key = ev.key.toLowerCase();
        if (key === "m") {
          this.audio.toggleMute();
          this.updateMuteButton();
          return;
        }
        if (this.sim.screen === "title" && (key === "enter" || key === " ")) {
          ev.preventDefault();
          this.audio.unlockAndStartBgm();
          this.sim.startTour();
          return;
        }
        if (this.sim.screen === "playing" && this.sim.activeHeckler) {
          if (key === "1" || key === "2" || key === "3") {
            this.sim.resolveHeckler(Number(key) - 1);
          }
        }
      });
      this.sim.on("snapshot", (snap) => this.render(snap));
      this.sim.on("dialChanged", () => this.audio.playDialClick());
      this.sim.on("greenZoneEntered", () => this.audio.playGreenLock());
      this.sim.on("drowsyAlert", () => this.audio.playDrowsyWarning());
      this.sim.on("hecklerTriggered", () => this.audio.playHecklerAlert());
      this.sim.on("hecklerResolved", (quality) => {
        if (quality === "best") this.audio.playApplause();
        else if (quality === "ok") this.audio.playDialClick();
        else this.audio.playMiss();
      });
      this.sim.on("upgradePurchased", () => this.audio.playUpgradeBuy());
      this.sim.on("roundComplete", () => this.audio.playApplause());
    }
    updateMuteButton() {
      const muted = this.audio.isMuted();
      this.btnMute.innerHTML = muted ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>' : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
      this.btnMute.title = muted ? "Unmute Audio (M)" : "Mute Audio (M)";
    }
    render(snap) {
      const isTitle = snap.screen === "title";
      const isPlaying = snap.screen === "playing";
      const isUpgrade = snap.screen === "upgrade";
      const isGameOver = snap.screen === "gameover";
      this.titleModal.classList.toggle("hidden", !isTitle);
      this.hudTop.classList.toggle("hidden", !isPlaying);
      this.consoleDeck.classList.toggle("hidden", !isPlaying);
      this.upgradeModal.classList.toggle("hidden", !isUpgrade);
      this.summaryModal.classList.toggle("hidden", !isGameOver);
      if (isTitle) {
        this.titleHighscore.textContent = snap.highScore > 0 ? `BEST TOUR SCORE: ${snap.highScore.toLocaleString()}` : "";
      }
      if (isUpgrade && this.lastScreen !== "upgrade") {
        this.renderUpgradeScreen(snap);
      } else if (isUpgrade) {
        this.refreshUpgradeButtons(snap);
      }
      if (isGameOver && this.lastScreen !== "gameover") {
        this.renderSummaryScreen(snap);
      }
      this.lastScreen = snap.screen;
      if (!isPlaying) {
        this.hecklerModal.classList.add("hidden");
        this.segmentBanner.classList.add("hidden");
        this.renderedHecklerId = null;
        return;
      }
      this.hudRoomPill.textContent = `ROOM ${snap.roomIndex + 1}/${ROOMS.length}`;
      this.hudRoomName.textContent = snap.roomName;
      this.hudRoomSegment.textContent = `Segment ${snap.segmentIndex + 1}/4 \xB7 ${snap.segmentName}`;
      const secs = Math.ceil(snap.timeRemaining);
      const mm = String(Math.floor(secs / 60)).padStart(2, "0");
      const ss = String(secs % 60).padStart(2, "0");
      this.hudTimer.textContent = `${mm}:${ss}`;
      this.hudTimer.className = `metric-val ${secs <= 8 ? "rose" : "cyan"}`;
      this.hudStreak.textContent = `${snap.streakMultiplier.toFixed(1)}\xD7`;
      this.hudStreak.className = `metric-val ${snap.inGreenZone ? "green" : ""}`;
      this.hudScore.textContent = snap.score.toLocaleString();
      this.hudPp.textContent = `${snap.presentationPoints} PP`;
      this.updateGauge(
        snap.engagement,
        snap.engDelta,
        this.cardEng,
        this.valEng,
        this.deltaEng,
        this.fillEng,
        false
      );
      this.updateGauge(
        snap.comprehension,
        snap.compDelta,
        this.cardComp,
        this.valComp,
        this.deltaComp,
        this.fillComp,
        snap.isDrowsy
      );
      this.statusPill.classList.remove("green-lock", "drowsy-alert");
      if (snap.inGreenZone) {
        this.statusPill.classList.add("green-lock");
        this.statusBadge.textContent = "GREEN LOCK";
        this.statusSub.textContent = `Streak ${snap.streakMultiplier.toFixed(1)}\xD7 active`;
      } else if (snap.isDrowsy) {
        this.statusPill.classList.add("drowsy-alert");
        this.statusBadge.textContent = `${snap.sleepySeats} SLEEPING`;
        this.statusSub.textContent = "Raise Comprehension!";
      } else {
        this.statusBadge.textContent = "CALIBRATING";
        this.statusSub.textContent = `Target both \u2265 ${GREEN_ZONE_MIN}%`;
      }
      if (snap.bannerText && !snap.activeHeckler) {
        this.segmentBanner.textContent = snap.bannerText;
        this.segmentBanner.classList.remove("hidden");
      } else {
        this.segmentBanner.classList.add("hidden");
      }
      if (snap.activeHeckler) {
        this.hecklerModal.classList.remove("hidden");
        this.hecklerTimerText.textContent = `${snap.activeHeckler.timeRemaining.toFixed(1)}s`;
        const pct = Math.max(0, snap.activeHeckler.timeRemaining / snap.activeHeckler.maxTime * 100);
        this.hecklerTimerFill.style.width = `${pct}%`;
        if (this.renderedHecklerId !== snap.activeHeckler.def.id) {
          this.renderedHecklerId = snap.activeHeckler.def.id;
          this.hecklerQuestion.textContent = `${snap.activeHeckler.def.speaker}: ${snap.activeHeckler.def.question}`;
          this.hecklerChoices.innerHTML = "";
          snap.activeHeckler.def.choices.forEach((choice, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "heckler-choice-btn";
            btn.innerHTML = `<span class="choice-key">${idx + 1}</span><span>${choice.text}</span>`;
            btn.addEventListener("click", () => {
              this.audio.unlockAndStartBgm();
              this.sim.resolveHeckler(idx);
            });
            this.hecklerChoices.appendChild(btn);
          });
        }
      } else {
        this.hecklerModal.classList.add("hidden");
        this.renderedHecklerId = null;
      }
      for (const cat of DIAL_CATEGORIES) {
        const currentVal = snap.dials[cat.key];
        const fb = snap.dialFeedback[cat.key];
        const sigEl = this.dialSignals.get(cat.key);
        if (sigEl) {
          sigEl.className = `dial-signal ${fb}`;
          sigEl.textContent = fb === "good" ? "MATCH" : fb === "warn" ? "OK" : "CLASH";
        }
        for (const opt of cat.options) {
          const btn = this.dialButtons.get(`${cat.key}:${opt.id}`);
          if (btn) {
            btn.classList.toggle("active", currentVal === opt.id);
          }
        }
      }
    }
    updateGauge(val, delta, card, valEl, deltaEl, fillEl, isDanger) {
      const rounded = Math.round(val);
      valEl.textContent = `${rounded}%`;
      fillEl.style.width = `${rounded}%`;
      const inGreen = val >= GREEN_ZONE_MIN;
      card.classList.toggle("in-green", inGreen);
      card.classList.toggle("in-danger", isDanger);
      fillEl.className = "gauge-fill";
      if (inGreen) fillEl.classList.add("green");
      else if (isDanger || val < 40) fillEl.classList.add("rose");
      else if (val < 55) fillEl.classList.add("amber");
      if (delta > 1.2) {
        deltaEl.textContent = "\u25B2";
        deltaEl.style.color = "#34d399";
      } else if (delta < -1.2) {
        deltaEl.textContent = "\u25BC";
        deltaEl.style.color = "#fb7185";
      } else {
        deltaEl.textContent = "\u2022";
        deltaEl.style.color = "#94a3b8";
      }
    }
    renderUpgradeScreen(snap) {
      const lastRes = snap.roomResults[snap.roomResults.length - 1];
      const nextRoom = ROOMS[snap.roomIndex + 1];
      document.getElementById("upgrade-eyebrow").textContent = `ROOM ${snap.roomIndex + 1}/3 COMPLETE \xB7 GREENROOM PREP`;
      document.getElementById("upgrade-heading").textContent = lastRes ? `${lastRes.roomName.toUpperCase()} \u2014 GRADE ${lastRes.grade}` : "ROOM COMPLETE";
      const statsBar = document.getElementById("upgrade-stats-bar");
      statsBar.innerHTML = lastRes ? `
        <div class="stat-tile"><div class="stat-tile-label">Room Score</div><div class="stat-tile-val" style="color:#38bdf8">${lastRes.score.toLocaleString()}</div></div>
        <div class="stat-tile"><div class="stat-tile-label">Green Zone</div><div class="stat-tile-val" style="color:#34d399">${Math.round(lastRes.greenRatio * 100)}%</div></div>
        <div class="stat-tile"><div class="stat-tile-label">Sleepy Penalty</div><div class="stat-tile-val" style="color:#fb7185">-${lastRes.sleepyPenalty}</div></div>
        <div class="stat-tile"><div class="stat-tile-label">Earned</div><div class="stat-tile-val" style="color:#fbbf24">+${lastRes.ppEarned} PP</div></div>
      ` : "";
      const grid = document.getElementById("upgrade-grid");
      grid.innerHTML = "";
      for (const upg of UPGRADES) {
        const card = document.createElement("div");
        card.className = "upgrade-card";
        card.dataset.upgradeId = upg.id;
        card.innerHTML = `
        <div>
          <div class="upgrade-name">${upg.name}</div>
          <div class="upgrade-desc">${upg.description}</div>
        </div>
        <button class="upgrade-buy-btn" type="button" data-buy="${upg.id}">${upg.cost} PP</button>
      `;
        const buyBtn = card.querySelector("button");
        buyBtn.addEventListener("click", () => {
          this.sim.buyUpgrade(upg.id);
        });
        grid.appendChild(card);
      }
      this.refreshUpgradeButtons(snap);
      const brief = document.getElementById("next-room-brief");
      if (nextRoom) {
        brief.innerHTML = `<strong>NEXT UP \u2014 ${nextRoom.name}:</strong> ${nextRoom.briefing}`;
        this.btnNextRoom.textContent = `Take Stage: ${nextRoom.shortName} \u2192`;
      }
    }
    refreshUpgradeButtons(snap) {
      document.getElementById("upgrade-pp-balance").textContent = `${snap.presentationPoints} PP Available`;
      for (const upg of UPGRADES) {
        const card = document.querySelector(`.upgrade-card[data-upgrade-id="${upg.id}"]`);
        const btn = document.querySelector(`button[data-buy="${upg.id}"]`);
        if (!card || !btn) continue;
        const owned = snap.upgrades[upg.id];
        card.classList.toggle("owned", owned);
        if (owned) {
          btn.textContent = "INSTALLED \u2713";
          btn.disabled = true;
        } else {
          btn.textContent = `UNLOCK \xB7 ${upg.cost} PP`;
          btn.disabled = snap.presentationPoints < upg.cost;
        }
      }
    }
    renderSummaryScreen(snap) {
      const totalGreen = snap.roomResults.reduce((acc, r) => acc + r.greenRatio, 0) / Math.max(1, snap.roomResults.length);
      const totalHecklers = snap.roomResults.reduce((acc, r) => acc + r.hecklersWon, 0);
      const totalSleepy = snap.roomResults.reduce((acc, r) => acc + r.sleepyPenalty, 0);
      let tourRank = "B";
      if (totalGreen >= 0.7 && totalSleepy < 150) tourRank = "S";
      else if (totalGreen >= 0.55) tourRank = "A";
      else if (totalGreen < 0.32) tourRank = "C";
      document.getElementById("summary-heading").textContent = `TOUR RANK: ${tourRank}`;
      document.getElementById("summary-stats-bar").innerHTML = `
      <div class="stat-tile"><div class="stat-tile-label">Total Score</div><div class="stat-tile-val" style="color:#38bdf8">${snap.score.toLocaleString()}</div></div>
      <div class="stat-tile"><div class="stat-tile-label">Avg Green</div><div class="stat-tile-val" style="color:#34d399">${Math.round(totalGreen * 100)}%</div></div>
      <div class="stat-tile"><div class="stat-tile-label">Pivots Won</div><div class="stat-tile-val" style="color:#fbbf24">${totalHecklers}</div></div>
      <div class="stat-tile"><div class="stat-tile-label">Sleepy Loss</div><div class="stat-tile-val" style="color:#fb7185">-${totalSleepy}</div></div>
    `;
      const list = document.getElementById("summary-rooms-list");
      list.innerHTML = snap.roomResults.map(
        (r) => `
      <div class="summary-room-row">
        <div>
          <strong style="font-size:15px;color:#f8fafc;">${r.roomName}</strong>
          <div style="font-size:12px;color:#94a3b8;">Green Zone: ${Math.round(r.greenRatio * 100)}% \xB7 Peak Streak: ${r.peakStreak.toFixed(1)}\xD7 \xB7 Sleepy Penalty: -${r.sleepyPenalty}</div>
        </div>
        <div style="display:flex;align-items:center;gap:14px;">
          <span style="font-family:var(--font-mono);font-size:16px;color:#38bdf8;font-weight:700;">${r.score.toLocaleString()}</span>
          <span class="summary-grade">${r.grade}</span>
        </div>
      </div>`
      ).join("");
      document.getElementById("summary-highscore-note").textContent = `PERSONAL BEST: ${snap.highScore.toLocaleString()} PTS`;
    }
  };

  // src/main.ts
  var SAVE_KEY = "tailor_the_talk_save_v1";
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = new StudioAudio();
    const sim = new GameSim();
    const saved = await loadState(SAVE_KEY, { highScore: 0 });
    if (saved && typeof saved.highScore === "number") {
      sim.setHighScore(saved.highScore);
    }
    sim.on("tourComplete", (_results, totalScore) => {
      if (totalScore >= sim.highScore) {
        void saveState(SAVE_KEY, { highScore: sim.highScore });
      }
    });
    const ui = new ConsoleUI(sim, audio);
    const container = document.getElementById("game-container");
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#090e1a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [AuditoriumScene]
    });
    phaserGame.scene.start("AuditoriumScene", { sim });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const handle = {
      get state() {
        const snap = sim.getSnapshot();
        return {
          screen: snap.screen,
          score: snap.score,
          lives: Math.max(0, snap.totalSeats - snap.sleepySeats),
          roomIndex: snap.roomIndex,
          engagement: Math.round(snap.engagement),
          comprehension: Math.round(snap.comprehension),
          inGreenZone: snap.inGreenZone,
          sleepySeats: snap.sleepySeats,
          player: { x: 0, y: 0 }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        ui.render(sim.getSnapshot());
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startTour() {
        sim.startTour();
      },
      setDial(key, value) {
        sim.setDial(key, value);
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU1sT0ZTZS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL3NmeC50cyIsICIuLi9zcmMvc2NlbmVzL0F1ZGl0b3JpdW1TY2VuZS50cyIsICIuLi9zcmMvZGF0YS9nYW1lRGF0YS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zaW0vZ2FtZVNpbS50cyIsICIuLi9zcmMvdWkvY29uc29sZVVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU3R1ZGlvQXVkaW8gfSBmcm9tICcuL2F1ZGlvL3NmeCc7XG5pbXBvcnQgeyBBdWRpdG9yaXVtU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9BdWRpdG9yaXVtU2NlbmUnO1xuaW1wb3J0IHsgR2FtZVNpbSB9IGZyb20gJy4vc2ltL2dhbWVTaW0nO1xuaW1wb3J0IHR5cGUgeyBEaWFsS2V5LCBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBDb25zb2xlVUkgfSBmcm9tICcuL3VpL2NvbnNvbGVVSSc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3RhaWxvcl90aGVfdGFsa19zYXZlX3YxJztcblxuaW50ZXJmYWNlIFNhdmVEYXRhIHtcbiAgaGlnaFNjb3JlOiBudW1iZXI7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBmb250IHJlYWRpbmVzcyBlcnJvcnMgaW4gcmVzdHJpY3RlZCBlbnZpcm9ubWVudHNcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IFN0dWRpb0F1ZGlvKCk7XG4gIGNvbnN0IHNpbSA9IG5ldyBHYW1lU2ltKCk7XG5cbiAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZURhdGE+KFNBVkVfS0VZLCB7IGhpZ2hTY29yZTogMCB9KTtcbiAgaWYgKHNhdmVkICYmIHR5cGVvZiBzYXZlZC5oaWdoU2NvcmUgPT09ICdudW1iZXInKSB7XG4gICAgc2ltLnNldEhpZ2hTY29yZShzYXZlZC5oaWdoU2NvcmUpO1xuICB9XG5cbiAgc2ltLm9uKCd0b3VyQ29tcGxldGUnLCAoX3Jlc3VsdHMsIHRvdGFsU2NvcmUpID0+IHtcbiAgICBpZiAodG90YWxTY29yZSA+PSBzaW0uaGlnaFNjb3JlKSB7XG4gICAgICB2b2lkIHNhdmVTdGF0ZTxTYXZlRGF0YT4oU0FWRV9LRVksIHsgaGlnaFNjb3JlOiBzaW0uaGlnaFNjb3JlIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgdWkgPSBuZXcgQ29uc29sZVVJKHNpbSwgYXVkaW8pO1xuXG4gIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNvbnRhaW5lcicpITtcbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiBjb250YWluZXIsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwOTBlMWEnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtBdWRpdG9yaXVtU2NlbmVdLFxuICB9KTtcblxuICBwaGFzZXJHYW1lLnNjZW5lLnN0YXJ0KCdBdWRpdG9yaXVtU2NlbmUnLCB7IHNpbSB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogc25hcC5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzbmFwLnNjb3JlLFxuICAgICAgICBsaXZlczogTWF0aC5tYXgoMCwgc25hcC50b3RhbFNlYXRzIC0gc25hcC5zbGVlcHlTZWF0cyksXG4gICAgICAgIHJvb21JbmRleDogc25hcC5yb29tSW5kZXgsXG4gICAgICAgIGVuZ2FnZW1lbnQ6IE1hdGgucm91bmQoc25hcC5lbmdhZ2VtZW50KSxcbiAgICAgICAgY29tcHJlaGVuc2lvbjogTWF0aC5yb3VuZChzbmFwLmNvbXByZWhlbnNpb24pLFxuICAgICAgICBpbkdyZWVuWm9uZTogc25hcC5pbkdyZWVuWm9uZSxcbiAgICAgICAgc2xlZXB5U2VhdHM6IHNuYXAuc2xlZXB5U2VhdHMsXG4gICAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgdWkucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBzdGFydFRvdXIoKSB7XG4gICAgICBzaW0uc3RhcnRUb3VyKCk7XG4gICAgfSxcbiAgICBzZXREaWFsKGtleTogRGlhbEtleSwgdmFsdWU6IHN0cmluZykge1xuICAgICAgc2ltLnNldERpYWwoa2V5LCB2YWx1ZSk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU3R1ZGlvQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3RhaWxvcl90aGVfdGFsa19tdXRlJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9rZXlub3RlLm1wMycsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdm9pZCB0aGlzLnByZWxvYWQoKS50aGVuKCgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogNjAwIH0pO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwcml2YXRlIHdpdGhTZnhDb250ZXh0KGZuOiAoY3R4OiBBdWRpb0NvbnRleHQsIGRlc3Q6IEF1ZGlvTm9kZSwgbm93OiBudW1iZXIpID0+IHZvaWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuO1xuICAgIGZuKGN0eCwgZGVzdCwgY3R4LmN1cnJlbnRUaW1lKTtcbiAgfVxuXG4gIHBsYXlEaWFsQ2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy53aXRoU2Z4Q29udGV4dCgoY3R4LCBkZXN0LCBub3cpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNTIwLCBub3cpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDIyMCwgbm93ICsgMC4wNDUpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjQsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4wNTUpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheUdyZWVuTG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhTZnhDb250ZXh0KChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OV07XG4gICAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA1NTtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTYsIHQgKyAwLjAxOCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4yNCk7XG4gICAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgICAgb3NjLnN0b3AodCArIDAuMjYpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5SGVja2xlckFsZXJ0KCk6IHZvaWQge1xuICAgIHRoaXMud2l0aFNmeENvbnRleHQoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBjb25zdCBmcmVxcyA9IFs0NDAsIDU4Ny4zM107XG4gICAgICBmcmVxcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTQwMCwgbm93KTtcbiAgICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjExO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4xNCk7XG4gICAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgICAgb3NjLnN0b3AodCArIDAuMTYpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5QXBwbGF1c2UoKTogdm9pZCB7XG4gICAgdGhpcy53aXRoU2Z4Q29udGV4dCgoY3R4LCBkZXN0LCBub3cpID0+IHtcbiAgICAgIC8vIEZpbHRlcmVkIG5vaXNlIGJ1cnN0IHNpbXVsYXRpbmcgd2FybSBzdHVkaW8gYXBwbGF1c2UgKyB1cGxpZnRpbmcgdHJpYWRcbiAgICAgIGNvbnN0IGR1ciA9IDAuNzU7XG4gICAgICBjb25zdCBzYW1wbGVDb3VudCA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiBkdXIpO1xuICAgICAgY29uc3QgYnVmID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBzYW1wbGVDb3VudCwgY3R4LnNhbXBsZVJhdGUpO1xuICAgICAgY29uc3QgZGF0YSA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2FtcGxlQ291bnQ7IGkrKykge1xuICAgICAgICAvLyBTdWJ0bGUgcmh5dGhtaWMgY2xhcCBlbnZlbG9wZSBtb2R1bGF0aW9uXG4gICAgICAgIGNvbnN0IGVudiA9IE1hdGguc2luKChpIC8gc2FtcGxlQ291bnQpICogTWF0aC5QSSk7XG4gICAgICAgIGNvbnN0IGNsYXBNb2QgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKGkgKiAwLjAxNSk7XG4gICAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGVudiAqIGNsYXBNb2QgKiAwLjQ1O1xuICAgICAgfVxuICAgICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBub2lzZS5idWZmZXIgPSBidWY7XG4gICAgICBjb25zdCBicCA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGJwLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgICAgYnAuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDEyNTAsIG5vdyk7XG4gICAgICBicC5RLnNldFZhbHVlQXRUaW1lKDAuOSwgbm93KTtcbiAgICAgIGNvbnN0IG5nID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG5nLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNiwgbm93KTtcbiAgICAgIG5nLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgZHVyKTtcbiAgICAgIG5vaXNlLmNvbm5lY3QoYnApO1xuICAgICAgYnAuY29ubmVjdChuZyk7XG4gICAgICBuZy5jb25uZWN0KGRlc3QpO1xuICAgICAgbm9pc2Uuc3RhcnQobm93KTtcblxuICAgICAgY29uc3QgY2hvcmQgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICAgIGNob3JkLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNDtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcbiAgICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTEsIHQpO1xuICAgICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuNDUpO1xuICAgICAgICBvc2MuY29ubmVjdChnKTtcbiAgICAgICAgZy5jb25uZWN0KGRlc3QpO1xuICAgICAgICBvc2Muc3RhcnQodCk7XG4gICAgICAgIG9zYy5zdG9wKHQgKyAwLjQ4KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheU1pc3MoKTogdm9pZCB7XG4gICAgdGhpcy53aXRoU2Z4Q29udGV4dCgoY3R4LCBkZXN0LCBub3cpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTk1LCBub3cpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDExNSwgbm93ICsgMC4yNCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xOCwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjI2KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyAwLjI4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlEcm93c3lXYXJuaW5nKCk6IHZvaWQge1xuICAgIHRoaXMud2l0aFNmeENvbnRleHQoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjQwLCBub3cpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgxNzUsIG5vdyArIDAuMzUpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTMsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4zOCk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC40KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlVcGdyYWRlQnV5KCk6IHZvaWQge1xuICAgIHRoaXMud2l0aFNmeENvbnRleHQoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBjb25zdCBub3RlcyA9IFs0NDAsIDU1NC4zNywgNjU5LjI1LCA4ODBdO1xuICAgICAgbm90ZXMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA1O1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4yMik7XG4gICAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgICAgb3NjLnN0b3AodCArIDAuMjUpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgVE9UQUxfU0VBVFMgfSBmcm9tICcuLi9kYXRhL2dhbWVEYXRhJztcbmltcG9ydCB0eXBlIHsgR2FtZVNpbSB9IGZyb20gJy4uL3NpbS9nYW1lU2ltJztcbmltcG9ydCB0eXBlIHsgU2VhdE1vb2QgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBGbG9hdGluZ1oge1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdnk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGJhc2VYOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTZWF0VmlzdWFsIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBub3JtWDogbnVtYmVyO1xuICBub3JtWTogbnVtYmVyO1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgdmFyaWFudDogJ2EnIHwgJ2InO1xuICB6Q29vbGRvd246IG51bWJlcjtcbn1cblxuY29uc3QgTU9PRF9GUkFNRTogUmVjb3JkPFNlYXRNb29kLCBudW1iZXI+ID0ge1xuICBlbmdhZ2VkOiAwLFxuICBuZXV0cmFsOiAxLFxuICBjb25mdXNlZDogMixcbiAgc2xlZXB5OiAzLFxufTtcblxuZXhwb3J0IGNsYXNzIEF1ZGl0b3JpdW1TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogR2FtZVNpbTtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwb2RpdW0hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3BvdGxpZ2h0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdhdmVmb3JtR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdhdmVmb3JtTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzZWF0czogU2VhdFZpc3VhbFtdID0gW107XG4gIHByaXZhdGUgZmxvYXRpbmdaczogRmxvYXRpbmdaW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya2xlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNwYXJrbGVzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB2eTogbnVtYmVyOyBhbHBoYTogbnVtYmVyOyBjb2xvcjogbnVtYmVyOyBzaXplOiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQXVkaXRvcml1bVNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoZGF0YTogeyBzaW0/OiBHYW1lU2ltIH0pOiB2b2lkIHtcbiAgICBpZiAoZGF0YT8uc2ltKSB7XG4gICAgICB0aGlzLnNpbSA9IGRhdGEuc2ltO1xuICAgIH1cbiAgICB0aGlzLnNlYXRzID0gW107XG4gICAgdGhpcy5mbG9hdGluZ1pzID0gW107XG4gICAgdGhpcy5zcGFya2xlcyA9IFtdO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXVkaXRvcml1bV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvYXVkaXRvcml1bV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ByZXNlbnRlcl9wb2RpdW0nLCAnYXNzZXRzL3Nwcml0ZXMvcHJlc2VudGVyX3BvZGl1bS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2F1ZGllbmNlX2EnLCAnYXNzZXRzL3Nwcml0ZXMvYXVkaWVuY2Vfc3RhdGVzXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYXVkaWVuY2VfYicsICdhc3NldHMvc3ByaXRlcy9hdWRpZW5jZV9zdGF0ZXNfYl80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UodyAvIDIsIGggLyAyLCAnYXVkaXRvcml1bV9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBTb2Z0IG1vb2QtcmVhY3RpdmUgc3BvdGxpZ2h0IG92ZXJsYXkgb24gdGhlIHN0YWdlXG4gICAgdGhpcy5zcG90bGlnaHRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gUHJlc2VudGVyIHBvZGl1bSBvbiB0aGUgdXBwZXItbGVmdCBpbGx1bWluYXRlZCBzdGFnZVxuICAgIHRoaXMucG9kaXVtID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh3ICogMC4zMSwgaCAqIDAuMzQsICdwcmVzZW50ZXJfcG9kaXVtJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjc1KVxuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgLy8gQnVpbGQgMjQgYXVkaWVuY2Ugc2VhdHMgYWxpZ25lZCBuYXR1cmFsbHkgYWxvbmcgdGhlIGN1cnZlZCBhdWRpdG9yaXVtIHJvd3NcbiAgICB0aGlzLmJ1aWxkQXVkaWVuY2VTZWF0cygpO1xuXG4gICAgLy8gTGl2ZSBjb21wcmVoZW5zaW9uICYgZW5nYWdlbWVudCBkdWFsLXRyYWNlIHdhdmVmb3JtIG9uIHN0YWdlIGVkZ2VcbiAgICB0aGlzLndhdmVmb3JtR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNSk7XG4gICAgdGhpcy53YXZlZm9ybUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdMSVZFIEFVRElFTkNFIFdBVkVGT1JNUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMjYpO1xuICAgIHRoaXMuc3BhcmtsZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjQpO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh3LCBoKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQXVkaWVuY2VTZWF0cygpOiB2b2lkIHtcbiAgICAvLyAzIGN1cnZlZCBzZWF0aW5nIHRpZXJzICg4IHNlYXRzIHBlciB0aWVyID0gMjQgc2VhdHMpIG1hcHBlZCBpbiBub3JtYWxpemVkIGJhY2tncm91bmQgY29vcmRpbmF0ZXNcbiAgICBjb25zdCByb3dzID0gW1xuICAgICAgeyB5U3RhcnQ6IDAuNDgsIHlFbmQ6IDAuMzgsIHhTdGFydDogMC4xNCwgeEVuZDogMC43NCwgc2NhbGU6IDAuMTksIGRlcHRoOiA4IH0sXG4gICAgICB7IHlTdGFydDogMC41OCwgeUVuZDogMC40NSwgeFN0YXJ0OiAwLjE5LCB4RW5kOiAwLjgyLCBzY2FsZTogMC4yMTUsIGRlcHRoOiAxMSB9LFxuICAgICAgeyB5U3RhcnQ6IDAuNjksIHlFbmQ6IDAuNTQsIHhTdGFydDogMC4yNSwgeEVuZDogMC44OSwgc2NhbGU6IDAuMjQsIGRlcHRoOiAxNCB9LFxuICAgIF07XG5cbiAgICBsZXQgaWR4ID0gMDtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IHJvd3MubGVuZ3RoOyByKyspIHtcbiAgICAgIGNvbnN0IHJvdyA9IHJvd3Nbcl07XG4gICAgICBjb25zdCBjb3VudCA9IDg7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IGNvdW50ICYmIGlkeCA8IFRPVEFMX1NFQVRTOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IGMgLyAoY291bnQgLSAxKTtcbiAgICAgICAgLy8gR2VudGxlIGN1cnZlIGZvbGxvd2luZyB0aGUgYXVkaXRvcml1bSBzZWF0aW5nIGFyY1xuICAgICAgICBjb25zdCBhcmNZID0gTWF0aC5zaW4odCAqIE1hdGguUEkpICogMC4wNDU7XG4gICAgICAgIGNvbnN0IG5vcm1YID0gUGhhc2VyLk1hdGguTGluZWFyKHJvdy54U3RhcnQsIHJvdy54RW5kLCB0KTtcbiAgICAgICAgY29uc3Qgbm9ybVkgPSBQaGFzZXIuTWF0aC5MaW5lYXIocm93LnlTdGFydCwgcm93LnlFbmQsIHQpICsgYXJjWTtcbiAgICAgICAgY29uc3QgdmFyaWFudDogJ2EnIHwgJ2InID0gKGlkeCArIHIpICUgMiA9PT0gMCA/ICdhJyA6ICdiJztcbiAgICAgICAgY29uc3Qga2V5ID0gdmFyaWFudCA9PT0gJ2EnID8gJ2F1ZGllbmNlX2EnIDogJ2F1ZGllbmNlX2InO1xuXG4gICAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLnNwcml0ZSgwLCAwLCBrZXksIDEpXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNzgpXG4gICAgICAgICAgLnNldEZsaXBYKHRydWUpIC8vIEZhY2UgdXAtbGVmdCB0b3dhcmQgdGhlIGlsbHVtaW5hdGVkIHN0YWdlXG4gICAgICAgICAgLnNldERlcHRoKHJvdy5kZXB0aCArIChjICUgMikgKiAwLjEpO1xuXG4gICAgICAgIHRoaXMuc2VhdHMucHVzaCh7XG4gICAgICAgICAgc3ByaXRlLFxuICAgICAgICAgIG5vcm1YLFxuICAgICAgICAgIG5vcm1ZLFxuICAgICAgICAgIGJhc2VTY2FsZTogcm93LnNjYWxlLFxuICAgICAgICAgIHZhcmlhbnQsXG4gICAgICAgICAgekNvb2xkb3duOiAwLjQgKyAoaWR4ICUgNSkgKiAwLjM1LFxuICAgICAgICB9KTtcbiAgICAgICAgaWR4Kys7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZykgcmV0dXJuO1xuXG4gICAgLy8gQ292ZXIgdmlld3BvcnQgY2xlYW5seSB3aGlsZSBwcmVzZXJ2aW5nIGFzcGVjdCByYXRpb1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gdGhpcy5iZy53aWR0aCwgaCAvIHRoaXMuYmcuaGVpZ2h0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgY29uc3QgZHJhd1cgPSB0aGlzLmJnLndpZHRoICogYmdTY2FsZTtcbiAgICBjb25zdCBkcmF3SCA9IHRoaXMuYmcuaGVpZ2h0ICogYmdTY2FsZTtcbiAgICBjb25zdCBsZWZ0ID0gdyAqIDAuNSAtIGRyYXdXICogMC41O1xuICAgIGNvbnN0IHRvcCA9IGggKiAwLjUgLSBkcmF3SCAqIDAuNTtcblxuICAgIC8vIFBvc2l0aW9uIHBvZGl1bSBvbiB0aGUgY3VydmVkIHN0YWdlIGFwcm9uXG4gICAgY29uc3QgcG9kaXVtU2NhbGUgPSBNYXRoLm1heCgwLjI4LCBNYXRoLm1pbigwLjUyLCAoTWF0aC5taW4odywgaCkgLyA3MjApICogMC40MikpO1xuICAgIHRoaXMucG9kaXVtLnNldFBvc2l0aW9uKGxlZnQgKyBkcmF3VyAqIDAuMjksIHRvcCArIGRyYXdIICogMC4zMSkuc2V0U2NhbGUocG9kaXVtU2NhbGUpO1xuXG4gICAgLy8gUG9zaXRpb24gYWxsIDI0IGF1ZGllbmNlIHNlYXRzIGluIHRoZSBhdWRpdG9yaXVtIGJvd2xcbiAgICBjb25zdCBzZWF0U2NhbGVGYWN0b3IgPSBNYXRoLm1heCgwLjY1LCBNYXRoLm1pbigxLjI1LCBNYXRoLm1pbih3IC8gMTI4MCwgaCAvIDcyMCkpKTtcbiAgICBmb3IgKGNvbnN0IHNlYXQgb2YgdGhpcy5zZWF0cykge1xuICAgICAgY29uc3Qgc3ggPSBsZWZ0ICsgZHJhd1cgKiBzZWF0Lm5vcm1YO1xuICAgICAgY29uc3Qgc3kgPSB0b3AgKyBkcmF3SCAqIHNlYXQubm9ybVk7XG4gICAgICBzZWF0LnNwcml0ZS5zZXRQb3NpdGlvbihzeCwgc3kpO1xuICAgICAgc2VhdC5zcHJpdGUuc2V0U2NhbGUoc2VhdC5iYXNlU2NhbGUgKiBzZWF0U2NhbGVGYWN0b3IpO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIGlmICh0aGlzLnNpbSkge1xuICAgICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgICB0aGlzLnN5bmNBdWRpZW5jZShkdCk7XG4gICAgICB0aGlzLmRyYXdTcG90bGlnaHRzKCk7XG4gICAgICB0aGlzLmRyYXdMaXZlV2F2ZWZvcm1zKCk7XG4gICAgICB0aGlzLnVwZGF0ZUZsb2F0aW5nWnMoZHQpO1xuICAgICAgdGhpcy51cGRhdGVTcGFya2xlcyhkdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQXVkaWVuY2UoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zZWF0cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc2VhdCA9IHRoaXMuc2VhdHNbaV07XG4gICAgICBjb25zdCBtb29kOiBTZWF0TW9vZCA9IHRoaXMuc2ltLnNlYXRNb29kc1tpXSA/PyAnbmV1dHJhbCc7XG4gICAgICBjb25zdCB0YXJnZXRGcmFtZSA9IE1PT0RfRlJBTUVbbW9vZF07XG4gICAgICBpZiAoc2VhdC5zcHJpdGUuZnJhbWUubmFtZSAhPT0gU3RyaW5nKHRhcmdldEZyYW1lKSkge1xuICAgICAgICBzZWF0LnNwcml0ZS5zZXRGcmFtZSh0YXJnZXRGcmFtZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFN1YnRsZSBhbGl2ZSBwb3N0dXJlIGJvYmJpbmcgd2hlbiBlbmdhZ2VkIG9yIHJlc3RsZXNzXG4gICAgICBjb25zdCBib2JTcGVlZCA9IG1vb2QgPT09ICdlbmdhZ2VkJyA/IDQuMiA6IG1vb2QgPT09ICdjb25mdXNlZCcgPyAyLjggOiAxLjE7XG4gICAgICBjb25zdCBib2JBbXAgPSBtb29kID09PSAnZW5nYWdlZCcgPyAyLjIgOiBtb29kID09PSAnc2xlZXB5JyA/IDAuNSA6IDEuMDtcbiAgICAgIHNlYXQuc3ByaXRlLnkgKz0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogYm9iU3BlZWQgKyBpICogMC43KSAqIGJvYkFtcCAqIGR0ICogMi40O1xuXG4gICAgICAvLyBTcGF3biBkcmlmdGluZyBcIlpcIiBzeW1ib2xzIGFib3ZlIHNsZWVweSBzZWF0c1xuICAgICAgaWYgKG1vb2QgPT09ICdzbGVlcHknICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHNlYXQuekNvb2xkb3duIC09IGR0O1xuICAgICAgICBpZiAoc2VhdC56Q29vbGRvd24gPD0gMCkge1xuICAgICAgICAgIHNlYXQuekNvb2xkb3duID0gMS4xNSArIE1hdGgucmFuZG9tKCkgKiAwLjk7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nWihzZWF0LnNwcml0ZS54LCBzZWF0LnNwcml0ZS55IC0gc2VhdC5zcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuNTUpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFNwYXduIHN1YnRsZSBncmVlbi16b25lIHNwYXJrbGVzXG4gICAgICBpZiAobW9vZCA9PT0gJ2VuZ2FnZWQnICYmIHRoaXMuc2ltLmluR3JlZW5ab25lICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgZHQgKiAwLjcgJiYgdGhpcy5zcGFya2xlcy5sZW5ndGggPCAyOCkge1xuICAgICAgICAgIHRoaXMuc3BhcmtsZXMucHVzaCh7XG4gICAgICAgICAgICB4OiBzZWF0LnNwcml0ZS54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQsXG4gICAgICAgICAgICB5OiBzZWF0LnNwcml0ZS55IC0gc2VhdC5zcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuNDUsXG4gICAgICAgICAgICB2eTogLTI2IC0gTWF0aC5yYW5kb20oKSAqIDI0LFxuICAgICAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpID4gMC40ID8gMHgzNGQzOTkgOiAweDM4YmRmOCxcbiAgICAgICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdaKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmxvYXRpbmdacy5sZW5ndGggPj0gMjYpIHJldHVybjtcbiAgICBjb25zdCBsYWJlbCA9IE1hdGgucmFuZG9tKCkgPiAwLjQ1ID8gJ1onIDogJ3onO1xuICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogbGFiZWwgPT09ICdaJyA/ICcxOHB4JyA6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2E1YjRmYycsXG4gICAgICAgIHN0cm9rZTogJyMwZjE3MmEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5mbG9hdGluZ1pzLnB1c2goe1xuICAgICAgdGV4dCxcbiAgICAgIHZ5OiAtMjggLSBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOCxcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlOiAxLjg1LFxuICAgICAgYmFzZVg6IHgsXG4gICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVGbG9hdGluZ1pzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdGluZ1pzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCB6ID0gdGhpcy5mbG9hdGluZ1pzW2ldO1xuICAgICAgei5saWZlICs9IGR0O1xuICAgICAgY29uc3QgdCA9IHoubGlmZSAvIHoubWF4TGlmZTtcbiAgICAgIHoudGV4dC55ICs9IHoudnkgKiBkdDtcbiAgICAgIHoudGV4dC54ID0gei5iYXNlWCArIE1hdGguc2luKHoubGlmZSAqIDMuNCArIHoucGhhc2UpICogOSArIHoudnggKiB6LmxpZmU7XG4gICAgICB6LnRleHQuc2V0QWxwaGEodCA8IDAuMiA/IHQgLyAwLjIgOiBNYXRoLm1heCgwLCAxIC0gKHQgLSAwLjIpIC8gMC44KSk7XG4gICAgICB6LnRleHQuc2V0U2NhbGUoMC44ICsgdCAqIDAuNDUpO1xuICAgICAgaWYgKHoubGlmZSA+PSB6Lm1heExpZmUpIHtcbiAgICAgICAgei50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbG9hdGluZ1pzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNwYXJrbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNwYXJrbGVHZnguY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLnNwYXJrbGVzW2ldO1xuICAgICAgc3AueSArPSBzcC52eSAqIGR0O1xuICAgICAgc3AuYWxwaGEgLT0gZHQgKiAwLjk7XG4gICAgICBpZiAoc3AuYWxwaGEgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXJrbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICB0aGlzLnNwYXJrbGVHZnguZmlsbFN0eWxlKHNwLmNvbG9yLCBzcC5hbHBoYSk7XG4gICAgICB0aGlzLnNwYXJrbGVHZnguZmlsbENpcmNsZShzcC54LCBzcC55LCBzcC5zaXplKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTcG90bGlnaHRzKCk6IHZvaWQge1xuICAgIHRoaXMuc3BvdGxpZ2h0R2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgbGV0IHRpbnQgPSAweDM4YmRmODtcbiAgICBsZXQgYWxwaGEgPSAwLjA4O1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKHRoaXMuc2ltLmluR3JlZW5ab25lKSB7XG4gICAgICAgIHRpbnQgPSAweDM0ZDM5OTtcbiAgICAgICAgYWxwaGEgPSAwLjE0ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy41KSAqIDAuMDM7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2ltLmlzRHJvd3N5KSB7XG4gICAgICAgIHRpbnQgPSAweGZiNzE4NTtcbiAgICAgICAgYWxwaGEgPSAwLjEyICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNS4wKSAqIDAuMDQ7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aW50ID0gdGhpcy5zaW0uY3VycmVudFJvb20uYWNjZW50Q29sb3I7XG4gICAgICAgIGFscGhhID0gMC4wOTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTb2Z0IHN3ZWVwaW5nIHN0YWdlIGdsb3cgY29uZVxuICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjkpICogdyAqIDAuMDI1O1xuICAgIHRoaXMuc3BvdGxpZ2h0R2Z4LmZpbGxTdHlsZSh0aW50LCBhbHBoYSk7XG4gICAgdGhpcy5zcG90bGlnaHRHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5zcG90bGlnaHRHZngubW92ZVRvKHcgKiAwLjI0LCAwKTtcbiAgICB0aGlzLnNwb3RsaWdodEdmeC5saW5lVG8odyAqIDAuMzYsIDApO1xuICAgIHRoaXMuc3BvdGxpZ2h0R2Z4LmxpbmVUbyh3ICogMC40NiArIHN3YXksIGggKiAwLjQyKTtcbiAgICB0aGlzLnNwb3RsaWdodEdmeC5saW5lVG8odyAqIDAuMTQgKyBzd2F5LCBoICogMC40Mik7XG4gICAgdGhpcy5zcG90bGlnaHRHZnguY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5zcG90bGlnaHRHZnguZmlsbFBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xpdmVXYXZlZm9ybXMoKTogdm9pZCB7XG4gICAgdGhpcy53YXZlZm9ybUdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIFBvc2l0aW9uIHNsZWVrIGxpdmUgd2F2ZWZvcm0gdGVsZW1ldHJ5IHN0cmlwIGluIHVwcGVyLXJpZ2h0IGNsZWFyIHpvbmUgYWJvdmUgc2VhdHNcbiAgICBjb25zdCBpc0NvbXBhY3QgPSBoIDwgNDgwO1xuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKDM0MCwgTWF0aC5tYXgoMTkwLCB3ICogMC4yOCkpO1xuICAgIGNvbnN0IHBhbmVsSCA9IGlzQ29tcGFjdCA/IDQ4IDogTWF0aC5taW4oODYsIE1hdGgubWF4KDU4LCBoICogMC4xMikpO1xuICAgIGNvbnN0IHgwID0gdyAtIHBhbmVsVyAtIDE4O1xuICAgIGNvbnN0IHkwID0gaXNDb21wYWN0ID8gMTA4IDogMTM4O1xuXG4gICAgdGhpcy53YXZlZm9ybUxhYmVsLnNldFBvc2l0aW9uKHgwICsgMTAsIHkwICsgNSk7XG4gICAgdGhpcy53YXZlZm9ybUxhYmVsLnNldFZpc2libGUodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpO1xuXG4gICAgLy8gVHJhbnNsdWNlbnQgZGFyayBvc2NpbGxvc2NvcGUgcGxhdGVcbiAgICB0aGlzLndhdmVmb3JtR2Z4LmZpbGxTdHlsZSgweDA5MGUxYSwgMC43NCk7XG4gICAgdGhpcy53YXZlZm9ybUdmeC5maWxsUm91bmRlZFJlY3QoeDAsIHkwLCBwYW5lbFcsIHBhbmVsSCwgMTApO1xuICAgIHRoaXMud2F2ZWZvcm1HZngubGluZVN0eWxlKDEsIHRoaXMuc2ltLmluR3JlZW5ab25lID8gMHgzNGQzOTkgOiAweDM4YmRmOCwgMC40OCk7XG4gICAgdGhpcy53YXZlZm9ybUdmeC5zdHJva2VSb3VuZGVkUmVjdCh4MCwgeTAsIHBhbmVsVywgcGFuZWxILCAxMCk7XG5cbiAgICAvLyBHcmVlbiB0YXJnZXQgYmFuZCAoNjUlIHRvIDEwMCUpIGluc2lkZSB3YXZlZm9ybSBtb25pdG9yXG4gICAgY29uc3QgcGFkWCA9IDEwO1xuICAgIGNvbnN0IHBhZFRvcCA9IDIwO1xuICAgIGNvbnN0IHBhZEJvdHRvbSA9IDg7XG4gICAgY29uc3QgaW5uZXJXID0gcGFuZWxXIC0gcGFkWCAqIDI7XG4gICAgY29uc3QgaW5uZXJIID0gcGFuZWxIIC0gcGFkVG9wIC0gcGFkQm90dG9tO1xuICAgIGNvbnN0IGdyZWVuVG9wWSA9IHkwICsgcGFkVG9wO1xuICAgIGNvbnN0IGdyZWVuSCA9IGlubmVySCAqIDAuMzU7IC8vIHRvcCAzNSUgY29ycmVzcG9uZHMgdG8gNjUuLjEwMFxuICAgIHRoaXMud2F2ZWZvcm1HZnguZmlsbFN0eWxlKDB4MTBiOTgxLCAwLjE1KTtcbiAgICB0aGlzLndhdmVmb3JtR2Z4LmZpbGxSZWN0KHgwICsgcGFkWCwgZ3JlZW5Ub3BZLCBpbm5lclcsIGdyZWVuSCk7XG4gICAgdGhpcy53YXZlZm9ybUdmeC5saW5lU3R5bGUoMSwgMHgzNGQzOTksIDAuNTUpO1xuICAgIHRoaXMud2F2ZWZvcm1HZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy53YXZlZm9ybUdmeC5tb3ZlVG8oeDAgKyBwYWRYLCBncmVlblRvcFkgKyBncmVlbkgpO1xuICAgIHRoaXMud2F2ZWZvcm1HZngubGluZVRvKHgwICsgcGFkWCArIGlubmVyVywgZ3JlZW5Ub3BZICsgZ3JlZW5IKTtcbiAgICB0aGlzLndhdmVmb3JtR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIERyYXcgRW5nYWdlbWVudCB3YXZlZm9ybSAoQ3lhbiAvIEVtZXJhbGQpXG4gICAgdGhpcy5kcmF3V2F2ZVRyYWNlKFxuICAgICAgdGhpcy5zaW0uZW5nV2F2ZSxcbiAgICAgIHgwICsgcGFkWCxcbiAgICAgIHkwICsgcGFkVG9wLFxuICAgICAgaW5uZXJXLFxuICAgICAgaW5uZXJILFxuICAgICAgdGhpcy5zaW0uaW5HcmVlblpvbmUgPyAweDM0ZDM5OSA6IDB4MzhiZGY4LFxuICAgICAgMFxuICAgICk7XG5cbiAgICAvLyBEcmF3IENvbXByZWhlbnNpb24gd2F2ZWZvcm0gKEluZGlnbyAvIFJvc2Ugd2hlbiBkcm93c3kpXG4gICAgdGhpcy5kcmF3V2F2ZVRyYWNlKFxuICAgICAgdGhpcy5zaW0uY29tcFdhdmUsXG4gICAgICB4MCArIHBhZFgsXG4gICAgICB5MCArIHBhZFRvcCxcbiAgICAgIGlubmVyVyxcbiAgICAgIGlubmVySCxcbiAgICAgIHRoaXMuc2ltLmlzRHJvd3N5ID8gMHhmYjcxODUgOiAweDgxOGNmOCxcbiAgICAgIDEuOVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdXYXZlVHJhY2UoXG4gICAgc2FtcGxlczogbnVtYmVyW10sXG4gICAgeDA6IG51bWJlcixcbiAgICB5MDogbnVtYmVyLFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgaGVpZ2h0OiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBwaGFzZU9mZnNldDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmIChzYW1wbGVzLmxlbmd0aCA8IDIpIHJldHVybjtcbiAgICB0aGlzLndhdmVmb3JtR2Z4LmxpbmVTdHlsZSgyLjIsIGNvbG9yLCAwLjk1KTtcbiAgICB0aGlzLndhdmVmb3JtR2Z4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2FtcGxlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcHggPSB4MCArIChpIC8gKHNhbXBsZXMubGVuZ3RoIC0gMSkpICogd2lkdGg7XG4gICAgICBjb25zdCByaXBwbGUgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA1LjIgKyBpICogMC4zNSArIHBoYXNlT2Zmc2V0KSAqIDIuNDtcbiAgICAgIGNvbnN0IG5vcm0gPSBQaGFzZXIuTWF0aC5DbGFtcCgoc2FtcGxlc1tpXSArIHJpcHBsZSkgLyAxMDAsIDAuMDQsIDAuOTYpO1xuICAgICAgY29uc3QgcHkgPSB5MCArIGhlaWdodCAtIG5vcm0gKiBoZWlnaHQ7XG4gICAgICBpZiAoaSA9PT0gMCkgdGhpcy53YXZlZm9ybUdmeC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGVsc2UgdGhpcy53YXZlZm9ybUdmeC5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gICAgdGhpcy53YXZlZm9ybUdmeC5zdHJva2VQYXRoKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IERpYWxDYXRlZ29yeURlZiwgUm9vbURlZiwgVXBncmFkZURlZiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdSRUVOX1pPTkVfTUlOID0gNjU7XG5leHBvcnQgY29uc3QgRFJPV1NZX0NPTVBfVEhSRVNIT0xEID0gNDQ7XG5leHBvcnQgY29uc3QgVE9UQUxfU0VBVFMgPSAyNDtcblxuZXhwb3J0IGNvbnN0IERJQUxfQ0FURUdPUklFUzogRGlhbENhdGVnb3J5RGVmW10gPSBbXG4gIHtcbiAgICBrZXk6ICdqYXJnb24nLFxuICAgIHRpdGxlOiAnSmFyZ29uIERlbnNpdHknLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHsgaWQ6ICdsb3cnLCBsYWJlbDogJ0xvdyAoRXZlcnlkYXkpJywgc2hvcnRMYWJlbDogJ0xvdycgfSxcbiAgICAgIHsgaWQ6ICdiYWxhbmNlZCcsIGxhYmVsOiAnQmFsYW5jZWQgKEV4ZWN1dGl2ZSknLCBzaG9ydExhYmVsOiAnQmFsYW5jZWQnIH0sXG4gICAgICB7IGlkOiAnaGlnaCcsIGxhYmVsOiAnSGlnaCAoVGVjaG5pY2FsKScsIHNob3J0TGFiZWw6ICdIaWdoJyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdzaWducG9zdHMnLFxuICAgIHRpdGxlOiAnVmlzdWFsIFNpZ25wb3N0cycsXG4gICAgb3B0aW9uczogW1xuICAgICAgeyBpZDogJ21pbmltYWwnLCBsYWJlbDogJ01pbmltYWwgU2xpZGVzJywgc2hvcnRMYWJlbDogJ01pbmltYWwnIH0sXG4gICAgICB7IGlkOiAncm9hZG1hcCcsIGxhYmVsOiAnQ2xlYXIgUm9hZG1hcCcsIHNob3J0TGFiZWw6ICdSb2FkbWFwJyB9LFxuICAgICAgeyBpZDogJ2ludGVyYWN0aXZlJywgbGFiZWw6ICdJbnRlcmFjdGl2ZSBDYWxsb3V0cycsIHNob3J0TGFiZWw6ICdJbnRlcmFjdGl2ZScgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAga2V5OiAnaG9vaycsXG4gICAgdGl0bGU6ICdPcGVuaW5nIEhvb2snLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHsgaWQ6ICdkYXRhX3Nob2NrJywgbGFiZWw6ICdEYXRhIFNob2NrJywgc2hvcnRMYWJlbDogJ0RhdGEgU2hvY2snIH0sXG4gICAgICB7IGlkOiAnc3RvcnlfYW5hbG9neScsIGxhYmVsOiAnU3RvcnkgQW5hbG9neScsIHNob3J0TGFiZWw6ICdBbmFsb2d5JyB9LFxuICAgICAgeyBpZDogJ2xpdmVfZGVtbycsIGxhYmVsOiAnTGl2ZSBEZW1vJywgc2hvcnRMYWJlbDogJ0xpdmUgRGVtbycgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAga2V5OiAnZXZpZGVuY2UnLFxuICAgIHRpdGxlOiAnRXZpZGVuY2UgVHlwZScsXG4gICAgb3B0aW9uczogW1xuICAgICAgeyBpZDogJ2JlbmNobWFya3MnLCBsYWJlbDogJ0JlbmNobWFya3MgJiBTcGVjcycsIHNob3J0TGFiZWw6ICdCZW5jaG1hcmtzJyB9LFxuICAgICAgeyBpZDogJ2J1ZGdldF9yb2knLCBsYWJlbDogJ0J1ZGdldCAmIFJPSScsIHNob3J0TGFiZWw6ICdCdWRnZXQvUk9JJyB9LFxuICAgICAgeyBpZDogJ3JlYWxfd29ybGQnLCBsYWJlbDogJ1JlYWwtV29ybGQgSW1wYWN0Jywgc2hvcnRMYWJlbDogJ0ltcGFjdCcgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFVQR1JBREVTOiBVcGdyYWRlRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ3N0YWdlX2NoYXJpc21hJyxcbiAgICBuYW1lOiAnU3RhZ2UgQ2hhcmlzbWEnLFxuICAgIGRlc2NyaXB0aW9uOiAnKzI1JSBPcGVuaW5nIEhvb2sgYm9vc3QgJiBzdGFydCBldmVyeSByb29tIHdpdGggKzggRW5nYWdlbWVudC4nLFxuICAgIGNvc3Q6IDEwMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnbGFzZXJfcG9pbnRlcicsXG4gICAgbmFtZTogJ0xhc2VyIFBvaW50ZXInLFxuICAgIGRlc2NyaXB0aW9uOiAnKzMwJSBWaXN1YWwgU2lnbnBvc3QgY2xhcml0eSAmIDI1JSBzbG93ZXIgQ29tcHJlaGVuc2lvbiBkZWNheS4nLFxuICAgIGNvc3Q6IDEyMCxcbiAgfSxcbiAge1xuICAgIGlkOiAncXVpY2tfd2l0JyxcbiAgICBuYW1lOiAnUXVpY2sgV2l0JyxcbiAgICBkZXNjcmlwdGlvbjogJyszLjVzIEhlY2tsZXIgdGltZXIgJiArNTAlIG1ldGVyIGFuZCBwb2ludCBib251cyBvbiB3aXR0eSBwaXZvdHMuJyxcbiAgICBjb3N0OiAxMTAsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUk9PTVM6IFJvb21EZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnZW5naW5lZXJpbmdfcGFuZWwnLFxuICAgIGluZGV4OiAwLFxuICAgIG5hbWU6ICdUZWNobmljYWwgRW5naW5lZXJpbmcgUGFuZWwnLFxuICAgIHNob3J0TmFtZTogJ0VuZ2luZWVyaW5nIFBhbmVsJyxcbiAgICBicmllZmluZzpcbiAgICAgICdJRUVFLWxldmVsIGdyaWQgZW5naW5lZXJzLiBUaGV5IGV4cGVjdCBIaWdoIEphcmdvbiwgcmlnb3JvdXMgQmVuY2htYXJrcyAmIFNwZWNzLCBhIHNoYXJwIERhdGEgU2hvY2sgaG9vaywgYW5kIHN0cnVjdHVyZWQgU2lnbnBvc3RzLiBPdmVyc2ltcGxpZmllZCBhbmFsb2dpZXMgYm9yZSB0aGVtLicsXG4gICAgZHVyYXRpb25TZWM6IDM4LFxuICAgIGFjY2VudENvbG9yOiAweDM4YmRmOCxcbiAgICBtYXRyaXg6IHtcbiAgICAgIGphcmdvbjoge1xuICAgICAgICBsb3c6IHsgZW5nOiAtMC43NSwgY29tcDogMC4zNSB9LFxuICAgICAgICBiYWxhbmNlZDogeyBlbmc6IDAuMTUsIGNvbXA6IDAuNDUgfSxcbiAgICAgICAgaGlnaDogeyBlbmc6IDAuOTUsIGNvbXA6IDAuODUgfSxcbiAgICAgIH0sXG4gICAgICBzaWducG9zdHM6IHtcbiAgICAgICAgbWluaW1hbDogeyBlbmc6IC0wLjM1LCBjb21wOiAtMC42NSB9LFxuICAgICAgICByb2FkbWFwOiB7IGVuZzogMC42NSwgY29tcDogMC45IH0sXG4gICAgICAgIGludGVyYWN0aXZlOiB7IGVuZzogMC41NSwgY29tcDogMC42IH0sXG4gICAgICB9LFxuICAgICAgaG9vazoge1xuICAgICAgICBkYXRhX3Nob2NrOiB7IGVuZzogMC45NSwgY29tcDogMC43IH0sXG4gICAgICAgIHN0b3J5X2FuYWxvZ3k6IHsgZW5nOiAtMC42NSwgY29tcDogMC4xIH0sXG4gICAgICAgIGxpdmVfZGVtbzogeyBlbmc6IDAuNTUsIGNvbXA6IDAuNSB9LFxuICAgICAgfSxcbiAgICAgIGV2aWRlbmNlOiB7XG4gICAgICAgIGJlbmNobWFya3M6IHsgZW5nOiAxLjAsIGNvbXA6IDAuOTUgfSxcbiAgICAgICAgYnVkZ2V0X3JvaTogeyBlbmc6IC0wLjE1LCBjb21wOiAwLjIgfSxcbiAgICAgICAgcmVhbF93b3JsZDogeyBlbmc6IC0wLjQ1LCBjb21wOiAwLjE1IH0sXG4gICAgICB9LFxuICAgIH0sXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ09wZW5pbmcgSG9vaycsXG4gICAgICAgIGNhbGxvdXQ6ICdPUEVOSU5HOiBIb29rIHRoZSBlbmdpbmVlcnMgd2l0aCBoYXJkIHBlcmZvcm1hbmNlIG51bWJlcnMhJyxcbiAgICAgICAgZHVyYXRpb25SYXRpbzogMC4yNSxcbiAgICAgICAgZGlhbFdlaWdodHM6IHsgamFyZ29uOiAwLjgsIHNpZ25wb3N0czogMC43LCBob29rOiAxLjYsIGV2aWRlbmNlOiAwLjkgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIG5hbWU6ICdTeXN0ZW0gQXJjaGl0ZWN0dXJlJyxcbiAgICAgICAgY2FsbG91dDogJ0FSQ0hJVEVDVFVSRTogUmFtcCB0ZWNobmljYWwgcHJlY2lzaW9uICYgY2xlYXIgcm9hZG1hcCBzaWducG9zdHMuJyxcbiAgICAgICAgZHVyYXRpb25SYXRpbzogMC4yOCxcbiAgICAgICAgZGlhbFdlaWdodHM6IHsgamFyZ29uOiAxLjQsIHNpZ25wb3N0czogMS4zLCBob29rOiAwLjYsIGV2aWRlbmNlOiAxLjAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIG5hbWU6ICdCZW5jaG1hcmsgRGVlcC1EaXZlJyxcbiAgICAgICAgY2FsbG91dDogJ0JFTkNITUFSS1M6IFByb3ZlIHRoZXJtYWwgZWZmaWNpZW5jeSB3aXRoIHJpZ29yb3VzIHNwZWNzIScsXG4gICAgICAgIGR1cmF0aW9uUmF0aW86IDAuMjcsXG4gICAgICAgIGRpYWxXZWlnaHRzOiB7IGphcmdvbjogMS4yLCBzaWducG9zdHM6IDEuMCwgaG9vazogMC41LCBldmlkZW5jZTogMS42IH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBuYW1lOiAnQ2xvc2luZyBTeW50aGVzaXMnLFxuICAgICAgICBjYWxsb3V0OiAnQ0xPU0lORzogTG9jayBpbiBpbnRlcmFjdGl2ZSBjYWxsb3V0cyAmIGxpdmUgaGFyZHdhcmUgcHJvb2YhJyxcbiAgICAgICAgZHVyYXRpb25SYXRpbzogMC4yLFxuICAgICAgICBkaWFsV2VpZ2h0czogeyBqYXJnb246IDEuMCwgc2lnbnBvc3RzOiAxLjIsIGhvb2s6IDEuMCwgZXZpZGVuY2U6IDEuMSB9LFxuICAgICAgICBib251c1ByZWZlcmVuY2U6IHsgaG9vazogJ2xpdmVfZGVtbycsIHNpZ25wb3N0czogJ2ludGVyYWN0aXZlJyB9LFxuICAgICAgfSxcbiAgICBdLFxuICAgIGhlY2tsZXJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZW5nX2gxJyxcbiAgICAgICAgc3BlYWtlcjogJ0RyLiBQYXRlbCAoRnJvbnQgUm93KScsXG4gICAgICAgIHF1ZXN0aW9uOiAnXCJZb3VyIGN5Y2xlLWxpZmUgY3VydmUgaWdub3JlcyBpbnZlcnRlciBzd2l0Y2hpbmcgbG9zc2VzIGF0IHBlYWsgbG9hZCFcIicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB0ZXh0OiAnXCJHcmVhdCBjYXRjaFx1MjAxNFNsaWRlIDE0IGlzb2xhdGVzIDk4LjQlIFNpQyBpbnZlcnRlciBlZmZpY2llbmN5IHVuZGVyIDJDIHN1cmdlLlwiJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdiZXN0JyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnUGFuZWwgbm9kcyBhcHByb3ZpbmdseSEgUmlnb3IgcmVzcGVjdGVkLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB0ZXh0OiAnXCJUaGluayBvZiB0aGUgYmF0dGVyeSBsaWtlIGEgbWFyYXRob24gcnVubmVyIHBhY2luZyBpdHMgYnJlYXRoIVwiJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdtaXNzJyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnRW5naW5lZXJzIGdyb2FuIGF0IHRoZSB2YWd1ZSBtZXRhcGhvci4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgdGV4dDogJ1wiV2Ugd2lsbCBlbWFpbCB0aGUgZnVsbCBsb3NzIGFwcGVuZGl4IHJpZ2h0IGFmdGVyIHRoaXMgc2Vzc2lvbi5cIicsXG4gICAgICAgICAgICBxdWFsaXR5OiAnb2snLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdQb2xpdGUgZG9kZ2VcdTIwMTRrZWVwcyB0aGUgcm9vbSBzdGVhZHkuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlbmdfaDInLFxuICAgICAgICBzcGVha2VyOiAnTGVhZCBHcmlkIEFyY2hpdGVjdCcsXG4gICAgICAgIHF1ZXN0aW9uOiAnXCJIb3cgZG9lcyB5b3VyIHRoZXJtYWwgcnVuYXdheSBjb250YWlubWVudCBob2xkIHVwIGFnYWluc3QgVUwgOTU0MEE/XCInLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgdGV4dDogJ1wiWmVybyBjZWxsLXRvLWNlbGwgcHJvcGFnYXRpb24gYWNyb3NzIDEyIGJ1cm4gdGVzdHNcdTIwMTRtZXRyaWNzIGFyZSBvbiB0aGUgY2FsbG91dC5cIicsXG4gICAgICAgICAgICBxdWFsaXR5OiAnYmVzdCcsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0NyaXNwIGJlbmNobWFyayBkYXRhIHdpbnMgb3ZlciB0aGUgcm9vbSEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgdGV4dDogJ1wiT3VyIHNhZmV0eSB0ZWFtIGZlZWxzIHZlcnkgY29uZmlkZW50IGFib3V0IHRoZSBuZWlnaGJvcmhvb2Qgcm9sbG91dC5cIicsXG4gICAgICAgICAgICBxdWFsaXR5OiAnbWlzcycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1RvbyBoYW5kLXdhdnkgZm9yIGEgdGVjaG5pY2FsIHJldmlldyEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgdGV4dDogJ1wiSXQgbWVldHMgY3VycmVudCBtdW5pY2lwYWwgZmlyZSBjb2RlcyB3aXRoIHJvb20gdG8gc3BhcmUuXCInLFxuICAgICAgICAgICAgcXVhbGl0eTogJ29rJyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnQWNjZXB0YWJsZSwgdGhvdWdoIHRoZXkgd2FudGVkIHRlc3QgbnVtYmVycy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NpdHlfY291bmNpbCcsXG4gICAgaW5kZXg6IDEsXG4gICAgbmFtZTogJ0NpdHktQ291bmNpbCBCdWRnZXQgQ29tbWl0dGVlJyxcbiAgICBzaG9ydE5hbWU6ICdDaXR5IEJ1ZGdldCBDb3VuY2lsJyxcbiAgICBicmllZmluZzpcbiAgICAgICdNdW5pY2lwYWwgbGF3bWFrZXJzIGRlY2lkaW5nIHB1YmxpYyBmdW5kaW5nLiBVc2UgQmFsYW5jZWQgSmFyZ29uLCBhIENsZWFyIFJvYWRtYXAsIGFuZCBCdWRnZXQgJiBST0kgZXZpZGVuY2UuIERlZXAgdGVjaG5pY2FsIG1pbnV0aWFlIHdpbGwgY29uZnVzZSB0aGVtIGZhc3QhJyxcbiAgICBkdXJhdGlvblNlYzogNDAsXG4gICAgYWNjZW50Q29sb3I6IDB4ODE4Y2Y4LFxuICAgIG1hdHJpeDoge1xuICAgICAgamFyZ29uOiB7XG4gICAgICAgIGxvdzogeyBlbmc6IDAuMjUsIGNvbXA6IDAuNjUgfSxcbiAgICAgICAgYmFsYW5jZWQ6IHsgZW5nOiAwLjksIGNvbXA6IDAuOTUgfSxcbiAgICAgICAgaGlnaDogeyBlbmc6IC0wLjUsIGNvbXA6IC0wLjk1IH0sXG4gICAgICB9LFxuICAgICAgc2lnbnBvc3RzOiB7XG4gICAgICAgIG1pbmltYWw6IHsgZW5nOiAtMC40NSwgY29tcDogLTAuNyB9LFxuICAgICAgICByb2FkbWFwOiB7IGVuZzogMC45LCBjb21wOiAwLjk1IH0sXG4gICAgICAgIGludGVyYWN0aXZlOiB7IGVuZzogMC40NSwgY29tcDogMC41IH0sXG4gICAgICB9LFxuICAgICAgaG9vazoge1xuICAgICAgICBkYXRhX3Nob2NrOiB7IGVuZzogMC43LCBjb21wOiAwLjU1IH0sXG4gICAgICAgIHN0b3J5X2FuYWxvZ3k6IHsgZW5nOiAwLjg1LCBjb21wOiAwLjg1IH0sXG4gICAgICAgIGxpdmVfZGVtbzogeyBlbmc6IDAuMywgY29tcDogMC4yNSB9LFxuICAgICAgfSxcbiAgICAgIGV2aWRlbmNlOiB7XG4gICAgICAgIGJlbmNobWFya3M6IHsgZW5nOiAtMC40LCBjb21wOiAtMC43IH0sXG4gICAgICAgIGJ1ZGdldF9yb2k6IHsgZW5nOiAxLjAsIGNvbXA6IDAuOTUgfSxcbiAgICAgICAgcmVhbF93b3JsZDogeyBlbmc6IDAuNTUsIGNvbXA6IDAuNiB9LFxuICAgICAgfSxcbiAgICB9LFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7XG4gICAgICAgIG5hbWU6ICdFeGVjdXRpdmUgRnJhbWluZycsXG4gICAgICAgIGNhbGxvdXQ6ICdGUkFNSU5HOiBPcGVuIHdpdGggYSByZWxhdGFibGUgY2l2aWMgc3Rvcnkgb3Igb3V0YWdlIGNvc3Qgc2hvY2shJyxcbiAgICAgICAgZHVyYXRpb25SYXRpbzogMC4yNSxcbiAgICAgICAgZGlhbFdlaWdodHM6IHsgamFyZ29uOiAxLjAsIHNpZ25wb3N0czogMC45LCBob29rOiAxLjUsIGV2aWRlbmNlOiAwLjggfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIG5hbWU6ICdGaXNjYWwgQ29zdC1CZW5lZml0JyxcbiAgICAgICAgY2FsbG91dDogJ0JVREdFVCBSRVZJRVc6IEhpZ2hsaWdodCBCdWRnZXQgJiBST0kgd2l0aCBhIENsZWFyIFJvYWRtYXAuJyxcbiAgICAgICAgZHVyYXRpb25SYXRpbzogMC4zLFxuICAgICAgICBkaWFsV2VpZ2h0czogeyBqYXJnb246IDEuMSwgc2lnbnBvc3RzOiAxLjMsIGhvb2s6IDAuNiwgZXZpZGVuY2U6IDEuNyB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ0Rpc3RyaWN0IFJvbGxvdXQgUGxhbicsXG4gICAgICAgIGNhbGxvdXQ6ICdST0xMT1VUOiBLZWVwIGphcmdvbiBCYWxhbmNlZFx1MjAxNGF2b2lkIGRlbnNlIGVuZ2luZWVyaW5nIGFjcm9ueW1zIScsXG4gICAgICAgIGR1cmF0aW9uUmF0aW86IDAuMjUsXG4gICAgICAgIGRpYWxXZWlnaHRzOiB7IGphcmdvbjogMS41LCBzaWducG9zdHM6IDEuMiwgaG9vazogMC43LCBldmlkZW5jZTogMS4xIH0sXG4gICAgICAgIGJvbnVzUHJlZmVyZW5jZTogeyBldmlkZW5jZTogJ3JlYWxfd29ybGQnIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBuYW1lOiAnVm90ZSBSZWNvbW1lbmRhdGlvbicsXG4gICAgICAgIGNhbGxvdXQ6ICdGSU5BTCBQSVRDSDogVGllIFJPSSBiYWNrIHRvIGNsZWFyIHRheHBheWVyIG1pbGVzdG9uZXMhJyxcbiAgICAgICAgZHVyYXRpb25SYXRpbzogMC4yLFxuICAgICAgICBkaWFsV2VpZ2h0czogeyBqYXJnb246IDEuMCwgc2lnbnBvc3RzOiAxLjEsIGhvb2s6IDAuOSwgZXZpZGVuY2U6IDEuNCB9LFxuICAgICAgfSxcbiAgICBdLFxuICAgIGhlY2tsZXJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY291bmNpbF9oMScsXG4gICAgICAgIHNwZWFrZXI6ICdDb3VuY2lsbWVtYmVyIFJleWVzJyxcbiAgICAgICAgcXVlc3Rpb246ICdcIldoeSBzaG91bGQgdGF4cGF5ZXJzIGZ1bmQgYmF0dGVyeSBwYWNrcyB3aGVuIHBvdGhvbGVzIG5lZWQgcGF2aW5nIG5vdz9cIicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB0ZXh0OiAnXCJQZWFrLXNoYXZpbmcgc2F2ZXMgJDIuNE0veWVhciBpbiB1dGlsaXR5IGZlZXNcdTIwMTRlbm91Z2ggdG8gcGF2ZSAxOCBleHRyYSBtaWxlcy5cIicsXG4gICAgICAgICAgICBxdWFsaXR5OiAnYmVzdCcsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0JyaWxsaWFudCBST0kgcGl2b3QhIENvdW5jaWwgbm9kcyBhbG9uZy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgdGV4dDogJ1wiQmVjYXVzZSBsaXRoaXVtLWlyb24tcGhvc3BoYXRlIGNhdGhvZGUgc3RvaWNoaW9tZXRyeSBsb3dlcnMgaW1wZWRhbmNlIVwiJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdtaXNzJyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnRXllcyBnbGF6ZSBvdmVyXHUyMDE0d2F5IHRvbyBtdWNoIGphcmdvbiEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgdGV4dDogJ1wiVGhpcyBncmFudCBjb21lcyBmcm9tIGEgc2VwYXJhdGUgZmVkZXJhbCBjbGVhbi1lbmVyZ3kgbGluZSBpdGVtLlwiJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdvaycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1NvbGlkIGZpc2NhbCBjbGFyaWZpY2F0aW9uLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY291bmNpbF9oMicsXG4gICAgICAgIHNwZWFrZXI6ICdCdWRnZXQgQ2hhaXIgVmFuY2UnLFxuICAgICAgICBxdWVzdGlvbjogJ1wiV2hhdCBoYXBwZW5zIGlmIHRoZSB2ZW5kb3IgZm9sZHMgdGhyZWUgeWVhcnMgaW50byBhIHRlbi15ZWFyIGJvbmQ/XCInLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgdGV4dDogJ1wiT3VyIG1vZHVsYXIgb3Blbi1zdGFuZGFyZCBzcGVjIGxldHMgYW55IGNlcnRpZmllZCBjb250cmFjdG9yIHN3YXAgdW5pdHMgdW5kZXIgd2FycmFudHkuXCInLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2Jlc3QnLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdSaXNrIG5ldXRyYWxpemVkIHdpdGggcGxhaW4gZXhlY3V0aXZlIGNsYXJpdHkhJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHRleHQ6ICdcIkxldCBtZSBwdWxsIHVwIG91ciA0MC1wYWdlIHRoZXJtb2R5bmFtaWMgZmFpbHVyZSB0cmVlIVwiJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdtaXNzJyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnQ29tbWl0dGVlIGxvc2VzIHRoZSB0aHJlYWQgY29tcGxldGVseS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgdGV4dDogJ1wiV2UgaW5jbHVkZWQgYSAxNSUgY29udGluZ2VuY3kgcmVzZXJ2ZSBpbiBQaGFzZSAyLlwiJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdvaycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1BydWRlbnQsIGtlZXBzIHRoZSBjb21taXR0ZWUgY2FsbS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hpZ2hfc2Nob29sX2Fzc2VtYmx5JyxcbiAgICBpbmRleDogMixcbiAgICBuYW1lOiAnSGlnaC1TY2hvb2wgQXNzZW1ibHknLFxuICAgIHNob3J0TmFtZTogJ0hpZ2gtU2Nob29sIEFzc2VtYmx5JyxcbiAgICBicmllZmluZzpcbiAgICAgICc0MDAgZW5lcmdldGljIHN0dWRlbnRzISBUaGV5IHRocml2ZSBvbiBMb3cgSmFyZ29uLCBMaXZlIERlbW9zIG9yIFN0b3J5IEFuYWxvZ2llcywgSW50ZXJhY3RpdmUgQ2FsbG91dHMsIGFuZCBSZWFsLVdvcmxkIEltcGFjdC4gRHJ5IHNwcmVhZHNoZWV0cyBwdXQgdGhlbSByaWdodCB0byBzbGVlcCEnLFxuICAgIGR1cmF0aW9uU2VjOiA0MCxcbiAgICBhY2NlbnRDb2xvcjogMHgzNGQzOTksXG4gICAgbWF0cml4OiB7XG4gICAgICBqYXJnb246IHtcbiAgICAgICAgbG93OiB7IGVuZzogMC45NSwgY29tcDogMC45NSB9LFxuICAgICAgICBiYWxhbmNlZDogeyBlbmc6IDAuMTUsIGNvbXA6IDAuMzUgfSxcbiAgICAgICAgaGlnaDogeyBlbmc6IC0wLjg1LCBjb21wOiAtMS4wIH0sXG4gICAgICB9LFxuICAgICAgc2lnbnBvc3RzOiB7XG4gICAgICAgIG1pbmltYWw6IHsgZW5nOiAtMC42LCBjb21wOiAtMC42IH0sXG4gICAgICAgIHJvYWRtYXA6IHsgZW5nOiAwLjM1LCBjb21wOiAwLjU1IH0sXG4gICAgICAgIGludGVyYWN0aXZlOiB7IGVuZzogMS4wLCBjb21wOiAwLjk1IH0sXG4gICAgICB9LFxuICAgICAgaG9vazoge1xuICAgICAgICBkYXRhX3Nob2NrOiB7IGVuZzogLTAuMTUsIGNvbXA6IDAuMTUgfSxcbiAgICAgICAgc3RvcnlfYW5hbG9neTogeyBlbmc6IDAuOCwgY29tcDogMC45IH0sXG4gICAgICAgIGxpdmVfZGVtbzogeyBlbmc6IDEuMCwgY29tcDogMC44NSB9LFxuICAgICAgfSxcbiAgICAgIGV2aWRlbmNlOiB7XG4gICAgICAgIGJlbmNobWFya3M6IHsgZW5nOiAtMC43LCBjb21wOiAtMC44IH0sXG4gICAgICAgIGJ1ZGdldF9yb2k6IHsgZW5nOiAtMC44LCBjb21wOiAtMC41NSB9LFxuICAgICAgICByZWFsX3dvcmxkOiB7IGVuZzogMS4wLCBjb21wOiAwLjk1IH0sXG4gICAgICB9LFxuICAgIH0sXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ0F0dGVudGlvbiBHcmFiYmVyJyxcbiAgICAgICAgY2FsbG91dDogJ1NUQUdFIFNQQVJLOiBHcmFiIHRoZWlyIGF0dGVudGlvbiB3aXRoIGEgTGl2ZSBEZW1vICYgTG93IEphcmdvbiEnLFxuICAgICAgICBkdXJhdGlvblJhdGlvOiAwLjI1LFxuICAgICAgICBkaWFsV2VpZ2h0czogeyBqYXJnb246IDEuMSwgc2lnbnBvc3RzOiAwLjksIGhvb2s6IDEuNywgZXZpZGVuY2U6IDAuOCB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ0hvdyBJdCBXb3JrcycsXG4gICAgICAgIGNhbGxvdXQ6ICdTVE9SWSBUSU1FOiBVc2UgYSBTdG9yeSBBbmFsb2d5ICYgSW50ZXJhY3RpdmUgQ2FsbG91dHMhJyxcbiAgICAgICAgZHVyYXRpb25SYXRpbzogMC4yNSxcbiAgICAgICAgZGlhbFdlaWdodHM6IHsgamFyZ29uOiAxLjUsIHNpZ25wb3N0czogMS40LCBob29rOiAxLjEsIGV2aWRlbmNlOiAwLjkgfSxcbiAgICAgICAgYm9udXNQcmVmZXJlbmNlOiB7IGhvb2s6ICdzdG9yeV9hbmFsb2d5JyB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ0xpdmUgRGVtbyBNb21lbnQnLFxuICAgICAgICBjYWxsb3V0OiAnTElWRSBERU1POiBTaG93IFJlYWwtV29ybGQgSW1wYWN0XHUyMDE0a2VlcCB0aG9zZSBzcHJlYWRzaGVldHMgYXdheSEnLFxuICAgICAgICBkdXJhdGlvblJhdGlvOiAwLjMsXG4gICAgICAgIGRpYWxXZWlnaHRzOiB7IGphcmdvbjogMS4xLCBzaWducG9zdHM6IDEuMiwgaG9vazogMS4zLCBldmlkZW5jZTogMS41IH0sXG4gICAgICAgIGJvbnVzUHJlZmVyZW5jZTogeyBob29rOiAnbGl2ZV9kZW1vJyB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ0Z1dHVyZSBDYXJlZXJzJyxcbiAgICAgICAgY2FsbG91dDogJ0ZJTkFMRTogSW5zcGlyZSB0aGUgYmxlYWNoZXJzIHdpdGggUmVhbC1Xb3JsZCBJbXBhY3QhJyxcbiAgICAgICAgZHVyYXRpb25SYXRpbzogMC4yLFxuICAgICAgICBkaWFsV2VpZ2h0czogeyBqYXJnb246IDEuMCwgc2lnbnBvc3RzOiAxLjEsIGhvb2s6IDEuMCwgZXZpZGVuY2U6IDEuNSB9LFxuICAgICAgfSxcbiAgICBdLFxuICAgIGhlY2tsZXJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnaHNfaDEnLFxuICAgICAgICBzcGVha2VyOiAnQmxlYWNoZXIgSGVja2xlcicsXG4gICAgICAgIHF1ZXN0aW9uOiAnXCJXYWl0XHUyMDE0aXMgdGhpcyBnb25uYSBiZSBvbiB0aGUgQVAgUGh5c2ljcyB0ZXN0LCBvciBkbyB3ZSBhY3R1YWxseSBzZWUgc3BhcmtzP1wiJyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHRleHQ6ICdcIk5vIHF1aXpcdTIwMTR3YXRjaCB0aGlzIHBvY2tldCBtaWNyby1ncmlkIHBvd2VyIHRoZSBneW0gc291bmRib2FyZCByaWdodCBub3chXCInLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2Jlc3QnLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdUaGUgYmxlYWNoZXJzIGVydXB0IGluIGNoZWVycyEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgdGV4dDogJ1wiUGxlYXNlIHNpbGVuY2UgeW91ciBwaG9uZXMgYW5kIGNvcHkgdGhlIGtpbG93YXR0IGFtb3J0aXphdGlvbiB0YWJsZS5cIicsXG4gICAgICAgICAgICBxdWFsaXR5OiAnbWlzcycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0luc3RhbnQgeWF3bnMgcmlwcGxlIGFjcm9zcyB0aGUgZ3ltLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB0ZXh0OiAnXCJPbmx5IGlmIHlvdXIgdGVhY2hlciBvZmZlcnMgZXh0cmEgY3JlZGl0IGZvciBjbGVhbiBlbmVyZ3khXCInLFxuICAgICAgICAgICAgcXVhbGl0eTogJ29rJyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnR2V0cyBhIGZldyBsYXVnaHMgYW5kIGtlZXBzIHRoZW0gbGlzdGVuaW5nLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaHNfaDInLFxuICAgICAgICBzcGVha2VyOiAnUm9ib3RpY3MgQ2x1YiBDYXB0YWluJyxcbiAgICAgICAgcXVlc3Rpb246ICdcIkNhbiBhIG5laWdoYm9yaG9vZCBtaWNyby1ncmlkIGtlZXAgV2ktRmkgYW5kIGdhbWluZyBzZXJ2ZXJzIHVwIGR1cmluZyBhIHN0b3JtP1wiJyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHRleHQ6ICdcIlplcm8gbGFnXHUyMDE0aXQgc3dpdGNoZXMgaW4gNCBtaWxsaXNlY29uZHMsIGZhc3RlciB0aGFuIGEgc2luZ2xlIGdhbWUgZnJhbWUhXCInLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2Jlc3QnLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdDcm93ZCBsb3ZlcyB0aGUgZ2FtaW5nLWZyYW1lIGNvbXBhcmlzb24hJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHRleHQ6ICdcIkl0IHN0YWJpbGl6ZXMgNjBIeiByZWFjdGl2ZSBwb3dlciB2aWEgc3luY2hyb25vdXMgcGhhc2UtbG9ja2VkIGxvb3BzLlwiJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdtaXNzJyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnV2F5IHRvbyB0ZWNobmljYWxcdTIwMTRoYWxmIHRoZSByb3cgdHVuZXMgb3V0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB0ZXh0OiAnXCJZZXAsIHJvdXRlcnMgYW5kIGxpZ2h0cyBzdGF5IHJpZ2h0IG9uIGR1cmluZyBibGFja291dHMuXCInLFxuICAgICAgICAgICAgcXVhbGl0eTogJ29rJyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnQ2xlYXIgYW5kIHJlbGF0YWJsZSBhbnN3ZXIuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgRFJPV1NZX0NPTVBfVEhSRVNIT0xELFxuICBHUkVFTl9aT05FX01JTixcbiAgUk9PTVMsXG4gIFRPVEFMX1NFQVRTLFxuICBVUEdSQURFUyxcbn0gZnJvbSAnLi4vZGF0YS9nYW1lRGF0YSc7XG5pbXBvcnQgdHlwZSB7XG4gIEFjdGl2ZUhlY2tsZXIsXG4gIERpYWxLZXksXG4gIERpYWxTZWxlY3Rpb24sXG4gIEdhbWVTbmFwc2hvdCxcbiAgUm9vbURlZixcbiAgUm9vbVJlc3VsdCxcbiAgU2NyZWVuU3RhdGUsXG4gIFNlYXRNb29kLFxuICBVcGdyYWRlSWQsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICBzbmFwc2hvdDogKHNuYXA6IEdhbWVTbmFwc2hvdCkgPT4gdm9pZDtcbiAgZGlhbENoYW5nZWQ6IChrZXk6IERpYWxLZXksIHZhbHVlOiBzdHJpbmcpID0+IHZvaWQ7XG4gIGdyZWVuWm9uZUVudGVyZWQ6ICgpID0+IHZvaWQ7XG4gIGRyb3dzeUFsZXJ0OiAoKSA9PiB2b2lkO1xuICBoZWNrbGVyVHJpZ2dlcmVkOiAoaGVja2xlcjogQWN0aXZlSGVja2xlcikgPT4gdm9pZDtcbiAgaGVja2xlclJlc29sdmVkOiAocXVhbGl0eTogJ2Jlc3QnIHwgJ29rJyB8ICdtaXNzJywgZmVlZGJhY2s6IHN0cmluZykgPT4gdm9pZDtcbiAgcm91bmRDb21wbGV0ZTogKHJlc3VsdDogUm9vbVJlc3VsdCkgPT4gdm9pZDtcbiAgdG91ckNvbXBsZXRlOiAocmVzdWx0czogUm9vbVJlc3VsdFtdLCB0b3RhbFNjb3JlOiBudW1iZXIpID0+IHZvaWQ7XG4gIHVwZ3JhZGVQdXJjaGFzZWQ6IChpZDogVXBncmFkZUlkKSA9PiB2b2lkO1xufVxuXG5jb25zdCBXQVZFRk9STV9QT0lOVFMgPSA3MjtcblxuZXhwb3J0IGNsYXNzIEdhbWVTaW0gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwYXVzZWQgPSBmYWxzZTtcblxuICByb29tSW5kZXggPSAwO1xuICBzZWdtZW50SW5kZXggPSAwO1xuICByb29tRWxhcHNlZCA9IDA7XG4gIHRpbWVSZW1haW5pbmcgPSBST09NU1swXS5kdXJhdGlvblNlYztcblxuICBlbmdhZ2VtZW50ID0gNTg7XG4gIGNvbXByZWhlbnNpb24gPSA1ODtcbiAgZW5nRGVsdGEgPSAwO1xuICBjb21wRGVsdGEgPSAwO1xuXG4gIGluR3JlZW5ab25lID0gZmFsc2U7XG4gIHdhc0luR3JlZW5ab25lID0gZmFsc2U7XG4gIGlzRHJvd3N5ID0gZmFsc2U7XG4gIHdhc0Ryb3dzeSA9IGZhbHNlO1xuXG4gIHNjb3JlID0gMDtcbiAgcm9vbVNjb3JlID0gMDtcbiAgcHJlc2VudGF0aW9uUG9pbnRzID0gMDtcbiAgZ3JlZW5TdHJlYWtTZWMgPSAwO1xuICBwZWFrU3RyZWFrID0gMS4wO1xuICBzdHJlYWtNdWx0aXBsaWVyID0gMS4wO1xuICBncmVlblRpbWVBY2N1bSA9IDA7XG4gIHNsZWVweVNlY29uZHNBY2N1bSA9IDA7XG4gIGhlY2tsZXJzV29uVGhpc1Jvb20gPSAwO1xuXG4gIGRpYWxzOiBEaWFsU2VsZWN0aW9uID0ge1xuICAgIGphcmdvbjogJ2JhbGFuY2VkJyxcbiAgICBzaWducG9zdHM6ICdyb2FkbWFwJyxcbiAgICBob29rOiAnc3RvcnlfYW5hbG9neScsXG4gICAgZXZpZGVuY2U6ICdidWRnZXRfcm9pJyxcbiAgfTtcblxuICB1cGdyYWRlczogUmVjb3JkPFVwZ3JhZGVJZCwgYm9vbGVhbj4gPSB7XG4gICAgc3RhZ2VfY2hhcmlzbWE6IGZhbHNlLFxuICAgIGxhc2VyX3BvaW50ZXI6IGZhbHNlLFxuICAgIHF1aWNrX3dpdDogZmFsc2UsXG4gIH07XG5cbiAgcm9vbVJlc3VsdHM6IFJvb21SZXN1bHRbXSA9IFtdO1xuICBoaWdoU2NvcmUgPSAwO1xuXG4gIGFjdGl2ZUhlY2tsZXI6IEFjdGl2ZUhlY2tsZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBoZWNrbGVyU2NoZWR1bGU6IG51bWJlcltdID0gW107XG4gIHByaXZhdGUgbmV4dEhlY2tsZXJJZHggPSAwO1xuXG4gIGJhbm5lclRleHQgPSAnJztcbiAgYmFubmVyVGltZXIgPSAwO1xuXG4gIC8qKiBSaW5nIGJ1ZmZlcnMgKDAuLjEwMCkgZm9yIGxpdmUgYXVkaXRvcml1bSB3YXZlZm9ybXMgKi9cbiAgcmVhZG9ubHkgZW5nV2F2ZTogbnVtYmVyW10gPSBuZXcgQXJyYXkoV0FWRUZPUk1fUE9JTlRTKS5maWxsKDU4KTtcbiAgcmVhZG9ubHkgY29tcFdhdmU6IG51bWJlcltdID0gbmV3IEFycmF5KFdBVkVGT1JNX1BPSU5UUykuZmlsbCg1OCk7XG4gIHByaXZhdGUgd2F2ZVNhbXBsZUFjY3VtID0gMDtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcblxuICAvKiogUGVyLXNlYXQgY3VycmVudCBtb29kIGZvciBhdWRpdG9yaXVtIHJlbmRlcmluZyAqL1xuICByZWFkb25seSBzZWF0TW9vZHM6IFNlYXRNb29kW10gPSBuZXcgQXJyYXkoVE9UQUxfU0VBVFMpLmZpbGwoJ25ldXRyYWwnKTtcbiAgcHJpdmF0ZSBzZWF0U2VlZHM6IG51bWJlcltdID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogVE9UQUxfU0VBVFMgfSwgKF8sIGkpID0+ICgoaSAqIDM3KSAlIDEwMCkgLyAxMDApO1xuXG4gIHNldEhpZ2hTY29yZSh2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIE1hdGguZmxvb3IodmFsKSk7XG4gIH1cblxuICBnZXQgY3VycmVudFJvb20oKTogUm9vbURlZiB7XG4gICAgcmV0dXJuIFJPT01TW01hdGgubWluKHRoaXMucm9vbUluZGV4LCBST09NUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBzdGFydFRvdXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5wcmVzZW50YXRpb25Qb2ludHMgPSAwO1xuICAgIHRoaXMucm9vbVJlc3VsdHMgPSBbXTtcbiAgICB0aGlzLnVwZ3JhZGVzID0ge1xuICAgICAgc3RhZ2VfY2hhcmlzbWE6IGZhbHNlLFxuICAgICAgbGFzZXJfcG9pbnRlcjogZmFsc2UsXG4gICAgICBxdWlja193aXQ6IGZhbHNlLFxuICAgIH07XG4gICAgdGhpcy5zdGFydFJvb20oMCk7XG4gIH1cblxuICBzdGFydFJvb20oaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucm9vbUluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oaW5kZXgsIFJPT01TLmxlbmd0aCAtIDEpKTtcbiAgICBjb25zdCByb29tID0gdGhpcy5jdXJyZW50Um9vbTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMucm9vbUVsYXBzZWQgPSAwO1xuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IHJvb20uZHVyYXRpb25TZWM7XG4gICAgdGhpcy5zZWdtZW50SW5kZXggPSAwO1xuXG4gICAgLy8gU3RhcnQgZGVsaWJlcmF0ZWx5IHNsaWdodGx5IG9mZi1jZW50ZXIgc28gcGxheWVyIG11c3QgdHVuZSB0aGUgY29uc29sZSFcbiAgICB0aGlzLmVuZ2FnZW1lbnQgPSA1NCArICh0aGlzLnVwZ3JhZGVzLnN0YWdlX2NoYXJpc21hID8gOCA6IDApO1xuICAgIHRoaXMuY29tcHJlaGVuc2lvbiA9IDU2O1xuICAgIHRoaXMuZW5nRGVsdGEgPSAwO1xuICAgIHRoaXMuY29tcERlbHRhID0gMDtcbiAgICB0aGlzLmluR3JlZW5ab25lID0gZmFsc2U7XG4gICAgdGhpcy53YXNJbkdyZWVuWm9uZSA9IGZhbHNlO1xuICAgIHRoaXMuaXNEcm93c3kgPSBmYWxzZTtcbiAgICB0aGlzLndhc0Ryb3dzeSA9IGZhbHNlO1xuXG4gICAgdGhpcy5yb29tU2NvcmUgPSAwO1xuICAgIHRoaXMuZ3JlZW5TdHJlYWtTZWMgPSAwO1xuICAgIHRoaXMucGVha1N0cmVhayA9IDEuMDtcbiAgICB0aGlzLnN0cmVha011bHRpcGxpZXIgPSAxLjA7XG4gICAgdGhpcy5ncmVlblRpbWVBY2N1bSA9IDA7XG4gICAgdGhpcy5zbGVlcHlTZWNvbmRzQWNjdW0gPSAwO1xuICAgIHRoaXMuaGVja2xlcnNXb25UaGlzUm9vbSA9IDA7XG4gICAgdGhpcy5hY3RpdmVIZWNrbGVyID0gbnVsbDtcblxuICAgIC8vIERlZmF1bHQgbmV1dHJhbCBzdGFydGluZyBkaWFscyBzbyBlYWNoIHJvb20gcmVxdWlyZXMgYWN0aXZlIHRhaWxvcmluZ1xuICAgIHRoaXMuZGlhbHMgPSB7XG4gICAgICBqYXJnb246ICdiYWxhbmNlZCcsXG4gICAgICBzaWducG9zdHM6ICdtaW5pbWFsJyxcbiAgICAgIGhvb2s6ICdzdG9yeV9hbmFsb2d5JyxcbiAgICAgIGV2aWRlbmNlOiAnYnVkZ2V0X3JvaScsXG4gICAgfTtcblxuICAgIC8vIFNjaGVkdWxlIDIgaGVja2xlcnMgYXJvdW5kIDMyJSBhbmQgNzAlIHRocm91Z2ggdGhlIHRhbGtcbiAgICB0aGlzLmhlY2tsZXJTY2hlZHVsZSA9IFtcbiAgICAgIHJvb20uZHVyYXRpb25TZWMgKiAwLjMyLFxuICAgICAgcm9vbS5kdXJhdGlvblNlYyAqIDAuNjgsXG4gICAgXTtcbiAgICB0aGlzLm5leHRIZWNrbGVySWR4ID0gMDtcblxuICAgIHRoaXMuYmFubmVyVGV4dCA9IHJvb20uc2VnbWVudHNbMF0uY2FsbG91dDtcbiAgICB0aGlzLmJhbm5lclRpbWVyID0gNC4yO1xuXG4gICAgdGhpcy5lbmdXYXZlLmZpbGwodGhpcy5lbmdhZ2VtZW50KTtcbiAgICB0aGlzLmNvbXBXYXZlLmZpbGwodGhpcy5jb21wcmVoZW5zaW9uKTtcbiAgICB0aGlzLnVwZGF0ZVNlYXRNb29kcygpO1xuICAgIHRoaXMuZW1pdCgnc25hcHNob3QnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgc2V0RGlhbChrZXk6IERpYWxLZXksIHZhbHVlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLmRpYWxzW2tleV07XG4gICAgaWYgKHByZXYgPT09IHZhbHVlKSByZXR1cm47XG4gICAgKHRoaXMuZGlhbHMgYXMgdW5rbm93biBhcyBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+KVtrZXldID0gdmFsdWU7XG4gICAgdGhpcy5lbWl0KCdkaWFsQ2hhbmdlZCcsIGtleSwgdmFsdWUpO1xuICAgIHRoaXMuZW1pdCgnc25hcHNob3QnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcmVzb2x2ZUhlY2tsZXIoY2hvaWNlSWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlSGVja2xlciB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgY2hvaWNlID0gdGhpcy5hY3RpdmVIZWNrbGVyLmRlZi5jaG9pY2VzW2Nob2ljZUlkeF07XG4gICAgaWYgKCFjaG9pY2UpIHJldHVybjtcblxuICAgIGNvbnN0IHdpdE11bHQgPSB0aGlzLnVwZ3JhZGVzLnF1aWNrX3dpdCA/IDEuNSA6IDEuMDtcbiAgICBpZiAoY2hvaWNlLnF1YWxpdHkgPT09ICdiZXN0Jykge1xuICAgICAgdGhpcy5lbmdhZ2VtZW50ID0gTWF0aC5taW4oMTAwLCB0aGlzLmVuZ2FnZW1lbnQgKyAxNCAqIHdpdE11bHQpO1xuICAgICAgdGhpcy5jb21wcmVoZW5zaW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLmNvbXByZWhlbnNpb24gKyAxMSAqIHdpdE11bHQpO1xuICAgICAgY29uc3QgYm9udXMgPSBNYXRoLnJvdW5kKDI1MCAqIHRoaXMuc3RyZWFrTXVsdGlwbGllciAqIHdpdE11bHQpO1xuICAgICAgdGhpcy5yb29tU2NvcmUgKz0gYm9udXM7XG4gICAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuICAgICAgdGhpcy5wcmVzZW50YXRpb25Qb2ludHMgKz0gTWF0aC5yb3VuZCgzNSAqIHdpdE11bHQpO1xuICAgICAgdGhpcy5oZWNrbGVyc1dvblRoaXNSb29tICs9IDE7XG4gICAgICB0aGlzLmJhbm5lclRleHQgPSBgV0lUVFkgUElWT1QhICske2JvbnVzfSBcdTAwQjcgJHtjaG9pY2UuZmVlZGJhY2t9YDtcbiAgICB9IGVsc2UgaWYgKGNob2ljZS5xdWFsaXR5ID09PSAnb2snKSB7XG4gICAgICB0aGlzLmVuZ2FnZW1lbnQgPSBNYXRoLm1pbigxMDAsIHRoaXMuZW5nYWdlbWVudCArIDQpO1xuICAgICAgdGhpcy5jb21wcmVoZW5zaW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLmNvbXByZWhlbnNpb24gKyA0KTtcbiAgICAgIGNvbnN0IGJvbnVzID0gODA7XG4gICAgICB0aGlzLnJvb21TY29yZSArPSBib251cztcbiAgICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgICB0aGlzLmJhbm5lclRleHQgPSBgU1RFQURZIFJFQ09WRVJZIFx1MDBCNyAke2Nob2ljZS5mZWVkYmFja31gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVuZ2FnZW1lbnQgPSBNYXRoLm1heCg4LCB0aGlzLmVuZ2FnZW1lbnQgLSAxMik7XG4gICAgICB0aGlzLmNvbXByZWhlbnNpb24gPSBNYXRoLm1heCg4LCB0aGlzLmNvbXByZWhlbnNpb24gLSAxMCk7XG4gICAgICB0aGlzLmdyZWVuU3RyZWFrU2VjID0gTWF0aC5tYXgoMCwgdGhpcy5ncmVlblN0cmVha1NlYyAtIDQpO1xuICAgICAgdGhpcy5iYW5uZXJUZXh0ID0gYFJPVUdIIExBTkRJTkcgXHUwMEI3ICR7Y2hvaWNlLmZlZWRiYWNrfWA7XG4gICAgfVxuXG4gICAgdGhpcy5iYW5uZXJUaW1lciA9IDMuNjtcbiAgICB0aGlzLmFjdGl2ZUhlY2tsZXIgPSBudWxsO1xuICAgIHRoaXMuZW1pdCgnaGVja2xlclJlc29sdmVkJywgY2hvaWNlLnF1YWxpdHksIGNob2ljZS5mZWVkYmFjayk7XG4gICAgdGhpcy51cGRhdGVTZWF0TW9vZHMoKTtcbiAgICB0aGlzLmVtaXQoJ3NuYXBzaG90JywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIGJ1eVVwZ3JhZGUoaWQ6IFVwZ3JhZGVJZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3VwZ3JhZGUnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMudXBncmFkZXNbaWRdKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgZGVmID0gVVBHUkFERVMuZmluZCgodSkgPT4gdS5pZCA9PT0gaWQpO1xuICAgIGlmICghZGVmIHx8IHRoaXMucHJlc2VudGF0aW9uUG9pbnRzIDwgZGVmLmNvc3QpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMucHJlc2VudGF0aW9uUG9pbnRzIC09IGRlZi5jb3N0O1xuICAgIHRoaXMudXBncmFkZXNbaWRdID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXQoJ3VwZ3JhZGVQdXJjaGFzZWQnLCBpZCk7XG4gICAgdGhpcy5lbWl0KCdzbmFwc2hvdCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBhZHZhbmNlRnJvbVVwZ3JhZGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAndXBncmFkZScpIHJldHVybjtcbiAgICBpZiAodGhpcy5yb29tSW5kZXggKyAxIDwgUk9PTVMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnN0YXJ0Um9vbSh0aGlzLnJvb21JbmRleCArIDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmVtaXQoJ3RvdXJDb21wbGV0ZScsIHRoaXMucm9vbVJlc3VsdHMsIHRoaXMuc2NvcmUpO1xuICAgICAgdGhpcy5lbWl0KCdzbmFwc2hvdCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgfVxuICB9XG5cbiAgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZUR0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjEpO1xuICAgIHRoaXMuc2ltVGltZSArPSBzYWZlRHQ7XG5cbiAgICAvLyBJZGxlIGdlbnRsZSB3YXZlZm9ybSBtb3Rpb24gb24gdGl0bGUvdXBncmFkZS9nYW1lb3ZlciBzY3JlZW5zXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMud2F2ZVNhbXBsZUFjY3VtICs9IHNhZmVEdDtcbiAgICAgIGlmICh0aGlzLndhdmVTYW1wbGVBY2N1bSA+PSAwLjA4KSB7XG4gICAgICAgIHRoaXMud2F2ZVNhbXBsZUFjY3VtID0gMDtcbiAgICAgICAgY29uc3QgaWRsZUVuZyA9IDYyICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMS45KSAqIDE0ICsgTWF0aC5jb3ModGhpcy5zaW1UaW1lICogMC43KSAqIDY7XG4gICAgICAgIGNvbnN0IGlkbGVDb21wID0gNjggKyBNYXRoLmNvcyh0aGlzLnNpbVRpbWUgKiAxLjUpICogMTAgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyLjMpICogNDtcbiAgICAgICAgdGhpcy5wdXNoV2F2ZVNhbXBsZShpZGxlRW5nLCBpZGxlQ29tcCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgcm9vbSA9IHRoaXMuY3VycmVudFJvb207XG5cbiAgICAvLyBCYW5uZXIgdGltZXJcbiAgICBpZiAodGhpcy5iYW5uZXJUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmJhbm5lclRpbWVyIC0gc2FmZUR0KTtcbiAgICAgIGlmICh0aGlzLmJhbm5lclRpbWVyID09PSAwKSB0aGlzLmJhbm5lclRleHQgPSAnJztcbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgaGVja2xlciBjb3VudGRvd24gKHNsb3dzIG1haW4gdGFsayBjbG9jayBzbGlnaHRseSB3aGlsZSBwbGF5ZXIgcmVzcG9uZHMpXG4gICAgaWYgKHRoaXMuYWN0aXZlSGVja2xlcikge1xuICAgICAgdGhpcy5hY3RpdmVIZWNrbGVyLnRpbWVSZW1haW5pbmcgLT0gc2FmZUR0O1xuICAgICAgaWYgKHRoaXMuYWN0aXZlSGVja2xlci50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgLy8gVGltZWQgb3V0IG9uIGhlY2tsZXJcbiAgICAgICAgdGhpcy5lbmdhZ2VtZW50ID0gTWF0aC5tYXgoOCwgdGhpcy5lbmdhZ2VtZW50IC0gMTEpO1xuICAgICAgICB0aGlzLmNvbXByZWhlbnNpb24gPSBNYXRoLm1heCg4LCB0aGlzLmNvbXByZWhlbnNpb24gLSAxMCk7XG4gICAgICAgIHRoaXMuZ3JlZW5TdHJlYWtTZWMgPSAwO1xuICAgICAgICB0aGlzLmJhbm5lclRleHQgPSAnSEVTSVRBVEVEISBUaGUgaGVja2xlciBzdG9sZSB0aGUgcm9vbSBtb21lbnR1bS4nO1xuICAgICAgICB0aGlzLmJhbm5lclRpbWVyID0gMy4yO1xuICAgICAgICB0aGlzLmFjdGl2ZUhlY2tsZXIgPSBudWxsO1xuICAgICAgICB0aGlzLmVtaXQoJ2hlY2tsZXJSZXNvbHZlZCcsICdtaXNzJywgJ1RpbWVkIG91dCcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgdGFsayB0aW1lciAoaGFsZi1zcGVlZCB3aGlsZSBoZWNrbGVyIHBvcHVwIGlzIHVwIHNvIHBsYXllciBpc24ndCBwdW5pc2hlZCB0d2ljZSlcbiAgICBjb25zdCBjbG9ja1NjYWxlID0gdGhpcy5hY3RpdmVIZWNrbGVyID8gMC4zNSA6IDEuMDtcbiAgICB0aGlzLnJvb21FbGFwc2VkICs9IHNhZmVEdCAqIGNsb2NrU2NhbGU7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgcm9vbS5kdXJhdGlvblNlYyAtIHRoaXMucm9vbUVsYXBzZWQpO1xuXG4gICAgLy8gQ2hlY2sgc2VnbWVudCB0cmFuc2l0aW9uXG4gICAgY29uc3QgbmV3U2VnID0gdGhpcy5jb21wdXRlU2VnbWVudEluZGV4KHJvb20sIHRoaXMucm9vbUVsYXBzZWQgLyByb29tLmR1cmF0aW9uU2VjKTtcbiAgICBpZiAobmV3U2VnICE9PSB0aGlzLnNlZ21lbnRJbmRleCkge1xuICAgICAgdGhpcy5zZWdtZW50SW5kZXggPSBuZXdTZWc7XG4gICAgICBjb25zdCBzZWdEZWYgPSByb29tLnNlZ21lbnRzW25ld1NlZ107XG4gICAgICB0aGlzLmJhbm5lclRleHQgPSBzZWdEZWYuY2FsbG91dDtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIgPSA0LjI7XG4gICAgICAvLyBTbWFsbCBuYXR1cmFsIG1vb2QgZGlwIG9uIHNlZ21lbnQgdHJhbnNpdGlvbiB0byBrZWVwIHBsYXllciBhY3RpdmVseSBzdGVlcmluZ1xuICAgICAgdGhpcy5lbmdhZ2VtZW50ID0gTWF0aC5tYXgoMTUsIHRoaXMuZW5nYWdlbWVudCAtIDQuNSk7XG4gICAgICB0aGlzLmNvbXByZWhlbnNpb24gPSBNYXRoLm1heCgxNSwgdGhpcy5jb21wcmVoZW5zaW9uIC0gMy41KTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBoZWNrbGVyIHRyaWdnZXJcbiAgICBpZiAoXG4gICAgICAhdGhpcy5hY3RpdmVIZWNrbGVyICYmXG4gICAgICB0aGlzLm5leHRIZWNrbGVySWR4IDwgdGhpcy5oZWNrbGVyU2NoZWR1bGUubGVuZ3RoICYmXG4gICAgICB0aGlzLm5leHRIZWNrbGVySWR4IDwgcm9vbS5oZWNrbGVycy5sZW5ndGggJiZcbiAgICAgIHRoaXMucm9vbUVsYXBzZWQgPj0gdGhpcy5oZWNrbGVyU2NoZWR1bGVbdGhpcy5uZXh0SGVja2xlcklkeF1cbiAgICApIHtcbiAgICAgIGNvbnN0IGRlZiA9IHJvb20uaGVja2xlcnNbdGhpcy5uZXh0SGVja2xlcklkeF07XG4gICAgICB0aGlzLm5leHRIZWNrbGVySWR4ICs9IDE7XG4gICAgICBjb25zdCBtYXhUaW1lID0gOC41ICsgKHRoaXMudXBncmFkZXMucXVpY2tfd2l0ID8gMy41IDogMCk7XG4gICAgICB0aGlzLmFjdGl2ZUhlY2tsZXIgPSB7IGRlZiwgdGltZVJlbWFpbmluZzogbWF4VGltZSwgbWF4VGltZSB9O1xuICAgICAgdGhpcy5lbWl0KCdoZWNrbGVyVHJpZ2dlcmVkJywgdGhpcy5hY3RpdmVIZWNrbGVyKTtcbiAgICB9XG5cbiAgICAvLyBDb21wdXRlIGRpYWwtZHJpdmVuIHRhcmdldCB2ZWxvY2l0aWVzIGZvciBFbmdhZ2VtZW50IGFuZCBDb21wcmVoZW5zaW9uXG4gICAgY29uc3Qgc2VnID0gcm9vbS5zZWdtZW50c1t0aGlzLnNlZ21lbnRJbmRleF07XG4gICAgY29uc3QgcmF0ZXMgPSB0aGlzLmV2YWx1YXRlRGlhbFJhdGVzKHJvb20sIHNlZyk7XG4gICAgdGhpcy5lbmdEZWx0YSA9IHJhdGVzLmVuZ1JhdGU7XG4gICAgdGhpcy5jb21wRGVsdGEgPSByYXRlcy5jb21wUmF0ZTtcblxuICAgIC8vIEFwcGx5IHJhdGVzIHdpdGggc3VidGxlIG5hdHVyYWwgZmF0aWd1ZSBkcmlmdFxuICAgIGNvbnN0IGNvbXBEZWNheVNjYWxlID0gdGhpcy51cGdyYWRlcy5sYXNlcl9wb2ludGVyID8gMC43NSA6IDEuMDtcbiAgICBjb25zdCBuYXR1cmFsRW5nRHJpZnQgPSAtMS42O1xuICAgIGNvbnN0IG5hdHVyYWxDb21wRHJpZnQgPSAtMS4zNSAqIGNvbXBEZWNheVNjYWxlO1xuXG4gICAgdGhpcy5lbmdhZ2VtZW50ID0gY2xhbXAodGhpcy5lbmdhZ2VtZW50ICsgKHJhdGVzLmVuZ1JhdGUgKyBuYXR1cmFsRW5nRHJpZnQpICogc2FmZUR0LCA0LCAxMDApO1xuICAgIHRoaXMuY29tcHJlaGVuc2lvbiA9IGNsYW1wKHRoaXMuY29tcHJlaGVuc2lvbiArIChyYXRlcy5jb21wUmF0ZSArIG5hdHVyYWxDb21wRHJpZnQpICogc2FmZUR0LCA0LCAxMDApO1xuXG4gICAgLy8gR3JlZW4gem9uZSAmIHN0cmVhayBsb2dpY1xuICAgIHRoaXMuaW5HcmVlblpvbmUgPSB0aGlzLmVuZ2FnZW1lbnQgPj0gR1JFRU5fWk9ORV9NSU4gJiYgdGhpcy5jb21wcmVoZW5zaW9uID49IEdSRUVOX1pPTkVfTUlOO1xuICAgIGlmICh0aGlzLmluR3JlZW5ab25lKSB7XG4gICAgICBpZiAoIXRoaXMud2FzSW5HcmVlblpvbmUpIHtcbiAgICAgICAgdGhpcy5lbWl0KCdncmVlblpvbmVFbnRlcmVkJyk7XG4gICAgICB9XG4gICAgICB0aGlzLmdyZWVuVGltZUFjY3VtICs9IHNhZmVEdDtcbiAgICAgIHRoaXMuZ3JlZW5TdHJlYWtTZWMgKz0gc2FmZUR0O1xuICAgICAgdGhpcy5zdHJlYWtNdWx0aXBsaWVyID0gTWF0aC5taW4oNC4wLCAxLjAgKyBNYXRoLmZsb29yKHRoaXMuZ3JlZW5TdHJlYWtTZWMgLyAzLjApICogMC41KTtcbiAgICAgIHRoaXMucGVha1N0cmVhayA9IE1hdGgubWF4KHRoaXMucGVha1N0cmVhaywgdGhpcy5zdHJlYWtNdWx0aXBsaWVyKTtcblxuICAgICAgY29uc3QgdGlja1BvaW50cyA9IDQ4ICogdGhpcy5zdHJlYWtNdWx0aXBsaWVyICogc2FmZUR0O1xuICAgICAgdGhpcy5yb29tU2NvcmUgKz0gdGlja1BvaW50cztcbiAgICAgIHRoaXMuc2NvcmUgKz0gdGlja1BvaW50cztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ncmVlblN0cmVha1NlYyA9IE1hdGgubWF4KDAsIHRoaXMuZ3JlZW5TdHJlYWtTZWMgLSBzYWZlRHQgKiAxLjUpO1xuICAgICAgdGhpcy5zdHJlYWtNdWx0aXBsaWVyID0gTWF0aC5tYXgoMS4wLCAxLjAgKyBNYXRoLmZsb29yKHRoaXMuZ3JlZW5TdHJlYWtTZWMgLyAzLjApICogMC41KTtcbiAgICAgIC8vIFNtYWxsIGJhc2VsaW5lIHNjb3JlIGlmIG5vdCBzbGVlcHlcbiAgICAgIGlmICh0aGlzLmNvbXByZWhlbnNpb24gPj0gRFJPV1NZX0NPTVBfVEhSRVNIT0xEKSB7XG4gICAgICAgIGNvbnN0IGJhc2VUaWNrID0gMTAgKiBzYWZlRHQ7XG4gICAgICAgIHRoaXMucm9vbVNjb3JlICs9IGJhc2VUaWNrO1xuICAgICAgICB0aGlzLnNjb3JlICs9IGJhc2VUaWNrO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLndhc0luR3JlZW5ab25lID0gdGhpcy5pbkdyZWVuWm9uZTtcblxuICAgIC8vIERyb3dzeSAvIHNsZWVweSBzZWF0IHRyYWNraW5nXG4gICAgdGhpcy5pc0Ryb3dzeSA9IHRoaXMuY29tcHJlaGVuc2lvbiA8IERST1dTWV9DT01QX1RIUkVTSE9MRDtcbiAgICBpZiAodGhpcy5pc0Ryb3dzeSkge1xuICAgICAgaWYgKCF0aGlzLndhc0Ryb3dzeSkge1xuICAgICAgICB0aGlzLmVtaXQoJ2Ryb3dzeUFsZXJ0Jyk7XG4gICAgICB9XG4gICAgICB0aGlzLnNsZWVweVNlY29uZHNBY2N1bSArPSBzYWZlRHQ7XG4gICAgfVxuICAgIHRoaXMud2FzRHJvd3N5ID0gdGhpcy5pc0Ryb3dzeTtcblxuICAgIHRoaXMudXBkYXRlU2VhdE1vb2RzKCk7XG5cbiAgICAvLyBTYW1wbGUgbGl2ZSB3YXZlZm9ybXNcbiAgICB0aGlzLndhdmVTYW1wbGVBY2N1bSArPSBzYWZlRHQ7XG4gICAgaWYgKHRoaXMud2F2ZVNhbXBsZUFjY3VtID49IDAuMDgpIHtcbiAgICAgIHRoaXMud2F2ZVNhbXBsZUFjY3VtID0gMDtcbiAgICAgIGNvbnN0IGppdHRlckUgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA4LjUpICogMS44O1xuICAgICAgY29uc3Qgaml0dGVyQyA9IE1hdGguY29zKHRoaXMuc2ltVGltZSAqIDcuMSkgKiAxLjY7XG4gICAgICB0aGlzLnB1c2hXYXZlU2FtcGxlKGNsYW1wKHRoaXMuZW5nYWdlbWVudCArIGppdHRlckUsIDQsIDEwMCksIGNsYW1wKHRoaXMuY29tcHJlaGVuc2lvbiArIGppdHRlckMsIDQsIDEwMCkpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIHJvb20gZW5kXG4gICAgaWYgKHRoaXMudGltZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICB0aGlzLmZpbmlzaEN1cnJlbnRSb29tKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzbmFwc2hvdCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIHB1c2hXYXZlU2FtcGxlKGVuZzogbnVtYmVyLCBjb21wOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVuZ1dhdmUuc2hpZnQoKTtcbiAgICB0aGlzLmVuZ1dhdmUucHVzaChlbmcpO1xuICAgIHRoaXMuY29tcFdhdmUuc2hpZnQoKTtcbiAgICB0aGlzLmNvbXBXYXZlLnB1c2goY29tcCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVTZWdtZW50SW5kZXgocm9vbTogUm9vbURlZiwgcHJvZ3Jlc3M6IG51bWJlcik6IG51bWJlciB7XG4gICAgbGV0IGFjYyA9IDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCByb29tLnNlZ21lbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBhY2MgKz0gcm9vbS5zZWdtZW50c1tpXS5kdXJhdGlvblJhdGlvO1xuICAgICAgaWYgKHByb2dyZXNzIDw9IGFjYyB8fCBpID09PSByb29tLnNlZ21lbnRzLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgcmV0dXJuIGk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiByb29tLnNlZ21lbnRzLmxlbmd0aCAtIDE7XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlRGlhbFJhdGVzKFxuICAgIHJvb206IFJvb21EZWYsXG4gICAgc2VnOiBSb29tRGVmWydzZWdtZW50cyddW251bWJlcl1cbiAgKTogeyBlbmdSYXRlOiBudW1iZXI7IGNvbXBSYXRlOiBudW1iZXIgfSB7XG4gICAgY29uc3QgaiA9IHJvb20ubWF0cml4Lmphcmdvblt0aGlzLmRpYWxzLmphcmdvbl07XG4gICAgY29uc3QgcyA9IHJvb20ubWF0cml4LnNpZ25wb3N0c1t0aGlzLmRpYWxzLnNpZ25wb3N0c107XG4gICAgY29uc3QgaCA9IHJvb20ubWF0cml4Lmhvb2tbdGhpcy5kaWFscy5ob29rXTtcbiAgICBjb25zdCBlID0gcm9vbS5tYXRyaXguZXZpZGVuY2VbdGhpcy5kaWFscy5ldmlkZW5jZV07XG5cbiAgICBjb25zdCBjaGFyaXNtYU11bHQgPSB0aGlzLnVwZ3JhZGVzLnN0YWdlX2NoYXJpc21hID8gMS4yNSA6IDEuMDtcbiAgICBjb25zdCBsYXNlck11bHQgPSB0aGlzLnVwZ3JhZGVzLmxhc2VyX3BvaW50ZXIgPyAxLjMgOiAxLjA7XG5cbiAgICBsZXQgYm9udXNFbmcgPSAwO1xuICAgIGxldCBib251c0NvbXAgPSAwO1xuICAgIGlmIChzZWcuYm9udXNQcmVmZXJlbmNlKSB7XG4gICAgICBpZiAoc2VnLmJvbnVzUHJlZmVyZW5jZS5ob29rICYmIHRoaXMuZGlhbHMuaG9vayA9PT0gc2VnLmJvbnVzUHJlZmVyZW5jZS5ob29rKSB7XG4gICAgICAgIGJvbnVzRW5nICs9IDAuMzU7XG4gICAgICAgIGJvbnVzQ29tcCArPSAwLjI1O1xuICAgICAgfVxuICAgICAgaWYgKHNlZy5ib251c1ByZWZlcmVuY2Uuc2lnbnBvc3RzICYmIHRoaXMuZGlhbHMuc2lnbnBvc3RzID09PSBzZWcuYm9udXNQcmVmZXJlbmNlLnNpZ25wb3N0cykge1xuICAgICAgICBib251c0VuZyArPSAwLjI1O1xuICAgICAgICBib251c0NvbXAgKz0gMC4zNTtcbiAgICAgIH1cbiAgICAgIGlmIChzZWcuYm9udXNQcmVmZXJlbmNlLmV2aWRlbmNlICYmIHRoaXMuZGlhbHMuZXZpZGVuY2UgPT09IHNlZy5ib251c1ByZWZlcmVuY2UuZXZpZGVuY2UpIHtcbiAgICAgICAgYm9udXNFbmcgKz0gMC4zO1xuICAgICAgICBib251c0NvbXAgKz0gMC4zO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHRvdGFsV2VpZ2h0ID1cbiAgICAgIHNlZy5kaWFsV2VpZ2h0cy5qYXJnb24gK1xuICAgICAgc2VnLmRpYWxXZWlnaHRzLnNpZ25wb3N0cyArXG4gICAgICBzZWcuZGlhbFdlaWdodHMuaG9vayArXG4gICAgICBzZWcuZGlhbFdlaWdodHMuZXZpZGVuY2U7XG5cbiAgICBjb25zdCB3ZWlnaHRlZEVuZyA9XG4gICAgICAoai5lbmcgKiBzZWcuZGlhbFdlaWdodHMuamFyZ29uICtcbiAgICAgICAgcy5lbmcgKiBzZWcuZGlhbFdlaWdodHMuc2lnbnBvc3RzICogbGFzZXJNdWx0ICtcbiAgICAgICAgaC5lbmcgKiBzZWcuZGlhbFdlaWdodHMuaG9vayAqIGNoYXJpc21hTXVsdCArXG4gICAgICAgIGUuZW5nICogc2VnLmRpYWxXZWlnaHRzLmV2aWRlbmNlKSAvXG4gICAgICAgIHRvdGFsV2VpZ2h0ICtcbiAgICAgIGJvbnVzRW5nO1xuXG4gICAgY29uc3Qgd2VpZ2h0ZWRDb21wID1cbiAgICAgIChqLmNvbXAgKiBzZWcuZGlhbFdlaWdodHMuamFyZ29uICtcbiAgICAgICAgcy5jb21wICogc2VnLmRpYWxXZWlnaHRzLnNpZ25wb3N0cyAqIGxhc2VyTXVsdCArXG4gICAgICAgIGguY29tcCAqIHNlZy5kaWFsV2VpZ2h0cy5ob29rICogY2hhcmlzbWFNdWx0ICtcbiAgICAgICAgZS5jb21wICogc2VnLmRpYWxXZWlnaHRzLmV2aWRlbmNlKSAvXG4gICAgICAgIHRvdGFsV2VpZ2h0ICtcbiAgICAgIGJvbnVzQ29tcDtcblxuICAgIC8vIFNjYWxlIGludG8gY2xlYXIsIHJlc3BvbnNpdmUgJS9zZWMgcmF0ZXMgKGFyb3VuZCAtMTEgdG8gKzEyICUvc2VjKVxuICAgIHJldHVybiB7XG4gICAgICBlbmdSYXRlOiB3ZWlnaHRlZEVuZyAqIDEyLjUsXG4gICAgICBjb21wUmF0ZTogd2VpZ2h0ZWRDb21wICogMTIuNSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBldmFsdWF0ZURpYWxGZWVkYmFjaygpOiBSZWNvcmQ8RGlhbEtleSwgJ2dvb2QnIHwgJ3dhcm4nIHwgJ2JhZCc+IHtcbiAgICBjb25zdCByb29tID0gdGhpcy5jdXJyZW50Um9vbTtcbiAgICBjb25zdCBzY29yZU9mID0gKHY6IHsgZW5nOiBudW1iZXI7IGNvbXA6IG51bWJlciB9KTogJ2dvb2QnIHwgJ3dhcm4nIHwgJ2JhZCcgPT4ge1xuICAgICAgY29uc3QgYXZnID0gKHYuZW5nICsgdi5jb21wKSAqIDAuNTtcbiAgICAgIGlmIChhdmcgPj0gMC41NSkgcmV0dXJuICdnb29kJztcbiAgICAgIGlmIChhdmcgPj0gMC4wNSkgcmV0dXJuICd3YXJuJztcbiAgICAgIHJldHVybiAnYmFkJztcbiAgICB9O1xuICAgIHJldHVybiB7XG4gICAgICBqYXJnb246IHNjb3JlT2Yocm9vbS5tYXRyaXguamFyZ29uW3RoaXMuZGlhbHMuamFyZ29uXSksXG4gICAgICBzaWducG9zdHM6IHNjb3JlT2Yocm9vbS5tYXRyaXguc2lnbnBvc3RzW3RoaXMuZGlhbHMuc2lnbnBvc3RzXSksXG4gICAgICBob29rOiBzY29yZU9mKHJvb20ubWF0cml4Lmhvb2tbdGhpcy5kaWFscy5ob29rXSksXG4gICAgICBldmlkZW5jZTogc2NvcmVPZihyb29tLm1hdHJpeC5ldmlkZW5jZVt0aGlzLmRpYWxzLmV2aWRlbmNlXSksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU2VhdE1vb2RzKCk6IHZvaWQge1xuICAgIGNvbnN0IHNsZWVweVJhdGlvID1cbiAgICAgIHRoaXMuY29tcHJlaGVuc2lvbiA8IERST1dTWV9DT01QX1RIUkVTSE9MRFxuICAgICAgICA/IGNsYW1wKChEUk9XU1lfQ09NUF9USFJFU0hPTEQgLSB0aGlzLmNvbXByZWhlbnNpb24pIC8gMzQsIDAuMTIsIDAuOTIpXG4gICAgICAgIDogMDtcbiAgICBjb25zdCBjb25mdXNlZFJhdGlvID1cbiAgICAgIHRoaXMuY29tcHJlaGVuc2lvbiA8IDYyID8gY2xhbXAoKDYyIC0gdGhpcy5jb21wcmVoZW5zaW9uKSAvIDM4LCAwLCAwLjU1KSA6IDA7XG4gICAgY29uc3QgZW5nYWdlZFJhdGlvID1cbiAgICAgIHRoaXMuZW5nYWdlbWVudCA+PSA2MiAmJiB0aGlzLmNvbXByZWhlbnNpb24gPj0gNTZcbiAgICAgICAgPyBjbGFtcCgoKHRoaXMuZW5nYWdlbWVudCArIHRoaXMuY29tcHJlaGVuc2lvbikgKiAwLjUgLSA1NSkgLyAzNSwgMC4xNSwgMS4wKVxuICAgICAgICA6IDA7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFRPVEFMX1NFQVRTOyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnNlYXRTZWVkc1tpXTtcbiAgICAgIGlmIChyIDwgc2xlZXB5UmF0aW8pIHtcbiAgICAgICAgdGhpcy5zZWF0TW9vZHNbaV0gPSAnc2xlZXB5JztcbiAgICAgIH0gZWxzZSBpZiAociA8IHNsZWVweVJhdGlvICsgY29uZnVzZWRSYXRpbykge1xuICAgICAgICB0aGlzLnNlYXRNb29kc1tpXSA9ICdjb25mdXNlZCc7XG4gICAgICB9IGVsc2UgaWYgKHIgPCBlbmdhZ2VkUmF0aW8pIHtcbiAgICAgICAgdGhpcy5zZWF0TW9vZHNbaV0gPSAnZW5nYWdlZCc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNlYXRNb29kc1tpXSA9ICduZXV0cmFsJztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvdW50U2xlZXB5U2VhdHMoKTogbnVtYmVyIHtcbiAgICBsZXQgY291bnQgPSAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zZWF0TW9vZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICh0aGlzLnNlYXRNb29kc1tpXSA9PT0gJ3NsZWVweScpIGNvdW50Kys7XG4gICAgfVxuICAgIHJldHVybiBjb3VudDtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoQ3VycmVudFJvb20oKTogdm9pZCB7XG4gICAgY29uc3Qgcm9vbSA9IHRoaXMuY3VycmVudFJvb207XG4gICAgY29uc3QgZ3JlZW5SYXRpbyA9IGNsYW1wKHRoaXMuZ3JlZW5UaW1lQWNjdW0gLyByb29tLmR1cmF0aW9uU2VjLCAwLCAxKTtcblxuICAgIC8vIFNsZWVweSByb3dzIGRyYXN0aWNhbGx5IGxvd2VyIGZpbmFsIHByZXNlbnRhdGlvbiBzY29yZVxuICAgIGNvbnN0IHNsZWVweVBlbmFsdHkgPSBNYXRoLnJvdW5kKHRoaXMuc2xlZXB5U2Vjb25kc0FjY3VtICogNDIpO1xuICAgIGNvbnN0IG5ldFJvb21TY29yZSA9IE1hdGgubWF4KDEwMCwgTWF0aC5yb3VuZCh0aGlzLnJvb21TY29yZSkgLSBzbGVlcHlQZW5hbHR5KTtcbiAgICBjb25zdCBzY29yZURpZmYgPSBuZXRSb29tU2NvcmUgLSBNYXRoLnJvdW5kKHRoaXMucm9vbVNjb3JlKTtcbiAgICB0aGlzLnNjb3JlID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSArIHNjb3JlRGlmZik7XG5cbiAgICBsZXQgZ3JhZGU6IFJvb21SZXN1bHRbJ2dyYWRlJ10gPSAnQyc7XG4gICAgaWYgKGdyZWVuUmF0aW8gPj0gMC43MiAmJiBzbGVlcHlQZW5hbHR5IDwgODApIGdyYWRlID0gJ1MnO1xuICAgIGVsc2UgaWYgKGdyZWVuUmF0aW8gPj0gMC41NSAmJiBzbGVlcHlQZW5hbHR5IDwgMTgwKSBncmFkZSA9ICdBJztcbiAgICBlbHNlIGlmIChncmVlblJhdGlvID49IDAuMzYpIGdyYWRlID0gJ0InO1xuICAgIGVsc2UgaWYgKGdyZWVuUmF0aW8gPCAwLjE4ICYmIHNsZWVweVBlbmFsdHkgPiAyNDApIGdyYWRlID0gJ0QnO1xuXG4gICAgY29uc3QgcHBFYXJuZWQgPSBNYXRoLm1heCg1NSwgTWF0aC5yb3VuZCg4MCArIGdyZWVuUmF0aW8gKiA5NSArIHRoaXMuaGVja2xlcnNXb25UaGlzUm9vbSAqIDIwKSk7XG4gICAgdGhpcy5wcmVzZW50YXRpb25Qb2ludHMgKz0gcHBFYXJuZWQ7XG5cbiAgICBjb25zdCByZXN1bHQ6IFJvb21SZXN1bHQgPSB7XG4gICAgICByb29tSWQ6IHJvb20uaWQsXG4gICAgICByb29tTmFtZTogcm9vbS5uYW1lLFxuICAgICAgc2NvcmU6IG5ldFJvb21TY29yZSxcbiAgICAgIGdyYWRlLFxuICAgICAgZ3JlZW5SYXRpbyxcbiAgICAgIHNsZWVweVBlbmFsdHksXG4gICAgICBwZWFrU3RyZWFrOiB0aGlzLnBlYWtTdHJlYWssXG4gICAgICBoZWNrbGVyc1dvbjogdGhpcy5oZWNrbGVyc1dvblRoaXNSb29tLFxuICAgICAgcHBFYXJuZWQsXG4gICAgfTtcblxuICAgIHRoaXMucm9vbVJlc3VsdHMucHVzaChyZXN1bHQpO1xuICAgIHRoaXMuYWN0aXZlSGVja2xlciA9IG51bGw7XG5cbiAgICBpZiAodGhpcy5yb29tSW5kZXggKyAxIDwgUk9PTVMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd1cGdyYWRlJztcbiAgICAgIHRoaXMuZW1pdCgncm91bmRDb21wbGV0ZScsIHJlc3VsdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLnJvdW5kKHRoaXMuc2NvcmUpO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0KCdyb3VuZENvbXBsZXRlJywgcmVzdWx0KTtcbiAgICAgIHRoaXMuZW1pdCgndG91ckNvbXBsZXRlJywgdGhpcy5yb29tUmVzdWx0cywgTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzbmFwc2hvdCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBHYW1lU25hcHNob3Qge1xuICAgIGNvbnN0IHJvb20gPSB0aGlzLmN1cnJlbnRSb29tO1xuICAgIGNvbnN0IHNlZyA9IHJvb20uc2VnbWVudHNbdGhpcy5zZWdtZW50SW5kZXhdIHx8IHJvb20uc2VnbWVudHNbMF07XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICByb29tSW5kZXg6IHRoaXMucm9vbUluZGV4LFxuICAgICAgcm9vbU5hbWU6IHJvb20ubmFtZSxcbiAgICAgIHNlZ21lbnRJbmRleDogdGhpcy5zZWdtZW50SW5kZXgsXG4gICAgICBzZWdtZW50TmFtZTogc2VnLm5hbWUsXG4gICAgICB0aW1lUmVtYWluaW5nOiB0aGlzLnRpbWVSZW1haW5pbmcsXG4gICAgICBlbmdhZ2VtZW50OiB0aGlzLmVuZ2FnZW1lbnQsXG4gICAgICBjb21wcmVoZW5zaW9uOiB0aGlzLmNvbXByZWhlbnNpb24sXG4gICAgICBlbmdEZWx0YTogdGhpcy5lbmdEZWx0YSxcbiAgICAgIGNvbXBEZWx0YTogdGhpcy5jb21wRGVsdGEsXG4gICAgICBpbkdyZWVuWm9uZTogdGhpcy5pbkdyZWVuWm9uZSxcbiAgICAgIGlzRHJvd3N5OiB0aGlzLmlzRHJvd3N5LFxuICAgICAgc2xlZXB5U2VhdHM6IHRoaXMuY291bnRTbGVlcHlTZWF0cygpLFxuICAgICAgdG90YWxTZWF0czogVE9UQUxfU0VBVFMsXG4gICAgICBzY29yZTogTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSxcbiAgICAgIHJvb21TY29yZTogTWF0aC5yb3VuZCh0aGlzLnJvb21TY29yZSksXG4gICAgICBwcmVzZW50YXRpb25Qb2ludHM6IE1hdGgucm91bmQodGhpcy5wcmVzZW50YXRpb25Qb2ludHMpLFxuICAgICAgc3RyZWFrTXVsdGlwbGllcjogdGhpcy5zdHJlYWtNdWx0aXBsaWVyLFxuICAgICAgZ3JlZW5TdHJlYWtTZWM6IHRoaXMuZ3JlZW5TdHJlYWtTZWMsXG4gICAgICBkaWFsczogeyAuLi50aGlzLmRpYWxzIH0sXG4gICAgICBkaWFsRmVlZGJhY2s6IHRoaXMuZXZhbHVhdGVEaWFsRmVlZGJhY2soKSxcbiAgICAgIGFjdGl2ZUhlY2tsZXI6IHRoaXMuYWN0aXZlSGVja2xlciA/IHsgLi4udGhpcy5hY3RpdmVIZWNrbGVyIH0gOiBudWxsLFxuICAgICAgdXBncmFkZXM6IHsgLi4udGhpcy51cGdyYWRlcyB9LFxuICAgICAgcm9vbVJlc3VsdHM6IFsuLi50aGlzLnJvb21SZXN1bHRzXSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICBiYW5uZXJUZXh0OiB0aGlzLmJhbm5lclRleHQsXG4gICAgICBiYW5uZXJUaW1lcjogdGhpcy5iYW5uZXJUaW1lcixcbiAgICB9O1xuICB9XG59XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbG86IG51bWJlciwgaGk6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChsbywgTWF0aC5taW4oaGksIHYpKTtcbn1cbiIsICJpbXBvcnQgeyBESUFMX0NBVEVHT1JJRVMsIEdSRUVOX1pPTkVfTUlOLCBST09NUywgVVBHUkFERVMgfSBmcm9tICcuLi9kYXRhL2dhbWVEYXRhJztcbmltcG9ydCB0eXBlIHsgU3R1ZGlvQXVkaW8gfSBmcm9tICcuLi9hdWRpby9zZngnO1xuaW1wb3J0IHR5cGUgeyBHYW1lU2ltIH0gZnJvbSAnLi4vc2ltL2dhbWVTaW0nO1xuaW1wb3J0IHR5cGUgeyBEaWFsS2V5LCBHYW1lU25hcHNob3QsIFJvb21SZXN1bHQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBDb25zb2xlVUkge1xuICBwcml2YXRlIHNpbTogR2FtZVNpbTtcbiAgcHJpdmF0ZSBhdWRpbzogU3R1ZGlvQXVkaW87XG5cbiAgLy8gQ29udGFpbmVyc1xuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGNvbnNvbGVEZWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnNvbGUtZGVjaycpITtcbiAgcHJpdmF0ZSB0aXRsZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW1vZGFsJykhO1xuICBwcml2YXRlIHVwZ3JhZGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLW1vZGFsJykhO1xuICBwcml2YXRlIHN1bW1hcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGhlY2tsZXJNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZWNrbGVyLW1vZGFsJykhO1xuICBwcml2YXRlIHNlZ21lbnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VnbWVudC1iYW5uZXInKSE7XG5cbiAgLy8gSFVEIGZpZWxkc1xuICBwcml2YXRlIGh1ZFJvb21QaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb29tLXBpbGwnKSE7XG4gIHByaXZhdGUgaHVkUm9vbU5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvb20tbmFtZScpITtcbiAgcHJpdmF0ZSBodWRSb29tU2VnbWVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vbS1zZWdtZW50JykhO1xuICBwcml2YXRlIGh1ZFRpbWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10aW1lcicpITtcbiAgcHJpdmF0ZSBodWRTdHJlYWsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0cmVhaycpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgaHVkUHAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBwJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG5cbiAgLy8gR2F1Z2VzXG4gIHByaXZhdGUgY2FyZEVuZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLWVuZ2FnZW1lbnQnKSE7XG4gIHByaXZhdGUgY2FyZENvbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1jb21wcmVoZW5zaW9uJykhO1xuICBwcml2YXRlIHZhbEVuZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZW5nYWdlbWVudCcpITtcbiAgcHJpdmF0ZSB2YWxDb21wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1jb21wcmVoZW5zaW9uJykhO1xuICBwcml2YXRlIGRlbHRhRW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlbHRhLWVuZ2FnZW1lbnQnKSE7XG4gIHByaXZhdGUgZGVsdGFDb21wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlbHRhLWNvbXByZWhlbnNpb24nKSE7XG4gIHByaXZhdGUgZmlsbEVuZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaWxsLWVuZ2FnZW1lbnQnKSE7XG4gIHByaXZhdGUgZmlsbENvbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmlsbC1jb21wcmVoZW5zaW9uJykhO1xuICBwcml2YXRlIHN0YXR1c1BpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1zdGF0dXMtcGlsbCcpITtcbiAgcHJpdmF0ZSBzdGF0dXNCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtYmFkZ2UnKSE7XG4gIHByaXZhdGUgc3RhdHVzU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy1zdWInKSE7XG5cbiAgLy8gSGVja2xlciBlbGVtZW50c1xuICBwcml2YXRlIGhlY2tsZXJUaW1lclRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGVja2xlci10aW1lci10ZXh0JykhO1xuICBwcml2YXRlIGhlY2tsZXJUaW1lckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGVja2xlci10aW1lci1maWxsJykhO1xuICBwcml2YXRlIGhlY2tsZXJRdWVzdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZWNrbGVyLXF1ZXN0aW9uJykhO1xuICBwcml2YXRlIGhlY2tsZXJDaG9pY2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hlY2tsZXItY2hvaWNlcycpITtcbiAgcHJpdmF0ZSByZW5kZXJlZEhlY2tsZXJJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gTW9kYWxzXG4gIHByaXZhdGUgdGl0bGVIaWdoc2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtaGlnaHNjb3JlJykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1rZXlub3RlJykhO1xuICBwcml2YXRlIGJ0bk5leHRSb29tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LXJvb20nKSE7XG4gIHByaXZhdGUgYnRuUGxheUFnYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJykhO1xuXG4gIHByaXZhdGUgZGlhbEJ1dHRvbnMgPSBuZXcgTWFwPHN0cmluZywgSFRNTEJ1dHRvbkVsZW1lbnQ+KCk7XG4gIHByaXZhdGUgZGlhbFNpZ25hbHMgPSBuZXcgTWFwPERpYWxLZXksIEhUTUxFbGVtZW50PigpO1xuICBwcml2YXRlIGxhc3RTY3JlZW4gPSAnJztcblxuICBjb25zdHJ1Y3RvcihzaW06IEdhbWVTaW0sIGF1ZGlvOiBTdHVkaW9BdWRpbykge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcblxuICAgIHRoaXMuYnVpbGRDb25zb2xlRGVjaygpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIHRoaXMucmVuZGVyKHRoaXMuc2ltLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENvbnNvbGVEZWNrKCk6IHZvaWQge1xuICAgIHRoaXMuY29uc29sZURlY2suaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjYXQgb2YgRElBTF9DQVRFR09SSUVTKSB7XG4gICAgICBjb25zdCBtb2QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIG1vZC5jbGFzc05hbWUgPSAnZGlhbC1tb2R1bGUnO1xuXG4gICAgICBjb25zdCBoZWFkZXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGhlYWRlci5jbGFzc05hbWUgPSAnZGlhbC1oZWFkZXInO1xuXG4gICAgICBjb25zdCB0aXRsZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHRpdGxlLmNsYXNzTmFtZSA9ICdkaWFsLXRpdGxlJztcbiAgICAgIHRpdGxlLnRleHRDb250ZW50ID0gY2F0LnRpdGxlO1xuXG4gICAgICBjb25zdCBzaWcgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBzaWcuY2xhc3NOYW1lID0gJ2RpYWwtc2lnbmFsJztcbiAgICAgIHNpZy50ZXh0Q29udGVudCA9ICdUVU5JTkcnO1xuICAgICAgdGhpcy5kaWFsU2lnbmFscy5zZXQoY2F0LmtleSwgc2lnKTtcblxuICAgICAgaGVhZGVyLmFwcGVuZCh0aXRsZSwgc2lnKTtcbiAgICAgIG1vZC5hcHBlbmRDaGlsZChoZWFkZXIpO1xuXG4gICAgICBjb25zdCBvcHRzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBvcHRzLmNsYXNzTmFtZSA9ICdkaWFsLW9wdGlvbnMnO1xuXG4gICAgICBmb3IgKGNvbnN0IG9wdCBvZiBjYXQub3B0aW9ucykge1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdkaWFsLWJ0bic7XG4gICAgICAgIGJ0bi5kYXRhc2V0LmRpYWwgPSBjYXQua2V5O1xuICAgICAgICBidG4uZGF0YXNldC52YWx1ZSA9IG9wdC5pZDtcbiAgICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3Bhbj4ke29wdC5sYWJlbH08L3NwYW4+PHNwYW4gY2xhc3M9XCJkaWFsLWxlZFwiPjwvc3Bhbj5gO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuc2ltLnNldERpYWwoY2F0LmtleSwgb3B0LmlkKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuZGlhbEJ1dHRvbnMuc2V0KGAke2NhdC5rZXl9OiR7b3B0LmlkfWAsIGJ0bik7XG4gICAgICAgIG9wdHMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH1cblxuICAgICAgbW9kLmFwcGVuZENoaWxkKG9wdHMpO1xuICAgICAgdGhpcy5jb25zb2xlRGVjay5hcHBlbmRDaGlsZChtb2QpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RGlhbENsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5zdGFydFRvdXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV4dFJvb20uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlEaWFsQ2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLmFkdmFuY2VGcm9tVXBncmFkZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QbGF5QWdhaW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlEaWFsQ2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0VG91cigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGV2KSA9PiB7XG4gICAgICBpZiAoZXYucmVwZWF0KSByZXR1cm47XG4gICAgICBjb25zdCBrZXkgPSBldi5rZXkudG9Mb3dlckNhc2UoKTtcbiAgICAgIGlmIChrZXkgPT09ICdtJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGtleSA9PT0gJ2VudGVyJyB8fCBrZXkgPT09ICcgJykpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNpbS5zdGFydFRvdXIoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuc2ltLmFjdGl2ZUhlY2tsZXIpIHtcbiAgICAgICAgaWYgKGtleSA9PT0gJzEnIHx8IGtleSA9PT0gJzInIHx8IGtleSA9PT0gJzMnKSB7XG4gICAgICAgICAgdGhpcy5zaW0ucmVzb2x2ZUhlY2tsZXIoTnVtYmVyKGtleSkgLSAxKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3NuYXBzaG90JywgKHNuYXApID0+IHRoaXMucmVuZGVyKHNuYXApKTtcbiAgICB0aGlzLnNpbS5vbignZGlhbENoYW5nZWQnLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlEaWFsQ2xpY2soKSk7XG4gICAgdGhpcy5zaW0ub24oJ2dyZWVuWm9uZUVudGVyZWQnLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlHcmVlbkxvY2soKSk7XG4gICAgdGhpcy5zaW0ub24oJ2Ryb3dzeUFsZXJ0JywgKCkgPT4gdGhpcy5hdWRpby5wbGF5RHJvd3N5V2FybmluZygpKTtcbiAgICB0aGlzLnNpbS5vbignaGVja2xlclRyaWdnZXJlZCcsICgpID0+IHRoaXMuYXVkaW8ucGxheUhlY2tsZXJBbGVydCgpKTtcbiAgICB0aGlzLnNpbS5vbignaGVja2xlclJlc29sdmVkJywgKHF1YWxpdHkpID0+IHtcbiAgICAgIGlmIChxdWFsaXR5ID09PSAnYmVzdCcpIHRoaXMuYXVkaW8ucGxheUFwcGxhdXNlKCk7XG4gICAgICBlbHNlIGlmIChxdWFsaXR5ID09PSAnb2snKSB0aGlzLmF1ZGlvLnBsYXlEaWFsQ2xpY2soKTtcbiAgICAgIGVsc2UgdGhpcy5hdWRpby5wbGF5TWlzcygpO1xuICAgIH0pO1xuICAgIHRoaXMuc2ltLm9uKCd1cGdyYWRlUHVyY2hhc2VkJywgKCkgPT4gdGhpcy5hdWRpby5wbGF5VXBncmFkZUJ1eSgpKTtcbiAgICB0aGlzLnNpbS5vbigncm91bmRDb21wbGV0ZScsICgpID0+IHRoaXMuYXVkaW8ucGxheUFwcGxhdXNlKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5idG5NdXRlLmlubmVySFRNTCA9IG11dGVkXG4gICAgICA/ICc8c3ZnIHdpZHRoPVwiMThcIiBoZWlnaHQ9XCIxOFwiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiLz48bGluZSB4MT1cIjIzXCIgeTE9XCI5XCIgeDI9XCIxN1wiIHkyPVwiMTVcIi8+PGxpbmUgeDE9XCIxN1wiIHkxPVwiOVwiIHgyPVwiMjNcIiB5Mj1cIjE1XCIvPjwvc3ZnPidcbiAgICAgIDogJzxzdmcgd2lkdGg9XCIxOFwiIGhlaWdodD1cIjE4XCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCI+PHBvbHlnb24gcG9pbnRzPVwiMTEgNSA2IDkgMiA5IDIgMTUgNiAxNSAxMSAxOSAxMSA1XCIvPjxwYXRoIGQ9XCJNMTUuNTQgOC40NmE1IDUgMCAwIDEgMCA3LjA3XCIvPjxwYXRoIGQ9XCJNMTkuMDcgNC45M2ExMCAxMCAwIDAgMSAwIDE0LjE0XCIvPjwvc3ZnPic7XG4gICAgdGhpcy5idG5NdXRlLnRpdGxlID0gbXV0ZWQgPyAnVW5tdXRlIEF1ZGlvIChNKScgOiAnTXV0ZSBBdWRpbyAoTSknO1xuICB9XG5cbiAgcmVuZGVyKHNuYXA6IEdhbWVTbmFwc2hvdCk6IHZvaWQge1xuICAgIC8vIFRvZ2dsZSBtYWpvciBzY3JlZW5zXG4gICAgY29uc3QgaXNUaXRsZSA9IHNuYXAuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIGNvbnN0IGlzUGxheWluZyA9IHNuYXAuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgY29uc3QgaXNVcGdyYWRlID0gc25hcC5zY3JlZW4gPT09ICd1cGdyYWRlJztcbiAgICBjb25zdCBpc0dhbWVPdmVyID0gc25hcC5zY3JlZW4gPT09ICdnYW1lb3Zlcic7XG5cbiAgICB0aGlzLnRpdGxlTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIHRoaXMuY29uc29sZURlY2suY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyk7XG4gICAgdGhpcy51cGdyYWRlTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVXBncmFkZSk7XG4gICAgdGhpcy5zdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzR2FtZU92ZXIpO1xuXG4gICAgaWYgKGlzVGl0bGUpIHtcbiAgICAgIHRoaXMudGl0bGVIaWdoc2NvcmUudGV4dENvbnRlbnQgPVxuICAgICAgICBzbmFwLmhpZ2hTY29yZSA+IDAgPyBgQkVTVCBUT1VSIFNDT1JFOiAke3NuYXAuaGlnaFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9YCA6ICcnO1xuICAgIH1cblxuICAgIGlmIChpc1VwZ3JhZGUgJiYgdGhpcy5sYXN0U2NyZWVuICE9PSAndXBncmFkZScpIHtcbiAgICAgIHRoaXMucmVuZGVyVXBncmFkZVNjcmVlbihzbmFwKTtcbiAgICB9IGVsc2UgaWYgKGlzVXBncmFkZSkge1xuICAgICAgdGhpcy5yZWZyZXNoVXBncmFkZUJ1dHRvbnMoc25hcCk7XG4gICAgfVxuXG4gICAgaWYgKGlzR2FtZU92ZXIgJiYgdGhpcy5sYXN0U2NyZWVuICE9PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLnJlbmRlclN1bW1hcnlTY3JlZW4oc25hcCk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXN0U2NyZWVuID0gc25hcC5zY3JlZW47XG5cbiAgICBpZiAoIWlzUGxheWluZykge1xuICAgICAgdGhpcy5oZWNrbGVyTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNlZ21lbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlbmRlcmVkSGVja2xlcklkID0gbnVsbDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgdG9wIEhVRCB0ZWxlbWV0cnlcbiAgICB0aGlzLmh1ZFJvb21QaWxsLnRleHRDb250ZW50ID0gYFJPT00gJHtzbmFwLnJvb21JbmRleCArIDF9LyR7Uk9PTVMubGVuZ3RofWA7XG4gICAgdGhpcy5odWRSb29tTmFtZS50ZXh0Q29udGVudCA9IHNuYXAucm9vbU5hbWU7XG4gICAgdGhpcy5odWRSb29tU2VnbWVudC50ZXh0Q29udGVudCA9IGBTZWdtZW50ICR7c25hcC5zZWdtZW50SW5kZXggKyAxfS80IFx1MDBCNyAke3NuYXAuc2VnbWVudE5hbWV9YDtcblxuICAgIGNvbnN0IHNlY3MgPSBNYXRoLmNlaWwoc25hcC50aW1lUmVtYWluaW5nKTtcbiAgICBjb25zdCBtbSA9IFN0cmluZyhNYXRoLmZsb29yKHNlY3MgLyA2MCkpLnBhZFN0YXJ0KDIsICcwJyk7XG4gICAgY29uc3Qgc3MgPSBTdHJpbmcoc2VjcyAlIDYwKS5wYWRTdGFydCgyLCAnMCcpO1xuICAgIHRoaXMuaHVkVGltZXIudGV4dENvbnRlbnQgPSBgJHttbX06JHtzc31gO1xuICAgIHRoaXMuaHVkVGltZXIuY2xhc3NOYW1lID0gYG1ldHJpYy12YWwgJHtzZWNzIDw9IDggPyAncm9zZScgOiAnY3lhbid9YDtcblxuICAgIHRoaXMuaHVkU3RyZWFrLnRleHRDb250ZW50ID0gYCR7c25hcC5zdHJlYWtNdWx0aXBsaWVyLnRvRml4ZWQoMSl9XHUwMEQ3YDtcbiAgICB0aGlzLmh1ZFN0cmVhay5jbGFzc05hbWUgPSBgbWV0cmljLXZhbCAke3NuYXAuaW5HcmVlblpvbmUgPyAnZ3JlZW4nIDogJyd9YDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gc25hcC5zY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgIHRoaXMuaHVkUHAudGV4dENvbnRlbnQgPSBgJHtzbmFwLnByZXNlbnRhdGlvblBvaW50c30gUFBgO1xuXG4gICAgLy8gVXBkYXRlIEdhdWdlc1xuICAgIHRoaXMudXBkYXRlR2F1Z2UoXG4gICAgICBzbmFwLmVuZ2FnZW1lbnQsXG4gICAgICBzbmFwLmVuZ0RlbHRhLFxuICAgICAgdGhpcy5jYXJkRW5nLFxuICAgICAgdGhpcy52YWxFbmcsXG4gICAgICB0aGlzLmRlbHRhRW5nLFxuICAgICAgdGhpcy5maWxsRW5nLFxuICAgICAgZmFsc2VcbiAgICApO1xuICAgIHRoaXMudXBkYXRlR2F1Z2UoXG4gICAgICBzbmFwLmNvbXByZWhlbnNpb24sXG4gICAgICBzbmFwLmNvbXBEZWx0YSxcbiAgICAgIHRoaXMuY2FyZENvbXAsXG4gICAgICB0aGlzLnZhbENvbXAsXG4gICAgICB0aGlzLmRlbHRhQ29tcCxcbiAgICAgIHRoaXMuZmlsbENvbXAsXG4gICAgICBzbmFwLmlzRHJvd3N5XG4gICAgKTtcblxuICAgIC8vIFN0YXR1cyBwaWxsXG4gICAgdGhpcy5zdGF0dXNQaWxsLmNsYXNzTGlzdC5yZW1vdmUoJ2dyZWVuLWxvY2snLCAnZHJvd3N5LWFsZXJ0Jyk7XG4gICAgaWYgKHNuYXAuaW5HcmVlblpvbmUpIHtcbiAgICAgIHRoaXMuc3RhdHVzUGlsbC5jbGFzc0xpc3QuYWRkKCdncmVlbi1sb2NrJyk7XG4gICAgICB0aGlzLnN0YXR1c0JhZGdlLnRleHRDb250ZW50ID0gJ0dSRUVOIExPQ0snO1xuICAgICAgdGhpcy5zdGF0dXNTdWIudGV4dENvbnRlbnQgPSBgU3RyZWFrICR7c25hcC5zdHJlYWtNdWx0aXBsaWVyLnRvRml4ZWQoMSl9XHUwMEQ3IGFjdGl2ZWA7XG4gICAgfSBlbHNlIGlmIChzbmFwLmlzRHJvd3N5KSB7XG4gICAgICB0aGlzLnN0YXR1c1BpbGwuY2xhc3NMaXN0LmFkZCgnZHJvd3N5LWFsZXJ0Jyk7XG4gICAgICB0aGlzLnN0YXR1c0JhZGdlLnRleHRDb250ZW50ID0gYCR7c25hcC5zbGVlcHlTZWF0c30gU0xFRVBJTkdgO1xuICAgICAgdGhpcy5zdGF0dXNTdWIudGV4dENvbnRlbnQgPSAnUmFpc2UgQ29tcHJlaGVuc2lvbiEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXR1c0JhZGdlLnRleHRDb250ZW50ID0gJ0NBTElCUkFUSU5HJztcbiAgICAgIHRoaXMuc3RhdHVzU3ViLnRleHRDb250ZW50ID0gYFRhcmdldCBib3RoIFx1MjI2NSAke0dSRUVOX1pPTkVfTUlOfSVgO1xuICAgIH1cblxuICAgIC8vIFNlZ21lbnQgLyBmZWVkYmFjayBiYW5uZXJcbiAgICBpZiAoc25hcC5iYW5uZXJUZXh0ICYmICFzbmFwLmFjdGl2ZUhlY2tsZXIpIHtcbiAgICAgIHRoaXMuc2VnbWVudEJhbm5lci50ZXh0Q29udGVudCA9IHNuYXAuYmFubmVyVGV4dDtcbiAgICAgIHRoaXMuc2VnbWVudEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZWdtZW50QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIEhlY2tsZXIgcG9wdXBcbiAgICBpZiAoc25hcC5hY3RpdmVIZWNrbGVyKSB7XG4gICAgICB0aGlzLmhlY2tsZXJNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaGVja2xlclRpbWVyVGV4dC50ZXh0Q29udGVudCA9IGAke3NuYXAuYWN0aXZlSGVja2xlci50aW1lUmVtYWluaW5nLnRvRml4ZWQoMSl9c2A7XG4gICAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCAoc25hcC5hY3RpdmVIZWNrbGVyLnRpbWVSZW1haW5pbmcgLyBzbmFwLmFjdGl2ZUhlY2tsZXIubWF4VGltZSkgKiAxMDApO1xuICAgICAgdGhpcy5oZWNrbGVyVGltZXJGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuXG4gICAgICBpZiAodGhpcy5yZW5kZXJlZEhlY2tsZXJJZCAhPT0gc25hcC5hY3RpdmVIZWNrbGVyLmRlZi5pZCkge1xuICAgICAgICB0aGlzLnJlbmRlcmVkSGVja2xlcklkID0gc25hcC5hY3RpdmVIZWNrbGVyLmRlZi5pZDtcbiAgICAgICAgdGhpcy5oZWNrbGVyUXVlc3Rpb24udGV4dENvbnRlbnQgPSBgJHtzbmFwLmFjdGl2ZUhlY2tsZXIuZGVmLnNwZWFrZXJ9OiAke3NuYXAuYWN0aXZlSGVja2xlci5kZWYucXVlc3Rpb259YDtcbiAgICAgICAgdGhpcy5oZWNrbGVyQ2hvaWNlcy5pbm5lckhUTUwgPSAnJztcbiAgICAgICAgc25hcC5hY3RpdmVIZWNrbGVyLmRlZi5jaG9pY2VzLmZvckVhY2goKGNob2ljZSwgaWR4KSA9PiB7XG4gICAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgICBidG4uY2xhc3NOYW1lID0gJ2hlY2tsZXItY2hvaWNlLWJ0bic7XG4gICAgICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImNob2ljZS1rZXlcIj4ke2lkeCArIDF9PC9zcGFuPjxzcGFuPiR7Y2hvaWNlLnRleHR9PC9zcGFuPmA7XG4gICAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgICAgdGhpcy5zaW0ucmVzb2x2ZUhlY2tsZXIoaWR4KTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICB0aGlzLmhlY2tsZXJDaG9pY2VzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhlY2tsZXJNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucmVuZGVyZWRIZWNrbGVySWQgPSBudWxsO1xuICAgIH1cblxuICAgIC8vIFN5bmMgYWN0aXZlIGRpYWwgYnV0dG9ucyBhbmQgbGl2ZSBzaWduYWwgYmFkZ2VzXG4gICAgZm9yIChjb25zdCBjYXQgb2YgRElBTF9DQVRFR09SSUVTKSB7XG4gICAgICBjb25zdCBjdXJyZW50VmFsID0gc25hcC5kaWFsc1tjYXQua2V5XTtcbiAgICAgIGNvbnN0IGZiID0gc25hcC5kaWFsRmVlZGJhY2tbY2F0LmtleV07XG4gICAgICBjb25zdCBzaWdFbCA9IHRoaXMuZGlhbFNpZ25hbHMuZ2V0KGNhdC5rZXkpO1xuICAgICAgaWYgKHNpZ0VsKSB7XG4gICAgICAgIHNpZ0VsLmNsYXNzTmFtZSA9IGBkaWFsLXNpZ25hbCAke2ZifWA7XG4gICAgICAgIHNpZ0VsLnRleHRDb250ZW50ID0gZmIgPT09ICdnb29kJyA/ICdNQVRDSCcgOiBmYiA9PT0gJ3dhcm4nID8gJ09LJyA6ICdDTEFTSCc7XG4gICAgICB9XG4gICAgICBmb3IgKGNvbnN0IG9wdCBvZiBjYXQub3B0aW9ucykge1xuICAgICAgICBjb25zdCBidG4gPSB0aGlzLmRpYWxCdXR0b25zLmdldChgJHtjYXQua2V5fToke29wdC5pZH1gKTtcbiAgICAgICAgaWYgKGJ0bikge1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBjdXJyZW50VmFsID09PSBvcHQuaWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVHYXVnZShcbiAgICB2YWw6IG51bWJlcixcbiAgICBkZWx0YTogbnVtYmVyLFxuICAgIGNhcmQ6IEhUTUxFbGVtZW50LFxuICAgIHZhbEVsOiBIVE1MRWxlbWVudCxcbiAgICBkZWx0YUVsOiBIVE1MRWxlbWVudCxcbiAgICBmaWxsRWw6IEhUTUxFbGVtZW50LFxuICAgIGlzRGFuZ2VyOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJvdW5kZWQgPSBNYXRoLnJvdW5kKHZhbCk7XG4gICAgdmFsRWwudGV4dENvbnRlbnQgPSBgJHtyb3VuZGVkfSVgO1xuICAgIGZpbGxFbC5zdHlsZS53aWR0aCA9IGAke3JvdW5kZWR9JWA7XG5cbiAgICBjb25zdCBpbkdyZWVuID0gdmFsID49IEdSRUVOX1pPTkVfTUlOO1xuICAgIGNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnaW4tZ3JlZW4nLCBpbkdyZWVuKTtcbiAgICBjYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2luLWRhbmdlcicsIGlzRGFuZ2VyKTtcblxuICAgIGZpbGxFbC5jbGFzc05hbWUgPSAnZ2F1Z2UtZmlsbCc7XG4gICAgaWYgKGluR3JlZW4pIGZpbGxFbC5jbGFzc0xpc3QuYWRkKCdncmVlbicpO1xuICAgIGVsc2UgaWYgKGlzRGFuZ2VyIHx8IHZhbCA8IDQwKSBmaWxsRWwuY2xhc3NMaXN0LmFkZCgncm9zZScpO1xuICAgIGVsc2UgaWYgKHZhbCA8IDU1KSBmaWxsRWwuY2xhc3NMaXN0LmFkZCgnYW1iZXInKTtcblxuICAgIGlmIChkZWx0YSA+IDEuMikge1xuICAgICAgZGVsdGFFbC50ZXh0Q29udGVudCA9ICdcdTI1QjInO1xuICAgICAgZGVsdGFFbC5zdHlsZS5jb2xvciA9ICcjMzRkMzk5JztcbiAgICB9IGVsc2UgaWYgKGRlbHRhIDwgLTEuMikge1xuICAgICAgZGVsdGFFbC50ZXh0Q29udGVudCA9ICdcdTI1QkMnO1xuICAgICAgZGVsdGFFbC5zdHlsZS5jb2xvciA9ICcjZmI3MTg1JztcbiAgICB9IGVsc2Uge1xuICAgICAgZGVsdGFFbC50ZXh0Q29udGVudCA9ICdcdTIwMjInO1xuICAgICAgZGVsdGFFbC5zdHlsZS5jb2xvciA9ICcjOTRhM2I4JztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclVwZ3JhZGVTY3JlZW4oc25hcDogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgbGFzdFJlczogUm9vbVJlc3VsdCB8IHVuZGVmaW5lZCA9IHNuYXAucm9vbVJlc3VsdHNbc25hcC5yb29tUmVzdWx0cy5sZW5ndGggLSAxXTtcbiAgICBjb25zdCBuZXh0Um9vbSA9IFJPT01TW3NuYXAucm9vbUluZGV4ICsgMV07XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1leWVicm93JykhLnRleHRDb250ZW50ID0gYFJPT00gJHtzbmFwLnJvb21JbmRleCArIDF9LzMgQ09NUExFVEUgXHUwMEI3IEdSRUVOUk9PTSBQUkVQYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1oZWFkaW5nJykhLnRleHRDb250ZW50ID0gbGFzdFJlc1xuICAgICAgPyBgJHtsYXN0UmVzLnJvb21OYW1lLnRvVXBwZXJDYXNlKCl9IFx1MjAxNCBHUkFERSAke2xhc3RSZXMuZ3JhZGV9YFxuICAgICAgOiAnUk9PTSBDT01QTEVURSc7XG5cbiAgICBjb25zdCBzdGF0c0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLXN0YXRzLWJhcicpITtcbiAgICBzdGF0c0Jhci5pbm5lckhUTUwgPSBsYXN0UmVzXG4gICAgICA/IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdGlsZVwiPjxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtbGFiZWxcIj5Sb29tIFNjb3JlPC9kaXY+PGRpdiBjbGFzcz1cInN0YXQtdGlsZS12YWxcIiBzdHlsZT1cImNvbG9yOiMzOGJkZjhcIj4ke2xhc3RSZXMuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKX08L2Rpdj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdGlsZVwiPjxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtbGFiZWxcIj5HcmVlbiBab25lPC9kaXY+PGRpdiBjbGFzcz1cInN0YXQtdGlsZS12YWxcIiBzdHlsZT1cImNvbG9yOiMzNGQzOTlcIj4ke01hdGgucm91bmQobGFzdFJlcy5ncmVlblJhdGlvICogMTAwKX0lPC9kaXY+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGVcIj48ZGl2IGNsYXNzPVwic3RhdC10aWxlLWxhYmVsXCI+U2xlZXB5IFBlbmFsdHk8L2Rpdj48ZGl2IGNsYXNzPVwic3RhdC10aWxlLXZhbFwiIHN0eWxlPVwiY29sb3I6I2ZiNzE4NVwiPi0ke2xhc3RSZXMuc2xlZXB5UGVuYWx0eX08L2Rpdj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdGlsZVwiPjxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtbGFiZWxcIj5FYXJuZWQ8L2Rpdj48ZGl2IGNsYXNzPVwic3RhdC10aWxlLXZhbFwiIHN0eWxlPVwiY29sb3I6I2ZiYmYyNFwiPiske2xhc3RSZXMucHBFYXJuZWR9IFBQPC9kaXY+PC9kaXY+XG4gICAgICBgXG4gICAgICA6ICcnO1xuXG4gICAgY29uc3QgZ3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLWdyaWQnKSE7XG4gICAgZ3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHVwZyBvZiBVUEdSQURFUykge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAndXBncmFkZS1jYXJkJztcbiAgICAgIGNhcmQuZGF0YXNldC51cGdyYWRlSWQgPSB1cGcuaWQ7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1uYW1lXCI+JHt1cGcubmFtZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1kZXNjXCI+JHt1cGcuZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwidXBncmFkZS1idXktYnRuXCIgdHlwZT1cImJ1dHRvblwiIGRhdGEtYnV5PVwiJHt1cGcuaWR9XCI+JHt1cGcuY29zdH0gUFA8L2J1dHRvbj5cbiAgICAgIGA7XG4gICAgICBjb25zdCBidXlCdG4gPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoJ2J1dHRvbicpITtcbiAgICAgIGJ1eUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zaW0uYnV5VXBncmFkZSh1cGcuaWQpO1xuICAgICAgfSk7XG4gICAgICBncmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIHRoaXMucmVmcmVzaFVwZ3JhZGVCdXR0b25zKHNuYXApO1xuXG4gICAgY29uc3QgYnJpZWYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbmV4dC1yb29tLWJyaWVmJykhO1xuICAgIGlmIChuZXh0Um9vbSkge1xuICAgICAgYnJpZWYuaW5uZXJIVE1MID0gYDxzdHJvbmc+TkVYVCBVUCBcdTIwMTQgJHtuZXh0Um9vbS5uYW1lfTo8L3N0cm9uZz4gJHtuZXh0Um9vbS5icmllZmluZ31gO1xuICAgICAgdGhpcy5idG5OZXh0Um9vbS50ZXh0Q29udGVudCA9IGBUYWtlIFN0YWdlOiAke25leHRSb29tLnNob3J0TmFtZX0gXHUyMTkyYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hVcGdyYWRlQnV0dG9ucyhzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1wcC1iYWxhbmNlJykhLnRleHRDb250ZW50ID0gYCR7c25hcC5wcmVzZW50YXRpb25Qb2ludHN9IFBQIEF2YWlsYWJsZWA7XG4gICAgZm9yIChjb25zdCB1cGcgb2YgVVBHUkFERVMpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGAudXBncmFkZS1jYXJkW2RhdGEtdXBncmFkZS1pZD1cIiR7dXBnLmlkfVwiXWApO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcihgYnV0dG9uW2RhdGEtYnV5PVwiJHt1cGcuaWR9XCJdYCkgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKCFjYXJkIHx8ICFidG4pIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgb3duZWQgPSBzbmFwLnVwZ3JhZGVzW3VwZy5pZF07XG4gICAgICBjYXJkLmNsYXNzTGlzdC50b2dnbGUoJ293bmVkJywgb3duZWQpO1xuICAgICAgaWYgKG93bmVkKSB7XG4gICAgICAgIGJ0bi50ZXh0Q29udGVudCA9ICdJTlNUQUxMRUQgXHUyNzEzJztcbiAgICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGBVTkxPQ0sgXHUwMEI3ICR7dXBnLmNvc3R9IFBQYDtcbiAgICAgICAgYnRuLmRpc2FibGVkID0gc25hcC5wcmVzZW50YXRpb25Qb2ludHMgPCB1cGcuY29zdDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN1bW1hcnlTY3JlZW4oc25hcDogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgdG90YWxHcmVlbiA9XG4gICAgICBzbmFwLnJvb21SZXN1bHRzLnJlZHVjZSgoYWNjLCByKSA9PiBhY2MgKyByLmdyZWVuUmF0aW8sIDApIC8gTWF0aC5tYXgoMSwgc25hcC5yb29tUmVzdWx0cy5sZW5ndGgpO1xuICAgIGNvbnN0IHRvdGFsSGVja2xlcnMgPSBzbmFwLnJvb21SZXN1bHRzLnJlZHVjZSgoYWNjLCByKSA9PiBhY2MgKyByLmhlY2tsZXJzV29uLCAwKTtcbiAgICBjb25zdCB0b3RhbFNsZWVweSA9IHNuYXAucm9vbVJlc3VsdHMucmVkdWNlKChhY2MsIHIpID0+IGFjYyArIHIuc2xlZXB5UGVuYWx0eSwgMCk7XG5cbiAgICBsZXQgdG91clJhbmsgPSAnQic7XG4gICAgaWYgKHRvdGFsR3JlZW4gPj0gMC43ICYmIHRvdGFsU2xlZXB5IDwgMTUwKSB0b3VyUmFuayA9ICdTJztcbiAgICBlbHNlIGlmICh0b3RhbEdyZWVuID49IDAuNTUpIHRvdXJSYW5rID0gJ0EnO1xuICAgIGVsc2UgaWYgKHRvdGFsR3JlZW4gPCAwLjMyKSB0b3VyUmFuayA9ICdDJztcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWhlYWRpbmcnKSEudGV4dENvbnRlbnQgPSBgVE9VUiBSQU5LOiAke3RvdXJSYW5rfWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3RhdHMtYmFyJykhLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGVcIj48ZGl2IGNsYXNzPVwic3RhdC10aWxlLWxhYmVsXCI+VG90YWwgU2NvcmU8L2Rpdj48ZGl2IGNsYXNzPVwic3RhdC10aWxlLXZhbFwiIHN0eWxlPVwiY29sb3I6IzM4YmRmOFwiPiR7c25hcC5zY29yZS50b0xvY2FsZVN0cmluZygpfTwvZGl2PjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdGlsZVwiPjxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtbGFiZWxcIj5BdmcgR3JlZW48L2Rpdj48ZGl2IGNsYXNzPVwic3RhdC10aWxlLXZhbFwiIHN0eWxlPVwiY29sb3I6IzM0ZDM5OVwiPiR7TWF0aC5yb3VuZCh0b3RhbEdyZWVuICogMTAwKX0lPC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3RhdC10aWxlXCI+PGRpdiBjbGFzcz1cInN0YXQtdGlsZS1sYWJlbFwiPlBpdm90cyBXb248L2Rpdj48ZGl2IGNsYXNzPVwic3RhdC10aWxlLXZhbFwiIHN0eWxlPVwiY29sb3I6I2ZiYmYyNFwiPiR7dG90YWxIZWNrbGVyc308L2Rpdj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGVcIj48ZGl2IGNsYXNzPVwic3RhdC10aWxlLWxhYmVsXCI+U2xlZXB5IExvc3M8L2Rpdj48ZGl2IGNsYXNzPVwic3RhdC10aWxlLXZhbFwiIHN0eWxlPVwiY29sb3I6I2ZiNzE4NVwiPi0ke3RvdGFsU2xlZXB5fTwvZGl2PjwvZGl2PlxuICAgIGA7XG5cbiAgICBjb25zdCBsaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktcm9vbXMtbGlzdCcpITtcbiAgICBsaXN0LmlubmVySFRNTCA9IHNuYXAucm9vbVJlc3VsdHNcbiAgICAgIC5tYXAoXG4gICAgICAgIChyKSA9PiBgXG4gICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1yb29tLXJvd1wiPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxzdHJvbmcgc3R5bGU9XCJmb250LXNpemU6MTVweDtjb2xvcjojZjhmYWZjO1wiPiR7ci5yb29tTmFtZX08L3N0cm9uZz5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEycHg7Y29sb3I6Izk0YTNiODtcIj5HcmVlbiBab25lOiAke01hdGgucm91bmQoci5ncmVlblJhdGlvICogMTAwKX0lIFx1MDBCNyBQZWFrIFN0cmVhazogJHtyLnBlYWtTdHJlYWsudG9GaXhlZCgxKX1cdTAwRDcgXHUwMEI3IFNsZWVweSBQZW5hbHR5OiAtJHtyLnNsZWVweVBlbmFsdHl9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6MTRweDtcIj5cbiAgICAgICAgICA8c3BhbiBzdHlsZT1cImZvbnQtZmFtaWx5OnZhcigtLWZvbnQtbW9ubyk7Zm9udC1zaXplOjE2cHg7Y29sb3I6IzM4YmRmODtmb250LXdlaWdodDo3MDA7XCI+JHtyLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3VtbWFyeS1ncmFkZVwiPiR7ci5ncmFkZX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+YFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktaGlnaHNjb3JlLW5vdGUnKSEudGV4dENvbnRlbnQgPVxuICAgICAgYFBFUlNPTkFMIEJFU1Q6ICR7c25hcC5oaWdoU2NvcmUudG9Mb2NhbGVTdHJpbmcoKX0gUFRTYDtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FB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RCxXQUFXLEtBQUs7QUFBQSxVQUNoQixZQUFZLEtBQUssTUFBTSxLQUFLLFVBQVU7QUFBQSxVQUN0QyxlQUFlLEtBQUssTUFBTSxLQUFLLGFBQWE7QUFBQSxVQUM1QyxhQUFhLEtBQUs7QUFBQSxVQUNsQixhQUFhLEtBQUs7QUFBQSxVQUNsQixRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLFFBQ3ZCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFDQSxXQUFHLE9BQU8sSUFBSSxZQUFZLENBQUM7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksU0FBUztBQUFBLE1BQ2Y7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLFNBQVM7QUFBQSxNQUNmO0FBQUEsTUFDQSxZQUFZO0FBQ1YsWUFBSSxVQUFVO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFFBQVEsS0FBYyxPQUFlO0FBQ25DLFlBQUksUUFBUSxLQUFLLEtBQUs7QUFBQSxNQUN4QjtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFBQSxFQUNoQjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
