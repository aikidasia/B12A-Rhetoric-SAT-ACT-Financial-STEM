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

  // ../tmp/pf-build-phaser-shim-yE5Vzz/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-yE5Vzz/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/SoundManager.ts
  var SoundManager = class {
    audio;
    loaded = false;
    startedBgm = false;
    silencedUntil = 0;
    tickAccumulator = 0;
    tickIntervalSec = 1;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "nested_archive_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/archive_ambient.mp3",
        pen: "assets/audio/sfx_pen_scratch.wav",
        peel: "assets/audio/sfx_paper_peel.wav",
        place: "assets/audio/sfx_paper_place.wav",
        bleed: "assets/audio/sfx_ink_bleed.wav",
        drawer: "assets/audio/sfx_drawer_open.wav",
        click: "assets/audio/sfx_click.wav",
        tick: "assets/audio/sfx_clock_tick.wav"
      });
    }
    unlockAndStart() {
      this.audio.unlock();
      if (!this.startedBgm) {
        this.startedBgm = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 700 });
      }
    }
    /** Step called from game loop to drive the gentle synchronized clock tick (which halts during dead silence). */
    update(dtSec, isPlaying) {
      if (!isPlaying || !this.startedBgm || this.audio.isMuted()) return;
      const now = performance.now();
      if (now < this.silencedUntil) {
        this.tickAccumulator = 0;
        return;
      }
      this.tickAccumulator += dtSec;
      if (this.tickAccumulator >= this.tickIntervalSec) {
        this.tickAccumulator -= this.tickIntervalSec;
        this.audio.playSfx("tick", { volume: 0.22, rate: 0.98, jitter: 0.03, minGapMs: 500 });
      }
    }
    /**
     * Dramatic sudden dead silence when a major contradiction is exposed:
     * Halts the ambient room tone & ticking clock immediately, lets the crimson ink bleed SFX ring out,
     * then restores the ambient loop after durationMs.
     */
    triggerDeadSilence(durationMs = 3400) {
      this.audio.unlock();
      const now = performance.now();
      this.silencedUntil = now + durationMs;
      this.tickAccumulator = 0;
      this.audio.stopBgm(60);
      this.audio.playSfx("bleed", { volume: 0.88, minGapMs: 100 });
      window.setTimeout(() => {
        if (performance.now() >= this.silencedUntil - 50 && this.startedBgm) {
          this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 1200 });
        }
      }, durationMs);
    }
    playPen() {
      this.audio.unlock();
      this.audio.playSfx("pen", { volume: 0.65, jitter: 0.08 });
    }
    playPeel() {
      this.audio.unlock();
      this.audio.playSfx("peel", { volume: 0.78, jitter: 0.06 });
    }
    playPlace() {
      this.audio.unlock();
      this.audio.playSfx("place", { volume: 0.72, jitter: 0.06 });
    }
    playDrawerOpen() {
      this.audio.unlock();
      this.audio.playSfx("drawer", { volume: 0.82, minGapMs: 200 });
    }
    playClick() {
      this.audio.unlock();
      this.audio.playSfx("click", { volume: 0.52, jitter: 0.05 });
    }
    toggleMute() {
      this.audio.unlock();
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/game/ArchiveScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/archiveData.ts
  var ARCHIVE_DRAWERS = [
    {
      index: 0,
      roman: "I",
      name: "Drawer I: Official Dossier",
      subtitle: "Outer Frames & Premature Dispatches",
      calendarDates: ["Oct 14", "Oct 16", "Oct 18", "Oct 20"],
      stacks: [
        {
          id: "stack-a",
          code: "FILE A-01",
          drawerIndex: 0,
          gridCol: 0,
          gridRow: 0,
          docs: [
            {
              id: "doc-a-outer",
              stackId: "stack-a",
              drawerIndex: 0,
              layer: "outer",
              layerLabel: "Outer Frame \xB7 Editor\u2019s Preface",
              title: "Archivist\u2019s Preface (1946)",
              narrator: "V. Mercer, Senior Archivist",
              dateLabel: "Oct 20 (Bound 1946)",
              calendarDate: "Oct 20",
              reliability: "thirdhand",
              excerptHtml: "\u201CAs compiled from official sector records, <mark>Lantern Bridge collapsed on Oct 16</mark> during an accidental munitions fire. All couriers were lost before dawn.\u201D",
              framingNote: "Thirdhand editorial framing written three years later\u2014peel the translucent sleeve to examine the primary wartime dispatch inside.",
              spriteKey: "sleeve_outer"
            },
            {
              id: "doc-a-mid",
              stackId: "stack-a",
              drawerIndex: 0,
              layer: "middle",
              layerLabel: "Middle Frame \xB7 Press Cable",
              title: "Correspondent\u2019s Cable",
              narrator: "H. Vance, Field Correspondent",
              dateLabel: "Oct 14, 1943",
              calendarDate: "Oct 14",
              reliability: "secondhand",
              excerptHtml: "\u201CSector 4 Wire, <mark>Oct 14</mark>: Heavy smoke over the river. Locals swear <mark>Lantern Bridge collapsed last night</mark>, cutting the north road completely.\u201D",
              framingNote: "Secondhand rumor filed on Oct 14. Pin it to Oct 14 on the Timeline to test it against firsthand accounts.",
              spriteKey: "sleeve_middle"
            }
          ]
        },
        {
          id: "stack-b",
          code: "FILE B-01",
          drawerIndex: 0,
          gridCol: 1,
          gridRow: 0,
          docs: [
            {
              id: "doc-b-outer",
              stackId: "stack-b",
              drawerIndex: 0,
              layer: "outer",
              layerLabel: "Outer Frame \xB7 Ledger Copy",
              title: "Quartermaster\u2019s Summary",
              narrator: "Lt. Bramwell (Transcript)",
              dateLabel: "Oct 16, 1943",
              calendarDate: "Oct 16",
              reliability: "secondhand",
              excerptHtml: "\u201CBridge sentry ledger closed at 02:00 on <mark>Oct 16</mark>. No couriers crossed after midnight; visibility zero.\u201D",
              framingNote: "A formal bureaucratic transcript\u2014peel the sleeve to check what is tucked behind the ledger.",
              spriteKey: "sleeve_outer"
            },
            {
              id: "doc-b-inner",
              stackId: "stack-b",
              drawerIndex: 0,
              layer: "inner",
              layerLabel: "Inner Tale \xB7 Eyewitness Diary",
              title: "Clara Bell\u2019s Pocket Diary",
              narrator: "Clara Bell, Courier #4",
              dateLabel: "Oct 16, 1943",
              calendarDate: "Oct 16",
              reliability: "firsthand",
              excerptHtml: "\u201C<mark>Oct 16, 06:00</mark>: Crossed <mark>Lantern Bridge completely intact</mark> in thick river fog. The stone arches were cold and untouched\u2014whoever wired the press lied.\u201D",
              framingNote: "Firsthand eyewitness diary! Pin to Oct 16 on the Timeline alongside Vance\u2019s Oct 14 cable to expose the temporal clash.",
              spriteKey: "sleeve_inner"
            }
          ]
        },
        {
          id: "stack-c",
          code: "FILE C-01",
          drawerIndex: 0,
          gridCol: 2,
          gridRow: 0,
          docs: [
            {
              id: "doc-c-outer",
              stackId: "stack-c",
              drawerIndex: 0,
              layer: "outer",
              layerLabel: "Outer Frame \xB7 Oral Interview",
              title: "Widow\u2019s Interview (1947)",
              narrator: "Recorded by V. Mercer",
              dateLabel: "Oct 20 (Recorded 1947)",
              calendarDate: "Oct 20",
              reliability: "thirdhand",
              excerptHtml: "\u201CMercer told me my brother Thomas never reached the north bank. His satchel was returned dry from the south depot.\u201D",
              framingNote: "Thirdhand testimony filtered through Mercer\u2019s interview notes. Peel back the sleeve to read Thomas\u2019s own letter.",
              spriteKey: "sleeve_outer"
            },
            {
              id: "doc-c-mid",
              stackId: "stack-c",
              drawerIndex: 0,
              layer: "middle",
              layerLabel: "Inner Tale \xB7 Wartime Letter",
              title: "Thomas Wren\u2019s Letter",
              narrator: "Thomas Wren, Courier #2",
              dateLabel: "Oct 18, 1943",
              calendarDate: "Oct 18",
              reliability: "firsthand",
              excerptHtml: "\u201C<mark>Oct 18, North Belltower</mark>: The bridge is finally gone, yet I am alive on the <mark>North Bank with my satchel and the brass cipher key</mark> safe inside.\u201D",
              framingNote: "Firsthand wartime letter dated Oct 18 from the North Bank. Pin to Oct 18 on the Timeline.",
              spriteKey: "sleeve_middle"
            }
          ]
        },
        {
          id: "stack-d",
          code: "FILE D-01",
          drawerIndex: 0,
          gridCol: 3,
          gridRow: 0,
          docs: [
            {
              id: "doc-d-outer",
              stackId: "stack-d",
              drawerIndex: 0,
              layer: "middle",
              layerLabel: "Middle Frame \xB7 Depot Receipt",
              title: "South Depot Seizure Slip",
              narrator: "Clerk O. Finch, South Depot",
              dateLabel: "Oct 18, 1943",
              calendarDate: "Oct 18",
              reliability: "secondhand",
              excerptHtml: "\u201C<mark>Oct 18, 09:00</mark>: Confiscated Thomas Wren\u2019s soaked satchel at the <mark>South Depot</mark>. Inspected lining\u2014<mark>no cipher key present</mark>.\u201D",
              framingNote: "An official seizure slip dated Oct 18 claiming the satchel was on the South Bank. Pin to Oct 18 to compare with Thomas\u2019s letter!",
              spriteKey: "sleeve_middle"
            }
          ]
        }
      ],
      contradictions: [
        {
          id: "c1-premature-report",
          drawerIndex: 0,
          title: "Premature Collapse Report",
          docIds: ["doc-a-mid", "doc-b-inner"],
          bleedDates: ["Oct 14", "Oct 16"],
          explanation: "Correspondent Vance\u2019s secondhand cable (Oct 14) claimed Lantern Bridge had already collapsed, yet Clara Bell\u2019s firsthand diary (Oct 16) proves she crossed the intact bridge two days later.",
          literaryConcept: "Temporal Gap & Secondhand Rumor vs. Firsthand Witness"
        },
        {
          id: "c2-impossible-satchel",
          drawerIndex: 0,
          title: "Impossible Satchel Location",
          docIds: ["doc-c-mid", "doc-d-outer"],
          bleedDates: ["Oct 18"],
          explanation: "On Oct 18, Thomas Wren wrote firsthand from the North Bank holding his satchel and cipher key\u2014directly contradicting the South Depot receipt claiming it was seized empty across the ruined river.",
          literaryConcept: "Conflicting Epistolary Perspectives"
        }
      ]
    },
    {
      index: 1,
      roman: "II",
      name: "Drawer II: Censored Mail",
      subtitle: "Redacted Alibis & Burned Pouches",
      calendarDates: ["Oct 15", "Oct 17", "Oct 19", "Oct 21"],
      stacks: [
        {
          id: "stack-e",
          code: "FILE E-02",
          drawerIndex: 1,
          gridCol: 0,
          gridRow: 0,
          docs: [
            {
              id: "doc-e-outer",
              stackId: "stack-e",
              drawerIndex: 1,
              layer: "outer",
              layerLabel: "Outer Frame \xB7 Censor Slip",
              title: "Postal Censor Cover",
              narrator: "Office of Postal Review",
              dateLabel: "Oct 19, 1943",
              calendarDate: "Oct 19",
              reliability: "thirdhand",
              excerptHtml: "\u201CRoutine hospital correspondence cleared on Oct 19 with minor weather redactions. Contains no tactical testimony.\u201D",
              framingNote: "Institutional outer frame minimizing what lies underneath. Peel the sleeve to read the doctor\u2019s letter.",
              spriteKey: "sleeve_outer"
            },
            {
              id: "doc-e-mid",
              stackId: "stack-e",
              drawerIndex: 1,
              layer: "middle",
              layerLabel: "Middle Frame \xB7 Hospital Letter",
              title: "Dr. Lindqvist\u2019s Note",
              narrator: "Dr. E. Lindqvist, Field Ward",
              dateLabel: "Oct 17, 1943",
              calendarDate: "Oct 17",
              reliability: "secondhand",
              excerptHtml: "\u201C<mark>Oct 17</mark>: Treated Courier Clara Bell for river hypothermia. She whispered that <mark>Lt. Bramwell wired the bridge charges</mark>.\u201D",
              framingNote: "Secondhand medical report corroborating an active sabotage on Oct 17.",
              spriteKey: "sleeve_middle"
            }
          ]
        },
        {
          id: "stack-f",
          code: "FILE F-02",
          drawerIndex: 1,
          gridCol: 1,
          gridRow: 0,
          docs: [
            {
              id: "doc-f-outer",
              stackId: "stack-f",
              drawerIndex: 1,
              layer: "outer",
              layerLabel: "Outer Frame \xB7 Command Inquiry",
              title: "Bramwell\u2019s Fever Alibi",
              narrator: "Maj. Sterling, Inquiry Board",
              dateLabel: "Oct 21, 1943",
              calendarDate: "Oct 21",
              reliability: "secondhand",
              excerptHtml: "\u201CInquiry Finding (<mark>Oct 21</mark>): <mark>Lt. Bramwell was confined to quarters with fever from Oct 15 to Oct 19</mark> and never set foot near Lantern Bridge.\u201D",
              framingNote: "Secondhand institutional alibi! Pin to Oct 21 AND peel the sleeve to inspect the sentry\u2019s torn logbook underneath.",
              spriteKey: "sleeve_outer"
            },
            {
              id: "doc-f-inner",
              stackId: "stack-f",
              drawerIndex: 1,
              layer: "inner",
              layerLabel: "Inner Tale \xB7 Torn Sentry Log",
              title: "Pvt. Solis\u2019s Watch Log",
              narrator: "Pvt. K. Solis, North Gate",
              dateLabel: "Oct 17, 1943",
              calendarDate: "Oct 17",
              reliability: "firsthand",
              excerptHtml: "\u201C<mark>Oct 17, 01:15</mark>: Admitted <mark>Lt. Bramwell onto Lantern Bridge</mark> carrying two brass detonator crates. Bridge exploded forty minutes later.\u201D",
              framingNote: "Firsthand eyewitness log! Pin to Oct 17 alongside the Oct 21 Command Inquiry to shatter Bramwell\u2019s alibi.",
              spriteKey: "sleeve_inner"
            }
          ]
        },
        {
          id: "stack-g",
          code: "FILE G-02",
          drawerIndex: 1,
          gridCol: 2,
          gridRow: 0,
          docs: [
            {
              id: "doc-g-outer",
              stackId: "stack-g",
              drawerIndex: 1,
              layer: "outer",
              layerLabel: "Outer Frame \xB7 Margin Note",
              title: "Archivist\u2019s Gap Note",
              narrator: "V. Mercer, Archivist",
              dateLabel: "Oct 15 (Margin Note)",
              calendarDate: "Oct 15",
              reliability: "thirdhand",
              excerptHtml: "\u201CReader\u2019s Note: The four-day silence in the correspondence merely reflects <mark>routine autumn rain delays</mark> on the postal train.\u201D",
              framingNote: "Mercer tries to explain away an epistolary gap as mere weather. Peel the sleeve to uncover the telegrapher\u2019s wire.",
              spriteKey: "sleeve_outer"
            },
            {
              id: "doc-g-mid",
              stackId: "stack-g",
              drawerIndex: 1,
              layer: "middle",
              layerLabel: "Middle Frame \xB7 Unsent Telegram",
              title: "Telegrapher Sato\u2019s Wire",
              narrator: "M. Sato, Rail Telegrapher",
              dateLabel: "Oct 19, 1943",
              calendarDate: "Oct 19",
              reliability: "firsthand",
              excerptHtml: "\u201C<mark>Oct 19, 04:00</mark>: Mail train arrived empty\u2014<mark>pouches were burned at the depot</mark> by an officer wearing a <mark>brass signet ring</mark>.\u201D",
              framingNote: "Firsthand witness to deliberate mail destruction on Oct 19. Pin to Oct 19 on the Timeline.",
              spriteKey: "sleeve_middle"
            }
          ]
        },
        {
          id: "stack-h",
          code: "FILE H-02",
          drawerIndex: 1,
          gridCol: 3,
          gridRow: 0,
          docs: [
            {
              id: "doc-h-inner",
              stackId: "stack-h",
              drawerIndex: 1,
              layer: "inner",
              layerLabel: "Inner Tale \xB7 Cipher Scrap",
              title: "Clara\u2019s Cipher Margin",
              narrator: "Clara Bell (Hidden Margin)",
              dateLabel: "Oct 21, 1943",
              calendarDate: "Oct 21",
              reliability: "firsthand",
              excerptHtml: "\u201C<mark>Oct 21</mark>: There was no rain delay\u2014<mark>Oct 19\u2019s burned pouch held Thomas\u2019s true map</mark>, and the archivist who bound this box wore that exact <mark>brass signet</mark>.\u201D",
              framingNote: "Firsthand cipher note linking the burned Oct 19 mail to the Outer Frame narrator! Pin to Oct 21 alongside Sato\u2019s Oct 19 wire.",
              spriteKey: "sleeve_inner"
            }
          ]
        }
      ],
      contradictions: [
        {
          id: "c3-alibi-collapse",
          drawerIndex: 1,
          title: "Bramwell\u2019s Alibi Shattered",
          docIds: ["doc-f-outer", "doc-f-inner"],
          bleedDates: ["Oct 17", "Oct 21"],
          explanation: "The Command Inquiry (Oct 21) shielded Lt. Bramwell with a secondhand fever alibi, but Pvt. Solis\u2019s firsthand sentry log (Oct 17) proves Bramwell carried detonator crates onto the bridge right before the blast.",
          literaryConcept: "Official Framing Shield vs. Firsthand Primary Record"
        },
        {
          id: "c4-burned-pouch",
          drawerIndex: 1,
          title: "Manufactured Epistolary Silence",
          docIds: ["doc-g-mid", "doc-h-inner"],
          bleedDates: ["Oct 19", "Oct 21"],
          explanation: "Archivist Mercer blamed the missing letters on autumn rain, yet Sato\u2019s wire (Oct 19) and Clara\u2019s cipher note (Oct 21) prove the mail pouch was deliberately burned by the man with the brass signet\u2014Mercer himself.",
          literaryConcept: "Epistolary Gaps as Deliberate Suppression"
        }
      ]
    },
    {
      index: 2,
      roman: "III",
      name: "Drawer III: Innermost Vault",
      subtitle: "Unmasking the Outer Frame Narrator",
      calendarDates: ["Oct 16", "Oct 18", "Oct 20", "Oct 22"],
      stacks: [
        {
          id: "stack-i",
          code: "FILE I-03",
          drawerIndex: 2,
          gridCol: 1,
          gridRow: 0,
          docs: [
            {
              id: "doc-i-outer",
              stackId: "stack-i",
              drawerIndex: 2,
              layer: "outer",
              layerLabel: "Outer Frame \xB7 Dedication",
              title: "Mercer\u2019s Impartial Oath",
              narrator: "V. Mercer, Senior Archivist",
              dateLabel: "Oct 18 (Bound 1946)",
              calendarDate: "Oct 18",
              reliability: "firsthand",
              excerptHtml: "\u201C<mark>As an impartial historian who first arrived in Sector 4 in 1945</mark>, I assemble these wartime fragments without personal stake or bias.\u201D",
              framingNote: "The outermost narrator claims complete detachment. Pin to Oct 18 AND peel the vellum sleeve to inspect the signed order beneath!",
              spriteKey: "sleeve_outer"
            },
            {
              id: "doc-i-inner",
              stackId: "stack-i",
              drawerIndex: 2,
              layer: "inner",
              layerLabel: "Inner Tale \xB7 Signed Order",
              title: "Demolition Requisition",
              narrator: "Signed: Capt. V. Mercer",
              dateLabel: "Oct 16, 1943",
              calendarDate: "Oct 16",
              reliability: "firsthand",
              excerptHtml: "\u201C<mark>Oct 16, 22:00</mark>: Transfer brass signet and bridge demolition schedule to Lt. Bramwell. Leave no courier alive on the span. \u2014 <mark>Capt. V. Mercer, Sector 4</mark>.\u201D",
              framingNote: "Damning firsthand signature! Pin to Oct 16 alongside Mercer\u2019s Impartial Oath (Oct 18) to unmask the frame narrator.",
              spriteKey: "sleeve_inner"
            }
          ]
        },
        {
          id: "stack-j",
          code: "FILE J-03",
          drawerIndex: 2,
          gridCol: 2,
          gridRow: 0,
          docs: [
            {
              id: "doc-j-outer",
              stackId: "stack-j",
              drawerIndex: 2,
              layer: "outer",
              layerLabel: "Outer Frame \xB7 Tribunal Verdict",
              title: "Sealed Tribunal Closure",
              narrator: "Sector 4 Tribunal Clerk",
              dateLabel: "Oct 22, 1943",
              calendarDate: "Oct 22",
              reliability: "thirdhand",
              excerptHtml: "\u201C<mark>Oct 22 Verdict</mark>: Case closed. Couriers Clara Bell and Thomas Wren perished in enemy sabotage; vault sealed in perpetuity.\u201D",
              framingNote: "The final institutional cover-up. Pin to Oct 22 AND peel the sleeve to read the innermost hidden confession.",
              spriteKey: "sleeve_outer"
            },
            {
              id: "doc-j-inner",
              stackId: "stack-j",
              drawerIndex: 2,
              layer: "inner",
              layerLabel: "Innermost Tale \xB7 Joint Confession",
              title: "The Mill Cellar Testament",
              narrator: "Clara Bell & Thomas Wren",
              dateLabel: "Oct 20, 1943",
              calendarDate: "Oct 20",
              reliability: "firsthand",
              excerptHtml: "\u201C<mark>Oct 20, Mill Cellar</mark>: <mark>Both couriers survived.</mark> Mercer blew Lantern Bridge to erase his stolen gold shipment\u2014and built this nested archive to bury us.\u201D",
              framingNote: "The innermost truth! Pin to Oct 20 alongside the Oct 22 Tribunal Closure to shatter the entire nested archive.",
              spriteKey: "sleeve_inner"
            }
          ]
        }
      ],
      contradictions: [
        {
          id: "c5-unreliable-archivist",
          drawerIndex: 2,
          title: "The Unreliable Frame Narrator",
          docIds: ["doc-i-outer", "doc-i-inner"],
          bleedDates: ["Oct 16", "Oct 18"],
          explanation: "V. Mercer framed the entire archive as an impartial historian arriving in 1945, yet his own signed Oct 16 requisition proves he was Capt. V. Mercer in Sector 4 ordering the bridge\u2019s demolition.",
          literaryConcept: "Unreliable Outer Frame Narrator"
        },
        {
          id: "c6-innermost-truth",
          drawerIndex: 2,
          title: "The Buried Innermost Tale",
          docIds: ["doc-j-outer", "doc-j-inner"],
          bleedDates: ["Oct 20", "Oct 22"],
          explanation: "The Oct 22 Tribunal sealed the vault declaring both couriers dead, while their Oct 20 joint testament proves they survived\u2014exposing how nested framing layers can weaponize history.",
          literaryConcept: "Frame Narrative Inversion & Recovered Voice"
        }
      ]
    }
  ];
  var ALL_DOCS_MAP = {};
  for (const drawer of ARCHIVE_DRAWERS) {
    for (const stack of drawer.stacks) {
      for (const doc of stack.docs) {
        ALL_DOCS_MAP[doc.id] = doc;
      }
    }
  }
  var TOTAL_CONTRADICTIONS = ARCHIVE_DRAWERS.reduce(
    (sum, d) => sum + d.contradictions.length,
    0
  );

  // src/game/ArchiveScene.ts
  var ArchiveScene = class extends import_phaser.default.Scene {
    soundMgr;
    callbacks;
    bgImage;
    boardContainer;
    gridGraphics;
    bleedGraphics;
    dustParticles = [];
    tiles = /* @__PURE__ */ new Map();
    currentDrawerIndex = 0;
    peeledLevels = {};
    conflictedDocIds = /* @__PURE__ */ new Set();
    selectedStackId = null;
    timelineOpen = false;
    isPlaying = false;
    // Grid layout metrics recomputed on resize
    gridCols = 4;
    gridRows = 2;
    cellW = 160;
    cellH = 148;
    gridOriginX = 0;
    gridOriginY = 0;
    boardCenterX = 640;
    boardCenterY = 360;
    elapsedSec = 0;
    resizeHandler;
    constructor() {
      super({ key: "ArchiveScene" });
    }
    configure(soundMgr, callbacks) {
      this.soundMgr = soundMgr;
      this.callbacks = callbacks;
    }
    preload() {
      this.load.image("archival_desk", "assets/backgrounds/archival_desk.png");
      this.load.image("sleeve_outer", "assets/sprites/sleeve_outer.png");
      this.load.image("sleeve_middle", "assets/sprites/sleeve_middle.png");
      this.load.image("sleeve_inner", "assets/sprites/sleeve_inner.png");
      this.load.image("wax_seal_crimson", "assets/sprites/wax_seal_crimson.png");
    }
    create() {
      this.tiles.clear();
      this.dustParticles = [];
      this.elapsedSec = 0;
      this.bgImage = this.add.image(0, 0, "archival_desk").setOrigin(0.5, 0.5).setDepth(0);
      this.boardContainer = this.add.container(0, 0).setDepth(5);
      this.gridGraphics = this.add.graphics();
      this.bleedGraphics = this.add.graphics();
      this.boardContainer.add([this.gridGraphics, this.bleedGraphics]);
      for (let i = 0; i < 18; i++) {
        const dot = this.add.circle(
          import_phaser.default.Math.Between(60, Math.max(200, this.scale.width - 60)),
          import_phaser.default.Math.Between(60, Math.max(200, this.scale.height - 60)),
          import_phaser.default.Math.FloatBetween(1.2, 2.6),
          16113588,
          0.22
        ).setDepth(25);
        this.dustParticles.push({
          dot,
          vx: import_phaser.default.Math.FloatBetween(-6, 6),
          vy: import_phaser.default.Math.FloatBetween(-5, -1.5),
          baseAlpha: import_phaser.default.Math.FloatBetween(0.12, 0.32),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.layoutBoard();
      this.loadDrawer(0, false);
      this.resizeHandler = () => {
        this.layoutBoard();
        this.repositionTiles();
        this.redrawBleedLinks();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.callbacks?.onSceneReady();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.stepSimulation(dt);
    }
    /** Deterministic simulation step usable by both update() and window.game.sim() */
    stepSimulation(dt) {
      this.elapsedSec += dt;
      this.soundMgr?.update(dt, this.isPlaying);
      const w = this.scale.width;
      const h = this.scale.height;
      for (const p of this.dustParticles) {
        p.dot.x += p.vx * dt;
        p.dot.y += p.vy * dt;
        p.dot.alpha = p.baseAlpha * (0.65 + 0.35 * Math.sin(this.elapsedSec * 1.4 + p.phase));
        if (p.dot.y < -10) p.dot.y = h + 10;
        if (p.dot.x < -10) p.dot.x = w + 10;
        if (p.dot.x > w + 10) p.dot.x = -10;
      }
    }
    setPlaying(playing) {
      this.isPlaying = playing;
    }
    setTimelineOpen(open) {
      this.timelineOpen = open;
      this.layoutBoard();
      this.repositionTiles(true);
      this.redrawBleedLinks();
    }
    setSelectedStack(stackId) {
      this.selectedStackId = stackId;
      for (const [id, tile] of this.tiles.entries()) {
        this.drawTileHighlight(tile, id === stackId);
      }
    }
    setStateFromController(peeledLevels, conflictedDocIds) {
      this.peeledLevels = { ...peeledLevels };
      this.conflictedDocIds = new Set(conflictedDocIds);
      this.refreshAllTileVisuals();
      this.redrawBleedLinks();
    }
    loadDrawer(drawerIndex, animateSlide = true) {
      this.currentDrawerIndex = drawerIndex;
      const drawer = ARCHIVE_DRAWERS[drawerIndex];
      if (!drawer) return;
      for (const tile of this.tiles.values()) {
        tile.container.destroy(true);
      }
      this.tiles.clear();
      this.bleedGraphics.clear();
      for (const stack of drawer.stacks) {
        const visual = this.createStackTile(stack);
        this.tiles.set(stack.id, visual);
        this.boardContainer.add(visual.container);
      }
      this.repositionTiles(false);
      this.refreshAllTileVisuals();
      this.redrawBleedLinks();
      if (animateSlide) {
        this.boardContainer.y = this.scale.height * 0.22;
        this.boardContainer.alpha = 0.25;
        this.tweens.add({
          targets: this.boardContainer,
          y: 0,
          alpha: 1,
          duration: 460,
          ease: "Cubic.easeOut"
        });
      }
    }
    /** Animates peeling the outer translucent sleeve off a stack on the archival desk */
    animatePeelStack(stackId, newLevel) {
      this.peeledLevels[stackId] = newLevel;
      const tile = this.tiles.get(stackId);
      if (!tile) return;
      const ghost = this.add.image(tile.container.x, tile.container.y, tile.mainSprite.texture.key).setScale(tile.mainSprite.scaleX, tile.mainSprite.scaleY).setAlpha(0.78).setDepth(20);
      this.boardContainer.add(ghost);
      this.tweens.add({
        targets: ghost,
        x: ghost.x + 85,
        y: ghost.y - 54,
        angle: 16,
        alpha: 0,
        scaleX: ghost.scaleX * 1.08,
        scaleY: ghost.scaleY * 0.92,
        duration: 420,
        ease: "Quad.easeOut",
        onComplete: () => ghost.destroy()
      });
      this.refreshTileVisual(tile);
      this.tweens.add({
        targets: tile.container,
        scaleX: { from: 0.92, to: 1 },
        scaleY: { from: 0.92, to: 1 },
        duration: 280,
        ease: "Back.easeOut"
      });
    }
    /** Dramatic crimson ink bleed + wax seal slam on the desk when a contradiction is exposed */
    triggerCrimsonBleed(docIds) {
      for (const docId of docIds) {
        this.conflictedDocIds.add(docId);
      }
      this.refreshAllTileVisuals();
      this.redrawBleedLinks();
      this.cameras.main.shake(260, 45e-4);
      const affectedStacks = /* @__PURE__ */ new Set();
      for (const id of docIds) {
        const doc = ALL_DOCS_MAP[id];
        if (doc) affectedStacks.add(doc.stackId);
      }
      for (const stackId of affectedStacks) {
        const tile = this.tiles.get(stackId);
        if (!tile) continue;
        tile.sealSprite.setVisible(true);
        tile.sealSprite.setScale(0.42);
        tile.sealSprite.setAlpha(0);
        this.tweens.add({
          targets: tile.sealSprite,
          scale: 0.22,
          alpha: 0.95,
          duration: 320,
          ease: "Back.easeOut"
        });
      }
    }
    getActiveStackPosition() {
      if (this.selectedStackId && this.tiles.has(this.selectedStackId)) {
        const t = this.tiles.get(this.selectedStackId);
        return { x: Math.round(t.container.x), y: Math.round(t.container.y) };
      }
      return { x: Math.round(this.boardCenterX), y: Math.round(this.boardCenterY) };
    }
    layoutBoard() {
      const w = this.scale.width;
      const h = this.scale.height;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      const topSafe = Math.max(66, h * 0.11);
      const bottomSafe = this.timelineOpen ? Math.min(238, h * 0.42) : Math.max(26, h * 0.06);
      const availH = Math.max(170, h - topSafe - bottomSafe);
      const availW = Math.min(w * 0.84, 980);
      this.cellW = Math.min(210, Math.max(122, availW / this.gridCols));
      this.cellH = Math.min(186, Math.max(106, availH / this.gridRows));
      const totalGridW = this.cellW * this.gridCols;
      const totalGridH = this.cellH * this.gridRows;
      this.boardCenterX = w / 2;
      this.boardCenterY = topSafe + availH / 2;
      this.gridOriginX = this.boardCenterX - totalGridW / 2;
      this.gridOriginY = this.boardCenterY - totalGridH / 2;
      this.drawArchivalGrid(totalGridW, totalGridH);
    }
    drawArchivalGrid(totalW, totalH) {
      const g = this.gridGraphics;
      g.clear();
      const pad = 10;
      g.fillStyle(1446412, 0.24);
      g.fillRoundedRect(
        this.gridOriginX - pad,
        this.gridOriginY - pad,
        totalW + pad * 2,
        totalH + pad * 2,
        8
      );
      g.lineStyle(1.5, 12884551, 0.35);
      g.strokeRoundedRect(
        this.gridOriginX - pad,
        this.gridOriginY - pad,
        totalW + pad * 2,
        totalH + pad * 2,
        8
      );
      const slotPad = 7;
      for (let r = 0; r < this.gridRows; r++) {
        for (let c = 0; c < this.gridCols; c++) {
          const sx = this.gridOriginX + c * this.cellW + slotPad;
          const sy = this.gridOriginY + r * this.cellH + slotPad;
          const sw = this.cellW - slotPad * 2;
          const sh = this.cellH - slotPad * 2;
          g.lineStyle(1, 13939306, 0.22);
          g.strokeRoundedRect(sx, sy, sw, sh, 5);
          const tick = 8;
          g.lineStyle(1.5, 12884551, 0.45);
          g.beginPath();
          g.moveTo(sx, sy + tick);
          g.lineTo(sx, sy);
          g.lineTo(sx + tick, sy);
          g.moveTo(sx + sw - tick, sy);
          g.lineTo(sx + sw, sy);
          g.lineTo(sx + sw, sy + tick);
          g.moveTo(sx, sy + sh - tick);
          g.lineTo(sx, sy + sh);
          g.lineTo(sx + tick, sy + sh);
          g.moveTo(sx + sw - tick, sy + sh);
          g.lineTo(sx + sw, sy + sh);
          g.lineTo(sx + sw, sy + sh - tick);
          g.strokePath();
        }
      }
    }
    getSlotCenter(col, row) {
      return {
        x: this.gridOriginX + (col + 0.5) * this.cellW,
        y: this.gridOriginY + (row + 0.5) * this.cellH
      };
    }
    createStackTile(stack) {
      const pos = this.getSlotCenter(stack.gridCol, stack.gridRow);
      const container = this.add.container(pos.x, pos.y).setDepth(10);
      const outerFrameHalo = this.add.graphics();
      const shadowSprite = this.add.image(7, 6, "sleeve_inner").setTint(3022354).setAlpha(0.55);
      const mainSprite = this.add.image(0, -6, stack.docs[0].spriteKey);
      const labelBg = this.add.graphics();
      const codeText = this.add.text(0, 0, stack.code, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#f5e6c8",
        align: "center"
      }).setOrigin(0.5, 0.5);
      const dateText = this.add.text(0, 0, stack.docs[0].calendarDate, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        color: "#e5c375",
        align: "center"
      }).setOrigin(0.5, 0.5);
      const layerPips = this.add.graphics();
      const sealSprite = this.add.image(28, -26, "wax_seal_crimson").setScale(0.22).setVisible(false);
      container.add([
        outerFrameHalo,
        shadowSprite,
        mainSprite,
        labelBg,
        codeText,
        dateText,
        layerPips,
        sealSprite
      ]);
      const visual = {
        stackId: stack.id,
        container,
        shadowSprite,
        mainSprite,
        outerFrameHalo,
        labelBg,
        codeText,
        dateText,
        layerPips,
        sealSprite,
        gridCol: stack.gridCol,
        gridRow: stack.gridRow,
        dragStartX: pos.x,
        dragStartY: pos.y,
        wasDragged: false
      };
      const hitW = Math.max(96, this.cellW - 18);
      const hitH = Math.max(92, this.cellH - 16);
      container.setSize(hitW, hitH);
      container.setInteractive({ useHandCursor: true, draggable: true });
      this.input.setDraggable(container);
      container.on("pointerover", () => {
        if (!visual.wasDragged) {
          this.tweens.add({
            targets: container,
            scaleX: 1.04,
            scaleY: 1.04,
            duration: 120,
            ease: "Quad.easeOut"
          });
        }
      });
      container.on("pointerout", () => {
        this.tweens.add({
          targets: container,
          scaleX: 1,
          scaleY: 1,
          duration: 120,
          ease: "Quad.easeOut"
        });
      });
      container.on("dragstart", () => {
        visual.dragStartX = container.x;
        visual.dragStartY = container.y;
        visual.wasDragged = false;
        container.setDepth(30);
      });
      container.on("drag", (_pointer, dragX, dragY) => {
        const dist = import_phaser.default.Math.Distance.Between(visual.dragStartX, visual.dragStartY, dragX, dragY);
        if (dist > 10) {
          visual.wasDragged = true;
        }
        if (visual.wasDragged) {
          container.setPosition(dragX, dragY);
        }
      });
      container.on("dragend", (pointer) => {
        container.setDepth(10);
        if (!visual.wasDragged) {
          this.callbacks?.onSelectStack(stack.id);
          return;
        }
        const evt = pointer.event;
        let clientX = pointer.x;
        let clientY = pointer.y;
        if (evt) {
          if ("clientX" in evt) {
            clientX = evt.clientX;
            clientY = evt.clientY;
          } else if ("changedTouches" in evt && evt.changedTouches.length > 0) {
            clientX = evt.changedTouches[0].clientX;
            clientY = evt.changedTouches[0].clientY;
          }
        }
        const pinned = this.callbacks?.onDropStackOnTimeline(stack.id, clientX, clientY);
        if (pinned) {
          const home = this.getSlotCenter(visual.gridCol, visual.gridRow);
          this.tweens.add({
            targets: container,
            x: home.x,
            y: home.y,
            duration: 200,
            ease: "Cubic.easeOut"
          });
          return;
        }
        const targetCol = import_phaser.default.Math.Clamp(
          Math.floor((container.x - this.gridOriginX) / this.cellW),
          0,
          this.gridCols - 1
        );
        const targetRow = import_phaser.default.Math.Clamp(
          Math.floor((container.y - this.gridOriginY) / this.cellH),
          0,
          this.gridRows - 1
        );
        let occupied = false;
        for (const other of this.tiles.values()) {
          if (other.stackId !== visual.stackId && other.gridCol === targetCol && other.gridRow === targetRow) {
            occupied = true;
            break;
          }
        }
        if (!occupied) {
          visual.gridCol = targetCol;
          visual.gridRow = targetRow;
          this.soundMgr?.playPlace();
        }
        const snapPos = this.getSlotCenter(visual.gridCol, visual.gridRow);
        this.tweens.add({
          targets: container,
          x: snapPos.x,
          y: snapPos.y,
          duration: 180,
          ease: "Cubic.easeOut",
          onComplete: () => this.redrawBleedLinks()
        });
      });
      return visual;
    }
    repositionTiles(animate = false) {
      for (const tile of this.tiles.values()) {
        const pos = this.getSlotCenter(tile.gridCol, tile.gridRow);
        const spriteTargetH = Math.min(this.cellH * 0.68, 114);
        const scale = spriteTargetH / 512;
        tile.mainSprite.setScale(scale);
        tile.shadowSprite.setScale(scale * 0.96);
        const labelY = spriteTargetH * 0.52 + 8;
        tile.labelBg.clear();
        tile.labelBg.fillStyle(2167819, 0.9);
        tile.labelBg.fillRoundedRect(-69, labelY - 14, 138, 30, 4);
        tile.labelBg.lineStyle(1, 12884551, 0.68);
        tile.labelBg.strokeRoundedRect(-69, labelY - 14, 138, 30, 4);
        tile.codeText.setPosition(0, labelY - 5);
        tile.dateText.setPosition(0, labelY + 8);
        tile.sealSprite.setPosition(spriteTargetH * 0.28, -spriteTargetH * 0.26);
        const hitW = Math.max(96, this.cellW - 18);
        const hitH = Math.max(92, this.cellH - 16);
        tile.container.setSize(hitW, hitH);
        if (animate) {
          this.tweens.add({
            targets: tile.container,
            x: pos.x,
            y: pos.y,
            duration: 240,
            ease: "Cubic.easeOut"
          });
        } else {
          tile.container.setPosition(pos.x, pos.y);
        }
        this.drawTileHighlight(tile, tile.stackId === this.selectedStackId);
        this.refreshTileVisual(tile);
      }
    }
    refreshAllTileVisuals() {
      for (const tile of this.tiles.values()) {
        this.refreshTileVisual(tile);
      }
    }
    refreshTileVisual(tile) {
      const drawer = ARCHIVE_DRAWERS[this.currentDrawerIndex];
      const stack = drawer?.stacks.find((s) => s.id === tile.stackId);
      if (!stack) return;
      const level = Math.min(this.peeledLevels[stack.id] ?? 0, stack.docs.length - 1);
      const activeDoc = stack.docs[level];
      const hasInnerUnpeeled = level < stack.docs.length - 1;
      tile.mainSprite.setTexture(activeDoc.spriteKey);
      tile.shadowSprite.setVisible(hasInnerUnpeeled);
      tile.codeText.setText(stack.code + (hasInnerUnpeeled ? " \xB7 SEALED" : " \xB7 OPEN"));
      tile.dateText.setText(activeDoc.calendarDate.toUpperCase());
      const pips = tile.layerPips;
      pips.clear();
      const totalLayers = stack.docs.length;
      const pipStartX = -((totalLayers - 1) * 12) / 2;
      const pipY = -Math.min(this.cellH * 0.38, 62);
      for (let i = 0; i < totalLayers; i++) {
        const unlocked = i <= level;
        pips.fillStyle(unlocked ? 15057781 : 3811353, unlocked ? 0.95 : 0.7);
        pips.fillCircle(pipStartX + i * 12, pipY, 4);
        pips.lineStyle(1, 12884551, 0.9);
        pips.strokeCircle(pipStartX + i * 12, pipY, 4);
      }
      const isConflicted = stack.docs.some((d) => this.conflictedDocIds.has(d.id));
      tile.sealSprite.setVisible(isConflicted);
    }
    drawTileHighlight(tile, selected) {
      const g = tile.outerFrameHalo;
      g.clear();
      if (!selected) return;
      const hw = Math.min(this.cellW * 0.44, 72);
      const hh = Math.min(this.cellH * 0.44, 72);
      g.lineStyle(2.5, 15912830, 0.95);
      g.strokeRoundedRect(-hw, -hh - 2, hw * 2, hh * 2 + 12, 8);
      g.fillStyle(15057781, 0.11);
      g.fillRoundedRect(-hw, -hh - 2, hw * 2, hh * 2 + 12, 8);
    }
    redrawBleedLinks() {
      const g = this.bleedGraphics;
      g.clear();
      const drawer = ARCHIVE_DRAWERS[this.currentDrawerIndex];
      if (!drawer) return;
      for (const c of drawer.contradictions) {
        const [idA, idB] = c.docIds;
        if (!this.conflictedDocIds.has(idA) || !this.conflictedDocIds.has(idB)) continue;
        const docA = ALL_DOCS_MAP[idA];
        const docB = ALL_DOCS_MAP[idB];
        if (!docA || !docB) continue;
        const tileA = this.tiles.get(docA.stackId);
        const tileB = this.tiles.get(docB.stackId);
        if (!tileA || !tileB) continue;
        const ax = tileA.container.x;
        const ay = tileA.container.y;
        const bx = tileB.container.x;
        const by = tileB.container.y;
        g.fillStyle(9835032, 0.28);
        g.fillCircle(ax, ay, 58);
        g.fillCircle(bx, by, 58);
        if (docA.stackId !== docB.stackId) {
          g.lineStyle(3.5, 12854058, 0.78);
          g.beginPath();
          g.moveTo(ax, ay);
          g.lineTo(bx, by);
          g.strokePath();
        }
      }
    }
  };

  // src/ui/ArchiveUI.ts
  var ArchiveUI = class {
    sound;
    scene;
    screen = "title";
    currentDrawer = 0;
    unlockedDrawers = 1;
    peeledLevels = {};
    pinnedDates = {};
    resolvedContradictions = /* @__PURE__ */ new Set();
    conflictedDocIds = /* @__PURE__ */ new Set();
    timelineOpen = false;
    inspectedStackId = null;
    inspectedLayerIndex = 0;
    selectedTrayDocId = null;
    pendingDrawerUnlock = null;
    nudgeTimer = null;
    // DOM refs
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-game");
    hudTop = document.getElementById("hud-top");
    drawerTabsEl = document.getElementById("drawer-tabs");
    hudContradictions = document.getElementById("hud-contradictions");
    hudObjective = document.getElementById("hud-objective-text");
    btnTimeline = document.getElementById("btn-timeline");
    btnMute = document.getElementById("btn-mute");
    inspectModal = document.getElementById("inspect-modal");
    inspectCode = document.getElementById("inspect-code");
    inspectTitle = document.getElementById("inspect-title");
    inspectLayers = document.getElementById("inspect-layers");
    inspectMeta = document.getElementById("inspect-meta");
    inspectNarrator = document.getElementById("inspect-narrator");
    inspectExcerpt = document.getElementById("inspect-excerpt");
    inspectBias = document.getElementById("inspect-bias");
    btnCloseInspect = document.getElementById("btn-close-inspect");
    btnPeelLayer = document.getElementById("btn-peel-layer");
    btnPinTimeline = document.getElementById("btn-pin-timeline");
    timelineDock = document.getElementById("timeline-dock");
    timelineDrawerLabel = document.getElementById("timeline-drawer-label");
    calendarGrid = document.getElementById("calendar-grid");
    timelineTray = document.getElementById("timeline-tray");
    crimsonVignette = document.getElementById("crimson-vignette");
    verdictToast = document.getElementById("verdict-toast");
    verdictTitle = document.getElementById("verdict-title");
    verdictBody = document.getElementById("verdict-body");
    verdictSilence = document.getElementById("verdict-silence");
    btnVerdictContinue = document.getElementById("btn-verdict-continue");
    nudgeToast = document.getElementById("nudge-toast");
    victoryOverlay = document.getElementById("victory-overlay");
    victoryList = document.getElementById("victory-contradictions");
    btnReplay = document.getElementById("btn-replay");
    constructor(sound, scene) {
      this.sound = sound;
      this.scene = scene;
      this.bindEvents();
      this.renderHud();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.startGame());
      this.btnReplay.addEventListener("click", () => this.resetAndStart());
      this.btnTimeline.addEventListener("click", () => {
        this.sound.playClick();
        this.setTimelineOpen(!this.timelineOpen);
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.btnMute.textContent = muted ? "Muted" : "Sound On";
      });
      this.btnCloseInspect.addEventListener("click", () => {
        this.sound.playClick();
        this.closeInspection();
      });
      this.btnPeelLayer.addEventListener("click", () => {
        if (this.inspectedStackId) {
          this.peelStack(this.inspectedStackId);
        }
      });
      this.btnPinTimeline.addEventListener("click", () => {
        const doc = this.getCurrentlyInspectedDoc();
        if (!doc) return;
        this.setTimelineOpen(true);
        this.pinDocToDate(doc.id, doc.calendarDate);
      });
      this.btnVerdictContinue.addEventListener("click", () => {
        this.sound.playClick();
        this.verdictToast.classList.remove("visible");
        this.verdictToast.classList.add("hidden");
        this.crimsonVignette.classList.remove("active");
        if (this.resolvedContradictions.size >= TOTAL_CONTRADICTIONS) {
          this.showVictory();
          return;
        }
        if (this.pendingDrawerUnlock !== null) {
          const nextDrawer = this.pendingDrawerUnlock;
          this.pendingDrawerUnlock = null;
          this.openDrawer(nextDrawer);
          this.showNudge(`Drawer ${ARCHIVE_DRAWERS[nextDrawer].roman} unlocked \u2014 deeper archival layers revealed!`);
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "Escape") {
          this.closeInspection();
        } else if (e.key.toLowerCase() === "t") {
          this.setTimelineOpen(!this.timelineOpen);
        }
      });
    }
    startGame() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.sound.unlockAndStart();
      this.sound.playDrawerOpen();
      this.titleOverlay.classList.add("hidden");
      this.hudTop.classList.add("visible");
      this.scene.setPlaying(true);
      this.btnMute.textContent = this.sound.isMuted() ? "Muted" : "Sound On";
      this.setTimelineOpen(true);
      this.renderHud();
      this.renderTimeline();
    }
    resetAndStart() {
      this.currentDrawer = 0;
      this.unlockedDrawers = 1;
      this.peeledLevels = {};
      this.pinnedDates = {};
      this.resolvedContradictions.clear();
      this.conflictedDocIds.clear();
      this.inspectedStackId = null;
      this.selectedTrayDocId = null;
      this.pendingDrawerUnlock = null;
      this.victoryOverlay.classList.add("hidden");
      this.verdictToast.classList.add("hidden");
      this.verdictToast.classList.remove("visible");
      this.crimsonVignette.classList.remove("active");
      this.closeInspection();
      this.screen = "playing";
      this.scene.setPlaying(true);
      this.scene.setStateFromController(this.peeledLevels, this.conflictedDocIds);
      this.scene.loadDrawer(0, true);
      this.sound.playDrawerOpen();
      this.setTimelineOpen(true);
      this.renderHud();
      this.renderTimeline();
    }
    openDrawer(drawerIndex) {
      if (drawerIndex < 0 || drawerIndex >= this.unlockedDrawers) return;
      if (this.currentDrawer !== drawerIndex) {
        this.currentDrawer = drawerIndex;
        this.selectedTrayDocId = null;
        this.closeInspection();
        this.sound.playDrawerOpen();
        this.scene.setStateFromController(this.peeledLevels, this.conflictedDocIds);
        this.scene.loadDrawer(drawerIndex, true);
      }
      this.renderHud();
      this.renderTimeline();
    }
    selectStack(stackId) {
      if (this.screen !== "playing") return;
      const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
      const stack = drawer?.stacks.find((s) => s.id === stackId);
      if (!stack) return;
      this.sound.playPen();
      this.inspectedStackId = stackId;
      this.inspectedLayerIndex = Math.min(this.peeledLevels[stackId] ?? 0, stack.docs.length - 1);
      this.scene.setSelectedStack(stackId);
      this.renderInspectModal();
      this.renderHud();
    }
    closeInspection() {
      this.inspectedStackId = null;
      this.inspectModal.classList.add("hidden");
      this.scene.setSelectedStack(null);
    }
    peelStack(stackId) {
      const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
      const stack = drawer?.stacks.find((s) => s.id === stackId);
      if (!stack) return false;
      const currentLevel = this.peeledLevels[stackId] ?? 0;
      if (currentLevel >= stack.docs.length - 1) return false;
      const nextLevel = currentLevel + 1;
      this.peeledLevels[stackId] = nextLevel;
      this.sound.playPeel();
      this.scene.animatePeelStack(stackId, nextLevel);
      if (this.inspectedStackId === stackId) {
        this.inspectedLayerIndex = nextLevel;
        this.renderInspectModal();
      }
      this.renderTimeline();
      this.renderHud();
      this.showNudge(`Peeled outer sleeve: revealed ${stack.docs[nextLevel].title}`);
      return true;
    }
    /** Called when player drags a 2D desk tile down onto the Timeline dock */
    handleCanvasDropOnTimeline(stackId, clientX, clientY) {
      if (!this.timelineOpen) return false;
      const dockRect = this.timelineDock.getBoundingClientRect();
      if (clientX < dockRect.left || clientX > dockRect.right || clientY < dockRect.top || clientY > dockRect.bottom) {
        return false;
      }
      const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
      const stack = drawer?.stacks.find((s) => s.id === stackId);
      if (!stack) return false;
      const level = Math.min(this.peeledLevels[stackId] ?? 0, stack.docs.length - 1);
      const activeDoc = stack.docs[level];
      const slotEls = this.calendarGrid.querySelectorAll(".date-slot");
      for (const el of slotEls) {
        const r = el.getBoundingClientRect();
        if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
          const dateKey = el.dataset.date;
          if (dateKey) {
            return this.pinDocToDate(activeDoc.id, dateKey);
          }
        }
      }
      return this.pinDocToDate(activeDoc.id, activeDoc.calendarDate);
    }
    pinDocToDate(docId, dateKey) {
      const doc = ALL_DOCS_MAP[docId];
      if (!doc || doc.drawerIndex !== this.currentDrawer) return false;
      if (doc.calendarDate !== dateKey) {
        this.sound.playClick();
        this.showNudge(`Check the date: "${doc.title}" is stamped ${doc.calendarDate}, not ${dateKey}.`);
        return false;
      }
      const slotKey = `${this.currentDrawer}:${dateKey}`;
      if (!this.pinnedDates[slotKey]) {
        this.pinnedDates[slotKey] = [];
      }
      if (this.pinnedDates[slotKey].includes(docId)) {
        this.showNudge(`"${doc.title}" is already pinned to ${dateKey}.`);
        return true;
      }
      this.pinnedDates[slotKey].push(docId);
      this.selectedTrayDocId = null;
      this.sound.playPlace();
      this.checkContradictions();
      this.renderTimeline();
      this.renderInspectModal();
      this.renderHud();
      return true;
    }
    checkContradictions() {
      const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
      if (!drawer) return;
      const allPinnedInDrawer = /* @__PURE__ */ new Set();
      for (const dateKey of drawer.calendarDates) {
        const arr = this.pinnedDates[`${this.currentDrawer}:${dateKey}`] ?? [];
        for (const id of arr) allPinnedInDrawer.add(id);
      }
      for (const c of drawer.contradictions) {
        if (this.resolvedContradictions.has(c.id)) continue;
        const [a, b] = c.docIds;
        if (allPinnedInDrawer.has(a) && allPinnedInDrawer.has(b)) {
          this.exposeContradiction(c);
          break;
        }
      }
    }
    exposeContradiction(c) {
      this.resolvedContradictions.add(c.id);
      this.conflictedDocIds.add(c.docIds[0]);
      this.conflictedDocIds.add(c.docIds[1]);
      this.sound.triggerDeadSilence(3400);
      this.scene.triggerCrimsonBleed(c.docIds);
      this.crimsonVignette.classList.add("active");
      const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
      const drawerSolved = drawer.contradictions.every(
        (item) => this.resolvedContradictions.has(item.id)
      );
      if (drawerSolved && this.unlockedDrawers < ARCHIVE_DRAWERS.length) {
        this.unlockedDrawers = Math.max(this.unlockedDrawers, this.currentDrawer + 2);
        this.pendingDrawerUnlock = this.currentDrawer + 1;
      }
      this.verdictTitle.textContent = c.title;
      this.verdictBody.textContent = c.explanation;
      this.verdictSilence.textContent = `FRAME ANALYSIS: ${c.literaryConcept.toUpperCase()} \xB7 CLOCK HALTED`;
      this.btnVerdictContinue.textContent = this.resolvedContradictions.size >= TOTAL_CONTRADICTIONS ? "Unseal Final Truth" : this.pendingDrawerUnlock !== null ? `Unlock Drawer ${ARCHIVE_DRAWERS[this.pendingDrawerUnlock].roman}` : "Acknowledge & Continue";
      this.verdictToast.classList.remove("hidden");
      requestAnimationFrame(() => this.verdictToast.classList.add("visible"));
    }
    showVictory() {
      this.screen = "gameover";
      this.scene.setPlaying(false);
      this.closeInspection();
      this.setTimelineOpen(false);
      this.sound.playDrawerOpen();
      this.victoryList.innerHTML = "";
      for (const drawer of ARCHIVE_DRAWERS) {
        for (const c of drawer.contradictions) {
          const li = document.createElement("li");
          li.innerHTML = `<strong>Drawer ${drawer.roman} \u2014 ${c.title}:</strong> ${c.literaryConcept}`;
          this.victoryList.appendChild(li);
        }
      }
      this.victoryOverlay.classList.remove("hidden");
    }
    setTimelineOpen(open) {
      this.timelineOpen = open;
      this.timelineDock.classList.toggle("collapsed", !open);
      this.btnTimeline.classList.toggle("active", open);
      this.btnTimeline.textContent = open ? "Hide Timeline" : "Timeline";
      this.scene.setTimelineOpen(open);
    }
    getCurrentlyInspectedDoc() {
      if (!this.inspectedStackId) return null;
      const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
      const stack = drawer?.stacks.find((s) => s.id === this.inspectedStackId);
      if (!stack) return null;
      return stack.docs[this.inspectedLayerIndex] ?? stack.docs[0];
    }
    renderInspectModal() {
      if (!this.inspectedStackId) {
        this.inspectModal.classList.add("hidden");
        return;
      }
      const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
      const stack = drawer?.stacks.find((s) => s.id === this.inspectedStackId);
      if (!stack) return;
      const maxUnlocked = this.peeledLevels[stack.id] ?? 0;
      const doc = stack.docs[this.inspectedLayerIndex] ?? stack.docs[0];
      const canPeel = maxUnlocked < stack.docs.length - 1;
      this.inspectModal.classList.remove("hidden");
      this.inspectCode.textContent = `${stack.code} \xB7 ${doc.layerLabel}`;
      this.inspectTitle.textContent = doc.title;
      this.inspectLayers.innerHTML = "";
      stack.docs.forEach((d, idx) => {
        const chip = document.createElement("button");
        chip.type = "button";
        const unlocked = idx <= maxUnlocked;
        chip.className = `layer-chip ${idx === this.inspectedLayerIndex ? "active" : ""} ${unlocked ? "" : "locked"}`;
        chip.textContent = unlocked ? `${idx + 1}. ${d.layer.toUpperCase()}` : `${idx + 1}. SEALED`;
        if (unlocked) {
          chip.addEventListener("click", () => {
            this.sound.playClick();
            this.inspectedLayerIndex = idx;
            this.renderInspectModal();
          });
        }
        this.inspectLayers.appendChild(chip);
      });
      const relLabel = doc.reliability === "firsthand" ? "Firsthand Witness" : doc.reliability === "secondhand" ? "Secondhand Report" : "Thirdhand Frame";
      this.inspectMeta.innerHTML = `
      <span class="badge date-badge">${doc.dateLabel}</span>
      <span class="badge ${doc.reliability}">${relLabel}</span>
    `;
      this.inspectNarrator.textContent = `Narrator: ${doc.narrator}`;
      this.inspectExcerpt.innerHTML = doc.excerptHtml;
      this.inspectExcerpt.classList.toggle("bleed", this.conflictedDocIds.has(doc.id));
      this.inspectBias.textContent = doc.framingNote;
      if (canPeel) {
        this.btnPeelLayer.style.display = "inline-flex";
        this.btnPeelLayer.textContent = "Peel Translucent Sleeve";
      } else {
        this.btnPeelLayer.style.display = "none";
      }
      const slotKey = `${this.currentDrawer}:${doc.calendarDate}`;
      const alreadyPinned = (this.pinnedDates[slotKey] ?? []).includes(doc.id);
      this.btnPinTimeline.textContent = alreadyPinned ? `Pinned to ${doc.calendarDate}` : `Pin to ${doc.calendarDate}`;
      this.btnPinTimeline.disabled = alreadyPinned;
    }
    renderTimeline() {
      const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
      if (!drawer) return;
      this.timelineDrawerLabel.textContent = `Timeline Overlay \u2014 ${drawer.name}`;
      const bleedingDates = /* @__PURE__ */ new Set();
      for (const c of drawer.contradictions) {
        if (this.resolvedContradictions.has(c.id)) {
          for (const d of c.bleedDates) bleedingDates.add(d);
        }
      }
      this.calendarGrid.innerHTML = "";
      for (const dateKey of drawer.calendarDates) {
        const slot = document.createElement("div");
        slot.className = `date-slot ${bleedingDates.has(dateKey) ? "crimson-bleed" : ""}`;
        slot.dataset.date = dateKey;
        const label = document.createElement("div");
        label.className = "date-slot-label";
        label.innerHTML = `<span>${dateKey}</span>${bleedingDates.has(dateKey) ? '<span style="color:#ff9094">\u25CF BLEED</span>' : ""}`;
        slot.appendChild(label);
        const itemsWrap = document.createElement("div");
        itemsWrap.className = "date-slot-items";
        const pinnedIds = this.pinnedDates[`${this.currentDrawer}:${dateKey}`] ?? [];
        for (const id of pinnedIds) {
          const doc = ALL_DOCS_MAP[id];
          if (!doc) continue;
          const chip = document.createElement("div");
          const conflicted = this.conflictedDocIds.has(id);
          chip.className = `pinned-chip ${doc.reliability} ${conflicted ? "conflicted" : ""}`;
          chip.innerHTML = `<span>${doc.title}</span><span style="font-family:SpaceMono,monospace;font-size:10px;opacity:.75">${doc.reliability.slice(0, 3).toUpperCase()}</span>`;
          chip.addEventListener("click", (e) => {
            e.stopPropagation();
            this.selectStack(doc.stackId);
          });
          itemsWrap.appendChild(chip);
        }
        slot.appendChild(itemsWrap);
        slot.addEventListener("dragover", (e) => {
          e.preventDefault();
          slot.classList.add("drop-hover");
        });
        slot.addEventListener("dragleave", () => {
          slot.classList.remove("drop-hover");
        });
        slot.addEventListener("drop", (e) => {
          e.preventDefault();
          slot.classList.remove("drop-hover");
          const droppedDocId = e.dataTransfer?.getData("text/plain");
          if (droppedDocId) {
            this.pinDocToDate(droppedDocId, dateKey);
          }
        });
        slot.addEventListener("click", () => {
          if (this.selectedTrayDocId) {
            this.pinDocToDate(this.selectedTrayDocId, dateKey);
          }
        });
        this.calendarGrid.appendChild(slot);
      }
      this.timelineTray.innerHTML = '<span class="tray-label">Unpinned Clues:</span>';
      const pinnedSet = /* @__PURE__ */ new Set();
      for (const dateKey of drawer.calendarDates) {
        for (const id of this.pinnedDates[`${this.currentDrawer}:${dateKey}`] ?? []) {
          pinnedSet.add(id);
        }
      }
      let unpinnedCount = 0;
      for (const stack of drawer.stacks) {
        const unlockedMax = this.peeledLevels[stack.id] ?? 0;
        for (let i = 0; i <= unlockedMax; i++) {
          const doc = stack.docs[i];
          if (pinnedSet.has(doc.id)) continue;
          unpinnedCount++;
          const pill = document.createElement("button");
          pill.type = "button";
          pill.draggable = true;
          pill.className = `doc-pill ${this.selectedTrayDocId === doc.id ? "selected" : ""}`;
          pill.innerHTML = `
          <span class="pill-dot ${doc.reliability}"></span>
          <span>${doc.title}</span>
          <span class="pill-date">${doc.calendarDate}</span>
        `;
          pill.addEventListener("dragstart", (e) => {
            e.dataTransfer?.setData("text/plain", doc.id);
            this.selectedTrayDocId = doc.id;
          });
          pill.addEventListener("click", () => {
            this.sound.playClick();
            this.selectedTrayDocId = this.selectedTrayDocId === doc.id ? null : doc.id;
            this.renderTimeline();
          });
          this.timelineTray.appendChild(pill);
        }
      }
      if (unpinnedCount === 0) {
        const doneMsg = document.createElement("span");
        doneMsg.className = "tray-label";
        doneMsg.style.color = "#e5c375";
        doneMsg.textContent = "Peel sealed sleeves on the desk to reveal more documents.";
        this.timelineTray.appendChild(doneMsg);
      }
    }
    renderHud() {
      this.drawerTabsEl.innerHTML = "";
      for (const drawer2 of ARCHIVE_DRAWERS) {
        const btn = document.createElement("button");
        btn.type = "button";
        const unlocked = drawer2.index < this.unlockedDrawers;
        const solved = drawer2.contradictions.every((c) => this.resolvedContradictions.has(c.id));
        btn.className = `drawer-tab ${drawer2.index === this.currentDrawer ? "active" : ""} ${solved ? "solved" : ""}`;
        btn.disabled = !unlocked;
        btn.textContent = unlocked ? `Drawer ${drawer2.roman}` : `Locked ${drawer2.roman}`;
        if (unlocked) {
          btn.addEventListener("click", () => this.openDrawer(drawer2.index));
        }
        this.drawerTabsEl.appendChild(btn);
      }
      this.hudContradictions.textContent = `${this.resolvedContradictions.size} / ${TOTAL_CONTRADICTIONS}`;
      const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
      const unpeeledInDrawer = drawer.stacks.some(
        (s) => (this.peeledLevels[s.id] ?? 0) < s.docs.length - 1
      );
      const drawerResolvedCount = drawer.contradictions.filter(
        (c) => this.resolvedContradictions.has(c.id)
      ).length;
      if (drawerResolvedCount >= drawer.contradictions.length) {
        this.hudObjective.textContent = this.currentDrawer < ARCHIVE_DRAWERS.length - 1 ? `Drawer ${drawer.roman} complete! Open Drawer ${ARCHIVE_DRAWERS[this.currentDrawer + 1].roman} above.` : "All contradictions exposed \u2014 the archive is unsealed.";
      } else if (unpeeledInDrawer) {
        this.hudObjective.textContent = "Click sealed document sleeves on the desk to peel outer frames, then drag clues onto the Timeline.";
      } else {
        this.hudObjective.textContent = "Drag revealed letters onto their stamped Timeline dates to expose conflicting accounts.";
      }
    }
    showNudge(msg) {
      this.nudgeToast.textContent = msg;
      this.nudgeToast.classList.add("visible");
      if (this.nudgeTimer !== null) window.clearTimeout(this.nudgeTimer);
      this.nudgeTimer = window.setTimeout(() => {
        this.nudgeToast.classList.remove("visible");
      }, 2800);
    }
    getStateSnapshot() {
      const doc = this.getCurrentlyInspectedDoc();
      return {
        screen: this.screen,
        score: this.resolvedContradictions.size * 100,
        lives: 3,
        currentDrawer: this.currentDrawer,
        unlockedDrawers: this.unlockedDrawers,
        resolvedContradictions: Array.from(this.resolvedContradictions),
        peeledStackIds: { ...this.peeledLevels },
        pinnedDates: { ...this.pinnedDates },
        timelineOpen: this.timelineOpen,
        inspectedDocId: doc ? doc.id : null,
        player: this.scene.getActiveStackPosition()
      };
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const soundMgr = new SoundManager();
    void soundMgr.preload();
    const archiveScene = new ArchiveScene();
    let ui;
    archiveScene.configure(soundMgr, {
      onSelectStack: (stackId) => {
        ui?.selectStack(stackId);
      },
      onDropStackOnTimeline: (stackId, clientX, clientY) => {
        return ui ? ui.handleCanvasDropOnTimeline(stackId, clientX, clientY) : false;
      },
      onSceneReady: () => {
        const startBtn = document.getElementById("btn-start-game");
        if (startBtn) startBtn.disabled = false;
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1b110a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [archiveScene]
    });
    ui = new ArchiveUI(soundMgr, archiveScene);
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const handle = {
      get state() {
        return ui.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          archiveScene.stepSimulation(dt);
        }
      },
      pause() {
        game.scene.pause("ArchiveScene");
      },
      resume() {
        game.scene.resume("ArchiveScene");
      },
      openDrawer(drawerIndex) {
        ui.openDrawer(drawerIndex);
      },
      peelStack(stackId) {
        return ui.peelStack(stackId);
      },
      pinDocToDate(docId, dateKey) {
        return ui.pinDocToDate(docId, dateKey);
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXlFNVZ6ei9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vU291bmRNYW5hZ2VyLnRzIiwgIi4uL3NyYy9nYW1lL0FyY2hpdmVTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9hcmNoaXZlRGF0YS50cyIsICIuLi9zcmMvdWkvQXJjaGl2ZVVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4vYXVkaW8vU291bmRNYW5hZ2VyJztcbmltcG9ydCB7IEFyY2hpdmVTY2VuZSB9IGZyb20gJy4vZ2FtZS9BcmNoaXZlU2NlbmUnO1xuaW1wb3J0IHsgQXJjaGl2ZVVJIH0gZnJvbSAnLi91aS9BcmNoaXZlVUknO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgYnVuZGxlZCBPRkwgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBjYW52YXMgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGdyYWNlZnVsbHkgaWYgZm9udCBBUEkgaXMgdW5hdmFpbGFibGVcbiAgICB9XG4gIH1cblxuICBjb25zdCBzb3VuZE1nciA9IG5ldyBTb3VuZE1hbmFnZXIoKTtcbiAgdm9pZCBzb3VuZE1nci5wcmVsb2FkKCk7XG5cbiAgY29uc3QgYXJjaGl2ZVNjZW5lID0gbmV3IEFyY2hpdmVTY2VuZSgpO1xuICBsZXQgdWkhOiBBcmNoaXZlVUk7XG5cbiAgYXJjaGl2ZVNjZW5lLmNvbmZpZ3VyZShzb3VuZE1nciwge1xuICAgIG9uU2VsZWN0U3RhY2s6IChzdGFja0lkOiBzdHJpbmcpID0+IHtcbiAgICAgIHVpPy5zZWxlY3RTdGFjayhzdGFja0lkKTtcbiAgICB9LFxuICAgIG9uRHJvcFN0YWNrT25UaW1lbGluZTogKHN0YWNrSWQ6IHN0cmluZywgY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpID0+IHtcbiAgICAgIHJldHVybiB1aSA/IHVpLmhhbmRsZUNhbnZhc0Ryb3BPblRpbWVsaW5lKHN0YWNrSWQsIGNsaWVudFgsIGNsaWVudFkpIDogZmFsc2U7XG4gICAgfSxcbiAgICBvblNjZW5lUmVhZHk6ICgpID0+IHtcbiAgICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKHN0YXJ0QnRuKSBzdGFydEJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIH0sXG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzFiMTEwYScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2FyY2hpdmVTY2VuZV0sXG4gIH0pO1xuXG4gIHVpID0gbmV3IEFyY2hpdmVVSShzb3VuZE1nciwgYXJjaGl2ZVNjZW5lKTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBhdXRvbWF0ZWQgcGxheXRlc3RpbmdcbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiB1aS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBhcmNoaXZlU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdBcmNoaXZlU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdBcmNoaXZlU2NlbmUnKTtcbiAgICB9LFxuICAgIG9wZW5EcmF3ZXIoZHJhd2VySW5kZXg6IG51bWJlcikge1xuICAgICAgdWkub3BlbkRyYXdlcihkcmF3ZXJJbmRleCk7XG4gICAgfSxcbiAgICBwZWVsU3RhY2soc3RhY2tJZDogc3RyaW5nKSB7XG4gICAgICByZXR1cm4gdWkucGVlbFN0YWNrKHN0YWNrSWQpO1xuICAgIH0sXG4gICAgcGluRG9jVG9EYXRlKGRvY0lkOiBzdHJpbmcsIGRhdGVLZXk6IHN0cmluZykge1xuICAgICAgcmV0dXJuIHVpLnBpbkRvY1RvRGF0ZShkb2NJZCwgZGF0ZUtleSk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhcnRlZEJnbSA9IGZhbHNlO1xuICBwcml2YXRlIHNpbGVuY2VkVW50aWwgPSAwO1xuICBwcml2YXRlIHRpY2tBY2N1bXVsYXRvciA9IDA7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGlja0ludGVydmFsU2VjID0gMS4wO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ25lc3RlZF9hcmNoaXZlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2FyY2hpdmVfYW1iaWVudC5tcDMnLFxuICAgICAgcGVuOiAnYXNzZXRzL2F1ZGlvL3NmeF9wZW5fc2NyYXRjaC53YXYnLFxuICAgICAgcGVlbDogJ2Fzc2V0cy9hdWRpby9zZnhfcGFwZXJfcGVlbC53YXYnLFxuICAgICAgcGxhY2U6ICdhc3NldHMvYXVkaW8vc2Z4X3BhcGVyX3BsYWNlLndhdicsXG4gICAgICBibGVlZDogJ2Fzc2V0cy9hdWRpby9zZnhfaW5rX2JsZWVkLndhdicsXG4gICAgICBkcmF3ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X2RyYXdlcl9vcGVuLndhdicsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIHRpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2Nsb2NrX3RpY2sud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLnN0YXJ0ZWRCZ20pIHtcbiAgICAgIHRoaXMuc3RhcnRlZEJnbSA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDcwMCB9KTtcbiAgICB9XG4gIH1cblxuICAvKiogU3RlcCBjYWxsZWQgZnJvbSBnYW1lIGxvb3AgdG8gZHJpdmUgdGhlIGdlbnRsZSBzeW5jaHJvbml6ZWQgY2xvY2sgdGljayAod2hpY2ggaGFsdHMgZHVyaW5nIGRlYWQgc2lsZW5jZSkuICovXG4gIHVwZGF0ZShkdFNlYzogbnVtYmVyLCBpc1BsYXlpbmc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIWlzUGxheWluZyB8fCAhdGhpcy5zdGFydGVkQmdtIHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vdyA8IHRoaXMuc2lsZW5jZWRVbnRpbCkge1xuICAgICAgdGhpcy50aWNrQWNjdW11bGF0b3IgPSAwO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnRpY2tBY2N1bXVsYXRvciArPSBkdFNlYztcbiAgICBpZiAodGhpcy50aWNrQWNjdW11bGF0b3IgPj0gdGhpcy50aWNrSW50ZXJ2YWxTZWMpIHtcbiAgICAgIHRoaXMudGlja0FjY3VtdWxhdG9yIC09IHRoaXMudGlja0ludGVydmFsU2VjO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0aWNrJywgeyB2b2x1bWU6IDAuMjIsIHJhdGU6IDAuOTgsIGppdHRlcjogMC4wMywgbWluR2FwTXM6IDUwMCB9KTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogRHJhbWF0aWMgc3VkZGVuIGRlYWQgc2lsZW5jZSB3aGVuIGEgbWFqb3IgY29udHJhZGljdGlvbiBpcyBleHBvc2VkOlxuICAgKiBIYWx0cyB0aGUgYW1iaWVudCByb29tIHRvbmUgJiB0aWNraW5nIGNsb2NrIGltbWVkaWF0ZWx5LCBsZXRzIHRoZSBjcmltc29uIGluayBibGVlZCBTRlggcmluZyBvdXQsXG4gICAqIHRoZW4gcmVzdG9yZXMgdGhlIGFtYmllbnQgbG9vcCBhZnRlciBkdXJhdGlvbk1zLlxuICAgKi9cbiAgdHJpZ2dlckRlYWRTaWxlbmNlKGR1cmF0aW9uTXMgPSAzNDAwKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnNpbGVuY2VkVW50aWwgPSBub3cgKyBkdXJhdGlvbk1zO1xuICAgIHRoaXMudGlja0FjY3VtdWxhdG9yID0gMDtcblxuICAgIC8vIEltbWVkaWF0ZWx5IGN1dCBhbWJpZW50IEJHTSB0byBkZWFkIHNpbGVuY2VcbiAgICB0aGlzLmF1ZGlvLnN0b3BCZ20oNjApO1xuICAgIC8vIFBsYXkgdGhlIGhlYXZ5IGluayBzdGFtcCArIHJlc29uYW50IGNyaW1zb24gYmxlZWQgc3dlbGxcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2JsZWVkJywgeyB2b2x1bWU6IDAuODgsIG1pbkdhcE1zOiAxMDAgfSk7XG5cbiAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAocGVyZm9ybWFuY2Uubm93KCkgPj0gdGhpcy5zaWxlbmNlZFVudGlsIC0gNTAgJiYgdGhpcy5zdGFydGVkQmdtKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogMTIwMCB9KTtcbiAgICAgIH1cbiAgICB9LCBkdXJhdGlvbk1zKTtcbiAgfVxuXG4gIHBsYXlQZW4oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BlbicsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDggfSk7XG4gIH1cblxuICBwbGF5UGVlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGVlbCcsIHsgdm9sdW1lOiAwLjc4LCBqaXR0ZXI6IDAuMDYgfSk7XG4gIH1cblxuICBwbGF5UGxhY2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BsYWNlJywgeyB2b2x1bWU6IDAuNzIsIGppdHRlcjogMC4wNiB9KTtcbiAgfVxuXG4gIHBsYXlEcmF3ZXJPcGVuKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdkcmF3ZXInLCB7IHZvbHVtZTogMC44MiwgbWluR2FwTXM6IDIwMCB9KTtcbiAgfVxuXG4gIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41Miwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQVJDSElWRV9EUkFXRVJTLCBBTExfRE9DU19NQVAgfSBmcm9tICcuLi9kYXRhL2FyY2hpdmVEYXRhJztcbmltcG9ydCB0eXBlIHsgRG9jU3RhY2sgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgdHlwZSB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL1NvdW5kTWFuYWdlcic7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQXJjaGl2ZVNjZW5lQ2FsbGJhY2tzIHtcbiAgb25TZWxlY3RTdGFjazogKHN0YWNrSWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25Ecm9wU3RhY2tPblRpbWVsaW5lOiAoc3RhY2tJZDogc3RyaW5nLCBjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcikgPT4gYm9vbGVhbjtcbiAgb25TY2VuZVJlYWR5OiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgVGlsZVZpc3VhbCB7XG4gIHN0YWNrSWQ6IHN0cmluZztcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzaGFkb3dTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbWFpblNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBvdXRlckZyYW1lSGFsbzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGNvZGVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgZGF0ZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBsYXllclBpcHM6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgc2VhbFNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBncmlkQ29sOiBudW1iZXI7XG4gIGdyaWRSb3c6IG51bWJlcjtcbiAgZHJhZ1N0YXJ0WDogbnVtYmVyO1xuICBkcmFnU3RhcnRZOiBudW1iZXI7XG4gIHdhc0RyYWdnZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBBcmNoaXZlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNvdW5kTWdyITogU291bmRNYW5hZ2VyO1xuICBwcml2YXRlIGNhbGxiYWNrcyE6IEFyY2hpdmVTY2VuZUNhbGxiYWNrcztcblxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYm9hcmRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGdyaWRHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBibGVlZEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGR1c3RQYXJ0aWNsZXM6IEFycmF5PHtcbiAgICBkb3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gICAgdng6IG51bWJlcjtcbiAgICB2eTogbnVtYmVyO1xuICAgIGJhc2VBbHBoYTogbnVtYmVyO1xuICAgIHBoYXNlOiBudW1iZXI7XG4gIH0+ID0gW107XG5cbiAgcHJpdmF0ZSB0aWxlcyA9IG5ldyBNYXA8c3RyaW5nLCBUaWxlVmlzdWFsPigpO1xuICBwcml2YXRlIGN1cnJlbnREcmF3ZXJJbmRleCA9IDA7XG4gIHByaXZhdGUgcGVlbGVkTGV2ZWxzOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gIHByaXZhdGUgY29uZmxpY3RlZERvY0lkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHNlbGVjdGVkU3RhY2tJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdGltZWxpbmVPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgaXNQbGF5aW5nID0gZmFsc2U7XG5cbiAgLy8gR3JpZCBsYXlvdXQgbWV0cmljcyByZWNvbXB1dGVkIG9uIHJlc2l6ZVxuICBwcml2YXRlIGdyaWRDb2xzID0gNDtcbiAgcHJpdmF0ZSBncmlkUm93cyA9IDI7XG4gIHByaXZhdGUgY2VsbFcgPSAxNjA7XG4gIHByaXZhdGUgY2VsbEggPSAxNDg7XG4gIHByaXZhdGUgZ3JpZE9yaWdpblggPSAwO1xuICBwcml2YXRlIGdyaWRPcmlnaW5ZID0gMDtcbiAgcHJpdmF0ZSBib2FyZENlbnRlclggPSA2NDA7XG4gIHByaXZhdGUgYm9hcmRDZW50ZXJZID0gMzYwO1xuICBwcml2YXRlIGVsYXBzZWRTZWMgPSAwO1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0FyY2hpdmVTY2VuZScgfSk7XG4gIH1cblxuICBjb25maWd1cmUoc291bmRNZ3I6IFNvdW5kTWFuYWdlciwgY2FsbGJhY2tzOiBBcmNoaXZlU2NlbmVDYWxsYmFja3MpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kTWdyID0gc291bmRNZ3I7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXJjaGl2YWxfZGVzaycsICdhc3NldHMvYmFja2dyb3VuZHMvYXJjaGl2YWxfZGVzay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NsZWV2ZV9vdXRlcicsICdhc3NldHMvc3ByaXRlcy9zbGVldmVfb3V0ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzbGVldmVfbWlkZGxlJywgJ2Fzc2V0cy9zcHJpdGVzL3NsZWV2ZV9taWRkbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzbGVldmVfaW5uZXInLCAnYXNzZXRzL3Nwcml0ZXMvc2xlZXZlX2lubmVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2F4X3NlYWxfY3JpbXNvbicsICdhc3NldHMvc3ByaXRlcy93YXhfc2VhbF9jcmltc29uLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMudGlsZXMuY2xlYXIoKTtcbiAgICB0aGlzLmR1c3RQYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmVsYXBzZWRTZWMgPSAwO1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBhcmNoaXZhbCBkZXNrXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2FyY2hpdmFsX2Rlc2snKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gQm9hcmQgY29udGFpbmVyIChzbGlkZXMgaG9yaXpvbnRhbGx5L3ZlcnRpY2FsbHkgbGlrZSBhbiBhcmNoaXZlIGRyYXdlcilcbiAgICB0aGlzLmJvYXJkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUpO1xuICAgIHRoaXMuZ3JpZEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJsZWVkR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYm9hcmRDb250YWluZXIuYWRkKFt0aGlzLmdyaWRHcmFwaGljcywgdGhpcy5ibGVlZEdyYXBoaWNzXSk7XG5cbiAgICAvLyAzLiBTdWJ0bGUgd2FybSBhcmNoaXZhbCBkdXN0IG1vdGVzIGZsb2F0aW5nIGluIGRlc2sgbGFtcGxpZ2h0XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oNjAsIE1hdGgubWF4KDIwMCwgdGhpcy5zY2FsZS53aWR0aCAtIDYwKSksXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2Vlbig2MCwgTWF0aC5tYXgoMjAwLCB0aGlzLnNjYWxlLmhlaWdodCAtIDYwKSksXG4gICAgICAgICAgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEuMiwgMi42KSxcbiAgICAgICAgICAweGY1ZGZiNCxcbiAgICAgICAgICAwLjIyXG4gICAgICAgIClcbiAgICAgICAgLnNldERlcHRoKDI1KTtcbiAgICAgIHRoaXMuZHVzdFBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgZG90LFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC02LCA2KSxcbiAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNSwgLTEuNSksXG4gICAgICAgIGJhc2VBbHBoYTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMTIsIDAuMzIpLFxuICAgICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDQuIExheW91dCBhbmQgcmVuZGVyIERyYXdlciBJXG4gICAgdGhpcy5sYXlvdXRCb2FyZCgpO1xuICAgIHRoaXMubG9hZERyYXdlcigwLCBmYWxzZSk7XG5cbiAgICAvLyA1LiBSZXNwb25zaXZlIHJlc2l6ZSBsaXN0ZW5lciAoY2xlYW5lZCB1cCBvbiBzaHV0ZG93bilcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB7XG4gICAgICB0aGlzLmxheW91dEJvYXJkKCk7XG4gICAgICB0aGlzLnJlcG9zaXRpb25UaWxlcygpO1xuICAgICAgdGhpcy5yZWRyYXdCbGVlZExpbmtzKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoUGhhc2VyLlNjZW5lcy5FdmVudHMuU0hVVERPV04sICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY2FsbGJhY2tzPy5vblNjZW5lUmVhZHkoKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICAvKiogRGV0ZXJtaW5pc3RpYyBzaW11bGF0aW9uIHN0ZXAgdXNhYmxlIGJ5IGJvdGggdXBkYXRlKCkgYW5kIHdpbmRvdy5nYW1lLnNpbSgpICovXG4gIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRTZWMgKz0gZHQ7XG4gICAgdGhpcy5zb3VuZE1ncj8udXBkYXRlKGR0LCB0aGlzLmlzUGxheWluZyk7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuZHVzdFBhcnRpY2xlcykge1xuICAgICAgcC5kb3QueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLmRvdC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAuZG90LmFscGhhID0gcC5iYXNlQWxwaGEgKiAoMC42NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAxLjQgKyBwLnBoYXNlKSk7XG4gICAgICBpZiAocC5kb3QueSA8IC0xMCkgcC5kb3QueSA9IGggKyAxMDtcbiAgICAgIGlmIChwLmRvdC54IDwgLTEwKSBwLmRvdC54ID0gdyArIDEwO1xuICAgICAgaWYgKHAuZG90LnggPiB3ICsgMTApIHAuZG90LnggPSAtMTA7XG4gICAgfVxuICB9XG5cbiAgc2V0UGxheWluZyhwbGF5aW5nOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1BsYXlpbmcgPSBwbGF5aW5nO1xuICB9XG5cbiAgc2V0VGltZWxpbmVPcGVuKG9wZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnRpbWVsaW5lT3BlbiA9IG9wZW47XG4gICAgdGhpcy5sYXlvdXRCb2FyZCgpO1xuICAgIHRoaXMucmVwb3NpdGlvblRpbGVzKHRydWUpO1xuICAgIHRoaXMucmVkcmF3QmxlZWRMaW5rcygpO1xuICB9XG5cbiAgc2V0U2VsZWN0ZWRTdGFjayhzdGFja0lkOiBzdHJpbmcgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFN0YWNrSWQgPSBzdGFja0lkO1xuICAgIGZvciAoY29uc3QgW2lkLCB0aWxlXSBvZiB0aGlzLnRpbGVzLmVudHJpZXMoKSkge1xuICAgICAgdGhpcy5kcmF3VGlsZUhpZ2hsaWdodCh0aWxlLCBpZCA9PT0gc3RhY2tJZCk7XG4gICAgfVxuICB9XG5cbiAgc2V0U3RhdGVGcm9tQ29udHJvbGxlcihcbiAgICBwZWVsZWRMZXZlbHM6IFJlY29yZDxzdHJpbmcsIG51bWJlcj4sXG4gICAgY29uZmxpY3RlZERvY0lkczogU2V0PHN0cmluZz5cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5wZWVsZWRMZXZlbHMgPSB7IC4uLnBlZWxlZExldmVscyB9O1xuICAgIHRoaXMuY29uZmxpY3RlZERvY0lkcyA9IG5ldyBTZXQoY29uZmxpY3RlZERvY0lkcyk7XG4gICAgdGhpcy5yZWZyZXNoQWxsVGlsZVZpc3VhbHMoKTtcbiAgICB0aGlzLnJlZHJhd0JsZWVkTGlua3MoKTtcbiAgfVxuXG4gIGxvYWREcmF3ZXIoZHJhd2VySW5kZXg6IG51bWJlciwgYW5pbWF0ZVNsaWRlID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudERyYXdlckluZGV4ID0gZHJhd2VySW5kZXg7XG4gICAgY29uc3QgZHJhd2VyID0gQVJDSElWRV9EUkFXRVJTW2RyYXdlckluZGV4XTtcbiAgICBpZiAoIWRyYXdlcikgcmV0dXJuO1xuXG4gICAgLy8gQ2xlYXIgb2xkIHRpbGVzXG4gICAgZm9yIChjb25zdCB0aWxlIG9mIHRoaXMudGlsZXMudmFsdWVzKCkpIHtcbiAgICAgIHRpbGUuY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSk7XG4gICAgfVxuICAgIHRoaXMudGlsZXMuY2xlYXIoKTtcbiAgICB0aGlzLmJsZWVkR3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIC8vIEJ1aWxkIHRpbGUgdmlzdWFscyBmb3IgZWFjaCBzdGFjayBpbiB0aGlzIGRyYXdlclxuICAgIGZvciAoY29uc3Qgc3RhY2sgb2YgZHJhd2VyLnN0YWNrcykge1xuICAgICAgY29uc3QgdmlzdWFsID0gdGhpcy5jcmVhdGVTdGFja1RpbGUoc3RhY2spO1xuICAgICAgdGhpcy50aWxlcy5zZXQoc3RhY2suaWQsIHZpc3VhbCk7XG4gICAgICB0aGlzLmJvYXJkQ29udGFpbmVyLmFkZCh2aXN1YWwuY29udGFpbmVyKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlcG9zaXRpb25UaWxlcyhmYWxzZSk7XG4gICAgdGhpcy5yZWZyZXNoQWxsVGlsZVZpc3VhbHMoKTtcbiAgICB0aGlzLnJlZHJhd0JsZWVkTGlua3MoKTtcblxuICAgIGlmIChhbmltYXRlU2xpZGUpIHtcbiAgICAgIHRoaXMuYm9hcmRDb250YWluZXIueSA9IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC4yMjtcbiAgICAgIHRoaXMuYm9hcmRDb250YWluZXIuYWxwaGEgPSAwLjI1O1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5ib2FyZENvbnRhaW5lcixcbiAgICAgICAgeTogMCxcbiAgICAgICAgYWxwaGE6IDEsXG4gICAgICAgIGR1cmF0aW9uOiA0NjAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8qKiBBbmltYXRlcyBwZWVsaW5nIHRoZSBvdXRlciB0cmFuc2x1Y2VudCBzbGVldmUgb2ZmIGEgc3RhY2sgb24gdGhlIGFyY2hpdmFsIGRlc2sgKi9cbiAgYW5pbWF0ZVBlZWxTdGFjayhzdGFja0lkOiBzdHJpbmcsIG5ld0xldmVsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnBlZWxlZExldmVsc1tzdGFja0lkXSA9IG5ld0xldmVsO1xuICAgIGNvbnN0IHRpbGUgPSB0aGlzLnRpbGVzLmdldChzdGFja0lkKTtcbiAgICBpZiAoIXRpbGUpIHJldHVybjtcblxuICAgIC8vIFNwYXduIGEgZ2hvc3QgdHJhbnNsdWNlbnQgc2xlZXZlIHRoYXQgcGVlbHMgYXdheSB0byB0aGUgdXBwZXItcmlnaHRcbiAgICBjb25zdCBnaG9zdCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UodGlsZS5jb250YWluZXIueCwgdGlsZS5jb250YWluZXIueSwgdGlsZS5tYWluU3ByaXRlLnRleHR1cmUua2V5KVxuICAgICAgLnNldFNjYWxlKHRpbGUubWFpblNwcml0ZS5zY2FsZVgsIHRpbGUubWFpblNwcml0ZS5zY2FsZVkpXG4gICAgICAuc2V0QWxwaGEoMC43OClcbiAgICAgIC5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5ib2FyZENvbnRhaW5lci5hZGQoZ2hvc3QpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGdob3N0LFxuICAgICAgeDogZ2hvc3QueCArIDg1LFxuICAgICAgeTogZ2hvc3QueSAtIDU0LFxuICAgICAgYW5nbGU6IDE2LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBzY2FsZVg6IGdob3N0LnNjYWxlWCAqIDEuMDgsXG4gICAgICBzY2FsZVk6IGdob3N0LnNjYWxlWSAqIDAuOTIsXG4gICAgICBkdXJhdGlvbjogNDIwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBnaG9zdC5kZXN0cm95KCksXG4gICAgfSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIHVuZGVybHlpbmcgdGlsZSBpbW1lZGlhdGVseSB3aXRoIGEgY3Jpc3AgcG9wXG4gICAgdGhpcy5yZWZyZXNoVGlsZVZpc3VhbCh0aWxlKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGlsZS5jb250YWluZXIsXG4gICAgICBzY2FsZVg6IHsgZnJvbTogMC45MiwgdG86IDEgfSxcbiAgICAgIHNjYWxlWTogeyBmcm9tOiAwLjkyLCB0bzogMSB9LFxuICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgLyoqIERyYW1hdGljIGNyaW1zb24gaW5rIGJsZWVkICsgd2F4IHNlYWwgc2xhbSBvbiB0aGUgZGVzayB3aGVuIGEgY29udHJhZGljdGlvbiBpcyBleHBvc2VkICovXG4gIHRyaWdnZXJDcmltc29uQmxlZWQoZG9jSWRzOiBbc3RyaW5nLCBzdHJpbmddKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBkb2NJZCBvZiBkb2NJZHMpIHtcbiAgICAgIHRoaXMuY29uZmxpY3RlZERvY0lkcy5hZGQoZG9jSWQpO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hBbGxUaWxlVmlzdWFscygpO1xuICAgIHRoaXMucmVkcmF3QmxlZWRMaW5rcygpO1xuXG4gICAgLy8gU3VidGxlIGNhbWVyYSBzaGFrZVxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDI2MCwgMC4wMDQ1KTtcblxuICAgIC8vIFNsYW0gd2F4IHNlYWxzIG9uIGFmZmVjdGVkIHN0YWNrc1xuICAgIGNvbnN0IGFmZmVjdGVkU3RhY2tzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgZm9yIChjb25zdCBpZCBvZiBkb2NJZHMpIHtcbiAgICAgIGNvbnN0IGRvYyA9IEFMTF9ET0NTX01BUFtpZF07XG4gICAgICBpZiAoZG9jKSBhZmZlY3RlZFN0YWNrcy5hZGQoZG9jLnN0YWNrSWQpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IHN0YWNrSWQgb2YgYWZmZWN0ZWRTdGFja3MpIHtcbiAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLnRpbGVzLmdldChzdGFja0lkKTtcbiAgICAgIGlmICghdGlsZSkgY29udGludWU7XG4gICAgICB0aWxlLnNlYWxTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRpbGUuc2VhbFNwcml0ZS5zZXRTY2FsZSgwLjQyKTtcbiAgICAgIHRpbGUuc2VhbFNwcml0ZS5zZXRBbHBoYSgwKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRpbGUuc2VhbFNwcml0ZSxcbiAgICAgICAgc2NhbGU6IDAuMjIsXG4gICAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgICBkdXJhdGlvbjogMzIwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIGdldEFjdGl2ZVN0YWNrUG9zaXRpb24oKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBpZiAodGhpcy5zZWxlY3RlZFN0YWNrSWQgJiYgdGhpcy50aWxlcy5oYXModGhpcy5zZWxlY3RlZFN0YWNrSWQpKSB7XG4gICAgICBjb25zdCB0ID0gdGhpcy50aWxlcy5nZXQodGhpcy5zZWxlY3RlZFN0YWNrSWQpITtcbiAgICAgIHJldHVybiB7IHg6IE1hdGgucm91bmQodC5jb250YWluZXIueCksIHk6IE1hdGgucm91bmQodC5jb250YWluZXIueSkgfTtcbiAgICB9XG4gICAgcmV0dXJuIHsgeDogTWF0aC5yb3VuZCh0aGlzLmJvYXJkQ2VudGVyWCksIHk6IE1hdGgucm91bmQodGhpcy5ib2FyZENlbnRlclkpIH07XG4gIH1cblxuICBwcml2YXRlIGxheW91dEJvYXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIENvdmVyIHZpZXdwb3J0IHdpdGggYXJjaGl2YWwgZGVzayBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBSZXNlcnZlIHRvcCBIVUQgc3BhY2UgYW5kIGJvdHRvbSB0aW1lbGluZSBzcGFjZSB3aGVuIG9wZW5cbiAgICBjb25zdCB0b3BTYWZlID0gTWF0aC5tYXgoNjYsIGggKiAwLjExKTtcbiAgICBjb25zdCBib3R0b21TYWZlID0gdGhpcy50aW1lbGluZU9wZW4gPyBNYXRoLm1pbigyMzgsIGggKiAwLjQyKSA6IE1hdGgubWF4KDI2LCBoICogMC4wNik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTcwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWluKHcgKiAwLjg0LCA5ODApO1xuXG4gICAgdGhpcy5jZWxsVyA9IE1hdGgubWluKDIxMCwgTWF0aC5tYXgoMTIyLCBhdmFpbFcgLyB0aGlzLmdyaWRDb2xzKSk7XG4gICAgdGhpcy5jZWxsSCA9IE1hdGgubWluKDE4NiwgTWF0aC5tYXgoMTA2LCBhdmFpbEggLyB0aGlzLmdyaWRSb3dzKSk7XG5cbiAgICBjb25zdCB0b3RhbEdyaWRXID0gdGhpcy5jZWxsVyAqIHRoaXMuZ3JpZENvbHM7XG4gICAgY29uc3QgdG90YWxHcmlkSCA9IHRoaXMuY2VsbEggKiB0aGlzLmdyaWRSb3dzO1xuXG4gICAgdGhpcy5ib2FyZENlbnRlclggPSB3IC8gMjtcbiAgICB0aGlzLmJvYXJkQ2VudGVyWSA9IHRvcFNhZmUgKyBhdmFpbEggLyAyO1xuICAgIHRoaXMuZ3JpZE9yaWdpblggPSB0aGlzLmJvYXJkQ2VudGVyWCAtIHRvdGFsR3JpZFcgLyAyO1xuICAgIHRoaXMuZ3JpZE9yaWdpblkgPSB0aGlzLmJvYXJkQ2VudGVyWSAtIHRvdGFsR3JpZEggLyAyO1xuXG4gICAgdGhpcy5kcmF3QXJjaGl2YWxHcmlkKHRvdGFsR3JpZFcsIHRvdGFsR3JpZEgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QXJjaGl2YWxHcmlkKHRvdGFsVzogbnVtYmVyLCB0b3RhbEg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdyaWRHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBTdWJ0bGUgYnJhc3MtcnVsZWQgYXJjaGl2YWwgZ3JpZCBzbG90cyBvbiB0aGUgYmxvdHRlciBtYXRcbiAgICBjb25zdCBwYWQgPSAxMDtcbiAgICBnLmZpbGxTdHlsZSgweDE2MTIwYywgMC4yNCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLmdyaWRPcmlnaW5YIC0gcGFkLFxuICAgICAgdGhpcy5ncmlkT3JpZ2luWSAtIHBhZCxcbiAgICAgIHRvdGFsVyArIHBhZCAqIDIsXG4gICAgICB0b3RhbEggKyBwYWQgKiAyLFxuICAgICAgOFxuICAgICk7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweGM0OWE0NywgMC4zNSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMuZ3JpZE9yaWdpblggLSBwYWQsXG4gICAgICB0aGlzLmdyaWRPcmlnaW5ZIC0gcGFkLFxuICAgICAgdG90YWxXICsgcGFkICogMixcbiAgICAgIHRvdGFsSCArIHBhZCAqIDIsXG4gICAgICA4XG4gICAgKTtcblxuICAgIGNvbnN0IHNsb3RQYWQgPSA3O1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgdGhpcy5ncmlkUm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMuZ3JpZENvbHM7IGMrKykge1xuICAgICAgICBjb25zdCBzeCA9IHRoaXMuZ3JpZE9yaWdpblggKyBjICogdGhpcy5jZWxsVyArIHNsb3RQYWQ7XG4gICAgICAgIGNvbnN0IHN5ID0gdGhpcy5ncmlkT3JpZ2luWSArIHIgKiB0aGlzLmNlbGxIICsgc2xvdFBhZDtcbiAgICAgICAgY29uc3Qgc3cgPSB0aGlzLmNlbGxXIC0gc2xvdFBhZCAqIDI7XG4gICAgICAgIGNvbnN0IHNoID0gdGhpcy5jZWxsSCAtIHNsb3RQYWQgKiAyO1xuXG4gICAgICAgIGcubGluZVN0eWxlKDEsIDB4ZDRiMjZhLCAwLjIyKTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChzeCwgc3ksIHN3LCBzaCwgNSk7XG5cbiAgICAgICAgLy8gVGlueSBicmFzcyBjb3JuZXIgTC10aWNrcyBpbnNpZGUgZWFjaCBhcmNoaXZhbCBncmlkIGNlbGxcbiAgICAgICAgY29uc3QgdGljayA9IDg7XG4gICAgICAgIGcubGluZVN0eWxlKDEuNSwgMHhjNDlhNDcsIDAuNDUpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhzeCwgc3kgKyB0aWNrKTtcbiAgICAgICAgZy5saW5lVG8oc3gsIHN5KTtcbiAgICAgICAgZy5saW5lVG8oc3ggKyB0aWNrLCBzeSk7XG4gICAgICAgIGcubW92ZVRvKHN4ICsgc3cgLSB0aWNrLCBzeSk7XG4gICAgICAgIGcubGluZVRvKHN4ICsgc3csIHN5KTtcbiAgICAgICAgZy5saW5lVG8oc3ggKyBzdywgc3kgKyB0aWNrKTtcbiAgICAgICAgZy5tb3ZlVG8oc3gsIHN5ICsgc2ggLSB0aWNrKTtcbiAgICAgICAgZy5saW5lVG8oc3gsIHN5ICsgc2gpO1xuICAgICAgICBnLmxpbmVUbyhzeCArIHRpY2ssIHN5ICsgc2gpO1xuICAgICAgICBnLm1vdmVUbyhzeCArIHN3IC0gdGljaywgc3kgKyBzaCk7XG4gICAgICAgIGcubGluZVRvKHN4ICsgc3csIHN5ICsgc2gpO1xuICAgICAgICBnLmxpbmVUbyhzeCArIHN3LCBzeSArIHNoIC0gdGljayk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2xvdENlbnRlcihjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLmdyaWRPcmlnaW5YICsgKGNvbCArIDAuNSkgKiB0aGlzLmNlbGxXLFxuICAgICAgeTogdGhpcy5ncmlkT3JpZ2luWSArIChyb3cgKyAwLjUpICogdGhpcy5jZWxsSCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTdGFja1RpbGUoc3RhY2s6IERvY1N0YWNrKTogVGlsZVZpc3VhbCB7XG4gICAgY29uc3QgcG9zID0gdGhpcy5nZXRTbG90Q2VudGVyKHN0YWNrLmdyaWRDb2wsIHN0YWNrLmdyaWRSb3cpO1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihwb3MueCwgcG9zLnkpLnNldERlcHRoKDEwKTtcblxuICAgIC8vIFN1YnRsZSBoaWdobGlnaHQgaGFsb1xuICAgIGNvbnN0IG91dGVyRnJhbWVIYWxvID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIE5lc3RlZCBiYWNraW5nIHNoZWV0IHNoYWRvdyAodmlzaWJsZSB3aGVuIGlubmVyIGxheWVycyBhcmUgc3RpbGwgdHVja2VkIHVuZGVybmVhdGgpXG4gICAgY29uc3Qgc2hhZG93U3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSg3LCA2LCAnc2xlZXZlX2lubmVyJylcbiAgICAgIC5zZXRUaW50KDB4MmUxZTEyKVxuICAgICAgLnNldEFscGhhKDAuNTUpO1xuXG4gICAgY29uc3QgbWFpblNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIC02LCBzdGFjay5kb2NzWzBdLnNwcml0ZUtleSk7XG5cbiAgICAvLyBDb21wYWN0IGJyYXNzL2luayBjYXRhbG9nIGxhYmVsIHBsYXRlIGF0IGJvdHRvbSBvZiB0aWxlXG4gICAgY29uc3QgbGFiZWxCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgY29kZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgc3RhY2suY29kZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNmNWU2YzgnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBkYXRlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBzdGFjay5kb2NzWzBdLmNhbGVuZGFyRGF0ZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBjb2xvcjogJyNlNWMzNzUnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBsYXllclBpcHMgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgY29uc3Qgc2VhbFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMjgsIC0yNiwgJ3dheF9zZWFsX2NyaW1zb24nKVxuICAgICAgLnNldFNjYWxlKDAuMjIpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtcbiAgICAgIG91dGVyRnJhbWVIYWxvLFxuICAgICAgc2hhZG93U3ByaXRlLFxuICAgICAgbWFpblNwcml0ZSxcbiAgICAgIGxhYmVsQmcsXG4gICAgICBjb2RlVGV4dCxcbiAgICAgIGRhdGVUZXh0LFxuICAgICAgbGF5ZXJQaXBzLFxuICAgICAgc2VhbFNwcml0ZSxcbiAgICBdKTtcblxuICAgIGNvbnN0IHZpc3VhbDogVGlsZVZpc3VhbCA9IHtcbiAgICAgIHN0YWNrSWQ6IHN0YWNrLmlkLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgc2hhZG93U3ByaXRlLFxuICAgICAgbWFpblNwcml0ZSxcbiAgICAgIG91dGVyRnJhbWVIYWxvLFxuICAgICAgbGFiZWxCZyxcbiAgICAgIGNvZGVUZXh0LFxuICAgICAgZGF0ZVRleHQsXG4gICAgICBsYXllclBpcHMsXG4gICAgICBzZWFsU3ByaXRlLFxuICAgICAgZ3JpZENvbDogc3RhY2suZ3JpZENvbCxcbiAgICAgIGdyaWRSb3c6IHN0YWNrLmdyaWRSb3csXG4gICAgICBkcmFnU3RhcnRYOiBwb3MueCxcbiAgICAgIGRyYWdTdGFydFk6IHBvcy55LFxuICAgICAgd2FzRHJhZ2dlZDogZmFsc2UsXG4gICAgfTtcblxuICAgIGNvbnN0IGhpdFcgPSBNYXRoLm1heCg5NiwgdGhpcy5jZWxsVyAtIDE4KTtcbiAgICBjb25zdCBoaXRIID0gTWF0aC5tYXgoOTIsIHRoaXMuY2VsbEggLSAxNik7XG4gICAgY29udGFpbmVyLnNldFNpemUoaGl0VywgaGl0SCk7XG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSwgZHJhZ2dhYmxlOiB0cnVlIH0pO1xuICAgIHRoaXMuaW5wdXQuc2V0RHJhZ2dhYmxlKGNvbnRhaW5lcik7XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgaWYgKCF2aXN1YWwud2FzRHJhZ2dlZCkge1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgICAgICBzY2FsZVg6IDEuMDQsXG4gICAgICAgICAgc2NhbGVZOiAxLjA0LFxuICAgICAgICAgIGR1cmF0aW9uOiAxMjAsXG4gICAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgICBzY2FsZVg6IDEsXG4gICAgICAgIHNjYWxlWTogMSxcbiAgICAgICAgZHVyYXRpb246IDEyMCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5vbignZHJhZ3N0YXJ0JywgKCkgPT4ge1xuICAgICAgdmlzdWFsLmRyYWdTdGFydFggPSBjb250YWluZXIueDtcbiAgICAgIHZpc3VhbC5kcmFnU3RhcnRZID0gY29udGFpbmVyLnk7XG4gICAgICB2aXN1YWwud2FzRHJhZ2dlZCA9IGZhbHNlO1xuICAgICAgY29udGFpbmVyLnNldERlcHRoKDMwKTtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5vbignZHJhZycsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGRyYWdYOiBudW1iZXIsIGRyYWdZOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHZpc3VhbC5kcmFnU3RhcnRYLCB2aXN1YWwuZHJhZ1N0YXJ0WSwgZHJhZ1gsIGRyYWdZKTtcbiAgICAgIGlmIChkaXN0ID4gMTApIHtcbiAgICAgICAgdmlzdWFsLndhc0RyYWdnZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKHZpc3VhbC53YXNEcmFnZ2VkKSB7XG4gICAgICAgIGNvbnRhaW5lci5zZXRQb3NpdGlvbihkcmFnWCwgZHJhZ1kpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLm9uKCdkcmFnZW5kJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBjb250YWluZXIuc2V0RGVwdGgoMTApO1xuICAgICAgaWYgKCF2aXN1YWwud2FzRHJhZ2dlZCkge1xuICAgICAgICAvLyBUcmVhdCBhcyB0YXAvY2xpY2sgdG8gaW5zcGVjdFxuICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25TZWxlY3RTdGFjayhzdGFjay5pZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgZHJvcHBlZCBvbnRvIHRoZSBUaW1lbGluZSBkb2NrIHZpYSBET00gY2xpZW50IGNvb3Jkc1xuICAgICAgY29uc3QgZXZ0ID0gcG9pbnRlci5ldmVudCBhcyBNb3VzZUV2ZW50IHwgVG91Y2hFdmVudCB8IFBvaW50ZXJFdmVudCB8IHVuZGVmaW5lZDtcbiAgICAgIGxldCBjbGllbnRYID0gcG9pbnRlci54O1xuICAgICAgbGV0IGNsaWVudFkgPSBwb2ludGVyLnk7XG4gICAgICBpZiAoZXZ0KSB7XG4gICAgICAgIGlmICgnY2xpZW50WCcgaW4gZXZ0KSB7XG4gICAgICAgICAgY2xpZW50WCA9IGV2dC5jbGllbnRYO1xuICAgICAgICAgIGNsaWVudFkgPSBldnQuY2xpZW50WTtcbiAgICAgICAgfSBlbHNlIGlmICgnY2hhbmdlZFRvdWNoZXMnIGluIGV2dCAmJiBldnQuY2hhbmdlZFRvdWNoZXMubGVuZ3RoID4gMCkge1xuICAgICAgICAgIGNsaWVudFggPSBldnQuY2hhbmdlZFRvdWNoZXNbMF0uY2xpZW50WDtcbiAgICAgICAgICBjbGllbnRZID0gZXZ0LmNoYW5nZWRUb3VjaGVzWzBdLmNsaWVudFk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3QgcGlubmVkID0gdGhpcy5jYWxsYmFja3M/Lm9uRHJvcFN0YWNrT25UaW1lbGluZShzdGFjay5pZCwgY2xpZW50WCwgY2xpZW50WSk7XG4gICAgICBpZiAocGlubmVkKSB7XG4gICAgICAgIC8vIFNuYXAgdGlsZSBiYWNrIHRvIGl0cyBhcmNoaXZhbCBncmlkIGNlbGwgY2xlYW5seVxuICAgICAgICBjb25zdCBob21lID0gdGhpcy5nZXRTbG90Q2VudGVyKHZpc3VhbC5ncmlkQ29sLCB2aXN1YWwuZ3JpZFJvdyk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgICAgIHg6IGhvbWUueCxcbiAgICAgICAgICB5OiBob21lLnksXG4gICAgICAgICAgZHVyYXRpb246IDIwMCxcbiAgICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSBzbmFwIHRvIG5lYXJlc3QgdW5vY2N1cGllZCAyRCBhcmNoaXZhbCBncmlkIHNsb3QhXG4gICAgICBjb25zdCB0YXJnZXRDb2wgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICAgTWF0aC5mbG9vcigoY29udGFpbmVyLnggLSB0aGlzLmdyaWRPcmlnaW5YKSAvIHRoaXMuY2VsbFcpLFxuICAgICAgICAwLFxuICAgICAgICB0aGlzLmdyaWRDb2xzIC0gMVxuICAgICAgKTtcbiAgICAgIGNvbnN0IHRhcmdldFJvdyA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICBNYXRoLmZsb29yKChjb250YWluZXIueSAtIHRoaXMuZ3JpZE9yaWdpblkpIC8gdGhpcy5jZWxsSCksXG4gICAgICAgIDAsXG4gICAgICAgIHRoaXMuZ3JpZFJvd3MgLSAxXG4gICAgICApO1xuXG4gICAgICBsZXQgb2NjdXBpZWQgPSBmYWxzZTtcbiAgICAgIGZvciAoY29uc3Qgb3RoZXIgb2YgdGhpcy50aWxlcy52YWx1ZXMoKSkge1xuICAgICAgICBpZiAob3RoZXIuc3RhY2tJZCAhPT0gdmlzdWFsLnN0YWNrSWQgJiYgb3RoZXIuZ3JpZENvbCA9PT0gdGFyZ2V0Q29sICYmIG90aGVyLmdyaWRSb3cgPT09IHRhcmdldFJvdykge1xuICAgICAgICAgIG9jY3VwaWVkID0gdHJ1ZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIW9jY3VwaWVkKSB7XG4gICAgICAgIHZpc3VhbC5ncmlkQ29sID0gdGFyZ2V0Q29sO1xuICAgICAgICB2aXN1YWwuZ3JpZFJvdyA9IHRhcmdldFJvdztcbiAgICAgICAgdGhpcy5zb3VuZE1ncj8ucGxheVBsYWNlKCk7XG4gICAgICB9XG4gICAgICBjb25zdCBzbmFwUG9zID0gdGhpcy5nZXRTbG90Q2VudGVyKHZpc3VhbC5ncmlkQ29sLCB2aXN1YWwuZ3JpZFJvdyk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBjb250YWluZXIsXG4gICAgICAgIHg6IHNuYXBQb3MueCxcbiAgICAgICAgeTogc25hcFBvcy55LFxuICAgICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRoaXMucmVkcmF3QmxlZWRMaW5rcygpLFxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICByZXR1cm4gdmlzdWFsO1xuICB9XG5cbiAgcHJpdmF0ZSByZXBvc2l0aW9uVGlsZXMoYW5pbWF0ZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB0aWxlIG9mIHRoaXMudGlsZXMudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0U2xvdENlbnRlcih0aWxlLmdyaWRDb2wsIHRpbGUuZ3JpZFJvdyk7XG4gICAgICBjb25zdCBzcHJpdGVUYXJnZXRIID0gTWF0aC5taW4odGhpcy5jZWxsSCAqIDAuNjgsIDExNCk7XG4gICAgICBjb25zdCBzY2FsZSA9IHNwcml0ZVRhcmdldEggLyA1MTI7XG5cbiAgICAgIHRpbGUubWFpblNwcml0ZS5zZXRTY2FsZShzY2FsZSk7XG4gICAgICB0aWxlLnNoYWRvd1Nwcml0ZS5zZXRTY2FsZShzY2FsZSAqIDAuOTYpO1xuXG4gICAgICBjb25zdCBsYWJlbFkgPSBzcHJpdGVUYXJnZXRIICogMC41MiArIDg7XG4gICAgICB0aWxlLmxhYmVsQmcuY2xlYXIoKTtcbiAgICAgIHRpbGUubGFiZWxCZy5maWxsU3R5bGUoMHgyMTE0MGIsIDAuOSk7XG4gICAgICB0aWxlLmxhYmVsQmcuZmlsbFJvdW5kZWRSZWN0KC02OSwgbGFiZWxZIC0gMTQsIDEzOCwgMzAsIDQpO1xuICAgICAgdGlsZS5sYWJlbEJnLmxpbmVTdHlsZSgxLCAweGM0OWE0NywgMC42OCk7XG4gICAgICB0aWxlLmxhYmVsQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTY5LCBsYWJlbFkgLSAxNCwgMTM4LCAzMCwgNCk7XG5cbiAgICAgIHRpbGUuY29kZVRleHQuc2V0UG9zaXRpb24oMCwgbGFiZWxZIC0gNSk7XG4gICAgICB0aWxlLmRhdGVUZXh0LnNldFBvc2l0aW9uKDAsIGxhYmVsWSArIDgpO1xuICAgICAgdGlsZS5zZWFsU3ByaXRlLnNldFBvc2l0aW9uKHNwcml0ZVRhcmdldEggKiAwLjI4LCAtc3ByaXRlVGFyZ2V0SCAqIDAuMjYpO1xuXG4gICAgICBjb25zdCBoaXRXID0gTWF0aC5tYXgoOTYsIHRoaXMuY2VsbFcgLSAxOCk7XG4gICAgICBjb25zdCBoaXRIID0gTWF0aC5tYXgoOTIsIHRoaXMuY2VsbEggLSAxNik7XG4gICAgICB0aWxlLmNvbnRhaW5lci5zZXRTaXplKGhpdFcsIGhpdEgpO1xuXG4gICAgICBpZiAoYW5pbWF0ZSkge1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHRpbGUuY29udGFpbmVyLFxuICAgICAgICAgIHg6IHBvcy54LFxuICAgICAgICAgIHk6IHBvcy55LFxuICAgICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRpbGUuY29udGFpbmVyLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZHJhd1RpbGVIaWdobGlnaHQodGlsZSwgdGlsZS5zdGFja0lkID09PSB0aGlzLnNlbGVjdGVkU3RhY2tJZCk7XG4gICAgICB0aGlzLnJlZnJlc2hUaWxlVmlzdWFsKHRpbGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEFsbFRpbGVWaXN1YWxzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdGlsZSBvZiB0aGlzLnRpbGVzLnZhbHVlcygpKSB7XG4gICAgICB0aGlzLnJlZnJlc2hUaWxlVmlzdWFsKHRpbGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFRpbGVWaXN1YWwodGlsZTogVGlsZVZpc3VhbCk6IHZvaWQge1xuICAgIGNvbnN0IGRyYXdlciA9IEFSQ0hJVkVfRFJBV0VSU1t0aGlzLmN1cnJlbnREcmF3ZXJJbmRleF07XG4gICAgY29uc3Qgc3RhY2sgPSBkcmF3ZXI/LnN0YWNrcy5maW5kKChzKSA9PiBzLmlkID09PSB0aWxlLnN0YWNrSWQpO1xuICAgIGlmICghc3RhY2spIHJldHVybjtcblxuICAgIGNvbnN0IGxldmVsID0gTWF0aC5taW4odGhpcy5wZWVsZWRMZXZlbHNbc3RhY2suaWRdID8/IDAsIHN0YWNrLmRvY3MubGVuZ3RoIC0gMSk7XG4gICAgY29uc3QgYWN0aXZlRG9jID0gc3RhY2suZG9jc1tsZXZlbF07XG4gICAgY29uc3QgaGFzSW5uZXJVbnBlZWxlZCA9IGxldmVsIDwgc3RhY2suZG9jcy5sZW5ndGggLSAxO1xuXG4gICAgdGlsZS5tYWluU3ByaXRlLnNldFRleHR1cmUoYWN0aXZlRG9jLnNwcml0ZUtleSk7XG4gICAgdGlsZS5zaGFkb3dTcHJpdGUuc2V0VmlzaWJsZShoYXNJbm5lclVucGVlbGVkKTtcblxuICAgIHRpbGUuY29kZVRleHQuc2V0VGV4dChzdGFjay5jb2RlICsgKGhhc0lubmVyVW5wZWVsZWQgPyAnIFx1MDBCNyBTRUFMRUQnIDogJyBcdTAwQjcgT1BFTicpKTtcbiAgICB0aWxlLmRhdGVUZXh0LnNldFRleHQoYWN0aXZlRG9jLmNhbGVuZGFyRGF0ZS50b1VwcGVyQ2FzZSgpKTtcblxuICAgIC8vIERyYXcgbmVzdGVkIGxheWVyIHBpcHMgYXQgdG9wLWxlZnQgb2YgdGlsZVxuICAgIGNvbnN0IHBpcHMgPSB0aWxlLmxheWVyUGlwcztcbiAgICBwaXBzLmNsZWFyKCk7XG4gICAgY29uc3QgdG90YWxMYXllcnMgPSBzdGFjay5kb2NzLmxlbmd0aDtcbiAgICBjb25zdCBwaXBTdGFydFggPSAtKCh0b3RhbExheWVycyAtIDEpICogMTIpIC8gMjtcbiAgICBjb25zdCBwaXBZID0gLU1hdGgubWluKHRoaXMuY2VsbEggKiAwLjM4LCA2Mik7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0b3RhbExheWVyczsgaSsrKSB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IGkgPD0gbGV2ZWw7XG4gICAgICBwaXBzLmZpbGxTdHlsZSh1bmxvY2tlZCA/IDB4ZTVjMzc1IDogMHgzYTI4MTksIHVubG9ja2VkID8gMC45NSA6IDAuNyk7XG4gICAgICBwaXBzLmZpbGxDaXJjbGUocGlwU3RhcnRYICsgaSAqIDEyLCBwaXBZLCA0KTtcbiAgICAgIHBpcHMubGluZVN0eWxlKDEsIDB4YzQ5YTQ3LCAwLjkpO1xuICAgICAgcGlwcy5zdHJva2VDaXJjbGUocGlwU3RhcnRYICsgaSAqIDEyLCBwaXBZLCA0KTtcbiAgICB9XG5cbiAgICAvLyBTaG93IGNyaW1zb24gd2F4IHNlYWwgaWYgYW55IGRvYyBpbiB0aGlzIHN0YWNrIGlzIHBhcnQgb2YgYW4gZXhwb3NlZCBjb250cmFkaWN0aW9uXG4gICAgY29uc3QgaXNDb25mbGljdGVkID0gc3RhY2suZG9jcy5zb21lKChkKSA9PiB0aGlzLmNvbmZsaWN0ZWREb2NJZHMuaGFzKGQuaWQpKTtcbiAgICB0aWxlLnNlYWxTcHJpdGUuc2V0VmlzaWJsZShpc0NvbmZsaWN0ZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGlsZUhpZ2hsaWdodCh0aWxlOiBUaWxlVmlzdWFsLCBzZWxlY3RlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aWxlLm91dGVyRnJhbWVIYWxvO1xuICAgIGcuY2xlYXIoKTtcbiAgICBpZiAoIXNlbGVjdGVkKSByZXR1cm47XG4gICAgY29uc3QgaHcgPSBNYXRoLm1pbih0aGlzLmNlbGxXICogMC40NCwgNzIpO1xuICAgIGNvbnN0IGhoID0gTWF0aC5taW4odGhpcy5jZWxsSCAqIDAuNDQsIDcyKTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZjJjZjdlLCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1odywgLWhoIC0gMiwgaHcgKiAyLCBoaCAqIDIgKyAxMiwgOCk7XG4gICAgZy5maWxsU3R5bGUoMHhlNWMzNzUsIDAuMTEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1odywgLWhoIC0gMiwgaHcgKiAyLCBoaCAqIDIgKyAxMiwgOCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0JsZWVkTGlua3MoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYmxlZWRHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgZHJhd2VyID0gQVJDSElWRV9EUkFXRVJTW3RoaXMuY3VycmVudERyYXdlckluZGV4XTtcbiAgICBpZiAoIWRyYXdlcikgcmV0dXJuO1xuXG4gICAgZm9yIChjb25zdCBjIG9mIGRyYXdlci5jb250cmFkaWN0aW9ucykge1xuICAgICAgY29uc3QgW2lkQSwgaWRCXSA9IGMuZG9jSWRzO1xuICAgICAgaWYgKCF0aGlzLmNvbmZsaWN0ZWREb2NJZHMuaGFzKGlkQSkgfHwgIXRoaXMuY29uZmxpY3RlZERvY0lkcy5oYXMoaWRCKSkgY29udGludWU7XG4gICAgICBjb25zdCBkb2NBID0gQUxMX0RPQ1NfTUFQW2lkQV07XG4gICAgICBjb25zdCBkb2NCID0gQUxMX0RPQ1NfTUFQW2lkQl07XG4gICAgICBpZiAoIWRvY0EgfHwgIWRvY0IpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCB0aWxlQSA9IHRoaXMudGlsZXMuZ2V0KGRvY0Euc3RhY2tJZCk7XG4gICAgICBjb25zdCB0aWxlQiA9IHRoaXMudGlsZXMuZ2V0KGRvY0Iuc3RhY2tJZCk7XG4gICAgICBpZiAoIXRpbGVBIHx8ICF0aWxlQikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGF4ID0gdGlsZUEuY29udGFpbmVyLng7XG4gICAgICBjb25zdCBheSA9IHRpbGVBLmNvbnRhaW5lci55O1xuICAgICAgY29uc3QgYnggPSB0aWxlQi5jb250YWluZXIueDtcbiAgICAgIGNvbnN0IGJ5ID0gdGlsZUIuY29udGFpbmVyLnk7XG5cbiAgICAgIC8vIENyaW1zb24gaW5rIGJsZWVkIHBvb2xzIHVuZGVyIGNvbmZsaWN0aW5nIHRpbGVzXG4gICAgICBnLmZpbGxTdHlsZSgweDk2MTIxOCwgMC4yOCk7XG4gICAgICBnLmZpbGxDaXJjbGUoYXgsIGF5LCA1OCk7XG4gICAgICBnLmZpbGxDaXJjbGUoYngsIGJ5LCA1OCk7XG5cbiAgICAgIC8vIERyYW1hdGljIGNyaW1zb24gdGhyZWFkL3ZlaW4gbGlua2luZyB0aGUgdHdvIHRpbGVzIGlmIGRpc3RpbmN0IHN0YWNrc1xuICAgICAgaWYgKGRvY0Euc3RhY2tJZCAhPT0gZG9jQi5zdGFja0lkKSB7XG4gICAgICAgIGcubGluZVN0eWxlKDMuNSwgMHhjNDIzMmEsIDAuNzgpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhheCwgYXkpO1xuICAgICAgICBnLmxpbmVUbyhieCwgYnkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IERyYXdlckRlZiwgQXJjaGl2ZURvYyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEFSQ0hJVkVfRFJBV0VSUzogRHJhd2VyRGVmW10gPSBbXG4gIHtcbiAgICBpbmRleDogMCxcbiAgICByb21hbjogJ0knLFxuICAgIG5hbWU6ICdEcmF3ZXIgSTogT2ZmaWNpYWwgRG9zc2llcicsXG4gICAgc3VidGl0bGU6ICdPdXRlciBGcmFtZXMgJiBQcmVtYXR1cmUgRGlzcGF0Y2hlcycsXG4gICAgY2FsZW5kYXJEYXRlczogWydPY3QgMTQnLCAnT2N0IDE2JywgJ09jdCAxOCcsICdPY3QgMjAnXSxcbiAgICBzdGFja3M6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdGFjay1hJyxcbiAgICAgICAgY29kZTogJ0ZJTEUgQS0wMScsXG4gICAgICAgIGRyYXdlckluZGV4OiAwLFxuICAgICAgICBncmlkQ29sOiAwLFxuICAgICAgICBncmlkUm93OiAwLFxuICAgICAgICBkb2NzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdkb2MtYS1vdXRlcicsXG4gICAgICAgICAgICBzdGFja0lkOiAnc3RhY2stYScsXG4gICAgICAgICAgICBkcmF3ZXJJbmRleDogMCxcbiAgICAgICAgICAgIGxheWVyOiAnb3V0ZXInLFxuICAgICAgICAgICAgbGF5ZXJMYWJlbDogJ091dGVyIEZyYW1lIFx1MDBCNyBFZGl0b3JcdTIwMTlzIFByZWZhY2UnLFxuICAgICAgICAgICAgdGl0bGU6ICdBcmNoaXZpc3RcdTIwMTlzIFByZWZhY2UgKDE5NDYpJyxcbiAgICAgICAgICAgIG5hcnJhdG9yOiAnVi4gTWVyY2VyLCBTZW5pb3IgQXJjaGl2aXN0JyxcbiAgICAgICAgICAgIGRhdGVMYWJlbDogJ09jdCAyMCAoQm91bmQgMTk0NiknLFxuICAgICAgICAgICAgY2FsZW5kYXJEYXRlOiAnT2N0IDIwJyxcbiAgICAgICAgICAgIHJlbGlhYmlsaXR5OiAndGhpcmRoYW5kJyxcbiAgICAgICAgICAgIGV4Y2VycHRIdG1sOlxuICAgICAgICAgICAgICAnXHUyMDFDQXMgY29tcGlsZWQgZnJvbSBvZmZpY2lhbCBzZWN0b3IgcmVjb3JkcywgPG1hcms+TGFudGVybiBCcmlkZ2UgY29sbGFwc2VkIG9uIE9jdCAxNjwvbWFyaz4gZHVyaW5nIGFuIGFjY2lkZW50YWwgbXVuaXRpb25zIGZpcmUuIEFsbCBjb3VyaWVycyB3ZXJlIGxvc3QgYmVmb3JlIGRhd24uXHUyMDFEJyxcbiAgICAgICAgICAgIGZyYW1pbmdOb3RlOlxuICAgICAgICAgICAgICAnVGhpcmRoYW5kIGVkaXRvcmlhbCBmcmFtaW5nIHdyaXR0ZW4gdGhyZWUgeWVhcnMgbGF0ZXJcdTIwMTRwZWVsIHRoZSB0cmFuc2x1Y2VudCBzbGVldmUgdG8gZXhhbWluZSB0aGUgcHJpbWFyeSB3YXJ0aW1lIGRpc3BhdGNoIGluc2lkZS4nLFxuICAgICAgICAgICAgc3ByaXRlS2V5OiAnc2xlZXZlX291dGVyJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZG9jLWEtbWlkJyxcbiAgICAgICAgICAgIHN0YWNrSWQ6ICdzdGFjay1hJyxcbiAgICAgICAgICAgIGRyYXdlckluZGV4OiAwLFxuICAgICAgICAgICAgbGF5ZXI6ICdtaWRkbGUnLFxuICAgICAgICAgICAgbGF5ZXJMYWJlbDogJ01pZGRsZSBGcmFtZSBcdTAwQjcgUHJlc3MgQ2FibGUnLFxuICAgICAgICAgICAgdGl0bGU6ICdDb3JyZXNwb25kZW50XHUyMDE5cyBDYWJsZScsXG4gICAgICAgICAgICBuYXJyYXRvcjogJ0guIFZhbmNlLCBGaWVsZCBDb3JyZXNwb25kZW50JyxcbiAgICAgICAgICAgIGRhdGVMYWJlbDogJ09jdCAxNCwgMTk0MycsXG4gICAgICAgICAgICBjYWxlbmRhckRhdGU6ICdPY3QgMTQnLFxuICAgICAgICAgICAgcmVsaWFiaWxpdHk6ICdzZWNvbmRoYW5kJyxcbiAgICAgICAgICAgIGV4Y2VycHRIdG1sOlxuICAgICAgICAgICAgICAnXHUyMDFDU2VjdG9yIDQgV2lyZSwgPG1hcms+T2N0IDE0PC9tYXJrPjogSGVhdnkgc21va2Ugb3ZlciB0aGUgcml2ZXIuIExvY2FscyBzd2VhciA8bWFyaz5MYW50ZXJuIEJyaWRnZSBjb2xsYXBzZWQgbGFzdCBuaWdodDwvbWFyaz4sIGN1dHRpbmcgdGhlIG5vcnRoIHJvYWQgY29tcGxldGVseS5cdTIwMUQnLFxuICAgICAgICAgICAgZnJhbWluZ05vdGU6XG4gICAgICAgICAgICAgICdTZWNvbmRoYW5kIHJ1bW9yIGZpbGVkIG9uIE9jdCAxNC4gUGluIGl0IHRvIE9jdCAxNCBvbiB0aGUgVGltZWxpbmUgdG8gdGVzdCBpdCBhZ2FpbnN0IGZpcnN0aGFuZCBhY2NvdW50cy4nLFxuICAgICAgICAgICAgc3ByaXRlS2V5OiAnc2xlZXZlX21pZGRsZScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3RhY2stYicsXG4gICAgICAgIGNvZGU6ICdGSUxFIEItMDEnLFxuICAgICAgICBkcmF3ZXJJbmRleDogMCxcbiAgICAgICAgZ3JpZENvbDogMSxcbiAgICAgICAgZ3JpZFJvdzogMCxcbiAgICAgICAgZG9jczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZG9jLWItb3V0ZXInLFxuICAgICAgICAgICAgc3RhY2tJZDogJ3N0YWNrLWInLFxuICAgICAgICAgICAgZHJhd2VySW5kZXg6IDAsXG4gICAgICAgICAgICBsYXllcjogJ291dGVyJyxcbiAgICAgICAgICAgIGxheWVyTGFiZWw6ICdPdXRlciBGcmFtZSBcdTAwQjcgTGVkZ2VyIENvcHknLFxuICAgICAgICAgICAgdGl0bGU6ICdRdWFydGVybWFzdGVyXHUyMDE5cyBTdW1tYXJ5JyxcbiAgICAgICAgICAgIG5hcnJhdG9yOiAnTHQuIEJyYW13ZWxsIChUcmFuc2NyaXB0KScsXG4gICAgICAgICAgICBkYXRlTGFiZWw6ICdPY3QgMTYsIDE5NDMnLFxuICAgICAgICAgICAgY2FsZW5kYXJEYXRlOiAnT2N0IDE2JyxcbiAgICAgICAgICAgIHJlbGlhYmlsaXR5OiAnc2Vjb25kaGFuZCcsXG4gICAgICAgICAgICBleGNlcnB0SHRtbDpcbiAgICAgICAgICAgICAgJ1x1MjAxQ0JyaWRnZSBzZW50cnkgbGVkZ2VyIGNsb3NlZCBhdCAwMjowMCBvbiA8bWFyaz5PY3QgMTY8L21hcms+LiBObyBjb3VyaWVycyBjcm9zc2VkIGFmdGVyIG1pZG5pZ2h0OyB2aXNpYmlsaXR5IHplcm8uXHUyMDFEJyxcbiAgICAgICAgICAgIGZyYW1pbmdOb3RlOlxuICAgICAgICAgICAgICAnQSBmb3JtYWwgYnVyZWF1Y3JhdGljIHRyYW5zY3JpcHRcdTIwMTRwZWVsIHRoZSBzbGVldmUgdG8gY2hlY2sgd2hhdCBpcyB0dWNrZWQgYmVoaW5kIHRoZSBsZWRnZXIuJyxcbiAgICAgICAgICAgIHNwcml0ZUtleTogJ3NsZWV2ZV9vdXRlcicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2RvYy1iLWlubmVyJyxcbiAgICAgICAgICAgIHN0YWNrSWQ6ICdzdGFjay1iJyxcbiAgICAgICAgICAgIGRyYXdlckluZGV4OiAwLFxuICAgICAgICAgICAgbGF5ZXI6ICdpbm5lcicsXG4gICAgICAgICAgICBsYXllckxhYmVsOiAnSW5uZXIgVGFsZSBcdTAwQjcgRXlld2l0bmVzcyBEaWFyeScsXG4gICAgICAgICAgICB0aXRsZTogJ0NsYXJhIEJlbGxcdTIwMTlzIFBvY2tldCBEaWFyeScsXG4gICAgICAgICAgICBuYXJyYXRvcjogJ0NsYXJhIEJlbGwsIENvdXJpZXIgIzQnLFxuICAgICAgICAgICAgZGF0ZUxhYmVsOiAnT2N0IDE2LCAxOTQzJyxcbiAgICAgICAgICAgIGNhbGVuZGFyRGF0ZTogJ09jdCAxNicsXG4gICAgICAgICAgICByZWxpYWJpbGl0eTogJ2ZpcnN0aGFuZCcsXG4gICAgICAgICAgICBleGNlcnB0SHRtbDpcbiAgICAgICAgICAgICAgJ1x1MjAxQzxtYXJrPk9jdCAxNiwgMDY6MDA8L21hcms+OiBDcm9zc2VkIDxtYXJrPkxhbnRlcm4gQnJpZGdlIGNvbXBsZXRlbHkgaW50YWN0PC9tYXJrPiBpbiB0aGljayByaXZlciBmb2cuIFRoZSBzdG9uZSBhcmNoZXMgd2VyZSBjb2xkIGFuZCB1bnRvdWNoZWRcdTIwMTR3aG9ldmVyIHdpcmVkIHRoZSBwcmVzcyBsaWVkLlx1MjAxRCcsXG4gICAgICAgICAgICBmcmFtaW5nTm90ZTpcbiAgICAgICAgICAgICAgJ0ZpcnN0aGFuZCBleWV3aXRuZXNzIGRpYXJ5ISBQaW4gdG8gT2N0IDE2IG9uIHRoZSBUaW1lbGluZSBhbG9uZ3NpZGUgVmFuY2VcdTIwMTlzIE9jdCAxNCBjYWJsZSB0byBleHBvc2UgdGhlIHRlbXBvcmFsIGNsYXNoLicsXG4gICAgICAgICAgICBzcHJpdGVLZXk6ICdzbGVldmVfaW5uZXInLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3N0YWNrLWMnLFxuICAgICAgICBjb2RlOiAnRklMRSBDLTAxJyxcbiAgICAgICAgZHJhd2VySW5kZXg6IDAsXG4gICAgICAgIGdyaWRDb2w6IDIsXG4gICAgICAgIGdyaWRSb3c6IDAsXG4gICAgICAgIGRvY3M6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2RvYy1jLW91dGVyJyxcbiAgICAgICAgICAgIHN0YWNrSWQ6ICdzdGFjay1jJyxcbiAgICAgICAgICAgIGRyYXdlckluZGV4OiAwLFxuICAgICAgICAgICAgbGF5ZXI6ICdvdXRlcicsXG4gICAgICAgICAgICBsYXllckxhYmVsOiAnT3V0ZXIgRnJhbWUgXHUwMEI3IE9yYWwgSW50ZXJ2aWV3JyxcbiAgICAgICAgICAgIHRpdGxlOiAnV2lkb3dcdTIwMTlzIEludGVydmlldyAoMTk0NyknLFxuICAgICAgICAgICAgbmFycmF0b3I6ICdSZWNvcmRlZCBieSBWLiBNZXJjZXInLFxuICAgICAgICAgICAgZGF0ZUxhYmVsOiAnT2N0IDIwIChSZWNvcmRlZCAxOTQ3KScsXG4gICAgICAgICAgICBjYWxlbmRhckRhdGU6ICdPY3QgMjAnLFxuICAgICAgICAgICAgcmVsaWFiaWxpdHk6ICd0aGlyZGhhbmQnLFxuICAgICAgICAgICAgZXhjZXJwdEh0bWw6XG4gICAgICAgICAgICAgICdcdTIwMUNNZXJjZXIgdG9sZCBtZSBteSBicm90aGVyIFRob21hcyBuZXZlciByZWFjaGVkIHRoZSBub3J0aCBiYW5rLiBIaXMgc2F0Y2hlbCB3YXMgcmV0dXJuZWQgZHJ5IGZyb20gdGhlIHNvdXRoIGRlcG90Llx1MjAxRCcsXG4gICAgICAgICAgICBmcmFtaW5nTm90ZTpcbiAgICAgICAgICAgICAgJ1RoaXJkaGFuZCB0ZXN0aW1vbnkgZmlsdGVyZWQgdGhyb3VnaCBNZXJjZXJcdTIwMTlzIGludGVydmlldyBub3Rlcy4gUGVlbCBiYWNrIHRoZSBzbGVldmUgdG8gcmVhZCBUaG9tYXNcdTIwMTlzIG93biBsZXR0ZXIuJyxcbiAgICAgICAgICAgIHNwcml0ZUtleTogJ3NsZWV2ZV9vdXRlcicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2RvYy1jLW1pZCcsXG4gICAgICAgICAgICBzdGFja0lkOiAnc3RhY2stYycsXG4gICAgICAgICAgICBkcmF3ZXJJbmRleDogMCxcbiAgICAgICAgICAgIGxheWVyOiAnbWlkZGxlJyxcbiAgICAgICAgICAgIGxheWVyTGFiZWw6ICdJbm5lciBUYWxlIFx1MDBCNyBXYXJ0aW1lIExldHRlcicsXG4gICAgICAgICAgICB0aXRsZTogJ1Rob21hcyBXcmVuXHUyMDE5cyBMZXR0ZXInLFxuICAgICAgICAgICAgbmFycmF0b3I6ICdUaG9tYXMgV3JlbiwgQ291cmllciAjMicsXG4gICAgICAgICAgICBkYXRlTGFiZWw6ICdPY3QgMTgsIDE5NDMnLFxuICAgICAgICAgICAgY2FsZW5kYXJEYXRlOiAnT2N0IDE4JyxcbiAgICAgICAgICAgIHJlbGlhYmlsaXR5OiAnZmlyc3RoYW5kJyxcbiAgICAgICAgICAgIGV4Y2VycHRIdG1sOlxuICAgICAgICAgICAgICAnXHUyMDFDPG1hcms+T2N0IDE4LCBOb3J0aCBCZWxsdG93ZXI8L21hcms+OiBUaGUgYnJpZGdlIGlzIGZpbmFsbHkgZ29uZSwgeWV0IEkgYW0gYWxpdmUgb24gdGhlIDxtYXJrPk5vcnRoIEJhbmsgd2l0aCBteSBzYXRjaGVsIGFuZCB0aGUgYnJhc3MgY2lwaGVyIGtleTwvbWFyaz4gc2FmZSBpbnNpZGUuXHUyMDFEJyxcbiAgICAgICAgICAgIGZyYW1pbmdOb3RlOlxuICAgICAgICAgICAgICAnRmlyc3RoYW5kIHdhcnRpbWUgbGV0dGVyIGRhdGVkIE9jdCAxOCBmcm9tIHRoZSBOb3J0aCBCYW5rLiBQaW4gdG8gT2N0IDE4IG9uIHRoZSBUaW1lbGluZS4nLFxuICAgICAgICAgICAgc3ByaXRlS2V5OiAnc2xlZXZlX21pZGRsZScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3RhY2stZCcsXG4gICAgICAgIGNvZGU6ICdGSUxFIEQtMDEnLFxuICAgICAgICBkcmF3ZXJJbmRleDogMCxcbiAgICAgICAgZ3JpZENvbDogMyxcbiAgICAgICAgZ3JpZFJvdzogMCxcbiAgICAgICAgZG9jczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZG9jLWQtb3V0ZXInLFxuICAgICAgICAgICAgc3RhY2tJZDogJ3N0YWNrLWQnLFxuICAgICAgICAgICAgZHJhd2VySW5kZXg6IDAsXG4gICAgICAgICAgICBsYXllcjogJ21pZGRsZScsXG4gICAgICAgICAgICBsYXllckxhYmVsOiAnTWlkZGxlIEZyYW1lIFx1MDBCNyBEZXBvdCBSZWNlaXB0JyxcbiAgICAgICAgICAgIHRpdGxlOiAnU291dGggRGVwb3QgU2VpenVyZSBTbGlwJyxcbiAgICAgICAgICAgIG5hcnJhdG9yOiAnQ2xlcmsgTy4gRmluY2gsIFNvdXRoIERlcG90JyxcbiAgICAgICAgICAgIGRhdGVMYWJlbDogJ09jdCAxOCwgMTk0MycsXG4gICAgICAgICAgICBjYWxlbmRhckRhdGU6ICdPY3QgMTgnLFxuICAgICAgICAgICAgcmVsaWFiaWxpdHk6ICdzZWNvbmRoYW5kJyxcbiAgICAgICAgICAgIGV4Y2VycHRIdG1sOlxuICAgICAgICAgICAgICAnXHUyMDFDPG1hcms+T2N0IDE4LCAwOTowMDwvbWFyaz46IENvbmZpc2NhdGVkIFRob21hcyBXcmVuXHUyMDE5cyBzb2FrZWQgc2F0Y2hlbCBhdCB0aGUgPG1hcms+U291dGggRGVwb3Q8L21hcms+LiBJbnNwZWN0ZWQgbGluaW5nXHUyMDE0PG1hcms+bm8gY2lwaGVyIGtleSBwcmVzZW50PC9tYXJrPi5cdTIwMUQnLFxuICAgICAgICAgICAgZnJhbWluZ05vdGU6XG4gICAgICAgICAgICAgICdBbiBvZmZpY2lhbCBzZWl6dXJlIHNsaXAgZGF0ZWQgT2N0IDE4IGNsYWltaW5nIHRoZSBzYXRjaGVsIHdhcyBvbiB0aGUgU291dGggQmFuay4gUGluIHRvIE9jdCAxOCB0byBjb21wYXJlIHdpdGggVGhvbWFzXHUyMDE5cyBsZXR0ZXIhJyxcbiAgICAgICAgICAgIHNwcml0ZUtleTogJ3NsZWV2ZV9taWRkbGUnLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29udHJhZGljdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMS1wcmVtYXR1cmUtcmVwb3J0JyxcbiAgICAgICAgZHJhd2VySW5kZXg6IDAsXG4gICAgICAgIHRpdGxlOiAnUHJlbWF0dXJlIENvbGxhcHNlIFJlcG9ydCcsXG4gICAgICAgIGRvY0lkczogWydkb2MtYS1taWQnLCAnZG9jLWItaW5uZXInXSxcbiAgICAgICAgYmxlZWREYXRlczogWydPY3QgMTQnLCAnT2N0IDE2J10sXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdDb3JyZXNwb25kZW50IFZhbmNlXHUyMDE5cyBzZWNvbmRoYW5kIGNhYmxlIChPY3QgMTQpIGNsYWltZWQgTGFudGVybiBCcmlkZ2UgaGFkIGFscmVhZHkgY29sbGFwc2VkLCB5ZXQgQ2xhcmEgQmVsbFx1MjAxOXMgZmlyc3RoYW5kIGRpYXJ5IChPY3QgMTYpIHByb3ZlcyBzaGUgY3Jvc3NlZCB0aGUgaW50YWN0IGJyaWRnZSB0d28gZGF5cyBsYXRlci4nLFxuICAgICAgICBsaXRlcmFyeUNvbmNlcHQ6ICdUZW1wb3JhbCBHYXAgJiBTZWNvbmRoYW5kIFJ1bW9yIHZzLiBGaXJzdGhhbmQgV2l0bmVzcycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyLWltcG9zc2libGUtc2F0Y2hlbCcsXG4gICAgICAgIGRyYXdlckluZGV4OiAwLFxuICAgICAgICB0aXRsZTogJ0ltcG9zc2libGUgU2F0Y2hlbCBMb2NhdGlvbicsXG4gICAgICAgIGRvY0lkczogWydkb2MtYy1taWQnLCAnZG9jLWQtb3V0ZXInXSxcbiAgICAgICAgYmxlZWREYXRlczogWydPY3QgMTgnXSxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ09uIE9jdCAxOCwgVGhvbWFzIFdyZW4gd3JvdGUgZmlyc3RoYW5kIGZyb20gdGhlIE5vcnRoIEJhbmsgaG9sZGluZyBoaXMgc2F0Y2hlbCBhbmQgY2lwaGVyIGtleVx1MjAxNGRpcmVjdGx5IGNvbnRyYWRpY3RpbmcgdGhlIFNvdXRoIERlcG90IHJlY2VpcHQgY2xhaW1pbmcgaXQgd2FzIHNlaXplZCBlbXB0eSBhY3Jvc3MgdGhlIHJ1aW5lZCByaXZlci4nLFxuICAgICAgICBsaXRlcmFyeUNvbmNlcHQ6ICdDb25mbGljdGluZyBFcGlzdG9sYXJ5IFBlcnNwZWN0aXZlcycsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAge1xuICAgIGluZGV4OiAxLFxuICAgIHJvbWFuOiAnSUknLFxuICAgIG5hbWU6ICdEcmF3ZXIgSUk6IENlbnNvcmVkIE1haWwnLFxuICAgIHN1YnRpdGxlOiAnUmVkYWN0ZWQgQWxpYmlzICYgQnVybmVkIFBvdWNoZXMnLFxuICAgIGNhbGVuZGFyRGF0ZXM6IFsnT2N0IDE1JywgJ09jdCAxNycsICdPY3QgMTknLCAnT2N0IDIxJ10sXG4gICAgc3RhY2tzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3RhY2stZScsXG4gICAgICAgIGNvZGU6ICdGSUxFIEUtMDInLFxuICAgICAgICBkcmF3ZXJJbmRleDogMSxcbiAgICAgICAgZ3JpZENvbDogMCxcbiAgICAgICAgZ3JpZFJvdzogMCxcbiAgICAgICAgZG9jczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZG9jLWUtb3V0ZXInLFxuICAgICAgICAgICAgc3RhY2tJZDogJ3N0YWNrLWUnLFxuICAgICAgICAgICAgZHJhd2VySW5kZXg6IDEsXG4gICAgICAgICAgICBsYXllcjogJ291dGVyJyxcbiAgICAgICAgICAgIGxheWVyTGFiZWw6ICdPdXRlciBGcmFtZSBcdTAwQjcgQ2Vuc29yIFNsaXAnLFxuICAgICAgICAgICAgdGl0bGU6ICdQb3N0YWwgQ2Vuc29yIENvdmVyJyxcbiAgICAgICAgICAgIG5hcnJhdG9yOiAnT2ZmaWNlIG9mIFBvc3RhbCBSZXZpZXcnLFxuICAgICAgICAgICAgZGF0ZUxhYmVsOiAnT2N0IDE5LCAxOTQzJyxcbiAgICAgICAgICAgIGNhbGVuZGFyRGF0ZTogJ09jdCAxOScsXG4gICAgICAgICAgICByZWxpYWJpbGl0eTogJ3RoaXJkaGFuZCcsXG4gICAgICAgICAgICBleGNlcnB0SHRtbDpcbiAgICAgICAgICAgICAgJ1x1MjAxQ1JvdXRpbmUgaG9zcGl0YWwgY29ycmVzcG9uZGVuY2UgY2xlYXJlZCBvbiBPY3QgMTkgd2l0aCBtaW5vciB3ZWF0aGVyIHJlZGFjdGlvbnMuIENvbnRhaW5zIG5vIHRhY3RpY2FsIHRlc3RpbW9ueS5cdTIwMUQnLFxuICAgICAgICAgICAgZnJhbWluZ05vdGU6XG4gICAgICAgICAgICAgICdJbnN0aXR1dGlvbmFsIG91dGVyIGZyYW1lIG1pbmltaXppbmcgd2hhdCBsaWVzIHVuZGVybmVhdGguIFBlZWwgdGhlIHNsZWV2ZSB0byByZWFkIHRoZSBkb2N0b3JcdTIwMTlzIGxldHRlci4nLFxuICAgICAgICAgICAgc3ByaXRlS2V5OiAnc2xlZXZlX291dGVyJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZG9jLWUtbWlkJyxcbiAgICAgICAgICAgIHN0YWNrSWQ6ICdzdGFjay1lJyxcbiAgICAgICAgICAgIGRyYXdlckluZGV4OiAxLFxuICAgICAgICAgICAgbGF5ZXI6ICdtaWRkbGUnLFxuICAgICAgICAgICAgbGF5ZXJMYWJlbDogJ01pZGRsZSBGcmFtZSBcdTAwQjcgSG9zcGl0YWwgTGV0dGVyJyxcbiAgICAgICAgICAgIHRpdGxlOiAnRHIuIExpbmRxdmlzdFx1MjAxOXMgTm90ZScsXG4gICAgICAgICAgICBuYXJyYXRvcjogJ0RyLiBFLiBMaW5kcXZpc3QsIEZpZWxkIFdhcmQnLFxuICAgICAgICAgICAgZGF0ZUxhYmVsOiAnT2N0IDE3LCAxOTQzJyxcbiAgICAgICAgICAgIGNhbGVuZGFyRGF0ZTogJ09jdCAxNycsXG4gICAgICAgICAgICByZWxpYWJpbGl0eTogJ3NlY29uZGhhbmQnLFxuICAgICAgICAgICAgZXhjZXJwdEh0bWw6XG4gICAgICAgICAgICAgICdcdTIwMUM8bWFyaz5PY3QgMTc8L21hcms+OiBUcmVhdGVkIENvdXJpZXIgQ2xhcmEgQmVsbCBmb3Igcml2ZXIgaHlwb3RoZXJtaWEuIFNoZSB3aGlzcGVyZWQgdGhhdCA8bWFyaz5MdC4gQnJhbXdlbGwgd2lyZWQgdGhlIGJyaWRnZSBjaGFyZ2VzPC9tYXJrPi5cdTIwMUQnLFxuICAgICAgICAgICAgZnJhbWluZ05vdGU6XG4gICAgICAgICAgICAgICdTZWNvbmRoYW5kIG1lZGljYWwgcmVwb3J0IGNvcnJvYm9yYXRpbmcgYW4gYWN0aXZlIHNhYm90YWdlIG9uIE9jdCAxNy4nLFxuICAgICAgICAgICAgc3ByaXRlS2V5OiAnc2xlZXZlX21pZGRsZScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3RhY2stZicsXG4gICAgICAgIGNvZGU6ICdGSUxFIEYtMDInLFxuICAgICAgICBkcmF3ZXJJbmRleDogMSxcbiAgICAgICAgZ3JpZENvbDogMSxcbiAgICAgICAgZ3JpZFJvdzogMCxcbiAgICAgICAgZG9jczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZG9jLWYtb3V0ZXInLFxuICAgICAgICAgICAgc3RhY2tJZDogJ3N0YWNrLWYnLFxuICAgICAgICAgICAgZHJhd2VySW5kZXg6IDEsXG4gICAgICAgICAgICBsYXllcjogJ291dGVyJyxcbiAgICAgICAgICAgIGxheWVyTGFiZWw6ICdPdXRlciBGcmFtZSBcdTAwQjcgQ29tbWFuZCBJbnF1aXJ5JyxcbiAgICAgICAgICAgIHRpdGxlOiAnQnJhbXdlbGxcdTIwMTlzIEZldmVyIEFsaWJpJyxcbiAgICAgICAgICAgIG5hcnJhdG9yOiAnTWFqLiBTdGVybGluZywgSW5xdWlyeSBCb2FyZCcsXG4gICAgICAgICAgICBkYXRlTGFiZWw6ICdPY3QgMjEsIDE5NDMnLFxuICAgICAgICAgICAgY2FsZW5kYXJEYXRlOiAnT2N0IDIxJyxcbiAgICAgICAgICAgIHJlbGlhYmlsaXR5OiAnc2Vjb25kaGFuZCcsXG4gICAgICAgICAgICBleGNlcnB0SHRtbDpcbiAgICAgICAgICAgICAgJ1x1MjAxQ0lucXVpcnkgRmluZGluZyAoPG1hcms+T2N0IDIxPC9tYXJrPik6IDxtYXJrPkx0LiBCcmFtd2VsbCB3YXMgY29uZmluZWQgdG8gcXVhcnRlcnMgd2l0aCBmZXZlciBmcm9tIE9jdCAxNSB0byBPY3QgMTk8L21hcms+IGFuZCBuZXZlciBzZXQgZm9vdCBuZWFyIExhbnRlcm4gQnJpZGdlLlx1MjAxRCcsXG4gICAgICAgICAgICBmcmFtaW5nTm90ZTpcbiAgICAgICAgICAgICAgJ1NlY29uZGhhbmQgaW5zdGl0dXRpb25hbCBhbGliaSEgUGluIHRvIE9jdCAyMSBBTkQgcGVlbCB0aGUgc2xlZXZlIHRvIGluc3BlY3QgdGhlIHNlbnRyeVx1MjAxOXMgdG9ybiBsb2dib29rIHVuZGVybmVhdGguJyxcbiAgICAgICAgICAgIHNwcml0ZUtleTogJ3NsZWV2ZV9vdXRlcicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2RvYy1mLWlubmVyJyxcbiAgICAgICAgICAgIHN0YWNrSWQ6ICdzdGFjay1mJyxcbiAgICAgICAgICAgIGRyYXdlckluZGV4OiAxLFxuICAgICAgICAgICAgbGF5ZXI6ICdpbm5lcicsXG4gICAgICAgICAgICBsYXllckxhYmVsOiAnSW5uZXIgVGFsZSBcdTAwQjcgVG9ybiBTZW50cnkgTG9nJyxcbiAgICAgICAgICAgIHRpdGxlOiAnUHZ0LiBTb2xpc1x1MjAxOXMgV2F0Y2ggTG9nJyxcbiAgICAgICAgICAgIG5hcnJhdG9yOiAnUHZ0LiBLLiBTb2xpcywgTm9ydGggR2F0ZScsXG4gICAgICAgICAgICBkYXRlTGFiZWw6ICdPY3QgMTcsIDE5NDMnLFxuICAgICAgICAgICAgY2FsZW5kYXJEYXRlOiAnT2N0IDE3JyxcbiAgICAgICAgICAgIHJlbGlhYmlsaXR5OiAnZmlyc3RoYW5kJyxcbiAgICAgICAgICAgIGV4Y2VycHRIdG1sOlxuICAgICAgICAgICAgICAnXHUyMDFDPG1hcms+T2N0IDE3LCAwMToxNTwvbWFyaz46IEFkbWl0dGVkIDxtYXJrPkx0LiBCcmFtd2VsbCBvbnRvIExhbnRlcm4gQnJpZGdlPC9tYXJrPiBjYXJyeWluZyB0d28gYnJhc3MgZGV0b25hdG9yIGNyYXRlcy4gQnJpZGdlIGV4cGxvZGVkIGZvcnR5IG1pbnV0ZXMgbGF0ZXIuXHUyMDFEJyxcbiAgICAgICAgICAgIGZyYW1pbmdOb3RlOlxuICAgICAgICAgICAgICAnRmlyc3RoYW5kIGV5ZXdpdG5lc3MgbG9nISBQaW4gdG8gT2N0IDE3IGFsb25nc2lkZSB0aGUgT2N0IDIxIENvbW1hbmQgSW5xdWlyeSB0byBzaGF0dGVyIEJyYW13ZWxsXHUyMDE5cyBhbGliaS4nLFxuICAgICAgICAgICAgc3ByaXRlS2V5OiAnc2xlZXZlX2lubmVyJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdGFjay1nJyxcbiAgICAgICAgY29kZTogJ0ZJTEUgRy0wMicsXG4gICAgICAgIGRyYXdlckluZGV4OiAxLFxuICAgICAgICBncmlkQ29sOiAyLFxuICAgICAgICBncmlkUm93OiAwLFxuICAgICAgICBkb2NzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdkb2MtZy1vdXRlcicsXG4gICAgICAgICAgICBzdGFja0lkOiAnc3RhY2stZycsXG4gICAgICAgICAgICBkcmF3ZXJJbmRleDogMSxcbiAgICAgICAgICAgIGxheWVyOiAnb3V0ZXInLFxuICAgICAgICAgICAgbGF5ZXJMYWJlbDogJ091dGVyIEZyYW1lIFx1MDBCNyBNYXJnaW4gTm90ZScsXG4gICAgICAgICAgICB0aXRsZTogJ0FyY2hpdmlzdFx1MjAxOXMgR2FwIE5vdGUnLFxuICAgICAgICAgICAgbmFycmF0b3I6ICdWLiBNZXJjZXIsIEFyY2hpdmlzdCcsXG4gICAgICAgICAgICBkYXRlTGFiZWw6ICdPY3QgMTUgKE1hcmdpbiBOb3RlKScsXG4gICAgICAgICAgICBjYWxlbmRhckRhdGU6ICdPY3QgMTUnLFxuICAgICAgICAgICAgcmVsaWFiaWxpdHk6ICd0aGlyZGhhbmQnLFxuICAgICAgICAgICAgZXhjZXJwdEh0bWw6XG4gICAgICAgICAgICAgICdcdTIwMUNSZWFkZXJcdTIwMTlzIE5vdGU6IFRoZSBmb3VyLWRheSBzaWxlbmNlIGluIHRoZSBjb3JyZXNwb25kZW5jZSBtZXJlbHkgcmVmbGVjdHMgPG1hcms+cm91dGluZSBhdXR1bW4gcmFpbiBkZWxheXM8L21hcms+IG9uIHRoZSBwb3N0YWwgdHJhaW4uXHUyMDFEJyxcbiAgICAgICAgICAgIGZyYW1pbmdOb3RlOlxuICAgICAgICAgICAgICAnTWVyY2VyIHRyaWVzIHRvIGV4cGxhaW4gYXdheSBhbiBlcGlzdG9sYXJ5IGdhcCBhcyBtZXJlIHdlYXRoZXIuIFBlZWwgdGhlIHNsZWV2ZSB0byB1bmNvdmVyIHRoZSB0ZWxlZ3JhcGhlclx1MjAxOXMgd2lyZS4nLFxuICAgICAgICAgICAgc3ByaXRlS2V5OiAnc2xlZXZlX291dGVyJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZG9jLWctbWlkJyxcbiAgICAgICAgICAgIHN0YWNrSWQ6ICdzdGFjay1nJyxcbiAgICAgICAgICAgIGRyYXdlckluZGV4OiAxLFxuICAgICAgICAgICAgbGF5ZXI6ICdtaWRkbGUnLFxuICAgICAgICAgICAgbGF5ZXJMYWJlbDogJ01pZGRsZSBGcmFtZSBcdTAwQjcgVW5zZW50IFRlbGVncmFtJyxcbiAgICAgICAgICAgIHRpdGxlOiAnVGVsZWdyYXBoZXIgU2F0b1x1MjAxOXMgV2lyZScsXG4gICAgICAgICAgICBuYXJyYXRvcjogJ00uIFNhdG8sIFJhaWwgVGVsZWdyYXBoZXInLFxuICAgICAgICAgICAgZGF0ZUxhYmVsOiAnT2N0IDE5LCAxOTQzJyxcbiAgICAgICAgICAgIGNhbGVuZGFyRGF0ZTogJ09jdCAxOScsXG4gICAgICAgICAgICByZWxpYWJpbGl0eTogJ2ZpcnN0aGFuZCcsXG4gICAgICAgICAgICBleGNlcnB0SHRtbDpcbiAgICAgICAgICAgICAgJ1x1MjAxQzxtYXJrPk9jdCAxOSwgMDQ6MDA8L21hcms+OiBNYWlsIHRyYWluIGFycml2ZWQgZW1wdHlcdTIwMTQ8bWFyaz5wb3VjaGVzIHdlcmUgYnVybmVkIGF0IHRoZSBkZXBvdDwvbWFyaz4gYnkgYW4gb2ZmaWNlciB3ZWFyaW5nIGEgPG1hcms+YnJhc3Mgc2lnbmV0IHJpbmc8L21hcms+Llx1MjAxRCcsXG4gICAgICAgICAgICBmcmFtaW5nTm90ZTpcbiAgICAgICAgICAgICAgJ0ZpcnN0aGFuZCB3aXRuZXNzIHRvIGRlbGliZXJhdGUgbWFpbCBkZXN0cnVjdGlvbiBvbiBPY3QgMTkuIFBpbiB0byBPY3QgMTkgb24gdGhlIFRpbWVsaW5lLicsXG4gICAgICAgICAgICBzcHJpdGVLZXk6ICdzbGVldmVfbWlkZGxlJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdGFjay1oJyxcbiAgICAgICAgY29kZTogJ0ZJTEUgSC0wMicsXG4gICAgICAgIGRyYXdlckluZGV4OiAxLFxuICAgICAgICBncmlkQ29sOiAzLFxuICAgICAgICBncmlkUm93OiAwLFxuICAgICAgICBkb2NzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdkb2MtaC1pbm5lcicsXG4gICAgICAgICAgICBzdGFja0lkOiAnc3RhY2staCcsXG4gICAgICAgICAgICBkcmF3ZXJJbmRleDogMSxcbiAgICAgICAgICAgIGxheWVyOiAnaW5uZXInLFxuICAgICAgICAgICAgbGF5ZXJMYWJlbDogJ0lubmVyIFRhbGUgXHUwMEI3IENpcGhlciBTY3JhcCcsXG4gICAgICAgICAgICB0aXRsZTogJ0NsYXJhXHUyMDE5cyBDaXBoZXIgTWFyZ2luJyxcbiAgICAgICAgICAgIG5hcnJhdG9yOiAnQ2xhcmEgQmVsbCAoSGlkZGVuIE1hcmdpbiknLFxuICAgICAgICAgICAgZGF0ZUxhYmVsOiAnT2N0IDIxLCAxOTQzJyxcbiAgICAgICAgICAgIGNhbGVuZGFyRGF0ZTogJ09jdCAyMScsXG4gICAgICAgICAgICByZWxpYWJpbGl0eTogJ2ZpcnN0aGFuZCcsXG4gICAgICAgICAgICBleGNlcnB0SHRtbDpcbiAgICAgICAgICAgICAgJ1x1MjAxQzxtYXJrPk9jdCAyMTwvbWFyaz46IFRoZXJlIHdhcyBubyByYWluIGRlbGF5XHUyMDE0PG1hcms+T2N0IDE5XHUyMDE5cyBidXJuZWQgcG91Y2ggaGVsZCBUaG9tYXNcdTIwMTlzIHRydWUgbWFwPC9tYXJrPiwgYW5kIHRoZSBhcmNoaXZpc3Qgd2hvIGJvdW5kIHRoaXMgYm94IHdvcmUgdGhhdCBleGFjdCA8bWFyaz5icmFzcyBzaWduZXQ8L21hcms+Llx1MjAxRCcsXG4gICAgICAgICAgICBmcmFtaW5nTm90ZTpcbiAgICAgICAgICAgICAgJ0ZpcnN0aGFuZCBjaXBoZXIgbm90ZSBsaW5raW5nIHRoZSBidXJuZWQgT2N0IDE5IG1haWwgdG8gdGhlIE91dGVyIEZyYW1lIG5hcnJhdG9yISBQaW4gdG8gT2N0IDIxIGFsb25nc2lkZSBTYXRvXHUyMDE5cyBPY3QgMTkgd2lyZS4nLFxuICAgICAgICAgICAgc3ByaXRlS2V5OiAnc2xlZXZlX2lubmVyJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNvbnRyYWRpY3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzMtYWxpYmktY29sbGFwc2UnLFxuICAgICAgICBkcmF3ZXJJbmRleDogMSxcbiAgICAgICAgdGl0bGU6ICdCcmFtd2VsbFx1MjAxOXMgQWxpYmkgU2hhdHRlcmVkJyxcbiAgICAgICAgZG9jSWRzOiBbJ2RvYy1mLW91dGVyJywgJ2RvYy1mLWlubmVyJ10sXG4gICAgICAgIGJsZWVkRGF0ZXM6IFsnT2N0IDE3JywgJ09jdCAyMSddLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnVGhlIENvbW1hbmQgSW5xdWlyeSAoT2N0IDIxKSBzaGllbGRlZCBMdC4gQnJhbXdlbGwgd2l0aCBhIHNlY29uZGhhbmQgZmV2ZXIgYWxpYmksIGJ1dCBQdnQuIFNvbGlzXHUyMDE5cyBmaXJzdGhhbmQgc2VudHJ5IGxvZyAoT2N0IDE3KSBwcm92ZXMgQnJhbXdlbGwgY2FycmllZCBkZXRvbmF0b3IgY3JhdGVzIG9udG8gdGhlIGJyaWRnZSByaWdodCBiZWZvcmUgdGhlIGJsYXN0LicsXG4gICAgICAgIGxpdGVyYXJ5Q29uY2VwdDogJ09mZmljaWFsIEZyYW1pbmcgU2hpZWxkIHZzLiBGaXJzdGhhbmQgUHJpbWFyeSBSZWNvcmQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNC1idXJuZWQtcG91Y2gnLFxuICAgICAgICBkcmF3ZXJJbmRleDogMSxcbiAgICAgICAgdGl0bGU6ICdNYW51ZmFjdHVyZWQgRXBpc3RvbGFyeSBTaWxlbmNlJyxcbiAgICAgICAgZG9jSWRzOiBbJ2RvYy1nLW1pZCcsICdkb2MtaC1pbm5lciddLFxuICAgICAgICBibGVlZERhdGVzOiBbJ09jdCAxOScsICdPY3QgMjEnXSxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ0FyY2hpdmlzdCBNZXJjZXIgYmxhbWVkIHRoZSBtaXNzaW5nIGxldHRlcnMgb24gYXV0dW1uIHJhaW4sIHlldCBTYXRvXHUyMDE5cyB3aXJlIChPY3QgMTkpIGFuZCBDbGFyYVx1MjAxOXMgY2lwaGVyIG5vdGUgKE9jdCAyMSkgcHJvdmUgdGhlIG1haWwgcG91Y2ggd2FzIGRlbGliZXJhdGVseSBidXJuZWQgYnkgdGhlIG1hbiB3aXRoIHRoZSBicmFzcyBzaWduZXRcdTIwMTRNZXJjZXIgaGltc2VsZi4nLFxuICAgICAgICBsaXRlcmFyeUNvbmNlcHQ6ICdFcGlzdG9sYXJ5IEdhcHMgYXMgRGVsaWJlcmF0ZSBTdXBwcmVzc2lvbicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAge1xuICAgIGluZGV4OiAyLFxuICAgIHJvbWFuOiAnSUlJJyxcbiAgICBuYW1lOiAnRHJhd2VyIElJSTogSW5uZXJtb3N0IFZhdWx0JyxcbiAgICBzdWJ0aXRsZTogJ1VubWFza2luZyB0aGUgT3V0ZXIgRnJhbWUgTmFycmF0b3InLFxuICAgIGNhbGVuZGFyRGF0ZXM6IFsnT2N0IDE2JywgJ09jdCAxOCcsICdPY3QgMjAnLCAnT2N0IDIyJ10sXG4gICAgc3RhY2tzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3RhY2staScsXG4gICAgICAgIGNvZGU6ICdGSUxFIEktMDMnLFxuICAgICAgICBkcmF3ZXJJbmRleDogMixcbiAgICAgICAgZ3JpZENvbDogMSxcbiAgICAgICAgZ3JpZFJvdzogMCxcbiAgICAgICAgZG9jczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZG9jLWktb3V0ZXInLFxuICAgICAgICAgICAgc3RhY2tJZDogJ3N0YWNrLWknLFxuICAgICAgICAgICAgZHJhd2VySW5kZXg6IDIsXG4gICAgICAgICAgICBsYXllcjogJ291dGVyJyxcbiAgICAgICAgICAgIGxheWVyTGFiZWw6ICdPdXRlciBGcmFtZSBcdTAwQjcgRGVkaWNhdGlvbicsXG4gICAgICAgICAgICB0aXRsZTogJ01lcmNlclx1MjAxOXMgSW1wYXJ0aWFsIE9hdGgnLFxuICAgICAgICAgICAgbmFycmF0b3I6ICdWLiBNZXJjZXIsIFNlbmlvciBBcmNoaXZpc3QnLFxuICAgICAgICAgICAgZGF0ZUxhYmVsOiAnT2N0IDE4IChCb3VuZCAxOTQ2KScsXG4gICAgICAgICAgICBjYWxlbmRhckRhdGU6ICdPY3QgMTgnLFxuICAgICAgICAgICAgcmVsaWFiaWxpdHk6ICdmaXJzdGhhbmQnLFxuICAgICAgICAgICAgZXhjZXJwdEh0bWw6XG4gICAgICAgICAgICAgICdcdTIwMUM8bWFyaz5BcyBhbiBpbXBhcnRpYWwgaGlzdG9yaWFuIHdobyBmaXJzdCBhcnJpdmVkIGluIFNlY3RvciA0IGluIDE5NDU8L21hcms+LCBJIGFzc2VtYmxlIHRoZXNlIHdhcnRpbWUgZnJhZ21lbnRzIHdpdGhvdXQgcGVyc29uYWwgc3Rha2Ugb3IgYmlhcy5cdTIwMUQnLFxuICAgICAgICAgICAgZnJhbWluZ05vdGU6XG4gICAgICAgICAgICAgICdUaGUgb3V0ZXJtb3N0IG5hcnJhdG9yIGNsYWltcyBjb21wbGV0ZSBkZXRhY2htZW50LiBQaW4gdG8gT2N0IDE4IEFORCBwZWVsIHRoZSB2ZWxsdW0gc2xlZXZlIHRvIGluc3BlY3QgdGhlIHNpZ25lZCBvcmRlciBiZW5lYXRoIScsXG4gICAgICAgICAgICBzcHJpdGVLZXk6ICdzbGVldmVfb3V0ZXInLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdkb2MtaS1pbm5lcicsXG4gICAgICAgICAgICBzdGFja0lkOiAnc3RhY2staScsXG4gICAgICAgICAgICBkcmF3ZXJJbmRleDogMixcbiAgICAgICAgICAgIGxheWVyOiAnaW5uZXInLFxuICAgICAgICAgICAgbGF5ZXJMYWJlbDogJ0lubmVyIFRhbGUgXHUwMEI3IFNpZ25lZCBPcmRlcicsXG4gICAgICAgICAgICB0aXRsZTogJ0RlbW9saXRpb24gUmVxdWlzaXRpb24nLFxuICAgICAgICAgICAgbmFycmF0b3I6ICdTaWduZWQ6IENhcHQuIFYuIE1lcmNlcicsXG4gICAgICAgICAgICBkYXRlTGFiZWw6ICdPY3QgMTYsIDE5NDMnLFxuICAgICAgICAgICAgY2FsZW5kYXJEYXRlOiAnT2N0IDE2JyxcbiAgICAgICAgICAgIHJlbGlhYmlsaXR5OiAnZmlyc3RoYW5kJyxcbiAgICAgICAgICAgIGV4Y2VycHRIdG1sOlxuICAgICAgICAgICAgICAnXHUyMDFDPG1hcms+T2N0IDE2LCAyMjowMDwvbWFyaz46IFRyYW5zZmVyIGJyYXNzIHNpZ25ldCBhbmQgYnJpZGdlIGRlbW9saXRpb24gc2NoZWR1bGUgdG8gTHQuIEJyYW13ZWxsLiBMZWF2ZSBubyBjb3VyaWVyIGFsaXZlIG9uIHRoZSBzcGFuLiBcdTIwMTQgPG1hcms+Q2FwdC4gVi4gTWVyY2VyLCBTZWN0b3IgNDwvbWFyaz4uXHUyMDFEJyxcbiAgICAgICAgICAgIGZyYW1pbmdOb3RlOlxuICAgICAgICAgICAgICAnRGFtbmluZyBmaXJzdGhhbmQgc2lnbmF0dXJlISBQaW4gdG8gT2N0IDE2IGFsb25nc2lkZSBNZXJjZXJcdTIwMTlzIEltcGFydGlhbCBPYXRoIChPY3QgMTgpIHRvIHVubWFzayB0aGUgZnJhbWUgbmFycmF0b3IuJyxcbiAgICAgICAgICAgIHNwcml0ZUtleTogJ3NsZWV2ZV9pbm5lcicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3RhY2staicsXG4gICAgICAgIGNvZGU6ICdGSUxFIEotMDMnLFxuICAgICAgICBkcmF3ZXJJbmRleDogMixcbiAgICAgICAgZ3JpZENvbDogMixcbiAgICAgICAgZ3JpZFJvdzogMCxcbiAgICAgICAgZG9jczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZG9jLWotb3V0ZXInLFxuICAgICAgICAgICAgc3RhY2tJZDogJ3N0YWNrLWonLFxuICAgICAgICAgICAgZHJhd2VySW5kZXg6IDIsXG4gICAgICAgICAgICBsYXllcjogJ291dGVyJyxcbiAgICAgICAgICAgIGxheWVyTGFiZWw6ICdPdXRlciBGcmFtZSBcdTAwQjcgVHJpYnVuYWwgVmVyZGljdCcsXG4gICAgICAgICAgICB0aXRsZTogJ1NlYWxlZCBUcmlidW5hbCBDbG9zdXJlJyxcbiAgICAgICAgICAgIG5hcnJhdG9yOiAnU2VjdG9yIDQgVHJpYnVuYWwgQ2xlcmsnLFxuICAgICAgICAgICAgZGF0ZUxhYmVsOiAnT2N0IDIyLCAxOTQzJyxcbiAgICAgICAgICAgIGNhbGVuZGFyRGF0ZTogJ09jdCAyMicsXG4gICAgICAgICAgICByZWxpYWJpbGl0eTogJ3RoaXJkaGFuZCcsXG4gICAgICAgICAgICBleGNlcnB0SHRtbDpcbiAgICAgICAgICAgICAgJ1x1MjAxQzxtYXJrPk9jdCAyMiBWZXJkaWN0PC9tYXJrPjogQ2FzZSBjbG9zZWQuIENvdXJpZXJzIENsYXJhIEJlbGwgYW5kIFRob21hcyBXcmVuIHBlcmlzaGVkIGluIGVuZW15IHNhYm90YWdlOyB2YXVsdCBzZWFsZWQgaW4gcGVycGV0dWl0eS5cdTIwMUQnLFxuICAgICAgICAgICAgZnJhbWluZ05vdGU6XG4gICAgICAgICAgICAgICdUaGUgZmluYWwgaW5zdGl0dXRpb25hbCBjb3Zlci11cC4gUGluIHRvIE9jdCAyMiBBTkQgcGVlbCB0aGUgc2xlZXZlIHRvIHJlYWQgdGhlIGlubmVybW9zdCBoaWRkZW4gY29uZmVzc2lvbi4nLFxuICAgICAgICAgICAgc3ByaXRlS2V5OiAnc2xlZXZlX291dGVyJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZG9jLWotaW5uZXInLFxuICAgICAgICAgICAgc3RhY2tJZDogJ3N0YWNrLWonLFxuICAgICAgICAgICAgZHJhd2VySW5kZXg6IDIsXG4gICAgICAgICAgICBsYXllcjogJ2lubmVyJyxcbiAgICAgICAgICAgIGxheWVyTGFiZWw6ICdJbm5lcm1vc3QgVGFsZSBcdTAwQjcgSm9pbnQgQ29uZmVzc2lvbicsXG4gICAgICAgICAgICB0aXRsZTogJ1RoZSBNaWxsIENlbGxhciBUZXN0YW1lbnQnLFxuICAgICAgICAgICAgbmFycmF0b3I6ICdDbGFyYSBCZWxsICYgVGhvbWFzIFdyZW4nLFxuICAgICAgICAgICAgZGF0ZUxhYmVsOiAnT2N0IDIwLCAxOTQzJyxcbiAgICAgICAgICAgIGNhbGVuZGFyRGF0ZTogJ09jdCAyMCcsXG4gICAgICAgICAgICByZWxpYWJpbGl0eTogJ2ZpcnN0aGFuZCcsXG4gICAgICAgICAgICBleGNlcnB0SHRtbDpcbiAgICAgICAgICAgICAgJ1x1MjAxQzxtYXJrPk9jdCAyMCwgTWlsbCBDZWxsYXI8L21hcms+OiA8bWFyaz5Cb3RoIGNvdXJpZXJzIHN1cnZpdmVkLjwvbWFyaz4gTWVyY2VyIGJsZXcgTGFudGVybiBCcmlkZ2UgdG8gZXJhc2UgaGlzIHN0b2xlbiBnb2xkIHNoaXBtZW50XHUyMDE0YW5kIGJ1aWx0IHRoaXMgbmVzdGVkIGFyY2hpdmUgdG8gYnVyeSB1cy5cdTIwMUQnLFxuICAgICAgICAgICAgZnJhbWluZ05vdGU6XG4gICAgICAgICAgICAgICdUaGUgaW5uZXJtb3N0IHRydXRoISBQaW4gdG8gT2N0IDIwIGFsb25nc2lkZSB0aGUgT2N0IDIyIFRyaWJ1bmFsIENsb3N1cmUgdG8gc2hhdHRlciB0aGUgZW50aXJlIG5lc3RlZCBhcmNoaXZlLicsXG4gICAgICAgICAgICBzcHJpdGVLZXk6ICdzbGVldmVfaW5uZXInLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29udHJhZGljdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNS11bnJlbGlhYmxlLWFyY2hpdmlzdCcsXG4gICAgICAgIGRyYXdlckluZGV4OiAyLFxuICAgICAgICB0aXRsZTogJ1RoZSBVbnJlbGlhYmxlIEZyYW1lIE5hcnJhdG9yJyxcbiAgICAgICAgZG9jSWRzOiBbJ2RvYy1pLW91dGVyJywgJ2RvYy1pLWlubmVyJ10sXG4gICAgICAgIGJsZWVkRGF0ZXM6IFsnT2N0IDE2JywgJ09jdCAxOCddLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnVi4gTWVyY2VyIGZyYW1lZCB0aGUgZW50aXJlIGFyY2hpdmUgYXMgYW4gaW1wYXJ0aWFsIGhpc3RvcmlhbiBhcnJpdmluZyBpbiAxOTQ1LCB5ZXQgaGlzIG93biBzaWduZWQgT2N0IDE2IHJlcXVpc2l0aW9uIHByb3ZlcyBoZSB3YXMgQ2FwdC4gVi4gTWVyY2VyIGluIFNlY3RvciA0IG9yZGVyaW5nIHRoZSBicmlkZ2VcdTIwMTlzIGRlbW9saXRpb24uJyxcbiAgICAgICAgbGl0ZXJhcnlDb25jZXB0OiAnVW5yZWxpYWJsZSBPdXRlciBGcmFtZSBOYXJyYXRvcicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2M2LWlubmVybW9zdC10cnV0aCcsXG4gICAgICAgIGRyYXdlckluZGV4OiAyLFxuICAgICAgICB0aXRsZTogJ1RoZSBCdXJpZWQgSW5uZXJtb3N0IFRhbGUnLFxuICAgICAgICBkb2NJZHM6IFsnZG9jLWotb3V0ZXInLCAnZG9jLWotaW5uZXInXSxcbiAgICAgICAgYmxlZWREYXRlczogWydPY3QgMjAnLCAnT2N0IDIyJ10sXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdUaGUgT2N0IDIyIFRyaWJ1bmFsIHNlYWxlZCB0aGUgdmF1bHQgZGVjbGFyaW5nIGJvdGggY291cmllcnMgZGVhZCwgd2hpbGUgdGhlaXIgT2N0IDIwIGpvaW50IHRlc3RhbWVudCBwcm92ZXMgdGhleSBzdXJ2aXZlZFx1MjAxNGV4cG9zaW5nIGhvdyBuZXN0ZWQgZnJhbWluZyBsYXllcnMgY2FuIHdlYXBvbml6ZSBoaXN0b3J5LicsXG4gICAgICAgIGxpdGVyYXJ5Q29uY2VwdDogJ0ZyYW1lIE5hcnJhdGl2ZSBJbnZlcnNpb24gJiBSZWNvdmVyZWQgVm9pY2UnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEFMTF9ET0NTX01BUDogUmVjb3JkPHN0cmluZywgQXJjaGl2ZURvYz4gPSB7fTtcbmZvciAoY29uc3QgZHJhd2VyIG9mIEFSQ0hJVkVfRFJBV0VSUykge1xuICBmb3IgKGNvbnN0IHN0YWNrIG9mIGRyYXdlci5zdGFja3MpIHtcbiAgICBmb3IgKGNvbnN0IGRvYyBvZiBzdGFjay5kb2NzKSB7XG4gICAgICBBTExfRE9DU19NQVBbZG9jLmlkXSA9IGRvYztcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IFRPVEFMX0NPTlRSQURJQ1RJT05TID0gQVJDSElWRV9EUkFXRVJTLnJlZHVjZShcbiAgKHN1bSwgZCkgPT4gc3VtICsgZC5jb250cmFkaWN0aW9ucy5sZW5ndGgsXG4gIDBcbik7XG4iLCAiaW1wb3J0IHsgQVJDSElWRV9EUkFXRVJTLCBBTExfRE9DU19NQVAsIFRPVEFMX0NPTlRSQURJQ1RJT05TIH0gZnJvbSAnLi4vZGF0YS9hcmNoaXZlRGF0YSc7XG5pbXBvcnQgdHlwZSB7IEFyY2hpdmVEb2MsIENvbnRyYWRpY3Rpb25EZWYsIEdhbWVTdGF0ZVNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpby9Tb3VuZE1hbmFnZXInO1xuaW1wb3J0IHR5cGUgeyBBcmNoaXZlU2NlbmUgfSBmcm9tICcuLi9nYW1lL0FyY2hpdmVTY2VuZSc7XG5cbmV4cG9ydCBjbGFzcyBBcmNoaXZlVUkge1xuICBwcml2YXRlIHNvdW5kOiBTb3VuZE1hbmFnZXI7XG4gIHByaXZhdGUgc2NlbmU6IEFyY2hpdmVTY2VuZTtcblxuICBwcml2YXRlIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIGN1cnJlbnREcmF3ZXIgPSAwO1xuICBwcml2YXRlIHVubG9ja2VkRHJhd2VycyA9IDE7XG4gIHByaXZhdGUgcGVlbGVkTGV2ZWxzOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gIHByaXZhdGUgcGlubmVkRGF0ZXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZ1tdPiA9IHt9O1xuICBwcml2YXRlIHJlc29sdmVkQ29udHJhZGljdGlvbnMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBjb25mbGljdGVkRG9jSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG5cbiAgcHJpdmF0ZSB0aW1lbGluZU9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBpbnNwZWN0ZWRTdGFja0lkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpbnNwZWN0ZWRMYXllckluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzZWxlY3RlZFRyYXlEb2NJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGVuZGluZ0RyYXdlclVubG9jazogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbnVkZ2VUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBkcmF3ZXJUYWJzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhd2VyLXRhYnMnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBodWRDb250cmFkaWN0aW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29udHJhZGljdGlvbnMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRPYmplY3RpdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW9iamVjdGl2ZS10ZXh0JykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGJ0blRpbWVsaW5lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aW1lbGluZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGluc3BlY3RNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0LW1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcGVjdENvZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcGVjdC1jb2RlJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcGVjdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3QtdGl0bGUnKSBhcyBIVE1MSGVhZGluZ0VsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcGVjdExheWVycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0LWxheWVycycpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGluc3BlY3RNZXRhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3QtbWV0YScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGluc3BlY3ROYXJyYXRvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0LW5hcnJhdG9yJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcGVjdEV4Y2VycHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcGVjdC1leGNlcnB0JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcGVjdEJpYXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcGVjdC1iaWFzJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ2xvc2VJbnNwZWN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1pbnNwZWN0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGVlbExheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wZWVsLWxheWVyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGluVGltZWxpbmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBpbi10aW1lbGluZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdGltZWxpbmVEb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbWVsaW5lLWRvY2snKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSB0aW1lbGluZURyYXdlckxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbWVsaW5lLWRyYXdlci1sYWJlbCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBjYWxlbmRhckdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FsZW5kYXItZ3JpZCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHRpbWVsaW5lVHJheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aW1lbGluZS10cmF5JykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjcmltc29uVmlnbmV0dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3JpbXNvbi12aWduZXR0ZScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHZlcmRpY3RUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2ZXJkaWN0LXRvYXN0JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdmVyZGljdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZlcmRpY3QtdGl0bGUnKSBhcyBIVE1MSGVhZGluZ0VsZW1lbnQ7XG4gIHByaXZhdGUgdmVyZGljdEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmVyZGljdC1ib2R5JykgYXMgSFRNTFBhcmFncmFwaEVsZW1lbnQ7XG4gIHByaXZhdGUgdmVyZGljdFNpbGVuY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmVyZGljdC1zaWxlbmNlJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVmVyZGljdENvbnRpbnVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12ZXJkaWN0LWNvbnRpbnVlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBudWRnZVRvYXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ251ZGdlLXRvYXN0JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1vdmVybGF5JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1jb250cmFkaWN0aW9ucycpIGFzIEhUTUxVTGlzdEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3Rvcihzb3VuZDogU291bmRNYW5hZ2VyLCBzY2VuZTogQXJjaGl2ZVNjZW5lKSB7XG4gICAgdGhpcy5zb3VuZCA9IHNvdW5kO1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMucmVzZXRBbmRTdGFydCgpKTtcblxuICAgIHRoaXMuYnRuVGltZWxpbmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zZXRUaW1lbGluZU9wZW4oIXRoaXMudGltZWxpbmVPcGVuKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNdXRlZCcgOiAnU291bmQgT24nO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5DbG9zZUluc3BlY3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZUluc3BlY3Rpb24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUGVlbExheWVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaW5zcGVjdGVkU3RhY2tJZCkge1xuICAgICAgICB0aGlzLnBlZWxTdGFjayh0aGlzLmluc3BlY3RlZFN0YWNrSWQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QaW5UaW1lbGluZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IGRvYyA9IHRoaXMuZ2V0Q3VycmVudGx5SW5zcGVjdGVkRG9jKCk7XG4gICAgICBpZiAoIWRvYykgcmV0dXJuO1xuICAgICAgdGhpcy5zZXRUaW1lbGluZU9wZW4odHJ1ZSk7XG4gICAgICB0aGlzLnBpbkRvY1RvRGF0ZShkb2MuaWQsIGRvYy5jYWxlbmRhckRhdGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5WZXJkaWN0Q29udGludWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy52ZXJkaWN0VG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy52ZXJkaWN0VG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNyaW1zb25WaWduZXR0ZS5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcblxuICAgICAgaWYgKHRoaXMucmVzb2x2ZWRDb250cmFkaWN0aW9ucy5zaXplID49IFRPVEFMX0NPTlRSQURJQ1RJT05TKSB7XG4gICAgICAgIHRoaXMuc2hvd1ZpY3RvcnkoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5wZW5kaW5nRHJhd2VyVW5sb2NrICE9PSBudWxsKSB7XG4gICAgICAgIGNvbnN0IG5leHREcmF3ZXIgPSB0aGlzLnBlbmRpbmdEcmF3ZXJVbmxvY2s7XG4gICAgICAgIHRoaXMucGVuZGluZ0RyYXdlclVubG9jayA9IG51bGw7XG4gICAgICAgIHRoaXMub3BlbkRyYXdlcihuZXh0RHJhd2VyKTtcbiAgICAgICAgdGhpcy5zaG93TnVkZ2UoYERyYXdlciAke0FSQ0hJVkVfRFJBV0VSU1tuZXh0RHJhd2VyXS5yb21hbn0gdW5sb2NrZWQgXHUyMDE0IGRlZXBlciBhcmNoaXZhbCBsYXllcnMgcmV2ZWFsZWQhYCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgKEVzY2FwZSBjbG9zZXMgc2hlZXQsIFQgdG9nZ2xlcyB0aW1lbGluZSwgRW50ZXIvU3BhY2Ugc3RhcnRzIGZyb20gdGl0bGUpXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIHRoaXMuY2xvc2VJbnNwZWN0aW9uKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICd0Jykge1xuICAgICAgICB0aGlzLnNldFRpbWVsaW5lT3BlbighdGhpcy50aW1lbGluZU9wZW4pO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydCgpO1xuICAgIHRoaXMuc291bmQucGxheURyYXdlck9wZW4oKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5zY2VuZS5zZXRQbGF5aW5nKHRydWUpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuc291bmQuaXNNdXRlZCgpID8gJ011dGVkJyA6ICdTb3VuZCBPbic7XG4gICAgdGhpcy5zZXRUaW1lbGluZU9wZW4odHJ1ZSk7XG4gICAgdGhpcy5yZW5kZXJIdWQoKTtcbiAgICB0aGlzLnJlbmRlclRpbWVsaW5lKCk7XG4gIH1cblxuICByZXNldEFuZFN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudERyYXdlciA9IDA7XG4gICAgdGhpcy51bmxvY2tlZERyYXdlcnMgPSAxO1xuICAgIHRoaXMucGVlbGVkTGV2ZWxzID0ge307XG4gICAgdGhpcy5waW5uZWREYXRlcyA9IHt9O1xuICAgIHRoaXMucmVzb2x2ZWRDb250cmFkaWN0aW9ucy5jbGVhcigpO1xuICAgIHRoaXMuY29uZmxpY3RlZERvY0lkcy5jbGVhcigpO1xuICAgIHRoaXMuaW5zcGVjdGVkU3RhY2tJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZFRyYXlEb2NJZCA9IG51bGw7XG4gICAgdGhpcy5wZW5kaW5nRHJhd2VyVW5sb2NrID0gbnVsbDtcblxuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy52ZXJkaWN0VG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy52ZXJkaWN0VG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMuY3JpbXNvblZpZ25ldHRlLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIHRoaXMuY2xvc2VJbnNwZWN0aW9uKCk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjZW5lLnNldFBsYXlpbmcodHJ1ZSk7XG4gICAgdGhpcy5zY2VuZS5zZXRTdGF0ZUZyb21Db250cm9sbGVyKHRoaXMucGVlbGVkTGV2ZWxzLCB0aGlzLmNvbmZsaWN0ZWREb2NJZHMpO1xuICAgIHRoaXMuc2NlbmUubG9hZERyYXdlcigwLCB0cnVlKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlEcmF3ZXJPcGVuKCk7XG4gICAgdGhpcy5zZXRUaW1lbGluZU9wZW4odHJ1ZSk7XG4gICAgdGhpcy5yZW5kZXJIdWQoKTtcbiAgICB0aGlzLnJlbmRlclRpbWVsaW5lKCk7XG4gIH1cblxuICBvcGVuRHJhd2VyKGRyYXdlckluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoZHJhd2VySW5kZXggPCAwIHx8IGRyYXdlckluZGV4ID49IHRoaXMudW5sb2NrZWREcmF3ZXJzKSByZXR1cm47XG4gICAgaWYgKHRoaXMuY3VycmVudERyYXdlciAhPT0gZHJhd2VySW5kZXgpIHtcbiAgICAgIHRoaXMuY3VycmVudERyYXdlciA9IGRyYXdlckluZGV4O1xuICAgICAgdGhpcy5zZWxlY3RlZFRyYXlEb2NJZCA9IG51bGw7XG4gICAgICB0aGlzLmNsb3NlSW5zcGVjdGlvbigpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5RHJhd2VyT3BlbigpO1xuICAgICAgdGhpcy5zY2VuZS5zZXRTdGF0ZUZyb21Db250cm9sbGVyKHRoaXMucGVlbGVkTGV2ZWxzLCB0aGlzLmNvbmZsaWN0ZWREb2NJZHMpO1xuICAgICAgdGhpcy5zY2VuZS5sb2FkRHJhd2VyKGRyYXdlckluZGV4LCB0cnVlKTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJIdWQoKTtcbiAgICB0aGlzLnJlbmRlclRpbWVsaW5lKCk7XG4gIH1cblxuICBzZWxlY3RTdGFjayhzdGFja0lkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGRyYXdlciA9IEFSQ0hJVkVfRFJBV0VSU1t0aGlzLmN1cnJlbnREcmF3ZXJdO1xuICAgIGNvbnN0IHN0YWNrID0gZHJhd2VyPy5zdGFja3MuZmluZCgocykgPT4gcy5pZCA9PT0gc3RhY2tJZCk7XG4gICAgaWYgKCFzdGFjaykgcmV0dXJuO1xuXG4gICAgdGhpcy5zb3VuZC5wbGF5UGVuKCk7XG4gICAgdGhpcy5pbnNwZWN0ZWRTdGFja0lkID0gc3RhY2tJZDtcbiAgICB0aGlzLmluc3BlY3RlZExheWVySW5kZXggPSBNYXRoLm1pbih0aGlzLnBlZWxlZExldmVsc1tzdGFja0lkXSA/PyAwLCBzdGFjay5kb2NzLmxlbmd0aCAtIDEpO1xuICAgIHRoaXMuc2NlbmUuc2V0U2VsZWN0ZWRTdGFjayhzdGFja0lkKTtcbiAgICB0aGlzLnJlbmRlckluc3BlY3RNb2RhbCgpO1xuICAgIHRoaXMucmVuZGVySHVkKCk7XG4gIH1cblxuICBjbG9zZUluc3BlY3Rpb24oKTogdm9pZCB7XG4gICAgdGhpcy5pbnNwZWN0ZWRTdGFja0lkID0gbnVsbDtcbiAgICB0aGlzLmluc3BlY3RNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNjZW5lLnNldFNlbGVjdGVkU3RhY2sobnVsbCk7XG4gIH1cblxuICBwZWVsU3RhY2soc3RhY2tJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgZHJhd2VyID0gQVJDSElWRV9EUkFXRVJTW3RoaXMuY3VycmVudERyYXdlcl07XG4gICAgY29uc3Qgc3RhY2sgPSBkcmF3ZXI/LnN0YWNrcy5maW5kKChzKSA9PiBzLmlkID09PSBzdGFja0lkKTtcbiAgICBpZiAoIXN0YWNrKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBjdXJyZW50TGV2ZWwgPSB0aGlzLnBlZWxlZExldmVsc1tzdGFja0lkXSA/PyAwO1xuICAgIGlmIChjdXJyZW50TGV2ZWwgPj0gc3RhY2suZG9jcy5sZW5ndGggLSAxKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBuZXh0TGV2ZWwgPSBjdXJyZW50TGV2ZWwgKyAxO1xuICAgIHRoaXMucGVlbGVkTGV2ZWxzW3N0YWNrSWRdID0gbmV4dExldmVsO1xuICAgIHRoaXMuc291bmQucGxheVBlZWwoKTtcbiAgICB0aGlzLnNjZW5lLmFuaW1hdGVQZWVsU3RhY2soc3RhY2tJZCwgbmV4dExldmVsKTtcblxuICAgIGlmICh0aGlzLmluc3BlY3RlZFN0YWNrSWQgPT09IHN0YWNrSWQpIHtcbiAgICAgIHRoaXMuaW5zcGVjdGVkTGF5ZXJJbmRleCA9IG5leHRMZXZlbDtcbiAgICAgIHRoaXMucmVuZGVySW5zcGVjdE1vZGFsKCk7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyVGltZWxpbmUoKTtcbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgIHRoaXMuc2hvd051ZGdlKGBQZWVsZWQgb3V0ZXIgc2xlZXZlOiByZXZlYWxlZCAke3N0YWNrLmRvY3NbbmV4dExldmVsXS50aXRsZX1gKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIC8qKiBDYWxsZWQgd2hlbiBwbGF5ZXIgZHJhZ3MgYSAyRCBkZXNrIHRpbGUgZG93biBvbnRvIHRoZSBUaW1lbGluZSBkb2NrICovXG4gIGhhbmRsZUNhbnZhc0Ryb3BPblRpbWVsaW5lKHN0YWNrSWQ6IHN0cmluZywgY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMudGltZWxpbmVPcGVuKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgZG9ja1JlY3QgPSB0aGlzLnRpbWVsaW5lRG9jay5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAoXG4gICAgICBjbGllbnRYIDwgZG9ja1JlY3QubGVmdCB8fFxuICAgICAgY2xpZW50WCA+IGRvY2tSZWN0LnJpZ2h0IHx8XG4gICAgICBjbGllbnRZIDwgZG9ja1JlY3QudG9wIHx8XG4gICAgICBjbGllbnRZID4gZG9ja1JlY3QuYm90dG9tXG4gICAgKSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3QgZHJhd2VyID0gQVJDSElWRV9EUkFXRVJTW3RoaXMuY3VycmVudERyYXdlcl07XG4gICAgY29uc3Qgc3RhY2sgPSBkcmF3ZXI/LnN0YWNrcy5maW5kKChzKSA9PiBzLmlkID09PSBzdGFja0lkKTtcbiAgICBpZiAoIXN0YWNrKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBsZXZlbCA9IE1hdGgubWluKHRoaXMucGVlbGVkTGV2ZWxzW3N0YWNrSWRdID8/IDAsIHN0YWNrLmRvY3MubGVuZ3RoIC0gMSk7XG4gICAgY29uc3QgYWN0aXZlRG9jID0gc3RhY2suZG9jc1tsZXZlbF07XG5cbiAgICAvLyBDaGVjayB3aGljaCBkYXRlIHNsb3QgdGhlIHBvaW50ZXIgaXMgb3ZlclxuICAgIGNvbnN0IHNsb3RFbHMgPSB0aGlzLmNhbGVuZGFyR3JpZC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLmRhdGUtc2xvdCcpO1xuICAgIGZvciAoY29uc3QgZWwgb2Ygc2xvdEVscykge1xuICAgICAgY29uc3QgciA9IGVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKGNsaWVudFggPj0gci5sZWZ0ICYmIGNsaWVudFggPD0gci5yaWdodCAmJiBjbGllbnRZID49IHIudG9wICYmIGNsaWVudFkgPD0gci5ib3R0b20pIHtcbiAgICAgICAgY29uc3QgZGF0ZUtleSA9IGVsLmRhdGFzZXQuZGF0ZTtcbiAgICAgICAgaWYgKGRhdGVLZXkpIHtcbiAgICAgICAgICByZXR1cm4gdGhpcy5waW5Eb2NUb0RhdGUoYWN0aXZlRG9jLmlkLCBkYXRlS2V5KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyb3BwZWQgZ2VuZXJhbGx5IG9uIHRpbWVsaW5lIGRvY2sgLT4gc25hcCB0byBpdHMgc3RhbXBlZCBjYWxlbmRhciBkYXRlXG4gICAgcmV0dXJuIHRoaXMucGluRG9jVG9EYXRlKGFjdGl2ZURvYy5pZCwgYWN0aXZlRG9jLmNhbGVuZGFyRGF0ZSk7XG4gIH1cblxuICBwaW5Eb2NUb0RhdGUoZG9jSWQ6IHN0cmluZywgZGF0ZUtleTogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgZG9jID0gQUxMX0RPQ1NfTUFQW2RvY0lkXTtcbiAgICBpZiAoIWRvYyB8fCBkb2MuZHJhd2VySW5kZXggIT09IHRoaXMuY3VycmVudERyYXdlcikgcmV0dXJuIGZhbHNlO1xuXG4gICAgLy8gVmFsaWRhdGUgZGF0ZSBtYXRjaGVzIHRoZSBkb2N1bWVudCdzIHN0YW1wZWQgZGF0ZVxuICAgIGlmIChkb2MuY2FsZW5kYXJEYXRlICE9PSBkYXRlS2V5KSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaG93TnVkZ2UoYENoZWNrIHRoZSBkYXRlOiBcIiR7ZG9jLnRpdGxlfVwiIGlzIHN0YW1wZWQgJHtkb2MuY2FsZW5kYXJEYXRlfSwgbm90ICR7ZGF0ZUtleX0uYCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3Qgc2xvdEtleSA9IGAke3RoaXMuY3VycmVudERyYXdlcn06JHtkYXRlS2V5fWA7XG4gICAgaWYgKCF0aGlzLnBpbm5lZERhdGVzW3Nsb3RLZXldKSB7XG4gICAgICB0aGlzLnBpbm5lZERhdGVzW3Nsb3RLZXldID0gW107XG4gICAgfVxuICAgIGlmICh0aGlzLnBpbm5lZERhdGVzW3Nsb3RLZXldLmluY2x1ZGVzKGRvY0lkKSkge1xuICAgICAgdGhpcy5zaG93TnVkZ2UoYFwiJHtkb2MudGl0bGV9XCIgaXMgYWxyZWFkeSBwaW5uZWQgdG8gJHtkYXRlS2V5fS5gKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIHRoaXMucGlubmVkRGF0ZXNbc2xvdEtleV0ucHVzaChkb2NJZCk7XG4gICAgdGhpcy5zZWxlY3RlZFRyYXlEb2NJZCA9IG51bGw7XG4gICAgdGhpcy5zb3VuZC5wbGF5UGxhY2UoKTtcblxuICAgIHRoaXMuY2hlY2tDb250cmFkaWN0aW9ucygpO1xuICAgIHRoaXMucmVuZGVyVGltZWxpbmUoKTtcbiAgICB0aGlzLnJlbmRlckluc3BlY3RNb2RhbCgpO1xuICAgIHRoaXMucmVuZGVySHVkKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrQ29udHJhZGljdGlvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgZHJhd2VyID0gQVJDSElWRV9EUkFXRVJTW3RoaXMuY3VycmVudERyYXdlcl07XG4gICAgaWYgKCFkcmF3ZXIpIHJldHVybjtcblxuICAgIGNvbnN0IGFsbFBpbm5lZEluRHJhd2VyID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgZm9yIChjb25zdCBkYXRlS2V5IG9mIGRyYXdlci5jYWxlbmRhckRhdGVzKSB7XG4gICAgICBjb25zdCBhcnIgPSB0aGlzLnBpbm5lZERhdGVzW2Ake3RoaXMuY3VycmVudERyYXdlcn06JHtkYXRlS2V5fWBdID8/IFtdO1xuICAgICAgZm9yIChjb25zdCBpZCBvZiBhcnIpIGFsbFBpbm5lZEluRHJhd2VyLmFkZChpZCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBjIG9mIGRyYXdlci5jb250cmFkaWN0aW9ucykge1xuICAgICAgaWYgKHRoaXMucmVzb2x2ZWRDb250cmFkaWN0aW9ucy5oYXMoYy5pZCkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgW2EsIGJdID0gYy5kb2NJZHM7XG4gICAgICBpZiAoYWxsUGlubmVkSW5EcmF3ZXIuaGFzKGEpICYmIGFsbFBpbm5lZEluRHJhd2VyLmhhcyhiKSkge1xuICAgICAgICB0aGlzLmV4cG9zZUNvbnRyYWRpY3Rpb24oYyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlQ29udHJhZGljdGlvbihjOiBDb250cmFkaWN0aW9uRGVmKTogdm9pZCB7XG4gICAgdGhpcy5yZXNvbHZlZENvbnRyYWRpY3Rpb25zLmFkZChjLmlkKTtcbiAgICB0aGlzLmNvbmZsaWN0ZWREb2NJZHMuYWRkKGMuZG9jSWRzWzBdKTtcbiAgICB0aGlzLmNvbmZsaWN0ZWREb2NJZHMuYWRkKGMuZG9jSWRzWzFdKTtcblxuICAgIC8vIFRyaWdnZXIgZHJhbWF0aWMgZGVhZCBzaWxlbmNlICsgY3JpbXNvbiBpbmsgYmxlZWQgb24gYm90aCBjYW52YXMgYW5kIFVJIVxuICAgIHRoaXMuc291bmQudHJpZ2dlckRlYWRTaWxlbmNlKDM0MDApO1xuICAgIHRoaXMuc2NlbmUudHJpZ2dlckNyaW1zb25CbGVlZChjLmRvY0lkcyk7XG4gICAgdGhpcy5jcmltc29uVmlnbmV0dGUuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG5cbiAgICAvLyBDaGVjayBpZiBhbGwgY29udHJhZGljdGlvbnMgaW4gdGhpcyBkcmF3ZXIgYXJlIG5vdyByZXNvbHZlZFxuICAgIGNvbnN0IGRyYXdlciA9IEFSQ0hJVkVfRFJBV0VSU1t0aGlzLmN1cnJlbnREcmF3ZXJdO1xuICAgIGNvbnN0IGRyYXdlclNvbHZlZCA9IGRyYXdlci5jb250cmFkaWN0aW9ucy5ldmVyeSgoaXRlbSkgPT5cbiAgICAgIHRoaXMucmVzb2x2ZWRDb250cmFkaWN0aW9ucy5oYXMoaXRlbS5pZClcbiAgICApO1xuICAgIGlmIChkcmF3ZXJTb2x2ZWQgJiYgdGhpcy51bmxvY2tlZERyYXdlcnMgPCBBUkNISVZFX0RSQVdFUlMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnVubG9ja2VkRHJhd2VycyA9IE1hdGgubWF4KHRoaXMudW5sb2NrZWREcmF3ZXJzLCB0aGlzLmN1cnJlbnREcmF3ZXIgKyAyKTtcbiAgICAgIHRoaXMucGVuZGluZ0RyYXdlclVubG9jayA9IHRoaXMuY3VycmVudERyYXdlciArIDE7XG4gICAgfVxuXG4gICAgdGhpcy52ZXJkaWN0VGl0bGUudGV4dENvbnRlbnQgPSBjLnRpdGxlO1xuICAgIHRoaXMudmVyZGljdEJvZHkudGV4dENvbnRlbnQgPSBjLmV4cGxhbmF0aW9uO1xuICAgIHRoaXMudmVyZGljdFNpbGVuY2UudGV4dENvbnRlbnQgPSBgRlJBTUUgQU5BTFlTSVM6ICR7Yy5saXRlcmFyeUNvbmNlcHQudG9VcHBlckNhc2UoKX0gXHUwMEI3IENMT0NLIEhBTFRFRGA7XG4gICAgdGhpcy5idG5WZXJkaWN0Q29udGludWUudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy5yZXNvbHZlZENvbnRyYWRpY3Rpb25zLnNpemUgPj0gVE9UQUxfQ09OVFJBRElDVElPTlNcbiAgICAgICAgPyAnVW5zZWFsIEZpbmFsIFRydXRoJ1xuICAgICAgICA6IHRoaXMucGVuZGluZ0RyYXdlclVubG9jayAhPT0gbnVsbFxuICAgICAgICAgID8gYFVubG9jayBEcmF3ZXIgJHtBUkNISVZFX0RSQVdFUlNbdGhpcy5wZW5kaW5nRHJhd2VyVW5sb2NrXS5yb21hbn1gXG4gICAgICAgICAgOiAnQWNrbm93bGVkZ2UgJiBDb250aW51ZSc7XG5cbiAgICB0aGlzLnZlcmRpY3RUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy52ZXJkaWN0VG9hc3QuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1ZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuc2NlbmUuc2V0UGxheWluZyhmYWxzZSk7XG4gICAgdGhpcy5jbG9zZUluc3BlY3Rpb24oKTtcbiAgICB0aGlzLnNldFRpbWVsaW5lT3BlbihmYWxzZSk7XG4gICAgdGhpcy5zb3VuZC5wbGF5RHJhd2VyT3BlbigpO1xuXG4gICAgdGhpcy52aWN0b3J5TGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGRyYXdlciBvZiBBUkNISVZFX0RSQVdFUlMpIHtcbiAgICAgIGZvciAoY29uc3QgYyBvZiBkcmF3ZXIuY29udHJhZGljdGlvbnMpIHtcbiAgICAgICAgY29uc3QgbGkgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdsaScpO1xuICAgICAgICBsaS5pbm5lckhUTUwgPSBgPHN0cm9uZz5EcmF3ZXIgJHtkcmF3ZXIucm9tYW59IFx1MjAxNCAke2MudGl0bGV9Ojwvc3Ryb25nPiAke2MubGl0ZXJhcnlDb25jZXB0fWA7XG4gICAgICAgIHRoaXMudmljdG9yeUxpc3QuYXBwZW5kQ2hpbGQobGkpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgc2V0VGltZWxpbmVPcGVuKG9wZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnRpbWVsaW5lT3BlbiA9IG9wZW47XG4gICAgdGhpcy50aW1lbGluZURvY2suY2xhc3NMaXN0LnRvZ2dsZSgnY29sbGFwc2VkJywgIW9wZW4pO1xuICAgIHRoaXMuYnRuVGltZWxpbmUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgb3Blbik7XG4gICAgdGhpcy5idG5UaW1lbGluZS50ZXh0Q29udGVudCA9IG9wZW4gPyAnSGlkZSBUaW1lbGluZScgOiAnVGltZWxpbmUnO1xuICAgIHRoaXMuc2NlbmUuc2V0VGltZWxpbmVPcGVuKG9wZW4pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50bHlJbnNwZWN0ZWREb2MoKTogQXJjaGl2ZURvYyB8IG51bGwge1xuICAgIGlmICghdGhpcy5pbnNwZWN0ZWRTdGFja0lkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBkcmF3ZXIgPSBBUkNISVZFX0RSQVdFUlNbdGhpcy5jdXJyZW50RHJhd2VyXTtcbiAgICBjb25zdCBzdGFjayA9IGRyYXdlcj8uc3RhY2tzLmZpbmQoKHMpID0+IHMuaWQgPT09IHRoaXMuaW5zcGVjdGVkU3RhY2tJZCk7XG4gICAgaWYgKCFzdGFjaykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHN0YWNrLmRvY3NbdGhpcy5pbnNwZWN0ZWRMYXllckluZGV4XSA/PyBzdGFjay5kb2NzWzBdO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJJbnNwZWN0TW9kYWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmluc3BlY3RlZFN0YWNrSWQpIHtcbiAgICAgIHRoaXMuaW5zcGVjdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBkcmF3ZXIgPSBBUkNISVZFX0RSQVdFUlNbdGhpcy5jdXJyZW50RHJhd2VyXTtcbiAgICBjb25zdCBzdGFjayA9IGRyYXdlcj8uc3RhY2tzLmZpbmQoKHMpID0+IHMuaWQgPT09IHRoaXMuaW5zcGVjdGVkU3RhY2tJZCk7XG4gICAgaWYgKCFzdGFjaykgcmV0dXJuO1xuXG4gICAgY29uc3QgbWF4VW5sb2NrZWQgPSB0aGlzLnBlZWxlZExldmVsc1tzdGFjay5pZF0gPz8gMDtcbiAgICBjb25zdCBkb2MgPSBzdGFjay5kb2NzW3RoaXMuaW5zcGVjdGVkTGF5ZXJJbmRleF0gPz8gc3RhY2suZG9jc1swXTtcbiAgICBjb25zdCBjYW5QZWVsID0gbWF4VW5sb2NrZWQgPCBzdGFjay5kb2NzLmxlbmd0aCAtIDE7XG5cbiAgICB0aGlzLmluc3BlY3RNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmluc3BlY3RDb2RlLnRleHRDb250ZW50ID0gYCR7c3RhY2suY29kZX0gXHUwMEI3ICR7ZG9jLmxheWVyTGFiZWx9YDtcbiAgICB0aGlzLmluc3BlY3RUaXRsZS50ZXh0Q29udGVudCA9IGRvYy50aXRsZTtcblxuICAgIC8vIExheWVyIGJyZWFkY3J1bWIgdGFic1xuICAgIHRoaXMuaW5zcGVjdExheWVycy5pbm5lckhUTUwgPSAnJztcbiAgICBzdGFjay5kb2NzLmZvckVhY2goKGQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2hpcC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IGlkeCA8PSBtYXhVbmxvY2tlZDtcbiAgICAgIGNoaXAuY2xhc3NOYW1lID0gYGxheWVyLWNoaXAgJHtpZHggPT09IHRoaXMuaW5zcGVjdGVkTGF5ZXJJbmRleCA/ICdhY3RpdmUnIDogJyd9ICR7dW5sb2NrZWQgPyAnJyA6ICdsb2NrZWQnfWA7XG4gICAgICBjaGlwLnRleHRDb250ZW50ID0gdW5sb2NrZWRcbiAgICAgICAgPyBgJHtpZHggKyAxfS4gJHtkLmxheWVyLnRvVXBwZXJDYXNlKCl9YFxuICAgICAgICA6IGAke2lkeCArIDF9LiBTRUFMRURgO1xuICAgICAgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgIGNoaXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgICAgICB0aGlzLmluc3BlY3RlZExheWVySW5kZXggPSBpZHg7XG4gICAgICAgICAgdGhpcy5yZW5kZXJJbnNwZWN0TW9kYWwoKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLmluc3BlY3RMYXllcnMuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgfSk7XG5cbiAgICAvLyBNZXRhIGJhZGdlc1xuICAgIGNvbnN0IHJlbExhYmVsID1cbiAgICAgIGRvYy5yZWxpYWJpbGl0eSA9PT0gJ2ZpcnN0aGFuZCdcbiAgICAgICAgPyAnRmlyc3RoYW5kIFdpdG5lc3MnXG4gICAgICAgIDogZG9jLnJlbGlhYmlsaXR5ID09PSAnc2Vjb25kaGFuZCdcbiAgICAgICAgICA/ICdTZWNvbmRoYW5kIFJlcG9ydCdcbiAgICAgICAgICA6ICdUaGlyZGhhbmQgRnJhbWUnO1xuICAgIHRoaXMuaW5zcGVjdE1ldGEuaW5uZXJIVE1MID0gYFxuICAgICAgPHNwYW4gY2xhc3M9XCJiYWRnZSBkYXRlLWJhZGdlXCI+JHtkb2MuZGF0ZUxhYmVsfTwvc3Bhbj5cbiAgICAgIDxzcGFuIGNsYXNzPVwiYmFkZ2UgJHtkb2MucmVsaWFiaWxpdHl9XCI+JHtyZWxMYWJlbH08L3NwYW4+XG4gICAgYDtcbiAgICB0aGlzLmluc3BlY3ROYXJyYXRvci50ZXh0Q29udGVudCA9IGBOYXJyYXRvcjogJHtkb2MubmFycmF0b3J9YDtcbiAgICB0aGlzLmluc3BlY3RFeGNlcnB0LmlubmVySFRNTCA9IGRvYy5leGNlcnB0SHRtbDtcbiAgICB0aGlzLmluc3BlY3RFeGNlcnB0LmNsYXNzTGlzdC50b2dnbGUoJ2JsZWVkJywgdGhpcy5jb25mbGljdGVkRG9jSWRzLmhhcyhkb2MuaWQpKTtcbiAgICB0aGlzLmluc3BlY3RCaWFzLnRleHRDb250ZW50ID0gZG9jLmZyYW1pbmdOb3RlO1xuXG4gICAgLy8gUGVlbCBidXR0b25cbiAgICBpZiAoY2FuUGVlbCkge1xuICAgICAgdGhpcy5idG5QZWVsTGF5ZXIuc3R5bGUuZGlzcGxheSA9ICdpbmxpbmUtZmxleCc7XG4gICAgICB0aGlzLmJ0blBlZWxMYXllci50ZXh0Q29udGVudCA9ICdQZWVsIFRyYW5zbHVjZW50IFNsZWV2ZSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuUGVlbExheWVyLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgfVxuXG4gICAgLy8gUGluIGJ1dHRvblxuICAgIGNvbnN0IHNsb3RLZXkgPSBgJHt0aGlzLmN1cnJlbnREcmF3ZXJ9OiR7ZG9jLmNhbGVuZGFyRGF0ZX1gO1xuICAgIGNvbnN0IGFscmVhZHlQaW5uZWQgPSAodGhpcy5waW5uZWREYXRlc1tzbG90S2V5XSA/PyBbXSkuaW5jbHVkZXMoZG9jLmlkKTtcbiAgICB0aGlzLmJ0blBpblRpbWVsaW5lLnRleHRDb250ZW50ID0gYWxyZWFkeVBpbm5lZFxuICAgICAgPyBgUGlubmVkIHRvICR7ZG9jLmNhbGVuZGFyRGF0ZX1gXG4gICAgICA6IGBQaW4gdG8gJHtkb2MuY2FsZW5kYXJEYXRlfWA7XG4gICAgdGhpcy5idG5QaW5UaW1lbGluZS5kaXNhYmxlZCA9IGFscmVhZHlQaW5uZWQ7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpbWVsaW5lKCk6IHZvaWQge1xuICAgIGNvbnN0IGRyYXdlciA9IEFSQ0hJVkVfRFJBV0VSU1t0aGlzLmN1cnJlbnREcmF3ZXJdO1xuICAgIGlmICghZHJhd2VyKSByZXR1cm47XG5cbiAgICB0aGlzLnRpbWVsaW5lRHJhd2VyTGFiZWwudGV4dENvbnRlbnQgPSBgVGltZWxpbmUgT3ZlcmxheSBcdTIwMTQgJHtkcmF3ZXIubmFtZX1gO1xuXG4gICAgLy8gSWRlbnRpZnkgd2hpY2ggY2FsZW5kYXIgZGF0ZXMgYXJlIGJsZWVkaW5nIGNyaW1zb25cbiAgICBjb25zdCBibGVlZGluZ0RhdGVzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgZm9yIChjb25zdCBjIG9mIGRyYXdlci5jb250cmFkaWN0aW9ucykge1xuICAgICAgaWYgKHRoaXMucmVzb2x2ZWRDb250cmFkaWN0aW9ucy5oYXMoYy5pZCkpIHtcbiAgICAgICAgZm9yIChjb25zdCBkIG9mIGMuYmxlZWREYXRlcykgYmxlZWRpbmdEYXRlcy5hZGQoZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIDQgY2FsZW5kYXIgZGF0ZSBzbG90c1xuICAgIHRoaXMuY2FsZW5kYXJHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZGF0ZUtleSBvZiBkcmF3ZXIuY2FsZW5kYXJEYXRlcykge1xuICAgICAgY29uc3Qgc2xvdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgc2xvdC5jbGFzc05hbWUgPSBgZGF0ZS1zbG90ICR7YmxlZWRpbmdEYXRlcy5oYXMoZGF0ZUtleSkgPyAnY3JpbXNvbi1ibGVlZCcgOiAnJ31gO1xuICAgICAgc2xvdC5kYXRhc2V0LmRhdGUgPSBkYXRlS2V5O1xuXG4gICAgICBjb25zdCBsYWJlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgbGFiZWwuY2xhc3NOYW1lID0gJ2RhdGUtc2xvdC1sYWJlbCc7XG4gICAgICBsYWJlbC5pbm5lckhUTUwgPSBgPHNwYW4+JHtkYXRlS2V5fTwvc3Bhbj4ke2JsZWVkaW5nRGF0ZXMuaGFzKGRhdGVLZXkpID8gJzxzcGFuIHN0eWxlPVwiY29sb3I6I2ZmOTA5NFwiPlx1MjVDRiBCTEVFRDwvc3Bhbj4nIDogJyd9YDtcbiAgICAgIHNsb3QuYXBwZW5kQ2hpbGQobGFiZWwpO1xuXG4gICAgICBjb25zdCBpdGVtc1dyYXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGl0ZW1zV3JhcC5jbGFzc05hbWUgPSAnZGF0ZS1zbG90LWl0ZW1zJztcblxuICAgICAgY29uc3QgcGlubmVkSWRzID0gdGhpcy5waW5uZWREYXRlc1tgJHt0aGlzLmN1cnJlbnREcmF3ZXJ9OiR7ZGF0ZUtleX1gXSA/PyBbXTtcbiAgICAgIGZvciAoY29uc3QgaWQgb2YgcGlubmVkSWRzKSB7XG4gICAgICAgIGNvbnN0IGRvYyA9IEFMTF9ET0NTX01BUFtpZF07XG4gICAgICAgIGlmICghZG9jKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgY2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBjb25zdCBjb25mbGljdGVkID0gdGhpcy5jb25mbGljdGVkRG9jSWRzLmhhcyhpZCk7XG4gICAgICAgIGNoaXAuY2xhc3NOYW1lID0gYHBpbm5lZC1jaGlwICR7ZG9jLnJlbGlhYmlsaXR5fSAke2NvbmZsaWN0ZWQgPyAnY29uZmxpY3RlZCcgOiAnJ31gO1xuICAgICAgICBjaGlwLmlubmVySFRNTCA9IGA8c3Bhbj4ke2RvYy50aXRsZX08L3NwYW4+PHNwYW4gc3R5bGU9XCJmb250LWZhbWlseTpTcGFjZU1vbm8sbW9ub3NwYWNlO2ZvbnQtc2l6ZToxMHB4O29wYWNpdHk6Ljc1XCI+JHtkb2MucmVsaWFiaWxpdHkuc2xpY2UoMCwgMykudG9VcHBlckNhc2UoKX08L3NwYW4+YDtcbiAgICAgICAgY2hpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgICB0aGlzLnNlbGVjdFN0YWNrKGRvYy5zdGFja0lkKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGl0ZW1zV3JhcC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgICAgIH1cbiAgICAgIHNsb3QuYXBwZW5kQ2hpbGQoaXRlbXNXcmFwKTtcblxuICAgICAgLy8gRHJhZyAmIGRyb3AgaGFuZGxlcnMgZm9yIGRlc2t0b3BcbiAgICAgIHNsb3QuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ292ZXInLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNsb3QuY2xhc3NMaXN0LmFkZCgnZHJvcC1ob3ZlcicpO1xuICAgICAgfSk7XG4gICAgICBzbG90LmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdsZWF2ZScsICgpID0+IHtcbiAgICAgICAgc2xvdC5jbGFzc0xpc3QucmVtb3ZlKCdkcm9wLWhvdmVyJyk7XG4gICAgICB9KTtcbiAgICAgIHNsb3QuYWRkRXZlbnRMaXN0ZW5lcignZHJvcCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2xvdC5jbGFzc0xpc3QucmVtb3ZlKCdkcm9wLWhvdmVyJyk7XG4gICAgICAgIGNvbnN0IGRyb3BwZWREb2NJZCA9IGUuZGF0YVRyYW5zZmVyPy5nZXREYXRhKCd0ZXh0L3BsYWluJyk7XG4gICAgICAgIGlmIChkcm9wcGVkRG9jSWQpIHtcbiAgICAgICAgICB0aGlzLnBpbkRvY1RvRGF0ZShkcm9wcGVkRG9jSWQsIGRhdGVLZXkpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgLy8gVGFwLXRvLXBsYWNlIHN1cHBvcnQgKG1vYmlsZSAmIGRlc2t0b3AgZnJpZW5kbHkpXG4gICAgICBzbG90LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZFRyYXlEb2NJZCkge1xuICAgICAgICAgIHRoaXMucGluRG9jVG9EYXRlKHRoaXMuc2VsZWN0ZWRUcmF5RG9jSWQsIGRhdGVLZXkpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5jYWxlbmRhckdyaWQuYXBwZW5kQ2hpbGQoc2xvdCk7XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIHJldmVhbGVkIHVucGlubmVkIGRvY3VtZW50cyB0cmF5XG4gICAgdGhpcy50aW1lbGluZVRyYXkuaW5uZXJIVE1MID0gJzxzcGFuIGNsYXNzPVwidHJheS1sYWJlbFwiPlVucGlubmVkIENsdWVzOjwvc3Bhbj4nO1xuICAgIGNvbnN0IHBpbm5lZFNldCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgIGZvciAoY29uc3QgZGF0ZUtleSBvZiBkcmF3ZXIuY2FsZW5kYXJEYXRlcykge1xuICAgICAgZm9yIChjb25zdCBpZCBvZiB0aGlzLnBpbm5lZERhdGVzW2Ake3RoaXMuY3VycmVudERyYXdlcn06JHtkYXRlS2V5fWBdID8/IFtdKSB7XG4gICAgICAgIHBpbm5lZFNldC5hZGQoaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGxldCB1bnBpbm5lZENvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IHN0YWNrIG9mIGRyYXdlci5zdGFja3MpIHtcbiAgICAgIGNvbnN0IHVubG9ja2VkTWF4ID0gdGhpcy5wZWVsZWRMZXZlbHNbc3RhY2suaWRdID8/IDA7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSB1bmxvY2tlZE1heDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGRvYyA9IHN0YWNrLmRvY3NbaV07XG4gICAgICAgIGlmIChwaW5uZWRTZXQuaGFzKGRvYy5pZCkpIGNvbnRpbnVlO1xuICAgICAgICB1bnBpbm5lZENvdW50Kys7XG5cbiAgICAgICAgY29uc3QgcGlsbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBwaWxsLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgcGlsbC5kcmFnZ2FibGUgPSB0cnVlO1xuICAgICAgICBwaWxsLmNsYXNzTmFtZSA9IGBkb2MtcGlsbCAke3RoaXMuc2VsZWN0ZWRUcmF5RG9jSWQgPT09IGRvYy5pZCA/ICdzZWxlY3RlZCcgOiAnJ31gO1xuICAgICAgICBwaWxsLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInBpbGwtZG90ICR7ZG9jLnJlbGlhYmlsaXR5fVwiPjwvc3Bhbj5cbiAgICAgICAgICA8c3Bhbj4ke2RvYy50aXRsZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaWxsLWRhdGVcIj4ke2RvYy5jYWxlbmRhckRhdGV9PC9zcGFuPlxuICAgICAgICBgO1xuXG4gICAgICAgIHBpbGwuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ3N0YXJ0JywgKGUpID0+IHtcbiAgICAgICAgICBlLmRhdGFUcmFuc2Zlcj8uc2V0RGF0YSgndGV4dC9wbGFpbicsIGRvYy5pZCk7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZFRyYXlEb2NJZCA9IGRvYy5pZDtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgcGlsbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRUcmF5RG9jSWQgPSB0aGlzLnNlbGVjdGVkVHJheURvY0lkID09PSBkb2MuaWQgPyBudWxsIDogZG9jLmlkO1xuICAgICAgICAgIHRoaXMucmVuZGVyVGltZWxpbmUoKTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgdGhpcy50aW1lbGluZVRyYXkuYXBwZW5kQ2hpbGQocGlsbCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHVucGlubmVkQ291bnQgPT09IDApIHtcbiAgICAgIGNvbnN0IGRvbmVNc2cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBkb25lTXNnLmNsYXNzTmFtZSA9ICd0cmF5LWxhYmVsJztcbiAgICAgIGRvbmVNc2cuc3R5bGUuY29sb3IgPSAnI2U1YzM3NSc7XG4gICAgICBkb25lTXNnLnRleHRDb250ZW50ID0gJ1BlZWwgc2VhbGVkIHNsZWV2ZXMgb24gdGhlIGRlc2sgdG8gcmV2ZWFsIG1vcmUgZG9jdW1lbnRzLic7XG4gICAgICB0aGlzLnRpbWVsaW5lVHJheS5hcHBlbmRDaGlsZChkb25lTXNnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZCgpOiB2b2lkIHtcbiAgICAvLyBEcmF3ZXIgdGFic1xuICAgIHRoaXMuZHJhd2VyVGFic0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZHJhd2VyIG9mIEFSQ0hJVkVfRFJBV0VSUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBkcmF3ZXIuaW5kZXggPCB0aGlzLnVubG9ja2VkRHJhd2VycztcbiAgICAgIGNvbnN0IHNvbHZlZCA9IGRyYXdlci5jb250cmFkaWN0aW9ucy5ldmVyeSgoYykgPT4gdGhpcy5yZXNvbHZlZENvbnRyYWRpY3Rpb25zLmhhcyhjLmlkKSk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGRyYXdlci10YWIgJHtkcmF3ZXIuaW5kZXggPT09IHRoaXMuY3VycmVudERyYXdlciA/ICdhY3RpdmUnIDogJyd9ICR7c29sdmVkID8gJ3NvbHZlZCcgOiAnJ31gO1xuICAgICAgYnRuLmRpc2FibGVkID0gIXVubG9ja2VkO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gdW5sb2NrZWQgPyBgRHJhd2VyICR7ZHJhd2VyLnJvbWFufWAgOiBgTG9ja2VkICR7ZHJhd2VyLnJvbWFufWA7XG4gICAgICBpZiAodW5sb2NrZWQpIHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuRHJhd2VyKGRyYXdlci5pbmRleCkpO1xuICAgICAgfVxuICAgICAgdGhpcy5kcmF3ZXJUYWJzRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZENvbnRyYWRpY3Rpb25zLnRleHRDb250ZW50ID0gYCR7dGhpcy5yZXNvbHZlZENvbnRyYWRpY3Rpb25zLnNpemV9IC8gJHtUT1RBTF9DT05UUkFESUNUSU9OU31gO1xuXG4gICAgLy8gQ29udGV4dC1zZW5zaXRpdmUgY29uY2lzZSBvYmplY3RpdmUgaGludFxuICAgIGNvbnN0IGRyYXdlciA9IEFSQ0hJVkVfRFJBV0VSU1t0aGlzLmN1cnJlbnREcmF3ZXJdO1xuICAgIGNvbnN0IHVucGVlbGVkSW5EcmF3ZXIgPSBkcmF3ZXIuc3RhY2tzLnNvbWUoXG4gICAgICAocykgPT4gKHRoaXMucGVlbGVkTGV2ZWxzW3MuaWRdID8/IDApIDwgcy5kb2NzLmxlbmd0aCAtIDFcbiAgICApO1xuICAgIGNvbnN0IGRyYXdlclJlc29sdmVkQ291bnQgPSBkcmF3ZXIuY29udHJhZGljdGlvbnMuZmlsdGVyKChjKSA9PlxuICAgICAgdGhpcy5yZXNvbHZlZENvbnRyYWRpY3Rpb25zLmhhcyhjLmlkKVxuICAgICkubGVuZ3RoO1xuXG4gICAgaWYgKGRyYXdlclJlc29sdmVkQ291bnQgPj0gZHJhd2VyLmNvbnRyYWRpY3Rpb25zLmxlbmd0aCkge1xuICAgICAgdGhpcy5odWRPYmplY3RpdmUudGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLmN1cnJlbnREcmF3ZXIgPCBBUkNISVZFX0RSQVdFUlMubGVuZ3RoIC0gMVxuICAgICAgICAgID8gYERyYXdlciAke2RyYXdlci5yb21hbn0gY29tcGxldGUhIE9wZW4gRHJhd2VyICR7QVJDSElWRV9EUkFXRVJTW3RoaXMuY3VycmVudERyYXdlciArIDFdLnJvbWFufSBhYm92ZS5gXG4gICAgICAgICAgOiAnQWxsIGNvbnRyYWRpY3Rpb25zIGV4cG9zZWQgXHUyMDE0IHRoZSBhcmNoaXZlIGlzIHVuc2VhbGVkLic7XG4gICAgfSBlbHNlIGlmICh1bnBlZWxlZEluRHJhd2VyKSB7XG4gICAgICB0aGlzLmh1ZE9iamVjdGl2ZS50ZXh0Q29udGVudCA9XG4gICAgICAgICdDbGljayBzZWFsZWQgZG9jdW1lbnQgc2xlZXZlcyBvbiB0aGUgZGVzayB0byBwZWVsIG91dGVyIGZyYW1lcywgdGhlbiBkcmFnIGNsdWVzIG9udG8gdGhlIFRpbWVsaW5lLic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkT2JqZWN0aXZlLnRleHRDb250ZW50ID1cbiAgICAgICAgJ0RyYWcgcmV2ZWFsZWQgbGV0dGVycyBvbnRvIHRoZWlyIHN0YW1wZWQgVGltZWxpbmUgZGF0ZXMgdG8gZXhwb3NlIGNvbmZsaWN0aW5nIGFjY291bnRzLic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93TnVkZ2UobXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLm51ZGdlVG9hc3QudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy5udWRnZVRvYXN0LmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICBpZiAodGhpcy5udWRnZVRpbWVyICE9PSBudWxsKSB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMubnVkZ2VUaW1lcik7XG4gICAgdGhpcy5udWRnZVRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5udWRnZVRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9LCAyODAwKTtcbiAgfVxuXG4gIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGRvYyA9IHRoaXMuZ2V0Q3VycmVudGx5SW5zcGVjdGVkRG9jKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5yZXNvbHZlZENvbnRyYWRpY3Rpb25zLnNpemUgKiAxMDAsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGN1cnJlbnREcmF3ZXI6IHRoaXMuY3VycmVudERyYXdlcixcbiAgICAgIHVubG9ja2VkRHJhd2VyczogdGhpcy51bmxvY2tlZERyYXdlcnMsXG4gICAgICByZXNvbHZlZENvbnRyYWRpY3Rpb25zOiBBcnJheS5mcm9tKHRoaXMucmVzb2x2ZWRDb250cmFkaWN0aW9ucyksXG4gICAgICBwZWVsZWRTdGFja0lkczogeyAuLi50aGlzLnBlZWxlZExldmVscyB9LFxuICAgICAgcGlubmVkRGF0ZXM6IHsgLi4udGhpcy5waW5uZWREYXRlcyB9LFxuICAgICAgdGltZWxpbmVPcGVuOiB0aGlzLnRpbWVsaW5lT3BlbixcbiAgICAgIGluc3BlY3RlZERvY0lkOiBkb2MgPyBkb2MuaWQgOiBudWxsLFxuICAgICAgcGxheWVyOiB0aGlzLnNjZW5lLmdldEFjdGl2ZVN0YWNrUG9zaXRpb24oKSxcbiAgICB9O1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFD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QixJQUFJLFFBQVE7QUFDVixlQUFPLEdBQUcsaUJBQWlCO0FBQUEsTUFDN0I7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsdUJBQWEsZUFBZSxFQUFFO0FBQUEsUUFDaEM7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sYUFBSyxNQUFNLE1BQU0sY0FBYztBQUFBLE1BQ2pDO0FBQUEsTUFDQSxTQUFTO0FBQ1AsYUFBSyxNQUFNLE9BQU8sY0FBYztBQUFBLE1BQ2xDO0FBQUEsTUFDQSxXQUFXLGFBQXFCO0FBQzlCLFdBQUcsV0FBVyxXQUFXO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFVBQVUsU0FBaUI7QUFDekIsZUFBTyxHQUFHLFVBQVUsT0FBTztBQUFBLE1BQzdCO0FBQUEsTUFDQSxhQUFhLE9BQWUsU0FBaUI7QUFDM0MsZUFBTyxHQUFHLGFBQWEsT0FBTyxPQUFPO0FBQUEsTUFDdkM7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImRyYXdlciIsICJQaGFzZXIiXQp9Cg==
