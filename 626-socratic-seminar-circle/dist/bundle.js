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
  var AUDIO_TRACKS = {
    bgm: "assets/audio/seminar_bgm.mp3",
    card_select: "assets/audio/sfx_card_select.wav",
    idea_link: "assets/audio/sfx_idea_link.wav",
    deep_insight: "assets/audio/sfx_deep_insight.wav",
    shallow_nudge: "assets/audio/sfx_shallow_nudge.wav",
    curveball: "assets/audio/sfx_curveball.wav",
    milestone: "assets/audio/sfx_milestone.wav"
  };
  var SeminarAudio = class {
    manager;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "socratic_seminar_muted",
        defaultSfxMinGapMs: 45
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.loaded && !this.loadingPromise) {
        this.loadingPromise = this.manager.load(AUDIO_TRACKS).then(() => {
          this.loaded = true;
          if (!this.bgmStarted && !this.manager.isMuted()) {
            this.bgmStarted = true;
            this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
          }
        }).catch(() => {
        });
      } else if (this.loaded && !this.bgmStarted && !this.manager.isMuted()) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 500 });
      }
    }
    playSfx(key, volume = 0.75) {
      if (!this.loaded || this.manager.isMuted()) return;
      this.manager.playSfx(key, { volume, jitter: 0.03 });
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      if (!muted && this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/data/seminars.ts
  var PEERS = {
    maya: {
      id: "maya",
      name: "Maya",
      role: "Close Reader",
      accentColor: "#a84149",
      spritePath: "assets/sprites/peer_maya.png",
      seatAngleDeg: -148
    },
    devon: {
      id: "devon",
      name: "Devon",
      role: "Civic Debater",
      accentColor: "#36785f",
      spritePath: "assets/sprites/peer_devon.png",
      seatAngleDeg: -32
    },
    priya: {
      id: "priya",
      name: "Priya",
      role: "Ethics Analyst",
      accentColor: "#c98e2c",
      spritePath: "assets/sprites/peer_priya.png",
      seatAngleDeg: 18
    },
    leo: {
      id: "leo",
      name: "Leo",
      role: "Historical Skeptic",
      accentColor: "#3f638d",
      spritePath: "assets/sprites/peer_leo.png",
      seatAngleDeg: 162
    },
    hana: {
      id: "hana",
      name: "Hana",
      role: "Text Synthesizer",
      accentColor: "#2d827e",
      spritePath: "assets/sprites/peer_hana.png",
      seatAngleDeg: -90
    }
  };
  var PEER_ORDER = ["hana", "devon", "priya", "leo", "maya"];
  var MOVE_COLORS = {
    clarify: "#f2c76e",
    evidence: "#6fd4a8",
    assumption: "#f08b78",
    connect: "#6bc5e8",
    nudge: "#d19cf2",
    curveball: "#df8ef7",
    closed: "#8a7e72"
  };
  var SEMINAR_TOPICS = [
    {
      id: "algorithmic-commons",
      badge: "Seminar I",
      title: "The Algorithmic Commons",
      textATitle: "Text A: Civic Charter on Automated Decisions",
      textBTitle: "Text B: Essay on Human Judgment & Mercy",
      conclusionTitle: "Accountable Speed Requires Human Recourse",
      conclusionSummary: 'Your circle moved beyond a binary "tech vs. human" debate to uncover a deeper civic principle: automated systems can widen consistency only when paired with transparent evidence, contested assumptions, and a human right to mercy and appeal.',
      turns: [
        {
          id: "ac-1",
          speakerId: "devon",
          claimQuality: "superficial",
          claimText: `"Honestly, automated grading and city triage are just better. Computers don't get tired or biased, so we should let them run everything."`,
          options: [
            {
              id: "ac-1-curveball",
              category: "curveball",
              label: "Curveball Dilemma",
              prompt: "What if a faultless algorithm denies emergency housing to a family because their crisis doesn't fit any historical data category?",
              depthDelta: 30,
              isBreakthrough: true,
              isSpecial: true,
              responderId: "priya",
              peerResponse: '"That stops me\u2014if an algorithm only recognizes past patterns, then unprecedented human need becomes invisible. Consistency without context can still be unjust."',
              facilitatorFeedback: "High-leverage dilemma! You broke a flat binary claim open with an ethical edge case.",
              transcriptInsight: "Priya reframed efficiency: algorithms replicate historical categories, risking invisibility for unprecedented human need."
            },
            {
              id: "ac-1-evidence",
              category: "evidence",
              label: "Ask for Evidence",
              prompt: "Which section of Text A actually proves that automated rules eliminate bias rather than hiding it inside training data?",
              depthDelta: 24,
              isBreakthrough: true,
              responderId: "maya",
              peerResponse: '"Looking closely at Section 4 of Text A, it only claims speed and uniform scoring\u2014it actually warns that skewed inputs produce skewed outputs."',
              facilitatorFeedback: "Strong textual grounding! Asking for evidence exposed the gap between Devon's claim and Text A.",
              transcriptInsight: "Maya cited Text A \xA74 to distinguish uniform scoring from true neutrality when input data is skewed."
            },
            {
              id: "ac-1-clarify",
              category: "clarify",
              label: "Clarify",
              prompt: 'When you say "better," do you mean faster throughput, fewer human errors, or fairer outcomes for edge cases?',
              depthDelta: 20,
              isBreakthrough: false,
              responderId: "devon",
              peerResponse: `"Fair point\u2014I mostly meant faster and more predictable. I hadn't separated predictability from fairness yet."`,
              facilitatorFeedback: 'Helpful clarification! Separating "predictable" from "fair" sets up deeper analysis.'
            },
            {
              id: "ac-1-closed",
              category: "closed",
              label: "Closed Question",
              prompt: "Wait, don't you think computers make mistakes too, yes or no?",
              depthDelta: 4,
              isBreakthrough: false,
              responderId: "devon",
              peerResponse: '"I mean, sure, sometimes. Everything makes mistakes."',
              facilitatorFeedback: "Dead-end yes/no question: it cornered Devon into a one-word concession instead of opening peer inquiry."
            }
          ]
        },
        {
          id: "ac-2",
          speakerId: "maya",
          claimQuality: "emerging",
          claimText: '"Text A argues that public trust rises when citizens can inspect the exact rubric used to judge them\u2014even if a machine applies it."',
          options: [
            {
              id: "ac-2-assumption",
              category: "assumption",
              label: "Probe Assumption",
              prompt: "What hidden assumption is Text A making about whether ordinary citizens can actually read or contest a complex rubric?",
              depthDelta: 28,
              isBreakthrough: true,
              responderId: "leo",
              peerResponse: `"It assumes transparency equals power! Publishing 400 lines of weighted criteria doesn't help a resident who lacks legal time or technical literacy to challenge it."`,
              facilitatorFeedback: "Breakthrough probe! You surfaced the hidden premise equating visibility with real agency.",
              transcriptInsight: "Leo challenged Text A's premise: publishing a rubric only builds trust if citizens have the capacity to contest it."
            },
            {
              id: "ac-2-connect",
              category: "connect",
              label: "Connect to Text B",
              prompt: "How would the author of Text B respond to the idea that a transparent rubric is enough to earn public trust?",
              depthDelta: 24,
              isBreakthrough: true,
              responderId: "hana",
              peerResponse: '"Text B insists trust comes from being heard, not just scored\u2014a rubric explains a rule, whereas mercy listens to the story behind the exception."',
              facilitatorFeedback: "Rich cross-text synthesis! Hana bridged Text A's procedural clarity with Text B's human dignity.",
              transcriptInsight: "Hana contrasted Text A's procedural transparency with Text B's argument that legitimacy requires being heard."
            },
            {
              id: "ac-2-clarify",
              category: "clarify",
              label: "Clarify",
              prompt: 'Could you define what counts as an "inspectable" rubric versus a black-box score in Text A?',
              depthDelta: 18,
              isBreakthrough: false,
              responderId: "maya",
              peerResponse: '"Text A means weights and thresholds are printed in plain language\u2014not hidden inside proprietary code."',
              facilitatorFeedback: "Clear distinction! Pinning down key terms keeps the seminar rigorous."
            },
            {
              id: "ac-2-closed",
              category: "closed",
              label: "Closed Question",
              prompt: "So do we all agree that Text A is basically right about transparency?",
              depthDelta: 4,
              isBreakthrough: false,
              responderId: "maya",
              peerResponse: '"Yeah, I guess transparency is mostly good."',
              facilitatorFeedback: 'Leading consensus question: asking "do we all agree" shuts down productive disagreement.'
            }
          ]
        },
        {
          id: "ac-3",
          speakerId: "leo",
          claimQuality: "superficial",
          claimText: '"Then we should just ban automated systems in civic life altogether. People got along fine with human committees for centuries."',
          options: [
            {
              id: "ac-3-nudge",
              category: "nudge",
              label: "Gentle Nudge",
              prompt: "Leo, you're pointing to something vital about human accountability\u2014what might a skeptic say about the biases of those past human committees?",
              depthDelta: 28,
              isBreakthrough: true,
              isSpecial: true,
              responderId: "leo",
              peerResponse: '"Okay, fair\u2014historical committees routinely excluded outsiders behind closed doors. Romanticizing the past ignores why reformers wanted standard rules in the first place."',
              facilitatorFeedback: "Masterful gentle nudge! You affirmed Leo's core value while prompting self-revision.",
              transcriptInsight: "Leo revised his absolutism: human committees also harbored opaque bias, explaining why standardized rules emerged."
            },
            {
              id: "ac-3-evidence",
              category: "evidence",
              label: "Ask for Evidence",
              prompt: "What historical or textual evidence from Text B shows human committees actually delivered fairer outcomes without oversight?",
              depthDelta: 24,
              isBreakthrough: true,
              responderId: "priya",
              peerResponse: '"Text B actually concedes that unguided discretion breeds favoritism\u2014it never argues for removing standards, only for keeping an appeals door open."',
              facilitatorFeedback: "Sharp evidence check! Priya showed Text B is far more nuanced than an all-out ban.",
              transcriptInsight: "Priya noted Text B rejects unchecked human discretion too, advocating standards paired with an appeals door."
            },
            {
              id: "ac-3-connect",
              category: "connect",
              label: "Connect to Text B",
              prompt: "If we combine Text A's guardrails with Text B's mercy, what hybrid civic process could we design?",
              depthDelta: 22,
              isBreakthrough: false,
              responderId: "hana",
              peerResponse: `"Maybe software flags routine approvals rapidly, while any denial automatically goes to a human review panel with the applicant's context."`,
              facilitatorFeedback: "Constructive synthesis! Hana began sketching a real-world hybrid institution."
            },
            {
              id: "ac-3-closed",
              category: "closed",
              label: "Closed Question",
              prompt: "Would you really want to wait six months for a paper form?",
              depthDelta: 4,
              isBreakthrough: false,
              responderId: "leo",
              peerResponse: '"No, obviously nobody wants to wait."',
              facilitatorFeedback: "Rhetorical closed question: it scores a quick point but halts deeper reasoning."
            }
          ]
        },
        {
          id: "ac-4",
          speakerId: "priya",
          claimQuality: "nuanced",
          claimText: `"Maybe the real divide isn't human versus machine, but reversible versus irreversible decisions\u2014where the stakes demand a listening ear."`,
          options: [
            {
              id: "ac-4-connect",
              category: "connect",
              label: "Connect to Text B",
              prompt: `How does Priya's "reversibility" threshold reconcile Text A's call for scale with Text B's call for moral witness?`,
              depthDelta: 30,
              isBreakthrough: true,
              responderId: "hana",
              peerResponse: `"It resolves their tension! Low-stakes, reversible tasks can scale through Text A's audits, while high-stakes, life-altering rulings require Text B's human deliberation and appeal."`,
              facilitatorFeedback: "Capstone synthesis! The circle unified both texts around a clear ethical threshold.",
              transcriptInsight: "Hana synthesized both texts: scale reversible routines via transparent audits, reserve human deliberation for irreversible stakes."
            },
            {
              id: "ac-4-assumption",
              category: "assumption",
              label: "Probe Assumption",
              prompt: 'Counterfactual: even in "small" reversible decisions, what happens if thousands of minor automated errors compound on the same neighborhood?',
              depthDelta: 28,
              isBreakthrough: true,
              responderId: "devon",
              peerResponse: '"Whoa\u2014cumulative small errors stop feeling reversible when they hit the same community every week. That means we need collective audits, not just individual appeals."',
              facilitatorFeedback: "Brilliant counterfactual! Devon elevated the insight from individual cases to systemic impact.",
              transcriptInsight: 'Devon added systemic awareness: small "reversible" errors compound unfairly unless monitored by community-level audits.'
            },
            {
              id: "ac-4-clarify",
              category: "clarify",
              label: "Clarify",
              prompt: 'Who gets to decide which civic decisions count as "irreversible" enough to require a human panel?',
              depthDelta: 22,
              isBreakthrough: false,
              responderId: "maya",
              peerResponse: '"Affected residents should co-write that threshold\u2014otherwise the agency seeking speed will define almost everything as low-stakes."',
              facilitatorFeedback: "Incisive clarifying question! Maya surfaced the question of democratic governance."
            },
            {
              id: "ac-4-closed",
              category: "closed",
              label: "Closed Question",
              prompt: "Is reversibility a good criterion to wrap up with?",
              depthDelta: 5,
              isBreakthrough: false,
              responderId: "priya",
              peerResponse: '"Yes, I think it works."',
              facilitatorFeedback: "Closed wrap-up: instead of asking yes/no, invite peers to test or synthesize the principle."
            }
          ]
        },
        {
          id: "ac-5",
          speakerId: "hana",
          claimQuality: "nuanced",
          claimText: '"So a trustworthy civic system needs three legs: open criteria from Text A, human appeal from Text B, and public audits for hidden patterns."',
          options: [
            {
              id: "ac-5-assumption",
              category: "assumption",
              label: "Probe Assumption",
              prompt: "What institutional incentive would actually keep those public audits independent ten years after the charter is signed?",
              depthDelta: 28,
              isBreakthrough: true,
              responderId: "maya",
              peerResponse: '"Rotating citizen review boards with real veto power\u2014otherwise audits become ceremonial paperwork."',
              facilitatorFeedback: "Deep institutional probe! The circle anchored ideals in durable civic design.",
              transcriptInsight: "Maya proposed rotating citizen review boards with veto power so public audits stay independent over time."
            },
            {
              id: "ac-5-evidence",
              category: "evidence",
              label: "Ask for Evidence",
              prompt: "Which line across Text A or Text B best anchors this three-part framework for our closing consensus?",
              depthDelta: 24,
              isBreakthrough: true,
              responderId: "priya",
              peerResponse: `"Text B's closing line\u2014'efficiency serves justice only when justice can still interrupt it'\u2014captures our whole table's conclusion."`,
              facilitatorFeedback: "Text-anchored synthesis! Priya crowned the seminar with resonant evidence.",
              transcriptInsight: "Priya anchored the seminar's synthesis in Text B: efficiency serves justice only when justice can still interrupt it."
            },
            {
              id: "ac-5-clarify",
              category: "clarify",
              label: "Clarify",
              prompt: "How would we explain this three-leg standard in one sentence to a city council member?",
              depthDelta: 20,
              isBreakthrough: false,
              responderId: "devon",
              peerResponse: '"Automate for consistency, audit for disparate impact, and always preserve a human door for mercy."',
              facilitatorFeedback: "Crisp distillation! Clear civic language makes seminar insight actionable."
            },
            {
              id: "ac-5-closed",
              category: "closed",
              label: "Closed Question",
              prompt: "Does everyone feel finished with this topic now?",
              depthDelta: 5,
              isBreakthrough: false,
              responderId: "hana",
              peerResponse: '"Sure, we covered a lot."',
              facilitatorFeedback: "Closed check-in: even at the finish line, open prompts yield stronger synthesis."
            }
          ]
        }
      ]
    },
    {
      id: "memory-historical-truth",
      badge: "Seminar II",
      title: "Memory & Historical Truth",
      textATitle: "Text A: Official Archival Chronicle",
      textBTitle: "Text B: Oral Histories from the Margin",
      conclusionTitle: "Truth Emerges in the Dialogue Between Archives",
      conclusionSummary: "Your roundtable discovered that official records and lived oral testimony are not rivals to cancel each other out, but complementary lenses whose friction reveals who held the pen\u2014and whose voices must be restored.",
      turns: [
        {
          id: "mh-1",
          speakerId: "leo",
          claimQuality: "superficial",
          claimText: '"Official archives are written at the time with dates and signatures. Oral histories are just personal memories, so historians should stick to Text A."',
          options: [
            {
              id: "mh-1-curveball",
              category: "curveball",
              label: "Curveball Dilemma",
              prompt: `If a town's official ledger deliberately omitted displaced laborers from its census, would "sticking to Text A" record history or erase it?`,
              depthDelta: 30,
              isBreakthrough: true,
              isSpecial: true,
              responderId: "maya",
              peerResponse: '"Exactly\u2014a timestamped document can be factually precise about what it counts while still being profoundly deceptive about who it leaves out."',
              facilitatorFeedback: "Electrifying counterfactual! Maya exposed the difference between precision and completeness.",
              transcriptInsight: "Maya distinguished precision from completeness: an official ledger can be accurate on its own terms while erasing excluded people."
            },
            {
              id: "mh-1-assumption",
              category: "assumption",
              label: "Probe Assumption",
              prompt: "What assumption are we making when we treat official scribes as neutral observers rather than people with political stakes?",
              depthDelta: 26,
              isBreakthrough: true,
              responderId: "priya",
              peerResponse: `"We're assuming institutional ink is unbiased! Text A's authors worked for the governor\u2014their silence on protests is itself a political choice."`,
              facilitatorFeedback: "Sharp assumption probe! Priya spotlighted authorship and power inside Text A.",
              transcriptInsight: "Priya uncovered Text A's institutional bias: official silences on public dissent reflect the scribe's political allegiance."
            },
            {
              id: "mh-1-clarify",
              category: "clarify",
              label: "Clarify",
              prompt: "Are you saying oral histories lack factual dates, or that they tell us a different kind of historical truth?",
              depthDelta: 20,
              isBreakthrough: false,
              responderId: "leo",
              peerResponse: '"I meant dates and numbers can drift over decades\u2014though I admit oral accounts capture lived feelings archives skip."',
              facilitatorFeedback: "Thoughtful clarification! You helped Leo nuance his opening stance."
            },
            {
              id: "mh-1-closed",
              category: "closed",
              label: "Closed Question",
              prompt: "Don't you think oral histories are important too?",
              depthDelta: 4,
              isBreakthrough: false,
              responderId: "leo",
              peerResponse: '"I guess they can be interesting, yeah."',
              facilitatorFeedback: "Yes/no nudge: it nudged politeness without challenging the underlying standard of evidence."
            }
          ]
        },
        {
          id: "mh-2",
          speakerId: "hana",
          claimQuality: "emerging",
          claimText: '"In Text B, three elders remember the harbor strike differently in small details, yet all three describe the exact same turning point in solidarity."',
          options: [
            {
              id: "mh-2-evidence",
              category: "evidence",
              label: "Ask for Evidence",
              prompt: "How can historians corroborate that shared turning point in Text B using indirect clues\u2014like shipping delays\u2014hidden inside Text A?",
              depthDelta: 28,
              isBreakthrough: true,
              responderId: "devon",
              peerResponse: `"Look at Text A's dock ledger for October! It never says the word 'strike,' yet cargo dropped 70% that week\u2014Text A accidentally confirms Text B!"`,
              facilitatorFeedback: "Detective-level evidence move! Devon cross-examined both texts like a true historian.",
              transcriptInsight: "Devon cross-referenced Text A's unexplained 70% cargo drop to corroborate Text B's oral accounts of the harbor strike."
            },
            {
              id: "mh-2-clarify",
              category: "clarify",
              label: "Clarify",
              prompt: "Why might differing minor details across three witnesses actually strengthen\u2014rather than weaken\u2014credibility?",
              depthDelta: 22,
              isBreakthrough: false,
              responderId: "hana",
              peerResponse: `"Because it shows their stories weren't rehearsed from a single script; they lived the same event from three corners of the dock."`,
              facilitatorFeedback: "Great historiographical clarification! Hana articulated independent witness value."
            },
            {
              id: "mh-2-connect",
              category: "connect",
              label: "Connect to Text B",
              prompt: "What does Text B's framing suggest about how memory shapes a community's identity long after an event ends?",
              depthDelta: 22,
              isBreakthrough: true,
              responderId: "maya",
              peerResponse: `"Text B shows memory isn't just a dusty file\u2014it's how a community decides what courage looks like for the next generation."`,
              facilitatorFeedback: "Resonant literary connection! Maya linked testimony to civic identity.",
              transcriptInsight: "Maya observed that Text B treats communal memory as an active moral compass, not merely a static record."
            },
            {
              id: "mh-2-closed",
              category: "closed",
              label: "Closed Question",
              prompt: "So were the elders telling the truth then?",
              depthDelta: 4,
              isBreakthrough: false,
              responderId: "hana",
              peerResponse: '"Yes, from their perspective they were."',
              facilitatorFeedback: 'Binary question: asking "true or false" flattens how historians triangulate sources.'
            }
          ]
        },
        {
          id: "mh-3",
          speakerId: "devon",
          claimQuality: "superficial",
          claimText: '"Well, if Text A left people out, maybe we should just replace the old city monument with a plaque from Text B and move on."',
          options: [
            {
              id: "mh-3-nudge",
              category: "nudge",
              label: "Gentle Nudge",
              prompt: "Devon, you want the city to tell a truer story\u2014what might we lose if we erase the old monument entirely instead of putting both histories in visible dialogue?",
              depthDelta: 28,
              isBreakthrough: true,
              isSpecial: true,
              responderId: "priya",
              peerResponse: '"Putting them in dialogue teaches future visitors *how* history was once curated\u2014you see both the myth that was built and the truth that challenged it."',
              facilitatorFeedback: "Thoughtful gentle nudge! You turned a quick fix into a rich ethical inquiry on public memory.",
              transcriptInsight: "Priya argued that placing counter-narratives in dialogue with older monuments teaches citizens how history is curated."
            },
            {
              id: "mh-3-assumption",
              category: "assumption",
              label: "Probe Assumption",
              prompt: "What assumption are we making about who holds the authority today to decide which single story replaces the last one?",
              depthDelta: 26,
              isBreakthrough: true,
              responderId: "leo",
              peerResponse: '"Every era thinks *its* summary is final. Designing space for multiple primary voices keeps public memory humble and open to new archives."',
              facilitatorFeedback: "Profound assumption probe! Leo connected past curation to present responsibility.",
              transcriptInsight: "Leo warned against assuming any single era holds the final word, advocating multi-voice public archives."
            },
            {
              id: "mh-3-evidence",
              category: "evidence",
              label: "Ask for Evidence",
              prompt: "Does Text B itself ask to erase Text A, or does it ask to be read alongside it?",
              depthDelta: 20,
              isBreakthrough: false,
              responderId: "maya",
              peerResponse: `"In the preface, Text B literally quotes Text A's dates so readers can see the silence right next to the testimony."`,
              facilitatorFeedback: "Close textual reading! Maya proved the two texts belong side by side."
            },
            {
              id: "mh-3-closed",
              category: "closed",
              label: "Closed Question",
              prompt: "Should cities tear down old monuments, yes or no?",
              depthDelta: 4,
              isBreakthrough: false,
              responderId: "devon",
              peerResponse: '"I mean, it depends on the monument."',
              facilitatorFeedback: "Polarizing yes/no prompt: it simplifies a nuanced civic debate into a coin flip."
            }
          ]
        },
        {
          id: "mh-4",
          speakerId: "priya",
          claimQuality: "nuanced",
          claimText: `"When we read Text A's gaps against Text B's voices, the friction between them becomes a primary source of its own."`,
          options: [
            {
              id: "mh-4-connect",
              category: "connect",
              label: "Connect to Text B",
              prompt: 'How does treating "friction as evidence" change the way we read news and official reports in our own time?',
              depthDelta: 30,
              isBreakthrough: true,
              responderId: "hana",
              peerResponse: `"It trains us to ask two questions simultaneously: what do the numbers document, and whose lived experience isn't yet in the spreadsheet?"`,
              facilitatorFeedback: "Transfer-level synthesis! Hana connected historical method directly to modern civic literacy.",
              transcriptInsight: "Hana bridged the seminar to present literacy: always read official data alongside the lived experiences outside the spreadsheet."
            },
            {
              id: "mh-4-clarify",
              category: "clarify",
              label: "Clarify",
              prompt: "How do we tell the difference between productive friction between sources and outright misinformation?",
              depthDelta: 26,
              isBreakthrough: true,
              responderId: "leo",
              peerResponse: '"By triangulation\u2014checking material traces, independent witnesses, and motives. Productive friction has verifiable anchors on both sides."',
              facilitatorFeedback: "Rigorous clarification! Leo articulated clear scholarly guardrails.",
              transcriptInsight: "Leo defined scholarly rigor: productive friction is anchored by independent witnesses and material traces, unlike fabrication."
            },
            {
              id: "mh-4-evidence",
              category: "evidence",
              label: "Ask for Evidence",
              prompt: "Which moment in our discussion today best exemplifies two texts illuminating each other?",
              depthDelta: 22,
              isBreakthrough: false,
              responderId: "devon",
              peerResponse: `"When Text A's silent cargo drop confirmed Text B's harbor strike\u2014neither text told the whole truth alone."`,
              facilitatorFeedback: "Great meta-reflection! Devon anchored the group's shared breakthrough."
            },
            {
              id: "mh-4-closed",
              category: "closed",
              label: "Closed Question",
              prompt: "Isn't that a neat way to put it?",
              depthDelta: 5,
              isBreakthrough: false,
              responderId: "priya",
              peerResponse: '"Thanks, yeah."',
              facilitatorFeedback: "Compliment without inquiry: praise is warm, but pairing it with a probing question deepens the circle."
            }
          ]
        }
      ]
    },
    {
      id: "price-of-innovation",
      badge: "Seminar III",
      title: "The Price of Innovation",
      textATitle: "Text A: Manifesto of Rapid Progress",
      textBTitle: "Text B: Precautionary Ecology Treatise",
      conclusionTitle: "Bold Invention Owes Stewardship to the Vulnerable",
      conclusionSummary: 'Your seminar reframed innovation from "fast vs. slow" into a question of distributive ethics: breakthroughs earn legitimacy when the people who bear the ecological or social risk hold real voice in shaping the rollout.',
      turns: [
        {
          id: "pi-1",
          speakerId: "devon",
          claimQuality: "superficial",
          claimText: '"Text A is right\u2014every major breakthrough had risks. If we wait until everything is 100% safe, humanity will never solve big problems."',
          options: [
            {
              id: "pi-1-assumption",
              category: "assumption",
              label: "Probe Assumption",
              prompt: "Who usually reaps the rewards of rapid breakthroughs in Text A, and who ends up absorbing the unmeasured risks?",
              depthDelta: 30,
              isBreakthrough: true,
              responderId: "priya",
              peerResponse: `"That's the missing ledger! Investors and early adopters capture the upside, while downstream communities often absorb the waste or displacement."`,
              facilitatorFeedback: 'Incisive ethical probe! Priya shifted the debate from "risk vs. safety" to *who* bears the risk.',
              transcriptInsight: "Priya exposed the asymmetry of progress: innovators capture upside while downstream communities often shoulder unpriced risks."
            },
            {
              id: "pi-1-curveball",
              category: "curveball",
              label: "Curveball Dilemma",
              prompt: "Suppose a new geo-engineering tech cools a drought-stricken region fast, but might unpredictably disrupt monsoon rain for a neighboring nation\u2014do you deploy?",
              depthDelta: 28,
              isBreakthrough: true,
              isSpecial: true,
              responderId: "hana",
              peerResponse: `"That shows why speed alone can't decide\u2014if one nation's cure gambles with another's food supply, consent has to be shared across borders."`,
              facilitatorFeedback: "Compelling ethical dilemma! Hana surfaced cross-border consent and governance.",
              transcriptInsight: "Hana argued that technologies with transboundary side effects require shared consent from every affected community."
            },
            {
              id: "pi-1-clarify",
              category: "clarify",
              label: "Clarify",
              prompt: 'Does Text B actually demand "100% certainty," or is it proposing a different standard for reversible experiments?',
              depthDelta: 20,
              isBreakthrough: false,
              responderId: "maya",
              peerResponse: '"Text B never says zero risk\u2014it specifically allows small, reversible pilots while pausing irreversible planetary-scale rollouts."',
              facilitatorFeedback: "Valuable text check! Clarifying Text B removed a strawman argument."
            },
            {
              id: "pi-1-closed",
              category: "closed",
              label: "Closed Question",
              prompt: "So are you saying safety doesn't matter at all?",
              depthDelta: 4,
              isBreakthrough: false,
              responderId: "devon",
              peerResponse: '"No, obviously safety matters."',
              facilitatorFeedback: "Strawman yes/no question: it put Devon on the defensive instead of deepening analysis."
            }
          ]
        },
        {
          id: "pi-2",
          speakerId: "maya",
          claimQuality: "emerging",
          claimText: `"Text B reminds us that ecosystems don't have an 'undo' button, yet Text A warns that doing nothing during a climate crisis is also a risky choice."`,
          options: [
            {
              id: "pi-2-connect",
              category: "connect",
              label: "Connect to Text B",
              prompt: "How can Text B's precautionary principle account for the real danger of *inaction* that Text A highlights?",
              depthDelta: 28,
              isBreakthrough: true,
              responderId: "leo",
              peerResponse: `"Great tension\u2014precaution shouldn't mean paralysis! It means comparing the risk of acting *and* the risk of waiting, then favoring modular solutions we can course-correct."`,
              facilitatorFeedback: "Nuanced synthesis! Leo reframed precaution as adaptive stewardship rather than stasis.",
              transcriptInsight: "Leo reframed precaution as adaptive stewardship: weigh the risks of inaction too, and prioritize modular, course-correctable steps."
            },
            {
              id: "pi-2-evidence",
              category: "evidence",
              label: "Ask for Evidence",
              prompt: "What concrete example in Text A or Text B illustrates a time when moving too slowly caused as much harm as moving too fast?",
              depthDelta: 24,
              isBreakthrough: true,
              responderId: "devon",
              peerResponse: `"Text A cites delayed clean-grid transitions\u2014waiting for a 'perfect' battery kept coal plants running an extra decade. Stalling has a hidden toll too."`,
              facilitatorFeedback: "Strong textual evidence! Devon grounded the cost of delay in Text A.",
              transcriptInsight: "Devon cited Text A's grid transition example to show that waiting for perfection carries measurable ecological harm."
            },
            {
              id: "pi-2-clarify",
              category: "clarify",
              label: "Clarify",
              prompt: 'What distinguishes a "reversible pilot" from an irreversible deployment in practice?',
              depthDelta: 20,
              isBreakthrough: false,
              responderId: "priya",
              peerResponse: '"Containment and exit triggers\u2014knowing in advance what red line forces a pause before damage spreads."',
              facilitatorFeedback: "Sharp operational definition! Clear criteria turn theory into practice."
            },
            {
              id: "pi-2-closed",
              category: "closed",
              label: "Closed Question",
              prompt: "Which text do you like better, Text A or Text B?",
              depthDelta: 4,
              isBreakthrough: false,
              responderId: "maya",
              peerResponse: '"Probably Text B, a little more."',
              facilitatorFeedback: 'Preference poll: asking "which do you like" avoids synthesizing the tension between both texts.'
            }
          ]
        },
        {
          id: "pi-3",
          speakerId: "leo",
          claimQuality: "superficial",
          claimText: '"Then scientists should just run the math on risks and benefits and decide for everyone\u2014politics only slows smart people down."',
          options: [
            {
              id: "pi-3-nudge",
              category: "nudge",
              label: "Gentle Nudge",
              prompt: "Leo, you're valuing expertise\u2014yet when two options have different trade-offs, can math alone tell a community which values matter most?",
              depthDelta: 30,
              isBreakthrough: true,
              isSpecial: true,
              responderId: "leo",
              peerResponse: `"Whoa\u2014no, math can estimate probabilities, not decide whether a river's sacred heritage outweighs cheaper power. Experts inform the choice; citizens make the value judgment."`,
              facilitatorFeedback: "Breakthrough nudge! Leo drew a crystal-clear boundary between technical data and democratic values.",
              transcriptInsight: "Leo distinguished expertise from authority: science maps probabilities, while communities must weigh competing moral values."
            },
            {
              id: "pi-3-assumption",
              category: "assumption",
              label: "Probe Assumption",
              prompt: 'What hidden assumption lies behind treating "the math" as value-free when choosing which outcomes even get measured?',
              depthDelta: 26,
              isBreakthrough: true,
              responderId: "maya",
              peerResponse: '"Choosing GDP over biodiversity as your main metric is already a political decision disguised as arithmetic!"',
              facilitatorFeedback: "Incisive probe! Maya showed that metric selection is itself an ethical act.",
              transcriptInsight: "Maya argued that choosing which outcomes to measure\u2014such as output versus biodiversity\u2014is an ethical choice, not pure math."
            },
            {
              id: "pi-3-connect",
              category: "connect",
              label: "Connect to Text B",
              prompt: "How does Text B define the relationship between scientific advisors and local stewards?",
              depthDelta: 22,
              isBreakthrough: false,
              responderId: "hana",
              peerResponse: `"Text B calls it 'co-stewardship'\u2014lab data paired with local ecological memory."`,
              facilitatorFeedback: "Accurate textual bridge! Hana brought Text B's framework into focus."
            },
            {
              id: "pi-3-closed",
              category: "closed",
              label: "Closed Question",
              prompt: "Wouldn't letting only scientists decide be undemocratic?",
              depthDelta: 4,
              isBreakthrough: false,
              responderId: "leo",
              peerResponse: '"Yeah, I suppose it would."',
              facilitatorFeedback: "Leading closed question: it nudged a quick agreement instead of letting Leo discover *why*."
            }
          ]
        },
        {
          id: "pi-4",
          speakerId: "hana",
          claimQuality: "nuanced",
          claimText: '"It sounds like responsible innovation needs bold prototypes, clear stop-triggers, and a real seat at the table for the people most exposed to risk."',
          options: [
            {
              id: "pi-4-connect",
              category: "connect",
              label: "Connect to Text B",
              prompt: "How does Hana's formula unite Text A's urgency with Text B's ecological humility?",
              depthDelta: 30,
              isBreakthrough: true,
              responderId: "priya",
              peerResponse: `"It keeps Text A's courage to act on urgent crises while honoring Text B's rule that those who bear the risk hold the brake pedal."`,
              facilitatorFeedback: "Memorable closing synthesis! The circle forged a shared civic ethic.",
              transcriptInsight: "Priya crystallized the round: keep the courage to innovate on urgent crises, while giving those who bear the risk a hand on the brake."
            },
            {
              id: "pi-4-evidence",
              category: "evidence",
              label: "Ask for Evidence",
              prompt: "Which concrete safeguard from either text would you insist on writing into law first?",
              depthDelta: 26,
              isBreakthrough: true,
              responderId: "devon",
              peerResponse: '"Pre-agreed pause triggers from Text B\u2014if independent monitors see harm cross a line, deployment pauses automatically instead of waiting on lawsuits."',
              facilitatorFeedback: "Grounded, actionable evidence! Devon turned seminar theory into concrete policy.",
              transcriptInsight: "Devon championed automatic pause triggers from Text B so safety halts don't wait years for court battles."
            },
            {
              id: "pi-4-clarify",
              category: "clarify",
              label: "Clarify",
              prompt: 'How do we make sure "a seat at the table" means real influence rather than a token listening session?',
              depthDelta: 22,
              isBreakthrough: false,
              responderId: "maya",
              peerResponse: '"Shared funding and binding consent on pilot milestones\u2014not just a comment box after the ink dries."',
              facilitatorFeedback: "Sharp clarifying follow-up! Maya prevented vague language from slipping by."
            },
            {
              id: "pi-4-closed",
              category: "closed",
              label: "Closed Question",
              prompt: "Are we all on the same page with Hana's summary?",
              depthDelta: 5,
              isBreakthrough: false,
              responderId: "hana",
              peerResponse: '"Looks like it!"',
              facilitatorFeedback: "Closed check: asking peers to test or ground the summary yields a richer ending."
            }
          ]
        }
      ]
    }
  ];

  // src/canvas/RoundtableRenderer.ts
  var RoundtableRenderer = class {
    canvas;
    ctx;
    bgImage;
    bgReady = false;
    peerImages = {};
    peerReady = {};
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    activeSpeakerId = "devon";
    lastResponderId = null;
    depth = 0;
    displayedDepth = 0;
    links = [];
    callouts = [];
    motes = [];
    bursts = [];
    milestoneCelebration = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = context;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgReady = true;
      };
      this.bgImage.src = "assets/backgrounds/seminar_room.png";
      for (const peerId of PEER_ORDER) {
        const img = new Image();
        img.onload = () => {
          this.peerReady[peerId] = true;
        };
        img.src = PEERS[peerId].spritePath;
        this.peerImages[peerId] = img;
      }
      for (let i = 0; i < 34; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.2 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 8e-3,
          vy: -4e-3 - Math.random() * 9e-3,
          alpha: 0.16 + Math.random() * 0.34,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.resize();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(320, rect.width || window.innerWidth);
      this.height = Math.max(240, rect.height || window.innerHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    }
    syncState(activeSpeakerId, lastResponderId, depth, links, isMilestone) {
      this.activeSpeakerId = activeSpeakerId;
      this.lastResponderId = lastResponderId;
      this.depth = depth;
      this.links = links;
      if (isMilestone && this.milestoneCelebration <= 0) {
        this.milestoneCelebration = 1;
        const center = this.getTableGeometry();
        this.spawnBurst(center.cx, center.cy, "#ffe082", 36);
      } else if (!isMilestone) {
        this.milestoneCelebration = 0;
      }
    }
    triggerLinkFeedback(toPeerId, category, depthDelta, isBreakthrough) {
      const pos = this.getPeerPosition(toPeerId);
      const color = MOVE_COLORS[category];
      const label = depthDelta <= 6 ? `+${depthDelta} Depth \xB7 Closed Question` : isBreakthrough ? `+${depthDelta} Depth \xB7 Breakthrough!` : `+${depthDelta} Depth`;
      this.callouts.push({
        x: pos.x,
        y: pos.y - pos.radius - 14,
        text: label,
        color: depthDelta <= 6 ? "#f0a68b" : "#ffe69e",
        age: 0,
        duration: 2.1
      });
      const count = depthDelta <= 6 ? 6 : isBreakthrough ? 22 : 13;
      this.spawnBurst(pos.x, pos.y, color, count);
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.35;
        const speed = 35 + Math.random() * 95;
        this.bursts.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 2 + Math.random() * 3,
          color,
          age: 0,
          life: 0.55 + Math.random() * 0.45
        });
      }
    }
    step(dt) {
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      this.time += clampedDt;
      this.displayedDepth += (this.depth - this.displayedDepth) * Math.min(1, clampedDt * 5.5);
      for (const link of this.links) {
        if (link.progress < 1) {
          link.progress = Math.min(1, link.progress + clampedDt * 1.65);
        }
        link.pulsePhase += clampedDt * 1.4;
      }
      for (const mote of this.motes) {
        mote.x += mote.vx * clampedDt;
        mote.y += mote.vy * clampedDt;
        if (mote.y < -0.02) {
          mote.y = 1.02;
          mote.x = Math.random();
        }
        if (mote.x < -0.02) mote.x = 1.02;
        if (mote.x > 1.02) mote.x = -0.02;
      }
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const p = this.bursts[i];
        p.age += clampedDt;
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.vx *= 0.95;
        p.vy *= 0.95;
        if (p.age >= p.life) {
          this.bursts.splice(i, 1);
        }
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.age += clampedDt;
        c.y -= 24 * clampedDt;
        if (c.age >= c.duration) {
          this.callouts.splice(i, 1);
        }
      }
    }
    getTableGeometry() {
      const isShort = this.height < 460;
      const cx = this.width * 0.5;
      const cy = isShort ? this.height * 0.48 : this.height * 0.405;
      const rx = Math.min(this.width * 0.405, isShort ? 330 : 445);
      const ry = Math.min(this.height * (isShort ? 0.25 : 0.255), isShort ? 105 : 182);
      const nodeRadius = Math.max(24, Math.min(42, Math.min(this.width, this.height) * 0.058));
      return { cx, cy, rx, ry, nodeRadius };
    }
    getPeerPosition(peerId) {
      const { cx, cy, rx, ry, nodeRadius } = this.getTableGeometry();
      const rad = PEERS[peerId].seatAngleDeg * Math.PI / 180;
      return {
        x: cx + Math.cos(rad) * rx,
        y: cy + Math.sin(rad) * ry,
        radius: nodeRadius
      };
    }
    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackdrop(ctx);
      this.drawTableAura(ctx);
      this.drawIdeaLinks(ctx);
      this.drawPeerNodes(ctx);
      this.drawDustAndParticles(ctx);
      this.drawCallouts(ctx);
      ctx.restore();
    }
    drawBackdrop(ctx) {
      ctx.fillStyle = "#1e140e";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgReady && this.bgImage.naturalWidth > 0) {
        const imgAspect = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
        const viewAspect = this.width / this.height;
        let drawW = this.width;
        let drawH = this.height;
        let offsetX = 0;
        let offsetY = 0;
        if (viewAspect > imgAspect) {
          drawW = this.width;
          drawH = this.width / imgAspect;
          offsetY = (this.height - drawH) * 0.5;
        } else {
          drawH = this.height;
          drawW = this.height * imgAspect;
          offsetX = (this.width - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImage, offsetX, offsetY, drawW, drawH);
      }
      const vig = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.46,
        Math.min(this.width, this.height) * 0.16,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.72
      );
      vig.addColorStop(0, "rgba(34, 22, 12, 0.08)");
      vig.addColorStop(0.62, "rgba(20, 14, 10, 0.32)");
      vig.addColorStop(1, "rgba(12, 8, 6, 0.68)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    drawTableAura(ctx) {
      const { cx, cy, rx, ry } = this.getTableGeometry();
      const ratio = Math.max(0, Math.min(1, this.displayedDepth / 100));
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.94, ry * 0.94, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(242, 198, 108, ${0.18 + ratio * 0.25})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
      if (ratio > 0.01) {
        const pulse = 1 + Math.sin(this.time * 2.2) * 0.04;
        const glowR = Math.min(rx, ry) * (0.55 + ratio * 0.55) * pulse;
        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, glowR);
        grad.addColorStop(0, `rgba(255, 228, 148, ${0.14 + ratio * 0.24})`);
        grad.addColorStop(0.55, `rgba(217, 155, 56, ${0.06 + ratio * 0.14})`);
        grad.addColorStop(1, "rgba(217, 155, 56, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
        ctx.fill();
      }
      const innerR = Math.min(rx, ry) * 0.42;
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * ratio);
      ctx.strokeStyle = "rgba(250, 211, 118, 0.55)";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    }
    drawIdeaLinks(ctx) {
      const { cx, cy } = this.getTableGeometry();
      for (let i = 0; i < this.links.length; i++) {
        const link = this.links[i];
        const p1 = this.getPeerPosition(link.fromPeerId);
        const p2 = this.getPeerPosition(link.toPeerId);
        const spread = (i % 3 - 1) * 28;
        const cpx = cx + spread;
        const cpy = cy + (i % 2 === 0 ? -1 : 1) * 18;
        ctx.save();
        const samples = 28;
        const maxStep = Math.max(1, Math.floor(samples * link.progress));
        ctx.beginPath();
        for (let s = 0; s <= maxStep; s++) {
          const t = s / samples * link.progress;
          const inv = 1 - t;
          const x = inv * inv * p1.x + 2 * inv * t * cpx + t * t * p2.x;
          const y = inv * inv * p1.y + 2 * inv * t * cpy + t * t * p2.y;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        if (link.isShallow) {
          ctx.setLineDash([5, 7]);
          ctx.strokeStyle = "rgba(180, 162, 146, 0.42)";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = link.color;
          ctx.globalAlpha = link.isBreakthrough ? 0.34 : 0.22;
          ctx.lineWidth = link.isBreakthrough ? 10 : 7;
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.globalAlpha = link.isBreakthrough ? 0.92 : 0.72;
          ctx.lineWidth = link.isBreakthrough ? 3 : 2.2;
          ctx.stroke();
          const beadT = link.progress < 1 ? link.progress : link.pulsePhase * 0.35 % 1;
          const invB = 1 - beadT;
          const bx = invB * invB * p1.x + 2 * invB * beadT * cpx + beadT * beadT * p2.x;
          const by = invB * invB * p1.y + 2 * invB * beadT * cpy + beadT * beadT * p2.y;
          ctx.globalAlpha = 1;
          const sparkGrad = ctx.createRadialGradient(bx, by, 1, bx, by, link.isBreakthrough ? 12 : 8);
          sparkGrad.addColorStop(0, "#fffdf2");
          sparkGrad.addColorStop(0.45, link.color);
          sparkGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = sparkGrad;
          ctx.beginPath();
          ctx.arc(bx, by, link.isBreakthrough ? 12 : 8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    drawPeerNodes(ctx) {
      for (const peerId of PEER_ORDER) {
        const peer = PEERS[peerId];
        const pos = this.getPeerPosition(peerId);
        const isActive = peerId === this.activeSpeakerId;
        const isResponder = peerId === this.lastResponderId;
        const pulse = Math.sin(this.time * 3.1) * 0.5 + 0.5;
        ctx.save();
        if (isActive || isResponder) {
          const haloR = pos.radius + 10 + pulse * 6;
          const haloGrad = ctx.createRadialGradient(pos.x, pos.y, pos.radius * 0.7, pos.x, pos.y, haloR);
          haloGrad.addColorStop(0, isActive ? "rgba(248, 206, 114, 0.72)" : "rgba(130, 224, 192, 0.58)");
          haloGrad.addColorStop(1, "rgba(248, 206, 114, 0)");
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(pos.x, pos.y + 4, pos.radius + 2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(12, 7, 4, 0.52)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pos.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#f5ebd6";
        ctx.fill();
        const img = this.peerImages[peerId];
        if (this.peerReady[peerId] && img && img.naturalWidth > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, pos.radius - 2, 0, Math.PI * 2);
          ctx.clip();
          const scale = pos.radius * 2.15 / Math.min(img.naturalWidth, img.naturalHeight);
          const drawW = img.naturalWidth * scale;
          const drawH = img.naturalHeight * scale;
          ctx.drawImage(img, pos.x - drawW * 0.5, pos.y - drawH * 0.45, drawW, drawH);
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pos.radius, 0, Math.PI * 2);
        ctx.lineWidth = isActive ? 4 : 3;
        ctx.strokeStyle = isActive ? "#f7cf72" : peer.accentColor;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pos.radius - 3, 0, Math.PI * 2);
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(255, 248, 232, 0.7)";
        ctx.stroke();
        const plateY = pos.y + pos.radius + 11;
        const fontSize = this.height < 460 ? 11 : 12;
        ctx.font = `700 ${fontSize}px Spectral, Georgia, serif`;
        const textW = ctx.measureText(peer.name).width;
        const pillW = textW + 18;
        const pillH = fontSize + 7;
        ctx.fillStyle = isActive ? "rgba(42, 27, 15, 0.94)" : "rgba(24, 19, 15, 0.84)";
        ctx.strokeStyle = isActive ? "#f2be5c" : "rgba(217, 155, 56, 0.52)";
        ctx.lineWidth = 1.2;
        this.roundRect(ctx, pos.x - pillW * 0.5, plateY - pillH * 0.5, pillW, pillH, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isActive ? "#ffe6a3" : "#f4e8d1";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(peer.name, pos.x, plateY + 0.5);
        ctx.restore();
      }
    }
    drawDustAndParticles(ctx) {
      for (const m of this.motes) {
        const shimmer = 0.65 + 0.35 * Math.sin(this.time * 1.8 + m.phase);
        ctx.fillStyle = `rgba(255, 224, 156, ${m.alpha * shimmer})`;
        ctx.beginPath();
        ctx.arc(m.x * this.width, m.y * this.height, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const p of this.bursts) {
        const alpha = Math.max(0, 1 - p.age / p.life);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    drawCallouts(ctx) {
      for (const c of this.callouts) {
        const progress = c.age / c.duration;
        const alpha = progress < 0.15 ? progress / 0.15 : Math.max(0, 1 - (progress - 0.15) / 0.85);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = "700 13px VarelaRound, sans-serif";
        const w = ctx.measureText(c.text).width + 20;
        const h = 24;
        const cx = Math.max(w * 0.5 + 12, Math.min(this.width - w * 0.5 - 12, c.x));
        const cy = Math.max(66, c.y);
        ctx.fillStyle = "rgba(24, 17, 12, 0.92)";
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 1.4;
        this.roundRect(ctx, cx - w * 0.5, cy - h * 0.5, w, h, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = c.color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(c.text, cx, cy + 0.5);
        ctx.restore();
      }
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/game/SeminarEngine.ts
  var STORAGE_KEY = "socratic_seminar_circle_v1";
  var MAX_DEPTH = 100;
  var SeminarEngine = class extends eventemitter3_default {
    screen = "title";
    topicIndex = 0;
    turnIndex = 0;
    turnsTaken = 0;
    depth = 0;
    score = 0;
    awaitingContinue = false;
    lastSelectedOption = null;
    activeSpeakerId = "devon";
    lastResponderId = null;
    links = [];
    transcript = [];
    skills = this.emptySkills();
    completedTopics = [];
    paused = false;
    constructor() {
      super();
      this.activeSpeakerId = SEMINAR_TOPICS[0].turns[0].speakerId;
      void this.hydrateProgress();
    }
    emptySkills() {
      return {
        clarify: 0,
        evidence: 0,
        assumption: 0,
        connect: 0,
        catalyst: 0,
        closed: 0
      };
    }
    async hydrateProgress() {
      try {
        const saved = await loadState(STORAGE_KEY, {
          completedTopics: [],
          bestScore: 0
        });
        if (saved && Array.isArray(saved.completedTopics)) {
          this.completedTopics = saved.completedTopics;
          this.emitState();
        }
      } catch {
      }
    }
    persistProgress() {
      const payload = {
        completedTopics: this.completedTopics,
        bestScore: this.score
      };
      void saveState(STORAGE_KEY, payload).catch(() => {
      });
    }
    getTopics() {
      return SEMINAR_TOPICS;
    }
    getCurrentTopic() {
      return SEMINAR_TOPICS[this.topicIndex] ?? SEMINAR_TOPICS[0];
    }
    getCurrentTurn() {
      const topic = this.getCurrentTopic();
      return topic.turns[this.turnIndex % topic.turns.length];
    }
    getLastSelectedOption() {
      return this.lastSelectedOption;
    }
    getLinks() {
      return this.links;
    }
    getTranscript() {
      return this.transcript;
    }
    selectTopic(index) {
      if (index < 0 || index >= SEMINAR_TOPICS.length) return;
      this.topicIndex = index;
      this.activeSpeakerId = SEMINAR_TOPICS[index].turns[0].speakerId;
      this.emitState();
    }
    startSeminar(topicIndex) {
      if (typeof topicIndex === "number" && topicIndex >= 0 && topicIndex < SEMINAR_TOPICS.length) {
        this.topicIndex = topicIndex;
      }
      this.screen = "playing";
      this.turnIndex = 0;
      this.turnsTaken = 0;
      this.depth = 0;
      this.score = 0;
      this.awaitingContinue = false;
      this.lastSelectedOption = null;
      this.links = [];
      this.transcript = [];
      this.skills = this.emptySkills();
      const firstTurn = this.getCurrentTurn();
      this.activeSpeakerId = firstTurn.speakerId;
      this.lastResponderId = null;
      this.emitState();
    }
    openTitle() {
      this.screen = "title";
      this.awaitingContinue = false;
      this.lastSelectedOption = null;
      this.emitState();
    }
    chooseMove(optionIndex) {
      if (this.screen !== "playing" || this.awaitingContinue || this.paused) return;
      const turn = this.getCurrentTurn();
      const option = turn.options[optionIndex];
      if (!option) return;
      const fromPeerId = turn.speakerId;
      const toPeerId = option.responderId;
      this.turnsTaken += 1;
      this.depth = Math.min(MAX_DEPTH, this.depth + option.depthDelta);
      this.score += option.depthDelta * 10 + (option.isBreakthrough ? 50 : 0);
      this.lastSelectedOption = option;
      this.lastResponderId = toPeerId;
      this.awaitingContinue = true;
      switch (option.category) {
        case "clarify":
          this.skills.clarify += 1;
          break;
        case "evidence":
          this.skills.evidence += 1;
          break;
        case "assumption":
          this.skills.assumption += 1;
          break;
        case "connect":
          this.skills.connect += 1;
          break;
        case "nudge":
        case "curveball":
          this.skills.catalyst += 1;
          break;
        case "closed":
          this.skills.closed += 1;
          break;
      }
      this.links.push({
        id: `${turn.id}-${option.id}-${this.turnsTaken}`,
        fromPeerId,
        toPeerId,
        category: option.category,
        color: MOVE_COLORS[option.category],
        isBreakthrough: option.isBreakthrough,
        isShallow: option.category === "closed",
        progress: 0.02,
        pulsePhase: 0
      });
      if (option.category !== "closed") {
        this.transcript.push({
          turnNumber: this.turnsTaken,
          speakerName: PEERS[fromPeerId].name,
          responderName: PEERS[toPeerId].name,
          moveCategory: option.category,
          moveLabel: option.label,
          facilitatorPrompt: option.prompt,
          insightText: option.transcriptInsight ?? option.peerResponse.replace(/^"|"$/g, ""),
          depthGain: option.depthDelta,
          isBreakthrough: option.isBreakthrough
        });
      }
      const reachedMilestone = this.depth >= MAX_DEPTH;
      this.emit("moveResolved", {
        option,
        fromPeerId,
        toPeerId,
        reachedMilestone
      });
      this.emitState();
    }
    nextTurn() {
      if (this.screen !== "playing" || !this.awaitingContinue) return;
      if (this.depth >= MAX_DEPTH) {
        this.screen = "gameover";
        this.awaitingContinue = false;
        const topic2 = this.getCurrentTopic();
        if (!this.completedTopics.includes(topic2.id)) {
          this.completedTopics.push(topic2.id);
        }
        this.persistProgress();
        this.emit("milestoneReached", this.getSnapshot());
        this.emitState();
        return;
      }
      const topic = this.getCurrentTopic();
      this.turnIndex = (this.turnIndex + 1) % topic.turns.length;
      this.awaitingContinue = false;
      this.lastSelectedOption = null;
      this.activeSpeakerId = this.getCurrentTurn().speakerId;
      this.lastResponderId = null;
      this.emitState();
    }
    startNextTopic() {
      const nextIdx = (this.topicIndex + 1) % SEMINAR_TOPICS.length;
      this.startSeminar(nextIdx);
    }
    formatPlainTextTranscript() {
      const topic = this.getCurrentTopic();
      const lines = [
        `SOCRATIC SEMINAR CIRCLE \u2014 BREAKTHROUGH TRANSCRIPT`,
        `${topic.badge}: ${topic.title}`,
        `${topic.textATitle}  |  ${topic.textBTitle}`,
        `Depth of Inquiry: ${this.depth}/${MAX_DEPTH}  |  Score: ${this.score}`,
        `------------------------------------------------------------`,
        `MILESTONE CONCLUSION: ${topic.conclusionTitle}`,
        topic.conclusionSummary,
        ``,
        `KEY BREAKTHROUGH MOMENTS:`
      ];
      if (this.transcript.length === 0) {
        lines.push("No constructive moves recorded yet.");
      } else {
        for (const entry of this.transcript) {
          lines.push(
            `[Turn ${entry.turnNumber} \xB7 ${entry.moveLabel} (+${entry.depthGain} Depth)]`,
            `  Facilitator -> ${entry.speakerName}: "${entry.facilitatorPrompt}"`,
            `  ${entry.responderName}'s Insight: ${entry.insightText}`,
            ``
          );
        }
      }
      lines.push(
        `SKILL BADGE BREAKDOWN:`,
        `  Clarifier: ${this.skills.clarify} | Evidence Seeker: ${this.skills.evidence} | Assumption Prober: ${this.skills.assumption} | Synthesizer: ${this.skills.connect} | Dilemma Catalyst: ${this.skills.catalyst}`
      );
      return lines.join("\n");
    }
    setPaused(paused) {
      this.paused = paused;
    }
    getSnapshot() {
      const breakthroughs = this.transcript.filter((t) => t.isBreakthrough).length;
      return {
        screen: this.screen,
        score: this.score,
        depth: this.depth,
        maxDepth: MAX_DEPTH,
        topicId: this.getCurrentTopic().id,
        topicIndex: this.topicIndex,
        turnIndex: this.turnIndex,
        turnsTaken: this.turnsTaken,
        awaitingContinue: this.awaitingContinue,
        activeSpeakerId: this.activeSpeakerId,
        lastResponderId: this.lastResponderId,
        skills: { ...this.skills },
        transcriptCount: this.transcript.length,
        completedTopics: [...this.completedTopics],
        player: {
          role: "Socratic Facilitator",
          depth: this.depth,
          breakthroughs
        }
      };
    }
    emitState() {
      this.emit("stateChange", this.getSnapshot());
    }
  };

  // src/ui/SeminarUI.ts
  var CLAIM_TAG_META = {
    superficial: { label: "Superficial / Closed Claim", className: "tag-superficial" },
    emerging: { label: "Emerging Claim", className: "tag-emerging" },
    nuanced: { label: "Nuanced Claim", className: "tag-nuanced" }
  };
  var MOVE_PILL_CLASS = {
    clarify: "pill-clarify",
    evidence: "pill-evidence",
    assumption: "pill-assumption",
    connect: "pill-connect",
    nudge: "pill-nudge",
    curveball: "pill-curveball",
    closed: "pill-closed"
  };
  var SeminarUI = class {
    engine;
    audio;
    hudBar;
    hudTopicBadge;
    hudTopicTitle;
    hudGaugeWrap;
    hudDepthStage;
    hudDepthValue;
    hudGaugeFill;
    notesCountBadge;
    muteLabel;
    feedbackBanner;
    feedbackTag;
    feedbackText;
    feedbackTimer = null;
    claimStage;
    claimSpeakerDot;
    claimSpeakerName;
    claimSpeakerRole;
    claimQualityTag;
    claimText;
    claimResponseBox;
    responseMovePill;
    responseSpeakerLabel;
    responseText;
    responseInsightNote;
    btnNextTurn;
    deckDock;
    deckPromptLabel;
    deckGrid;
    titleOverlay;
    topicPicker;
    btnStart;
    conclusionOverlay;
    conclusionTitle;
    conclusionSummary;
    badgesGrid;
    conclusionStats;
    transcriptList;
    copyToast;
    notesModal;
    notesList;
    constructor(engine, audio) {
      this.engine = engine;
      this.audio = audio;
      this.hudBar = this.mustGet("hud-bar");
      this.hudTopicBadge = this.mustGet("hud-topic-badge");
      this.hudTopicTitle = this.mustGet("hud-topic-title");
      this.hudGaugeWrap = document.querySelector(".hud-gauge-wrap");
      this.hudDepthStage = this.mustGet("hud-depth-stage");
      this.hudDepthValue = this.mustGet("hud-depth-value");
      this.hudGaugeFill = this.mustGet("hud-gauge-fill");
      this.notesCountBadge = this.mustGet("notes-count-badge");
      this.muteLabel = this.mustGet("mute-label");
      this.feedbackBanner = this.mustGet("feedback-banner");
      this.feedbackTag = this.mustGet("feedback-tag");
      this.feedbackText = this.mustGet("feedback-text");
      this.claimStage = this.mustGet("claim-stage");
      this.claimSpeakerDot = this.mustGet("claim-speaker-dot");
      this.claimSpeakerName = this.mustGet("claim-speaker-name");
      this.claimSpeakerRole = this.mustGet("claim-speaker-role");
      this.claimQualityTag = this.mustGet("claim-quality-tag");
      this.claimText = this.mustGet("claim-text");
      this.claimResponseBox = this.mustGet("claim-response-box");
      this.responseMovePill = this.mustGet("response-move-pill");
      this.responseSpeakerLabel = this.mustGet("response-speaker-label");
      this.responseText = this.mustGet("response-text");
      this.responseInsightNote = this.mustGet("response-insight-note");
      this.btnNextTurn = this.mustGet("btn-next-turn");
      this.deckDock = this.mustGet("deck-dock");
      this.deckPromptLabel = this.mustGet("deck-prompt-label");
      this.deckGrid = this.mustGet("deck-grid");
      this.titleOverlay = this.mustGet("title-overlay");
      this.topicPicker = this.mustGet("topic-picker");
      this.btnStart = this.mustGet("btn-start");
      this.conclusionOverlay = this.mustGet("conclusion-overlay");
      this.conclusionTitle = this.mustGet("conclusion-title");
      this.conclusionSummary = this.mustGet("conclusion-summary");
      this.badgesGrid = this.mustGet("badges-grid");
      this.conclusionStats = this.mustGet("conclusion-stats");
      this.transcriptList = this.mustGet("transcript-list");
      this.copyToast = this.mustGet("copy-toast");
      this.notesModal = this.mustGet("notes-modal");
      this.notesList = this.mustGet("notes-list");
      this.bindEvents();
      this.renderTopicPicker();
      this.updateMuteLabel();
    }
    mustGet(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el;
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("card_select", 0.7);
        this.engine.startSeminar();
      });
      this.btnNextTurn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("card_select", 0.65);
        this.engine.nextTurn();
      });
      this.mustGet("btn-mute").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      this.mustGet("btn-topics").addEventListener("click", () => {
        this.audio.playSfx("card_select", 0.6);
        this.notesModal.classList.add("hidden");
        this.engine.openTitle();
      });
      this.mustGet("btn-transcript-peek").addEventListener("click", () => {
        this.audio.playSfx("card_select", 0.6);
        this.renderNotesList();
        this.notesModal.classList.remove("hidden");
      });
      this.mustGet("btn-close-notes").addEventListener("click", () => {
        this.notesModal.classList.add("hidden");
      });
      this.mustGet("btn-replay-round").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("card_select", 0.7);
        this.engine.startSeminar();
      });
      this.mustGet("btn-next-topic").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("card_select", 0.7);
        this.engine.startNextTopic();
      });
      this.mustGet("btn-copy-transcript").addEventListener("click", () => {
        const text = this.engine.formatPlainTextTranscript();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => this.showCopyToast("Transcript copied to clipboard!")).catch(() => this.showCopyToast("Transcript ready \u2014 use Save .txt to download."));
        } else {
          this.showCopyToast("Use Save .txt to download your transcript.");
        }
      });
      this.mustGet("btn-download-transcript").addEventListener("click", () => {
        const text = this.engine.formatPlainTextTranscript();
        const topic = this.engine.getCurrentTopic();
        const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `socratic-seminar-${topic.id}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.showCopyToast("Saved seminar transcript (.txt)!");
      });
      window.addEventListener("keydown", (ev) => {
        if (ev.key === "m" || ev.key === "M") {
          this.audio.unlockAndStartBgm();
          this.audio.toggleMute();
          this.updateMuteLabel();
          return;
        }
        const snap = this.engine.getSnapshot();
        if (snap.screen === "title" && (ev.key === "Enter" || ev.key === " ")) {
          ev.preventDefault();
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("card_select", 0.7);
          this.engine.startSeminar();
          return;
        }
        if (snap.screen === "playing") {
          if (snap.awaitingContinue && (ev.key === "Enter" || ev.key === " ")) {
            ev.preventDefault();
            this.audio.playSfx("card_select", 0.65);
            this.engine.nextTurn();
            return;
          }
          if (!snap.awaitingContinue && ["1", "2", "3", "4"].includes(ev.key)) {
            const idx = Number(ev.key) - 1;
            this.audio.unlockAndStartBgm();
            this.engine.chooseMove(idx);
          }
        }
      });
    }
    updateMuteLabel() {
      this.muteLabel.textContent = this.audio.isMuted() ? "Muted" : "Sound On";
    }
    showCopyToast(msg) {
      this.copyToast.textContent = msg;
      window.setTimeout(() => {
        if (this.copyToast.textContent === msg) {
          this.copyToast.textContent = "";
        }
      }, 3e3);
    }
    showMoveFeedback(tag, message, kind) {
      this.feedbackTag.textContent = tag;
      this.feedbackText.textContent = message;
      this.feedbackBanner.classList.remove("hidden", "feedback-shallow", "feedback-breakthrough");
      if (kind === "shallow") this.feedbackBanner.classList.add("feedback-shallow");
      if (kind === "breakthrough") this.feedbackBanner.classList.add("feedback-breakthrough");
      if (this.feedbackTimer !== null) {
        window.clearTimeout(this.feedbackTimer);
      }
      this.feedbackTimer = window.setTimeout(() => {
        this.feedbackBanner.classList.add("hidden");
      }, 4500);
    }
    render(snapshot) {
      const topic = this.engine.getCurrentTopic();
      this.titleOverlay.classList.toggle("hidden", snapshot.screen !== "title");
      this.hudBar.classList.toggle("hidden", snapshot.screen === "title");
      this.claimStage.classList.toggle("hidden", snapshot.screen !== "playing");
      this.deckDock.classList.toggle("hidden", snapshot.screen !== "playing");
      this.conclusionOverlay.classList.toggle("hidden", snapshot.screen !== "gameover");
      if (snapshot.screen === "title") {
        this.renderTopicPicker();
        this.feedbackBanner.classList.add("hidden");
        return;
      }
      this.hudTopicBadge.textContent = topic.badge;
      this.hudTopicTitle.textContent = topic.title;
      const pct = Math.min(100, Math.round(snapshot.depth / snapshot.maxDepth * 100));
      this.hudGaugeFill.style.width = `${pct}%`;
      this.hudDepthValue.textContent = `${snapshot.depth} / ${snapshot.maxDepth}`;
      this.hudGaugeWrap.setAttribute("aria-valuenow", String(snapshot.depth));
      this.hudDepthStage.textContent = this.depthStageLabel(snapshot.depth);
      this.notesCountBadge.textContent = String(snapshot.transcriptCount);
      if (snapshot.screen === "playing") {
        this.renderActiveTurn(snapshot);
      } else if (snapshot.screen === "gameover") {
        this.feedbackBanner.classList.add("hidden");
        this.notesModal.classList.add("hidden");
        this.renderConclusion(snapshot);
      }
    }
    depthStageLabel(depth) {
      if (depth >= 100) return "Milestone";
      if (depth >= 75) return "Synthesis";
      if (depth >= 40) return "Probing";
      return "Surface";
    }
    renderTopicPicker() {
      const snap = this.engine.getSnapshot();
      const topics = this.engine.getTopics();
      this.topicPicker.innerHTML = "";
      topics.forEach((topic, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `topic-option${idx === snap.topicIndex ? " selected" : ""}`;
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", String(idx === snap.topicIndex));
        const completedMark = snap.completedTopics.includes(topic.id) ? " \xB7 Completed" : "";
        btn.innerHTML = `
        <span class="topic-opt-num">${topic.badge}${completedMark}</span>
        <span class="topic-opt-name">${topic.title}</span>
        <span class="topic-opt-texts">${topic.textATitle.replace("Text A: ", "")} vs. ${topic.textBTitle.replace("Text B: ", "")}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("card_select", 0.6);
          this.engine.selectTopic(idx);
        });
        this.topicPicker.appendChild(btn);
      });
    }
    renderActiveTurn(snapshot) {
      const turn = this.engine.getCurrentTurn();
      const speaker = PEERS[turn.speakerId];
      const tagMeta = CLAIM_TAG_META[turn.claimQuality];
      this.claimSpeakerDot.style.background = speaker.accentColor;
      this.claimSpeakerName.textContent = speaker.name;
      this.claimSpeakerRole.textContent = speaker.role;
      this.claimQualityTag.textContent = tagMeta.label;
      this.claimQualityTag.className = `claim-tag ${tagMeta.className}`;
      this.claimText.textContent = turn.claimText;
      const chosen = this.engine.getLastSelectedOption();
      if (snapshot.awaitingContinue && chosen) {
        const responder = PEERS[chosen.responderId];
        this.claimResponseBox.classList.remove("hidden");
        this.responseMovePill.textContent = chosen.label;
        this.responseSpeakerLabel.textContent = `${responder.name} responds:`;
        this.responseText.textContent = chosen.peerResponse;
        this.responseInsightNote.textContent = chosen.facilitatorFeedback;
        this.btnNextTurn.textContent = snapshot.depth >= snapshot.maxDepth ? "View Milestone Conclusion" : "Continue Dialogue";
      } else {
        this.claimResponseBox.classList.add("hidden");
      }
      this.deckPromptLabel.textContent = turn.claimQuality === "superficial" ? "Surface claim detected! Use a Gentle Nudge, Curveball Dilemma, or Probing Move:" : "Choose a Socratic follow-up move to deepen the circle:";
      this.deckGrid.innerHTML = "";
      turn.options.forEach((opt, idx) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = `move-card${opt.isSpecial ? " card-special" : ""}`;
        card.disabled = snapshot.awaitingContinue;
        const pillClass = MOVE_PILL_CLASS[opt.category];
        card.innerHTML = `
        <div class="move-card-top">
          <span class="move-type-pill ${pillClass}">${opt.label}</span>
          <span class="move-key-hint">${idx + 1}</span>
        </div>
        <span class="move-prompt-text">"${opt.prompt}"</span>
      `;
        card.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.engine.chooseMove(idx);
        });
        this.deckGrid.appendChild(card);
      });
    }
    renderNotesList() {
      const entries = this.engine.getTranscript();
      this.notesList.innerHTML = "";
      if (entries.length === 0) {
        this.notesList.innerHTML = `<p class="response-note">Play a constructive Socratic move to capture your first breakthrough note.</p>`;
        return;
      }
      for (const entry of entries) {
        const div = document.createElement("div");
        div.className = "transcript-item";
        div.innerHTML = `
        <div class="transcript-item-meta">Turn ${entry.turnNumber} \xB7 ${entry.moveLabel} (+${entry.depthGain} Depth) \xB7 ${entry.responderName}</div>
        <div class="transcript-item-quote">${entry.insightText}</div>
      `;
        this.notesList.appendChild(div);
      }
    }
    renderConclusion(snapshot) {
      const topic = this.engine.getCurrentTopic();
      this.conclusionTitle.textContent = topic.conclusionTitle;
      this.conclusionSummary.textContent = topic.conclusionSummary;
      const badgeDefs = [
        {
          name: "Clarifier",
          count: snapshot.skills.clarify,
          desc: "Sharpened terms & distinctions"
        },
        {
          name: "Evidence Seeker",
          count: snapshot.skills.evidence,
          desc: "Anchored claims in Text A/B"
        },
        {
          name: "Assumption Prober",
          count: snapshot.skills.assumption,
          desc: "Uncovered hidden premises"
        },
        {
          name: "Synthesizer",
          count: snapshot.skills.connect,
          desc: "Bridged perspectives across texts"
        },
        {
          name: "Dilemma Catalyst",
          count: snapshot.skills.catalyst,
          desc: "Nudged closed claims into depth"
        }
      ];
      this.badgesGrid.innerHTML = "";
      for (const b of badgeDefs) {
        const tile = document.createElement("div");
        tile.className = `badge-tile${b.count > 0 ? " earned" : ""}`;
        const tier = b.count >= 2 ? "Gold Tier" : b.count === 1 ? "Earned" : "Unexplored";
        tile.innerHTML = `
        <span class="badge-name">${b.name} (${b.count})</span>
        <span class="badge-meta">${tier} \xB7 ${b.desc}</span>
      `;
        this.badgesGrid.appendChild(tile);
      }
      this.conclusionStats.textContent = `Seminar Score: ${snapshot.score} \xB7 Breakthroughs: ${snapshot.player.breakthroughs} \xB7 Turns Guided: ${snapshot.turnsTaken} \xB7 Closed Dead-Ends Avoided: ${snapshot.skills.closed === 0 ? "Perfect!" : `${snapshot.skills.closed} encountered`}`;
      this.transcriptList.innerHTML = "";
      const entries = this.engine.getTranscript();
      if (entries.length === 0) {
        this.transcriptList.innerHTML = `<p class="response-note">No breakthrough entries captured this round.</p>`;
      } else {
        for (const entry of entries) {
          const item = document.createElement("div");
          item.className = "transcript-item";
          const startsWithName = entry.insightText.startsWith(entry.responderName);
          const quoteHtml = startsWithName ? entry.insightText : `<strong>${entry.responderName}:</strong> ${entry.insightText}`;
          item.innerHTML = `
          <div class="transcript-item-meta">Turn ${entry.turnNumber} \xB7 ${entry.moveLabel} (+${entry.depthGain} Depth)</div>
          <div class="transcript-item-quote">${quoteHtml}</div>
        `;
          this.transcriptList.appendChild(item);
        }
      }
    }
  };

  // src/main.ts
  function bootstrap() {
    const canvas = document.getElementById("seminar-canvas");
    if (!canvas) {
      throw new Error("Missing #seminar-canvas element");
    }
    const audio = new SeminarAudio();
    const engine = new SeminarEngine();
    const renderer = new RoundtableRenderer(canvas);
    const ui = new SeminarUI(engine, audio);
    let paused = false;
    let lastFrameMs = performance.now();
    const syncAll = () => {
      const snap = engine.getSnapshot();
      renderer.syncState(
        snap.activeSpeakerId,
        snap.lastResponderId,
        snap.depth,
        engine.getLinks(),
        snap.screen === "gameover"
      );
      ui.render(snap);
      if (window.game) {
        window.game.state = snap;
      }
    };
    engine.on("stateChange", syncAll);
    engine.on("moveResolved", ({ option, toPeerId, reachedMilestone }) => {
      renderer.triggerLinkFeedback(toPeerId, option.category, option.depthDelta, option.isBreakthrough);
      if (option.category === "closed") {
        audio.playSfx("shallow_nudge", 0.7);
        ui.showMoveFeedback(`+${option.depthDelta} Depth \xB7 Closed Question`, option.facilitatorFeedback, "shallow");
      } else if (option.category === "curveball" || option.category === "nudge") {
        audio.playSfx("curveball", 0.8);
        ui.showMoveFeedback(`+${option.depthDelta} Depth \xB7 ${option.label}!`, option.facilitatorFeedback, "breakthrough");
      } else if (option.isBreakthrough) {
        audio.playSfx("deep_insight", 0.82);
        ui.showMoveFeedback(`+${option.depthDelta} Depth \xB7 Breakthrough!`, option.facilitatorFeedback, "breakthrough");
      } else {
        audio.playSfx("idea_link", 0.78);
        ui.showMoveFeedback(`+${option.depthDelta} Depth \xB7 ${option.label}`, option.facilitatorFeedback, "normal");
      }
      if (reachedMilestone) {
        audio.playSfx("milestone", 0.85);
      }
    });
    engine.on("milestoneReached", () => {
      audio.playSfx("milestone", 0.88);
    });
    const handleResize = () => {
      renderer.resize();
      renderer.render();
    };
    window.addEventListener("resize", handleResize);
    const handle = {
      state: engine.getSnapshot(),
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          renderer.step(dt);
        }
        renderer.render();
        handle.state = engine.getSnapshot();
      },
      pause() {
        paused = true;
        engine.setPaused(true);
      },
      resume() {
        paused = false;
        engine.setPaused(false);
        lastFrameMs = performance.now();
      },
      startSeminar(topicIndex) {
        engine.startSeminar(topicIndex);
      },
      chooseMove(optionIndex) {
        engine.chooseMove(optionIndex);
      },
      nextTurn() {
        engine.nextTurn();
      }
    };
    window.game = handle;
    syncAll();
    renderer.render();
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        renderer.render();
      });
    }
    const loop = (nowMs) => {
      const dt = Math.min(0.1, Math.max(0, (nowMs - lastFrameMs) / 1e3));
      lastFrameMs = nowMs;
      if (!paused) {
        renderer.step(dt);
      }
      renderer.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEvc2VtaW5hcnMudHMiLCAiLi4vc3JjL2NhbnZhcy9Sb3VuZHRhYmxlUmVuZGVyZXIudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZ2FtZS9TZW1pbmFyRW5naW5lLnRzIiwgIi4uL3NyYy91aS9TZW1pbmFyVUkudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NhcmRfc2VsZWN0J1xuICB8ICdpZGVhX2xpbmsnXG4gIHwgJ2RlZXBfaW5zaWdodCdcbiAgfCAnc2hhbGxvd19udWRnZSdcbiAgfCAnY3VydmViYWxsJ1xuICB8ICdtaWxlc3RvbmUnO1xuXG5jb25zdCBBVURJT19UUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9zZW1pbmFyX2JnbS5tcDMnLFxuICBjYXJkX3NlbGVjdDogJ2Fzc2V0cy9hdWRpby9zZnhfY2FyZF9zZWxlY3Qud2F2JyxcbiAgaWRlYV9saW5rOiAnYXNzZXRzL2F1ZGlvL3NmeF9pZGVhX2xpbmsud2F2JyxcbiAgZGVlcF9pbnNpZ2h0OiAnYXNzZXRzL2F1ZGlvL3NmeF9kZWVwX2luc2lnaHQud2F2JyxcbiAgc2hhbGxvd19udWRnZTogJ2Fzc2V0cy9hdWRpby9zZnhfc2hhbGxvd19udWRnZS53YXYnLFxuICBjdXJ2ZWJhbGw6ICdhc3NldHMvYXVkaW8vc2Z4X2N1cnZlYmFsbC53YXYnLFxuICBtaWxlc3RvbmU6ICdhc3NldHMvYXVkaW8vc2Z4X21pbGVzdG9uZS53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIFNlbWluYXJBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc29jcmF0aWNfc2VtaW5hcl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkICYmICF0aGlzLmxvYWRpbmdQcm9taXNlKSB7XG4gICAgICB0aGlzLmxvYWRpbmdQcm9taXNlID0gdGhpcy5tYW5hZ2VyXG4gICAgICAgIC5sb2FkKEFVRElPX1RSQUNLUylcbiAgICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiAhdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkge1xuICAgICAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAgIC8vIEdyYWNlZnVsIG5vLW9wIGlmIGF1ZGlvIGRlY29kaW5nIGZhaWxzIGluIGhlYWRsZXNzIGVudmlyb25tZW50XG4gICAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5sb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCAmJiAhdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA1MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNzUpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkIHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIHsgdm9sdW1lLCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiB0aGlzLmxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBNb3ZlQ2F0ZWdvcnksIFBlZXJJZCwgUGVlclByb2ZpbGUsIFNlbWluYXJUb3BpYyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBFRVJTOiBSZWNvcmQ8UGVlcklkLCBQZWVyUHJvZmlsZT4gPSB7XG4gIG1heWE6IHtcbiAgICBpZDogJ21heWEnLFxuICAgIG5hbWU6ICdNYXlhJyxcbiAgICByb2xlOiAnQ2xvc2UgUmVhZGVyJyxcbiAgICBhY2NlbnRDb2xvcjogJyNhODQxNDknLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9wZWVyX21heWEucG5nJyxcbiAgICBzZWF0QW5nbGVEZWc6IC0xNDgsXG4gIH0sXG4gIGRldm9uOiB7XG4gICAgaWQ6ICdkZXZvbicsXG4gICAgbmFtZTogJ0Rldm9uJyxcbiAgICByb2xlOiAnQ2l2aWMgRGViYXRlcicsXG4gICAgYWNjZW50Q29sb3I6ICcjMzY3ODVmJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcGVlcl9kZXZvbi5wbmcnLFxuICAgIHNlYXRBbmdsZURlZzogLTMyLFxuICB9LFxuICBwcml5YToge1xuICAgIGlkOiAncHJpeWEnLFxuICAgIG5hbWU6ICdQcml5YScsXG4gICAgcm9sZTogJ0V0aGljcyBBbmFseXN0JyxcbiAgICBhY2NlbnRDb2xvcjogJyNjOThlMmMnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9wZWVyX3ByaXlhLnBuZycsXG4gICAgc2VhdEFuZ2xlRGVnOiAxOCxcbiAgfSxcbiAgbGVvOiB7XG4gICAgaWQ6ICdsZW8nLFxuICAgIG5hbWU6ICdMZW8nLFxuICAgIHJvbGU6ICdIaXN0b3JpY2FsIFNrZXB0aWMnLFxuICAgIGFjY2VudENvbG9yOiAnIzNmNjM4ZCcsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3BlZXJfbGVvLnBuZycsXG4gICAgc2VhdEFuZ2xlRGVnOiAxNjIsXG4gIH0sXG4gIGhhbmE6IHtcbiAgICBpZDogJ2hhbmEnLFxuICAgIG5hbWU6ICdIYW5hJyxcbiAgICByb2xlOiAnVGV4dCBTeW50aGVzaXplcicsXG4gICAgYWNjZW50Q29sb3I6ICcjMmQ4MjdlJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcGVlcl9oYW5hLnBuZycsXG4gICAgc2VhdEFuZ2xlRGVnOiAtOTAsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgUEVFUl9PUkRFUjogUGVlcklkW10gPSBbJ2hhbmEnLCAnZGV2b24nLCAncHJpeWEnLCAnbGVvJywgJ21heWEnXTtcblxuZXhwb3J0IGNvbnN0IE1PVkVfQ09MT1JTOiBSZWNvcmQ8TW92ZUNhdGVnb3J5LCBzdHJpbmc+ID0ge1xuICBjbGFyaWZ5OiAnI2YyYzc2ZScsXG4gIGV2aWRlbmNlOiAnIzZmZDRhOCcsXG4gIGFzc3VtcHRpb246ICcjZjA4Yjc4JyxcbiAgY29ubmVjdDogJyM2YmM1ZTgnLFxuICBudWRnZTogJyNkMTljZjInLFxuICBjdXJ2ZWJhbGw6ICcjZGY4ZWY3JyxcbiAgY2xvc2VkOiAnIzhhN2U3MicsXG59O1xuXG5leHBvcnQgY29uc3QgU0VNSU5BUl9UT1BJQ1M6IFNlbWluYXJUb3BpY1tdID0gW1xuICB7XG4gICAgaWQ6ICdhbGdvcml0aG1pYy1jb21tb25zJyxcbiAgICBiYWRnZTogJ1NlbWluYXIgSScsXG4gICAgdGl0bGU6ICdUaGUgQWxnb3JpdGhtaWMgQ29tbW9ucycsXG4gICAgdGV4dEFUaXRsZTogJ1RleHQgQTogQ2l2aWMgQ2hhcnRlciBvbiBBdXRvbWF0ZWQgRGVjaXNpb25zJyxcbiAgICB0ZXh0QlRpdGxlOiAnVGV4dCBCOiBFc3NheSBvbiBIdW1hbiBKdWRnbWVudCAmIE1lcmN5JyxcbiAgICBjb25jbHVzaW9uVGl0bGU6ICdBY2NvdW50YWJsZSBTcGVlZCBSZXF1aXJlcyBIdW1hbiBSZWNvdXJzZScsXG4gICAgY29uY2x1c2lvblN1bW1hcnk6XG4gICAgICAnWW91ciBjaXJjbGUgbW92ZWQgYmV5b25kIGEgYmluYXJ5IFwidGVjaCB2cy4gaHVtYW5cIiBkZWJhdGUgdG8gdW5jb3ZlciBhIGRlZXBlciBjaXZpYyBwcmluY2lwbGU6IGF1dG9tYXRlZCBzeXN0ZW1zIGNhbiB3aWRlbiBjb25zaXN0ZW5jeSBvbmx5IHdoZW4gcGFpcmVkIHdpdGggdHJhbnNwYXJlbnQgZXZpZGVuY2UsIGNvbnRlc3RlZCBhc3N1bXB0aW9ucywgYW5kIGEgaHVtYW4gcmlnaHQgdG8gbWVyY3kgYW5kIGFwcGVhbC4nLFxuICAgIHR1cm5zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWMtMScsXG4gICAgICAgIHNwZWFrZXJJZDogJ2Rldm9uJyxcbiAgICAgICAgY2xhaW1RdWFsaXR5OiAnc3VwZXJmaWNpYWwnLFxuICAgICAgICBjbGFpbVRleHQ6XG4gICAgICAgICAgJ1wiSG9uZXN0bHksIGF1dG9tYXRlZCBncmFkaW5nIGFuZCBjaXR5IHRyaWFnZSBhcmUganVzdCBiZXR0ZXIuIENvbXB1dGVycyBkb25cXCd0IGdldCB0aXJlZCBvciBiaWFzZWQsIHNvIHdlIHNob3VsZCBsZXQgdGhlbSBydW4gZXZlcnl0aGluZy5cIicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2FjLTEtY3VydmViYWxsJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnY3VydmViYWxsJyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ3VydmViYWxsIERpbGVtbWEnLFxuICAgICAgICAgICAgcHJvbXB0OlxuICAgICAgICAgICAgICAnV2hhdCBpZiBhIGZhdWx0bGVzcyBhbGdvcml0aG0gZGVuaWVzIGVtZXJnZW5jeSBob3VzaW5nIHRvIGEgZmFtaWx5IGJlY2F1c2UgdGhlaXIgY3Jpc2lzIGRvZXNuXFwndCBmaXQgYW55IGhpc3RvcmljYWwgZGF0YSBjYXRlZ29yeT8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogMzAsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogdHJ1ZSxcbiAgICAgICAgICAgIGlzU3BlY2lhbDogdHJ1ZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAncHJpeWEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJUaGF0IHN0b3BzIG1lXHUyMDE0aWYgYW4gYWxnb3JpdGhtIG9ubHkgcmVjb2duaXplcyBwYXN0IHBhdHRlcm5zLCB0aGVuIHVucHJlY2VkZW50ZWQgaHVtYW4gbmVlZCBiZWNvbWVzIGludmlzaWJsZS4gQ29uc2lzdGVuY3kgd2l0aG91dCBjb250ZXh0IGNhbiBzdGlsbCBiZSB1bmp1c3QuXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ0hpZ2gtbGV2ZXJhZ2UgZGlsZW1tYSEgWW91IGJyb2tlIGEgZmxhdCBiaW5hcnkgY2xhaW0gb3BlbiB3aXRoIGFuIGV0aGljYWwgZWRnZSBjYXNlLicsXG4gICAgICAgICAgICB0cmFuc2NyaXB0SW5zaWdodDpcbiAgICAgICAgICAgICAgJ1ByaXlhIHJlZnJhbWVkIGVmZmljaWVuY3k6IGFsZ29yaXRobXMgcmVwbGljYXRlIGhpc3RvcmljYWwgY2F0ZWdvcmllcywgcmlza2luZyBpbnZpc2liaWxpdHkgZm9yIHVucHJlY2VkZW50ZWQgaHVtYW4gbmVlZC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdhYy0xLWV2aWRlbmNlJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnZXZpZGVuY2UnLFxuICAgICAgICAgICAgbGFiZWw6ICdBc2sgZm9yIEV2aWRlbmNlJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ1doaWNoIHNlY3Rpb24gb2YgVGV4dCBBIGFjdHVhbGx5IHByb3ZlcyB0aGF0IGF1dG9tYXRlZCBydWxlcyBlbGltaW5hdGUgYmlhcyByYXRoZXIgdGhhbiBoaWRpbmcgaXQgaW5zaWRlIHRyYWluaW5nIGRhdGE/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDI0LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IHRydWUsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ21heWEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJMb29raW5nIGNsb3NlbHkgYXQgU2VjdGlvbiA0IG9mIFRleHQgQSwgaXQgb25seSBjbGFpbXMgc3BlZWQgYW5kIHVuaWZvcm0gc2NvcmluZ1x1MjAxNGl0IGFjdHVhbGx5IHdhcm5zIHRoYXQgc2tld2VkIGlucHV0cyBwcm9kdWNlIHNrZXdlZCBvdXRwdXRzLlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdTdHJvbmcgdGV4dHVhbCBncm91bmRpbmchIEFza2luZyBmb3IgZXZpZGVuY2UgZXhwb3NlZCB0aGUgZ2FwIGJldHdlZW4gRGV2b25cXCdzIGNsYWltIGFuZCBUZXh0IEEuJyxcbiAgICAgICAgICAgIHRyYW5zY3JpcHRJbnNpZ2h0OlxuICAgICAgICAgICAgICAnTWF5YSBjaXRlZCBUZXh0IEEgXHUwMEE3NCB0byBkaXN0aW5ndWlzaCB1bmlmb3JtIHNjb3JpbmcgZnJvbSB0cnVlIG5ldXRyYWxpdHkgd2hlbiBpbnB1dCBkYXRhIGlzIHNrZXdlZC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdhYy0xLWNsYXJpZnknLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdjbGFyaWZ5JyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ2xhcmlmeScsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdXaGVuIHlvdSBzYXkgXCJiZXR0ZXIsXCIgZG8geW91IG1lYW4gZmFzdGVyIHRocm91Z2hwdXQsIGZld2VyIGh1bWFuIGVycm9ycywgb3IgZmFpcmVyIG91dGNvbWVzIGZvciBlZGdlIGNhc2VzPycsXG4gICAgICAgICAgICBkZXB0aERlbHRhOiAyMCxcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiBmYWxzZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnZGV2b24nLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJGYWlyIHBvaW50XHUyMDE0SSBtb3N0bHkgbWVhbnQgZmFzdGVyIGFuZCBtb3JlIHByZWRpY3RhYmxlLiBJIGhhZG5cXCd0IHNlcGFyYXRlZCBwcmVkaWN0YWJpbGl0eSBmcm9tIGZhaXJuZXNzIHlldC5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnSGVscGZ1bCBjbGFyaWZpY2F0aW9uISBTZXBhcmF0aW5nIFwicHJlZGljdGFibGVcIiBmcm9tIFwiZmFpclwiIHNldHMgdXAgZGVlcGVyIGFuYWx5c2lzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2FjLTEtY2xvc2VkJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnY2xvc2VkJyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ2xvc2VkIFF1ZXN0aW9uJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ1dhaXQsIGRvblxcJ3QgeW91IHRoaW5rIGNvbXB1dGVycyBtYWtlIG1pc3Rha2VzIHRvbywgeWVzIG9yIG5vPycsXG4gICAgICAgICAgICBkZXB0aERlbHRhOiA0LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IGZhbHNlLFxuICAgICAgICAgICAgcmVzcG9uZGVySWQ6ICdkZXZvbicsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIkkgbWVhbiwgc3VyZSwgc29tZXRpbWVzLiBFdmVyeXRoaW5nIG1ha2VzIG1pc3Rha2VzLlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdEZWFkLWVuZCB5ZXMvbm8gcXVlc3Rpb246IGl0IGNvcm5lcmVkIERldm9uIGludG8gYSBvbmUtd29yZCBjb25jZXNzaW9uIGluc3RlYWQgb2Ygb3BlbmluZyBwZWVyIGlucXVpcnkuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhYy0yJyxcbiAgICAgICAgc3BlYWtlcklkOiAnbWF5YScsXG4gICAgICAgIGNsYWltUXVhbGl0eTogJ2VtZXJnaW5nJyxcbiAgICAgICAgY2xhaW1UZXh0OlxuICAgICAgICAgICdcIlRleHQgQSBhcmd1ZXMgdGhhdCBwdWJsaWMgdHJ1c3QgcmlzZXMgd2hlbiBjaXRpemVucyBjYW4gaW5zcGVjdCB0aGUgZXhhY3QgcnVicmljIHVzZWQgdG8ganVkZ2UgdGhlbVx1MjAxNGV2ZW4gaWYgYSBtYWNoaW5lIGFwcGxpZXMgaXQuXCInLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdhYy0yLWFzc3VtcHRpb24nLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdhc3N1bXB0aW9uJyxcbiAgICAgICAgICAgIGxhYmVsOiAnUHJvYmUgQXNzdW1wdGlvbicsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdXaGF0IGhpZGRlbiBhc3N1bXB0aW9uIGlzIFRleHQgQSBtYWtpbmcgYWJvdXQgd2hldGhlciBvcmRpbmFyeSBjaXRpemVucyBjYW4gYWN0dWFsbHkgcmVhZCBvciBjb250ZXN0IGEgY29tcGxleCBydWJyaWM/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDI4LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IHRydWUsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ2xlbycsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIkl0IGFzc3VtZXMgdHJhbnNwYXJlbmN5IGVxdWFscyBwb3dlciEgUHVibGlzaGluZyA0MDAgbGluZXMgb2Ygd2VpZ2h0ZWQgY3JpdGVyaWEgZG9lc25cXCd0IGhlbHAgYSByZXNpZGVudCB3aG8gbGFja3MgbGVnYWwgdGltZSBvciB0ZWNobmljYWwgbGl0ZXJhY3kgdG8gY2hhbGxlbmdlIGl0LlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdCcmVha3Rocm91Z2ggcHJvYmUhIFlvdSBzdXJmYWNlZCB0aGUgaGlkZGVuIHByZW1pc2UgZXF1YXRpbmcgdmlzaWJpbGl0eSB3aXRoIHJlYWwgYWdlbmN5LicsXG4gICAgICAgICAgICB0cmFuc2NyaXB0SW5zaWdodDpcbiAgICAgICAgICAgICAgJ0xlbyBjaGFsbGVuZ2VkIFRleHQgQVxcJ3MgcHJlbWlzZTogcHVibGlzaGluZyBhIHJ1YnJpYyBvbmx5IGJ1aWxkcyB0cnVzdCBpZiBjaXRpemVucyBoYXZlIHRoZSBjYXBhY2l0eSB0byBjb250ZXN0IGl0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2FjLTItY29ubmVjdCcsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2Nvbm5lY3QnLFxuICAgICAgICAgICAgbGFiZWw6ICdDb25uZWN0IHRvIFRleHQgQicsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdIb3cgd291bGQgdGhlIGF1dGhvciBvZiBUZXh0IEIgcmVzcG9uZCB0byB0aGUgaWRlYSB0aGF0IGEgdHJhbnNwYXJlbnQgcnVicmljIGlzIGVub3VnaCB0byBlYXJuIHB1YmxpYyB0cnVzdD8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogMjQsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogdHJ1ZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnaGFuYScsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIlRleHQgQiBpbnNpc3RzIHRydXN0IGNvbWVzIGZyb20gYmVpbmcgaGVhcmQsIG5vdCBqdXN0IHNjb3JlZFx1MjAxNGEgcnVicmljIGV4cGxhaW5zIGEgcnVsZSwgd2hlcmVhcyBtZXJjeSBsaXN0ZW5zIHRvIHRoZSBzdG9yeSBiZWhpbmQgdGhlIGV4Y2VwdGlvbi5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnUmljaCBjcm9zcy10ZXh0IHN5bnRoZXNpcyEgSGFuYSBicmlkZ2VkIFRleHQgQVxcJ3MgcHJvY2VkdXJhbCBjbGFyaXR5IHdpdGggVGV4dCBCXFwncyBodW1hbiBkaWduaXR5LicsXG4gICAgICAgICAgICB0cmFuc2NyaXB0SW5zaWdodDpcbiAgICAgICAgICAgICAgJ0hhbmEgY29udHJhc3RlZCBUZXh0IEFcXCdzIHByb2NlZHVyYWwgdHJhbnNwYXJlbmN5IHdpdGggVGV4dCBCXFwncyBhcmd1bWVudCB0aGF0IGxlZ2l0aW1hY3kgcmVxdWlyZXMgYmVpbmcgaGVhcmQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYWMtMi1jbGFyaWZ5JyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnY2xhcmlmeScsXG4gICAgICAgICAgICBsYWJlbDogJ0NsYXJpZnknLFxuICAgICAgICAgICAgcHJvbXB0OlxuICAgICAgICAgICAgICAnQ291bGQgeW91IGRlZmluZSB3aGF0IGNvdW50cyBhcyBhbiBcImluc3BlY3RhYmxlXCIgcnVicmljIHZlcnN1cyBhIGJsYWNrLWJveCBzY29yZSBpbiBUZXh0IEE/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDE4LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IGZhbHNlLFxuICAgICAgICAgICAgcmVzcG9uZGVySWQ6ICdtYXlhJyxcbiAgICAgICAgICAgIHBlZXJSZXNwb25zZTpcbiAgICAgICAgICAgICAgJ1wiVGV4dCBBIG1lYW5zIHdlaWdodHMgYW5kIHRocmVzaG9sZHMgYXJlIHByaW50ZWQgaW4gcGxhaW4gbGFuZ3VhZ2VcdTIwMTRub3QgaGlkZGVuIGluc2lkZSBwcm9wcmlldGFyeSBjb2RlLlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdDbGVhciBkaXN0aW5jdGlvbiEgUGlubmluZyBkb3duIGtleSB0ZXJtcyBrZWVwcyB0aGUgc2VtaW5hciByaWdvcm91cy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdhYy0yLWNsb3NlZCcsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2Nsb3NlZCcsXG4gICAgICAgICAgICBsYWJlbDogJ0Nsb3NlZCBRdWVzdGlvbicsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdTbyBkbyB3ZSBhbGwgYWdyZWUgdGhhdCBUZXh0IEEgaXMgYmFzaWNhbGx5IHJpZ2h0IGFib3V0IHRyYW5zcGFyZW5jeT8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogNCxcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiBmYWxzZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnbWF5YScsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIlllYWgsIEkgZ3Vlc3MgdHJhbnNwYXJlbmN5IGlzIG1vc3RseSBnb29kLlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdMZWFkaW5nIGNvbnNlbnN1cyBxdWVzdGlvbjogYXNraW5nIFwiZG8gd2UgYWxsIGFncmVlXCIgc2h1dHMgZG93biBwcm9kdWN0aXZlIGRpc2FncmVlbWVudC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FjLTMnLFxuICAgICAgICBzcGVha2VySWQ6ICdsZW8nLFxuICAgICAgICBjbGFpbVF1YWxpdHk6ICdzdXBlcmZpY2lhbCcsXG4gICAgICAgIGNsYWltVGV4dDpcbiAgICAgICAgICAnXCJUaGVuIHdlIHNob3VsZCBqdXN0IGJhbiBhdXRvbWF0ZWQgc3lzdGVtcyBpbiBjaXZpYyBsaWZlIGFsdG9nZXRoZXIuIFBlb3BsZSBnb3QgYWxvbmcgZmluZSB3aXRoIGh1bWFuIGNvbW1pdHRlZXMgZm9yIGNlbnR1cmllcy5cIicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2FjLTMtbnVkZ2UnLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdudWRnZScsXG4gICAgICAgICAgICBsYWJlbDogJ0dlbnRsZSBOdWRnZScsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdMZW8sIHlvdVxcJ3JlIHBvaW50aW5nIHRvIHNvbWV0aGluZyB2aXRhbCBhYm91dCBodW1hbiBhY2NvdW50YWJpbGl0eVx1MjAxNHdoYXQgbWlnaHQgYSBza2VwdGljIHNheSBhYm91dCB0aGUgYmlhc2VzIG9mIHRob3NlIHBhc3QgaHVtYW4gY29tbWl0dGVlcz8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogMjgsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogdHJ1ZSxcbiAgICAgICAgICAgIGlzU3BlY2lhbDogdHJ1ZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnbGVvJyxcbiAgICAgICAgICAgIHBlZXJSZXNwb25zZTpcbiAgICAgICAgICAgICAgJ1wiT2theSwgZmFpclx1MjAxNGhpc3RvcmljYWwgY29tbWl0dGVlcyByb3V0aW5lbHkgZXhjbHVkZWQgb3V0c2lkZXJzIGJlaGluZCBjbG9zZWQgZG9vcnMuIFJvbWFudGljaXppbmcgdGhlIHBhc3QgaWdub3JlcyB3aHkgcmVmb3JtZXJzIHdhbnRlZCBzdGFuZGFyZCBydWxlcyBpbiB0aGUgZmlyc3QgcGxhY2UuXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ01hc3RlcmZ1bCBnZW50bGUgbnVkZ2UhIFlvdSBhZmZpcm1lZCBMZW9cXCdzIGNvcmUgdmFsdWUgd2hpbGUgcHJvbXB0aW5nIHNlbGYtcmV2aXNpb24uJyxcbiAgICAgICAgICAgIHRyYW5zY3JpcHRJbnNpZ2h0OlxuICAgICAgICAgICAgICAnTGVvIHJldmlzZWQgaGlzIGFic29sdXRpc206IGh1bWFuIGNvbW1pdHRlZXMgYWxzbyBoYXJib3JlZCBvcGFxdWUgYmlhcywgZXhwbGFpbmluZyB3aHkgc3RhbmRhcmRpemVkIHJ1bGVzIGVtZXJnZWQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYWMtMy1ldmlkZW5jZScsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2V2aWRlbmNlJyxcbiAgICAgICAgICAgIGxhYmVsOiAnQXNrIGZvciBFdmlkZW5jZScsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdXaGF0IGhpc3RvcmljYWwgb3IgdGV4dHVhbCBldmlkZW5jZSBmcm9tIFRleHQgQiBzaG93cyBodW1hbiBjb21taXR0ZWVzIGFjdHVhbGx5IGRlbGl2ZXJlZCBmYWlyZXIgb3V0Y29tZXMgd2l0aG91dCBvdmVyc2lnaHQ/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDI0LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IHRydWUsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ3ByaXlhJyxcbiAgICAgICAgICAgIHBlZXJSZXNwb25zZTpcbiAgICAgICAgICAgICAgJ1wiVGV4dCBCIGFjdHVhbGx5IGNvbmNlZGVzIHRoYXQgdW5ndWlkZWQgZGlzY3JldGlvbiBicmVlZHMgZmF2b3JpdGlzbVx1MjAxNGl0IG5ldmVyIGFyZ3VlcyBmb3IgcmVtb3Zpbmcgc3RhbmRhcmRzLCBvbmx5IGZvciBrZWVwaW5nIGFuIGFwcGVhbHMgZG9vciBvcGVuLlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdTaGFycCBldmlkZW5jZSBjaGVjayEgUHJpeWEgc2hvd2VkIFRleHQgQiBpcyBmYXIgbW9yZSBudWFuY2VkIHRoYW4gYW4gYWxsLW91dCBiYW4uJyxcbiAgICAgICAgICAgIHRyYW5zY3JpcHRJbnNpZ2h0OlxuICAgICAgICAgICAgICAnUHJpeWEgbm90ZWQgVGV4dCBCIHJlamVjdHMgdW5jaGVja2VkIGh1bWFuIGRpc2NyZXRpb24gdG9vLCBhZHZvY2F0aW5nIHN0YW5kYXJkcyBwYWlyZWQgd2l0aCBhbiBhcHBlYWxzIGRvb3IuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYWMtMy1jb25uZWN0JyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnY29ubmVjdCcsXG4gICAgICAgICAgICBsYWJlbDogJ0Nvbm5lY3QgdG8gVGV4dCBCJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ0lmIHdlIGNvbWJpbmUgVGV4dCBBXFwncyBndWFyZHJhaWxzIHdpdGggVGV4dCBCXFwncyBtZXJjeSwgd2hhdCBoeWJyaWQgY2l2aWMgcHJvY2VzcyBjb3VsZCB3ZSBkZXNpZ24/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDIyLFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IGZhbHNlLFxuICAgICAgICAgICAgcmVzcG9uZGVySWQ6ICdoYW5hJyxcbiAgICAgICAgICAgIHBlZXJSZXNwb25zZTpcbiAgICAgICAgICAgICAgJ1wiTWF5YmUgc29mdHdhcmUgZmxhZ3Mgcm91dGluZSBhcHByb3ZhbHMgcmFwaWRseSwgd2hpbGUgYW55IGRlbmlhbCBhdXRvbWF0aWNhbGx5IGdvZXMgdG8gYSBodW1hbiByZXZpZXcgcGFuZWwgd2l0aCB0aGUgYXBwbGljYW50XFwncyBjb250ZXh0LlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdDb25zdHJ1Y3RpdmUgc3ludGhlc2lzISBIYW5hIGJlZ2FuIHNrZXRjaGluZyBhIHJlYWwtd29ybGQgaHlicmlkIGluc3RpdHV0aW9uLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2FjLTMtY2xvc2VkJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnY2xvc2VkJyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ2xvc2VkIFF1ZXN0aW9uJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ1dvdWxkIHlvdSByZWFsbHkgd2FudCB0byB3YWl0IHNpeCBtb250aHMgZm9yIGEgcGFwZXIgZm9ybT8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogNCxcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiBmYWxzZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnbGVvJyxcbiAgICAgICAgICAgIHBlZXJSZXNwb25zZTpcbiAgICAgICAgICAgICAgJ1wiTm8sIG9idmlvdXNseSBub2JvZHkgd2FudHMgdG8gd2FpdC5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnUmhldG9yaWNhbCBjbG9zZWQgcXVlc3Rpb246IGl0IHNjb3JlcyBhIHF1aWNrIHBvaW50IGJ1dCBoYWx0cyBkZWVwZXIgcmVhc29uaW5nLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWMtNCcsXG4gICAgICAgIHNwZWFrZXJJZDogJ3ByaXlhJyxcbiAgICAgICAgY2xhaW1RdWFsaXR5OiAnbnVhbmNlZCcsXG4gICAgICAgIGNsYWltVGV4dDpcbiAgICAgICAgICAnXCJNYXliZSB0aGUgcmVhbCBkaXZpZGUgaXNuXFwndCBodW1hbiB2ZXJzdXMgbWFjaGluZSwgYnV0IHJldmVyc2libGUgdmVyc3VzIGlycmV2ZXJzaWJsZSBkZWNpc2lvbnNcdTIwMTR3aGVyZSB0aGUgc3Rha2VzIGRlbWFuZCBhIGxpc3RlbmluZyBlYXIuXCInLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdhYy00LWNvbm5lY3QnLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdjb25uZWN0JyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ29ubmVjdCB0byBUZXh0IEInLFxuICAgICAgICAgICAgcHJvbXB0OlxuICAgICAgICAgICAgICAnSG93IGRvZXMgUHJpeWFcXCdzIFwicmV2ZXJzaWJpbGl0eVwiIHRocmVzaG9sZCByZWNvbmNpbGUgVGV4dCBBXFwncyBjYWxsIGZvciBzY2FsZSB3aXRoIFRleHQgQlxcJ3MgY2FsbCBmb3IgbW9yYWwgd2l0bmVzcz8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogMzAsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogdHJ1ZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnaGFuYScsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIkl0IHJlc29sdmVzIHRoZWlyIHRlbnNpb24hIExvdy1zdGFrZXMsIHJldmVyc2libGUgdGFza3MgY2FuIHNjYWxlIHRocm91Z2ggVGV4dCBBXFwncyBhdWRpdHMsIHdoaWxlIGhpZ2gtc3Rha2VzLCBsaWZlLWFsdGVyaW5nIHJ1bGluZ3MgcmVxdWlyZSBUZXh0IEJcXCdzIGh1bWFuIGRlbGliZXJhdGlvbiBhbmQgYXBwZWFsLlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdDYXBzdG9uZSBzeW50aGVzaXMhIFRoZSBjaXJjbGUgdW5pZmllZCBib3RoIHRleHRzIGFyb3VuZCBhIGNsZWFyIGV0aGljYWwgdGhyZXNob2xkLicsXG4gICAgICAgICAgICB0cmFuc2NyaXB0SW5zaWdodDpcbiAgICAgICAgICAgICAgJ0hhbmEgc3ludGhlc2l6ZWQgYm90aCB0ZXh0czogc2NhbGUgcmV2ZXJzaWJsZSByb3V0aW5lcyB2aWEgdHJhbnNwYXJlbnQgYXVkaXRzLCByZXNlcnZlIGh1bWFuIGRlbGliZXJhdGlvbiBmb3IgaXJyZXZlcnNpYmxlIHN0YWtlcy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdhYy00LWFzc3VtcHRpb24nLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdhc3N1bXB0aW9uJyxcbiAgICAgICAgICAgIGxhYmVsOiAnUHJvYmUgQXNzdW1wdGlvbicsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdDb3VudGVyZmFjdHVhbDogZXZlbiBpbiBcInNtYWxsXCIgcmV2ZXJzaWJsZSBkZWNpc2lvbnMsIHdoYXQgaGFwcGVucyBpZiB0aG91c2FuZHMgb2YgbWlub3IgYXV0b21hdGVkIGVycm9ycyBjb21wb3VuZCBvbiB0aGUgc2FtZSBuZWlnaGJvcmhvb2Q/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDI4LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IHRydWUsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ2Rldm9uJyxcbiAgICAgICAgICAgIHBlZXJSZXNwb25zZTpcbiAgICAgICAgICAgICAgJ1wiV2hvYVx1MjAxNGN1bXVsYXRpdmUgc21hbGwgZXJyb3JzIHN0b3AgZmVlbGluZyByZXZlcnNpYmxlIHdoZW4gdGhleSBoaXQgdGhlIHNhbWUgY29tbXVuaXR5IGV2ZXJ5IHdlZWsuIFRoYXQgbWVhbnMgd2UgbmVlZCBjb2xsZWN0aXZlIGF1ZGl0cywgbm90IGp1c3QgaW5kaXZpZHVhbCBhcHBlYWxzLlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdCcmlsbGlhbnQgY291bnRlcmZhY3R1YWwhIERldm9uIGVsZXZhdGVkIHRoZSBpbnNpZ2h0IGZyb20gaW5kaXZpZHVhbCBjYXNlcyB0byBzeXN0ZW1pYyBpbXBhY3QuJyxcbiAgICAgICAgICAgIHRyYW5zY3JpcHRJbnNpZ2h0OlxuICAgICAgICAgICAgICAnRGV2b24gYWRkZWQgc3lzdGVtaWMgYXdhcmVuZXNzOiBzbWFsbCBcInJldmVyc2libGVcIiBlcnJvcnMgY29tcG91bmQgdW5mYWlybHkgdW5sZXNzIG1vbml0b3JlZCBieSBjb21tdW5pdHktbGV2ZWwgYXVkaXRzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2FjLTQtY2xhcmlmeScsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2NsYXJpZnknLFxuICAgICAgICAgICAgbGFiZWw6ICdDbGFyaWZ5JyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ1dobyBnZXRzIHRvIGRlY2lkZSB3aGljaCBjaXZpYyBkZWNpc2lvbnMgY291bnQgYXMgXCJpcnJldmVyc2libGVcIiBlbm91Z2ggdG8gcmVxdWlyZSBhIGh1bWFuIHBhbmVsPycsXG4gICAgICAgICAgICBkZXB0aERlbHRhOiAyMixcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiBmYWxzZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnbWF5YScsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIkFmZmVjdGVkIHJlc2lkZW50cyBzaG91bGQgY28td3JpdGUgdGhhdCB0aHJlc2hvbGRcdTIwMTRvdGhlcndpc2UgdGhlIGFnZW5jeSBzZWVraW5nIHNwZWVkIHdpbGwgZGVmaW5lIGFsbW9zdCBldmVyeXRoaW5nIGFzIGxvdy1zdGFrZXMuXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ0luY2lzaXZlIGNsYXJpZnlpbmcgcXVlc3Rpb24hIE1heWEgc3VyZmFjZWQgdGhlIHF1ZXN0aW9uIG9mIGRlbW9jcmF0aWMgZ292ZXJuYW5jZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdhYy00LWNsb3NlZCcsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2Nsb3NlZCcsXG4gICAgICAgICAgICBsYWJlbDogJ0Nsb3NlZCBRdWVzdGlvbicsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdJcyByZXZlcnNpYmlsaXR5IGEgZ29vZCBjcml0ZXJpb24gdG8gd3JhcCB1cCB3aXRoPycsXG4gICAgICAgICAgICBkZXB0aERlbHRhOiA1LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IGZhbHNlLFxuICAgICAgICAgICAgcmVzcG9uZGVySWQ6ICdwcml5YScsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIlllcywgSSB0aGluayBpdCB3b3Jrcy5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnQ2xvc2VkIHdyYXAtdXA6IGluc3RlYWQgb2YgYXNraW5nIHllcy9ubywgaW52aXRlIHBlZXJzIHRvIHRlc3Qgb3Igc3ludGhlc2l6ZSB0aGUgcHJpbmNpcGxlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWMtNScsXG4gICAgICAgIHNwZWFrZXJJZDogJ2hhbmEnLFxuICAgICAgICBjbGFpbVF1YWxpdHk6ICdudWFuY2VkJyxcbiAgICAgICAgY2xhaW1UZXh0OlxuICAgICAgICAgICdcIlNvIGEgdHJ1c3R3b3J0aHkgY2l2aWMgc3lzdGVtIG5lZWRzIHRocmVlIGxlZ3M6IG9wZW4gY3JpdGVyaWEgZnJvbSBUZXh0IEEsIGh1bWFuIGFwcGVhbCBmcm9tIFRleHQgQiwgYW5kIHB1YmxpYyBhdWRpdHMgZm9yIGhpZGRlbiBwYXR0ZXJucy5cIicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2FjLTUtYXNzdW1wdGlvbicsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2Fzc3VtcHRpb24nLFxuICAgICAgICAgICAgbGFiZWw6ICdQcm9iZSBBc3N1bXB0aW9uJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ1doYXQgaW5zdGl0dXRpb25hbCBpbmNlbnRpdmUgd291bGQgYWN0dWFsbHkga2VlcCB0aG9zZSBwdWJsaWMgYXVkaXRzIGluZGVwZW5kZW50IHRlbiB5ZWFycyBhZnRlciB0aGUgY2hhcnRlciBpcyBzaWduZWQ/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDI4LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IHRydWUsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ21heWEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJSb3RhdGluZyBjaXRpemVuIHJldmlldyBib2FyZHMgd2l0aCByZWFsIHZldG8gcG93ZXJcdTIwMTRvdGhlcndpc2UgYXVkaXRzIGJlY29tZSBjZXJlbW9uaWFsIHBhcGVyd29yay5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnRGVlcCBpbnN0aXR1dGlvbmFsIHByb2JlISBUaGUgY2lyY2xlIGFuY2hvcmVkIGlkZWFscyBpbiBkdXJhYmxlIGNpdmljIGRlc2lnbi4nLFxuICAgICAgICAgICAgdHJhbnNjcmlwdEluc2lnaHQ6XG4gICAgICAgICAgICAgICdNYXlhIHByb3Bvc2VkIHJvdGF0aW5nIGNpdGl6ZW4gcmV2aWV3IGJvYXJkcyB3aXRoIHZldG8gcG93ZXIgc28gcHVibGljIGF1ZGl0cyBzdGF5IGluZGVwZW5kZW50IG92ZXIgdGltZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdhYy01LWV2aWRlbmNlJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnZXZpZGVuY2UnLFxuICAgICAgICAgICAgbGFiZWw6ICdBc2sgZm9yIEV2aWRlbmNlJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ1doaWNoIGxpbmUgYWNyb3NzIFRleHQgQSBvciBUZXh0IEIgYmVzdCBhbmNob3JzIHRoaXMgdGhyZWUtcGFydCBmcmFtZXdvcmsgZm9yIG91ciBjbG9zaW5nIGNvbnNlbnN1cz8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogMjQsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogdHJ1ZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAncHJpeWEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJUZXh0IEJcXCdzIGNsb3NpbmcgbGluZVx1MjAxNFxcJ2VmZmljaWVuY3kgc2VydmVzIGp1c3RpY2Ugb25seSB3aGVuIGp1c3RpY2UgY2FuIHN0aWxsIGludGVycnVwdCBpdFxcJ1x1MjAxNGNhcHR1cmVzIG91ciB3aG9sZSB0YWJsZVxcJ3MgY29uY2x1c2lvbi5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnVGV4dC1hbmNob3JlZCBzeW50aGVzaXMhIFByaXlhIGNyb3duZWQgdGhlIHNlbWluYXIgd2l0aCByZXNvbmFudCBldmlkZW5jZS4nLFxuICAgICAgICAgICAgdHJhbnNjcmlwdEluc2lnaHQ6XG4gICAgICAgICAgICAgICdQcml5YSBhbmNob3JlZCB0aGUgc2VtaW5hclxcJ3Mgc3ludGhlc2lzIGluIFRleHQgQjogZWZmaWNpZW5jeSBzZXJ2ZXMganVzdGljZSBvbmx5IHdoZW4ganVzdGljZSBjYW4gc3RpbGwgaW50ZXJydXB0IGl0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2FjLTUtY2xhcmlmeScsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2NsYXJpZnknLFxuICAgICAgICAgICAgbGFiZWw6ICdDbGFyaWZ5JyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ0hvdyB3b3VsZCB3ZSBleHBsYWluIHRoaXMgdGhyZWUtbGVnIHN0YW5kYXJkIGluIG9uZSBzZW50ZW5jZSB0byBhIGNpdHkgY291bmNpbCBtZW1iZXI/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDIwLFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IGZhbHNlLFxuICAgICAgICAgICAgcmVzcG9uZGVySWQ6ICdkZXZvbicsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIkF1dG9tYXRlIGZvciBjb25zaXN0ZW5jeSwgYXVkaXQgZm9yIGRpc3BhcmF0ZSBpbXBhY3QsIGFuZCBhbHdheXMgcHJlc2VydmUgYSBodW1hbiBkb29yIGZvciBtZXJjeS5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnQ3Jpc3AgZGlzdGlsbGF0aW9uISBDbGVhciBjaXZpYyBsYW5ndWFnZSBtYWtlcyBzZW1pbmFyIGluc2lnaHQgYWN0aW9uYWJsZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdhYy01LWNsb3NlZCcsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2Nsb3NlZCcsXG4gICAgICAgICAgICBsYWJlbDogJ0Nsb3NlZCBRdWVzdGlvbicsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdEb2VzIGV2ZXJ5b25lIGZlZWwgZmluaXNoZWQgd2l0aCB0aGlzIHRvcGljIG5vdz8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogNSxcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiBmYWxzZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnaGFuYScsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIlN1cmUsIHdlIGNvdmVyZWQgYSBsb3QuXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ0Nsb3NlZCBjaGVjay1pbjogZXZlbiBhdCB0aGUgZmluaXNoIGxpbmUsIG9wZW4gcHJvbXB0cyB5aWVsZCBzdHJvbmdlciBzeW50aGVzaXMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZW1vcnktaGlzdG9yaWNhbC10cnV0aCcsXG4gICAgYmFkZ2U6ICdTZW1pbmFyIElJJyxcbiAgICB0aXRsZTogJ01lbW9yeSAmIEhpc3RvcmljYWwgVHJ1dGgnLFxuICAgIHRleHRBVGl0bGU6ICdUZXh0IEE6IE9mZmljaWFsIEFyY2hpdmFsIENocm9uaWNsZScsXG4gICAgdGV4dEJUaXRsZTogJ1RleHQgQjogT3JhbCBIaXN0b3JpZXMgZnJvbSB0aGUgTWFyZ2luJyxcbiAgICBjb25jbHVzaW9uVGl0bGU6ICdUcnV0aCBFbWVyZ2VzIGluIHRoZSBEaWFsb2d1ZSBCZXR3ZWVuIEFyY2hpdmVzJyxcbiAgICBjb25jbHVzaW9uU3VtbWFyeTpcbiAgICAgICdZb3VyIHJvdW5kdGFibGUgZGlzY292ZXJlZCB0aGF0IG9mZmljaWFsIHJlY29yZHMgYW5kIGxpdmVkIG9yYWwgdGVzdGltb255IGFyZSBub3Qgcml2YWxzIHRvIGNhbmNlbCBlYWNoIG90aGVyIG91dCwgYnV0IGNvbXBsZW1lbnRhcnkgbGVuc2VzIHdob3NlIGZyaWN0aW9uIHJldmVhbHMgd2hvIGhlbGQgdGhlIHBlblx1MjAxNGFuZCB3aG9zZSB2b2ljZXMgbXVzdCBiZSByZXN0b3JlZC4nLFxuICAgIHR1cm5zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWgtMScsXG4gICAgICAgIHNwZWFrZXJJZDogJ2xlbycsXG4gICAgICAgIGNsYWltUXVhbGl0eTogJ3N1cGVyZmljaWFsJyxcbiAgICAgICAgY2xhaW1UZXh0OlxuICAgICAgICAgICdcIk9mZmljaWFsIGFyY2hpdmVzIGFyZSB3cml0dGVuIGF0IHRoZSB0aW1lIHdpdGggZGF0ZXMgYW5kIHNpZ25hdHVyZXMuIE9yYWwgaGlzdG9yaWVzIGFyZSBqdXN0IHBlcnNvbmFsIG1lbW9yaWVzLCBzbyBoaXN0b3JpYW5zIHNob3VsZCBzdGljayB0byBUZXh0IEEuXCInLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtaC0xLWN1cnZlYmFsbCcsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2N1cnZlYmFsbCcsXG4gICAgICAgICAgICBsYWJlbDogJ0N1cnZlYmFsbCBEaWxlbW1hJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ0lmIGEgdG93blxcJ3Mgb2ZmaWNpYWwgbGVkZ2VyIGRlbGliZXJhdGVseSBvbWl0dGVkIGRpc3BsYWNlZCBsYWJvcmVycyBmcm9tIGl0cyBjZW5zdXMsIHdvdWxkIFwic3RpY2tpbmcgdG8gVGV4dCBBXCIgcmVjb3JkIGhpc3Rvcnkgb3IgZXJhc2UgaXQ/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDMwLFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IHRydWUsXG4gICAgICAgICAgICBpc1NwZWNpYWw6IHRydWUsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ21heWEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJFeGFjdGx5XHUyMDE0YSB0aW1lc3RhbXBlZCBkb2N1bWVudCBjYW4gYmUgZmFjdHVhbGx5IHByZWNpc2UgYWJvdXQgd2hhdCBpdCBjb3VudHMgd2hpbGUgc3RpbGwgYmVpbmcgcHJvZm91bmRseSBkZWNlcHRpdmUgYWJvdXQgd2hvIGl0IGxlYXZlcyBvdXQuXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ0VsZWN0cmlmeWluZyBjb3VudGVyZmFjdHVhbCEgTWF5YSBleHBvc2VkIHRoZSBkaWZmZXJlbmNlIGJldHdlZW4gcHJlY2lzaW9uIGFuZCBjb21wbGV0ZW5lc3MuJyxcbiAgICAgICAgICAgIHRyYW5zY3JpcHRJbnNpZ2h0OlxuICAgICAgICAgICAgICAnTWF5YSBkaXN0aW5ndWlzaGVkIHByZWNpc2lvbiBmcm9tIGNvbXBsZXRlbmVzczogYW4gb2ZmaWNpYWwgbGVkZ2VyIGNhbiBiZSBhY2N1cmF0ZSBvbiBpdHMgb3duIHRlcm1zIHdoaWxlIGVyYXNpbmcgZXhjbHVkZWQgcGVvcGxlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ21oLTEtYXNzdW1wdGlvbicsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2Fzc3VtcHRpb24nLFxuICAgICAgICAgICAgbGFiZWw6ICdQcm9iZSBBc3N1bXB0aW9uJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ1doYXQgYXNzdW1wdGlvbiBhcmUgd2UgbWFraW5nIHdoZW4gd2UgdHJlYXQgb2ZmaWNpYWwgc2NyaWJlcyBhcyBuZXV0cmFsIG9ic2VydmVycyByYXRoZXIgdGhhbiBwZW9wbGUgd2l0aCBwb2xpdGljYWwgc3Rha2VzPycsXG4gICAgICAgICAgICBkZXB0aERlbHRhOiAyNixcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiB0cnVlLFxuICAgICAgICAgICAgcmVzcG9uZGVySWQ6ICdwcml5YScsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIldlXFwncmUgYXNzdW1pbmcgaW5zdGl0dXRpb25hbCBpbmsgaXMgdW5iaWFzZWQhIFRleHQgQVxcJ3MgYXV0aG9ycyB3b3JrZWQgZm9yIHRoZSBnb3Zlcm5vclx1MjAxNHRoZWlyIHNpbGVuY2Ugb24gcHJvdGVzdHMgaXMgaXRzZWxmIGEgcG9saXRpY2FsIGNob2ljZS5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnU2hhcnAgYXNzdW1wdGlvbiBwcm9iZSEgUHJpeWEgc3BvdGxpZ2h0ZWQgYXV0aG9yc2hpcCBhbmQgcG93ZXIgaW5zaWRlIFRleHQgQS4nLFxuICAgICAgICAgICAgdHJhbnNjcmlwdEluc2lnaHQ6XG4gICAgICAgICAgICAgICdQcml5YSB1bmNvdmVyZWQgVGV4dCBBXFwncyBpbnN0aXR1dGlvbmFsIGJpYXM6IG9mZmljaWFsIHNpbGVuY2VzIG9uIHB1YmxpYyBkaXNzZW50IHJlZmxlY3QgdGhlIHNjcmliZVxcJ3MgcG9saXRpY2FsIGFsbGVnaWFuY2UuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbWgtMS1jbGFyaWZ5JyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnY2xhcmlmeScsXG4gICAgICAgICAgICBsYWJlbDogJ0NsYXJpZnknLFxuICAgICAgICAgICAgcHJvbXB0OlxuICAgICAgICAgICAgICAnQXJlIHlvdSBzYXlpbmcgb3JhbCBoaXN0b3JpZXMgbGFjayBmYWN0dWFsIGRhdGVzLCBvciB0aGF0IHRoZXkgdGVsbCB1cyBhIGRpZmZlcmVudCBraW5kIG9mIGhpc3RvcmljYWwgdHJ1dGg/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDIwLFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IGZhbHNlLFxuICAgICAgICAgICAgcmVzcG9uZGVySWQ6ICdsZW8nLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJJIG1lYW50IGRhdGVzIGFuZCBudW1iZXJzIGNhbiBkcmlmdCBvdmVyIGRlY2FkZXNcdTIwMTR0aG91Z2ggSSBhZG1pdCBvcmFsIGFjY291bnRzIGNhcHR1cmUgbGl2ZWQgZmVlbGluZ3MgYXJjaGl2ZXMgc2tpcC5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnVGhvdWdodGZ1bCBjbGFyaWZpY2F0aW9uISBZb3UgaGVscGVkIExlbyBudWFuY2UgaGlzIG9wZW5pbmcgc3RhbmNlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ21oLTEtY2xvc2VkJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnY2xvc2VkJyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ2xvc2VkIFF1ZXN0aW9uJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ0RvblxcJ3QgeW91IHRoaW5rIG9yYWwgaGlzdG9yaWVzIGFyZSBpbXBvcnRhbnQgdG9vPycsXG4gICAgICAgICAgICBkZXB0aERlbHRhOiA0LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IGZhbHNlLFxuICAgICAgICAgICAgcmVzcG9uZGVySWQ6ICdsZW8nLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJJIGd1ZXNzIHRoZXkgY2FuIGJlIGludGVyZXN0aW5nLCB5ZWFoLlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdZZXMvbm8gbnVkZ2U6IGl0IG51ZGdlZCBwb2xpdGVuZXNzIHdpdGhvdXQgY2hhbGxlbmdpbmcgdGhlIHVuZGVybHlpbmcgc3RhbmRhcmQgb2YgZXZpZGVuY2UuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtaC0yJyxcbiAgICAgICAgc3BlYWtlcklkOiAnaGFuYScsXG4gICAgICAgIGNsYWltUXVhbGl0eTogJ2VtZXJnaW5nJyxcbiAgICAgICAgY2xhaW1UZXh0OlxuICAgICAgICAgICdcIkluIFRleHQgQiwgdGhyZWUgZWxkZXJzIHJlbWVtYmVyIHRoZSBoYXJib3Igc3RyaWtlIGRpZmZlcmVudGx5IGluIHNtYWxsIGRldGFpbHMsIHlldCBhbGwgdGhyZWUgZGVzY3JpYmUgdGhlIGV4YWN0IHNhbWUgdHVybmluZyBwb2ludCBpbiBzb2xpZGFyaXR5LlwiJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbWgtMi1ldmlkZW5jZScsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2V2aWRlbmNlJyxcbiAgICAgICAgICAgIGxhYmVsOiAnQXNrIGZvciBFdmlkZW5jZScsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdIb3cgY2FuIGhpc3RvcmlhbnMgY29ycm9ib3JhdGUgdGhhdCBzaGFyZWQgdHVybmluZyBwb2ludCBpbiBUZXh0IEIgdXNpbmcgaW5kaXJlY3QgY2x1ZXNcdTIwMTRsaWtlIHNoaXBwaW5nIGRlbGF5c1x1MjAxNGhpZGRlbiBpbnNpZGUgVGV4dCBBPycsXG4gICAgICAgICAgICBkZXB0aERlbHRhOiAyOCxcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiB0cnVlLFxuICAgICAgICAgICAgcmVzcG9uZGVySWQ6ICdkZXZvbicsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIkxvb2sgYXQgVGV4dCBBXFwncyBkb2NrIGxlZGdlciBmb3IgT2N0b2JlciEgSXQgbmV2ZXIgc2F5cyB0aGUgd29yZCBcXCdzdHJpa2UsXFwnIHlldCBjYXJnbyBkcm9wcGVkIDcwJSB0aGF0IHdlZWtcdTIwMTRUZXh0IEEgYWNjaWRlbnRhbGx5IGNvbmZpcm1zIFRleHQgQiFcIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnRGV0ZWN0aXZlLWxldmVsIGV2aWRlbmNlIG1vdmUhIERldm9uIGNyb3NzLWV4YW1pbmVkIGJvdGggdGV4dHMgbGlrZSBhIHRydWUgaGlzdG9yaWFuLicsXG4gICAgICAgICAgICB0cmFuc2NyaXB0SW5zaWdodDpcbiAgICAgICAgICAgICAgJ0Rldm9uIGNyb3NzLXJlZmVyZW5jZWQgVGV4dCBBXFwncyB1bmV4cGxhaW5lZCA3MCUgY2FyZ28gZHJvcCB0byBjb3Jyb2JvcmF0ZSBUZXh0IEJcXCdzIG9yYWwgYWNjb3VudHMgb2YgdGhlIGhhcmJvciBzdHJpa2UuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbWgtMi1jbGFyaWZ5JyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnY2xhcmlmeScsXG4gICAgICAgICAgICBsYWJlbDogJ0NsYXJpZnknLFxuICAgICAgICAgICAgcHJvbXB0OlxuICAgICAgICAgICAgICAnV2h5IG1pZ2h0IGRpZmZlcmluZyBtaW5vciBkZXRhaWxzIGFjcm9zcyB0aHJlZSB3aXRuZXNzZXMgYWN0dWFsbHkgc3RyZW5ndGhlblx1MjAxNHJhdGhlciB0aGFuIHdlYWtlblx1MjAxNGNyZWRpYmlsaXR5PycsXG4gICAgICAgICAgICBkZXB0aERlbHRhOiAyMixcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiBmYWxzZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnaGFuYScsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIkJlY2F1c2UgaXQgc2hvd3MgdGhlaXIgc3RvcmllcyB3ZXJlblxcJ3QgcmVoZWFyc2VkIGZyb20gYSBzaW5nbGUgc2NyaXB0OyB0aGV5IGxpdmVkIHRoZSBzYW1lIGV2ZW50IGZyb20gdGhyZWUgY29ybmVycyBvZiB0aGUgZG9jay5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnR3JlYXQgaGlzdG9yaW9ncmFwaGljYWwgY2xhcmlmaWNhdGlvbiEgSGFuYSBhcnRpY3VsYXRlZCBpbmRlcGVuZGVudCB3aXRuZXNzIHZhbHVlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ21oLTItY29ubmVjdCcsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2Nvbm5lY3QnLFxuICAgICAgICAgICAgbGFiZWw6ICdDb25uZWN0IHRvIFRleHQgQicsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdXaGF0IGRvZXMgVGV4dCBCXFwncyBmcmFtaW5nIHN1Z2dlc3QgYWJvdXQgaG93IG1lbW9yeSBzaGFwZXMgYSBjb21tdW5pdHlcXCdzIGlkZW50aXR5IGxvbmcgYWZ0ZXIgYW4gZXZlbnQgZW5kcz8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogMjIsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogdHJ1ZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnbWF5YScsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIlRleHQgQiBzaG93cyBtZW1vcnkgaXNuXFwndCBqdXN0IGEgZHVzdHkgZmlsZVx1MjAxNGl0XFwncyBob3cgYSBjb21tdW5pdHkgZGVjaWRlcyB3aGF0IGNvdXJhZ2UgbG9va3MgbGlrZSBmb3IgdGhlIG5leHQgZ2VuZXJhdGlvbi5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnUmVzb25hbnQgbGl0ZXJhcnkgY29ubmVjdGlvbiEgTWF5YSBsaW5rZWQgdGVzdGltb255IHRvIGNpdmljIGlkZW50aXR5LicsXG4gICAgICAgICAgICB0cmFuc2NyaXB0SW5zaWdodDpcbiAgICAgICAgICAgICAgJ01heWEgb2JzZXJ2ZWQgdGhhdCBUZXh0IEIgdHJlYXRzIGNvbW11bmFsIG1lbW9yeSBhcyBhbiBhY3RpdmUgbW9yYWwgY29tcGFzcywgbm90IG1lcmVseSBhIHN0YXRpYyByZWNvcmQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbWgtMi1jbG9zZWQnLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdjbG9zZWQnLFxuICAgICAgICAgICAgbGFiZWw6ICdDbG9zZWQgUXVlc3Rpb24nLFxuICAgICAgICAgICAgcHJvbXB0OlxuICAgICAgICAgICAgICAnU28gd2VyZSB0aGUgZWxkZXJzIHRlbGxpbmcgdGhlIHRydXRoIHRoZW4/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDQsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogZmFsc2UsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ2hhbmEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJZZXMsIGZyb20gdGhlaXIgcGVyc3BlY3RpdmUgdGhleSB3ZXJlLlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdCaW5hcnkgcXVlc3Rpb246IGFza2luZyBcInRydWUgb3IgZmFsc2VcIiBmbGF0dGVucyBob3cgaGlzdG9yaWFucyB0cmlhbmd1bGF0ZSBzb3VyY2VzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWgtMycsXG4gICAgICAgIHNwZWFrZXJJZDogJ2Rldm9uJyxcbiAgICAgICAgY2xhaW1RdWFsaXR5OiAnc3VwZXJmaWNpYWwnLFxuICAgICAgICBjbGFpbVRleHQ6XG4gICAgICAgICAgJ1wiV2VsbCwgaWYgVGV4dCBBIGxlZnQgcGVvcGxlIG91dCwgbWF5YmUgd2Ugc2hvdWxkIGp1c3QgcmVwbGFjZSB0aGUgb2xkIGNpdHkgbW9udW1lbnQgd2l0aCBhIHBsYXF1ZSBmcm9tIFRleHQgQiBhbmQgbW92ZSBvbi5cIicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ21oLTMtbnVkZ2UnLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdudWRnZScsXG4gICAgICAgICAgICBsYWJlbDogJ0dlbnRsZSBOdWRnZScsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdEZXZvbiwgeW91IHdhbnQgdGhlIGNpdHkgdG8gdGVsbCBhIHRydWVyIHN0b3J5XHUyMDE0d2hhdCBtaWdodCB3ZSBsb3NlIGlmIHdlIGVyYXNlIHRoZSBvbGQgbW9udW1lbnQgZW50aXJlbHkgaW5zdGVhZCBvZiBwdXR0aW5nIGJvdGggaGlzdG9yaWVzIGluIHZpc2libGUgZGlhbG9ndWU/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDI4LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IHRydWUsXG4gICAgICAgICAgICBpc1NwZWNpYWw6IHRydWUsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ3ByaXlhJyxcbiAgICAgICAgICAgIHBlZXJSZXNwb25zZTpcbiAgICAgICAgICAgICAgJ1wiUHV0dGluZyB0aGVtIGluIGRpYWxvZ3VlIHRlYWNoZXMgZnV0dXJlIHZpc2l0b3JzICpob3cqIGhpc3Rvcnkgd2FzIG9uY2UgY3VyYXRlZFx1MjAxNHlvdSBzZWUgYm90aCB0aGUgbXl0aCB0aGF0IHdhcyBidWlsdCBhbmQgdGhlIHRydXRoIHRoYXQgY2hhbGxlbmdlZCBpdC5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnVGhvdWdodGZ1bCBnZW50bGUgbnVkZ2UhIFlvdSB0dXJuZWQgYSBxdWljayBmaXggaW50byBhIHJpY2ggZXRoaWNhbCBpbnF1aXJ5IG9uIHB1YmxpYyBtZW1vcnkuJyxcbiAgICAgICAgICAgIHRyYW5zY3JpcHRJbnNpZ2h0OlxuICAgICAgICAgICAgICAnUHJpeWEgYXJndWVkIHRoYXQgcGxhY2luZyBjb3VudGVyLW5hcnJhdGl2ZXMgaW4gZGlhbG9ndWUgd2l0aCBvbGRlciBtb251bWVudHMgdGVhY2hlcyBjaXRpemVucyBob3cgaGlzdG9yeSBpcyBjdXJhdGVkLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ21oLTMtYXNzdW1wdGlvbicsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2Fzc3VtcHRpb24nLFxuICAgICAgICAgICAgbGFiZWw6ICdQcm9iZSBBc3N1bXB0aW9uJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ1doYXQgYXNzdW1wdGlvbiBhcmUgd2UgbWFraW5nIGFib3V0IHdobyBob2xkcyB0aGUgYXV0aG9yaXR5IHRvZGF5IHRvIGRlY2lkZSB3aGljaCBzaW5nbGUgc3RvcnkgcmVwbGFjZXMgdGhlIGxhc3Qgb25lPycsXG4gICAgICAgICAgICBkZXB0aERlbHRhOiAyNixcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiB0cnVlLFxuICAgICAgICAgICAgcmVzcG9uZGVySWQ6ICdsZW8nLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJFdmVyeSBlcmEgdGhpbmtzICppdHMqIHN1bW1hcnkgaXMgZmluYWwuIERlc2lnbmluZyBzcGFjZSBmb3IgbXVsdGlwbGUgcHJpbWFyeSB2b2ljZXMga2VlcHMgcHVibGljIG1lbW9yeSBodW1ibGUgYW5kIG9wZW4gdG8gbmV3IGFyY2hpdmVzLlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdQcm9mb3VuZCBhc3N1bXB0aW9uIHByb2JlISBMZW8gY29ubmVjdGVkIHBhc3QgY3VyYXRpb24gdG8gcHJlc2VudCByZXNwb25zaWJpbGl0eS4nLFxuICAgICAgICAgICAgdHJhbnNjcmlwdEluc2lnaHQ6XG4gICAgICAgICAgICAgICdMZW8gd2FybmVkIGFnYWluc3QgYXNzdW1pbmcgYW55IHNpbmdsZSBlcmEgaG9sZHMgdGhlIGZpbmFsIHdvcmQsIGFkdm9jYXRpbmcgbXVsdGktdm9pY2UgcHVibGljIGFyY2hpdmVzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ21oLTMtZXZpZGVuY2UnLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdldmlkZW5jZScsXG4gICAgICAgICAgICBsYWJlbDogJ0FzayBmb3IgRXZpZGVuY2UnLFxuICAgICAgICAgICAgcHJvbXB0OlxuICAgICAgICAgICAgICAnRG9lcyBUZXh0IEIgaXRzZWxmIGFzayB0byBlcmFzZSBUZXh0IEEsIG9yIGRvZXMgaXQgYXNrIHRvIGJlIHJlYWQgYWxvbmdzaWRlIGl0PycsXG4gICAgICAgICAgICBkZXB0aERlbHRhOiAyMCxcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiBmYWxzZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnbWF5YScsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIkluIHRoZSBwcmVmYWNlLCBUZXh0IEIgbGl0ZXJhbGx5IHF1b3RlcyBUZXh0IEFcXCdzIGRhdGVzIHNvIHJlYWRlcnMgY2FuIHNlZSB0aGUgc2lsZW5jZSByaWdodCBuZXh0IHRvIHRoZSB0ZXN0aW1vbnkuXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ0Nsb3NlIHRleHR1YWwgcmVhZGluZyEgTWF5YSBwcm92ZWQgdGhlIHR3byB0ZXh0cyBiZWxvbmcgc2lkZSBieSBzaWRlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ21oLTMtY2xvc2VkJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnY2xvc2VkJyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ2xvc2VkIFF1ZXN0aW9uJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ1Nob3VsZCBjaXRpZXMgdGVhciBkb3duIG9sZCBtb251bWVudHMsIHllcyBvciBubz8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogNCxcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiBmYWxzZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnZGV2b24nLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJJIG1lYW4sIGl0IGRlcGVuZHMgb24gdGhlIG1vbnVtZW50LlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdQb2xhcml6aW5nIHllcy9ubyBwcm9tcHQ6IGl0IHNpbXBsaWZpZXMgYSBudWFuY2VkIGNpdmljIGRlYmF0ZSBpbnRvIGEgY29pbiBmbGlwLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWgtNCcsXG4gICAgICAgIHNwZWFrZXJJZDogJ3ByaXlhJyxcbiAgICAgICAgY2xhaW1RdWFsaXR5OiAnbnVhbmNlZCcsXG4gICAgICAgIGNsYWltVGV4dDpcbiAgICAgICAgICAnXCJXaGVuIHdlIHJlYWQgVGV4dCBBXFwncyBnYXBzIGFnYWluc3QgVGV4dCBCXFwncyB2b2ljZXMsIHRoZSBmcmljdGlvbiBiZXR3ZWVuIHRoZW0gYmVjb21lcyBhIHByaW1hcnkgc291cmNlIG9mIGl0cyBvd24uXCInLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtaC00LWNvbm5lY3QnLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdjb25uZWN0JyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ29ubmVjdCB0byBUZXh0IEInLFxuICAgICAgICAgICAgcHJvbXB0OlxuICAgICAgICAgICAgICAnSG93IGRvZXMgdHJlYXRpbmcgXCJmcmljdGlvbiBhcyBldmlkZW5jZVwiIGNoYW5nZSB0aGUgd2F5IHdlIHJlYWQgbmV3cyBhbmQgb2ZmaWNpYWwgcmVwb3J0cyBpbiBvdXIgb3duIHRpbWU/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDMwLFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IHRydWUsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ2hhbmEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJJdCB0cmFpbnMgdXMgdG8gYXNrIHR3byBxdWVzdGlvbnMgc2ltdWx0YW5lb3VzbHk6IHdoYXQgZG8gdGhlIG51bWJlcnMgZG9jdW1lbnQsIGFuZCB3aG9zZSBsaXZlZCBleHBlcmllbmNlIGlzblxcJ3QgeWV0IGluIHRoZSBzcHJlYWRzaGVldD9cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnVHJhbnNmZXItbGV2ZWwgc3ludGhlc2lzISBIYW5hIGNvbm5lY3RlZCBoaXN0b3JpY2FsIG1ldGhvZCBkaXJlY3RseSB0byBtb2Rlcm4gY2l2aWMgbGl0ZXJhY3kuJyxcbiAgICAgICAgICAgIHRyYW5zY3JpcHRJbnNpZ2h0OlxuICAgICAgICAgICAgICAnSGFuYSBicmlkZ2VkIHRoZSBzZW1pbmFyIHRvIHByZXNlbnQgbGl0ZXJhY3k6IGFsd2F5cyByZWFkIG9mZmljaWFsIGRhdGEgYWxvbmdzaWRlIHRoZSBsaXZlZCBleHBlcmllbmNlcyBvdXRzaWRlIHRoZSBzcHJlYWRzaGVldC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtaC00LWNsYXJpZnknLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdjbGFyaWZ5JyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ2xhcmlmeScsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdIb3cgZG8gd2UgdGVsbCB0aGUgZGlmZmVyZW5jZSBiZXR3ZWVuIHByb2R1Y3RpdmUgZnJpY3Rpb24gYmV0d2VlbiBzb3VyY2VzIGFuZCBvdXRyaWdodCBtaXNpbmZvcm1hdGlvbj8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogMjYsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogdHJ1ZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnbGVvJyxcbiAgICAgICAgICAgIHBlZXJSZXNwb25zZTpcbiAgICAgICAgICAgICAgJ1wiQnkgdHJpYW5ndWxhdGlvblx1MjAxNGNoZWNraW5nIG1hdGVyaWFsIHRyYWNlcywgaW5kZXBlbmRlbnQgd2l0bmVzc2VzLCBhbmQgbW90aXZlcy4gUHJvZHVjdGl2ZSBmcmljdGlvbiBoYXMgdmVyaWZpYWJsZSBhbmNob3JzIG9uIGJvdGggc2lkZXMuXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ1JpZ29yb3VzIGNsYXJpZmljYXRpb24hIExlbyBhcnRpY3VsYXRlZCBjbGVhciBzY2hvbGFybHkgZ3VhcmRyYWlscy4nLFxuICAgICAgICAgICAgdHJhbnNjcmlwdEluc2lnaHQ6XG4gICAgICAgICAgICAgICdMZW8gZGVmaW5lZCBzY2hvbGFybHkgcmlnb3I6IHByb2R1Y3RpdmUgZnJpY3Rpb24gaXMgYW5jaG9yZWQgYnkgaW5kZXBlbmRlbnQgd2l0bmVzc2VzIGFuZCBtYXRlcmlhbCB0cmFjZXMsIHVubGlrZSBmYWJyaWNhdGlvbi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtaC00LWV2aWRlbmNlJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnZXZpZGVuY2UnLFxuICAgICAgICAgICAgbGFiZWw6ICdBc2sgZm9yIEV2aWRlbmNlJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ1doaWNoIG1vbWVudCBpbiBvdXIgZGlzY3Vzc2lvbiB0b2RheSBiZXN0IGV4ZW1wbGlmaWVzIHR3byB0ZXh0cyBpbGx1bWluYXRpbmcgZWFjaCBvdGhlcj8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogMjIsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogZmFsc2UsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ2Rldm9uJyxcbiAgICAgICAgICAgIHBlZXJSZXNwb25zZTpcbiAgICAgICAgICAgICAgJ1wiV2hlbiBUZXh0IEFcXCdzIHNpbGVudCBjYXJnbyBkcm9wIGNvbmZpcm1lZCBUZXh0IEJcXCdzIGhhcmJvciBzdHJpa2VcdTIwMTRuZWl0aGVyIHRleHQgdG9sZCB0aGUgd2hvbGUgdHJ1dGggYWxvbmUuXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ0dyZWF0IG1ldGEtcmVmbGVjdGlvbiEgRGV2b24gYW5jaG9yZWQgdGhlIGdyb3VwXFwncyBzaGFyZWQgYnJlYWt0aHJvdWdoLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ21oLTQtY2xvc2VkJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnY2xvc2VkJyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ2xvc2VkIFF1ZXN0aW9uJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ0lzblxcJ3QgdGhhdCBhIG5lYXQgd2F5IHRvIHB1dCBpdD8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogNSxcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiBmYWxzZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAncHJpeWEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJUaGFua3MsIHllYWguXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ0NvbXBsaW1lbnQgd2l0aG91dCBpbnF1aXJ5OiBwcmFpc2UgaXMgd2FybSwgYnV0IHBhaXJpbmcgaXQgd2l0aCBhIHByb2JpbmcgcXVlc3Rpb24gZGVlcGVucyB0aGUgY2lyY2xlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAncHJpY2Utb2YtaW5ub3ZhdGlvbicsXG4gICAgYmFkZ2U6ICdTZW1pbmFyIElJSScsXG4gICAgdGl0bGU6ICdUaGUgUHJpY2Ugb2YgSW5ub3ZhdGlvbicsXG4gICAgdGV4dEFUaXRsZTogJ1RleHQgQTogTWFuaWZlc3RvIG9mIFJhcGlkIFByb2dyZXNzJyxcbiAgICB0ZXh0QlRpdGxlOiAnVGV4dCBCOiBQcmVjYXV0aW9uYXJ5IEVjb2xvZ3kgVHJlYXRpc2UnLFxuICAgIGNvbmNsdXNpb25UaXRsZTogJ0JvbGQgSW52ZW50aW9uIE93ZXMgU3Rld2FyZHNoaXAgdG8gdGhlIFZ1bG5lcmFibGUnLFxuICAgIGNvbmNsdXNpb25TdW1tYXJ5OlxuICAgICAgJ1lvdXIgc2VtaW5hciByZWZyYW1lZCBpbm5vdmF0aW9uIGZyb20gXCJmYXN0IHZzLiBzbG93XCIgaW50byBhIHF1ZXN0aW9uIG9mIGRpc3RyaWJ1dGl2ZSBldGhpY3M6IGJyZWFrdGhyb3VnaHMgZWFybiBsZWdpdGltYWN5IHdoZW4gdGhlIHBlb3BsZSB3aG8gYmVhciB0aGUgZWNvbG9naWNhbCBvciBzb2NpYWwgcmlzayBob2xkIHJlYWwgdm9pY2UgaW4gc2hhcGluZyB0aGUgcm9sbG91dC4nLFxuICAgIHR1cm5zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncGktMScsXG4gICAgICAgIHNwZWFrZXJJZDogJ2Rldm9uJyxcbiAgICAgICAgY2xhaW1RdWFsaXR5OiAnc3VwZXJmaWNpYWwnLFxuICAgICAgICBjbGFpbVRleHQ6XG4gICAgICAgICAgJ1wiVGV4dCBBIGlzIHJpZ2h0XHUyMDE0ZXZlcnkgbWFqb3IgYnJlYWt0aHJvdWdoIGhhZCByaXNrcy4gSWYgd2Ugd2FpdCB1bnRpbCBldmVyeXRoaW5nIGlzIDEwMCUgc2FmZSwgaHVtYW5pdHkgd2lsbCBuZXZlciBzb2x2ZSBiaWcgcHJvYmxlbXMuXCInLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwaS0xLWFzc3VtcHRpb24nLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdhc3N1bXB0aW9uJyxcbiAgICAgICAgICAgIGxhYmVsOiAnUHJvYmUgQXNzdW1wdGlvbicsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdXaG8gdXN1YWxseSByZWFwcyB0aGUgcmV3YXJkcyBvZiByYXBpZCBicmVha3Rocm91Z2hzIGluIFRleHQgQSwgYW5kIHdobyBlbmRzIHVwIGFic29yYmluZyB0aGUgdW5tZWFzdXJlZCByaXNrcz8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogMzAsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogdHJ1ZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAncHJpeWEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJUaGF0XFwncyB0aGUgbWlzc2luZyBsZWRnZXIhIEludmVzdG9ycyBhbmQgZWFybHkgYWRvcHRlcnMgY2FwdHVyZSB0aGUgdXBzaWRlLCB3aGlsZSBkb3duc3RyZWFtIGNvbW11bml0aWVzIG9mdGVuIGFic29yYiB0aGUgd2FzdGUgb3IgZGlzcGxhY2VtZW50LlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdJbmNpc2l2ZSBldGhpY2FsIHByb2JlISBQcml5YSBzaGlmdGVkIHRoZSBkZWJhdGUgZnJvbSBcInJpc2sgdnMuIHNhZmV0eVwiIHRvICp3aG8qIGJlYXJzIHRoZSByaXNrLicsXG4gICAgICAgICAgICB0cmFuc2NyaXB0SW5zaWdodDpcbiAgICAgICAgICAgICAgJ1ByaXlhIGV4cG9zZWQgdGhlIGFzeW1tZXRyeSBvZiBwcm9ncmVzczogaW5ub3ZhdG9ycyBjYXB0dXJlIHVwc2lkZSB3aGlsZSBkb3duc3RyZWFtIGNvbW11bml0aWVzIG9mdGVuIHNob3VsZGVyIHVucHJpY2VkIHJpc2tzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BpLTEtY3VydmViYWxsJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnY3VydmViYWxsJyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ3VydmViYWxsIERpbGVtbWEnLFxuICAgICAgICAgICAgcHJvbXB0OlxuICAgICAgICAgICAgICAnU3VwcG9zZSBhIG5ldyBnZW8tZW5naW5lZXJpbmcgdGVjaCBjb29scyBhIGRyb3VnaHQtc3RyaWNrZW4gcmVnaW9uIGZhc3QsIGJ1dCBtaWdodCB1bnByZWRpY3RhYmx5IGRpc3J1cHQgbW9uc29vbiByYWluIGZvciBhIG5laWdoYm9yaW5nIG5hdGlvblx1MjAxNGRvIHlvdSBkZXBsb3k/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDI4LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IHRydWUsXG4gICAgICAgICAgICBpc1NwZWNpYWw6IHRydWUsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ2hhbmEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJUaGF0IHNob3dzIHdoeSBzcGVlZCBhbG9uZSBjYW5cXCd0IGRlY2lkZVx1MjAxNGlmIG9uZSBuYXRpb25cXCdzIGN1cmUgZ2FtYmxlcyB3aXRoIGFub3RoZXJcXCdzIGZvb2Qgc3VwcGx5LCBjb25zZW50IGhhcyB0byBiZSBzaGFyZWQgYWNyb3NzIGJvcmRlcnMuXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ0NvbXBlbGxpbmcgZXRoaWNhbCBkaWxlbW1hISBIYW5hIHN1cmZhY2VkIGNyb3NzLWJvcmRlciBjb25zZW50IGFuZCBnb3Zlcm5hbmNlLicsXG4gICAgICAgICAgICB0cmFuc2NyaXB0SW5zaWdodDpcbiAgICAgICAgICAgICAgJ0hhbmEgYXJndWVkIHRoYXQgdGVjaG5vbG9naWVzIHdpdGggdHJhbnNib3VuZGFyeSBzaWRlIGVmZmVjdHMgcmVxdWlyZSBzaGFyZWQgY29uc2VudCBmcm9tIGV2ZXJ5IGFmZmVjdGVkIGNvbW11bml0eS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwaS0xLWNsYXJpZnknLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdjbGFyaWZ5JyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ2xhcmlmeScsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdEb2VzIFRleHQgQiBhY3R1YWxseSBkZW1hbmQgXCIxMDAlIGNlcnRhaW50eSxcIiBvciBpcyBpdCBwcm9wb3NpbmcgYSBkaWZmZXJlbnQgc3RhbmRhcmQgZm9yIHJldmVyc2libGUgZXhwZXJpbWVudHM/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDIwLFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IGZhbHNlLFxuICAgICAgICAgICAgcmVzcG9uZGVySWQ6ICdtYXlhJyxcbiAgICAgICAgICAgIHBlZXJSZXNwb25zZTpcbiAgICAgICAgICAgICAgJ1wiVGV4dCBCIG5ldmVyIHNheXMgemVybyByaXNrXHUyMDE0aXQgc3BlY2lmaWNhbGx5IGFsbG93cyBzbWFsbCwgcmV2ZXJzaWJsZSBwaWxvdHMgd2hpbGUgcGF1c2luZyBpcnJldmVyc2libGUgcGxhbmV0YXJ5LXNjYWxlIHJvbGxvdXRzLlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdWYWx1YWJsZSB0ZXh0IGNoZWNrISBDbGFyaWZ5aW5nIFRleHQgQiByZW1vdmVkIGEgc3RyYXdtYW4gYXJndW1lbnQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncGktMS1jbG9zZWQnLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdjbG9zZWQnLFxuICAgICAgICAgICAgbGFiZWw6ICdDbG9zZWQgUXVlc3Rpb24nLFxuICAgICAgICAgICAgcHJvbXB0OlxuICAgICAgICAgICAgICAnU28gYXJlIHlvdSBzYXlpbmcgc2FmZXR5IGRvZXNuXFwndCBtYXR0ZXIgYXQgYWxsPycsXG4gICAgICAgICAgICBkZXB0aERlbHRhOiA0LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IGZhbHNlLFxuICAgICAgICAgICAgcmVzcG9uZGVySWQ6ICdkZXZvbicsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIk5vLCBvYnZpb3VzbHkgc2FmZXR5IG1hdHRlcnMuXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ1N0cmF3bWFuIHllcy9ubyBxdWVzdGlvbjogaXQgcHV0IERldm9uIG9uIHRoZSBkZWZlbnNpdmUgaW5zdGVhZCBvZiBkZWVwZW5pbmcgYW5hbHlzaXMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwaS0yJyxcbiAgICAgICAgc3BlYWtlcklkOiAnbWF5YScsXG4gICAgICAgIGNsYWltUXVhbGl0eTogJ2VtZXJnaW5nJyxcbiAgICAgICAgY2xhaW1UZXh0OlxuICAgICAgICAgICdcIlRleHQgQiByZW1pbmRzIHVzIHRoYXQgZWNvc3lzdGVtcyBkb25cXCd0IGhhdmUgYW4gXFwndW5kb1xcJyBidXR0b24sIHlldCBUZXh0IEEgd2FybnMgdGhhdCBkb2luZyBub3RoaW5nIGR1cmluZyBhIGNsaW1hdGUgY3Jpc2lzIGlzIGFsc28gYSByaXNreSBjaG9pY2UuXCInLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwaS0yLWNvbm5lY3QnLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdjb25uZWN0JyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ29ubmVjdCB0byBUZXh0IEInLFxuICAgICAgICAgICAgcHJvbXB0OlxuICAgICAgICAgICAgICAnSG93IGNhbiBUZXh0IEJcXCdzIHByZWNhdXRpb25hcnkgcHJpbmNpcGxlIGFjY291bnQgZm9yIHRoZSByZWFsIGRhbmdlciBvZiAqaW5hY3Rpb24qIHRoYXQgVGV4dCBBIGhpZ2hsaWdodHM/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDI4LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IHRydWUsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ2xlbycsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIkdyZWF0IHRlbnNpb25cdTIwMTRwcmVjYXV0aW9uIHNob3VsZG5cXCd0IG1lYW4gcGFyYWx5c2lzISBJdCBtZWFucyBjb21wYXJpbmcgdGhlIHJpc2sgb2YgYWN0aW5nICphbmQqIHRoZSByaXNrIG9mIHdhaXRpbmcsIHRoZW4gZmF2b3JpbmcgbW9kdWxhciBzb2x1dGlvbnMgd2UgY2FuIGNvdXJzZS1jb3JyZWN0LlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdOdWFuY2VkIHN5bnRoZXNpcyEgTGVvIHJlZnJhbWVkIHByZWNhdXRpb24gYXMgYWRhcHRpdmUgc3Rld2FyZHNoaXAgcmF0aGVyIHRoYW4gc3Rhc2lzLicsXG4gICAgICAgICAgICB0cmFuc2NyaXB0SW5zaWdodDpcbiAgICAgICAgICAgICAgJ0xlbyByZWZyYW1lZCBwcmVjYXV0aW9uIGFzIGFkYXB0aXZlIHN0ZXdhcmRzaGlwOiB3ZWlnaCB0aGUgcmlza3Mgb2YgaW5hY3Rpb24gdG9vLCBhbmQgcHJpb3JpdGl6ZSBtb2R1bGFyLCBjb3Vyc2UtY29ycmVjdGFibGUgc3RlcHMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncGktMi1ldmlkZW5jZScsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2V2aWRlbmNlJyxcbiAgICAgICAgICAgIGxhYmVsOiAnQXNrIGZvciBFdmlkZW5jZScsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdXaGF0IGNvbmNyZXRlIGV4YW1wbGUgaW4gVGV4dCBBIG9yIFRleHQgQiBpbGx1c3RyYXRlcyBhIHRpbWUgd2hlbiBtb3ZpbmcgdG9vIHNsb3dseSBjYXVzZWQgYXMgbXVjaCBoYXJtIGFzIG1vdmluZyB0b28gZmFzdD8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogMjQsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogdHJ1ZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnZGV2b24nLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJUZXh0IEEgY2l0ZXMgZGVsYXllZCBjbGVhbi1ncmlkIHRyYW5zaXRpb25zXHUyMDE0d2FpdGluZyBmb3IgYSBcXCdwZXJmZWN0XFwnIGJhdHRlcnkga2VwdCBjb2FsIHBsYW50cyBydW5uaW5nIGFuIGV4dHJhIGRlY2FkZS4gU3RhbGxpbmcgaGFzIGEgaGlkZGVuIHRvbGwgdG9vLlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdTdHJvbmcgdGV4dHVhbCBldmlkZW5jZSEgRGV2b24gZ3JvdW5kZWQgdGhlIGNvc3Qgb2YgZGVsYXkgaW4gVGV4dCBBLicsXG4gICAgICAgICAgICB0cmFuc2NyaXB0SW5zaWdodDpcbiAgICAgICAgICAgICAgJ0Rldm9uIGNpdGVkIFRleHQgQVxcJ3MgZ3JpZCB0cmFuc2l0aW9uIGV4YW1wbGUgdG8gc2hvdyB0aGF0IHdhaXRpbmcgZm9yIHBlcmZlY3Rpb24gY2FycmllcyBtZWFzdXJhYmxlIGVjb2xvZ2ljYWwgaGFybS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwaS0yLWNsYXJpZnknLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdjbGFyaWZ5JyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ2xhcmlmeScsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdXaGF0IGRpc3Rpbmd1aXNoZXMgYSBcInJldmVyc2libGUgcGlsb3RcIiBmcm9tIGFuIGlycmV2ZXJzaWJsZSBkZXBsb3ltZW50IGluIHByYWN0aWNlPycsXG4gICAgICAgICAgICBkZXB0aERlbHRhOiAyMCxcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiBmYWxzZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAncHJpeWEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJDb250YWlubWVudCBhbmQgZXhpdCB0cmlnZ2Vyc1x1MjAxNGtub3dpbmcgaW4gYWR2YW5jZSB3aGF0IHJlZCBsaW5lIGZvcmNlcyBhIHBhdXNlIGJlZm9yZSBkYW1hZ2Ugc3ByZWFkcy5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnU2hhcnAgb3BlcmF0aW9uYWwgZGVmaW5pdGlvbiEgQ2xlYXIgY3JpdGVyaWEgdHVybiB0aGVvcnkgaW50byBwcmFjdGljZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwaS0yLWNsb3NlZCcsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2Nsb3NlZCcsXG4gICAgICAgICAgICBsYWJlbDogJ0Nsb3NlZCBRdWVzdGlvbicsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdXaGljaCB0ZXh0IGRvIHlvdSBsaWtlIGJldHRlciwgVGV4dCBBIG9yIFRleHQgQj8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogNCxcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiBmYWxzZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnbWF5YScsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIlByb2JhYmx5IFRleHQgQiwgYSBsaXR0bGUgbW9yZS5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnUHJlZmVyZW5jZSBwb2xsOiBhc2tpbmcgXCJ3aGljaCBkbyB5b3UgbGlrZVwiIGF2b2lkcyBzeW50aGVzaXppbmcgdGhlIHRlbnNpb24gYmV0d2VlbiBib3RoIHRleHRzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncGktMycsXG4gICAgICAgIHNwZWFrZXJJZDogJ2xlbycsXG4gICAgICAgIGNsYWltUXVhbGl0eTogJ3N1cGVyZmljaWFsJyxcbiAgICAgICAgY2xhaW1UZXh0OlxuICAgICAgICAgICdcIlRoZW4gc2NpZW50aXN0cyBzaG91bGQganVzdCBydW4gdGhlIG1hdGggb24gcmlza3MgYW5kIGJlbmVmaXRzIGFuZCBkZWNpZGUgZm9yIGV2ZXJ5b25lXHUyMDE0cG9saXRpY3Mgb25seSBzbG93cyBzbWFydCBwZW9wbGUgZG93bi5cIicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BpLTMtbnVkZ2UnLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdudWRnZScsXG4gICAgICAgICAgICBsYWJlbDogJ0dlbnRsZSBOdWRnZScsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdMZW8sIHlvdVxcJ3JlIHZhbHVpbmcgZXhwZXJ0aXNlXHUyMDE0eWV0IHdoZW4gdHdvIG9wdGlvbnMgaGF2ZSBkaWZmZXJlbnQgdHJhZGUtb2ZmcywgY2FuIG1hdGggYWxvbmUgdGVsbCBhIGNvbW11bml0eSB3aGljaCB2YWx1ZXMgbWF0dGVyIG1vc3Q/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDMwLFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IHRydWUsXG4gICAgICAgICAgICBpc1NwZWNpYWw6IHRydWUsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ2xlbycsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIldob2FcdTIwMTRubywgbWF0aCBjYW4gZXN0aW1hdGUgcHJvYmFiaWxpdGllcywgbm90IGRlY2lkZSB3aGV0aGVyIGEgcml2ZXJcXCdzIHNhY3JlZCBoZXJpdGFnZSBvdXR3ZWlnaHMgY2hlYXBlciBwb3dlci4gRXhwZXJ0cyBpbmZvcm0gdGhlIGNob2ljZTsgY2l0aXplbnMgbWFrZSB0aGUgdmFsdWUganVkZ21lbnQuXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ0JyZWFrdGhyb3VnaCBudWRnZSEgTGVvIGRyZXcgYSBjcnlzdGFsLWNsZWFyIGJvdW5kYXJ5IGJldHdlZW4gdGVjaG5pY2FsIGRhdGEgYW5kIGRlbW9jcmF0aWMgdmFsdWVzLicsXG4gICAgICAgICAgICB0cmFuc2NyaXB0SW5zaWdodDpcbiAgICAgICAgICAgICAgJ0xlbyBkaXN0aW5ndWlzaGVkIGV4cGVydGlzZSBmcm9tIGF1dGhvcml0eTogc2NpZW5jZSBtYXBzIHByb2JhYmlsaXRpZXMsIHdoaWxlIGNvbW11bml0aWVzIG11c3Qgd2VpZ2ggY29tcGV0aW5nIG1vcmFsIHZhbHVlcy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwaS0zLWFzc3VtcHRpb24nLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdhc3N1bXB0aW9uJyxcbiAgICAgICAgICAgIGxhYmVsOiAnUHJvYmUgQXNzdW1wdGlvbicsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdXaGF0IGhpZGRlbiBhc3N1bXB0aW9uIGxpZXMgYmVoaW5kIHRyZWF0aW5nIFwidGhlIG1hdGhcIiBhcyB2YWx1ZS1mcmVlIHdoZW4gY2hvb3Npbmcgd2hpY2ggb3V0Y29tZXMgZXZlbiBnZXQgbWVhc3VyZWQ/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDI2LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IHRydWUsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ21heWEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJDaG9vc2luZyBHRFAgb3ZlciBiaW9kaXZlcnNpdHkgYXMgeW91ciBtYWluIG1ldHJpYyBpcyBhbHJlYWR5IGEgcG9saXRpY2FsIGRlY2lzaW9uIGRpc2d1aXNlZCBhcyBhcml0aG1ldGljIVwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdJbmNpc2l2ZSBwcm9iZSEgTWF5YSBzaG93ZWQgdGhhdCBtZXRyaWMgc2VsZWN0aW9uIGlzIGl0c2VsZiBhbiBldGhpY2FsIGFjdC4nLFxuICAgICAgICAgICAgdHJhbnNjcmlwdEluc2lnaHQ6XG4gICAgICAgICAgICAgICdNYXlhIGFyZ3VlZCB0aGF0IGNob29zaW5nIHdoaWNoIG91dGNvbWVzIHRvIG1lYXN1cmVcdTIwMTRzdWNoIGFzIG91dHB1dCB2ZXJzdXMgYmlvZGl2ZXJzaXR5XHUyMDE0aXMgYW4gZXRoaWNhbCBjaG9pY2UsIG5vdCBwdXJlIG1hdGguJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncGktMy1jb25uZWN0JyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnY29ubmVjdCcsXG4gICAgICAgICAgICBsYWJlbDogJ0Nvbm5lY3QgdG8gVGV4dCBCJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ0hvdyBkb2VzIFRleHQgQiBkZWZpbmUgdGhlIHJlbGF0aW9uc2hpcCBiZXR3ZWVuIHNjaWVudGlmaWMgYWR2aXNvcnMgYW5kIGxvY2FsIHN0ZXdhcmRzPycsXG4gICAgICAgICAgICBkZXB0aERlbHRhOiAyMixcbiAgICAgICAgICAgIGlzQnJlYWt0aHJvdWdoOiBmYWxzZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnaGFuYScsXG4gICAgICAgICAgICBwZWVyUmVzcG9uc2U6XG4gICAgICAgICAgICAgICdcIlRleHQgQiBjYWxscyBpdCBcXCdjby1zdGV3YXJkc2hpcFxcJ1x1MjAxNGxhYiBkYXRhIHBhaXJlZCB3aXRoIGxvY2FsIGVjb2xvZ2ljYWwgbWVtb3J5LlwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdBY2N1cmF0ZSB0ZXh0dWFsIGJyaWRnZSEgSGFuYSBicm91Z2h0IFRleHQgQlxcJ3MgZnJhbWV3b3JrIGludG8gZm9jdXMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncGktMy1jbG9zZWQnLFxuICAgICAgICAgICAgY2F0ZWdvcnk6ICdjbG9zZWQnLFxuICAgICAgICAgICAgbGFiZWw6ICdDbG9zZWQgUXVlc3Rpb24nLFxuICAgICAgICAgICAgcHJvbXB0OlxuICAgICAgICAgICAgICAnV291bGRuXFwndCBsZXR0aW5nIG9ubHkgc2NpZW50aXN0cyBkZWNpZGUgYmUgdW5kZW1vY3JhdGljPycsXG4gICAgICAgICAgICBkZXB0aERlbHRhOiA0LFxuICAgICAgICAgICAgaXNCcmVha3Rocm91Z2g6IGZhbHNlLFxuICAgICAgICAgICAgcmVzcG9uZGVySWQ6ICdsZW8nLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJZZWFoLCBJIHN1cHBvc2UgaXQgd291bGQuXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ0xlYWRpbmcgY2xvc2VkIHF1ZXN0aW9uOiBpdCBudWRnZWQgYSBxdWljayBhZ3JlZW1lbnQgaW5zdGVhZCBvZiBsZXR0aW5nIExlbyBkaXNjb3ZlciAqd2h5Ki4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3BpLTQnLFxuICAgICAgICBzcGVha2VySWQ6ICdoYW5hJyxcbiAgICAgICAgY2xhaW1RdWFsaXR5OiAnbnVhbmNlZCcsXG4gICAgICAgIGNsYWltVGV4dDpcbiAgICAgICAgICAnXCJJdCBzb3VuZHMgbGlrZSByZXNwb25zaWJsZSBpbm5vdmF0aW9uIG5lZWRzIGJvbGQgcHJvdG90eXBlcywgY2xlYXIgc3RvcC10cmlnZ2VycywgYW5kIGEgcmVhbCBzZWF0IGF0IHRoZSB0YWJsZSBmb3IgdGhlIHBlb3BsZSBtb3N0IGV4cG9zZWQgdG8gcmlzay5cIicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BpLTQtY29ubmVjdCcsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2Nvbm5lY3QnLFxuICAgICAgICAgICAgbGFiZWw6ICdDb25uZWN0IHRvIFRleHQgQicsXG4gICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICdIb3cgZG9lcyBIYW5hXFwncyBmb3JtdWxhIHVuaXRlIFRleHQgQVxcJ3MgdXJnZW5jeSB3aXRoIFRleHQgQlxcJ3MgZWNvbG9naWNhbCBodW1pbGl0eT8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogMzAsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogdHJ1ZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAncHJpeWEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJJdCBrZWVwcyBUZXh0IEFcXCdzIGNvdXJhZ2UgdG8gYWN0IG9uIHVyZ2VudCBjcmlzZXMgd2hpbGUgaG9ub3JpbmcgVGV4dCBCXFwncyBydWxlIHRoYXQgdGhvc2Ugd2hvIGJlYXIgdGhlIHJpc2sgaG9sZCB0aGUgYnJha2UgcGVkYWwuXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ01lbW9yYWJsZSBjbG9zaW5nIHN5bnRoZXNpcyEgVGhlIGNpcmNsZSBmb3JnZWQgYSBzaGFyZWQgY2l2aWMgZXRoaWMuJyxcbiAgICAgICAgICAgIHRyYW5zY3JpcHRJbnNpZ2h0OlxuICAgICAgICAgICAgICAnUHJpeWEgY3J5c3RhbGxpemVkIHRoZSByb3VuZDoga2VlcCB0aGUgY291cmFnZSB0byBpbm5vdmF0ZSBvbiB1cmdlbnQgY3Jpc2VzLCB3aGlsZSBnaXZpbmcgdGhvc2Ugd2hvIGJlYXIgdGhlIHJpc2sgYSBoYW5kIG9uIHRoZSBicmFrZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwaS00LWV2aWRlbmNlJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnZXZpZGVuY2UnLFxuICAgICAgICAgICAgbGFiZWw6ICdBc2sgZm9yIEV2aWRlbmNlJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ1doaWNoIGNvbmNyZXRlIHNhZmVndWFyZCBmcm9tIGVpdGhlciB0ZXh0IHdvdWxkIHlvdSBpbnNpc3Qgb24gd3JpdGluZyBpbnRvIGxhdyBmaXJzdD8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogMjYsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogdHJ1ZSxcbiAgICAgICAgICAgIHJlc3BvbmRlcklkOiAnZGV2b24nLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJQcmUtYWdyZWVkIHBhdXNlIHRyaWdnZXJzIGZyb20gVGV4dCBCXHUyMDE0aWYgaW5kZXBlbmRlbnQgbW9uaXRvcnMgc2VlIGhhcm0gY3Jvc3MgYSBsaW5lLCBkZXBsb3ltZW50IHBhdXNlcyBhdXRvbWF0aWNhbGx5IGluc3RlYWQgb2Ygd2FpdGluZyBvbiBsYXdzdWl0cy5cIicsXG4gICAgICAgICAgICBmYWNpbGl0YXRvckZlZWRiYWNrOlxuICAgICAgICAgICAgICAnR3JvdW5kZWQsIGFjdGlvbmFibGUgZXZpZGVuY2UhIERldm9uIHR1cm5lZCBzZW1pbmFyIHRoZW9yeSBpbnRvIGNvbmNyZXRlIHBvbGljeS4nLFxuICAgICAgICAgICAgdHJhbnNjcmlwdEluc2lnaHQ6XG4gICAgICAgICAgICAgICdEZXZvbiBjaGFtcGlvbmVkIGF1dG9tYXRpYyBwYXVzZSB0cmlnZ2VycyBmcm9tIFRleHQgQiBzbyBzYWZldHkgaGFsdHMgZG9uXFwndCB3YWl0IHllYXJzIGZvciBjb3VydCBiYXR0bGVzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BpLTQtY2xhcmlmeScsXG4gICAgICAgICAgICBjYXRlZ29yeTogJ2NsYXJpZnknLFxuICAgICAgICAgICAgbGFiZWw6ICdDbGFyaWZ5JyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ0hvdyBkbyB3ZSBtYWtlIHN1cmUgXCJhIHNlYXQgYXQgdGhlIHRhYmxlXCIgbWVhbnMgcmVhbCBpbmZsdWVuY2UgcmF0aGVyIHRoYW4gYSB0b2tlbiBsaXN0ZW5pbmcgc2Vzc2lvbj8nLFxuICAgICAgICAgICAgZGVwdGhEZWx0YTogMjIsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogZmFsc2UsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ21heWEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJTaGFyZWQgZnVuZGluZyBhbmQgYmluZGluZyBjb25zZW50IG9uIHBpbG90IG1pbGVzdG9uZXNcdTIwMTRub3QganVzdCBhIGNvbW1lbnQgYm94IGFmdGVyIHRoZSBpbmsgZHJpZXMuXCInLFxuICAgICAgICAgICAgZmFjaWxpdGF0b3JGZWVkYmFjazpcbiAgICAgICAgICAgICAgJ1NoYXJwIGNsYXJpZnlpbmcgZm9sbG93LXVwISBNYXlhIHByZXZlbnRlZCB2YWd1ZSBsYW5ndWFnZSBmcm9tIHNsaXBwaW5nIGJ5LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BpLTQtY2xvc2VkJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiAnY2xvc2VkJyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ2xvc2VkIFF1ZXN0aW9uJyxcbiAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgJ0FyZSB3ZSBhbGwgb24gdGhlIHNhbWUgcGFnZSB3aXRoIEhhbmFcXCdzIHN1bW1hcnk/JyxcbiAgICAgICAgICAgIGRlcHRoRGVsdGE6IDUsXG4gICAgICAgICAgICBpc0JyZWFrdGhyb3VnaDogZmFsc2UsXG4gICAgICAgICAgICByZXNwb25kZXJJZDogJ2hhbmEnLFxuICAgICAgICAgICAgcGVlclJlc3BvbnNlOlxuICAgICAgICAgICAgICAnXCJMb29rcyBsaWtlIGl0IVwiJyxcbiAgICAgICAgICAgIGZhY2lsaXRhdG9yRmVlZGJhY2s6XG4gICAgICAgICAgICAgICdDbG9zZWQgY2hlY2s6IGFza2luZyBwZWVycyB0byB0ZXN0IG9yIGdyb3VuZCB0aGUgc3VtbWFyeSB5aWVsZHMgYSByaWNoZXIgZW5kaW5nLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgTU9WRV9DT0xPUlMsIFBFRVJfT1JERVIsIFBFRVJTIH0gZnJvbSAnLi4vZGF0YS9zZW1pbmFycyc7XG5pbXBvcnQgdHlwZSB7IElkZWFMaW5rLCBNb3ZlQ2F0ZWdvcnksIFBlZXJJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEZsb2F0aW5nQ2FsbG91dCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB0ZXh0OiBzdHJpbmc7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIGFnZTogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRHVzdE1vdGUge1xuICB4OiBudW1iZXI7IC8vIG5vcm1hbGl6ZWQgMC4uMVxuICB5OiBudW1iZXI7IC8vIG5vcm1hbGl6ZWQgMC4uMVxuICByOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCdXJzdFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgYWdlOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFJvdW5kdGFibGVSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBiZ0ltYWdlOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwZWVySW1hZ2VzOiBQYXJ0aWFsPFJlY29yZDxQZWVySWQsIEhUTUxJbWFnZUVsZW1lbnQ+PiA9IHt9O1xuICBwcml2YXRlIHBlZXJSZWFkeTogUGFydGlhbDxSZWNvcmQ8UGVlcklkLCBib29sZWFuPj4gPSB7fTtcblxuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICBwcml2YXRlIGFjdGl2ZVNwZWFrZXJJZDogUGVlcklkID0gJ2Rldm9uJztcbiAgcHJpdmF0ZSBsYXN0UmVzcG9uZGVySWQ6IFBlZXJJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRlcHRoID0gMDtcbiAgcHJpdmF0ZSBkaXNwbGF5ZWREZXB0aCA9IDA7XG4gIHByaXZhdGUgbGlua3M6IElkZWFMaW5rW10gPSBbXTtcbiAgcHJpdmF0ZSBjYWxsb3V0czogRmxvYXRpbmdDYWxsb3V0W10gPSBbXTtcbiAgcHJpdmF0ZSBtb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIGJ1cnN0czogQnVyc3RQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgbWlsZXN0b25lQ2VsZWJyYXRpb24gPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjb250ZXh0ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjb250ZXh0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY29udGV4dDtcblxuICAgIHRoaXMuYmdJbWFnZSA9IG5ldyBJbWFnZSgpO1xuICAgIHRoaXMuYmdJbWFnZS5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJnUmVhZHkgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5iZ0ltYWdlLnNyYyA9ICdhc3NldHMvYmFja2dyb3VuZHMvc2VtaW5hcl9yb29tLnBuZyc7XG5cbiAgICBmb3IgKGNvbnN0IHBlZXJJZCBvZiBQRUVSX09SREVSKSB7XG4gICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgIGltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICAgIHRoaXMucGVlclJlYWR5W3BlZXJJZF0gPSB0cnVlO1xuICAgICAgfTtcbiAgICAgIGltZy5zcmMgPSBQRUVSU1twZWVySWRdLnNwcml0ZVBhdGg7XG4gICAgICB0aGlzLnBlZXJJbWFnZXNbcGVlcklkXSA9IGltZztcbiAgICB9XG5cbiAgICAvLyBTZWVkIHdhcm0gYW1iaWVudCBsaWJyYXJ5IGR1c3QgbW90ZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM0OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHI6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjAwOCxcbiAgICAgICAgdnk6IC0wLjAwNCAtIE1hdGgucmFuZG9tKCkgKiAwLjAwOSxcbiAgICAgICAgYWxwaGE6IDAuMTYgKyBNYXRoLnJhbmRvbSgpICogMC4zNCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCByZWN0LndpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDI0MCwgcmVjdC5oZWlnaHQgfHwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gIH1cblxuICBwdWJsaWMgc3luY1N0YXRlKFxuICAgIGFjdGl2ZVNwZWFrZXJJZDogUGVlcklkLFxuICAgIGxhc3RSZXNwb25kZXJJZDogUGVlcklkIHwgbnVsbCxcbiAgICBkZXB0aDogbnVtYmVyLFxuICAgIGxpbmtzOiBJZGVhTGlua1tdLFxuICAgIGlzTWlsZXN0b25lOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlU3BlYWtlcklkID0gYWN0aXZlU3BlYWtlcklkO1xuICAgIHRoaXMubGFzdFJlc3BvbmRlcklkID0gbGFzdFJlc3BvbmRlcklkO1xuICAgIHRoaXMuZGVwdGggPSBkZXB0aDtcbiAgICB0aGlzLmxpbmtzID0gbGlua3M7XG4gICAgaWYgKGlzTWlsZXN0b25lICYmIHRoaXMubWlsZXN0b25lQ2VsZWJyYXRpb24gPD0gMCkge1xuICAgICAgdGhpcy5taWxlc3RvbmVDZWxlYnJhdGlvbiA9IDE7XG4gICAgICBjb25zdCBjZW50ZXIgPSB0aGlzLmdldFRhYmxlR2VvbWV0cnkoKTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChjZW50ZXIuY3gsIGNlbnRlci5jeSwgJyNmZmUwODInLCAzNik7XG4gICAgfSBlbHNlIGlmICghaXNNaWxlc3RvbmUpIHtcbiAgICAgIHRoaXMubWlsZXN0b25lQ2VsZWJyYXRpb24gPSAwO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyTGlua0ZlZWRiYWNrKFxuICAgIHRvUGVlcklkOiBQZWVySWQsXG4gICAgY2F0ZWdvcnk6IE1vdmVDYXRlZ29yeSxcbiAgICBkZXB0aERlbHRhOiBudW1iZXIsXG4gICAgaXNCcmVha3Rocm91Z2g6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcG9zID0gdGhpcy5nZXRQZWVyUG9zaXRpb24odG9QZWVySWQpO1xuICAgIGNvbnN0IGNvbG9yID0gTU9WRV9DT0xPUlNbY2F0ZWdvcnldO1xuICAgIGNvbnN0IGxhYmVsID1cbiAgICAgIGRlcHRoRGVsdGEgPD0gNlxuICAgICAgICA/IGArJHtkZXB0aERlbHRhfSBEZXB0aCBcdTAwQjcgQ2xvc2VkIFF1ZXN0aW9uYFxuICAgICAgICA6IGlzQnJlYWt0aHJvdWdoXG4gICAgICAgICAgPyBgKyR7ZGVwdGhEZWx0YX0gRGVwdGggXHUwMEI3IEJyZWFrdGhyb3VnaCFgXG4gICAgICAgICAgOiBgKyR7ZGVwdGhEZWx0YX0gRGVwdGhgO1xuXG4gICAgdGhpcy5jYWxsb3V0cy5wdXNoKHtcbiAgICAgIHg6IHBvcy54LFxuICAgICAgeTogcG9zLnkgLSBwb3MucmFkaXVzIC0gMTQsXG4gICAgICB0ZXh0OiBsYWJlbCxcbiAgICAgIGNvbG9yOiBkZXB0aERlbHRhIDw9IDYgPyAnI2YwYTY4YicgOiAnI2ZmZTY5ZScsXG4gICAgICBhZ2U6IDAsXG4gICAgICBkdXJhdGlvbjogMi4xLFxuICAgIH0pO1xuXG4gICAgY29uc3QgY291bnQgPSBkZXB0aERlbHRhIDw9IDYgPyA2IDogaXNCcmVha3Rocm91Z2ggPyAyMiA6IDEzO1xuICAgIHRoaXMuc3Bhd25CdXJzdChwb3MueCwgcG9zLnksIGNvbG9yLCBjb3VudCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMzU7XG4gICAgICBjb25zdCBzcGVlZCA9IDM1ICsgTWF0aC5yYW5kb20oKSAqIDk1O1xuICAgICAgdGhpcy5idXJzdHMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICByOiAyICsgTWF0aC5yYW5kb20oKSAqIDMsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBhZ2U6IDAsXG4gICAgICAgIGxpZmU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihNYXRoLm1heChkdCwgMCksIDAuMSk7XG4gICAgdGhpcy50aW1lICs9IGNsYW1wZWREdDtcblxuICAgIC8vIFNtb290aGx5IGFwcHJvYWNoIHRhcmdldCBkZXB0aCBmb3IgY2VudHJhbCBhc3Ryb2xhYmUgcmluZ1xuICAgIHRoaXMuZGlzcGxheWVkRGVwdGggKz0gKHRoaXMuZGVwdGggLSB0aGlzLmRpc3BsYXllZERlcHRoKSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDUuNSk7XG5cbiAgICAvLyBBZHZhbmNlIGxpbmsgYW5pbWF0aW9uc1xuICAgIGZvciAoY29uc3QgbGluayBvZiB0aGlzLmxpbmtzKSB7XG4gICAgICBpZiAobGluay5wcm9ncmVzcyA8IDEpIHtcbiAgICAgICAgbGluay5wcm9ncmVzcyA9IE1hdGgubWluKDEsIGxpbmsucHJvZ3Jlc3MgKyBjbGFtcGVkRHQgKiAxLjY1KTtcbiAgICAgIH1cbiAgICAgIGxpbmsucHVsc2VQaGFzZSArPSBjbGFtcGVkRHQgKiAxLjQ7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGFtYmllbnQgZHVzdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbW90ZSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBtb3RlLnggKz0gbW90ZS52eCAqIGNsYW1wZWREdDtcbiAgICAgIG1vdGUueSArPSBtb3RlLnZ5ICogY2xhbXBlZER0O1xuICAgICAgaWYgKG1vdGUueSA8IC0wLjAyKSB7XG4gICAgICAgIG1vdGUueSA9IDEuMDI7XG4gICAgICAgIG1vdGUueCA9IE1hdGgucmFuZG9tKCk7XG4gICAgICB9XG4gICAgICBpZiAobW90ZS54IDwgLTAuMDIpIG1vdGUueCA9IDEuMDI7XG4gICAgICBpZiAobW90ZS54ID4gMS4wMikgbW90ZS54ID0gLTAuMDI7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmJ1cnN0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuYnVyc3RzW2ldO1xuICAgICAgcC5hZ2UgKz0gY2xhbXBlZER0O1xuICAgICAgcC54ICs9IHAudnggKiBjbGFtcGVkRHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWREdDtcbiAgICAgIHAudnggKj0gMC45NTtcbiAgICAgIHAudnkgKj0gMC45NTtcbiAgICAgIGlmIChwLmFnZSA+PSBwLmxpZmUpIHtcbiAgICAgICAgdGhpcy5idXJzdHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBmbG9hdGluZyBjYWxsb3V0c1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNhbGxvdXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5jYWxsb3V0c1tpXTtcbiAgICAgIGMuYWdlICs9IGNsYW1wZWREdDtcbiAgICAgIGMueSAtPSAyNCAqIGNsYW1wZWREdDtcbiAgICAgIGlmIChjLmFnZSA+PSBjLmR1cmF0aW9uKSB7XG4gICAgICAgIHRoaXMuY2FsbG91dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0VGFibGVHZW9tZXRyeSgpOiB7IGN4OiBudW1iZXI7IGN5OiBudW1iZXI7IHJ4OiBudW1iZXI7IHJ5OiBudW1iZXI7IG5vZGVSYWRpdXM6IG51bWJlciB9IHtcbiAgICBjb25zdCBpc1Nob3J0ID0gdGhpcy5oZWlnaHQgPCA0NjA7XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIC8vIEZyYW1lIHRoZSBjaXJjdWxhciBzZWF0aW5nIHJpbmcgc28gSGFuYSBzaXRzIGNsZWFubHkgYmVsb3cgdGhlIHRvcCBIVUQgYW5kIGx1bWlub3VzIGxpbmtzIGFyY2ggb3Blbmx5IGFib3ZlIHRoZSBjbGFpbSBjYXJkXG4gICAgY29uc3QgY3kgPSBpc1Nob3J0ID8gdGhpcy5oZWlnaHQgKiAwLjQ4IDogdGhpcy5oZWlnaHQgKiAwLjQwNTtcbiAgICBjb25zdCByeCA9IE1hdGgubWluKHRoaXMud2lkdGggKiAwLjQwNSwgaXNTaG9ydCA/IDMzMCA6IDQ0NSk7XG4gICAgY29uc3QgcnkgPSBNYXRoLm1pbih0aGlzLmhlaWdodCAqIChpc1Nob3J0ID8gMC4yNSA6IDAuMjU1KSwgaXNTaG9ydCA/IDEwNSA6IDE4Mik7XG4gICAgY29uc3Qgbm9kZVJhZGl1cyA9IE1hdGgubWF4KDI0LCBNYXRoLm1pbig0MiwgTWF0aC5taW4odGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC4wNTgpKTtcbiAgICByZXR1cm4geyBjeCwgY3ksIHJ4LCByeSwgbm9kZVJhZGl1cyB9O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRQZWVyUG9zaXRpb24ocGVlcklkOiBQZWVySWQpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByYWRpdXM6IG51bWJlciB9IHtcbiAgICBjb25zdCB7IGN4LCBjeSwgcngsIHJ5LCBub2RlUmFkaXVzIH0gPSB0aGlzLmdldFRhYmxlR2VvbWV0cnkoKTtcbiAgICBjb25zdCByYWQgPSAoUEVFUlNbcGVlcklkXS5zZWF0QW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICByZXR1cm4ge1xuICAgICAgeDogY3ggKyBNYXRoLmNvcyhyYWQpICogcngsXG4gICAgICB5OiBjeSArIE1hdGguc2luKHJhZCkgKiByeSxcbiAgICAgIHJhZGl1czogbm9kZVJhZGl1cyxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgdGhpcy5kcmF3QmFja2Ryb3AoY3R4KTtcbiAgICB0aGlzLmRyYXdUYWJsZUF1cmEoY3R4KTtcbiAgICB0aGlzLmRyYXdJZGVhTGlua3MoY3R4KTtcbiAgICB0aGlzLmRyYXdQZWVyTm9kZXMoY3R4KTtcbiAgICB0aGlzLmRyYXdEdXN0QW5kUGFydGljbGVzKGN0eCk7XG4gICAgdGhpcy5kcmF3Q2FsbG91dHMoY3R4KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWNrZHJvcChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzFlMTQwZSc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIGlmICh0aGlzLmJnUmVhZHkgJiYgdGhpcy5iZ0ltYWdlLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIC8vIENvdmVyLWZpdCB0aGUgd2FybSBzZW1pbmFyIHJvb20gYmFja2Ryb3BcbiAgICAgIGNvbnN0IGltZ0FzcGVjdCA9IHRoaXMuYmdJbWFnZS5uYXR1cmFsV2lkdGggLyB0aGlzLmJnSW1hZ2UubmF0dXJhbEhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdBc3BlY3QgPSB0aGlzLndpZHRoIC8gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgZHJhd1cgPSB0aGlzLndpZHRoO1xuICAgICAgbGV0IGRyYXdIID0gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgb2Zmc2V0WCA9IDA7XG4gICAgICBsZXQgb2Zmc2V0WSA9IDA7XG5cbiAgICAgIGlmICh2aWV3QXNwZWN0ID4gaW1nQXNwZWN0KSB7XG4gICAgICAgIGRyYXdXID0gdGhpcy53aWR0aDtcbiAgICAgICAgZHJhd0ggPSB0aGlzLndpZHRoIC8gaW1nQXNwZWN0O1xuICAgICAgICBvZmZzZXRZID0gKHRoaXMuaGVpZ2h0IC0gZHJhd0gpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd0ggPSB0aGlzLmhlaWdodDtcbiAgICAgICAgZHJhd1cgPSB0aGlzLmhlaWdodCAqIGltZ0FzcGVjdDtcbiAgICAgICAgb2Zmc2V0WCA9ICh0aGlzLndpZHRoIC0gZHJhd1cpICogMC41O1xuICAgICAgfVxuXG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWFnZSwgb2Zmc2V0WCwgb2Zmc2V0WSwgZHJhd1csIGRyYXdIKTtcbiAgICB9XG5cbiAgICAvLyBXYXJtIGNhbmRsZWxpZ2h0IHZpZ25ldHRlIHNvIGx1bWlub3VzIGlkZWEgbGlua3MgJiBVSSBwb3AgY3Jpc3BseVxuICAgIGNvbnN0IHZpZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMud2lkdGggKiAwLjUsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuNDYsXG4gICAgICBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjE2LFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC43MlxuICAgICk7XG4gICAgdmlnLmFkZENvbG9yU3RvcCgwLCAncmdiYSgzNCwgMjIsIDEyLCAwLjA4KScpO1xuICAgIHZpZy5hZGRDb2xvclN0b3AoMC42MiwgJ3JnYmEoMjAsIDE0LCAxMCwgMC4zMiknKTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEyLCA4LCA2LCAwLjY4KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSB2aWc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RhYmxlQXVyYShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGNvbnN0IHsgY3gsIGN5LCByeCwgcnkgfSA9IHRoaXMuZ2V0VGFibGVHZW9tZXRyeSgpO1xuICAgIGNvbnN0IHJhdGlvID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdGhpcy5kaXNwbGF5ZWREZXB0aCAvIDEwMCkpO1xuXG4gICAgLy8gU3VidGxlIGx1bWlub3VzIGJyYXNzIGlucXVpcnkgcmluZyBpbnNjcmliZWQgb24gdGhlIG9hayB0YWJsZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgcnggKiAwLjk0LCByeSAqIDAuOTQsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNDIsIDE5OCwgMTA4LCAkezAuMTggKyByYXRpbyAqIDAuMjV9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnNldExpbmVEYXNoKFs2LCA4XSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBDZW50cmFsIGdvbGRlbiB3YXJtdGggdGhhdCBibG9vbXMgYXMgRGVwdGgtb2YtSW5xdWlyeSBjbGltYnNcbiAgICBpZiAocmF0aW8gPiAwLjAxKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAyLjIpICogMC4wNDtcbiAgICAgIGNvbnN0IGdsb3dSID0gTWF0aC5taW4ocngsIHJ5KSAqICgwLjU1ICsgcmF0aW8gKiAwLjU1KSAqIHB1bHNlO1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIDQsIGN4LCBjeSwgZ2xvd1IpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAyMjgsIDE0OCwgJHswLjE0ICsgcmF0aW8gKiAwLjI0fSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsIGByZ2JhKDIxNywgMTU1LCA1NiwgJHswLjA2ICsgcmF0aW8gKiAwLjE0fSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIxNywgMTU1LCA1NiwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIGdsb3dSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIERlbGljYXRlIGRlcHRoIHByb2dyZXNzIGFyYyBhcm91bmQgdGhlIGlubmVyIHRhYmxlIGNlbnRlclxuICAgIGNvbnN0IGlubmVyUiA9IE1hdGgubWluKHJ4LCByeSkgKiAwLjQyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgaW5uZXJSLCAtTWF0aC5QSSAqIDAuNSwgLU1hdGguUEkgKiAwLjUgKyBNYXRoLlBJICogMiAqIHJhdGlvKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTAsIDIxMSwgMTE4LCAwLjU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SWRlYUxpbmtzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY3kgfSA9IHRoaXMuZ2V0VGFibGVHZW9tZXRyeSgpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmxpbmtzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBsaW5rID0gdGhpcy5saW5rc1tpXTtcbiAgICAgIGNvbnN0IHAxID0gdGhpcy5nZXRQZWVyUG9zaXRpb24obGluay5mcm9tUGVlcklkKTtcbiAgICAgIGNvbnN0IHAyID0gdGhpcy5nZXRQZWVyUG9zaXRpb24obGluay50b1BlZXJJZCk7XG5cbiAgICAgIC8vIENvbnRyb2wgcG9pbnQgY3VydmVzIGdyYWNlZnVsbHkgdGhyb3VnaC9uZWFyIHRoZSB0YWJsZSBjZW50ZXIgd2l0aCBzbGlnaHQgb2Zmc2V0XG4gICAgICBjb25zdCBzcHJlYWQgPSAoKGkgJSAzKSAtIDEpICogMjg7XG4gICAgICBjb25zdCBjcHggPSBjeCArIHNwcmVhZDtcbiAgICAgIGNvbnN0IGNweSA9IGN5ICsgKChpICUgMiA9PT0gMCA/IC0xIDogMSkgKiAxOCk7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjb25zdCBzYW1wbGVzID0gMjg7XG4gICAgICBjb25zdCBtYXhTdGVwID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihzYW1wbGVzICogbGluay5wcm9ncmVzcykpO1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBzID0gMDsgcyA8PSBtYXhTdGVwOyBzKyspIHtcbiAgICAgICAgY29uc3QgdCA9IChzIC8gc2FtcGxlcykgKiBsaW5rLnByb2dyZXNzO1xuICAgICAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICAgICAgY29uc3QgeCA9IGludiAqIGludiAqIHAxLnggKyAyICogaW52ICogdCAqIGNweCArIHQgKiB0ICogcDIueDtcbiAgICAgICAgY29uc3QgeSA9IGludiAqIGludiAqIHAxLnkgKyAyICogaW52ICogdCAqIGNweSArIHQgKiB0ICogcDIueTtcbiAgICAgICAgaWYgKHMgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgIH1cblxuICAgICAgaWYgKGxpbmsuaXNTaGFsbG93KSB7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgN10pO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODAsIDE2MiwgMTQ2LCAwLjQyKSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBPdXRlciBsdW1pbm91cyBoYWxvXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGxpbmsuY29sb3I7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGxpbmsuaXNCcmVha3Rocm91Z2ggPyAwLjM0IDogMC4yMjtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IGxpbmsuaXNCcmVha3Rocm91Z2ggPyAxMCA6IDc7XG4gICAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIENyaXNwIHJhZGlhbnQgY29yZSB0aHJlYWRcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gbGluay5pc0JyZWFrdGhyb3VnaCA/IDAuOTIgOiAwLjcyO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gbGluay5pc0JyZWFrdGhyb3VnaCA/IDMgOiAyLjI7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBBbmltYXRlZCB0cmF2ZWxpbmcgbGlnaHQgYmVhZCBhbG9uZyBlYWNoIGNvbXBsZXRlZCBsdW1pbm91cyBpZGVhIGxpbmtcbiAgICAgICAgY29uc3QgYmVhZFQgPSBsaW5rLnByb2dyZXNzIDwgMSA/IGxpbmsucHJvZ3Jlc3MgOiAobGluay5wdWxzZVBoYXNlICogMC4zNSkgJSAxO1xuICAgICAgICBjb25zdCBpbnZCID0gMSAtIGJlYWRUO1xuICAgICAgICBjb25zdCBieCA9IGludkIgKiBpbnZCICogcDEueCArIDIgKiBpbnZCICogYmVhZFQgKiBjcHggKyBiZWFkVCAqIGJlYWRUICogcDIueDtcbiAgICAgICAgY29uc3QgYnkgPSBpbnZCICogaW52QiAqIHAxLnkgKyAyICogaW52QiAqIGJlYWRUICogY3B5ICsgYmVhZFQgKiBiZWFkVCAqIHAyLnk7XG5cbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICAgICAgY29uc3Qgc3BhcmtHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGJ4LCBieSwgMSwgYngsIGJ5LCBsaW5rLmlzQnJlYWt0aHJvdWdoID8gMTIgOiA4KTtcbiAgICAgICAgc3BhcmtHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZmRmMicpO1xuICAgICAgICBzcGFya0dyYWQuYWRkQ29sb3JTdG9wKDAuNDUsIGxpbmsuY29sb3IpO1xuICAgICAgICBzcGFya0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBzcGFya0dyYWQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhieCwgYnksIGxpbmsuaXNCcmVha3Rocm91Z2ggPyAxMiA6IDgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQZWVyTm9kZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHBlZXJJZCBvZiBQRUVSX09SREVSKSB7XG4gICAgICBjb25zdCBwZWVyID0gUEVFUlNbcGVlcklkXTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0UGVlclBvc2l0aW9uKHBlZXJJZCk7XG4gICAgICBjb25zdCBpc0FjdGl2ZSA9IHBlZXJJZCA9PT0gdGhpcy5hY3RpdmVTcGVha2VySWQ7XG4gICAgICBjb25zdCBpc1Jlc3BvbmRlciA9IHBlZXJJZCA9PT0gdGhpcy5sYXN0UmVzcG9uZGVySWQ7XG4gICAgICBjb25zdCBwdWxzZSA9IE1hdGguc2luKHRoaXMudGltZSAqIDMuMSkgKiAwLjUgKyAwLjU7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG5cbiAgICAgIC8vIFNwZWFraW5nIC8gcmVzcG9uZGluZyBsdW1pbm91cyBoYWxvXG4gICAgICBpZiAoaXNBY3RpdmUgfHwgaXNSZXNwb25kZXIpIHtcbiAgICAgICAgY29uc3QgaGFsb1IgPSBwb3MucmFkaXVzICsgMTAgKyBwdWxzZSAqIDY7XG4gICAgICAgIGNvbnN0IGhhbG9HcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHBvcy54LCBwb3MueSwgcG9zLnJhZGl1cyAqIDAuNywgcG9zLngsIHBvcy55LCBoYWxvUik7XG4gICAgICAgIGhhbG9HcmFkLmFkZENvbG9yU3RvcCgwLCBpc0FjdGl2ZSA/ICdyZ2JhKDI0OCwgMjA2LCAxMTQsIDAuNzIpJyA6ICdyZ2JhKDEzMCwgMjI0LCAxOTIsIDAuNTgpJyk7XG4gICAgICAgIGhhbG9HcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDgsIDIwNiwgMTE0LCAwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gaGFsb0dyYWQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIGhhbG9SLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNvZnQgZHJvcCBzaGFkb3cgb24gdGhlIG9hayB0YWJsZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnkgKyA0LCBwb3MucmFkaXVzICsgMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEyLCA3LCA0LCAwLjUyKSc7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBXYXJtIHBhcmNobWVudCBtZWRhbGxpb24gYmFja2luZ1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIHBvcy5yYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y1ZWJkNic7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBDbGlwICYgZHJhdyBpbGx1c3RyYXRlZCB3YXRlcmNvbG9yIHBvcnRyYWl0XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLnBlZXJJbWFnZXNbcGVlcklkXTtcbiAgICAgIGlmICh0aGlzLnBlZXJSZWFkeVtwZWVySWRdICYmIGltZyAmJiBpbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocG9zLngsIHBvcy55LCBwb3MucmFkaXVzIC0gMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguY2xpcCgpO1xuICAgICAgICBjb25zdCBzY2FsZSA9IChwb3MucmFkaXVzICogMi4xNSkgLyBNYXRoLm1pbihpbWcubmF0dXJhbFdpZHRoLCBpbWcubmF0dXJhbEhlaWdodCk7XG4gICAgICAgIGNvbnN0IGRyYXdXID0gaW1nLm5hdHVyYWxXaWR0aCAqIHNjYWxlO1xuICAgICAgICBjb25zdCBkcmF3SCA9IGltZy5uYXR1cmFsSGVpZ2h0ICogc2NhbGU7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCBwb3MueCAtIGRyYXdXICogMC41LCBwb3MueSAtIGRyYXdIICogMC40NSwgZHJhd1csIGRyYXdIKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQnJhc3MvYWNjZW50IGNpcmN1bGFyIG1lZGFsbGlvbiByaW1cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocG9zLngsIHBvcy55LCBwb3MucmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNBY3RpdmUgPyA0IDogMztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzQWN0aXZlID8gJyNmN2NmNzInIDogcGVlci5hY2NlbnRDb2xvcjtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gSW5uZXIgZmluZSBpdm9yeSByaW5nXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgcG9zLnJhZGl1cyAtIDMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNDgsIDIzMiwgMC43KSc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIENvbXBhY3QgbmFtZXBsYXRlIHBpbGwgdHVja2VkIGNsZWFubHkgdW5kZXIgdGhlIHBvcnRyYWl0XG4gICAgICBjb25zdCBwbGF0ZVkgPSBwb3MueSArIHBvcy5yYWRpdXMgKyAxMTtcbiAgICAgIGNvbnN0IGZvbnRTaXplID0gdGhpcy5oZWlnaHQgPCA0NjAgPyAxMSA6IDEyO1xuICAgICAgY3R4LmZvbnQgPSBgNzAwICR7Zm9udFNpemV9cHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmYDtcbiAgICAgIGNvbnN0IHRleHRXID0gY3R4Lm1lYXN1cmVUZXh0KHBlZXIubmFtZSkud2lkdGg7XG4gICAgICBjb25zdCBwaWxsVyA9IHRleHRXICsgMTg7XG4gICAgICBjb25zdCBwaWxsSCA9IGZvbnRTaXplICsgNztcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzQWN0aXZlID8gJ3JnYmEoNDIsIDI3LCAxNSwgMC45NCknIDogJ3JnYmEoMjQsIDE5LCAxNSwgMC44NCknO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNBY3RpdmUgPyAnI2YyYmU1YycgOiAncmdiYSgyMTcsIDE1NSwgNTYsIDAuNTIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHBvcy54IC0gcGlsbFcgKiAwLjUsIHBsYXRlWSAtIHBpbGxIICogMC41LCBwaWxsVywgcGlsbEgsIDkpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzQWN0aXZlID8gJyNmZmU2YTMnIDogJyNmNGU4ZDEnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KHBlZXIubmFtZSwgcG9zLngsIHBsYXRlWSArIDAuNSk7XG5cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHVzdEFuZFBhcnRpY2xlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIC8vIEFtYmllbnQgd2FybSBsaWdodCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjb25zdCBzaGltbWVyID0gMC42NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiAxLjggKyBtLnBoYXNlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDIyNCwgMTU2LCAke20uYWxwaGEgKiBzaGltbWVyfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhtLnggKiB0aGlzLndpZHRoLCBtLnkgKiB0aGlzLmhlaWdodCwgbS5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIEJ1cnN0IHNwYXJrcyBmcm9tIGlkZWEgbGlua3NcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5idXJzdHMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAuYWdlIC8gcC5saWZlKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDYWxsb3V0cyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhbGxvdXRzKSB7XG4gICAgICBjb25zdCBwcm9ncmVzcyA9IGMuYWdlIC8gYy5kdXJhdGlvbjtcbiAgICAgIGNvbnN0IGFscGhhID0gcHJvZ3Jlc3MgPCAwLjE1ID8gcHJvZ3Jlc3MgLyAwLjE1IDogTWF0aC5tYXgoMCwgMSAtIChwcm9ncmVzcyAtIDAuMTUpIC8gMC44NSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTNweCBWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZic7XG4gICAgICBjb25zdCB3ID0gY3R4Lm1lYXN1cmVUZXh0KGMudGV4dCkud2lkdGggKyAyMDtcbiAgICAgIGNvbnN0IGggPSAyNDtcbiAgICAgIGNvbnN0IGN4ID0gTWF0aC5tYXgodyAqIDAuNSArIDEyLCBNYXRoLm1pbih0aGlzLndpZHRoIC0gdyAqIDAuNSAtIDEyLCBjLngpKTtcbiAgICAgIGNvbnN0IGN5ID0gTWF0aC5tYXgoNjYsIGMueSk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNCwgMTcsIDEyLCAwLjkyKSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgY3ggLSB3ICogMC41LCBjeSAtIGggKiAwLjUsIHcsIGgsIDEyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjLmNvbG9yO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KGMudGV4dCwgY3gsIGN5ICsgMC41KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByb3VuZFJlY3QoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHI6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgciwgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHIsIHkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5LCB4ICsgdywgeSArIHIpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoIC0gcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHIsIHkgKyBoKTtcbiAgICBjdHgubGluZVRvKHggKyByLCB5ICsgaCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSArIGgsIHgsIHkgKyBoIC0gcik7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSwgeCArIHIsIHkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgTU9WRV9DT0xPUlMsIFBFRVJTLCBTRU1JTkFSX1RPUElDUyB9IGZyb20gJy4uL2RhdGEvc2VtaW5hcnMnO1xuaW1wb3J0IHR5cGUge1xuICBJZGVhTGluayxcbiAgTW92ZU9wdGlvbixcbiAgUGVlcklkLFxuICBTY3JlZW5Nb2RlLFxuICBTZW1pbmFyU25hcHNob3QsXG4gIFNlbWluYXJUb3BpYyxcbiAgU2VtaW5hclR1cm4sXG4gIFNraWxsQ291bnRzLFxuICBUcmFuc2NyaXB0RW50cnksXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBFbmdpbmVFdmVudHMge1xuICBzdGF0ZUNoYW5nZTogKHNuYXBzaG90OiBTZW1pbmFyU25hcHNob3QpID0+IHZvaWQ7XG4gIG1vdmVSZXNvbHZlZDogKHBheWxvYWQ6IHtcbiAgICBvcHRpb246IE1vdmVPcHRpb247XG4gICAgZnJvbVBlZXJJZDogUGVlcklkO1xuICAgIHRvUGVlcklkOiBQZWVySWQ7XG4gICAgcmVhY2hlZE1pbGVzdG9uZTogYm9vbGVhbjtcbiAgfSkgPT4gdm9pZDtcbiAgbWlsZXN0b25lUmVhY2hlZDogKHNuYXBzaG90OiBTZW1pbmFyU25hcHNob3QpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQZXJzaXN0ZWRQcm9ncmVzcyB7XG4gIGNvbXBsZXRlZFRvcGljczogc3RyaW5nW107XG4gIGJlc3RTY29yZTogbnVtYmVyO1xufVxuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdzb2NyYXRpY19zZW1pbmFyX2NpcmNsZV92MSc7XG5jb25zdCBNQVhfREVQVEggPSAxMDA7XG5cbmV4cG9ydCBjbGFzcyBTZW1pbmFyRW5naW5lIGV4dGVuZHMgRXZlbnRFbWl0dGVyPEVuZ2luZUV2ZW50cz4ge1xuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgdG9waWNJbmRleCA9IDA7XG4gIHByaXZhdGUgdHVybkluZGV4ID0gMDtcbiAgcHJpdmF0ZSB0dXJuc1Rha2VuID0gMDtcbiAgcHJpdmF0ZSBkZXB0aCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGF3YWl0aW5nQ29udGludWUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0U2VsZWN0ZWRPcHRpb246IE1vdmVPcHRpb24gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhY3RpdmVTcGVha2VySWQ6IFBlZXJJZCA9ICdkZXZvbic7XG4gIHByaXZhdGUgbGFzdFJlc3BvbmRlcklkOiBQZWVySWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsaW5rczogSWRlYUxpbmtbXSA9IFtdO1xuICBwcml2YXRlIHRyYW5zY3JpcHQ6IFRyYW5zY3JpcHRFbnRyeVtdID0gW107XG4gIHByaXZhdGUgc2tpbGxzOiBTa2lsbENvdW50cyA9IHRoaXMuZW1wdHlTa2lsbHMoKTtcbiAgcHJpdmF0ZSBjb21wbGV0ZWRUb3BpY3M6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmFjdGl2ZVNwZWFrZXJJZCA9IFNFTUlOQVJfVE9QSUNTWzBdLnR1cm5zWzBdLnNwZWFrZXJJZDtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVByb2dyZXNzKCk7XG4gIH1cblxuICBwcml2YXRlIGVtcHR5U2tpbGxzKCk6IFNraWxsQ291bnRzIHtcbiAgICByZXR1cm4ge1xuICAgICAgY2xhcmlmeTogMCxcbiAgICAgIGV2aWRlbmNlOiAwLFxuICAgICAgYXNzdW1wdGlvbjogMCxcbiAgICAgIGNvbm5lY3Q6IDAsXG4gICAgICBjYXRhbHlzdDogMCxcbiAgICAgIGNsb3NlZDogMCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlUHJvZ3Jlc3MoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFBlcnNpc3RlZFByb2dyZXNzPihTVE9SQUdFX0tFWSwge1xuICAgICAgICBjb21wbGV0ZWRUb3BpY3M6IFtdLFxuICAgICAgICBiZXN0U2NvcmU6IDAsXG4gICAgICB9KTtcbiAgICAgIGlmIChzYXZlZCAmJiBBcnJheS5pc0FycmF5KHNhdmVkLmNvbXBsZXRlZFRvcGljcykpIHtcbiAgICAgICAgdGhpcy5jb21wbGV0ZWRUb3BpY3MgPSBzYXZlZC5jb21wbGV0ZWRUb3BpY3M7XG4gICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTYWZlIGZhbGxiYWNrIGlmIHN0b3JhZ2UgdW5hdmFpbGFibGVcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RQcm9ncmVzcygpOiB2b2lkIHtcbiAgICBjb25zdCBwYXlsb2FkOiBQZXJzaXN0ZWRQcm9ncmVzcyA9IHtcbiAgICAgIGNvbXBsZXRlZFRvcGljczogdGhpcy5jb21wbGV0ZWRUb3BpY3MsXG4gICAgICBiZXN0U2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgfTtcbiAgICB2b2lkIHNhdmVTdGF0ZShTVE9SQUdFX0tFWSwgcGF5bG9hZCkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgcHVibGljIGdldFRvcGljcygpOiBTZW1pbmFyVG9waWNbXSB7XG4gICAgcmV0dXJuIFNFTUlOQVJfVE9QSUNTO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRUb3BpYygpOiBTZW1pbmFyVG9waWMge1xuICAgIHJldHVybiBTRU1JTkFSX1RPUElDU1t0aGlzLnRvcGljSW5kZXhdID8/IFNFTUlOQVJfVE9QSUNTWzBdO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRUdXJuKCk6IFNlbWluYXJUdXJuIHtcbiAgICBjb25zdCB0b3BpYyA9IHRoaXMuZ2V0Q3VycmVudFRvcGljKCk7XG4gICAgcmV0dXJuIHRvcGljLnR1cm5zW3RoaXMudHVybkluZGV4ICUgdG9waWMudHVybnMubGVuZ3RoXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRMYXN0U2VsZWN0ZWRPcHRpb24oKTogTW92ZU9wdGlvbiB8IG51bGwge1xuICAgIHJldHVybiB0aGlzLmxhc3RTZWxlY3RlZE9wdGlvbjtcbiAgfVxuXG4gIHB1YmxpYyBnZXRMaW5rcygpOiBJZGVhTGlua1tdIHtcbiAgICByZXR1cm4gdGhpcy5saW5rcztcbiAgfVxuXG4gIHB1YmxpYyBnZXRUcmFuc2NyaXB0KCk6IFRyYW5zY3JpcHRFbnRyeVtdIHtcbiAgICByZXR1cm4gdGhpcy50cmFuc2NyaXB0O1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFRvcGljKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoaW5kZXggPCAwIHx8IGluZGV4ID49IFNFTUlOQVJfVE9QSUNTLmxlbmd0aCkgcmV0dXJuO1xuICAgIHRoaXMudG9waWNJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuYWN0aXZlU3BlYWtlcklkID0gU0VNSU5BUl9UT1BJQ1NbaW5kZXhdLnR1cm5zWzBdLnNwZWFrZXJJZDtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0U2VtaW5hcih0b3BpY0luZGV4PzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHR5cGVvZiB0b3BpY0luZGV4ID09PSAnbnVtYmVyJyAmJiB0b3BpY0luZGV4ID49IDAgJiYgdG9waWNJbmRleCA8IFNFTUlOQVJfVE9QSUNTLmxlbmd0aCkge1xuICAgICAgdGhpcy50b3BpY0luZGV4ID0gdG9waWNJbmRleDtcbiAgICB9XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy50dXJuSW5kZXggPSAwO1xuICAgIHRoaXMudHVybnNUYWtlbiA9IDA7XG4gICAgdGhpcy5kZXB0aCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5hd2FpdGluZ0NvbnRpbnVlID0gZmFsc2U7XG4gICAgdGhpcy5sYXN0U2VsZWN0ZWRPcHRpb24gPSBudWxsO1xuICAgIHRoaXMubGlua3MgPSBbXTtcbiAgICB0aGlzLnRyYW5zY3JpcHQgPSBbXTtcbiAgICB0aGlzLnNraWxscyA9IHRoaXMuZW1wdHlTa2lsbHMoKTtcbiAgICBjb25zdCBmaXJzdFR1cm4gPSB0aGlzLmdldEN1cnJlbnRUdXJuKCk7XG4gICAgdGhpcy5hY3RpdmVTcGVha2VySWQgPSBmaXJzdFR1cm4uc3BlYWtlcklkO1xuICAgIHRoaXMubGFzdFJlc3BvbmRlcklkID0gbnVsbDtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIG9wZW5UaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5hd2FpdGluZ0NvbnRpbnVlID0gZmFsc2U7XG4gICAgdGhpcy5sYXN0U2VsZWN0ZWRPcHRpb24gPSBudWxsO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgY2hvb3NlTW92ZShvcHRpb25JbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hd2FpdGluZ0NvbnRpbnVlIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgdHVybiA9IHRoaXMuZ2V0Q3VycmVudFR1cm4oKTtcbiAgICBjb25zdCBvcHRpb24gPSB0dXJuLm9wdGlvbnNbb3B0aW9uSW5kZXhdO1xuICAgIGlmICghb3B0aW9uKSByZXR1cm47XG5cbiAgICBjb25zdCBmcm9tUGVlcklkID0gdHVybi5zcGVha2VySWQ7XG4gICAgY29uc3QgdG9QZWVySWQgPSBvcHRpb24ucmVzcG9uZGVySWQ7XG5cbiAgICB0aGlzLnR1cm5zVGFrZW4gKz0gMTtcbiAgICB0aGlzLmRlcHRoID0gTWF0aC5taW4oTUFYX0RFUFRILCB0aGlzLmRlcHRoICsgb3B0aW9uLmRlcHRoRGVsdGEpO1xuICAgIHRoaXMuc2NvcmUgKz0gb3B0aW9uLmRlcHRoRGVsdGEgKiAxMCArIChvcHRpb24uaXNCcmVha3Rocm91Z2ggPyA1MCA6IDApO1xuICAgIHRoaXMubGFzdFNlbGVjdGVkT3B0aW9uID0gb3B0aW9uO1xuICAgIHRoaXMubGFzdFJlc3BvbmRlcklkID0gdG9QZWVySWQ7XG4gICAgdGhpcy5hd2FpdGluZ0NvbnRpbnVlID0gdHJ1ZTtcblxuICAgIC8vIEluY3JlbWVudCBza2lsbCBiYWRnZXNcbiAgICBzd2l0Y2ggKG9wdGlvbi5jYXRlZ29yeSkge1xuICAgICAgY2FzZSAnY2xhcmlmeSc6XG4gICAgICAgIHRoaXMuc2tpbGxzLmNsYXJpZnkgKz0gMTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdldmlkZW5jZSc6XG4gICAgICAgIHRoaXMuc2tpbGxzLmV2aWRlbmNlICs9IDE7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnYXNzdW1wdGlvbic6XG4gICAgICAgIHRoaXMuc2tpbGxzLmFzc3VtcHRpb24gKz0gMTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdjb25uZWN0JzpcbiAgICAgICAgdGhpcy5za2lsbHMuY29ubmVjdCArPSAxO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ251ZGdlJzpcbiAgICAgIGNhc2UgJ2N1cnZlYmFsbCc6XG4gICAgICAgIHRoaXMuc2tpbGxzLmNhdGFseXN0ICs9IDE7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnY2xvc2VkJzpcbiAgICAgICAgdGhpcy5za2lsbHMuY2xvc2VkICs9IDE7XG4gICAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIC8vIEFkZCBsdW1pbm91cyBpZGVhIGxpbmsgYWNyb3NzIHRoZSByb3VuZHRhYmxlXG4gICAgdGhpcy5saW5rcy5wdXNoKHtcbiAgICAgIGlkOiBgJHt0dXJuLmlkfS0ke29wdGlvbi5pZH0tJHt0aGlzLnR1cm5zVGFrZW59YCxcbiAgICAgIGZyb21QZWVySWQsXG4gICAgICB0b1BlZXJJZCxcbiAgICAgIGNhdGVnb3J5OiBvcHRpb24uY2F0ZWdvcnksXG4gICAgICBjb2xvcjogTU9WRV9DT0xPUlNbb3B0aW9uLmNhdGVnb3J5XSxcbiAgICAgIGlzQnJlYWt0aHJvdWdoOiBvcHRpb24uaXNCcmVha3Rocm91Z2gsXG4gICAgICBpc1NoYWxsb3c6IG9wdGlvbi5jYXRlZ29yeSA9PT0gJ2Nsb3NlZCcsXG4gICAgICBwcm9ncmVzczogMC4wMixcbiAgICAgIHB1bHNlUGhhc2U6IDAsXG4gICAgfSk7XG5cbiAgICAvLyBSZWNvcmQgY29uc3RydWN0aXZlIG1vbWVudHMgaW4gdGhlIHNlbWluYXIgdHJhbnNjcmlwdFxuICAgIGlmIChvcHRpb24uY2F0ZWdvcnkgIT09ICdjbG9zZWQnKSB7XG4gICAgICB0aGlzLnRyYW5zY3JpcHQucHVzaCh7XG4gICAgICAgIHR1cm5OdW1iZXI6IHRoaXMudHVybnNUYWtlbixcbiAgICAgICAgc3BlYWtlck5hbWU6IFBFRVJTW2Zyb21QZWVySWRdLm5hbWUsXG4gICAgICAgIHJlc3BvbmRlck5hbWU6IFBFRVJTW3RvUGVlcklkXS5uYW1lLFxuICAgICAgICBtb3ZlQ2F0ZWdvcnk6IG9wdGlvbi5jYXRlZ29yeSxcbiAgICAgICAgbW92ZUxhYmVsOiBvcHRpb24ubGFiZWwsXG4gICAgICAgIGZhY2lsaXRhdG9yUHJvbXB0OiBvcHRpb24ucHJvbXB0LFxuICAgICAgICBpbnNpZ2h0VGV4dDogb3B0aW9uLnRyYW5zY3JpcHRJbnNpZ2h0ID8/IG9wdGlvbi5wZWVyUmVzcG9uc2UucmVwbGFjZSgvXlwifFwiJC9nLCAnJyksXG4gICAgICAgIGRlcHRoR2Fpbjogb3B0aW9uLmRlcHRoRGVsdGEsXG4gICAgICAgIGlzQnJlYWt0aHJvdWdoOiBvcHRpb24uaXNCcmVha3Rocm91Z2gsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBjb25zdCByZWFjaGVkTWlsZXN0b25lID0gdGhpcy5kZXB0aCA+PSBNQVhfREVQVEg7XG4gICAgdGhpcy5lbWl0KCdtb3ZlUmVzb2x2ZWQnLCB7XG4gICAgICBvcHRpb24sXG4gICAgICBmcm9tUGVlcklkLFxuICAgICAgdG9QZWVySWQsXG4gICAgICByZWFjaGVkTWlsZXN0b25lLFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgbmV4dFR1cm4oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMuYXdhaXRpbmdDb250aW51ZSkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuZGVwdGggPj0gTUFYX0RFUFRIKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmF3YWl0aW5nQ29udGludWUgPSBmYWxzZTtcbiAgICAgIGNvbnN0IHRvcGljID0gdGhpcy5nZXRDdXJyZW50VG9waWMoKTtcbiAgICAgIGlmICghdGhpcy5jb21wbGV0ZWRUb3BpY3MuaW5jbHVkZXModG9waWMuaWQpKSB7XG4gICAgICAgIHRoaXMuY29tcGxldGVkVG9waWNzLnB1c2godG9waWMuaWQpO1xuICAgICAgfVxuICAgICAgdGhpcy5wZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgIHRoaXMuZW1pdCgnbWlsZXN0b25lUmVhY2hlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHRvcGljID0gdGhpcy5nZXRDdXJyZW50VG9waWMoKTtcbiAgICB0aGlzLnR1cm5JbmRleCA9ICh0aGlzLnR1cm5JbmRleCArIDEpICUgdG9waWMudHVybnMubGVuZ3RoO1xuICAgIHRoaXMuYXdhaXRpbmdDb250aW51ZSA9IGZhbHNlO1xuICAgIHRoaXMubGFzdFNlbGVjdGVkT3B0aW9uID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZVNwZWFrZXJJZCA9IHRoaXMuZ2V0Q3VycmVudFR1cm4oKS5zcGVha2VySWQ7XG4gICAgdGhpcy5sYXN0UmVzcG9uZGVySWQgPSBudWxsO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXh0VG9waWMoKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dElkeCA9ICh0aGlzLnRvcGljSW5kZXggKyAxKSAlIFNFTUlOQVJfVE9QSUNTLmxlbmd0aDtcbiAgICB0aGlzLnN0YXJ0U2VtaW5hcihuZXh0SWR4KTtcbiAgfVxuXG4gIHB1YmxpYyBmb3JtYXRQbGFpblRleHRUcmFuc2NyaXB0KCk6IHN0cmluZyB7XG4gICAgY29uc3QgdG9waWMgPSB0aGlzLmdldEN1cnJlbnRUb3BpYygpO1xuICAgIGNvbnN0IGxpbmVzOiBzdHJpbmdbXSA9IFtcbiAgICAgIGBTT0NSQVRJQyBTRU1JTkFSIENJUkNMRSBcdTIwMTQgQlJFQUtUSFJPVUdIIFRSQU5TQ1JJUFRgLFxuICAgICAgYCR7dG9waWMuYmFkZ2V9OiAke3RvcGljLnRpdGxlfWAsXG4gICAgICBgJHt0b3BpYy50ZXh0QVRpdGxlfSAgfCAgJHt0b3BpYy50ZXh0QlRpdGxlfWAsXG4gICAgICBgRGVwdGggb2YgSW5xdWlyeTogJHt0aGlzLmRlcHRofS8ke01BWF9ERVBUSH0gIHwgIFNjb3JlOiAke3RoaXMuc2NvcmV9YCxcbiAgICAgIGAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1gLFxuICAgICAgYE1JTEVTVE9ORSBDT05DTFVTSU9OOiAke3RvcGljLmNvbmNsdXNpb25UaXRsZX1gLFxuICAgICAgdG9waWMuY29uY2x1c2lvblN1bW1hcnksXG4gICAgICBgYCxcbiAgICAgIGBLRVkgQlJFQUtUSFJPVUdIIE1PTUVOVFM6YCxcbiAgICBdO1xuXG4gICAgaWYgKHRoaXMudHJhbnNjcmlwdC5sZW5ndGggPT09IDApIHtcbiAgICAgIGxpbmVzLnB1c2goJ05vIGNvbnN0cnVjdGl2ZSBtb3ZlcyByZWNvcmRlZCB5ZXQuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGZvciAoY29uc3QgZW50cnkgb2YgdGhpcy50cmFuc2NyaXB0KSB7XG4gICAgICAgIGxpbmVzLnB1c2goXG4gICAgICAgICAgYFtUdXJuICR7ZW50cnkudHVybk51bWJlcn0gXHUwMEI3ICR7ZW50cnkubW92ZUxhYmVsfSAoKyR7ZW50cnkuZGVwdGhHYWlufSBEZXB0aCldYCxcbiAgICAgICAgICBgICBGYWNpbGl0YXRvciAtPiAke2VudHJ5LnNwZWFrZXJOYW1lfTogXCIke2VudHJ5LmZhY2lsaXRhdG9yUHJvbXB0fVwiYCxcbiAgICAgICAgICBgICAke2VudHJ5LnJlc3BvbmRlck5hbWV9J3MgSW5zaWdodDogJHtlbnRyeS5pbnNpZ2h0VGV4dH1gLFxuICAgICAgICAgIGBgXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgbGluZXMucHVzaChcbiAgICAgIGBTS0lMTCBCQURHRSBCUkVBS0RPV046YCxcbiAgICAgIGAgIENsYXJpZmllcjogJHt0aGlzLnNraWxscy5jbGFyaWZ5fSB8IEV2aWRlbmNlIFNlZWtlcjogJHt0aGlzLnNraWxscy5ldmlkZW5jZX0gfCBBc3N1bXB0aW9uIFByb2JlcjogJHt0aGlzLnNraWxscy5hc3N1bXB0aW9ufSB8IFN5bnRoZXNpemVyOiAke3RoaXMuc2tpbGxzLmNvbm5lY3R9IHwgRGlsZW1tYSBDYXRhbHlzdDogJHt0aGlzLnNraWxscy5jYXRhbHlzdH1gXG4gICAgKTtcblxuICAgIHJldHVybiBsaW5lcy5qb2luKCdcXG4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwYXVzZWQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogU2VtaW5hclNuYXBzaG90IHtcbiAgICBjb25zdCBicmVha3Rocm91Z2hzID0gdGhpcy50cmFuc2NyaXB0LmZpbHRlcigodCkgPT4gdC5pc0JyZWFrdGhyb3VnaCkubGVuZ3RoO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBkZXB0aDogdGhpcy5kZXB0aCxcbiAgICAgIG1heERlcHRoOiBNQVhfREVQVEgsXG4gICAgICB0b3BpY0lkOiB0aGlzLmdldEN1cnJlbnRUb3BpYygpLmlkLFxuICAgICAgdG9waWNJbmRleDogdGhpcy50b3BpY0luZGV4LFxuICAgICAgdHVybkluZGV4OiB0aGlzLnR1cm5JbmRleCxcbiAgICAgIHR1cm5zVGFrZW46IHRoaXMudHVybnNUYWtlbixcbiAgICAgIGF3YWl0aW5nQ29udGludWU6IHRoaXMuYXdhaXRpbmdDb250aW51ZSxcbiAgICAgIGFjdGl2ZVNwZWFrZXJJZDogdGhpcy5hY3RpdmVTcGVha2VySWQsXG4gICAgICBsYXN0UmVzcG9uZGVySWQ6IHRoaXMubGFzdFJlc3BvbmRlcklkLFxuICAgICAgc2tpbGxzOiB7IC4uLnRoaXMuc2tpbGxzIH0sXG4gICAgICB0cmFuc2NyaXB0Q291bnQ6IHRoaXMudHJhbnNjcmlwdC5sZW5ndGgsXG4gICAgICBjb21wbGV0ZWRUb3BpY3M6IFsuLi50aGlzLmNvbXBsZXRlZFRvcGljc10sXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgcm9sZTogJ1NvY3JhdGljIEZhY2lsaXRhdG9yJyxcbiAgICAgICAgZGVwdGg6IHRoaXMuZGVwdGgsXG4gICAgICAgIGJyZWFrdGhyb3VnaHMsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFBFRVJTIH0gZnJvbSAnLi4vZGF0YS9zZW1pbmFycyc7XG5pbXBvcnQgdHlwZSB7IFNlbWluYXJBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgU2VtaW5hckVuZ2luZSB9IGZyb20gJy4uL2dhbWUvU2VtaW5hckVuZ2luZSc7XG5pbXBvcnQgdHlwZSB7IENsYWltUXVhbGl0eSwgTW92ZUNhdGVnb3J5LCBTZW1pbmFyU25hcHNob3QgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IENMQUlNX1RBR19NRVRBOiBSZWNvcmQ8Q2xhaW1RdWFsaXR5LCB7IGxhYmVsOiBzdHJpbmc7IGNsYXNzTmFtZTogc3RyaW5nIH0+ID0ge1xuICBzdXBlcmZpY2lhbDogeyBsYWJlbDogJ1N1cGVyZmljaWFsIC8gQ2xvc2VkIENsYWltJywgY2xhc3NOYW1lOiAndGFnLXN1cGVyZmljaWFsJyB9LFxuICBlbWVyZ2luZzogeyBsYWJlbDogJ0VtZXJnaW5nIENsYWltJywgY2xhc3NOYW1lOiAndGFnLWVtZXJnaW5nJyB9LFxuICBudWFuY2VkOiB7IGxhYmVsOiAnTnVhbmNlZCBDbGFpbScsIGNsYXNzTmFtZTogJ3RhZy1udWFuY2VkJyB9LFxufTtcblxuY29uc3QgTU9WRV9QSUxMX0NMQVNTOiBSZWNvcmQ8TW92ZUNhdGVnb3J5LCBzdHJpbmc+ID0ge1xuICBjbGFyaWZ5OiAncGlsbC1jbGFyaWZ5JyxcbiAgZXZpZGVuY2U6ICdwaWxsLWV2aWRlbmNlJyxcbiAgYXNzdW1wdGlvbjogJ3BpbGwtYXNzdW1wdGlvbicsXG4gIGNvbm5lY3Q6ICdwaWxsLWNvbm5lY3QnLFxuICBudWRnZTogJ3BpbGwtbnVkZ2UnLFxuICBjdXJ2ZWJhbGw6ICdwaWxsLWN1cnZlYmFsbCcsXG4gIGNsb3NlZDogJ3BpbGwtY2xvc2VkJyxcbn07XG5cbmV4cG9ydCBjbGFzcyBTZW1pbmFyVUkge1xuICBwcml2YXRlIGVuZ2luZTogU2VtaW5hckVuZ2luZTtcbiAgcHJpdmF0ZSBhdWRpbzogU2VtaW5hckF1ZGlvO1xuXG4gIHByaXZhdGUgaHVkQmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRUb3BpY0JhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRUb3BpY1RpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRHYXVnZVdyYXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZERlcHRoU3RhZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZERlcHRoVmFsdWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEdhdWdlRmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbm90ZXNDb3VudEJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlTGFiZWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZmVlZGJhY2tCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrVGFnOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja1RleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgY2xhaW1TdGFnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2xhaW1TcGVha2VyRG90OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGFpbVNwZWFrZXJOYW1lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGFpbVNwZWFrZXJSb2xlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGFpbVF1YWxpdHlUYWc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsYWltVGV4dDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjbGFpbVJlc3BvbnNlQm94OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXNwb25zZU1vdmVQaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXNwb25zZVNwZWFrZXJMYWJlbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzcG9uc2VUZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXNwb25zZUluc2lnaHROb3RlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OZXh0VHVybjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBkZWNrRG9jazogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVja1Byb21wdExhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZWNrR3JpZDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvcGljUGlja2VyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb25jbHVzaW9uT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2x1c2lvblRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jbHVzaW9uU3VtbWFyeTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFkZ2VzR3JpZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2x1c2lvblN0YXRzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0cmFuc2NyaXB0TGlzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29weVRvYXN0OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIG5vdGVzTW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG5vdGVzTGlzdDogSFRNTEVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoZW5naW5lOiBTZW1pbmFyRW5naW5lLCBhdWRpbzogU2VtaW5hckF1ZGlvKSB7XG4gICAgdGhpcy5lbmdpbmUgPSBlbmdpbmU7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuXG4gICAgdGhpcy5odWRCYXIgPSB0aGlzLm11c3RHZXQoJ2h1ZC1iYXInKTtcbiAgICB0aGlzLmh1ZFRvcGljQmFkZ2UgPSB0aGlzLm11c3RHZXQoJ2h1ZC10b3BpYy1iYWRnZScpO1xuICAgIHRoaXMuaHVkVG9waWNUaXRsZSA9IHRoaXMubXVzdEdldCgnaHVkLXRvcGljLXRpdGxlJyk7XG4gICAgdGhpcy5odWRHYXVnZVdyYXAgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKCcuaHVkLWdhdWdlLXdyYXAnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLmh1ZERlcHRoU3RhZ2UgPSB0aGlzLm11c3RHZXQoJ2h1ZC1kZXB0aC1zdGFnZScpO1xuICAgIHRoaXMuaHVkRGVwdGhWYWx1ZSA9IHRoaXMubXVzdEdldCgnaHVkLWRlcHRoLXZhbHVlJyk7XG4gICAgdGhpcy5odWRHYXVnZUZpbGwgPSB0aGlzLm11c3RHZXQoJ2h1ZC1nYXVnZS1maWxsJyk7XG4gICAgdGhpcy5ub3Rlc0NvdW50QmFkZ2UgPSB0aGlzLm11c3RHZXQoJ25vdGVzLWNvdW50LWJhZGdlJyk7XG4gICAgdGhpcy5tdXRlTGFiZWwgPSB0aGlzLm11c3RHZXQoJ211dGUtbGFiZWwnKTtcblxuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIgPSB0aGlzLm11c3RHZXQoJ2ZlZWRiYWNrLWJhbm5lcicpO1xuICAgIHRoaXMuZmVlZGJhY2tUYWcgPSB0aGlzLm11c3RHZXQoJ2ZlZWRiYWNrLXRhZycpO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0ID0gdGhpcy5tdXN0R2V0KCdmZWVkYmFjay10ZXh0Jyk7XG5cbiAgICB0aGlzLmNsYWltU3RhZ2UgPSB0aGlzLm11c3RHZXQoJ2NsYWltLXN0YWdlJyk7XG4gICAgdGhpcy5jbGFpbVNwZWFrZXJEb3QgPSB0aGlzLm11c3RHZXQoJ2NsYWltLXNwZWFrZXItZG90Jyk7XG4gICAgdGhpcy5jbGFpbVNwZWFrZXJOYW1lID0gdGhpcy5tdXN0R2V0KCdjbGFpbS1zcGVha2VyLW5hbWUnKTtcbiAgICB0aGlzLmNsYWltU3BlYWtlclJvbGUgPSB0aGlzLm11c3RHZXQoJ2NsYWltLXNwZWFrZXItcm9sZScpO1xuICAgIHRoaXMuY2xhaW1RdWFsaXR5VGFnID0gdGhpcy5tdXN0R2V0KCdjbGFpbS1xdWFsaXR5LXRhZycpO1xuICAgIHRoaXMuY2xhaW1UZXh0ID0gdGhpcy5tdXN0R2V0KCdjbGFpbS10ZXh0Jyk7XG5cbiAgICB0aGlzLmNsYWltUmVzcG9uc2VCb3ggPSB0aGlzLm11c3RHZXQoJ2NsYWltLXJlc3BvbnNlLWJveCcpO1xuICAgIHRoaXMucmVzcG9uc2VNb3ZlUGlsbCA9IHRoaXMubXVzdEdldCgncmVzcG9uc2UtbW92ZS1waWxsJyk7XG4gICAgdGhpcy5yZXNwb25zZVNwZWFrZXJMYWJlbCA9IHRoaXMubXVzdEdldCgncmVzcG9uc2Utc3BlYWtlci1sYWJlbCcpO1xuICAgIHRoaXMucmVzcG9uc2VUZXh0ID0gdGhpcy5tdXN0R2V0KCdyZXNwb25zZS10ZXh0Jyk7XG4gICAgdGhpcy5yZXNwb25zZUluc2lnaHROb3RlID0gdGhpcy5tdXN0R2V0KCdyZXNwb25zZS1pbnNpZ2h0LW5vdGUnKTtcbiAgICB0aGlzLmJ0bk5leHRUdXJuID0gdGhpcy5tdXN0R2V0KCdidG4tbmV4dC10dXJuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmRlY2tEb2NrID0gdGhpcy5tdXN0R2V0KCdkZWNrLWRvY2snKTtcbiAgICB0aGlzLmRlY2tQcm9tcHRMYWJlbCA9IHRoaXMubXVzdEdldCgnZGVjay1wcm9tcHQtbGFiZWwnKTtcbiAgICB0aGlzLmRlY2tHcmlkID0gdGhpcy5tdXN0R2V0KCdkZWNrLWdyaWQnKTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5tdXN0R2V0KCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgdGhpcy50b3BpY1BpY2tlciA9IHRoaXMubXVzdEdldCgndG9waWMtcGlja2VyJyk7XG4gICAgdGhpcy5idG5TdGFydCA9IHRoaXMubXVzdEdldCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmNvbmNsdXNpb25PdmVybGF5ID0gdGhpcy5tdXN0R2V0KCdjb25jbHVzaW9uLW92ZXJsYXknKTtcbiAgICB0aGlzLmNvbmNsdXNpb25UaXRsZSA9IHRoaXMubXVzdEdldCgnY29uY2x1c2lvbi10aXRsZScpO1xuICAgIHRoaXMuY29uY2x1c2lvblN1bW1hcnkgPSB0aGlzLm11c3RHZXQoJ2NvbmNsdXNpb24tc3VtbWFyeScpO1xuICAgIHRoaXMuYmFkZ2VzR3JpZCA9IHRoaXMubXVzdEdldCgnYmFkZ2VzLWdyaWQnKTtcbiAgICB0aGlzLmNvbmNsdXNpb25TdGF0cyA9IHRoaXMubXVzdEdldCgnY29uY2x1c2lvbi1zdGF0cycpO1xuICAgIHRoaXMudHJhbnNjcmlwdExpc3QgPSB0aGlzLm11c3RHZXQoJ3RyYW5zY3JpcHQtbGlzdCcpO1xuICAgIHRoaXMuY29weVRvYXN0ID0gdGhpcy5tdXN0R2V0KCdjb3B5LXRvYXN0Jyk7XG5cbiAgICB0aGlzLm5vdGVzTW9kYWwgPSB0aGlzLm11c3RHZXQoJ25vdGVzLW1vZGFsJyk7XG4gICAgdGhpcy5ub3Rlc0xpc3QgPSB0aGlzLm11c3RHZXQoJ25vdGVzLWxpc3QnKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVuZGVyVG9waWNQaWNrZXIoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBtdXN0R2V0KGlkOiBzdHJpbmcpOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gICAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIERPTSBlbGVtZW50ICMke2lkfWApO1xuICAgIHJldHVybiBlbDtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjYXJkX3NlbGVjdCcsIDAuNyk7XG4gICAgICB0aGlzLmVuZ2luZS5zdGFydFNlbWluYXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV4dFR1cm4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NhcmRfc2VsZWN0JywgMC42NSk7XG4gICAgICB0aGlzLmVuZ2luZS5uZXh0VHVybigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXN0R2V0KCdidG4tbXV0ZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXN0R2V0KCdidG4tdG9waWNzJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NhcmRfc2VsZWN0JywgMC42KTtcbiAgICAgIHRoaXMubm90ZXNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZW5naW5lLm9wZW5UaXRsZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXN0R2V0KCdidG4tdHJhbnNjcmlwdC1wZWVrJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NhcmRfc2VsZWN0JywgMC42KTtcbiAgICAgIHRoaXMucmVuZGVyTm90ZXNMaXN0KCk7XG4gICAgICB0aGlzLm5vdGVzTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11c3RHZXQoJ2J0bi1jbG9zZS1ub3RlcycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5ub3Rlc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXN0R2V0KCdidG4tcmVwbGF5LXJvdW5kJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NhcmRfc2VsZWN0JywgMC43KTtcbiAgICAgIHRoaXMuZW5naW5lLnN0YXJ0U2VtaW5hcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXN0R2V0KCdidG4tbmV4dC10b3BpYycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjYXJkX3NlbGVjdCcsIDAuNyk7XG4gICAgICB0aGlzLmVuZ2luZS5zdGFydE5leHRUb3BpYygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXN0R2V0KCdidG4tY29weS10cmFuc2NyaXB0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCB0ZXh0ID0gdGhpcy5lbmdpbmUuZm9ybWF0UGxhaW5UZXh0VHJhbnNjcmlwdCgpO1xuICAgICAgaWYgKG5hdmlnYXRvci5jbGlwYm9hcmQgJiYgbmF2aWdhdG9yLmNsaXBib2FyZC53cml0ZVRleHQpIHtcbiAgICAgICAgbmF2aWdhdG9yLmNsaXBib2FyZFxuICAgICAgICAgIC53cml0ZVRleHQodGV4dClcbiAgICAgICAgICAudGhlbigoKSA9PiB0aGlzLnNob3dDb3B5VG9hc3QoJ1RyYW5zY3JpcHQgY29waWVkIHRvIGNsaXBib2FyZCEnKSlcbiAgICAgICAgICAuY2F0Y2goKCkgPT4gdGhpcy5zaG93Q29weVRvYXN0KCdUcmFuc2NyaXB0IHJlYWR5IFx1MjAxNCB1c2UgU2F2ZSAudHh0IHRvIGRvd25sb2FkLicpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2hvd0NvcHlUb2FzdCgnVXNlIFNhdmUgLnR4dCB0byBkb3dubG9hZCB5b3VyIHRyYW5zY3JpcHQuJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLm11c3RHZXQoJ2J0bi1kb3dubG9hZC10cmFuc2NyaXB0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCB0ZXh0ID0gdGhpcy5lbmdpbmUuZm9ybWF0UGxhaW5UZXh0VHJhbnNjcmlwdCgpO1xuICAgICAgY29uc3QgdG9waWMgPSB0aGlzLmVuZ2luZS5nZXRDdXJyZW50VG9waWMoKTtcbiAgICAgIGNvbnN0IGJsb2IgPSBuZXcgQmxvYihbdGV4dF0sIHsgdHlwZTogJ3RleHQvcGxhaW47Y2hhcnNldD11dGYtOCcgfSk7XG4gICAgICBjb25zdCB1cmwgPSBVUkwuY3JlYXRlT2JqZWN0VVJMKGJsb2IpO1xuICAgICAgY29uc3QgYSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2EnKTtcbiAgICAgIGEuaHJlZiA9IHVybDtcbiAgICAgIGEuZG93bmxvYWQgPSBgc29jcmF0aWMtc2VtaW5hci0ke3RvcGljLmlkfS50eHRgO1xuICAgICAgZG9jdW1lbnQuYm9keS5hcHBlbmRDaGlsZChhKTtcbiAgICAgIGEuY2xpY2soKTtcbiAgICAgIGRvY3VtZW50LmJvZHkucmVtb3ZlQ2hpbGQoYSk7XG4gICAgICBVUkwucmV2b2tlT2JqZWN0VVJMKHVybCk7XG4gICAgICB0aGlzLnNob3dDb3B5VG9hc3QoJ1NhdmVkIHNlbWluYXIgdHJhbnNjcmlwdCAoLnR4dCkhJyk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChldikgPT4ge1xuICAgICAgaWYgKGV2LmtleSA9PT0gJ20nIHx8IGV2LmtleSA9PT0gJ00nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuZW5naW5lLmdldFNuYXBzaG90KCk7XG4gICAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NhcmRfc2VsZWN0JywgMC43KTtcbiAgICAgICAgdGhpcy5lbmdpbmUuc3RhcnRTZW1pbmFyKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNuYXAuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgaWYgKHNuYXAuYXdhaXRpbmdDb250aW51ZSAmJiAoZXYua2V5ID09PSAnRW50ZXInIHx8IGV2LmtleSA9PT0gJyAnKSkge1xuICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjYXJkX3NlbGVjdCcsIDAuNjUpO1xuICAgICAgICAgIHRoaXMuZW5naW5lLm5leHRUdXJuKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmICghc25hcC5hd2FpdGluZ0NvbnRpbnVlICYmIFsnMScsICcyJywgJzMnLCAnNCddLmluY2x1ZGVzKGV2LmtleSkpIHtcbiAgICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZXYua2V5KSAtIDE7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuZW5naW5lLmNob29zZU1vdmUoaWR4KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlTGFiZWwudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdNdXRlZCcgOiAnU291bmQgT24nO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93Q29weVRvYXN0KG1zZzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5jb3B5VG9hc3QudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuY29weVRvYXN0LnRleHRDb250ZW50ID09PSBtc2cpIHtcbiAgICAgICAgdGhpcy5jb3B5VG9hc3QudGV4dENvbnRlbnQgPSAnJztcbiAgICAgIH1cbiAgICB9LCAzMDAwKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93TW92ZUZlZWRiYWNrKHRhZzogc3RyaW5nLCBtZXNzYWdlOiBzdHJpbmcsIGtpbmQ6ICdicmVha3Rocm91Z2gnIHwgJ25vcm1hbCcgfCAnc2hhbGxvdycpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrVGFnLnRleHRDb250ZW50ID0gdGFnO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0LnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicsICdmZWVkYmFjay1zaGFsbG93JywgJ2ZlZWRiYWNrLWJyZWFrdGhyb3VnaCcpO1xuICAgIGlmIChraW5kID09PSAnc2hhbGxvdycpIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCgnZmVlZGJhY2stc2hhbGxvdycpO1xuICAgIGlmIChraW5kID09PSAnYnJlYWt0aHJvdWdoJykgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QuYWRkKCdmZWVkYmFjay1icmVha3Rocm91Z2gnKTtcblxuICAgIGlmICh0aGlzLmZlZWRiYWNrVGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5mZWVkYmFja1RpbWVyKTtcbiAgICB9XG4gICAgdGhpcy5mZWVkYmFja1RpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9LCA0NTAwKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc25hcHNob3Q6IFNlbWluYXJTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHRvcGljID0gdGhpcy5lbmdpbmUuZ2V0Q3VycmVudFRvcGljKCk7XG5cbiAgICAvLyBUb2dnbGUgc2NyZWVucyBjbGVhbmx5XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcHNob3Quc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwc2hvdC5zY3JlZW4gPT09ICd0aXRsZScpO1xuICAgIHRoaXMuY2xhaW1TdGFnZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwc2hvdC5zY3JlZW4gIT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5kZWNrRG9jay5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwc2hvdC5zY3JlZW4gIT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5jb25jbHVzaW9uT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwc2hvdC5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuXG4gICAgaWYgKHNuYXBzaG90LnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5yZW5kZXJUb3BpY1BpY2tlcigpO1xuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgVG9wIEhVRFxuICAgIHRoaXMuaHVkVG9waWNCYWRnZS50ZXh0Q29udGVudCA9IHRvcGljLmJhZGdlO1xuICAgIHRoaXMuaHVkVG9waWNUaXRsZS50ZXh0Q29udGVudCA9IHRvcGljLnRpdGxlO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCgoc25hcHNob3QuZGVwdGggLyBzbmFwc2hvdC5tYXhEZXB0aCkgKiAxMDApKTtcbiAgICB0aGlzLmh1ZEdhdWdlRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmh1ZERlcHRoVmFsdWUudGV4dENvbnRlbnQgPSBgJHtzbmFwc2hvdC5kZXB0aH0gLyAke3NuYXBzaG90Lm1heERlcHRofWA7XG4gICAgdGhpcy5odWRHYXVnZVdyYXAuc2V0QXR0cmlidXRlKCdhcmlhLXZhbHVlbm93JywgU3RyaW5nKHNuYXBzaG90LmRlcHRoKSk7XG4gICAgdGhpcy5odWREZXB0aFN0YWdlLnRleHRDb250ZW50ID0gdGhpcy5kZXB0aFN0YWdlTGFiZWwoc25hcHNob3QuZGVwdGgpO1xuICAgIHRoaXMubm90ZXNDb3VudEJhZGdlLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXBzaG90LnRyYW5zY3JpcHRDb3VudCk7XG5cbiAgICBpZiAoc25hcHNob3Quc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMucmVuZGVyQWN0aXZlVHVybihzbmFwc2hvdCk7XG4gICAgfSBlbHNlIGlmIChzbmFwc2hvdC5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm5vdGVzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlbmRlckNvbmNsdXNpb24oc25hcHNob3QpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZGVwdGhTdGFnZUxhYmVsKGRlcHRoOiBudW1iZXIpOiBzdHJpbmcge1xuICAgIGlmIChkZXB0aCA+PSAxMDApIHJldHVybiAnTWlsZXN0b25lJztcbiAgICBpZiAoZGVwdGggPj0gNzUpIHJldHVybiAnU3ludGhlc2lzJztcbiAgICBpZiAoZGVwdGggPj0gNDApIHJldHVybiAnUHJvYmluZyc7XG4gICAgcmV0dXJuICdTdXJmYWNlJztcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVG9waWNQaWNrZXIoKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuZW5naW5lLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3QgdG9waWNzID0gdGhpcy5lbmdpbmUuZ2V0VG9waWNzKCk7XG4gICAgdGhpcy50b3BpY1BpY2tlci5pbm5lckhUTUwgPSAnJztcblxuICAgIHRvcGljcy5mb3JFYWNoKCh0b3BpYywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYHRvcGljLW9wdGlvbiR7aWR4ID09PSBzbmFwLnRvcGljSW5kZXggPyAnIHNlbGVjdGVkJyA6ICcnfWA7XG4gICAgICBidG4uc2V0QXR0cmlidXRlKCdyb2xlJywgJ3JhZGlvJyk7XG4gICAgICBidG4uc2V0QXR0cmlidXRlKCdhcmlhLWNoZWNrZWQnLCBTdHJpbmcoaWR4ID09PSBzbmFwLnRvcGljSW5kZXgpKTtcbiAgICAgIGNvbnN0IGNvbXBsZXRlZE1hcmsgPSBzbmFwLmNvbXBsZXRlZFRvcGljcy5pbmNsdWRlcyh0b3BpYy5pZCkgPyAnIFx1MDBCNyBDb21wbGV0ZWQnIDogJyc7XG5cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwidG9waWMtb3B0LW51bVwiPiR7dG9waWMuYmFkZ2V9JHtjb21wbGV0ZWRNYXJrfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0b3BpYy1vcHQtbmFtZVwiPiR7dG9waWMudGl0bGV9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cInRvcGljLW9wdC10ZXh0c1wiPiR7dG9waWMudGV4dEFUaXRsZS5yZXBsYWNlKCdUZXh0IEE6ICcsICcnKX0gdnMuICR7dG9waWMudGV4dEJUaXRsZS5yZXBsYWNlKCdUZXh0IEI6ICcsICcnKX08L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2FyZF9zZWxlY3QnLCAwLjYpO1xuICAgICAgICB0aGlzLmVuZ2luZS5zZWxlY3RUb3BpYyhpZHgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnRvcGljUGlja2VyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFjdGl2ZVR1cm4oc25hcHNob3Q6IFNlbWluYXJTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHR1cm4gPSB0aGlzLmVuZ2luZS5nZXRDdXJyZW50VHVybigpO1xuICAgIGNvbnN0IHNwZWFrZXIgPSBQRUVSU1t0dXJuLnNwZWFrZXJJZF07XG4gICAgY29uc3QgdGFnTWV0YSA9IENMQUlNX1RBR19NRVRBW3R1cm4uY2xhaW1RdWFsaXR5XTtcblxuICAgIHRoaXMuY2xhaW1TcGVha2VyRG90LnN0eWxlLmJhY2tncm91bmQgPSBzcGVha2VyLmFjY2VudENvbG9yO1xuICAgIHRoaXMuY2xhaW1TcGVha2VyTmFtZS50ZXh0Q29udGVudCA9IHNwZWFrZXIubmFtZTtcbiAgICB0aGlzLmNsYWltU3BlYWtlclJvbGUudGV4dENvbnRlbnQgPSBzcGVha2VyLnJvbGU7XG4gICAgdGhpcy5jbGFpbVF1YWxpdHlUYWcudGV4dENvbnRlbnQgPSB0YWdNZXRhLmxhYmVsO1xuICAgIHRoaXMuY2xhaW1RdWFsaXR5VGFnLmNsYXNzTmFtZSA9IGBjbGFpbS10YWcgJHt0YWdNZXRhLmNsYXNzTmFtZX1gO1xuICAgIHRoaXMuY2xhaW1UZXh0LnRleHRDb250ZW50ID0gdHVybi5jbGFpbVRleHQ7XG5cbiAgICBjb25zdCBjaG9zZW4gPSB0aGlzLmVuZ2luZS5nZXRMYXN0U2VsZWN0ZWRPcHRpb24oKTtcbiAgICBpZiAoc25hcHNob3QuYXdhaXRpbmdDb250aW51ZSAmJiBjaG9zZW4pIHtcbiAgICAgIGNvbnN0IHJlc3BvbmRlciA9IFBFRVJTW2Nob3Nlbi5yZXNwb25kZXJJZF07XG4gICAgICB0aGlzLmNsYWltUmVzcG9uc2VCb3guY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlc3BvbnNlTW92ZVBpbGwudGV4dENvbnRlbnQgPSBjaG9zZW4ubGFiZWw7XG4gICAgICB0aGlzLnJlc3BvbnNlU3BlYWtlckxhYmVsLnRleHRDb250ZW50ID0gYCR7cmVzcG9uZGVyLm5hbWV9IHJlc3BvbmRzOmA7XG4gICAgICB0aGlzLnJlc3BvbnNlVGV4dC50ZXh0Q29udGVudCA9IGNob3Nlbi5wZWVyUmVzcG9uc2U7XG4gICAgICB0aGlzLnJlc3BvbnNlSW5zaWdodE5vdGUudGV4dENvbnRlbnQgPSBjaG9zZW4uZmFjaWxpdGF0b3JGZWVkYmFjaztcbiAgICAgIHRoaXMuYnRuTmV4dFR1cm4udGV4dENvbnRlbnQgPVxuICAgICAgICBzbmFwc2hvdC5kZXB0aCA+PSBzbmFwc2hvdC5tYXhEZXB0aCA/ICdWaWV3IE1pbGVzdG9uZSBDb25jbHVzaW9uJyA6ICdDb250aW51ZSBEaWFsb2d1ZSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2xhaW1SZXNwb25zZUJveC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLmRlY2tQcm9tcHRMYWJlbC50ZXh0Q29udGVudCA9XG4gICAgICB0dXJuLmNsYWltUXVhbGl0eSA9PT0gJ3N1cGVyZmljaWFsJ1xuICAgICAgICA/ICdTdXJmYWNlIGNsYWltIGRldGVjdGVkISBVc2UgYSBHZW50bGUgTnVkZ2UsIEN1cnZlYmFsbCBEaWxlbW1hLCBvciBQcm9iaW5nIE1vdmU6J1xuICAgICAgICA6ICdDaG9vc2UgYSBTb2NyYXRpYyBmb2xsb3ctdXAgbW92ZSB0byBkZWVwZW4gdGhlIGNpcmNsZTonO1xuXG4gICAgdGhpcy5kZWNrR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICB0dXJuLm9wdGlvbnMuZm9yRWFjaCgob3B0LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgbW92ZS1jYXJkJHtvcHQuaXNTcGVjaWFsID8gJyBjYXJkLXNwZWNpYWwnIDogJyd9YDtcbiAgICAgIGNhcmQuZGlzYWJsZWQgPSBzbmFwc2hvdC5hd2FpdGluZ0NvbnRpbnVlO1xuXG4gICAgICBjb25zdCBwaWxsQ2xhc3MgPSBNT1ZFX1BJTExfQ0xBU1Nbb3B0LmNhdGVnb3J5XTtcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW92ZS1jYXJkLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW92ZS10eXBlLXBpbGwgJHtwaWxsQ2xhc3N9XCI+JHtvcHQubGFiZWx9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW92ZS1rZXktaGludFwiPiR7aWR4ICsgMX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBjbGFzcz1cIm1vdmUtcHJvbXB0LXRleHRcIj5cIiR7b3B0LnByb21wdH1cIjwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuZW5naW5lLmNob29zZU1vdmUoaWR4KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5kZWNrR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTm90ZXNMaXN0KCk6IHZvaWQge1xuICAgIGNvbnN0IGVudHJpZXMgPSB0aGlzLmVuZ2luZS5nZXRUcmFuc2NyaXB0KCk7XG4gICAgdGhpcy5ub3Rlc0xpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKGVudHJpZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLm5vdGVzTGlzdC5pbm5lckhUTUwgPSBgPHAgY2xhc3M9XCJyZXNwb25zZS1ub3RlXCI+UGxheSBhIGNvbnN0cnVjdGl2ZSBTb2NyYXRpYyBtb3ZlIHRvIGNhcHR1cmUgeW91ciBmaXJzdCBicmVha3Rocm91Z2ggbm90ZS48L3A+YDtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBlbnRyaWVzKSB7XG4gICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSAndHJhbnNjcmlwdC1pdGVtJztcbiAgICAgIGRpdi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0cmFuc2NyaXB0LWl0ZW0tbWV0YVwiPlR1cm4gJHtlbnRyeS50dXJuTnVtYmVyfSBcdTAwQjcgJHtlbnRyeS5tb3ZlTGFiZWx9ICgrJHtlbnRyeS5kZXB0aEdhaW59IERlcHRoKSBcdTAwQjcgJHtlbnRyeS5yZXNwb25kZXJOYW1lfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHJhbnNjcmlwdC1pdGVtLXF1b3RlXCI+JHtlbnRyeS5pbnNpZ2h0VGV4dH08L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLm5vdGVzTGlzdC5hcHBlbmRDaGlsZChkaXYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ29uY2x1c2lvbihzbmFwc2hvdDogU2VtaW5hclNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgdG9waWMgPSB0aGlzLmVuZ2luZS5nZXRDdXJyZW50VG9waWMoKTtcbiAgICB0aGlzLmNvbmNsdXNpb25UaXRsZS50ZXh0Q29udGVudCA9IHRvcGljLmNvbmNsdXNpb25UaXRsZTtcbiAgICB0aGlzLmNvbmNsdXNpb25TdW1tYXJ5LnRleHRDb250ZW50ID0gdG9waWMuY29uY2x1c2lvblN1bW1hcnk7XG5cbiAgICBjb25zdCBiYWRnZURlZnMgPSBbXG4gICAgICB7XG4gICAgICAgIG5hbWU6ICdDbGFyaWZpZXInLFxuICAgICAgICBjb3VudDogc25hcHNob3Quc2tpbGxzLmNsYXJpZnksXG4gICAgICAgIGRlc2M6ICdTaGFycGVuZWQgdGVybXMgJiBkaXN0aW5jdGlvbnMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ0V2aWRlbmNlIFNlZWtlcicsXG4gICAgICAgIGNvdW50OiBzbmFwc2hvdC5za2lsbHMuZXZpZGVuY2UsXG4gICAgICAgIGRlc2M6ICdBbmNob3JlZCBjbGFpbXMgaW4gVGV4dCBBL0InLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ0Fzc3VtcHRpb24gUHJvYmVyJyxcbiAgICAgICAgY291bnQ6IHNuYXBzaG90LnNraWxscy5hc3N1bXB0aW9uLFxuICAgICAgICBkZXNjOiAnVW5jb3ZlcmVkIGhpZGRlbiBwcmVtaXNlcycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBuYW1lOiAnU3ludGhlc2l6ZXInLFxuICAgICAgICBjb3VudDogc25hcHNob3Quc2tpbGxzLmNvbm5lY3QsXG4gICAgICAgIGRlc2M6ICdCcmlkZ2VkIHBlcnNwZWN0aXZlcyBhY3Jvc3MgdGV4dHMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ0RpbGVtbWEgQ2F0YWx5c3QnLFxuICAgICAgICBjb3VudDogc25hcHNob3Quc2tpbGxzLmNhdGFseXN0LFxuICAgICAgICBkZXNjOiAnTnVkZ2VkIGNsb3NlZCBjbGFpbXMgaW50byBkZXB0aCcsXG4gICAgICB9LFxuICAgIF07XG5cbiAgICB0aGlzLmJhZGdlc0dyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBiIG9mIGJhZGdlRGVmcykge1xuICAgICAgY29uc3QgdGlsZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgdGlsZS5jbGFzc05hbWUgPSBgYmFkZ2UtdGlsZSR7Yi5jb3VudCA+IDAgPyAnIGVhcm5lZCcgOiAnJ31gO1xuICAgICAgY29uc3QgdGllciA9IGIuY291bnQgPj0gMiA/ICdHb2xkIFRpZXInIDogYi5jb3VudCA9PT0gMSA/ICdFYXJuZWQnIDogJ1VuZXhwbG9yZWQnO1xuICAgICAgdGlsZS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiYmFkZ2UtbmFtZVwiPiR7Yi5uYW1lfSAoJHtiLmNvdW50fSk8L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiYmFkZ2UtbWV0YVwiPiR7dGllcn0gXHUwMEI3ICR7Yi5kZXNjfTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICB0aGlzLmJhZGdlc0dyaWQuYXBwZW5kQ2hpbGQodGlsZSk7XG4gICAgfVxuXG4gICAgdGhpcy5jb25jbHVzaW9uU3RhdHMudGV4dENvbnRlbnQgPSBgU2VtaW5hciBTY29yZTogJHtzbmFwc2hvdC5zY29yZX0gXHUwMEI3IEJyZWFrdGhyb3VnaHM6ICR7c25hcHNob3QucGxheWVyLmJyZWFrdGhyb3VnaHN9IFx1MDBCNyBUdXJucyBHdWlkZWQ6ICR7c25hcHNob3QudHVybnNUYWtlbn0gXHUwMEI3IENsb3NlZCBEZWFkLUVuZHMgQXZvaWRlZDogJHtzbmFwc2hvdC5za2lsbHMuY2xvc2VkID09PSAwID8gJ1BlcmZlY3QhJyA6IGAke3NuYXBzaG90LnNraWxscy5jbG9zZWR9IGVuY291bnRlcmVkYH1gO1xuXG4gICAgdGhpcy50cmFuc2NyaXB0TGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBlbnRyaWVzID0gdGhpcy5lbmdpbmUuZ2V0VHJhbnNjcmlwdCgpO1xuICAgIGlmIChlbnRyaWVzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy50cmFuc2NyaXB0TGlzdC5pbm5lckhUTUwgPSBgPHAgY2xhc3M9XCJyZXNwb25zZS1ub3RlXCI+Tm8gYnJlYWt0aHJvdWdoIGVudHJpZXMgY2FwdHVyZWQgdGhpcyByb3VuZC48L3A+YDtcbiAgICB9IGVsc2Uge1xuICAgICAgZm9yIChjb25zdCBlbnRyeSBvZiBlbnRyaWVzKSB7XG4gICAgICAgIGNvbnN0IGl0ZW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgaXRlbS5jbGFzc05hbWUgPSAndHJhbnNjcmlwdC1pdGVtJztcbiAgICAgICAgY29uc3Qgc3RhcnRzV2l0aE5hbWUgPSBlbnRyeS5pbnNpZ2h0VGV4dC5zdGFydHNXaXRoKGVudHJ5LnJlc3BvbmRlck5hbWUpO1xuICAgICAgICBjb25zdCBxdW90ZUh0bWwgPSBzdGFydHNXaXRoTmFtZVxuICAgICAgICAgID8gZW50cnkuaW5zaWdodFRleHRcbiAgICAgICAgICA6IGA8c3Ryb25nPiR7ZW50cnkucmVzcG9uZGVyTmFtZX06PC9zdHJvbmc+ICR7ZW50cnkuaW5zaWdodFRleHR9YDtcbiAgICAgICAgaXRlbS5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRyYW5zY3JpcHQtaXRlbS1tZXRhXCI+VHVybiAke2VudHJ5LnR1cm5OdW1iZXJ9IFx1MDBCNyAke2VudHJ5Lm1vdmVMYWJlbH0gKCske2VudHJ5LmRlcHRoR2Fpbn0gRGVwdGgpPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRyYW5zY3JpcHQtaXRlbS1xdW90ZVwiPiR7cXVvdGVIdG1sfTwvZGl2PlxuICAgICAgICBgO1xuICAgICAgICB0aGlzLnRyYW5zY3JpcHRMaXN0LmFwcGVuZENoaWxkKGl0ZW0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IFNlbWluYXJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgUm91bmR0YWJsZVJlbmRlcmVyIH0gZnJvbSAnLi9jYW52YXMvUm91bmR0YWJsZVJlbmRlcmVyJztcbmltcG9ydCB7IFNlbWluYXJFbmdpbmUgfSBmcm9tICcuL2dhbWUvU2VtaW5hckVuZ2luZSc7XG5pbXBvcnQgeyBTZW1pbmFyVUkgfSBmcm9tICcuL3VpL1NlbWluYXJVSSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gYm9vdHN0cmFwKCk6IHZvaWQge1xuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VtaW5hci1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gIGlmICghY2FudmFzKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNzZW1pbmFyLWNhbnZhcyBlbGVtZW50Jyk7XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBTZW1pbmFyQXVkaW8oKTtcbiAgY29uc3QgZW5naW5lID0gbmV3IFNlbWluYXJFbmdpbmUoKTtcbiAgY29uc3QgcmVuZGVyZXIgPSBuZXcgUm91bmR0YWJsZVJlbmRlcmVyKGNhbnZhcyk7XG4gIGNvbnN0IHVpID0gbmV3IFNlbWluYXJVSShlbmdpbmUsIGF1ZGlvKTtcblxuICBsZXQgcGF1c2VkID0gZmFsc2U7XG4gIGxldCBsYXN0RnJhbWVNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuXG4gIGNvbnN0IHN5bmNBbGwgPSAoKSA9PiB7XG4gICAgY29uc3Qgc25hcCA9IGVuZ2luZS5nZXRTbmFwc2hvdCgpO1xuICAgIHJlbmRlcmVyLnN5bmNTdGF0ZShcbiAgICAgIHNuYXAuYWN0aXZlU3BlYWtlcklkLFxuICAgICAgc25hcC5sYXN0UmVzcG9uZGVySWQsXG4gICAgICBzbmFwLmRlcHRoLFxuICAgICAgZW5naW5lLmdldExpbmtzKCksXG4gICAgICBzbmFwLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJ1xuICAgICk7XG4gICAgdWkucmVuZGVyKHNuYXApO1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSBzbmFwO1xuICAgIH1cbiAgfTtcblxuICBlbmdpbmUub24oJ3N0YXRlQ2hhbmdlJywgc3luY0FsbCk7XG5cbiAgZW5naW5lLm9uKCdtb3ZlUmVzb2x2ZWQnLCAoeyBvcHRpb24sIHRvUGVlcklkLCByZWFjaGVkTWlsZXN0b25lIH0pID0+IHtcbiAgICByZW5kZXJlci50cmlnZ2VyTGlua0ZlZWRiYWNrKHRvUGVlcklkLCBvcHRpb24uY2F0ZWdvcnksIG9wdGlvbi5kZXB0aERlbHRhLCBvcHRpb24uaXNCcmVha3Rocm91Z2gpO1xuXG4gICAgaWYgKG9wdGlvbi5jYXRlZ29yeSA9PT0gJ2Nsb3NlZCcpIHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ3NoYWxsb3dfbnVkZ2UnLCAwLjcpO1xuICAgICAgdWkuc2hvd01vdmVGZWVkYmFjayhgKyR7b3B0aW9uLmRlcHRoRGVsdGF9IERlcHRoIFx1MDBCNyBDbG9zZWQgUXVlc3Rpb25gLCBvcHRpb24uZmFjaWxpdGF0b3JGZWVkYmFjaywgJ3NoYWxsb3cnKTtcbiAgICB9IGVsc2UgaWYgKG9wdGlvbi5jYXRlZ29yeSA9PT0gJ2N1cnZlYmFsbCcgfHwgb3B0aW9uLmNhdGVnb3J5ID09PSAnbnVkZ2UnKSB7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdjdXJ2ZWJhbGwnLCAwLjgpO1xuICAgICAgdWkuc2hvd01vdmVGZWVkYmFjayhgKyR7b3B0aW9uLmRlcHRoRGVsdGF9IERlcHRoIFx1MDBCNyAke29wdGlvbi5sYWJlbH0hYCwgb3B0aW9uLmZhY2lsaXRhdG9yRmVlZGJhY2ssICdicmVha3Rocm91Z2gnKTtcbiAgICB9IGVsc2UgaWYgKG9wdGlvbi5pc0JyZWFrdGhyb3VnaCkge1xuICAgICAgYXVkaW8ucGxheVNmeCgnZGVlcF9pbnNpZ2h0JywgMC44Mik7XG4gICAgICB1aS5zaG93TW92ZUZlZWRiYWNrKGArJHtvcHRpb24uZGVwdGhEZWx0YX0gRGVwdGggXHUwMEI3IEJyZWFrdGhyb3VnaCFgLCBvcHRpb24uZmFjaWxpdGF0b3JGZWVkYmFjaywgJ2JyZWFrdGhyb3VnaCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdpZGVhX2xpbmsnLCAwLjc4KTtcbiAgICAgIHVpLnNob3dNb3ZlRmVlZGJhY2soYCske29wdGlvbi5kZXB0aERlbHRhfSBEZXB0aCBcdTAwQjcgJHtvcHRpb24ubGFiZWx9YCwgb3B0aW9uLmZhY2lsaXRhdG9yRmVlZGJhY2ssICdub3JtYWwnKTtcbiAgICB9XG5cbiAgICBpZiAocmVhY2hlZE1pbGVzdG9uZSkge1xuICAgICAgYXVkaW8ucGxheVNmeCgnbWlsZXN0b25lJywgMC44NSk7XG4gICAgfVxuICB9KTtcblxuICBlbmdpbmUub24oJ21pbGVzdG9uZVJlYWNoZWQnLCAoKSA9PiB7XG4gICAgYXVkaW8ucGxheVNmeCgnbWlsZXN0b25lJywgMC44OCk7XG4gIH0pO1xuXG4gIGNvbnN0IGhhbmRsZVJlc2l6ZSA9ICgpID0+IHtcbiAgICByZW5kZXJlci5yZXNpemUoKTtcbiAgICByZW5kZXJlci5yZW5kZXIoKTtcbiAgfTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIGhhbmRsZVJlc2l6ZSk7XG5cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIHN0YXRlOiBlbmdpbmUuZ2V0U25hcHNob3QoKSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICByZW5kZXJlci5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHJlbmRlcmVyLnJlbmRlcigpO1xuICAgICAgaGFuZGxlLnN0YXRlID0gZW5naW5lLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHBhdXNlZCA9IHRydWU7XG4gICAgICBlbmdpbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgcGF1c2VkID0gZmFsc2U7XG4gICAgICBlbmdpbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIGxhc3RGcmFtZU1zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgfSxcbiAgICBzdGFydFNlbWluYXIodG9waWNJbmRleD86IG51bWJlcikge1xuICAgICAgZW5naW5lLnN0YXJ0U2VtaW5hcih0b3BpY0luZGV4KTtcbiAgICB9LFxuICAgIGNob29zZU1vdmUob3B0aW9uSW5kZXg6IG51bWJlcikge1xuICAgICAgZW5naW5lLmNob29zZU1vdmUob3B0aW9uSW5kZXgpO1xuICAgIH0sXG4gICAgbmV4dFR1cm4oKSB7XG4gICAgICBlbmdpbmUubmV4dFR1cm4oKTtcbiAgICB9LFxuICB9O1xuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcblxuICAvLyBJbml0aWFsIHJlbmRlciBvbmNlIGZvbnRzIGFyZSByZWFkeSAod2l0aCBpbW1lZGlhdGUgZmFsbGJhY2sgcmVuZGVyIGZpcnN0KVxuICBzeW5jQWxsKCk7XG4gIHJlbmRlcmVyLnJlbmRlcigpO1xuXG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHZvaWQgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbigoKSA9PiB7XG4gICAgICByZW5kZXJlci5yZW5kZXIoKTtcbiAgICB9KTtcbiAgfVxuXG4gIGNvbnN0IGxvb3AgPSAobm93TXM6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCAobm93TXMgLSBsYXN0RnJhbWVNcykgLyAxMDAwKSk7XG4gICAgbGFzdEZyYW1lTXMgPSBub3dNcztcbiAgICBpZiAoIXBhdXNlZCkge1xuICAgICAgcmVuZGVyZXIuc3RlcChkdCk7XG4gICAgfVxuICAgIHJlbmRlcmVyLnJlbmRlcigpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbiAgfTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xufVxuXG5pZiAoZG9jdW1lbnQucmVhZHlTdGF0ZSA9PT0gJ2xvYWRpbmcnKSB7XG4gIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCBib290c3RyYXApO1xufSBlbHNlIHtcbiAgYm9vdHN0cmFwKCk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFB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QUFBLE1BQ3pCLE9BQU8sT0FBTyxZQUFZO0FBQUEsTUFDMUIsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixtQkFBUyxLQUFLLEVBQUU7QUFBQSxRQUNsQjtBQUNBLGlCQUFTLE9BQU87QUFDaEIsZUFBTyxRQUFRLE9BQU8sWUFBWTtBQUFBLE1BQ3BDO0FBQUEsTUFDQSxRQUFRO0FBQ04saUJBQVM7QUFDVCxlQUFPLFVBQVUsSUFBSTtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsaUJBQVM7QUFDVCxlQUFPLFVBQVUsS0FBSztBQUN0QixzQkFBYyxZQUFZLElBQUk7QUFBQSxNQUNoQztBQUFBLE1BQ0EsYUFBYSxZQUFxQjtBQUNoQyxlQUFPLGFBQWEsVUFBVTtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxXQUFXLGFBQXFCO0FBQzlCLGVBQU8sV0FBVyxXQUFXO0FBQUEsTUFDL0I7QUFBQSxNQUNBLFdBQVc7QUFDVCxlQUFPLFNBQVM7QUFBQSxNQUNsQjtBQUFBLElBQ0Y7QUFDQSxXQUFPLE9BQU87QUFHZCxZQUFRO0FBQ1IsYUFBUyxPQUFPO0FBRWhCLFFBQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLFdBQUssU0FBUyxNQUFNLE1BQU0sS0FBSyxNQUFNO0FBQ25DLGlCQUFTLE9BQU87QUFBQSxNQUNsQixDQUFDO0FBQUEsSUFDSDtBQUVBLFVBQU0sT0FBTyxDQUFDLFVBQWtCO0FBQzlCLFlBQU0sS0FBSyxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksSUFBSSxRQUFRLGVBQWUsR0FBSSxDQUFDO0FBQ2xFLG9CQUFjO0FBQ2QsVUFBSSxDQUFDLFFBQVE7QUFDWCxpQkFBUyxLQUFLLEVBQUU7QUFBQSxNQUNsQjtBQUNBLGVBQVMsT0FBTztBQUNoQiw0QkFBc0IsSUFBSTtBQUFBLElBQzVCO0FBQ0EsMEJBQXNCLElBQUk7QUFBQSxFQUM1QjtBQUVBLE1BQUksU0FBUyxlQUFlLFdBQVc7QUFDckMsYUFBUyxpQkFBaUIsb0JBQW9CLFNBQVM7QUFBQSxFQUN6RCxPQUFPO0FBQ0wsY0FBVTtBQUFBLEVBQ1o7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJFdmVudEVtaXR0ZXIiLCAidG9waWMiXQp9Cg==
