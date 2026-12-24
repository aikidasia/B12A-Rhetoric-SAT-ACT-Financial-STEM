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

  // ../tmp/pf-build-phaser-shim-wnceDq/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-wnceDq/phaser-global-shim.cjs"(exports, module) {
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
  var NewsroomAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.72,
        muteStorageKey: "science_fact_audit_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_newsroom.mp3",
        check: "assets/audio/sfx_check.wav",
        paper: "assets/audio/sfx_paper.wav",
        stamp: "assets/audio/sfx_stamp.wav",
        highlight: "assets/audio/sfx_highlight.wav",
        breaking: "assets/audio/sfx_breaking.wav",
        success: "assets/audio/sfx_success.wav",
        strike: "assets/audio/sfx_strike.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.26, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/DeskScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var DeskScene = class extends import_phaser.default.Scene {
    bg;
    propCoffee;
    propTools;
    deskStampRed;
    deskStampGreen;
    slamStamp;
    splatterLayer;
    motes = [];
    onResizeBound;
    onReadyCb;
    constructor() {
      super({ key: "DeskScene" });
    }
    setOnReady(cb) {
      this.onReadyCb = cb;
    }
    preload() {
      this.load.image("desk_bg", "assets/backgrounds/desk_bg.png");
      this.load.image("stamp_red", "assets/sprites/stamp_red.png");
      this.load.image("stamp_green", "assets/sprites/stamp_green.png");
      this.load.image("prop_coffee", "assets/sprites/prop_coffee.png");
      this.load.image("prop_tools", "assets/sprites/prop_tools.png");
    }
    create() {
      this.motes = [];
      this.ensureInkTextures();
      this.bg = this.add.image(0, 0, "desk_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.propCoffee = this.add.image(0, 0, "prop_coffee").setOrigin(0.5, 0.5).setDepth(2).setAngle(-8);
      this.propTools = this.add.image(0, 0, "prop_tools").setOrigin(0.5, 0.5).setDepth(2).setAngle(14);
      this.deskStampRed = this.add.image(0, 0, "stamp_red").setOrigin(0.5, 0.5).setDepth(3).setAngle(0);
      this.deskStampGreen = this.add.image(0, 0, "stamp_green").setOrigin(0.5, 0.5).setDepth(3).setAngle(0);
      this.splatterLayer = this.add.container(0, 0).setDepth(25);
      this.slamStamp = this.add.image(0, 0, "stamp_red").setOrigin(0.5, 0.5).setDepth(30).setVisible(false);
      const w = this.scale.width;
      const h = this.scale.height;
      for (let i = 0; i < 16; i++) {
        const r = import_phaser.default.Math.FloatBetween(1.4, 3);
        const baseAlpha = import_phaser.default.Math.FloatBetween(0.08, 0.22);
        const dot = this.add.circle(
          import_phaser.default.Math.FloatBetween(0, w),
          import_phaser.default.Math.FloatBetween(0, h),
          r,
          16773836,
          baseAlpha
        ).setDepth(4);
        this.motes.push({
          sprite: dot,
          vx: import_phaser.default.Math.FloatBetween(-6, 8),
          vy: import_phaser.default.Math.FloatBetween(-4, 5),
          baseAlpha,
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.layout(w, h);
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
      this.onReadyCb?.();
    }
    ensureInkTextures() {
      if (!this.textures.exists("ink_drop")) {
        const tex = this.textures.createCanvas("ink_drop", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          ctx.clearRect(0, 0, 32, 32);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(16, 16, 13, 0, Math.PI * 2);
          ctx.fill();
          tex.refresh();
        }
      }
    }
    layout(w, h) {
      if (!this.bg) return;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const scaleX = w / this.bg.width;
      const scaleY = h / this.bg.height;
      const coverScale = Math.max(scaleX, scaleY);
      this.bg.setPosition(cx, cy).setScale(coverScale);
      const compact = w < 900 || h < 500;
      const propScale = compact ? 0.36 : 0.52;
      const stampScale = compact ? 0.34 : 0.48;
      this.propCoffee.setPosition(w - (compact ? 42 : 76), compact ? 74 : 112).setScale(propScale).setAlpha(compact ? 0.72 : 0.94);
      this.propTools.setPosition(compact ? 44 : 74, compact ? 92 : 132).setScale(propScale * 0.92).setAlpha(compact ? 0.7 : 0.92);
      this.deskStampRed.setPosition(compact ? 46 : 78, h - (compact ? 46 : 74)).setScale(stampScale).setAlpha(compact ? 0.65 : 0.92);
      this.deskStampGreen.setPosition(w - (compact ? 46 : 78), h - (compact ? 46 : 74)).setScale(stampScale).setAlpha(compact ? 0.65 : 0.92);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      const w = this.scale.width;
      const h = this.scale.height;
      for (const m of this.motes) {
        m.phase += dt * 1.4;
        m.sprite.x += m.vx * dt;
        m.sprite.y += m.vy * dt;
        m.sprite.alpha = m.baseAlpha * (0.65 + 0.35 * Math.sin(m.phase));
        if (m.sprite.x < -10) m.sprite.x = w + 10;
        if (m.sprite.x > w + 10) m.sprite.x = -10;
        if (m.sprite.y < -10) m.sprite.y = h + 10;
        if (m.sprite.y > h + 10) m.sprite.y = -10;
      }
    }
    /**
     * Launches a physical top-down rubber stamp slam onto (targetX, targetY)
     * with camera shake and dynamic radial ink splatter.
     */
    triggerStampSlam(verdict, targetX, targetY) {
      if (!this.slamStamp || !this.cameras?.main) return;
      const texKey = verdict === "overclaim" ? "stamp_red" : "stamp_green";
      const inkColor = verdict === "overclaim" ? 12131356 : 1409085;
      const restStamp = verdict === "overclaim" ? this.deskStampRed : this.deskStampGreen;
      this.tweens.killTweensOf(this.slamStamp);
      this.slamStamp.setTexture(texKey).setPosition(restStamp.x, restStamp.y).setScale(restStamp.scaleX * 1.15).setAngle(verdict === "overclaim" ? -14 : 14).setAlpha(1).setVisible(true);
      this.tweens.add({
        targets: this.slamStamp,
        x: targetX,
        y: targetY - 26,
        scaleX: 1.05,
        scaleY: 1.05,
        angle: verdict === "overclaim" ? -8 : 7,
        duration: 110,
        ease: "Cubic.Out",
        onComplete: () => {
          this.tweens.add({
            targets: this.slamStamp,
            y: targetY,
            scaleX: 0.62,
            scaleY: 0.62,
            duration: 65,
            ease: "Quart.In",
            onComplete: () => {
              this.cameras.main.shake(170, 85e-4);
              this.spawnInkSplatter(targetX, targetY, inkColor);
              this.time.delayedCall(150, () => {
                this.tweens.add({
                  targets: this.slamStamp,
                  x: restStamp.x,
                  y: restStamp.y,
                  scaleX: restStamp.scaleX,
                  scaleY: restStamp.scaleY,
                  alpha: 0,
                  duration: 240,
                  ease: "Cubic.InOut",
                  onComplete: () => {
                    this.slamStamp.setVisible(false);
                  }
                });
              });
            }
          });
        }
      });
    }
    spawnInkSplatter(x, y, color) {
      this.clearSplatters();
      const ring = this.add.circle(x, y, 22, color, 0).setStrokeStyle(4, color, 0.72);
      this.splatterLayer.add(ring);
      this.tweens.add({
        targets: ring,
        scaleX: 3.4,
        scaleY: 2.6,
        alpha: 0,
        duration: 340,
        ease: "Cubic.Out",
        onComplete: () => ring.destroy()
      });
      const count = 28;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + import_phaser.default.Math.FloatBetween(-0.22, 0.22);
        const dist = import_phaser.default.Math.FloatBetween(38, 128);
        const radius = import_phaser.default.Math.FloatBetween(0.14, 0.44);
        const drop = this.add.image(x, y, "ink_drop").setTint(color).setScale(radius * 0.4).setAlpha(import_phaser.default.Math.FloatBetween(0.72, 0.96));
        this.splatterLayer.add(drop);
        const destX = x + Math.cos(angle) * dist;
        const destY = y + Math.sin(angle) * (dist * 0.72);
        this.tweens.add({
          targets: drop,
          x: destX,
          y: destY,
          scaleX: radius,
          scaleY: radius * import_phaser.default.Math.FloatBetween(0.7, 1.35),
          duration: import_phaser.default.Math.Between(120, 220),
          ease: "Expo.Out"
        });
      }
    }
    clearSplatters() {
      if (!this.splatterLayer) return;
      this.splatterLayer.removeAll(true);
    }
    triggerStrikeShake() {
      if (!this.cameras?.main) return;
      this.cameras.main.shake(240, 0.012);
      this.cameras.main.flash(180, 185, 28, 28, false);
    }
  };

  // src/cases.ts
  var CRITERION_META = {
    species: {
      label: "Species",
      short: "SPEC",
      hint: "Mice, cells, or animals framed as humans"
    },
    sampleSize: {
      label: "Sample Size",
      short: "SIZE",
      hint: "Tiny pilot group framed as broad proof"
    },
    causation: {
      label: "Causation",
      short: "CAUSE",
      hint: "Correlation framed as direct cause"
    },
    effectSize: {
      label: "Effect Size",
      short: "EFFECT",
      hint: "Modest marker shift framed as a cure/miracle"
    }
  };
  var AUDIT_CASES = [
    {
      id: "coffee-aging",
      outlet: "DAILY CLICKWIRE",
      headline: "Coffee Cures Aging Forever!",
      subhead: "Scientists say your morning cup reverses human cellular decay.",
      journal: "Journal of Cellular Metabolism",
      year: 2025,
      studyTitle: "Short-Term Caffeine Exposure and Telomere Markers in Aged Mice",
      abstractSegments: [
        { text: "In a 14-day observational trial of " },
        { text: "18 laboratory mice", criterion: "species", note: "Animal model (mice), not human patients." },
        { text: " (" },
        { text: "n = 18 across two cages", criterion: "sampleSize", note: "Very small animal cohort (n=18)." },
        { text: "), higher daily caffeine intake was " },
        { text: "weakly associated with", criterion: "causation", note: "Observational association, not proven causation." },
        { text: " a " },
        { text: "4.2% reduction in one oxidative stress biomarker", criterion: "effectSize", note: "Modest 4.2% marker shift\u2014far from curing aging." },
        { text: ". Lifespan and clinical aging outcomes were not measured." }
      ],
      flagged: { species: true, sampleSize: true, causation: true, effectSize: true },
      accurateHeadline: "Tiny 14-Day Mouse Study Links Caffeine to Modest Cellular Stress Shift",
      explanation: "Overclaimed on all four fronts: mice (not humans), n=18, observational link, and a 4.2% biomarker shift.",
      breakingEligible: false
    },
    {
      id: "walk-blood-pressure",
      outlet: "METRO SCIENCE DESK",
      headline: "Brisk 30-Minute Walks Modestly Lower Adult Blood Pressure in Large Trial",
      subhead: "Randomized clinical follow-up tracks systolic gains over six months.",
      journal: "Annals of Preventive Cardiology",
      year: 2025,
      studyTitle: "Six-Month Randomized Controlled Trial of Daily Brisk Walking in Adults",
      abstractSegments: [
        { text: "We conducted a " },
        { text: "randomized controlled trial", criterion: "causation", note: "RCT design supports causal inference." },
        { text: " involving " },
        { text: "1,420 adult volunteers", criterion: "species", note: "Human adults matching the headline." },
        { text: " (" },
        { text: "N = 1,420 across 12 clinics", criterion: "sampleSize", note: "Large multi-center sample." },
        { text: ") assigned to 30-minute brisk daily walks or usual routine. Walkers achieved a " },
        { text: "modest 4.8 mmHg reduction in systolic blood pressure", criterion: "effectSize", note: 'Headline accurately says "modestly lower".' },
        { text: " (p < 0.001) with high adherence." }
      ],
      flagged: { species: false, sampleSize: false, causation: false, effectSize: false },
      accurateHeadline: "Brisk 30-Minute Walks Modestly Lower Adult Blood Pressure in Large Trial",
      explanation: "Accurate reporting: human RCT, N=1,420, and the headline carefully reflects the modest clinical effect.",
      breakingEligible: false
    },
    {
      id: "chocolate-iq",
      outlet: "VIRAL HEALTH NOW",
      headline: "Eating Dark Chocolate Makes You a Certified Genius!",
      subhead: "Nutrition survey proves cocoa boosts human brainpower overnight.",
      journal: "European Nutritional Epidemiology",
      year: 2024,
      studyTitle: "Self-Reported Flavanol Intake and Cognitive Scores in Older Adults",
      abstractSegments: [
        { text: "Among " },
        { text: "2,310 human survey respondents", criterion: "species", note: "Human participants." },
        { text: " (" },
        { text: "N = 2,310", criterion: "sampleSize", note: "Large observational dataset." },
        { text: "), weekly dark chocolate consumption " },
        { text: "correlated with", criterion: "causation", note: "Cross-sectional survey correlation, not causation." },
        { text: " a " },
        { text: "0.8-point higher score on a 30-point memory quiz", criterion: "effectSize", note: 'Tiny 0.8-point difference, nowhere near "genius".' },
        { text: ". Household income and education accounted for most of the variance." }
      ],
      flagged: { species: false, sampleSize: false, causation: true, effectSize: true },
      accurateHeadline: "Large Survey Links Dark Chocolate Intake to Tiny Memory-Score Difference",
      explanation: "Human study with large N, but it only found a correlation and a tiny 0.8-point quiz difference.",
      breakingEligible: true
    },
    {
      id: "berry-cancer-cells",
      outlet: "TRENDPULSE HEALTH",
      headline: "Blueberry Extract Eradicates Human Lung Cancer!",
      subhead: "Common grocery fruit wipes out tumors in breakthrough lab work.",
      journal: "In Vitro Oncology Letters",
      year: 2025,
      studyTitle: "Anthocyanin Concentrate Applied Directly to Cultured Cell Dishes",
      abstractSegments: [
        { text: "Direct application of concentrated anthocyanin to " },
        { text: "cultured petri-dish lung cells", criterion: "species", note: "Isolated cells in a dish, not living humans." },
        { text: " across " },
        { text: "6 replicate microplate wells", criterion: "sampleSize", note: "Only 6 lab wells\u2014no animal or human subjects." },
        { text: " " },
        { text: "directly triggered", criterion: "causation", note: "Direct controlled dosing in vitro." },
        { text: " a " },
        { text: "19% slowdown in cell division at toxic doses", criterion: "effectSize", note: "19% slowdown at toxic dose, not tumor eradication." },
        { text: " unsuitable for bloodstream concentrations." }
      ],
      flagged: { species: true, sampleSize: true, causation: false, effectSize: true },
      accurateHeadline: "High-Dose Blueberry Compound Slows Cultured Lung Cell Growth in 6 Lab Dishes",
      explanation: "Controlled lab dosing, but it used petri-dish cells, 6 wells, and only slowed growth by 19% at toxic concentrations.",
      breakingEligible: true
    },
    {
      id: "sleep-vaccine",
      outlet: "CIVIC SCIENCE WIRE",
      headline: "Short Sleep Associated With Slightly Lower Flu-Shot Antibody Levels in Adults",
      subhead: "Meta-analysis pools observational data across seven human cohorts.",
      journal: "Vaccine Immunology Review",
      year: 2025,
      studyTitle: "Habitual Sleep Duration and Post-Vaccination Antibody Titers",
      abstractSegments: [
        { text: "Pooling " },
        { text: "3,840 healthy adult participants", criterion: "species", note: "Human adults matching the headline." },
        { text: " (" },
        { text: "N = 3,840 across 7 cohorts", criterion: "sampleSize", note: "Robust pooled sample size." },
        { text: "), sleeping under 6 hours was " },
        { text: "statistically associated with", criterion: "causation", note: 'Headline accurately uses "associated with".' },
        { text: " a " },
        { text: "modest 11% dip in post-shot antibody titers", criterion: "effectSize", note: 'Headline accurately says "slightly lower".' },
        { text: " at four weeks post-immunization." }
      ],
      flagged: { species: false, sampleSize: false, causation: false, effectSize: false },
      accurateHeadline: "Short Sleep Associated With Slightly Lower Flu-Shot Antibody Levels in Adults",
      explanation: "Clean science journalism: matches human cohort, large sample, correlational phrasing, and modest effect size.",
      breakingEligible: true
    },
    {
      id: "cold-plunge-depression",
      outlet: "HYPEFIT DAILY",
      headline: "Ice Baths Instantly Cure Clinical Depression!",
      subhead: "Five-minute cold plunge rewires mood chemistry permanently.",
      journal: "Pilot Behavioral Physiology",
      year: 2024,
      studyTitle: "Acute Mood Ratings After Single Cold-Water Immersion in College Students",
      abstractSegments: [
        { text: "A single-arm pilot recruited " },
        { text: "11 healthy college volunteers", criterion: "sampleSize", note: "Tiny pilot sample (n=11) with no control group." },
        { text: " (" },
        { text: "human undergraduates without depression", criterion: "species", note: "Human subjects (though not clinically depressed)." },
        { text: "). Without a control group, immersion " },
        { text: "coincided with", criterion: "causation", note: "No control group; cannot prove causal cure." },
        { text: " a " },
        { text: "brief 20-minute boost in self-rated alertness", criterion: "effectSize", note: "Short-lived alertness bump, not a cure for depression." },
        { text: " that faded within an hour." }
      ],
      flagged: { species: false, sampleSize: true, causation: true, effectSize: true },
      accurateHeadline: "Tiny Uncontrolled Pilot Links Cold Plunge to Brief Alertness Boost",
      explanation: 'It studied humans, so Species is fine\u2014but n=11, no control group, and a 20-minute alertness bump cannot support "cures depression".',
      breakingEligible: true
    },
    {
      id: "music-plants",
      outlet: "ECO BUZZ FEED",
      headline: "Classical Music Doubles Crop Yields Worldwide!",
      subhead: "Acoustic waves supercharge farm harvests in new greenhouse study.",
      journal: "Botanical Acoustics Notes",
      year: 2024,
      studyTitle: "Violin Playback and Seedling Height in Potted Radishes",
      abstractSegments: [
        { text: "Researchers exposed " },
        { text: "14 potted radish seedlings", criterion: "sampleSize", note: "Tiny sample of 14 seedlings." },
        { text: " (" },
        { text: "greenhouse radish sprouts, not staple field crops", criterion: "species", note: "Radish sprouts in pots, not global food crops." },
        { text: ") in a " },
        { text: "randomized sound-chamber test", criterion: "causation", note: "Randomized controlled chamber design." },
        { text: ". Treated sprouts grew " },
        { text: "3.1% taller in stem length", criterion: "effectSize", note: "3.1% stem height, nowhere near doubling yield." },
        { text: ", with no difference in edible root weight." }
      ],
      flagged: { species: true, sampleSize: true, causation: false, effectSize: true },
      accurateHeadline: "Small Greenhouse Trial Finds 3% Taller Radish Stems With Music, No Yield Gain",
      explanation: "Controlled test, but it used 14 radish seedlings and measured a 3.1% stem height change\u2014not doubled global crops.",
      breakingEligible: true
    },
    {
      id: "screen-time-myopia",
      outlet: "SCIENCE LEDGER",
      headline: "Extra Outdoor Playtime Reduces Childhood Nearsightedness in 3-Year Trial",
      subhead: "Cluster-randomized school program tracks vision across 1,900 students.",
      journal: "Ophthalmology Clinical Trials",
      year: 2025,
      studyTitle: "Outdoor Recess Intervention and Incident Myopia in Primary Schools",
      abstractSegments: [
        { text: "In a 3-year " },
        { text: "cluster-randomized controlled trial", criterion: "causation", note: "Strong causal trial design." },
        { text: " of " },
        { text: "1,903 elementary-school children", criterion: "species", note: "Human children matching the headline." },
        { text: " (" },
        { text: "N = 1,903 across 12 schools", criterion: "sampleSize", note: "Large multi-school cohort." },
        { text: "), adding 40 minutes of daily outdoor recess produced a " },
        { text: "23% relative reduction in new myopia diagnoses", criterion: "effectSize", note: 'Meaningful reduction accurately described as "reduces".' },
        { text: " compared with control schools." }
      ],
      flagged: { species: false, sampleSize: false, causation: false, effectSize: false },
      accurateHeadline: "Extra Outdoor Playtime Reduces Childhood Nearsightedness in 3-Year Trial",
      explanation: "Verified! Large randomized human trial with a clear, accurately stated 23% reduction in myopia onset.",
      breakingEligible: false
    },
    {
      id: "garlic-memory-rats",
      outlet: "BRAINBOOST DAILY",
      headline: "Garlic Supplements Restore Human Memory in Seniors!",
      subhead: "Kitchen spice reverses age-related cognitive decline in lab study.",
      journal: "Rodent Neurochemistry Quarterly",
      year: 2025,
      studyTitle: "Aged Garlic Extract and Maze Navigation in Sprague-Dawley Rats",
      abstractSegments: [
        { text: "In a " },
        { text: "randomized placebo-controlled experiment", criterion: "causation", note: "Controlled dosing experiment." },
        { text: " using " },
        { text: "16 aged laboratory rats", criterion: "species", note: "Rats, not human seniors!" },
        { text: " (" },
        { text: "n = 8 per group", criterion: "sampleSize", note: "Very small sample (16 total)." },
        { text: "), daily extract produced a " },
        { text: "1.4-second faster water-maze escape time", criterion: "effectSize", note: "Modest maze-time shift, not restored human memory." },
        { text: " on day five only." }
      ],
      flagged: { species: true, sampleSize: true, causation: false, effectSize: true },
      accurateHeadline: "Small Rat Experiment Shows Slightly Faster Maze Escape With Garlic Extract",
      explanation: "Randomized experiment, but it tested 16 rats (not seniors) and saw only a 1.4-second maze difference.",
      breakingEligible: true
    },
    {
      id: "video-games-aggression",
      outlet: "MORNING PANIC POST",
      headline: "Action Games Cause Violent Crime Surge Among Teens!",
      subhead: "New survey blames fast-paced gaming for youth hostility.",
      journal: "Journal of Media Psychology",
      year: 2024,
      studyTitle: "Cross-Sectional Survey of Gaming Hours and Self-Reported Irritability",
      abstractSegments: [
        { text: "A single-timepoint survey of " },
        { text: "4,120 high-school teenagers", criterion: "species", note: "Human teens matching the headline." },
        { text: " (" },
        { text: "N = 4,120 nationally", criterion: "sampleSize", note: "Large national sample." },
        { text: ") found that heavy action-game play " },
        { text: "weakly correlated (r = 0.05) with", criterion: "causation", note: "Cross-sectional correlation, not causal proof." },
        { text: " " },
        { text: "slightly higher self-rated irritability after losses", criterion: "effectSize", note: "Tiny r=0.05 irritability bump\u2014not a violent crime surge." },
        { text: ". No crime or arrest records were analyzed." }
      ],
      flagged: { species: false, sampleSize: false, causation: true, effectSize: true },
      accurateHeadline: "Large Teen Survey Finds Tiny Correlation Between Gaming Hours and Irritability",
      explanation: "Large human teen survey, but it only found a tiny correlation (r=0.05) with mild irritability\u2014not violent crime.",
      breakingEligible: true
    },
    {
      id: "green-tea-metabolism",
      outlet: "SLIMFAST CHRONICLE",
      headline: "Green Tea Melts Away 20 Pounds Effortlessly!",
      subhead: "Metabolic chamber test unlocks effortless fat burning.",
      journal: "Clinical Nutrition Briefs",
      year: 2025,
      studyTitle: "24-Hour Resting Energy Expenditure After Catechin Capsules",
      abstractSegments: [
        { text: "In a " },
        { text: "double-blind crossover trial", criterion: "causation", note: "Randomized double-blind design." },
        { text: " of " },
        { text: "12 healthy adult men", criterion: "sampleSize", note: "Tiny sample of 12 people." },
        { text: " (" },
        { text: "human volunteers aged 21\u201332", criterion: "species", note: "Human participants." },
        { text: "), catechin capsules increased 24-hour energy burn by " },
        { text: "68 kilocalories per day (about half an apple)", criterion: "effectSize", note: "68 kcal/day is tiny, nowhere near melting 20 lbs." },
        { text: ". Body weight was not tracked beyond one day." }
      ],
      flagged: { species: false, sampleSize: true, causation: false, effectSize: true },
      accurateHeadline: "Small 12-Person Trial Finds Green Tea Extract Raises Daily Burn by 68 Calories",
      explanation: 'Human double-blind trial, so Species and Causation hold\u2014but n=12 and 68 kcal/day cannot support "melts 20 pounds".',
      breakingEligible: true
    },
    {
      id: "heat-wave-bees",
      outlet: "FIELD ECOLOGY DISPATCH",
      headline: "Simulated Heat Waves Reduce Bumblebee Foraging Flights in Lab Colonies",
      subhead: "Controlled thermal chambers test pollination stamina across 180 colonies.",
      journal: "Proceedings of Pollinator Ecology",
      year: 2025,
      studyTitle: "Controlled Thermal Stress and Foraging Activity in Bombus terrestris",
      abstractSegments: [
        { text: "Across " },
        { text: "180 bumblebee colonies", criterion: "species", note: "Headline explicitly says bumblebees." },
        { text: " (" },
        { text: "N = 180 colonies; 14,000+ tracked bees", criterion: "sampleSize", note: "Large, well-powered ecological sample." },
        { text: "), " },
        { text: "randomized 38\xB0C heat-wave chambers", criterion: "causation", note: "Controlled experimental manipulation." },
        { text: " caused a " },
        { text: "31% decline in hourly nectar-foraging flights", criterion: "effectSize", note: 'Substantial 31% drop matching "reduce foraging flights".' },
        { text: " relative to 24\xB0C control chambers." }
      ],
      flagged: { species: false, sampleSize: false, causation: false, effectSize: false },
      accurateHeadline: "Simulated Heat Waves Reduce Bumblebee Foraging Flights in Lab Colonies",
      explanation: "Spot-on headline: specifies bumblebees, lab colonies, controlled heat waves, and accurately frames the 31% drop.",
      breakingEligible: false
    },
    {
      id: "red-wine-heart",
      outlet: "LIFESTYLE PULSE",
      headline: "Nightly Red Wine Prevents All Heart Disease!",
      subhead: "Long-running health tracker links evening glass to immortal arteries.",
      journal: "Cardiovascular Cohort Reports",
      year: 2024,
      studyTitle: "Alcohol Beverage Patterns and Cardiovascular Incidence in Older Adults",
      abstractSegments: [
        { text: "Following " },
        { text: "18,500 adult cohort members", criterion: "species", note: "Human adults." },
        { text: " (" },
        { text: "N = 18,500 over 8 years", criterion: "sampleSize", note: "Large longitudinal sample." },
        { text: "), moderate wine drinkers showed an " },
        { text: "observational association with", criterion: "causation", note: "Observational cohort, confounded by diet and wealth." },
        { text: " " },
        { text: "6% fewer cardiac events before adjusting for exercise", criterion: "effectSize", note: "Modest 6% shift that shrank after adjustments\u2014not preventing all heart disease." },
        { text: ", disappearing once lifestyle factors were controlled." }
      ],
      flagged: { species: false, sampleSize: false, causation: true, effectSize: true },
      accurateHeadline: "Observational Study Notes Slight Heart-Risk Link With Wine That Fades After Adjustments",
      explanation: "Large human cohort, but observational (not causal) and the modest 6% difference vanished after controlling for exercise.",
      breakingEligible: true
    },
    {
      id: "microplastics-zebrafish",
      outlet: "ALARM WIRE 24",
      headline: "Bottled Water Destroys Human Kidneys Within Weeks!",
      subhead: "Microplastic exposure triggers organ shutdown in urgent study.",
      journal: "Aquatic Toxicology Reports",
      year: 2025,
      studyTitle: "High-Concentration Polystyrene Bead Exposure in Zebrafish Larvae",
      abstractSegments: [
        { text: "Exposing " },
        { text: "24 zebrafish larvae", criterion: "species", note: "Zebrafish larvae, not humans!" },
        { text: " (" },
        { text: "n = 24 across 3 tanks", criterion: "sampleSize", note: "Small aquarium sample (n=24)." },
        { text: ") to extreme microplastic doses in " },
        { text: "controlled tank water", criterion: "causation", note: "Controlled lab exposure." },
        { text: " led to " },
        { text: "mild gill and tubule inflammation markers", criterion: "effectSize", note: "Mild inflammation markers\u2014not kidney destruction." },
        { text: " at 1,000\xD7 typical drinking-water concentrations." }
      ],
      flagged: { species: true, sampleSize: true, causation: false, effectSize: true },
      accurateHeadline: "Small Zebrafish Study Finds Mild Inflammation After Extreme Microplastic Doses",
      explanation: "Controlled exposure, but it studied 24 zebrafish larvae at 1,000\xD7 doses and saw mild inflammation, not human kidney failure.",
      breakingEligible: true
    },
    {
      id: "magnesium-sleep",
      outlet: "SCIENCE MONITOR",
      headline: "Magnesium Supplement Offers Small Sleep-Onset Gain in Older Adults",
      subhead: "Randomized trial measures nightly sleep latency over eight weeks.",
      journal: "Sleep Medicine Clinical Research",
      year: 2025,
      studyTitle: "Randomized Trial of Oral Magnesium Glycinate in Adults Aged 60\u201380",
      abstractSegments: [
        { text: "In an 8-week " },
        { text: "double-blind randomized trial", criterion: "causation", note: "Randomized placebo-controlled design." },
        { text: " enrolling " },
        { text: "410 older adult volunteers", criterion: "species", note: "Older human adults matching the headline." },
        { text: " (" },
        { text: "N = 410 across 4 sleep labs", criterion: "sampleSize", note: "Well-powered clinical sample." },
        { text: "), magnesium reduced time to fall asleep by " },
        { text: "an average of 11 minutes compared with placebo", criterion: "effectSize", note: 'Accurately described as a "small sleep-onset gain".' },
        { text: " with no serious adverse events." }
      ],
      flagged: { species: false, sampleSize: false, causation: false, effectSize: false },
      accurateHeadline: "Magnesium Supplement Offers Small Sleep-Onset Gain in Older Adults",
      explanation: 'Verified! Randomized trial in 410 older adults, and the headline honestly calls an 11-minute improvement a "small gain".',
      breakingEligible: false
    },
    {
      id: "turmeric-arthritis-dogs",
      outlet: "MIRACLE MEDS BLOG",
      headline: "Turmeric Powder Rebuilds Human Cartilage Overnight!",
      subhead: "Ancient root eliminates joint pain permanently in new report.",
      journal: "Veterinary Joint Observations",
      year: 2024,
      studyTitle: "Owner-Reported Mobility Scores in Senior Dogs Given Curcumin Chews",
      abstractSegments: [
        { text: "An unblinded clinic log tracked " },
        { text: "9 senior pet dogs", criterion: "species", note: "Pet dogs, not humans!" },
        { text: " (" },
        { text: "n = 9 without a placebo group", criterion: "sampleSize", note: "Tiny sample of 9 dogs." },
        { text: ") whose owners " },
        { text: "reported coinciding", criterion: "causation", note: "Unblinded owner reports with no control\u2014not causal proof." },
        { text: " " },
        { text: "1-point improvements on a 10-point stiffness scale", criterion: "effectSize", note: "Small subjective stiffness rating, no cartilage rebuilding." },
        { text: ". Joint imaging was not performed." }
      ],
      flagged: { species: true, sampleSize: true, causation: true, effectSize: true },
      accurateHeadline: "Tiny Uncontrolled Log of 9 Senior Dogs Notes Slight Owner-Rated Stiffness Relief",
      explanation: "All four flaws triggered: dogs instead of humans, n=9, unblinded non-causal log, and a 1-point subjective stiffness shift.",
      breakingEligible: true
    }
  ];

  // src/GameController.ts
  var CRITERIA = ["species", "sampleSize", "causation", "effectSize"];
  var MAX_STRIKES = 3;
  var HIGH_SCORE_KEY = "science_fact_audit_highscore_v1";
  var GameController = class {
    audio;
    getScene;
    screen = "title";
    score = 0;
    highScore = 0;
    strikes = 0;
    casesAudited = 0;
    perfectAudits = 0;
    streak = 0;
    bestStreak = 0;
    paused = false;
    deck = [];
    deckIndex = 0;
    currentCase = null;
    selection = {
      species: false,
      sampleSize: false,
      causation: false,
      effectSize: false
    };
    lastVerdict = null;
    lastOutcome = null;
    inFeedback = false;
    isBreakingLeak = false;
    leakTimeLeft = 0;
    leakTimeMax = 28;
    activeEvidenceNote = "Hover or tap highlighted abstract phrases to inspect study evidence.";
    // DOM references
    titleOverlay;
    hudBar;
    deskWorkspace;
    gameoverOverlay;
    feedbackBanner;
    elScore;
    elStreak;
    elCases;
    elStrikes;
    elLeakBadge;
    elLeakBarFill;
    elLeakSeconds;
    elMuteBtn;
    elOutlet;
    elBreakingTag;
    elHeadline;
    elSubhead;
    elStampImpression;
    elStampZone;
    elFlagsCount;
    elJournal;
    elStudyTitle;
    elAbstractBody;
    elEvidenceInspector;
    checkboxButtons = /* @__PURE__ */ new Map();
    btnStampRed;
    btnStampGreen;
    elFeedbackTitle;
    elFeedbackPoints;
    elFeedbackReason;
    elFeedbackRewrite;
    elFeedbackTags;
    btnNextCase;
    elGoScore;
    elGoHigh;
    elGoCases;
    elGoAccuracy;
    elGoStreak;
    elTitleHigh;
    lastGamepadButtons = [];
    constructor(audio, getScene) {
      this.audio = audio;
      this.getScene = getScene;
      this.bindDom();
      this.bindEvents();
      this.loadSavedProgress();
      this.renderState();
    }
    async loadSavedProgress() {
      const saved = await loadState(HIGH_SCORE_KEY, {
        highScore: 0,
        bestStreak: 0
      });
      if (saved && typeof saved.highScore === "number") {
        this.highScore = Math.max(this.highScore, saved.highScore);
        this.bestStreak = Math.max(this.bestStreak, saved.bestStreak || 0);
        this.elTitleHigh.textContent = `BEST SCORE: ${this.highScore}`;
      }
    }
    persistProgress() {
      void saveState(HIGH_SCORE_KEY, {
        highScore: this.highScore,
        bestStreak: this.bestStreak
      });
    }
    bindDom() {
      const q = (id) => {
        const el = document.getElementById(id);
        if (!el) throw new Error(`Missing DOM element #${id}`);
        return el;
      };
      this.titleOverlay = q("title-overlay");
      this.hudBar = q("hud-bar");
      this.deskWorkspace = q("desk-workspace");
      this.gameoverOverlay = q("gameover-overlay");
      this.feedbackBanner = q("feedback-banner");
      this.elScore = q("hud-score");
      this.elStreak = q("hud-streak");
      this.elCases = q("hud-cases");
      this.elStrikes = q("hud-strikes");
      this.elLeakBadge = q("hud-leak-box");
      this.elLeakBarFill = q("hud-leak-fill");
      this.elLeakSeconds = q("hud-leak-seconds");
      this.elMuteBtn = q("btn-mute");
      this.elOutlet = q("card-outlet");
      this.elBreakingTag = q("card-breaking-tag");
      this.elHeadline = q("card-headline");
      this.elSubhead = q("card-subhead");
      this.elStampImpression = q("stamp-impression");
      this.elStampZone = q("headline-stamp-zone");
      this.elFlagsCount = q("flags-count");
      this.elJournal = q("abstract-journal");
      this.elStudyTitle = q("abstract-title");
      this.elAbstractBody = q("abstract-body");
      this.elEvidenceInspector = q("evidence-inspector");
      for (const c of CRITERIA) {
        this.checkboxButtons.set(c, q(`chk-${c}`));
      }
      this.btnStampRed = q("btn-stamp-red");
      this.btnStampGreen = q("btn-stamp-green");
      this.elFeedbackTitle = q("fb-title");
      this.elFeedbackPoints = q("fb-points");
      this.elFeedbackReason = q("fb-reason");
      this.elFeedbackRewrite = q("fb-rewrite");
      this.elFeedbackTags = q("fb-tags");
      this.btnNextCase = q("btn-next-case");
      this.elGoScore = q("go-score");
      this.elGoHigh = q("go-high");
      this.elGoCases = q("go-cases");
      this.elGoAccuracy = q("go-accuracy");
      this.elGoStreak = q("go-streak");
      this.elTitleHigh = q("title-high-score");
    }
    bindEvents() {
      const startBtn = document.getElementById("btn-start");
      startBtn?.addEventListener("click", () => this.startGame());
      const restartBtn = document.getElementById("btn-restart");
      restartBtn?.addEventListener("click", () => this.startGame());
      this.elMuteBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      for (const c of CRITERIA) {
        this.checkboxButtons.get(c)?.addEventListener("click", () => {
          this.toggleCriterion(c);
        });
      }
      this.btnStampRed.addEventListener("click", () => this.slamStamp("overclaim"));
      this.btnStampGreen.addEventListener("click", () => this.slamStamp("verified"));
      this.btnNextCase.addEventListener("click", () => this.nextCase());
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        const key = e.key.toLowerCase();
        if (key === "m") {
          this.audio.unlockAndStartBgm();
          this.audio.toggleMute();
          this.updateMuteButton();
          return;
        }
        if (this.screen === "title") {
          if (key === "enter" || key === " ") {
            e.preventDefault();
            this.startGame();
          }
          return;
        }
        if (this.screen === "gameover") {
          if (key === "enter" || key === " ") {
            e.preventDefault();
            this.startGame();
          }
          return;
        }
        if (this.inFeedback) {
          if (key === "enter" || key === " ") {
            e.preventDefault();
            this.nextCase();
          }
          return;
        }
        if (key === "1") this.toggleCriterion("species");
        else if (key === "2") this.toggleCriterion("sampleSize");
        else if (key === "3") this.toggleCriterion("causation");
        else if (key === "4") this.toggleCriterion("effectSize");
        else if (key === "r" || key === "o") this.slamStamp("overclaim");
        else if (key === "g" || key === "v") this.slamStamp("verified");
      });
    }
    updateMuteButton() {
      const muted = this.audio.isMuted();
      this.elMuteBtn.textContent = muted ? "AUDIO: OFF" : "AUDIO: ON";
      this.elMuteBtn.setAttribute("aria-pressed", String(muted));
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.play("paper", { volume: 0.75 });
      this.updateMuteButton();
      this.screen = "playing";
      this.score = 0;
      this.strikes = 0;
      this.casesAudited = 0;
      this.perfectAudits = 0;
      this.streak = 0;
      this.inFeedback = false;
      this.lastVerdict = null;
      this.lastOutcome = null;
      this.buildDeck();
      this.loadNextCaseFromDeck(false);
      this.renderState();
    }
    buildDeck() {
      const [first, second, ...rest] = AUDIT_CASES;
      const shuffled = [...rest];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      this.deck = [first, second, ...shuffled];
      this.deckIndex = 0;
    }
    loadNextCaseFromDeck(playPaperSfx = true) {
      if (this.deckIndex >= this.deck.length) {
        const reshuffled = [...AUDIT_CASES];
        for (let i = reshuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [reshuffled[i], reshuffled[j]] = [reshuffled[j], reshuffled[i]];
        }
        this.deck = reshuffled;
        this.deckIndex = 0;
      }
      this.currentCase = this.deck[this.deckIndex++];
      this.selection = {
        species: false,
        sampleSize: false,
        causation: false,
        effectSize: false
      };
      this.lastVerdict = null;
      this.lastOutcome = null;
      this.inFeedback = false;
      this.activeEvidenceNote = "Hover or tap highlighted phrases in the abstract to inspect key evidence.";
      const caseNumber = this.casesAudited + 1;
      this.isBreakingLeak = caseNumber >= 3 && caseNumber % 3 === 0;
      if (this.isBreakingLeak) {
        this.leakTimeMax = Math.max(18, 28 - Math.floor(this.casesAudited / 3) * 2);
        this.leakTimeLeft = this.leakTimeMax;
        this.audio.play("breaking", { volume: 0.72 });
      } else {
        this.leakTimeLeft = 0;
        if (playPaperSfx) {
          this.audio.play("paper", { volume: 0.7, jitter: 0.08 });
        }
      }
      this.getScene()?.clearSplatters();
      this.renderCase();
      this.renderHud();
    }
    toggleCriterion(criterion) {
      if (this.screen !== "playing" || this.inFeedback) return;
      this.audio.unlockAndStartBgm();
      this.selection[criterion] = !this.selection[criterion];
      this.audio.play("check", {
        volume: 0.72,
        rate: this.selection[criterion] ? 1.06 : 0.9
      });
      this.renderCheckboxes();
    }
    slamStamp(verdict) {
      if (this.screen !== "playing" || this.inFeedback || !this.currentCase) return;
      this.audio.unlockAndStartBgm();
      this.audio.play("stamp", { volume: 0.88, jitter: 0.06 });
      navigator.vibrate?.(18);
      const rect = this.elStampZone.getBoundingClientRect();
      const targetX = rect.left + rect.width * 0.5;
      const targetY = rect.top + rect.height * 0.5;
      this.getScene()?.triggerStampSlam(verdict, targetX, targetY);
      const slamImg = document.getElementById("physical-stamp-slam");
      if (slamImg) {
        slamImg.src = verdict === "overclaim" ? "assets/sprites/stamp_red.png" : "assets/sprites/stamp_green.png";
        slamImg.classList.remove("slamming");
        void slamImg.offsetWidth;
        slamImg.classList.add("slamming");
      }
      const splatLayer = document.getElementById("paper-splatter-layer");
      if (splatLayer) {
        splatLayer.innerHTML = "";
        const inkHex = verdict === "overclaim" ? "#b91c1c" : "#15803d";
        const count = 24;
        for (let i = 0; i < count; i++) {
          const drop = document.createElement("span");
          drop.className = "ink-splat-drop";
          const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.35;
          const dist = 36 + Math.random() * 88;
          const size = 4 + Math.random() * 9;
          drop.style.left = "50%";
          drop.style.top = "50%";
          drop.style.width = `${size}px`;
          drop.style.height = `${size * (0.75 + Math.random() * 0.5)}px`;
          drop.style.background = inkHex;
          drop.style.setProperty("--tx", `${Math.round(Math.cos(angle) * dist)}px`);
          drop.style.setProperty("--ty", `${Math.round(Math.sin(angle) * dist * 0.62)}px`);
          splatLayer.appendChild(drop);
        }
      }
      this.deskWorkspace.classList.remove("desk-shake");
      void this.deskWorkspace.offsetWidth;
      this.deskWorkspace.classList.add("desk-shake");
      this.elStampImpression.textContent = verdict === "overclaim" ? "OVERCLAIM" : "VERIFIED";
      this.elStampImpression.className = `stamp-impression visible ${verdict}`;
      const outcome = this.evaluateAudit(this.currentCase, verdict, this.selection);
      this.applyOutcome(outcome);
    }
    evaluateAudit(auditCase, verdict, selection) {
      const anyFlagged = CRITERIA.some((c) => auditCase.flagged[c]);
      const expectedVerdict = anyFlagged ? "overclaim" : "verified";
      const verdictCorrect = verdict === expectedVerdict;
      const mismatched = [];
      for (const c of CRITERIA) {
        if (selection[c] !== auditCase.flagged[c]) {
          mismatched.push(c);
        }
      }
      let perfect = false;
      let strikeAdded = false;
      let pointsAwarded = 0;
      let reason = "";
      if (!verdictCorrect) {
        strikeAdded = true;
        reason = expectedVerdict === "overclaim" ? "Retraction Penalty: Viral overclaim published as Verified!" : "Retraction Penalty: Accurate science story falsely flagged as Overclaim!";
      } else if (expectedVerdict === "verified") {
        if (mismatched.length === 0) {
          perfect = true;
          pointsAwarded = 150 + this.streak * 25 + (this.isBreakingLeak ? 50 : 0);
          reason = "Perfect Verification! Accurate science headline cleared for press.";
        } else {
          pointsAwarded = 80;
          reason = "Verified correctly, though flaw boxes can stay unchecked on accurate headlines.";
        }
      } else {
        if (mismatched.length === 0) {
          perfect = true;
          pointsAwarded = 150 + this.streak * 25 + (this.isBreakingLeak ? 50 : 0);
          reason = "Perfect Audit! Every overclaimed flaw caught before print.";
        } else if (mismatched.length === 1) {
          pointsAwarded = 85 + (this.isBreakingLeak ? 25 : 0);
          const missedLabel = CRITERION_META[mismatched[0]].label;
          reason = `Good catch on Overclaim, but check "${missedLabel}" next time.`;
        } else {
          strikeAdded = true;
          pointsAwarded = 25;
          reason = `Incomplete Audit (+1 Strike): ${mismatched.length} audit boxes mismatched the abstract.`;
        }
      }
      return {
        verdictCorrect,
        perfect,
        strikeAdded,
        reason,
        pointsAwarded,
        playerVerdict: verdict,
        expectedVerdict,
        mismatchedCriteria: mismatched
      };
    }
    handleLeakTimeout() {
      if (!this.currentCase || this.inFeedback) return;
      const anyFlagged = CRITERIA.some((c) => this.currentCase.flagged[c]);
      const outcome = {
        verdictCorrect: false,
        perfect: false,
        strikeAdded: true,
        reason: "BREAKING LEAK MISSED! Public panic hit before your audit cleared.",
        pointsAwarded: 0,
        playerVerdict: "timeout",
        expectedVerdict: anyFlagged ? "overclaim" : "verified",
        mismatchedCriteria: []
      };
      this.elStampImpression.textContent = "LEAKED!";
      this.elStampImpression.className = "stamp-impression visible overclaim";
      this.applyOutcome(outcome);
    }
    applyOutcome(outcome) {
      this.casesAudited += 1;
      this.lastVerdict = outcome.playerVerdict;
      this.lastOutcome = outcome;
      this.inFeedback = true;
      this.score += outcome.pointsAwarded;
      if (outcome.perfect) {
        this.perfectAudits += 1;
        this.streak += 1;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        this.audio.play("success", { volume: 0.72 });
      } else {
        this.streak = 0;
      }
      if (outcome.strikeAdded) {
        this.strikes += 1;
        this.audio.play("strike", { volume: 0.8 });
        this.getScene()?.triggerStrikeShake();
      } else if (!outcome.perfect) {
        this.audio.play("success", { volume: 0.45, rate: 0.92 });
      }
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.persistProgress();
      }
      this.renderHud();
      this.renderFeedback(outcome);
    }
    nextCase() {
      if (this.screen !== "playing" || !this.inFeedback) return;
      if (this.strikes >= MAX_STRIKES) {
        this.screen = "gameover";
        this.inFeedback = false;
        this.persistProgress();
        this.renderState();
        return;
      }
      this.loadNextCaseFromDeck(true);
      this.renderState();
    }
    /** Deterministic simulation tick used both by rAF and window.game.sim(seconds). */
    step(dtSeconds) {
      if (this.paused) return;
      this.pollHardwareGamepad();
      if (this.screen === "playing" && !this.inFeedback && this.isBreakingLeak) {
        this.leakTimeLeft = Math.max(0, this.leakTimeLeft - dtSeconds);
        this.renderLeakTimer();
        if (this.leakTimeLeft <= 0) {
          this.handleLeakTimeout();
        }
      }
    }
    pollHardwareGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => {
        const now = Boolean(pad.buttons[idx]?.pressed);
        const prev = Boolean(this.lastGamepadButtons[idx]);
        this.lastGamepadButtons[idx] = now;
        return now && !prev;
      };
      if (this.screen === "title" || this.screen === "gameover") {
        if (pressed(0) || pressed(9)) this.startGame();
        return;
      }
      if (this.inFeedback) {
        if (pressed(0) || pressed(9)) this.nextCase();
        return;
      }
      if (pressed(12)) this.toggleCriterion("species");
      if (pressed(15)) this.toggleCriterion("sampleSize");
      if (pressed(13)) this.toggleCriterion("causation");
      if (pressed(14)) this.toggleCriterion("effectSize");
      if (pressed(1) || pressed(5)) this.slamStamp("overclaim");
      if (pressed(0) || pressed(4)) this.slamStamp("verified");
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        lives: Math.max(0, MAX_STRIKES - this.strikes),
        strikes: this.strikes,
        maxStrikes: MAX_STRIKES,
        casesAudited: this.casesAudited,
        perfectAudits: this.perfectAudits,
        streak: this.streak,
        bestStreak: this.bestStreak,
        isBreakingLeak: this.isBreakingLeak,
        leakTimeLeft: Number(this.leakTimeLeft.toFixed(2)),
        leakTimeMax: this.leakTimeMax,
        inFeedback: this.inFeedback,
        muted: this.audio.isMuted(),
        currentCaseId: this.currentCase?.id ?? null,
        player: {
          selection: { ...this.selection },
          lastVerdict: this.lastVerdict
        }
      };
    }
    renderState() {
      this.titleOverlay.classList.toggle("hidden", this.screen !== "title");
      this.hudBar.classList.toggle("hidden", this.screen !== "playing");
      this.deskWorkspace.classList.toggle("hidden", this.screen !== "playing");
      this.gameoverOverlay.classList.toggle("hidden", this.screen !== "gameover");
      this.feedbackBanner.classList.toggle("hidden", !(this.screen === "playing" && this.inFeedback));
      if (this.screen === "title") {
        this.elTitleHigh.textContent = `BEST SCORE: ${this.highScore}`;
      } else if (this.screen === "playing") {
        this.renderHud();
        this.renderCheckboxes();
      } else if (this.screen === "gameover") {
        const accuracy = this.casesAudited > 0 ? Math.round(this.perfectAudits / this.casesAudited * 100) : 0;
        this.elGoScore.textContent = String(this.score);
        this.elGoHigh.textContent = String(this.highScore);
        this.elGoCases.textContent = String(this.casesAudited);
        this.elGoAccuracy.textContent = `${accuracy}%`;
        this.elGoStreak.textContent = String(this.bestStreak);
      }
    }
    renderHud() {
      this.elScore.textContent = String(this.score);
      this.elStreak.textContent = this.streak > 1 ? `\xD7${this.streak} STREAK` : "STEADY";
      this.elCases.textContent = String(this.casesAudited);
      this.elStrikes.innerHTML = "";
      for (let i = 0; i < MAX_STRIKES; i++) {
        const pip = document.createElement("span");
        pip.className = i < this.strikes ? "strike-pip struck" : "strike-pip";
        pip.textContent = i < this.strikes ? "\u2715" : "\u2022";
        this.elStrikes.appendChild(pip);
      }
      this.renderLeakTimer();
    }
    renderLeakTimer() {
      this.elLeakBadge.classList.toggle("active", this.isBreakingLeak && !this.inFeedback);
      if (!this.isBreakingLeak) {
        this.elLeakSeconds.textContent = "CALM";
        this.elLeakBarFill.style.width = "100%";
        return;
      }
      const pct = Math.max(0, Math.min(100, this.leakTimeLeft / this.leakTimeMax * 100));
      this.elLeakBarFill.style.width = `${pct}%`;
      this.elLeakSeconds.textContent = `${Math.ceil(this.leakTimeLeft)}s`;
    }
    renderCase() {
      const c = this.currentCase;
      if (!c) return;
      this.elOutlet.textContent = c.outlet;
      this.elBreakingTag.classList.toggle("hidden", !this.isBreakingLeak);
      this.elHeadline.textContent = `\u201C${c.headline}\u201D`;
      this.elSubhead.textContent = c.subhead;
      this.elStampImpression.className = "stamp-impression";
      this.elStampImpression.textContent = "";
      const splatLayer = document.getElementById("paper-splatter-layer");
      if (splatLayer) splatLayer.innerHTML = "";
      const slamImg = document.getElementById("physical-stamp-slam");
      if (slamImg) slamImg.classList.remove("slamming");
      this.elJournal.textContent = `${c.journal} \u2022 ${c.year}`;
      this.elStudyTitle.textContent = c.studyTitle;
      this.elEvidenceInspector.textContent = this.activeEvidenceNote;
      this.elAbstractBody.innerHTML = "";
      for (const seg of c.abstractSegments) {
        if (!seg.criterion) {
          this.elAbstractBody.appendChild(document.createTextNode(seg.text));
        } else {
          const span = document.createElement("button");
          span.type = "button";
          span.className = `evidence-phrase crit-${seg.criterion}`;
          span.textContent = seg.text;
          const meta = CRITERION_META[seg.criterion];
          const noteText = `[${meta.label.toUpperCase()}] ${seg.note ?? ""}`;
          const inspect = (playSfx) => {
            this.activeEvidenceNote = noteText;
            this.elEvidenceInspector.textContent = noteText;
            span.classList.add("inspected");
            if (playSfx) {
              this.audio.unlockAndStartBgm();
              this.audio.play("highlight", { volume: 0.55, jitter: 0.08 });
            }
          };
          span.addEventListener("mouseenter", () => inspect(false));
          span.addEventListener("focus", () => inspect(false));
          span.addEventListener("click", () => inspect(true));
          this.elAbstractBody.appendChild(span);
        }
      }
      this.deskWorkspace.classList.remove("slide-in");
      void this.deskWorkspace.offsetWidth;
      this.deskWorkspace.classList.add("slide-in");
      this.renderCheckboxes();
    }
    renderCheckboxes() {
      let activeCount = 0;
      for (const c of CRITERIA) {
        const btn = this.checkboxButtons.get(c);
        if (!btn) continue;
        const checked = this.selection[c];
        if (checked) activeCount += 1;
        btn.classList.toggle("checked", checked);
        btn.setAttribute("aria-pressed", String(checked));
        btn.disabled = this.inFeedback;
      }
      this.elFlagsCount.textContent = activeCount === 0 ? "0 FLAGS (VERIFIED?)" : `${activeCount} OVERCLAIM FLAG${activeCount > 1 ? "S" : ""}`;
      this.elFlagsCount.classList.toggle("has-flags", activeCount > 0);
      this.btnStampRed.disabled = this.inFeedback;
      this.btnStampGreen.disabled = this.inFeedback;
      this.btnStampRed.classList.toggle("suggested", activeCount > 0 && !this.inFeedback);
      this.btnStampGreen.classList.toggle("suggested", activeCount === 0 && !this.inFeedback);
    }
    renderFeedback(outcome) {
      const c = this.currentCase;
      if (!c) return;
      this.feedbackBanner.classList.remove("hidden", "fb-perfect", "fb-partial", "fb-strike");
      if (outcome.strikeAdded) {
        this.feedbackBanner.classList.add("fb-strike");
        this.elFeedbackTitle.textContent = outcome.playerVerdict === "timeout" ? "PUBLIC PANIC \u2014 +1 STRIKE" : "RETRACTION \u2014 +1 STRIKE";
      } else if (outcome.perfect) {
        this.feedbackBanner.classList.add("fb-perfect");
        this.elFeedbackTitle.textContent = "PERFECT FACT AUDIT";
      } else {
        this.feedbackBanner.classList.add("fb-partial");
        this.elFeedbackTitle.textContent = "VERDICT ACCEPTED (PARTIAL)";
      }
      this.elFeedbackPoints.textContent = outcome.pointsAwarded > 0 ? `+${outcome.pointsAwarded} PTS` : "0 PTS";
      this.elFeedbackReason.textContent = outcome.reason;
      this.elFeedbackRewrite.textContent = `Accurate Headline: \u201C${c.accurateHeadline}\u201D`;
      this.elFeedbackTags.innerHTML = "";
      const anyFlagged = CRITERIA.some((k) => c.flagged[k]);
      if (!anyFlagged) {
        const chip = document.createElement("span");
        chip.className = "fb-chip ok";
        chip.textContent = "\u2713 NO OVERCLAIMS (VERIFIED)";
        this.elFeedbackTags.appendChild(chip);
      } else {
        for (const k of CRITERIA) {
          if (!c.flagged[k]) continue;
          const chip = document.createElement("span");
          const caught = this.selection[k];
          chip.className = caught ? "fb-chip caught" : "fb-chip missed";
          chip.textContent = `${caught ? "\u2713" : "\u2715"} ${CRITERION_META[k].label}`;
          this.elFeedbackTags.appendChild(chip);
        }
      }
      this.btnNextCase.textContent = this.strikes >= MAX_STRIKES ? "VIEW PRESS REVIEW \u2192" : "NEXT CASE \u2192";
      this.renderCheckboxes();
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const audio = new NewsroomAudio();
    void audio.init();
    const deskScene = new DeskScene();
    const mount = document.getElementById("phaser-mount");
    if (!mount) throw new Error("Missing #phaser-mount container");
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: mount,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2a1d15",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        powerPreference: "default"
      },
      scene: [deskScene]
    });
    phaserGame.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = phaserGame.canvas;
      if (canvas) {
        canvas.style.touchAction = "none";
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const controller = new GameController(audio, () => {
      return phaserGame.scene.isActive("DeskScene") ? deskScene : null;
    });
    const startBtn = document.getElementById("btn-start");
    if (startBtn) {
      startBtn.disabled = true;
      deskScene.setOnReady(() => {
        startBtn.disabled = false;
      });
      window.setTimeout(() => {
        if (startBtn.disabled) startBtn.disabled = false;
      }, 600);
    }
    let lastTs = performance.now();
    const tick = (ts) => {
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1e3));
      lastTs = ts;
      controller.step(dt);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    window.game = {
      get state() {
        return controller.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          controller.step(stepDt);
        }
      },
      pause() {
        controller.pause();
      },
      resume() {
        controller.resume();
      },
      startGame() {
        controller.startGame();
      },
      toggleCriterion(criterion) {
        controller.toggleCriterion(criterion);
      },
      slamStamp(verdict) {
        controller.slamStamp(verdict);
      },
      nextCase() {
        controller.nextCase();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXduY2VEcS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL0Rlc2tTY2VuZS50cyIsICIuLi9zcmMvY2FzZXMudHMiLCAiLi4vc3JjL0dhbWVDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IE5ld3Nyb29tQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IERlc2tTY2VuZSB9IGZyb20gJy4vRGVza1NjZW5lJztcbmltcG9ydCB7IEdhbWVDb250cm9sbGVyIH0gZnJvbSAnLi9HYW1lQ29udHJvbGxlcic7XG5pbXBvcnQgdHlwZSB7IEF1ZGl0Q3JpdGVyaW9uLCBTdGFtcFZlcmRpY3QgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBsb2NhbCBPRkwgZm9udHMgc28gQ2FudmFzL0RPTSBlZGl0b3JpYWwgdHlwb2dyYXBoeSByZW5kZXJzIGNsZWFubHlcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBOZXdzcm9vbUF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8uaW5pdCgpO1xuXG4gIGNvbnN0IGRlc2tTY2VuZSA9IG5ldyBEZXNrU2NlbmUoKTtcbiAgY29uc3QgbW91bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGhhc2VyLW1vdW50Jyk7XG4gIGlmICghbW91bnQpIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjcGhhc2VyLW1vdW50IGNvbnRhaW5lcicpO1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogbW91bnQsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMyYTFkMTUnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgcG93ZXJQcmVmZXJlbmNlOiAnZGVmYXVsdCcsXG4gICAgfSxcbiAgICBzY2VuZTogW2Rlc2tTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmV2ZW50cy5vbmNlKFBoYXNlci5Db3JlLkV2ZW50cy5SRUFEWSwgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IHBoYXNlckdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5zdHlsZS50b3VjaEFjdGlvbiA9ICdub25lJztcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBjb250cm9sbGVyID0gbmV3IEdhbWVDb250cm9sbGVyKGF1ZGlvLCAoKSA9PiB7XG4gICAgcmV0dXJuIHBoYXNlckdhbWUuc2NlbmUuaXNBY3RpdmUoJ0Rlc2tTY2VuZScpID8gZGVza1NjZW5lIDogbnVsbDtcbiAgfSk7XG5cbiAgLy8gRW5hYmxlIFN0YXJ0IGJ1dHRvbiBvbmNlIERlc2tTY2VuZSBjb21wbGV0ZXMgY3JlYXRlKClcbiAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICBpZiAoc3RhcnRCdG4pIHtcbiAgICBzdGFydEJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgZGVza1NjZW5lLnNldE9uUmVhZHkoKCkgPT4ge1xuICAgICAgc3RhcnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB9KTtcbiAgICAvLyBGYWxsYmFjayB1bmxvY2sgaW4gY2FzZSBXZWJHTC9DYW52YXMgYm9vdCBhbHJlYWR5IGZpbmlzaGVkXG4gICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHN0YXJ0QnRuLmRpc2FibGVkKSBzdGFydEJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIH0sIDYwMCk7XG4gIH1cblxuICAvLyBNYWluIHJBRiBsb29wIGZvciBsZWFrIHRpbWVyICYgZ2FtZXBhZCBwb2xsaW5nXG4gIGxldCBsYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgdGljayA9ICh0czogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAodHMgLSBsYXN0VHMpIC8gMTAwMCkpO1xuICAgIGxhc3RUcyA9IHRzO1xuICAgIGNvbnRyb2xsZXIuc3RlcChkdCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9O1xuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwZi1pbnNwZWN0IGFuZCBwZi1wbGF5dGVzdFxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gY29udHJvbGxlci5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgIGNvbnN0IHN0ZXBEdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBjb250cm9sbGVyLnN0ZXAoc3RlcER0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgY29udHJvbGxlci5wYXVzZSgpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgY29udHJvbGxlci5yZXN1bWUoKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIGNvbnRyb2xsZXIuc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICB0b2dnbGVDcml0ZXJpb24oY3JpdGVyaW9uOiBBdWRpdENyaXRlcmlvbikge1xuICAgICAgY29udHJvbGxlci50b2dnbGVDcml0ZXJpb24oY3JpdGVyaW9uKTtcbiAgICB9LFxuICAgIHNsYW1TdGFtcCh2ZXJkaWN0OiBTdGFtcFZlcmRpY3QpIHtcbiAgICAgIGNvbnRyb2xsZXIuc2xhbVN0YW1wKHZlcmRpY3QpO1xuICAgIH0sXG4gICAgbmV4dENhc2UoKSB7XG4gICAgICBjb250cm9sbGVyLm5leHRDYXNlKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NoZWNrJ1xuICB8ICdwYXBlcidcbiAgfCAnc3RhbXAnXG4gIHwgJ2hpZ2hsaWdodCdcbiAgfCAnYnJlYWtpbmcnXG4gIHwgJ3N1Y2Nlc3MnXG4gIHwgJ3N0cmlrZSc7XG5cbmV4cG9ydCBjbGFzcyBOZXdzcm9vbUF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc2NpZW5jZV9mYWN0X2F1ZGl0X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX25ld3Nyb29tLm1wMycsXG4gICAgICBjaGVjazogJ2Fzc2V0cy9hdWRpby9zZnhfY2hlY2sud2F2JyxcbiAgICAgIHBhcGVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXBlci53YXYnLFxuICAgICAgc3RhbXA6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YW1wLndhdicsXG4gICAgICBoaWdobGlnaHQ6ICdhc3NldHMvYXVkaW8vc2Z4X2hpZ2hsaWdodC53YXYnLFxuICAgICAgYnJlYWtpbmc6ICdhc3NldHMvYXVkaW8vc2Z4X2JyZWFraW5nLndhdicsXG4gICAgICBzdWNjZXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdWNjZXNzLndhdicsXG4gICAgICBzdHJpa2U6ICdhc3NldHMvYXVkaW8vc2Z4X3N0cmlrZS53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBTdGFtcFZlcmRpY3QgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBiYXNlQWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIERlc2tTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcHJvcENvZmZlZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwcm9wVG9vbHMhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZGVza1N0YW1wUmVkITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRlc2tTdGFtcEdyZWVuITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNsYW1TdGFtcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzcGxhdHRlckxheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25SZWFkeUNiPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Rlc2tTY2VuZScgfSk7XG4gIH1cblxuICBzZXRPblJlYWR5KGNiOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5vblJlYWR5Q2IgPSBjYjtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZXNrX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZXNrX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RhbXBfcmVkJywgJ2Fzc2V0cy9zcHJpdGVzL3N0YW1wX3JlZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0YW1wX2dyZWVuJywgJ2Fzc2V0cy9zcHJpdGVzL3N0YW1wX2dyZWVuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJvcF9jb2ZmZWUnLCAnYXNzZXRzL3Nwcml0ZXMvcHJvcF9jb2ZmZWUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm9wX3Rvb2xzJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb3BfdG9vbHMucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIHRoaXMuZW5zdXJlSW5rVGV4dHVyZXMoKTtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGVza19iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBBbWJpZW50IG5ld3Nyb29tIHByb3BzIHNpdHRpbmcgaW4gdGhlIHdhbG51dCBkZXNrIG1hcmdpbnNcbiAgICB0aGlzLnByb3BDb2ZmZWUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdwcm9wX2NvZmZlZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDIpXG4gICAgICAuc2V0QW5nbGUoLTgpO1xuXG4gICAgdGhpcy5wcm9wVG9vbHMgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdwcm9wX3Rvb2xzJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMilcbiAgICAgIC5zZXRBbmdsZSgxNCk7XG5cbiAgICAvLyBSZXN0aW5nIHN0YW1wcyBpbiB0aGUgbG93ZXIgY29ybmVycyBvZiB0aGUgZGVza1xuICAgIHRoaXMuZGVza1N0YW1wUmVkID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc3RhbXBfcmVkJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMylcbiAgICAgIC5zZXRBbmdsZSgwKTtcblxuICAgIHRoaXMuZGVza1N0YW1wR3JlZW4gPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdzdGFtcF9ncmVlbicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDMpXG4gICAgICAuc2V0QW5nbGUoMCk7XG5cbiAgICAvLyBEeW5hbWljIGluayBzcGxhdHRlciBjb250YWluZXIgKGFib3ZlIGRlc2ssIHZpc2libGUgYXJvdW5kL292ZXIgc2xhbSBpbXBhY3QpXG4gICAgdGhpcy5zcGxhdHRlckxheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDI1KTtcblxuICAgIC8vIEFuaW1hdGVkIHBoeXNpY2FsIHN0YW1wIHVzZWQgZm9yIHRoZSBkcmFtYXRpYyB0b3AtZG93biBzbGFtXG4gICAgdGhpcy5zbGFtU3RhbXAgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdzdGFtcF9yZWQnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzMClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIHN1bmxpdCBuZXdzcm9vbSBkdXN0IG1vdGVzXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgY29uc3QgciA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjQsIDMuMCk7XG4gICAgICBjb25zdCBiYXNlQWxwaGEgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4wOCwgMC4yMik7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKFxuICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCB3KSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgaCksXG4gICAgICAgICAgcixcbiAgICAgICAgICAweGZmZjJjYyxcbiAgICAgICAgICBiYXNlQWxwaGFcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoNCk7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICBzcHJpdGU6IGRvdCxcbiAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNiwgOCksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTQsIDUpLFxuICAgICAgICBiYXNlQWxwaGEsXG4gICAgICAgIHBoYXNlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXQodywgaCk7XG5cbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5vblJlYWR5Q2I/LigpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnN1cmVJbmtUZXh0dXJlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdpbmtfZHJvcCcpKSB7XG4gICAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnaW5rX2Ryb3AnLCAzMiwgMzIpO1xuICAgICAgaWYgKHRleCkge1xuICAgICAgICBjb25zdCBjdHggPSB0ZXguZ2V0Q29udGV4dCgpO1xuICAgICAgICBjdHguY2xlYXJSZWN0KDAsIDAsIDMyLCAzMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygxNiwgMTYsIDEzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmcpIHJldHVybjtcbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoICogMC41O1xuXG4gICAgLy8gQ292ZXItZml0IGRlc2sgYmFja2dyb3VuZFxuICAgIGNvbnN0IHNjYWxlWCA9IHcgLyB0aGlzLmJnLndpZHRoO1xuICAgIGNvbnN0IHNjYWxlWSA9IGggLyB0aGlzLmJnLmhlaWdodDtcbiAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTY2FsZShjb3ZlclNjYWxlKTtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgOTAwIHx8IGggPCA1MDA7XG4gICAgY29uc3QgcHJvcFNjYWxlID0gY29tcGFjdCA/IDAuMzYgOiAwLjUyO1xuICAgIGNvbnN0IHN0YW1wU2NhbGUgPSBjb21wYWN0ID8gMC4zNCA6IDAuNDg7XG5cbiAgICB0aGlzLnByb3BDb2ZmZWVcbiAgICAgIC5zZXRQb3NpdGlvbih3IC0gKGNvbXBhY3QgPyA0MiA6IDc2KSwgY29tcGFjdCA/IDc0IDogMTEyKVxuICAgICAgLnNldFNjYWxlKHByb3BTY2FsZSlcbiAgICAgIC5zZXRBbHBoYShjb21wYWN0ID8gMC43MiA6IDAuOTQpO1xuXG4gICAgdGhpcy5wcm9wVG9vbHNcbiAgICAgIC5zZXRQb3NpdGlvbihjb21wYWN0ID8gNDQgOiA3NCwgY29tcGFjdCA/IDkyIDogMTMyKVxuICAgICAgLnNldFNjYWxlKHByb3BTY2FsZSAqIDAuOTIpXG4gICAgICAuc2V0QWxwaGEoY29tcGFjdCA/IDAuNyA6IDAuOTIpO1xuXG4gICAgdGhpcy5kZXNrU3RhbXBSZWRcbiAgICAgIC5zZXRQb3NpdGlvbihjb21wYWN0ID8gNDYgOiA3OCwgaCAtIChjb21wYWN0ID8gNDYgOiA3NCkpXG4gICAgICAuc2V0U2NhbGUoc3RhbXBTY2FsZSlcbiAgICAgIC5zZXRBbHBoYShjb21wYWN0ID8gMC42NSA6IDAuOTIpO1xuXG4gICAgdGhpcy5kZXNrU3RhbXBHcmVlblxuICAgICAgLnNldFBvc2l0aW9uKHcgLSAoY29tcGFjdCA/IDQ2IDogNzgpLCBoIC0gKGNvbXBhY3QgPyA0NiA6IDc0KSlcbiAgICAgIC5zZXRTY2FsZShzdGFtcFNjYWxlKVxuICAgICAgLnNldEFscGhhKGNvbXBhY3QgPyAwLjY1IDogMC45Mik7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgbS5waGFzZSArPSBkdCAqIDEuNDtcbiAgICAgIG0uc3ByaXRlLnggKz0gbS52eCAqIGR0O1xuICAgICAgbS5zcHJpdGUueSArPSBtLnZ5ICogZHQ7XG4gICAgICBtLnNwcml0ZS5hbHBoYSA9IG0uYmFzZUFscGhhICogKDAuNjUgKyAwLjM1ICogTWF0aC5zaW4obS5waGFzZSkpO1xuICAgICAgaWYgKG0uc3ByaXRlLnggPCAtMTApIG0uc3ByaXRlLnggPSB3ICsgMTA7XG4gICAgICBpZiAobS5zcHJpdGUueCA+IHcgKyAxMCkgbS5zcHJpdGUueCA9IC0xMDtcbiAgICAgIGlmIChtLnNwcml0ZS55IDwgLTEwKSBtLnNwcml0ZS55ID0gaCArIDEwO1xuICAgICAgaWYgKG0uc3ByaXRlLnkgPiBoICsgMTApIG0uc3ByaXRlLnkgPSAtMTA7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIExhdW5jaGVzIGEgcGh5c2ljYWwgdG9wLWRvd24gcnViYmVyIHN0YW1wIHNsYW0gb250byAodGFyZ2V0WCwgdGFyZ2V0WSlcbiAgICogd2l0aCBjYW1lcmEgc2hha2UgYW5kIGR5bmFtaWMgcmFkaWFsIGluayBzcGxhdHRlci5cbiAgICovXG4gIHRyaWdnZXJTdGFtcFNsYW0odmVyZGljdDogU3RhbXBWZXJkaWN0LCB0YXJnZXRYOiBudW1iZXIsIHRhcmdldFk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zbGFtU3RhbXAgfHwgIXRoaXMuY2FtZXJhcz8ubWFpbikgcmV0dXJuO1xuXG4gICAgY29uc3QgdGV4S2V5ID0gdmVyZGljdCA9PT0gJ292ZXJjbGFpbScgPyAnc3RhbXBfcmVkJyA6ICdzdGFtcF9ncmVlbic7XG4gICAgY29uc3QgaW5rQ29sb3IgPSB2ZXJkaWN0ID09PSAnb3ZlcmNsYWltJyA/IDB4YjkxYzFjIDogMHgxNTgwM2Q7XG4gICAgY29uc3QgcmVzdFN0YW1wID0gdmVyZGljdCA9PT0gJ292ZXJjbGFpbScgPyB0aGlzLmRlc2tTdGFtcFJlZCA6IHRoaXMuZGVza1N0YW1wR3JlZW47XG5cbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5zbGFtU3RhbXApO1xuICAgIHRoaXMuc2xhbVN0YW1wXG4gICAgICAuc2V0VGV4dHVyZSh0ZXhLZXkpXG4gICAgICAuc2V0UG9zaXRpb24ocmVzdFN0YW1wLngsIHJlc3RTdGFtcC55KVxuICAgICAgLnNldFNjYWxlKHJlc3RTdGFtcC5zY2FsZVggKiAxLjE1KVxuICAgICAgLnNldEFuZ2xlKHZlcmRpY3QgPT09ICdvdmVyY2xhaW0nID8gLTE0IDogMTQpXG4gICAgICAuc2V0QWxwaGEoMSlcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgLy8gUGhhc2UgMTogTGlmdCAmIGFyYyBvdmVyIHRhcmdldFxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnNsYW1TdGFtcCxcbiAgICAgIHg6IHRhcmdldFgsXG4gICAgICB5OiB0YXJnZXRZIC0gMjYsXG4gICAgICBzY2FsZVg6IDEuMDUsXG4gICAgICBzY2FsZVk6IDEuMDUsXG4gICAgICBhbmdsZTogdmVyZGljdCA9PT0gJ292ZXJjbGFpbScgPyAtOCA6IDcsXG4gICAgICBkdXJhdGlvbjogMTEwLFxuICAgICAgZWFzZTogJ0N1YmljLk91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIC8vIFBoYXNlIDI6IEhlYXZ5IHNsYW0gZG93blxuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHRoaXMuc2xhbVN0YW1wLFxuICAgICAgICAgIHk6IHRhcmdldFksXG4gICAgICAgICAgc2NhbGVYOiAwLjYyLFxuICAgICAgICAgIHNjYWxlWTogMC42MixcbiAgICAgICAgICBkdXJhdGlvbjogNjUsXG4gICAgICAgICAgZWFzZTogJ1F1YXJ0LkluJyxcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNzAsIDAuMDA4NSk7XG4gICAgICAgICAgICB0aGlzLnNwYXduSW5rU3BsYXR0ZXIodGFyZ2V0WCwgdGFyZ2V0WSwgaW5rQ29sb3IpO1xuXG4gICAgICAgICAgICAvLyBQaGFzZSAzOiBCcmllZiBwcmVzcyBob2xkIHRoZW4gbGlmdCBiYWNrXG4gICAgICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTUwLCAoKSA9PiB7XG4gICAgICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICAgICAgdGFyZ2V0czogdGhpcy5zbGFtU3RhbXAsXG4gICAgICAgICAgICAgICAgeDogcmVzdFN0YW1wLngsXG4gICAgICAgICAgICAgICAgeTogcmVzdFN0YW1wLnksXG4gICAgICAgICAgICAgICAgc2NhbGVYOiByZXN0U3RhbXAuc2NhbGVYLFxuICAgICAgICAgICAgICAgIHNjYWxlWTogcmVzdFN0YW1wLnNjYWxlWSxcbiAgICAgICAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICAgICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgICAgICAgICAgIGVhc2U6ICdDdWJpYy5Jbk91dCcsXG4gICAgICAgICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgICAgICAgdGhpcy5zbGFtU3RhbXAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9LFxuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduSW5rU3BsYXR0ZXIoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyU3BsYXR0ZXJzKCk7XG5cbiAgICAvLyBJbXBhY3QgcmluZyBwdWxzZVxuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgMjIsIGNvbG9yLCAwKS5zZXRTdHJva2VTdHlsZSg0LCBjb2xvciwgMC43Mik7XG4gICAgdGhpcy5zcGxhdHRlckxheWVyLmFkZChyaW5nKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcmluZyxcbiAgICAgIHNjYWxlWDogMy40LFxuICAgICAgc2NhbGVZOiAyLjYsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAzNDAsXG4gICAgICBlYXNlOiAnQ3ViaWMuT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHJpbmcuZGVzdHJveSgpLFxuICAgIH0pO1xuXG4gICAgLy8gRHluYW1pYyByYWRpYWwgaW5rIHNwbGF0dGVyIGRyb3BsZXRzXG4gICAgY29uc3QgY291bnQgPSAyODtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4yMiwgMC4yMik7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDM4LCAxMjgpO1xuICAgICAgY29uc3QgcmFkaXVzID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMTQsIDAuNDQpO1xuICAgICAgY29uc3QgZHJvcCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh4LCB5LCAnaW5rX2Ryb3AnKVxuICAgICAgICAuc2V0VGludChjb2xvcilcbiAgICAgICAgLnNldFNjYWxlKHJhZGl1cyAqIDAuNClcbiAgICAgICAgLnNldEFscGhhKFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjcyLCAwLjk2KSk7XG4gICAgICB0aGlzLnNwbGF0dGVyTGF5ZXIuYWRkKGRyb3ApO1xuXG4gICAgICBjb25zdCBkZXN0WCA9IHggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0O1xuICAgICAgY29uc3QgZGVzdFkgPSB5ICsgTWF0aC5zaW4oYW5nbGUpICogKGRpc3QgKiAwLjcyKTtcblxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZHJvcCxcbiAgICAgICAgeDogZGVzdFgsXG4gICAgICAgIHk6IGRlc3RZLFxuICAgICAgICBzY2FsZVg6IHJhZGl1cyxcbiAgICAgICAgc2NhbGVZOiByYWRpdXMgKiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC43LCAxLjM1KSxcbiAgICAgICAgZHVyYXRpb246IFBoYXNlci5NYXRoLkJldHdlZW4oMTIwLCAyMjApLFxuICAgICAgICBlYXNlOiAnRXhwby5PdXQnLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgY2xlYXJTcGxhdHRlcnMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNwbGF0dGVyTGF5ZXIpIHJldHVybjtcbiAgICB0aGlzLnNwbGF0dGVyTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICB9XG5cbiAgdHJpZ2dlclN0cmlrZVNoYWtlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jYW1lcmFzPy5tYWluKSByZXR1cm47XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjQwLCAwLjAxMik7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uZmxhc2goMTgwLCAxODUsIDI4LCAyOCwgZmFsc2UpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBdWRpdENhc2UgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENSSVRFUklPTl9NRVRBID0ge1xuICBzcGVjaWVzOiB7XG4gICAgbGFiZWw6ICdTcGVjaWVzJyxcbiAgICBzaG9ydDogJ1NQRUMnLFxuICAgIGhpbnQ6ICdNaWNlLCBjZWxscywgb3IgYW5pbWFscyBmcmFtZWQgYXMgaHVtYW5zJyxcbiAgfSxcbiAgc2FtcGxlU2l6ZToge1xuICAgIGxhYmVsOiAnU2FtcGxlIFNpemUnLFxuICAgIHNob3J0OiAnU0laRScsXG4gICAgaGludDogJ1RpbnkgcGlsb3QgZ3JvdXAgZnJhbWVkIGFzIGJyb2FkIHByb29mJyxcbiAgfSxcbiAgY2F1c2F0aW9uOiB7XG4gICAgbGFiZWw6ICdDYXVzYXRpb24nLFxuICAgIHNob3J0OiAnQ0FVU0UnLFxuICAgIGhpbnQ6ICdDb3JyZWxhdGlvbiBmcmFtZWQgYXMgZGlyZWN0IGNhdXNlJyxcbiAgfSxcbiAgZWZmZWN0U2l6ZToge1xuICAgIGxhYmVsOiAnRWZmZWN0IFNpemUnLFxuICAgIHNob3J0OiAnRUZGRUNUJyxcbiAgICBoaW50OiAnTW9kZXN0IG1hcmtlciBzaGlmdCBmcmFtZWQgYXMgYSBjdXJlL21pcmFjbGUnLFxuICB9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IEFVRElUX0NBU0VTOiBBdWRpdENhc2VbXSA9IFtcbiAge1xuICAgIGlkOiAnY29mZmVlLWFnaW5nJyxcbiAgICBvdXRsZXQ6ICdEQUlMWSBDTElDS1dJUkUnLFxuICAgIGhlYWRsaW5lOiAnQ29mZmVlIEN1cmVzIEFnaW5nIEZvcmV2ZXIhJyxcbiAgICBzdWJoZWFkOiAnU2NpZW50aXN0cyBzYXkgeW91ciBtb3JuaW5nIGN1cCByZXZlcnNlcyBodW1hbiBjZWxsdWxhciBkZWNheS4nLFxuICAgIGpvdXJuYWw6ICdKb3VybmFsIG9mIENlbGx1bGFyIE1ldGFib2xpc20nLFxuICAgIHllYXI6IDIwMjUsXG4gICAgc3R1ZHlUaXRsZTogJ1Nob3J0LVRlcm0gQ2FmZmVpbmUgRXhwb3N1cmUgYW5kIFRlbG9tZXJlIE1hcmtlcnMgaW4gQWdlZCBNaWNlJyxcbiAgICBhYnN0cmFjdFNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdJbiBhIDE0LWRheSBvYnNlcnZhdGlvbmFsIHRyaWFsIG9mICcgfSxcbiAgICAgIHsgdGV4dDogJzE4IGxhYm9yYXRvcnkgbWljZScsIGNyaXRlcmlvbjogJ3NwZWNpZXMnLCBub3RlOiAnQW5pbWFsIG1vZGVsIChtaWNlKSwgbm90IGh1bWFuIHBhdGllbnRzLicgfSxcbiAgICAgIHsgdGV4dDogJyAoJyB9LFxuICAgICAgeyB0ZXh0OiAnbiA9IDE4IGFjcm9zcyB0d28gY2FnZXMnLCBjcml0ZXJpb246ICdzYW1wbGVTaXplJywgbm90ZTogJ1Zlcnkgc21hbGwgYW5pbWFsIGNvaG9ydCAobj0xOCkuJyB9LFxuICAgICAgeyB0ZXh0OiAnKSwgaGlnaGVyIGRhaWx5IGNhZmZlaW5lIGludGFrZSB3YXMgJyB9LFxuICAgICAgeyB0ZXh0OiAnd2Vha2x5IGFzc29jaWF0ZWQgd2l0aCcsIGNyaXRlcmlvbjogJ2NhdXNhdGlvbicsIG5vdGU6ICdPYnNlcnZhdGlvbmFsIGFzc29jaWF0aW9uLCBub3QgcHJvdmVuIGNhdXNhdGlvbi4nIH0sXG4gICAgICB7IHRleHQ6ICcgYSAnIH0sXG4gICAgICB7IHRleHQ6ICc0LjIlIHJlZHVjdGlvbiBpbiBvbmUgb3hpZGF0aXZlIHN0cmVzcyBiaW9tYXJrZXInLCBjcml0ZXJpb246ICdlZmZlY3RTaXplJywgbm90ZTogJ01vZGVzdCA0LjIlIG1hcmtlciBzaGlmdFx1MjAxNGZhciBmcm9tIGN1cmluZyBhZ2luZy4nIH0sXG4gICAgICB7IHRleHQ6ICcuIExpZmVzcGFuIGFuZCBjbGluaWNhbCBhZ2luZyBvdXRjb21lcyB3ZXJlIG5vdCBtZWFzdXJlZC4nIH0sXG4gICAgXSxcbiAgICBmbGFnZ2VkOiB7IHNwZWNpZXM6IHRydWUsIHNhbXBsZVNpemU6IHRydWUsIGNhdXNhdGlvbjogdHJ1ZSwgZWZmZWN0U2l6ZTogdHJ1ZSB9LFxuICAgIGFjY3VyYXRlSGVhZGxpbmU6ICdUaW55IDE0LURheSBNb3VzZSBTdHVkeSBMaW5rcyBDYWZmZWluZSB0byBNb2Rlc3QgQ2VsbHVsYXIgU3RyZXNzIFNoaWZ0JyxcbiAgICBleHBsYW5hdGlvbjogJ092ZXJjbGFpbWVkIG9uIGFsbCBmb3VyIGZyb250czogbWljZSAobm90IGh1bWFucyksIG49MTgsIG9ic2VydmF0aW9uYWwgbGluaywgYW5kIGEgNC4yJSBiaW9tYXJrZXIgc2hpZnQuJyxcbiAgICBicmVha2luZ0VsaWdpYmxlOiBmYWxzZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnd2Fsay1ibG9vZC1wcmVzc3VyZScsXG4gICAgb3V0bGV0OiAnTUVUUk8gU0NJRU5DRSBERVNLJyxcbiAgICBoZWFkbGluZTogJ0JyaXNrIDMwLU1pbnV0ZSBXYWxrcyBNb2Rlc3RseSBMb3dlciBBZHVsdCBCbG9vZCBQcmVzc3VyZSBpbiBMYXJnZSBUcmlhbCcsXG4gICAgc3ViaGVhZDogJ1JhbmRvbWl6ZWQgY2xpbmljYWwgZm9sbG93LXVwIHRyYWNrcyBzeXN0b2xpYyBnYWlucyBvdmVyIHNpeCBtb250aHMuJyxcbiAgICBqb3VybmFsOiAnQW5uYWxzIG9mIFByZXZlbnRpdmUgQ2FyZGlvbG9neScsXG4gICAgeWVhcjogMjAyNSxcbiAgICBzdHVkeVRpdGxlOiAnU2l4LU1vbnRoIFJhbmRvbWl6ZWQgQ29udHJvbGxlZCBUcmlhbCBvZiBEYWlseSBCcmlzayBXYWxraW5nIGluIEFkdWx0cycsXG4gICAgYWJzdHJhY3RTZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnV2UgY29uZHVjdGVkIGEgJyB9LFxuICAgICAgeyB0ZXh0OiAncmFuZG9taXplZCBjb250cm9sbGVkIHRyaWFsJywgY3JpdGVyaW9uOiAnY2F1c2F0aW9uJywgbm90ZTogJ1JDVCBkZXNpZ24gc3VwcG9ydHMgY2F1c2FsIGluZmVyZW5jZS4nIH0sXG4gICAgICB7IHRleHQ6ICcgaW52b2x2aW5nICcgfSxcbiAgICAgIHsgdGV4dDogJzEsNDIwIGFkdWx0IHZvbHVudGVlcnMnLCBjcml0ZXJpb246ICdzcGVjaWVzJywgbm90ZTogJ0h1bWFuIGFkdWx0cyBtYXRjaGluZyB0aGUgaGVhZGxpbmUuJyB9LFxuICAgICAgeyB0ZXh0OiAnICgnIH0sXG4gICAgICB7IHRleHQ6ICdOID0gMSw0MjAgYWNyb3NzIDEyIGNsaW5pY3MnLCBjcml0ZXJpb246ICdzYW1wbGVTaXplJywgbm90ZTogJ0xhcmdlIG11bHRpLWNlbnRlciBzYW1wbGUuJyB9LFxuICAgICAgeyB0ZXh0OiAnKSBhc3NpZ25lZCB0byAzMC1taW51dGUgYnJpc2sgZGFpbHkgd2Fsa3Mgb3IgdXN1YWwgcm91dGluZS4gV2Fsa2VycyBhY2hpZXZlZCBhICcgfSxcbiAgICAgIHsgdGV4dDogJ21vZGVzdCA0LjggbW1IZyByZWR1Y3Rpb24gaW4gc3lzdG9saWMgYmxvb2QgcHJlc3N1cmUnLCBjcml0ZXJpb246ICdlZmZlY3RTaXplJywgbm90ZTogJ0hlYWRsaW5lIGFjY3VyYXRlbHkgc2F5cyBcIm1vZGVzdGx5IGxvd2VyXCIuJyB9LFxuICAgICAgeyB0ZXh0OiAnIChwIDwgMC4wMDEpIHdpdGggaGlnaCBhZGhlcmVuY2UuJyB9LFxuICAgIF0sXG4gICAgZmxhZ2dlZDogeyBzcGVjaWVzOiBmYWxzZSwgc2FtcGxlU2l6ZTogZmFsc2UsIGNhdXNhdGlvbjogZmFsc2UsIGVmZmVjdFNpemU6IGZhbHNlIH0sXG4gICAgYWNjdXJhdGVIZWFkbGluZTogJ0JyaXNrIDMwLU1pbnV0ZSBXYWxrcyBNb2Rlc3RseSBMb3dlciBBZHVsdCBCbG9vZCBQcmVzc3VyZSBpbiBMYXJnZSBUcmlhbCcsXG4gICAgZXhwbGFuYXRpb246ICdBY2N1cmF0ZSByZXBvcnRpbmc6IGh1bWFuIFJDVCwgTj0xLDQyMCwgYW5kIHRoZSBoZWFkbGluZSBjYXJlZnVsbHkgcmVmbGVjdHMgdGhlIG1vZGVzdCBjbGluaWNhbCBlZmZlY3QuJyxcbiAgICBicmVha2luZ0VsaWdpYmxlOiBmYWxzZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2hvY29sYXRlLWlxJyxcbiAgICBvdXRsZXQ6ICdWSVJBTCBIRUFMVEggTk9XJyxcbiAgICBoZWFkbGluZTogJ0VhdGluZyBEYXJrIENob2NvbGF0ZSBNYWtlcyBZb3UgYSBDZXJ0aWZpZWQgR2VuaXVzIScsXG4gICAgc3ViaGVhZDogJ051dHJpdGlvbiBzdXJ2ZXkgcHJvdmVzIGNvY29hIGJvb3N0cyBodW1hbiBicmFpbnBvd2VyIG92ZXJuaWdodC4nLFxuICAgIGpvdXJuYWw6ICdFdXJvcGVhbiBOdXRyaXRpb25hbCBFcGlkZW1pb2xvZ3knLFxuICAgIHllYXI6IDIwMjQsXG4gICAgc3R1ZHlUaXRsZTogJ1NlbGYtUmVwb3J0ZWQgRmxhdmFub2wgSW50YWtlIGFuZCBDb2duaXRpdmUgU2NvcmVzIGluIE9sZGVyIEFkdWx0cycsXG4gICAgYWJzdHJhY3RTZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnQW1vbmcgJyB9LFxuICAgICAgeyB0ZXh0OiAnMiwzMTAgaHVtYW4gc3VydmV5IHJlc3BvbmRlbnRzJywgY3JpdGVyaW9uOiAnc3BlY2llcycsIG5vdGU6ICdIdW1hbiBwYXJ0aWNpcGFudHMuJyB9LFxuICAgICAgeyB0ZXh0OiAnICgnIH0sXG4gICAgICB7IHRleHQ6ICdOID0gMiwzMTAnLCBjcml0ZXJpb246ICdzYW1wbGVTaXplJywgbm90ZTogJ0xhcmdlIG9ic2VydmF0aW9uYWwgZGF0YXNldC4nIH0sXG4gICAgICB7IHRleHQ6ICcpLCB3ZWVrbHkgZGFyayBjaG9jb2xhdGUgY29uc3VtcHRpb24gJyB9LFxuICAgICAgeyB0ZXh0OiAnY29ycmVsYXRlZCB3aXRoJywgY3JpdGVyaW9uOiAnY2F1c2F0aW9uJywgbm90ZTogJ0Nyb3NzLXNlY3Rpb25hbCBzdXJ2ZXkgY29ycmVsYXRpb24sIG5vdCBjYXVzYXRpb24uJyB9LFxuICAgICAgeyB0ZXh0OiAnIGEgJyB9LFxuICAgICAgeyB0ZXh0OiAnMC44LXBvaW50IGhpZ2hlciBzY29yZSBvbiBhIDMwLXBvaW50IG1lbW9yeSBxdWl6JywgY3JpdGVyaW9uOiAnZWZmZWN0U2l6ZScsIG5vdGU6ICdUaW55IDAuOC1wb2ludCBkaWZmZXJlbmNlLCBub3doZXJlIG5lYXIgXCJnZW5pdXNcIi4nIH0sXG4gICAgICB7IHRleHQ6ICcuIEhvdXNlaG9sZCBpbmNvbWUgYW5kIGVkdWNhdGlvbiBhY2NvdW50ZWQgZm9yIG1vc3Qgb2YgdGhlIHZhcmlhbmNlLicgfSxcbiAgICBdLFxuICAgIGZsYWdnZWQ6IHsgc3BlY2llczogZmFsc2UsIHNhbXBsZVNpemU6IGZhbHNlLCBjYXVzYXRpb246IHRydWUsIGVmZmVjdFNpemU6IHRydWUgfSxcbiAgICBhY2N1cmF0ZUhlYWRsaW5lOiAnTGFyZ2UgU3VydmV5IExpbmtzIERhcmsgQ2hvY29sYXRlIEludGFrZSB0byBUaW55IE1lbW9yeS1TY29yZSBEaWZmZXJlbmNlJyxcbiAgICBleHBsYW5hdGlvbjogJ0h1bWFuIHN0dWR5IHdpdGggbGFyZ2UgTiwgYnV0IGl0IG9ubHkgZm91bmQgYSBjb3JyZWxhdGlvbiBhbmQgYSB0aW55IDAuOC1wb2ludCBxdWl6IGRpZmZlcmVuY2UuJyxcbiAgICBicmVha2luZ0VsaWdpYmxlOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiZXJyeS1jYW5jZXItY2VsbHMnLFxuICAgIG91dGxldDogJ1RSRU5EUFVMU0UgSEVBTFRIJyxcbiAgICBoZWFkbGluZTogJ0JsdWViZXJyeSBFeHRyYWN0IEVyYWRpY2F0ZXMgSHVtYW4gTHVuZyBDYW5jZXIhJyxcbiAgICBzdWJoZWFkOiAnQ29tbW9uIGdyb2NlcnkgZnJ1aXQgd2lwZXMgb3V0IHR1bW9ycyBpbiBicmVha3Rocm91Z2ggbGFiIHdvcmsuJyxcbiAgICBqb3VybmFsOiAnSW4gVml0cm8gT25jb2xvZ3kgTGV0dGVycycsXG4gICAgeWVhcjogMjAyNSxcbiAgICBzdHVkeVRpdGxlOiAnQW50aG9jeWFuaW4gQ29uY2VudHJhdGUgQXBwbGllZCBEaXJlY3RseSB0byBDdWx0dXJlZCBDZWxsIERpc2hlcycsXG4gICAgYWJzdHJhY3RTZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnRGlyZWN0IGFwcGxpY2F0aW9uIG9mIGNvbmNlbnRyYXRlZCBhbnRob2N5YW5pbiB0byAnIH0sXG4gICAgICB7IHRleHQ6ICdjdWx0dXJlZCBwZXRyaS1kaXNoIGx1bmcgY2VsbHMnLCBjcml0ZXJpb246ICdzcGVjaWVzJywgbm90ZTogJ0lzb2xhdGVkIGNlbGxzIGluIGEgZGlzaCwgbm90IGxpdmluZyBodW1hbnMuJyB9LFxuICAgICAgeyB0ZXh0OiAnIGFjcm9zcyAnIH0sXG4gICAgICB7IHRleHQ6ICc2IHJlcGxpY2F0ZSBtaWNyb3BsYXRlIHdlbGxzJywgY3JpdGVyaW9uOiAnc2FtcGxlU2l6ZScsIG5vdGU6ICdPbmx5IDYgbGFiIHdlbGxzXHUyMDE0bm8gYW5pbWFsIG9yIGh1bWFuIHN1YmplY3RzLicgfSxcbiAgICAgIHsgdGV4dDogJyAnIH0sXG4gICAgICB7IHRleHQ6ICdkaXJlY3RseSB0cmlnZ2VyZWQnLCBjcml0ZXJpb246ICdjYXVzYXRpb24nLCBub3RlOiAnRGlyZWN0IGNvbnRyb2xsZWQgZG9zaW5nIGluIHZpdHJvLicgfSxcbiAgICAgIHsgdGV4dDogJyBhICcgfSxcbiAgICAgIHsgdGV4dDogJzE5JSBzbG93ZG93biBpbiBjZWxsIGRpdmlzaW9uIGF0IHRveGljIGRvc2VzJywgY3JpdGVyaW9uOiAnZWZmZWN0U2l6ZScsIG5vdGU6ICcxOSUgc2xvd2Rvd24gYXQgdG94aWMgZG9zZSwgbm90IHR1bW9yIGVyYWRpY2F0aW9uLicgfSxcbiAgICAgIHsgdGV4dDogJyB1bnN1aXRhYmxlIGZvciBibG9vZHN0cmVhbSBjb25jZW50cmF0aW9ucy4nIH0sXG4gICAgXSxcbiAgICBmbGFnZ2VkOiB7IHNwZWNpZXM6IHRydWUsIHNhbXBsZVNpemU6IHRydWUsIGNhdXNhdGlvbjogZmFsc2UsIGVmZmVjdFNpemU6IHRydWUgfSxcbiAgICBhY2N1cmF0ZUhlYWRsaW5lOiAnSGlnaC1Eb3NlIEJsdWViZXJyeSBDb21wb3VuZCBTbG93cyBDdWx0dXJlZCBMdW5nIENlbGwgR3Jvd3RoIGluIDYgTGFiIERpc2hlcycsXG4gICAgZXhwbGFuYXRpb246ICdDb250cm9sbGVkIGxhYiBkb3NpbmcsIGJ1dCBpdCB1c2VkIHBldHJpLWRpc2ggY2VsbHMsIDYgd2VsbHMsIGFuZCBvbmx5IHNsb3dlZCBncm93dGggYnkgMTklIGF0IHRveGljIGNvbmNlbnRyYXRpb25zLicsXG4gICAgYnJlYWtpbmdFbGlnaWJsZTogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2xlZXAtdmFjY2luZScsXG4gICAgb3V0bGV0OiAnQ0lWSUMgU0NJRU5DRSBXSVJFJyxcbiAgICBoZWFkbGluZTogJ1Nob3J0IFNsZWVwIEFzc29jaWF0ZWQgV2l0aCBTbGlnaHRseSBMb3dlciBGbHUtU2hvdCBBbnRpYm9keSBMZXZlbHMgaW4gQWR1bHRzJyxcbiAgICBzdWJoZWFkOiAnTWV0YS1hbmFseXNpcyBwb29scyBvYnNlcnZhdGlvbmFsIGRhdGEgYWNyb3NzIHNldmVuIGh1bWFuIGNvaG9ydHMuJyxcbiAgICBqb3VybmFsOiAnVmFjY2luZSBJbW11bm9sb2d5IFJldmlldycsXG4gICAgeWVhcjogMjAyNSxcbiAgICBzdHVkeVRpdGxlOiAnSGFiaXR1YWwgU2xlZXAgRHVyYXRpb24gYW5kIFBvc3QtVmFjY2luYXRpb24gQW50aWJvZHkgVGl0ZXJzJyxcbiAgICBhYnN0cmFjdFNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdQb29saW5nICcgfSxcbiAgICAgIHsgdGV4dDogJzMsODQwIGhlYWx0aHkgYWR1bHQgcGFydGljaXBhbnRzJywgY3JpdGVyaW9uOiAnc3BlY2llcycsIG5vdGU6ICdIdW1hbiBhZHVsdHMgbWF0Y2hpbmcgdGhlIGhlYWRsaW5lLicgfSxcbiAgICAgIHsgdGV4dDogJyAoJyB9LFxuICAgICAgeyB0ZXh0OiAnTiA9IDMsODQwIGFjcm9zcyA3IGNvaG9ydHMnLCBjcml0ZXJpb246ICdzYW1wbGVTaXplJywgbm90ZTogJ1JvYnVzdCBwb29sZWQgc2FtcGxlIHNpemUuJyB9LFxuICAgICAgeyB0ZXh0OiAnKSwgc2xlZXBpbmcgdW5kZXIgNiBob3VycyB3YXMgJyB9LFxuICAgICAgeyB0ZXh0OiAnc3RhdGlzdGljYWxseSBhc3NvY2lhdGVkIHdpdGgnLCBjcml0ZXJpb246ICdjYXVzYXRpb24nLCBub3RlOiAnSGVhZGxpbmUgYWNjdXJhdGVseSB1c2VzIFwiYXNzb2NpYXRlZCB3aXRoXCIuJyB9LFxuICAgICAgeyB0ZXh0OiAnIGEgJyB9LFxuICAgICAgeyB0ZXh0OiAnbW9kZXN0IDExJSBkaXAgaW4gcG9zdC1zaG90IGFudGlib2R5IHRpdGVycycsIGNyaXRlcmlvbjogJ2VmZmVjdFNpemUnLCBub3RlOiAnSGVhZGxpbmUgYWNjdXJhdGVseSBzYXlzIFwic2xpZ2h0bHkgbG93ZXJcIi4nIH0sXG4gICAgICB7IHRleHQ6ICcgYXQgZm91ciB3ZWVrcyBwb3N0LWltbXVuaXphdGlvbi4nIH0sXG4gICAgXSxcbiAgICBmbGFnZ2VkOiB7IHNwZWNpZXM6IGZhbHNlLCBzYW1wbGVTaXplOiBmYWxzZSwgY2F1c2F0aW9uOiBmYWxzZSwgZWZmZWN0U2l6ZTogZmFsc2UgfSxcbiAgICBhY2N1cmF0ZUhlYWRsaW5lOiAnU2hvcnQgU2xlZXAgQXNzb2NpYXRlZCBXaXRoIFNsaWdodGx5IExvd2VyIEZsdS1TaG90IEFudGlib2R5IExldmVscyBpbiBBZHVsdHMnLFxuICAgIGV4cGxhbmF0aW9uOiAnQ2xlYW4gc2NpZW5jZSBqb3VybmFsaXNtOiBtYXRjaGVzIGh1bWFuIGNvaG9ydCwgbGFyZ2Ugc2FtcGxlLCBjb3JyZWxhdGlvbmFsIHBocmFzaW5nLCBhbmQgbW9kZXN0IGVmZmVjdCBzaXplLicsXG4gICAgYnJlYWtpbmdFbGlnaWJsZTogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29sZC1wbHVuZ2UtZGVwcmVzc2lvbicsXG4gICAgb3V0bGV0OiAnSFlQRUZJVCBEQUlMWScsXG4gICAgaGVhZGxpbmU6ICdJY2UgQmF0aHMgSW5zdGFudGx5IEN1cmUgQ2xpbmljYWwgRGVwcmVzc2lvbiEnLFxuICAgIHN1YmhlYWQ6ICdGaXZlLW1pbnV0ZSBjb2xkIHBsdW5nZSByZXdpcmVzIG1vb2QgY2hlbWlzdHJ5IHBlcm1hbmVudGx5LicsXG4gICAgam91cm5hbDogJ1BpbG90IEJlaGF2aW9yYWwgUGh5c2lvbG9neScsXG4gICAgeWVhcjogMjAyNCxcbiAgICBzdHVkeVRpdGxlOiAnQWN1dGUgTW9vZCBSYXRpbmdzIEFmdGVyIFNpbmdsZSBDb2xkLVdhdGVyIEltbWVyc2lvbiBpbiBDb2xsZWdlIFN0dWRlbnRzJyxcbiAgICBhYnN0cmFjdFNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdBIHNpbmdsZS1hcm0gcGlsb3QgcmVjcnVpdGVkICcgfSxcbiAgICAgIHsgdGV4dDogJzExIGhlYWx0aHkgY29sbGVnZSB2b2x1bnRlZXJzJywgY3JpdGVyaW9uOiAnc2FtcGxlU2l6ZScsIG5vdGU6ICdUaW55IHBpbG90IHNhbXBsZSAobj0xMSkgd2l0aCBubyBjb250cm9sIGdyb3VwLicgfSxcbiAgICAgIHsgdGV4dDogJyAoJyB9LFxuICAgICAgeyB0ZXh0OiAnaHVtYW4gdW5kZXJncmFkdWF0ZXMgd2l0aG91dCBkZXByZXNzaW9uJywgY3JpdGVyaW9uOiAnc3BlY2llcycsIG5vdGU6ICdIdW1hbiBzdWJqZWN0cyAodGhvdWdoIG5vdCBjbGluaWNhbGx5IGRlcHJlc3NlZCkuJyB9LFxuICAgICAgeyB0ZXh0OiAnKS4gV2l0aG91dCBhIGNvbnRyb2wgZ3JvdXAsIGltbWVyc2lvbiAnIH0sXG4gICAgICB7IHRleHQ6ICdjb2luY2lkZWQgd2l0aCcsIGNyaXRlcmlvbjogJ2NhdXNhdGlvbicsIG5vdGU6ICdObyBjb250cm9sIGdyb3VwOyBjYW5ub3QgcHJvdmUgY2F1c2FsIGN1cmUuJyB9LFxuICAgICAgeyB0ZXh0OiAnIGEgJyB9LFxuICAgICAgeyB0ZXh0OiAnYnJpZWYgMjAtbWludXRlIGJvb3N0IGluIHNlbGYtcmF0ZWQgYWxlcnRuZXNzJywgY3JpdGVyaW9uOiAnZWZmZWN0U2l6ZScsIG5vdGU6ICdTaG9ydC1saXZlZCBhbGVydG5lc3MgYnVtcCwgbm90IGEgY3VyZSBmb3IgZGVwcmVzc2lvbi4nIH0sXG4gICAgICB7IHRleHQ6ICcgdGhhdCBmYWRlZCB3aXRoaW4gYW4gaG91ci4nIH0sXG4gICAgXSxcbiAgICBmbGFnZ2VkOiB7IHNwZWNpZXM6IGZhbHNlLCBzYW1wbGVTaXplOiB0cnVlLCBjYXVzYXRpb246IHRydWUsIGVmZmVjdFNpemU6IHRydWUgfSxcbiAgICBhY2N1cmF0ZUhlYWRsaW5lOiAnVGlueSBVbmNvbnRyb2xsZWQgUGlsb3QgTGlua3MgQ29sZCBQbHVuZ2UgdG8gQnJpZWYgQWxlcnRuZXNzIEJvb3N0JyxcbiAgICBleHBsYW5hdGlvbjogJ0l0IHN0dWRpZWQgaHVtYW5zLCBzbyBTcGVjaWVzIGlzIGZpbmVcdTIwMTRidXQgbj0xMSwgbm8gY29udHJvbCBncm91cCwgYW5kIGEgMjAtbWludXRlIGFsZXJ0bmVzcyBidW1wIGNhbm5vdCBzdXBwb3J0IFwiY3VyZXMgZGVwcmVzc2lvblwiLicsXG4gICAgYnJlYWtpbmdFbGlnaWJsZTogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbXVzaWMtcGxhbnRzJyxcbiAgICBvdXRsZXQ6ICdFQ08gQlVaWiBGRUVEJyxcbiAgICBoZWFkbGluZTogJ0NsYXNzaWNhbCBNdXNpYyBEb3VibGVzIENyb3AgWWllbGRzIFdvcmxkd2lkZSEnLFxuICAgIHN1YmhlYWQ6ICdBY291c3RpYyB3YXZlcyBzdXBlcmNoYXJnZSBmYXJtIGhhcnZlc3RzIGluIG5ldyBncmVlbmhvdXNlIHN0dWR5LicsXG4gICAgam91cm5hbDogJ0JvdGFuaWNhbCBBY291c3RpY3MgTm90ZXMnLFxuICAgIHllYXI6IDIwMjQsXG4gICAgc3R1ZHlUaXRsZTogJ1Zpb2xpbiBQbGF5YmFjayBhbmQgU2VlZGxpbmcgSGVpZ2h0IGluIFBvdHRlZCBSYWRpc2hlcycsXG4gICAgYWJzdHJhY3RTZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnUmVzZWFyY2hlcnMgZXhwb3NlZCAnIH0sXG4gICAgICB7IHRleHQ6ICcxNCBwb3R0ZWQgcmFkaXNoIHNlZWRsaW5ncycsIGNyaXRlcmlvbjogJ3NhbXBsZVNpemUnLCBub3RlOiAnVGlueSBzYW1wbGUgb2YgMTQgc2VlZGxpbmdzLicgfSxcbiAgICAgIHsgdGV4dDogJyAoJyB9LFxuICAgICAgeyB0ZXh0OiAnZ3JlZW5ob3VzZSByYWRpc2ggc3Byb3V0cywgbm90IHN0YXBsZSBmaWVsZCBjcm9wcycsIGNyaXRlcmlvbjogJ3NwZWNpZXMnLCBub3RlOiAnUmFkaXNoIHNwcm91dHMgaW4gcG90cywgbm90IGdsb2JhbCBmb29kIGNyb3BzLicgfSxcbiAgICAgIHsgdGV4dDogJykgaW4gYSAnIH0sXG4gICAgICB7IHRleHQ6ICdyYW5kb21pemVkIHNvdW5kLWNoYW1iZXIgdGVzdCcsIGNyaXRlcmlvbjogJ2NhdXNhdGlvbicsIG5vdGU6ICdSYW5kb21pemVkIGNvbnRyb2xsZWQgY2hhbWJlciBkZXNpZ24uJyB9LFxuICAgICAgeyB0ZXh0OiAnLiBUcmVhdGVkIHNwcm91dHMgZ3JldyAnIH0sXG4gICAgICB7IHRleHQ6ICczLjElIHRhbGxlciBpbiBzdGVtIGxlbmd0aCcsIGNyaXRlcmlvbjogJ2VmZmVjdFNpemUnLCBub3RlOiAnMy4xJSBzdGVtIGhlaWdodCwgbm93aGVyZSBuZWFyIGRvdWJsaW5nIHlpZWxkLicgfSxcbiAgICAgIHsgdGV4dDogJywgd2l0aCBubyBkaWZmZXJlbmNlIGluIGVkaWJsZSByb290IHdlaWdodC4nIH0sXG4gICAgXSxcbiAgICBmbGFnZ2VkOiB7IHNwZWNpZXM6IHRydWUsIHNhbXBsZVNpemU6IHRydWUsIGNhdXNhdGlvbjogZmFsc2UsIGVmZmVjdFNpemU6IHRydWUgfSxcbiAgICBhY2N1cmF0ZUhlYWRsaW5lOiAnU21hbGwgR3JlZW5ob3VzZSBUcmlhbCBGaW5kcyAzJSBUYWxsZXIgUmFkaXNoIFN0ZW1zIFdpdGggTXVzaWMsIE5vIFlpZWxkIEdhaW4nLFxuICAgIGV4cGxhbmF0aW9uOiAnQ29udHJvbGxlZCB0ZXN0LCBidXQgaXQgdXNlZCAxNCByYWRpc2ggc2VlZGxpbmdzIGFuZCBtZWFzdXJlZCBhIDMuMSUgc3RlbSBoZWlnaHQgY2hhbmdlXHUyMDE0bm90IGRvdWJsZWQgZ2xvYmFsIGNyb3BzLicsXG4gICAgYnJlYWtpbmdFbGlnaWJsZTogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2NyZWVuLXRpbWUtbXlvcGlhJyxcbiAgICBvdXRsZXQ6ICdTQ0lFTkNFIExFREdFUicsXG4gICAgaGVhZGxpbmU6ICdFeHRyYSBPdXRkb29yIFBsYXl0aW1lIFJlZHVjZXMgQ2hpbGRob29kIE5lYXJzaWdodGVkbmVzcyBpbiAzLVllYXIgVHJpYWwnLFxuICAgIHN1YmhlYWQ6ICdDbHVzdGVyLXJhbmRvbWl6ZWQgc2Nob29sIHByb2dyYW0gdHJhY2tzIHZpc2lvbiBhY3Jvc3MgMSw5MDAgc3R1ZGVudHMuJyxcbiAgICBqb3VybmFsOiAnT3BodGhhbG1vbG9neSBDbGluaWNhbCBUcmlhbHMnLFxuICAgIHllYXI6IDIwMjUsXG4gICAgc3R1ZHlUaXRsZTogJ091dGRvb3IgUmVjZXNzIEludGVydmVudGlvbiBhbmQgSW5jaWRlbnQgTXlvcGlhIGluIFByaW1hcnkgU2Nob29scycsXG4gICAgYWJzdHJhY3RTZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnSW4gYSAzLXllYXIgJyB9LFxuICAgICAgeyB0ZXh0OiAnY2x1c3Rlci1yYW5kb21pemVkIGNvbnRyb2xsZWQgdHJpYWwnLCBjcml0ZXJpb246ICdjYXVzYXRpb24nLCBub3RlOiAnU3Ryb25nIGNhdXNhbCB0cmlhbCBkZXNpZ24uJyB9LFxuICAgICAgeyB0ZXh0OiAnIG9mICcgfSxcbiAgICAgIHsgdGV4dDogJzEsOTAzIGVsZW1lbnRhcnktc2Nob29sIGNoaWxkcmVuJywgY3JpdGVyaW9uOiAnc3BlY2llcycsIG5vdGU6ICdIdW1hbiBjaGlsZHJlbiBtYXRjaGluZyB0aGUgaGVhZGxpbmUuJyB9LFxuICAgICAgeyB0ZXh0OiAnICgnIH0sXG4gICAgICB7IHRleHQ6ICdOID0gMSw5MDMgYWNyb3NzIDEyIHNjaG9vbHMnLCBjcml0ZXJpb246ICdzYW1wbGVTaXplJywgbm90ZTogJ0xhcmdlIG11bHRpLXNjaG9vbCBjb2hvcnQuJyB9LFxuICAgICAgeyB0ZXh0OiAnKSwgYWRkaW5nIDQwIG1pbnV0ZXMgb2YgZGFpbHkgb3V0ZG9vciByZWNlc3MgcHJvZHVjZWQgYSAnIH0sXG4gICAgICB7IHRleHQ6ICcyMyUgcmVsYXRpdmUgcmVkdWN0aW9uIGluIG5ldyBteW9waWEgZGlhZ25vc2VzJywgY3JpdGVyaW9uOiAnZWZmZWN0U2l6ZScsIG5vdGU6ICdNZWFuaW5nZnVsIHJlZHVjdGlvbiBhY2N1cmF0ZWx5IGRlc2NyaWJlZCBhcyBcInJlZHVjZXNcIi4nIH0sXG4gICAgICB7IHRleHQ6ICcgY29tcGFyZWQgd2l0aCBjb250cm9sIHNjaG9vbHMuJyB9LFxuICAgIF0sXG4gICAgZmxhZ2dlZDogeyBzcGVjaWVzOiBmYWxzZSwgc2FtcGxlU2l6ZTogZmFsc2UsIGNhdXNhdGlvbjogZmFsc2UsIGVmZmVjdFNpemU6IGZhbHNlIH0sXG4gICAgYWNjdXJhdGVIZWFkbGluZTogJ0V4dHJhIE91dGRvb3IgUGxheXRpbWUgUmVkdWNlcyBDaGlsZGhvb2QgTmVhcnNpZ2h0ZWRuZXNzIGluIDMtWWVhciBUcmlhbCcsXG4gICAgZXhwbGFuYXRpb246ICdWZXJpZmllZCEgTGFyZ2UgcmFuZG9taXplZCBodW1hbiB0cmlhbCB3aXRoIGEgY2xlYXIsIGFjY3VyYXRlbHkgc3RhdGVkIDIzJSByZWR1Y3Rpb24gaW4gbXlvcGlhIG9uc2V0LicsXG4gICAgYnJlYWtpbmdFbGlnaWJsZTogZmFsc2UsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dhcmxpYy1tZW1vcnktcmF0cycsXG4gICAgb3V0bGV0OiAnQlJBSU5CT09TVCBEQUlMWScsXG4gICAgaGVhZGxpbmU6ICdHYXJsaWMgU3VwcGxlbWVudHMgUmVzdG9yZSBIdW1hbiBNZW1vcnkgaW4gU2VuaW9ycyEnLFxuICAgIHN1YmhlYWQ6ICdLaXRjaGVuIHNwaWNlIHJldmVyc2VzIGFnZS1yZWxhdGVkIGNvZ25pdGl2ZSBkZWNsaW5lIGluIGxhYiBzdHVkeS4nLFxuICAgIGpvdXJuYWw6ICdSb2RlbnQgTmV1cm9jaGVtaXN0cnkgUXVhcnRlcmx5JyxcbiAgICB5ZWFyOiAyMDI1LFxuICAgIHN0dWR5VGl0bGU6ICdBZ2VkIEdhcmxpYyBFeHRyYWN0IGFuZCBNYXplIE5hdmlnYXRpb24gaW4gU3ByYWd1ZS1EYXdsZXkgUmF0cycsXG4gICAgYWJzdHJhY3RTZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnSW4gYSAnIH0sXG4gICAgICB7IHRleHQ6ICdyYW5kb21pemVkIHBsYWNlYm8tY29udHJvbGxlZCBleHBlcmltZW50JywgY3JpdGVyaW9uOiAnY2F1c2F0aW9uJywgbm90ZTogJ0NvbnRyb2xsZWQgZG9zaW5nIGV4cGVyaW1lbnQuJyB9LFxuICAgICAgeyB0ZXh0OiAnIHVzaW5nICcgfSxcbiAgICAgIHsgdGV4dDogJzE2IGFnZWQgbGFib3JhdG9yeSByYXRzJywgY3JpdGVyaW9uOiAnc3BlY2llcycsIG5vdGU6ICdSYXRzLCBub3QgaHVtYW4gc2VuaW9ycyEnIH0sXG4gICAgICB7IHRleHQ6ICcgKCcgfSxcbiAgICAgIHsgdGV4dDogJ24gPSA4IHBlciBncm91cCcsIGNyaXRlcmlvbjogJ3NhbXBsZVNpemUnLCBub3RlOiAnVmVyeSBzbWFsbCBzYW1wbGUgKDE2IHRvdGFsKS4nIH0sXG4gICAgICB7IHRleHQ6ICcpLCBkYWlseSBleHRyYWN0IHByb2R1Y2VkIGEgJyB9LFxuICAgICAgeyB0ZXh0OiAnMS40LXNlY29uZCBmYXN0ZXIgd2F0ZXItbWF6ZSBlc2NhcGUgdGltZScsIGNyaXRlcmlvbjogJ2VmZmVjdFNpemUnLCBub3RlOiAnTW9kZXN0IG1hemUtdGltZSBzaGlmdCwgbm90IHJlc3RvcmVkIGh1bWFuIG1lbW9yeS4nIH0sXG4gICAgICB7IHRleHQ6ICcgb24gZGF5IGZpdmUgb25seS4nIH0sXG4gICAgXSxcbiAgICBmbGFnZ2VkOiB7IHNwZWNpZXM6IHRydWUsIHNhbXBsZVNpemU6IHRydWUsIGNhdXNhdGlvbjogZmFsc2UsIGVmZmVjdFNpemU6IHRydWUgfSxcbiAgICBhY2N1cmF0ZUhlYWRsaW5lOiAnU21hbGwgUmF0IEV4cGVyaW1lbnQgU2hvd3MgU2xpZ2h0bHkgRmFzdGVyIE1hemUgRXNjYXBlIFdpdGggR2FybGljIEV4dHJhY3QnLFxuICAgIGV4cGxhbmF0aW9uOiAnUmFuZG9taXplZCBleHBlcmltZW50LCBidXQgaXQgdGVzdGVkIDE2IHJhdHMgKG5vdCBzZW5pb3JzKSBhbmQgc2F3IG9ubHkgYSAxLjQtc2Vjb25kIG1hemUgZGlmZmVyZW5jZS4nLFxuICAgIGJyZWFraW5nRWxpZ2libGU6IHRydWUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZpZGVvLWdhbWVzLWFnZ3Jlc3Npb24nLFxuICAgIG91dGxldDogJ01PUk5JTkcgUEFOSUMgUE9TVCcsXG4gICAgaGVhZGxpbmU6ICdBY3Rpb24gR2FtZXMgQ2F1c2UgVmlvbGVudCBDcmltZSBTdXJnZSBBbW9uZyBUZWVucyEnLFxuICAgIHN1YmhlYWQ6ICdOZXcgc3VydmV5IGJsYW1lcyBmYXN0LXBhY2VkIGdhbWluZyBmb3IgeW91dGggaG9zdGlsaXR5LicsXG4gICAgam91cm5hbDogJ0pvdXJuYWwgb2YgTWVkaWEgUHN5Y2hvbG9neScsXG4gICAgeWVhcjogMjAyNCxcbiAgICBzdHVkeVRpdGxlOiAnQ3Jvc3MtU2VjdGlvbmFsIFN1cnZleSBvZiBHYW1pbmcgSG91cnMgYW5kIFNlbGYtUmVwb3J0ZWQgSXJyaXRhYmlsaXR5JyxcbiAgICBhYnN0cmFjdFNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdBIHNpbmdsZS10aW1lcG9pbnQgc3VydmV5IG9mICcgfSxcbiAgICAgIHsgdGV4dDogJzQsMTIwIGhpZ2gtc2Nob29sIHRlZW5hZ2VycycsIGNyaXRlcmlvbjogJ3NwZWNpZXMnLCBub3RlOiAnSHVtYW4gdGVlbnMgbWF0Y2hpbmcgdGhlIGhlYWRsaW5lLicgfSxcbiAgICAgIHsgdGV4dDogJyAoJyB9LFxuICAgICAgeyB0ZXh0OiAnTiA9IDQsMTIwIG5hdGlvbmFsbHknLCBjcml0ZXJpb246ICdzYW1wbGVTaXplJywgbm90ZTogJ0xhcmdlIG5hdGlvbmFsIHNhbXBsZS4nIH0sXG4gICAgICB7IHRleHQ6ICcpIGZvdW5kIHRoYXQgaGVhdnkgYWN0aW9uLWdhbWUgcGxheSAnIH0sXG4gICAgICB7IHRleHQ6ICd3ZWFrbHkgY29ycmVsYXRlZCAociA9IDAuMDUpIHdpdGgnLCBjcml0ZXJpb246ICdjYXVzYXRpb24nLCBub3RlOiAnQ3Jvc3Mtc2VjdGlvbmFsIGNvcnJlbGF0aW9uLCBub3QgY2F1c2FsIHByb29mLicgfSxcbiAgICAgIHsgdGV4dDogJyAnIH0sXG4gICAgICB7IHRleHQ6ICdzbGlnaHRseSBoaWdoZXIgc2VsZi1yYXRlZCBpcnJpdGFiaWxpdHkgYWZ0ZXIgbG9zc2VzJywgY3JpdGVyaW9uOiAnZWZmZWN0U2l6ZScsIG5vdGU6ICdUaW55IHI9MC4wNSBpcnJpdGFiaWxpdHkgYnVtcFx1MjAxNG5vdCBhIHZpb2xlbnQgY3JpbWUgc3VyZ2UuJyB9LFxuICAgICAgeyB0ZXh0OiAnLiBObyBjcmltZSBvciBhcnJlc3QgcmVjb3JkcyB3ZXJlIGFuYWx5emVkLicgfSxcbiAgICBdLFxuICAgIGZsYWdnZWQ6IHsgc3BlY2llczogZmFsc2UsIHNhbXBsZVNpemU6IGZhbHNlLCBjYXVzYXRpb246IHRydWUsIGVmZmVjdFNpemU6IHRydWUgfSxcbiAgICBhY2N1cmF0ZUhlYWRsaW5lOiAnTGFyZ2UgVGVlbiBTdXJ2ZXkgRmluZHMgVGlueSBDb3JyZWxhdGlvbiBCZXR3ZWVuIEdhbWluZyBIb3VycyBhbmQgSXJyaXRhYmlsaXR5JyxcbiAgICBleHBsYW5hdGlvbjogJ0xhcmdlIGh1bWFuIHRlZW4gc3VydmV5LCBidXQgaXQgb25seSBmb3VuZCBhIHRpbnkgY29ycmVsYXRpb24gKHI9MC4wNSkgd2l0aCBtaWxkIGlycml0YWJpbGl0eVx1MjAxNG5vdCB2aW9sZW50IGNyaW1lLicsXG4gICAgYnJlYWtpbmdFbGlnaWJsZTogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ3JlZW4tdGVhLW1ldGFib2xpc20nLFxuICAgIG91dGxldDogJ1NMSU1GQVNUIENIUk9OSUNMRScsXG4gICAgaGVhZGxpbmU6ICdHcmVlbiBUZWEgTWVsdHMgQXdheSAyMCBQb3VuZHMgRWZmb3J0bGVzc2x5IScsXG4gICAgc3ViaGVhZDogJ01ldGFib2xpYyBjaGFtYmVyIHRlc3QgdW5sb2NrcyBlZmZvcnRsZXNzIGZhdCBidXJuaW5nLicsXG4gICAgam91cm5hbDogJ0NsaW5pY2FsIE51dHJpdGlvbiBCcmllZnMnLFxuICAgIHllYXI6IDIwMjUsXG4gICAgc3R1ZHlUaXRsZTogJzI0LUhvdXIgUmVzdGluZyBFbmVyZ3kgRXhwZW5kaXR1cmUgQWZ0ZXIgQ2F0ZWNoaW4gQ2Fwc3VsZXMnLFxuICAgIGFic3RyYWN0U2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ0luIGEgJyB9LFxuICAgICAgeyB0ZXh0OiAnZG91YmxlLWJsaW5kIGNyb3Nzb3ZlciB0cmlhbCcsIGNyaXRlcmlvbjogJ2NhdXNhdGlvbicsIG5vdGU6ICdSYW5kb21pemVkIGRvdWJsZS1ibGluZCBkZXNpZ24uJyB9LFxuICAgICAgeyB0ZXh0OiAnIG9mICcgfSxcbiAgICAgIHsgdGV4dDogJzEyIGhlYWx0aHkgYWR1bHQgbWVuJywgY3JpdGVyaW9uOiAnc2FtcGxlU2l6ZScsIG5vdGU6ICdUaW55IHNhbXBsZSBvZiAxMiBwZW9wbGUuJyB9LFxuICAgICAgeyB0ZXh0OiAnICgnIH0sXG4gICAgICB7IHRleHQ6ICdodW1hbiB2b2x1bnRlZXJzIGFnZWQgMjFcdTIwMTMzMicsIGNyaXRlcmlvbjogJ3NwZWNpZXMnLCBub3RlOiAnSHVtYW4gcGFydGljaXBhbnRzLicgfSxcbiAgICAgIHsgdGV4dDogJyksIGNhdGVjaGluIGNhcHN1bGVzIGluY3JlYXNlZCAyNC1ob3VyIGVuZXJneSBidXJuIGJ5ICcgfSxcbiAgICAgIHsgdGV4dDogJzY4IGtpbG9jYWxvcmllcyBwZXIgZGF5IChhYm91dCBoYWxmIGFuIGFwcGxlKScsIGNyaXRlcmlvbjogJ2VmZmVjdFNpemUnLCBub3RlOiAnNjgga2NhbC9kYXkgaXMgdGlueSwgbm93aGVyZSBuZWFyIG1lbHRpbmcgMjAgbGJzLicgfSxcbiAgICAgIHsgdGV4dDogJy4gQm9keSB3ZWlnaHQgd2FzIG5vdCB0cmFja2VkIGJleW9uZCBvbmUgZGF5LicgfSxcbiAgICBdLFxuICAgIGZsYWdnZWQ6IHsgc3BlY2llczogZmFsc2UsIHNhbXBsZVNpemU6IHRydWUsIGNhdXNhdGlvbjogZmFsc2UsIGVmZmVjdFNpemU6IHRydWUgfSxcbiAgICBhY2N1cmF0ZUhlYWRsaW5lOiAnU21hbGwgMTItUGVyc29uIFRyaWFsIEZpbmRzIEdyZWVuIFRlYSBFeHRyYWN0IFJhaXNlcyBEYWlseSBCdXJuIGJ5IDY4IENhbG9yaWVzJyxcbiAgICBleHBsYW5hdGlvbjogJ0h1bWFuIGRvdWJsZS1ibGluZCB0cmlhbCwgc28gU3BlY2llcyBhbmQgQ2F1c2F0aW9uIGhvbGRcdTIwMTRidXQgbj0xMiBhbmQgNjgga2NhbC9kYXkgY2Fubm90IHN1cHBvcnQgXCJtZWx0cyAyMCBwb3VuZHNcIi4nLFxuICAgIGJyZWFraW5nRWxpZ2libGU6IHRydWUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hlYXQtd2F2ZS1iZWVzJyxcbiAgICBvdXRsZXQ6ICdGSUVMRCBFQ09MT0dZIERJU1BBVENIJyxcbiAgICBoZWFkbGluZTogJ1NpbXVsYXRlZCBIZWF0IFdhdmVzIFJlZHVjZSBCdW1ibGViZWUgRm9yYWdpbmcgRmxpZ2h0cyBpbiBMYWIgQ29sb25pZXMnLFxuICAgIHN1YmhlYWQ6ICdDb250cm9sbGVkIHRoZXJtYWwgY2hhbWJlcnMgdGVzdCBwb2xsaW5hdGlvbiBzdGFtaW5hIGFjcm9zcyAxODAgY29sb25pZXMuJyxcbiAgICBqb3VybmFsOiAnUHJvY2VlZGluZ3Mgb2YgUG9sbGluYXRvciBFY29sb2d5JyxcbiAgICB5ZWFyOiAyMDI1LFxuICAgIHN0dWR5VGl0bGU6ICdDb250cm9sbGVkIFRoZXJtYWwgU3RyZXNzIGFuZCBGb3JhZ2luZyBBY3Rpdml0eSBpbiBCb21idXMgdGVycmVzdHJpcycsXG4gICAgYWJzdHJhY3RTZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnQWNyb3NzICcgfSxcbiAgICAgIHsgdGV4dDogJzE4MCBidW1ibGViZWUgY29sb25pZXMnLCBjcml0ZXJpb246ICdzcGVjaWVzJywgbm90ZTogJ0hlYWRsaW5lIGV4cGxpY2l0bHkgc2F5cyBidW1ibGViZWVzLicgfSxcbiAgICAgIHsgdGV4dDogJyAoJyB9LFxuICAgICAgeyB0ZXh0OiAnTiA9IDE4MCBjb2xvbmllczsgMTQsMDAwKyB0cmFja2VkIGJlZXMnLCBjcml0ZXJpb246ICdzYW1wbGVTaXplJywgbm90ZTogJ0xhcmdlLCB3ZWxsLXBvd2VyZWQgZWNvbG9naWNhbCBzYW1wbGUuJyB9LFxuICAgICAgeyB0ZXh0OiAnKSwgJyB9LFxuICAgICAgeyB0ZXh0OiAncmFuZG9taXplZCAzOFx1MDBCMEMgaGVhdC13YXZlIGNoYW1iZXJzJywgY3JpdGVyaW9uOiAnY2F1c2F0aW9uJywgbm90ZTogJ0NvbnRyb2xsZWQgZXhwZXJpbWVudGFsIG1hbmlwdWxhdGlvbi4nIH0sXG4gICAgICB7IHRleHQ6ICcgY2F1c2VkIGEgJyB9LFxuICAgICAgeyB0ZXh0OiAnMzElIGRlY2xpbmUgaW4gaG91cmx5IG5lY3Rhci1mb3JhZ2luZyBmbGlnaHRzJywgY3JpdGVyaW9uOiAnZWZmZWN0U2l6ZScsIG5vdGU6ICdTdWJzdGFudGlhbCAzMSUgZHJvcCBtYXRjaGluZyBcInJlZHVjZSBmb3JhZ2luZyBmbGlnaHRzXCIuJyB9LFxuICAgICAgeyB0ZXh0OiAnIHJlbGF0aXZlIHRvIDI0XHUwMEIwQyBjb250cm9sIGNoYW1iZXJzLicgfSxcbiAgICBdLFxuICAgIGZsYWdnZWQ6IHsgc3BlY2llczogZmFsc2UsIHNhbXBsZVNpemU6IGZhbHNlLCBjYXVzYXRpb246IGZhbHNlLCBlZmZlY3RTaXplOiBmYWxzZSB9LFxuICAgIGFjY3VyYXRlSGVhZGxpbmU6ICdTaW11bGF0ZWQgSGVhdCBXYXZlcyBSZWR1Y2UgQnVtYmxlYmVlIEZvcmFnaW5nIEZsaWdodHMgaW4gTGFiIENvbG9uaWVzJyxcbiAgICBleHBsYW5hdGlvbjogJ1Nwb3Qtb24gaGVhZGxpbmU6IHNwZWNpZmllcyBidW1ibGViZWVzLCBsYWIgY29sb25pZXMsIGNvbnRyb2xsZWQgaGVhdCB3YXZlcywgYW5kIGFjY3VyYXRlbHkgZnJhbWVzIHRoZSAzMSUgZHJvcC4nLFxuICAgIGJyZWFraW5nRWxpZ2libGU6IGZhbHNlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyZWQtd2luZS1oZWFydCcsXG4gICAgb3V0bGV0OiAnTElGRVNUWUxFIFBVTFNFJyxcbiAgICBoZWFkbGluZTogJ05pZ2h0bHkgUmVkIFdpbmUgUHJldmVudHMgQWxsIEhlYXJ0IERpc2Vhc2UhJyxcbiAgICBzdWJoZWFkOiAnTG9uZy1ydW5uaW5nIGhlYWx0aCB0cmFja2VyIGxpbmtzIGV2ZW5pbmcgZ2xhc3MgdG8gaW1tb3J0YWwgYXJ0ZXJpZXMuJyxcbiAgICBqb3VybmFsOiAnQ2FyZGlvdmFzY3VsYXIgQ29ob3J0IFJlcG9ydHMnLFxuICAgIHllYXI6IDIwMjQsXG4gICAgc3R1ZHlUaXRsZTogJ0FsY29ob2wgQmV2ZXJhZ2UgUGF0dGVybnMgYW5kIENhcmRpb3Zhc2N1bGFyIEluY2lkZW5jZSBpbiBPbGRlciBBZHVsdHMnLFxuICAgIGFic3RyYWN0U2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ0ZvbGxvd2luZyAnIH0sXG4gICAgICB7IHRleHQ6ICcxOCw1MDAgYWR1bHQgY29ob3J0IG1lbWJlcnMnLCBjcml0ZXJpb246ICdzcGVjaWVzJywgbm90ZTogJ0h1bWFuIGFkdWx0cy4nIH0sXG4gICAgICB7IHRleHQ6ICcgKCcgfSxcbiAgICAgIHsgdGV4dDogJ04gPSAxOCw1MDAgb3ZlciA4IHllYXJzJywgY3JpdGVyaW9uOiAnc2FtcGxlU2l6ZScsIG5vdGU6ICdMYXJnZSBsb25naXR1ZGluYWwgc2FtcGxlLicgfSxcbiAgICAgIHsgdGV4dDogJyksIG1vZGVyYXRlIHdpbmUgZHJpbmtlcnMgc2hvd2VkIGFuICcgfSxcbiAgICAgIHsgdGV4dDogJ29ic2VydmF0aW9uYWwgYXNzb2NpYXRpb24gd2l0aCcsIGNyaXRlcmlvbjogJ2NhdXNhdGlvbicsIG5vdGU6ICdPYnNlcnZhdGlvbmFsIGNvaG9ydCwgY29uZm91bmRlZCBieSBkaWV0IGFuZCB3ZWFsdGguJyB9LFxuICAgICAgeyB0ZXh0OiAnICcgfSxcbiAgICAgIHsgdGV4dDogJzYlIGZld2VyIGNhcmRpYWMgZXZlbnRzIGJlZm9yZSBhZGp1c3RpbmcgZm9yIGV4ZXJjaXNlJywgY3JpdGVyaW9uOiAnZWZmZWN0U2l6ZScsIG5vdGU6ICdNb2Rlc3QgNiUgc2hpZnQgdGhhdCBzaHJhbmsgYWZ0ZXIgYWRqdXN0bWVudHNcdTIwMTRub3QgcHJldmVudGluZyBhbGwgaGVhcnQgZGlzZWFzZS4nIH0sXG4gICAgICB7IHRleHQ6ICcsIGRpc2FwcGVhcmluZyBvbmNlIGxpZmVzdHlsZSBmYWN0b3JzIHdlcmUgY29udHJvbGxlZC4nIH0sXG4gICAgXSxcbiAgICBmbGFnZ2VkOiB7IHNwZWNpZXM6IGZhbHNlLCBzYW1wbGVTaXplOiBmYWxzZSwgY2F1c2F0aW9uOiB0cnVlLCBlZmZlY3RTaXplOiB0cnVlIH0sXG4gICAgYWNjdXJhdGVIZWFkbGluZTogJ09ic2VydmF0aW9uYWwgU3R1ZHkgTm90ZXMgU2xpZ2h0IEhlYXJ0LVJpc2sgTGluayBXaXRoIFdpbmUgVGhhdCBGYWRlcyBBZnRlciBBZGp1c3RtZW50cycsXG4gICAgZXhwbGFuYXRpb246ICdMYXJnZSBodW1hbiBjb2hvcnQsIGJ1dCBvYnNlcnZhdGlvbmFsIChub3QgY2F1c2FsKSBhbmQgdGhlIG1vZGVzdCA2JSBkaWZmZXJlbmNlIHZhbmlzaGVkIGFmdGVyIGNvbnRyb2xsaW5nIGZvciBleGVyY2lzZS4nLFxuICAgIGJyZWFraW5nRWxpZ2libGU6IHRydWUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21pY3JvcGxhc3RpY3MtemVicmFmaXNoJyxcbiAgICBvdXRsZXQ6ICdBTEFSTSBXSVJFIDI0JyxcbiAgICBoZWFkbGluZTogJ0JvdHRsZWQgV2F0ZXIgRGVzdHJveXMgSHVtYW4gS2lkbmV5cyBXaXRoaW4gV2Vla3MhJyxcbiAgICBzdWJoZWFkOiAnTWljcm9wbGFzdGljIGV4cG9zdXJlIHRyaWdnZXJzIG9yZ2FuIHNodXRkb3duIGluIHVyZ2VudCBzdHVkeS4nLFxuICAgIGpvdXJuYWw6ICdBcXVhdGljIFRveGljb2xvZ3kgUmVwb3J0cycsXG4gICAgeWVhcjogMjAyNSxcbiAgICBzdHVkeVRpdGxlOiAnSGlnaC1Db25jZW50cmF0aW9uIFBvbHlzdHlyZW5lIEJlYWQgRXhwb3N1cmUgaW4gWmVicmFmaXNoIExhcnZhZScsXG4gICAgYWJzdHJhY3RTZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnRXhwb3NpbmcgJyB9LFxuICAgICAgeyB0ZXh0OiAnMjQgemVicmFmaXNoIGxhcnZhZScsIGNyaXRlcmlvbjogJ3NwZWNpZXMnLCBub3RlOiAnWmVicmFmaXNoIGxhcnZhZSwgbm90IGh1bWFucyEnIH0sXG4gICAgICB7IHRleHQ6ICcgKCcgfSxcbiAgICAgIHsgdGV4dDogJ24gPSAyNCBhY3Jvc3MgMyB0YW5rcycsIGNyaXRlcmlvbjogJ3NhbXBsZVNpemUnLCBub3RlOiAnU21hbGwgYXF1YXJpdW0gc2FtcGxlIChuPTI0KS4nIH0sXG4gICAgICB7IHRleHQ6ICcpIHRvIGV4dHJlbWUgbWljcm9wbGFzdGljIGRvc2VzIGluICcgfSxcbiAgICAgIHsgdGV4dDogJ2NvbnRyb2xsZWQgdGFuayB3YXRlcicsIGNyaXRlcmlvbjogJ2NhdXNhdGlvbicsIG5vdGU6ICdDb250cm9sbGVkIGxhYiBleHBvc3VyZS4nIH0sXG4gICAgICB7IHRleHQ6ICcgbGVkIHRvICcgfSxcbiAgICAgIHsgdGV4dDogJ21pbGQgZ2lsbCBhbmQgdHVidWxlIGluZmxhbW1hdGlvbiBtYXJrZXJzJywgY3JpdGVyaW9uOiAnZWZmZWN0U2l6ZScsIG5vdGU6ICdNaWxkIGluZmxhbW1hdGlvbiBtYXJrZXJzXHUyMDE0bm90IGtpZG5leSBkZXN0cnVjdGlvbi4nIH0sXG4gICAgICB7IHRleHQ6ICcgYXQgMSwwMDBcdTAwRDcgdHlwaWNhbCBkcmlua2luZy13YXRlciBjb25jZW50cmF0aW9ucy4nIH0sXG4gICAgXSxcbiAgICBmbGFnZ2VkOiB7IHNwZWNpZXM6IHRydWUsIHNhbXBsZVNpemU6IHRydWUsIGNhdXNhdGlvbjogZmFsc2UsIGVmZmVjdFNpemU6IHRydWUgfSxcbiAgICBhY2N1cmF0ZUhlYWRsaW5lOiAnU21hbGwgWmVicmFmaXNoIFN0dWR5IEZpbmRzIE1pbGQgSW5mbGFtbWF0aW9uIEFmdGVyIEV4dHJlbWUgTWljcm9wbGFzdGljIERvc2VzJyxcbiAgICBleHBsYW5hdGlvbjogJ0NvbnRyb2xsZWQgZXhwb3N1cmUsIGJ1dCBpdCBzdHVkaWVkIDI0IHplYnJhZmlzaCBsYXJ2YWUgYXQgMSwwMDBcdTAwRDcgZG9zZXMgYW5kIHNhdyBtaWxkIGluZmxhbW1hdGlvbiwgbm90IGh1bWFuIGtpZG5leSBmYWlsdXJlLicsXG4gICAgYnJlYWtpbmdFbGlnaWJsZTogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFnbmVzaXVtLXNsZWVwJyxcbiAgICBvdXRsZXQ6ICdTQ0lFTkNFIE1PTklUT1InLFxuICAgIGhlYWRsaW5lOiAnTWFnbmVzaXVtIFN1cHBsZW1lbnQgT2ZmZXJzIFNtYWxsIFNsZWVwLU9uc2V0IEdhaW4gaW4gT2xkZXIgQWR1bHRzJyxcbiAgICBzdWJoZWFkOiAnUmFuZG9taXplZCB0cmlhbCBtZWFzdXJlcyBuaWdodGx5IHNsZWVwIGxhdGVuY3kgb3ZlciBlaWdodCB3ZWVrcy4nLFxuICAgIGpvdXJuYWw6ICdTbGVlcCBNZWRpY2luZSBDbGluaWNhbCBSZXNlYXJjaCcsXG4gICAgeWVhcjogMjAyNSxcbiAgICBzdHVkeVRpdGxlOiAnUmFuZG9taXplZCBUcmlhbCBvZiBPcmFsIE1hZ25lc2l1bSBHbHljaW5hdGUgaW4gQWR1bHRzIEFnZWQgNjBcdTIwMTM4MCcsXG4gICAgYWJzdHJhY3RTZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnSW4gYW4gOC13ZWVrICcgfSxcbiAgICAgIHsgdGV4dDogJ2RvdWJsZS1ibGluZCByYW5kb21pemVkIHRyaWFsJywgY3JpdGVyaW9uOiAnY2F1c2F0aW9uJywgbm90ZTogJ1JhbmRvbWl6ZWQgcGxhY2Viby1jb250cm9sbGVkIGRlc2lnbi4nIH0sXG4gICAgICB7IHRleHQ6ICcgZW5yb2xsaW5nICcgfSxcbiAgICAgIHsgdGV4dDogJzQxMCBvbGRlciBhZHVsdCB2b2x1bnRlZXJzJywgY3JpdGVyaW9uOiAnc3BlY2llcycsIG5vdGU6ICdPbGRlciBodW1hbiBhZHVsdHMgbWF0Y2hpbmcgdGhlIGhlYWRsaW5lLicgfSxcbiAgICAgIHsgdGV4dDogJyAoJyB9LFxuICAgICAgeyB0ZXh0OiAnTiA9IDQxMCBhY3Jvc3MgNCBzbGVlcCBsYWJzJywgY3JpdGVyaW9uOiAnc2FtcGxlU2l6ZScsIG5vdGU6ICdXZWxsLXBvd2VyZWQgY2xpbmljYWwgc2FtcGxlLicgfSxcbiAgICAgIHsgdGV4dDogJyksIG1hZ25lc2l1bSByZWR1Y2VkIHRpbWUgdG8gZmFsbCBhc2xlZXAgYnkgJyB9LFxuICAgICAgeyB0ZXh0OiAnYW4gYXZlcmFnZSBvZiAxMSBtaW51dGVzIGNvbXBhcmVkIHdpdGggcGxhY2VibycsIGNyaXRlcmlvbjogJ2VmZmVjdFNpemUnLCBub3RlOiAnQWNjdXJhdGVseSBkZXNjcmliZWQgYXMgYSBcInNtYWxsIHNsZWVwLW9uc2V0IGdhaW5cIi4nIH0sXG4gICAgICB7IHRleHQ6ICcgd2l0aCBubyBzZXJpb3VzIGFkdmVyc2UgZXZlbnRzLicgfSxcbiAgICBdLFxuICAgIGZsYWdnZWQ6IHsgc3BlY2llczogZmFsc2UsIHNhbXBsZVNpemU6IGZhbHNlLCBjYXVzYXRpb246IGZhbHNlLCBlZmZlY3RTaXplOiBmYWxzZSB9LFxuICAgIGFjY3VyYXRlSGVhZGxpbmU6ICdNYWduZXNpdW0gU3VwcGxlbWVudCBPZmZlcnMgU21hbGwgU2xlZXAtT25zZXQgR2FpbiBpbiBPbGRlciBBZHVsdHMnLFxuICAgIGV4cGxhbmF0aW9uOiAnVmVyaWZpZWQhIFJhbmRvbWl6ZWQgdHJpYWwgaW4gNDEwIG9sZGVyIGFkdWx0cywgYW5kIHRoZSBoZWFkbGluZSBob25lc3RseSBjYWxscyBhbiAxMS1taW51dGUgaW1wcm92ZW1lbnQgYSBcInNtYWxsIGdhaW5cIi4nLFxuICAgIGJyZWFraW5nRWxpZ2libGU6IGZhbHNlLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dXJtZXJpYy1hcnRocml0aXMtZG9ncycsXG4gICAgb3V0bGV0OiAnTUlSQUNMRSBNRURTIEJMT0cnLFxuICAgIGhlYWRsaW5lOiAnVHVybWVyaWMgUG93ZGVyIFJlYnVpbGRzIEh1bWFuIENhcnRpbGFnZSBPdmVybmlnaHQhJyxcbiAgICBzdWJoZWFkOiAnQW5jaWVudCByb290IGVsaW1pbmF0ZXMgam9pbnQgcGFpbiBwZXJtYW5lbnRseSBpbiBuZXcgcmVwb3J0LicsXG4gICAgam91cm5hbDogJ1ZldGVyaW5hcnkgSm9pbnQgT2JzZXJ2YXRpb25zJyxcbiAgICB5ZWFyOiAyMDI0LFxuICAgIHN0dWR5VGl0bGU6ICdPd25lci1SZXBvcnRlZCBNb2JpbGl0eSBTY29yZXMgaW4gU2VuaW9yIERvZ3MgR2l2ZW4gQ3VyY3VtaW4gQ2hld3MnLFxuICAgIGFic3RyYWN0U2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ0FuIHVuYmxpbmRlZCBjbGluaWMgbG9nIHRyYWNrZWQgJyB9LFxuICAgICAgeyB0ZXh0OiAnOSBzZW5pb3IgcGV0IGRvZ3MnLCBjcml0ZXJpb246ICdzcGVjaWVzJywgbm90ZTogJ1BldCBkb2dzLCBub3QgaHVtYW5zIScgfSxcbiAgICAgIHsgdGV4dDogJyAoJyB9LFxuICAgICAgeyB0ZXh0OiAnbiA9IDkgd2l0aG91dCBhIHBsYWNlYm8gZ3JvdXAnLCBjcml0ZXJpb246ICdzYW1wbGVTaXplJywgbm90ZTogJ1Rpbnkgc2FtcGxlIG9mIDkgZG9ncy4nIH0sXG4gICAgICB7IHRleHQ6ICcpIHdob3NlIG93bmVycyAnIH0sXG4gICAgICB7IHRleHQ6ICdyZXBvcnRlZCBjb2luY2lkaW5nJywgY3JpdGVyaW9uOiAnY2F1c2F0aW9uJywgbm90ZTogJ1VuYmxpbmRlZCBvd25lciByZXBvcnRzIHdpdGggbm8gY29udHJvbFx1MjAxNG5vdCBjYXVzYWwgcHJvb2YuJyB9LFxuICAgICAgeyB0ZXh0OiAnICcgfSxcbiAgICAgIHsgdGV4dDogJzEtcG9pbnQgaW1wcm92ZW1lbnRzIG9uIGEgMTAtcG9pbnQgc3RpZmZuZXNzIHNjYWxlJywgY3JpdGVyaW9uOiAnZWZmZWN0U2l6ZScsIG5vdGU6ICdTbWFsbCBzdWJqZWN0aXZlIHN0aWZmbmVzcyByYXRpbmcsIG5vIGNhcnRpbGFnZSByZWJ1aWxkaW5nLicgfSxcbiAgICAgIHsgdGV4dDogJy4gSm9pbnQgaW1hZ2luZyB3YXMgbm90IHBlcmZvcm1lZC4nIH0sXG4gICAgXSxcbiAgICBmbGFnZ2VkOiB7IHNwZWNpZXM6IHRydWUsIHNhbXBsZVNpemU6IHRydWUsIGNhdXNhdGlvbjogdHJ1ZSwgZWZmZWN0U2l6ZTogdHJ1ZSB9LFxuICAgIGFjY3VyYXRlSGVhZGxpbmU6ICdUaW55IFVuY29udHJvbGxlZCBMb2cgb2YgOSBTZW5pb3IgRG9ncyBOb3RlcyBTbGlnaHQgT3duZXItUmF0ZWQgU3RpZmZuZXNzIFJlbGllZicsXG4gICAgZXhwbGFuYXRpb246ICdBbGwgZm91ciBmbGF3cyB0cmlnZ2VyZWQ6IGRvZ3MgaW5zdGVhZCBvZiBodW1hbnMsIG49OSwgdW5ibGluZGVkIG5vbi1jYXVzYWwgbG9nLCBhbmQgYSAxLXBvaW50IHN1YmplY3RpdmUgc3RpZmZuZXNzIHNoaWZ0LicsXG4gICAgYnJlYWtpbmdFbGlnaWJsZTogdHJ1ZSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEFVRElUX0NBU0VTLCBDUklURVJJT05fTUVUQSB9IGZyb20gJy4vY2FzZXMnO1xuaW1wb3J0IHR5cGUgeyBOZXdzcm9vbUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IERlc2tTY2VuZSB9IGZyb20gJy4vRGVza1NjZW5lJztcbmltcG9ydCB0eXBlIHtcbiAgQXVkaXRDYXNlLFxuICBBdWRpdENyaXRlcmlvbixcbiAgQXVkaXRTZWxlY3Rpb24sXG4gIENhc2VPdXRjb21lLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgU3RhbXBWZXJkaWN0LFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgQ1JJVEVSSUE6IEF1ZGl0Q3JpdGVyaW9uW10gPSBbJ3NwZWNpZXMnLCAnc2FtcGxlU2l6ZScsICdjYXVzYXRpb24nLCAnZWZmZWN0U2l6ZSddO1xuY29uc3QgTUFYX1NUUklLRVMgPSAzO1xuY29uc3QgSElHSF9TQ09SRV9LRVkgPSAnc2NpZW5jZV9mYWN0X2F1ZGl0X2hpZ2hzY29yZV92MSc7XG5cbmludGVyZmFjZSBTYXZlZFByb2dyZXNzIHtcbiAgaGlnaFNjb3JlOiBudW1iZXI7XG4gIGJlc3RTdHJlYWs6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbzogTmV3c3Jvb21BdWRpbztcbiAgcHJpdmF0ZSBnZXRTY2VuZTogKCkgPT4gRGVza1NjZW5lIHwgbnVsbDtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGhpZ2hTY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyaWtlcyA9IDA7XG4gIHByaXZhdGUgY2FzZXNBdWRpdGVkID0gMDtcbiAgcHJpdmF0ZSBwZXJmZWN0QXVkaXRzID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgZGVjazogQXVkaXRDYXNlW10gPSBbXTtcbiAgcHJpdmF0ZSBkZWNrSW5kZXggPSAwO1xuICBwcml2YXRlIGN1cnJlbnRDYXNlOiBBdWRpdENhc2UgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3Rpb246IEF1ZGl0U2VsZWN0aW9uID0ge1xuICAgIHNwZWNpZXM6IGZhbHNlLFxuICAgIHNhbXBsZVNpemU6IGZhbHNlLFxuICAgIGNhdXNhdGlvbjogZmFsc2UsXG4gICAgZWZmZWN0U2l6ZTogZmFsc2UsXG4gIH07XG4gIHByaXZhdGUgbGFzdFZlcmRpY3Q6IFN0YW1wVmVyZGljdCB8ICd0aW1lb3V0JyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RPdXRjb21lOiBDYXNlT3V0Y29tZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGluRmVlZGJhY2sgPSBmYWxzZTtcblxuICBwcml2YXRlIGlzQnJlYWtpbmdMZWFrID0gZmFsc2U7XG4gIHByaXZhdGUgbGVha1RpbWVMZWZ0ID0gMDtcbiAgcHJpdmF0ZSBsZWFrVGltZU1heCA9IDI4O1xuICBwcml2YXRlIGFjdGl2ZUV2aWRlbmNlTm90ZSA9ICdIb3ZlciBvciB0YXAgaGlnaGxpZ2h0ZWQgYWJzdHJhY3QgcGhyYXNlcyB0byBpbnNwZWN0IHN0dWR5IGV2aWRlbmNlLic7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRCYXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZXNrV29ya3NwYWNlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2FtZW92ZXJPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tCYW5uZXIhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsU2NvcmUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0cmVhayE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ2FzZXMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0cmlrZXMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbExlYWtCYWRnZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsTGVha0JhckZpbGwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbExlYWtTZWNvbmRzITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxNdXRlQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbE91dGxldCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQnJlYWtpbmdUYWchOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEhlYWRsaW5lITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdWJoZWFkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdGFtcEltcHJlc3Npb24hOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0YW1wWm9uZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRmxhZ3NDb3VudCE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZWxKb3VybmFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdHVkeVRpdGxlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxBYnN0cmFjdEJvZHkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEV2aWRlbmNlSW5zcGVjdG9yITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjaGVja2JveEJ1dHRvbnMgPSBuZXcgTWFwPEF1ZGl0Q3JpdGVyaW9uLCBIVE1MQnV0dG9uRWxlbWVudD4oKTtcbiAgcHJpdmF0ZSBidG5TdGFtcFJlZCE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YW1wR3JlZW4hOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsRmVlZGJhY2tUaXRsZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRmVlZGJhY2tQb2ludHMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEZlZWRiYWNrUmVhc29uITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxGZWVkYmFja1Jld3JpdGUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEZlZWRiYWNrVGFncyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHRDYXNlITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbEdvU2NvcmUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdvSGlnaCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsR29DYXNlcyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsR29BY2N1cmFjeSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsR29TdHJlYWshOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRpdGxlSGlnaCE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbGFzdEdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihhdWRpbzogTmV3c3Jvb21BdWRpbywgZ2V0U2NlbmU6ICgpID0+IERlc2tTY2VuZSB8IG51bGwpIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5nZXRTY2VuZSA9IGdldFNjZW5lO1xuICAgIHRoaXMuYmluZERvbSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMubG9hZFNhdmVkUHJvZ3Jlc3MoKTtcbiAgICB0aGlzLnJlbmRlclN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGxvYWRTYXZlZFByb2dyZXNzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkUHJvZ3Jlc3M+KEhJR0hfU0NPUkVfS0VZLCB7XG4gICAgICBoaWdoU2NvcmU6IDAsXG4gICAgICBiZXN0U3RyZWFrOiAwLFxuICAgIH0pO1xuICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQuaGlnaFNjb3JlID09PSAnbnVtYmVyJykge1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgc2F2ZWQuaGlnaFNjb3JlKTtcbiAgICAgIHRoaXMuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMuYmVzdFN0cmVhaywgc2F2ZWQuYmVzdFN0cmVhayB8fCAwKTtcbiAgICAgIHRoaXMuZWxUaXRsZUhpZ2gudGV4dENvbnRlbnQgPSBgQkVTVCBTQ09SRTogJHt0aGlzLmhpZ2hTY29yZX1gO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFByb2dyZXNzKCk6IHZvaWQge1xuICAgIHZvaWQgc2F2ZVN0YXRlPFNhdmVkUHJvZ3Jlc3M+KEhJR0hfU0NPUkVfS0VZLCB7XG4gICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgYmVzdFN0cmVhazogdGhpcy5iZXN0U3RyZWFrLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRG9tKCk6IHZvaWQge1xuICAgIGNvbnN0IHEgPSA8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCA9PiB7XG4gICAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICAgIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBET00gZWxlbWVudCAjJHtpZH1gKTtcbiAgICAgIHJldHVybiBlbCBhcyBUO1xuICAgIH07XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHEoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLmh1ZEJhciA9IHEoJ2h1ZC1iYXInKTtcbiAgICB0aGlzLmRlc2tXb3Jrc3BhY2UgPSBxKCdkZXNrLXdvcmtzcGFjZScpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5ID0gcSgnZ2FtZW92ZXItb3ZlcmxheScpO1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIgPSBxKCdmZWVkYmFjay1iYW5uZXInKTtcblxuICAgIHRoaXMuZWxTY29yZSA9IHEoJ2h1ZC1zY29yZScpO1xuICAgIHRoaXMuZWxTdHJlYWsgPSBxKCdodWQtc3RyZWFrJyk7XG4gICAgdGhpcy5lbENhc2VzID0gcSgnaHVkLWNhc2VzJyk7XG4gICAgdGhpcy5lbFN0cmlrZXMgPSBxKCdodWQtc3RyaWtlcycpO1xuICAgIHRoaXMuZWxMZWFrQmFkZ2UgPSBxKCdodWQtbGVhay1ib3gnKTtcbiAgICB0aGlzLmVsTGVha0JhckZpbGwgPSBxKCdodWQtbGVhay1maWxsJyk7XG4gICAgdGhpcy5lbExlYWtTZWNvbmRzID0gcSgnaHVkLWxlYWstc2Vjb25kcycpO1xuICAgIHRoaXMuZWxNdXRlQnRuID0gcTxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1tdXRlJyk7XG5cbiAgICB0aGlzLmVsT3V0bGV0ID0gcSgnY2FyZC1vdXRsZXQnKTtcbiAgICB0aGlzLmVsQnJlYWtpbmdUYWcgPSBxKCdjYXJkLWJyZWFraW5nLXRhZycpO1xuICAgIHRoaXMuZWxIZWFkbGluZSA9IHEoJ2NhcmQtaGVhZGxpbmUnKTtcbiAgICB0aGlzLmVsU3ViaGVhZCA9IHEoJ2NhcmQtc3ViaGVhZCcpO1xuICAgIHRoaXMuZWxTdGFtcEltcHJlc3Npb24gPSBxKCdzdGFtcC1pbXByZXNzaW9uJyk7XG4gICAgdGhpcy5lbFN0YW1wWm9uZSA9IHEoJ2hlYWRsaW5lLXN0YW1wLXpvbmUnKTtcbiAgICB0aGlzLmVsRmxhZ3NDb3VudCA9IHEoJ2ZsYWdzLWNvdW50Jyk7XG5cbiAgICB0aGlzLmVsSm91cm5hbCA9IHEoJ2Fic3RyYWN0LWpvdXJuYWwnKTtcbiAgICB0aGlzLmVsU3R1ZHlUaXRsZSA9IHEoJ2Fic3RyYWN0LXRpdGxlJyk7XG4gICAgdGhpcy5lbEFic3RyYWN0Qm9keSA9IHEoJ2Fic3RyYWN0LWJvZHknKTtcbiAgICB0aGlzLmVsRXZpZGVuY2VJbnNwZWN0b3IgPSBxKCdldmlkZW5jZS1pbnNwZWN0b3InKTtcblxuICAgIGZvciAoY29uc3QgYyBvZiBDUklURVJJQSkge1xuICAgICAgdGhpcy5jaGVja2JveEJ1dHRvbnMuc2V0KGMsIHE8SFRNTEJ1dHRvbkVsZW1lbnQ+KGBjaGstJHtjfWApKTtcbiAgICB9XG5cbiAgICB0aGlzLmJ0blN0YW1wUmVkID0gcTxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFtcC1yZWQnKTtcbiAgICB0aGlzLmJ0blN0YW1wR3JlZW4gPSBxPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0YW1wLWdyZWVuJyk7XG5cbiAgICB0aGlzLmVsRmVlZGJhY2tUaXRsZSA9IHEoJ2ZiLXRpdGxlJyk7XG4gICAgdGhpcy5lbEZlZWRiYWNrUG9pbnRzID0gcSgnZmItcG9pbnRzJyk7XG4gICAgdGhpcy5lbEZlZWRiYWNrUmVhc29uID0gcSgnZmItcmVhc29uJyk7XG4gICAgdGhpcy5lbEZlZWRiYWNrUmV3cml0ZSA9IHEoJ2ZiLXJld3JpdGUnKTtcbiAgICB0aGlzLmVsRmVlZGJhY2tUYWdzID0gcSgnZmItdGFncycpO1xuICAgIHRoaXMuYnRuTmV4dENhc2UgPSBxPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW5leHQtY2FzZScpO1xuXG4gICAgdGhpcy5lbEdvU2NvcmUgPSBxKCdnby1zY29yZScpO1xuICAgIHRoaXMuZWxHb0hpZ2ggPSBxKCdnby1oaWdoJyk7XG4gICAgdGhpcy5lbEdvQ2FzZXMgPSBxKCdnby1jYXNlcycpO1xuICAgIHRoaXMuZWxHb0FjY3VyYWN5ID0gcSgnZ28tYWNjdXJhY3knKTtcbiAgICB0aGlzLmVsR29TdHJlYWsgPSBxKCdnby1zdHJlYWsnKTtcbiAgICB0aGlzLmVsVGl0bGVIaWdoID0gcSgndGl0bGUtaGlnaC1zY29yZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpO1xuICAgIHN0YXJ0QnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuXG4gICAgY29uc3QgcmVzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpO1xuICAgIHJlc3RhcnRCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydEdhbWUoKSk7XG5cbiAgICB0aGlzLmVsTXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgQ1JJVEVSSUEpIHtcbiAgICAgIHRoaXMuY2hlY2tib3hCdXR0b25zLmdldChjKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMudG9nZ2xlQ3JpdGVyaW9uKGMpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5idG5TdGFtcFJlZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2xhbVN0YW1wKCdvdmVyY2xhaW0nKSk7XG4gICAgdGhpcy5idG5TdGFtcEdyZWVuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zbGFtU3RhbXAoJ3ZlcmlmaWVkJykpO1xuICAgIHRoaXMuYnRuTmV4dENhc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm5leHRDYXNlKCkpO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUucmVwZWF0KSByZXR1cm47XG4gICAgICBjb25zdCBrZXkgPSBlLmtleS50b0xvd2VyQ2FzZSgpO1xuXG4gICAgICBpZiAoa2V5ID09PSAnbScpIHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChrZXkgPT09ICdlbnRlcicgfHwga2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICBpZiAoa2V5ID09PSAnZW50ZXInIHx8IGtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5pbkZlZWRiYWNrKSB7XG4gICAgICAgIGlmIChrZXkgPT09ICdlbnRlcicgfHwga2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5uZXh0Q2FzZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGtleSA9PT0gJzEnKSB0aGlzLnRvZ2dsZUNyaXRlcmlvbignc3BlY2llcycpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAnMicpIHRoaXMudG9nZ2xlQ3JpdGVyaW9uKCdzYW1wbGVTaXplJyk7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICczJykgdGhpcy50b2dnbGVDcml0ZXJpb24oJ2NhdXNhdGlvbicpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAnNCcpIHRoaXMudG9nZ2xlQ3JpdGVyaW9uKCdlZmZlY3RTaXplJyk7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICdyJyB8fCBrZXkgPT09ICdvJykgdGhpcy5zbGFtU3RhbXAoJ292ZXJjbGFpbScpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAnZycgfHwga2V5ID09PSAndicpIHRoaXMuc2xhbVN0YW1wKCd2ZXJpZmllZCcpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5lbE11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdBVURJTzogT0ZGJyA6ICdBVURJTzogT04nO1xuICAgIHRoaXMuZWxNdXRlQnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKG11dGVkKSk7XG4gIH1cblxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgncGFwZXInLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyaWtlcyA9IDA7XG4gICAgdGhpcy5jYXNlc0F1ZGl0ZWQgPSAwO1xuICAgIHRoaXMucGVyZmVjdEF1ZGl0cyA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuaW5GZWVkYmFjayA9IGZhbHNlO1xuICAgIHRoaXMubGFzdFZlcmRpY3QgPSBudWxsO1xuICAgIHRoaXMubGFzdE91dGNvbWUgPSBudWxsO1xuXG4gICAgdGhpcy5idWlsZERlY2soKTtcbiAgICB0aGlzLmxvYWROZXh0Q2FzZUZyb21EZWNrKGZhbHNlKTtcbiAgICB0aGlzLnJlbmRlclN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRGVjaygpOiB2b2lkIHtcbiAgICAvLyBLZWVwIGNhc2UgMCAoY29mZmVlLWFnaW5nKSBmaXJzdCBhbmQgY2FzZSAxICh3YWxrLWJsb29kLXByZXNzdXJlKSBzZWNvbmQgZm9yIHN0cm9uZyBvbmJvYXJkaW5nLFxuICAgIC8vIHRoZW4gc2h1ZmZsZSB0aGUgcmVtYWluaW5nIDE0IGNhc2VzLlxuICAgIGNvbnN0IFtmaXJzdCwgc2Vjb25kLCAuLi5yZXN0XSA9IEFVRElUX0NBU0VTO1xuICAgIGNvbnN0IHNodWZmbGVkID0gWy4uLnJlc3RdO1xuICAgIGZvciAobGV0IGkgPSBzaHVmZmxlZC5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICBbc2h1ZmZsZWRbaV0sIHNodWZmbGVkW2pdXSA9IFtzaHVmZmxlZFtqXSwgc2h1ZmZsZWRbaV1dO1xuICAgIH1cbiAgICB0aGlzLmRlY2sgPSBbZmlyc3QsIHNlY29uZCwgLi4uc2h1ZmZsZWRdO1xuICAgIHRoaXMuZGVja0luZGV4ID0gMDtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZE5leHRDYXNlRnJvbURlY2socGxheVBhcGVyU2Z4ID0gdHJ1ZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLmRlY2tJbmRleCA+PSB0aGlzLmRlY2subGVuZ3RoKSB7XG4gICAgICAvLyBSZXNodWZmbGUgZm9yIGVuZGxlc3Mgc2hpZnRcbiAgICAgIGNvbnN0IHJlc2h1ZmZsZWQgPSBbLi4uQVVESVRfQ0FTRVNdO1xuICAgICAgZm9yIChsZXQgaSA9IHJlc2h1ZmZsZWQubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICAgIFtyZXNodWZmbGVkW2ldLCByZXNodWZmbGVkW2pdXSA9IFtyZXNodWZmbGVkW2pdLCByZXNodWZmbGVkW2ldXTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZGVjayA9IHJlc2h1ZmZsZWQ7XG4gICAgICB0aGlzLmRlY2tJbmRleCA9IDA7XG4gICAgfVxuXG4gICAgdGhpcy5jdXJyZW50Q2FzZSA9IHRoaXMuZGVja1t0aGlzLmRlY2tJbmRleCsrXTtcbiAgICB0aGlzLnNlbGVjdGlvbiA9IHtcbiAgICAgIHNwZWNpZXM6IGZhbHNlLFxuICAgICAgc2FtcGxlU2l6ZTogZmFsc2UsXG4gICAgICBjYXVzYXRpb246IGZhbHNlLFxuICAgICAgZWZmZWN0U2l6ZTogZmFsc2UsXG4gICAgfTtcbiAgICB0aGlzLmxhc3RWZXJkaWN0ID0gbnVsbDtcbiAgICB0aGlzLmxhc3RPdXRjb21lID0gbnVsbDtcbiAgICB0aGlzLmluRmVlZGJhY2sgPSBmYWxzZTtcbiAgICB0aGlzLmFjdGl2ZUV2aWRlbmNlTm90ZSA9ICdIb3ZlciBvciB0YXAgaGlnaGxpZ2h0ZWQgcGhyYXNlcyBpbiB0aGUgYWJzdHJhY3QgdG8gaW5zcGVjdCBrZXkgZXZpZGVuY2UuJztcblxuICAgIC8vIEV2ZXJ5IDNyZCBjYXNlIChpbmRleCAzLCA2LCA5Li4uKSBpcyBhIEJSRUFLSU5HIExFQUsgd2l0aCBjb3VudGRvd24gdGltZXJcbiAgICBjb25zdCBjYXNlTnVtYmVyID0gdGhpcy5jYXNlc0F1ZGl0ZWQgKyAxO1xuICAgIHRoaXMuaXNCcmVha2luZ0xlYWsgPSBjYXNlTnVtYmVyID49IDMgJiYgY2FzZU51bWJlciAlIDMgPT09IDA7XG4gICAgaWYgKHRoaXMuaXNCcmVha2luZ0xlYWspIHtcbiAgICAgIHRoaXMubGVha1RpbWVNYXggPSBNYXRoLm1heCgxOCwgMjggLSBNYXRoLmZsb29yKHRoaXMuY2FzZXNBdWRpdGVkIC8gMykgKiAyKTtcbiAgICAgIHRoaXMubGVha1RpbWVMZWZ0ID0gdGhpcy5sZWFrVGltZU1heDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYnJlYWtpbmcnLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sZWFrVGltZUxlZnQgPSAwO1xuICAgICAgaWYgKHBsYXlQYXBlclNmeCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BhcGVyJywgeyB2b2x1bWU6IDAuNywgaml0dGVyOiAwLjA4IH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZ2V0U2NlbmUoKT8uY2xlYXJTcGxhdHRlcnMoKTtcbiAgICB0aGlzLnJlbmRlckNhc2UoKTtcbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICB9XG5cbiAgdG9nZ2xlQ3JpdGVyaW9uKGNyaXRlcmlvbjogQXVkaXRDcml0ZXJpb24pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmluRmVlZGJhY2spIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zZWxlY3Rpb25bY3JpdGVyaW9uXSA9ICF0aGlzLnNlbGVjdGlvbltjcml0ZXJpb25dO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2hlY2snLCB7XG4gICAgICB2b2x1bWU6IDAuNzIsXG4gICAgICByYXRlOiB0aGlzLnNlbGVjdGlvbltjcml0ZXJpb25dID8gMS4wNiA6IDAuOSxcbiAgICB9KTtcbiAgICB0aGlzLnJlbmRlckNoZWNrYm94ZXMoKTtcbiAgfVxuXG4gIHNsYW1TdGFtcCh2ZXJkaWN0OiBTdGFtcFZlcmRpY3QpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmluRmVlZGJhY2sgfHwgIXRoaXMuY3VycmVudENhc2UpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzdGFtcCcsIHsgdm9sdW1lOiAwLjg4LCBqaXR0ZXI6IDAuMDYgfSk7XG5cbiAgICAvLyBMaWdodCBtb2JpbGUgaGFwdGljIHB1bHNlIHdoZW4gc3VwcG9ydGVkXG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxOCk7XG5cbiAgICAvLyBDb21wdXRlIHNjcmVlbiBjb29yZGluYXRlcyBvZiBoZWFkbGluZSBzdGFtcCB6b25lIGZvciBQaGFzZXIgc3RhbXAgc2xhbSArIGluayBzcGxhdHRlclxuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmVsU3RhbXBab25lLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHRhcmdldFggPSByZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41O1xuICAgIGNvbnN0IHRhcmdldFkgPSByZWN0LnRvcCArIHJlY3QuaGVpZ2h0ICogMC41O1xuICAgIHRoaXMuZ2V0U2NlbmUoKT8udHJpZ2dlclN0YW1wU2xhbSh2ZXJkaWN0LCB0YXJnZXRYLCB0YXJnZXRZKTtcblxuICAgIC8vIEFuaW1hdGUgcGh5c2ljYWwgcnViYmVyIHN0YW1wIHNsYW1taW5nIGRpcmVjdGx5IG9udG8gdGhlIGhlYWRsaW5lIHBhcGVyXG4gICAgY29uc3Qgc2xhbUltZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaHlzaWNhbC1zdGFtcC1zbGFtJykgYXMgSFRNTEltYWdlRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKHNsYW1JbWcpIHtcbiAgICAgIHNsYW1JbWcuc3JjID1cbiAgICAgICAgdmVyZGljdCA9PT0gJ292ZXJjbGFpbScgPyAnYXNzZXRzL3Nwcml0ZXMvc3RhbXBfcmVkLnBuZycgOiAnYXNzZXRzL3Nwcml0ZXMvc3RhbXBfZ3JlZW4ucG5nJztcbiAgICAgIHNsYW1JbWcuY2xhc3NMaXN0LnJlbW92ZSgnc2xhbW1pbmcnKTtcbiAgICAgIHZvaWQgc2xhbUltZy5vZmZzZXRXaWR0aDtcbiAgICAgIHNsYW1JbWcuY2xhc3NMaXN0LmFkZCgnc2xhbW1pbmcnKTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBkeW5hbWljIGluayBzcGxhdHRlciBkcm9wbGV0cyBhY3Jvc3MgdGhlIGhlYWRsaW5lIHByb29mIHNoZWV0XG4gICAgY29uc3Qgc3BsYXRMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXBlci1zcGxhdHRlci1sYXllcicpO1xuICAgIGlmIChzcGxhdExheWVyKSB7XG4gICAgICBzcGxhdExheWVyLmlubmVySFRNTCA9ICcnO1xuICAgICAgY29uc3QgaW5rSGV4ID0gdmVyZGljdCA9PT0gJ292ZXJjbGFpbScgPyAnI2I5MWMxYycgOiAnIzE1ODAzZCc7XG4gICAgICBjb25zdCBjb3VudCA9IDI0O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGRyb3AgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGRyb3AuY2xhc3NOYW1lID0gJ2luay1zcGxhdC1kcm9wJztcbiAgICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4zNTtcbiAgICAgICAgY29uc3QgZGlzdCA9IDM2ICsgTWF0aC5yYW5kb20oKSAqIDg4O1xuICAgICAgICBjb25zdCBzaXplID0gNCArIE1hdGgucmFuZG9tKCkgKiA5O1xuICAgICAgICBkcm9wLnN0eWxlLmxlZnQgPSAnNTAlJztcbiAgICAgICAgZHJvcC5zdHlsZS50b3AgPSAnNTAlJztcbiAgICAgICAgZHJvcC5zdHlsZS53aWR0aCA9IGAke3NpemV9cHhgO1xuICAgICAgICBkcm9wLnN0eWxlLmhlaWdodCA9IGAke3NpemUgKiAoMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjUpfXB4YDtcbiAgICAgICAgZHJvcC5zdHlsZS5iYWNrZ3JvdW5kID0gaW5rSGV4O1xuICAgICAgICBkcm9wLnN0eWxlLnNldFByb3BlcnR5KCctLXR4JywgYCR7TWF0aC5yb3VuZChNYXRoLmNvcyhhbmdsZSkgKiBkaXN0KX1weGApO1xuICAgICAgICBkcm9wLnN0eWxlLnNldFByb3BlcnR5KCctLXR5JywgYCR7TWF0aC5yb3VuZChNYXRoLnNpbihhbmdsZSkgKiBkaXN0ICogMC42Mil9cHhgKTtcbiAgICAgICAgc3BsYXRMYXllci5hcHBlbmRDaGlsZChkcm9wKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUYWN0aWxlIGRlc2sgaW1wYWN0IHNoYWtlXG4gICAgdGhpcy5kZXNrV29ya3NwYWNlLmNsYXNzTGlzdC5yZW1vdmUoJ2Rlc2stc2hha2UnKTtcbiAgICB2b2lkIHRoaXMuZGVza1dvcmtzcGFjZS5vZmZzZXRXaWR0aDtcbiAgICB0aGlzLmRlc2tXb3Jrc3BhY2UuY2xhc3NMaXN0LmFkZCgnZGVzay1zaGFrZScpO1xuXG4gICAgLy8gU2hvdyBjcmlzcCBpbmtlZCBzdGFtcCBtYXJrIG9uIHRoZSBwcm9vZiBzaGVldCByaWdodCBvbiBpbXBhY3RcbiAgICB0aGlzLmVsU3RhbXBJbXByZXNzaW9uLnRleHRDb250ZW50ID0gdmVyZGljdCA9PT0gJ292ZXJjbGFpbScgPyAnT1ZFUkNMQUlNJyA6ICdWRVJJRklFRCc7XG4gICAgdGhpcy5lbFN0YW1wSW1wcmVzc2lvbi5jbGFzc05hbWUgPSBgc3RhbXAtaW1wcmVzc2lvbiB2aXNpYmxlICR7dmVyZGljdH1gO1xuXG4gICAgLy8gRXZhbHVhdGUgYXVkaXQgYWNjdXJhY3lcbiAgICBjb25zdCBvdXRjb21lID0gdGhpcy5ldmFsdWF0ZUF1ZGl0KHRoaXMuY3VycmVudENhc2UsIHZlcmRpY3QsIHRoaXMuc2VsZWN0aW9uKTtcbiAgICB0aGlzLmFwcGx5T3V0Y29tZShvdXRjb21lKTtcbiAgfVxuXG4gIHByaXZhdGUgZXZhbHVhdGVBdWRpdChcbiAgICBhdWRpdENhc2U6IEF1ZGl0Q2FzZSxcbiAgICB2ZXJkaWN0OiBTdGFtcFZlcmRpY3QsXG4gICAgc2VsZWN0aW9uOiBBdWRpdFNlbGVjdGlvblxuICApOiBDYXNlT3V0Y29tZSB7XG4gICAgY29uc3QgYW55RmxhZ2dlZCA9IENSSVRFUklBLnNvbWUoKGMpID0+IGF1ZGl0Q2FzZS5mbGFnZ2VkW2NdKTtcbiAgICBjb25zdCBleHBlY3RlZFZlcmRpY3Q6IFN0YW1wVmVyZGljdCA9IGFueUZsYWdnZWQgPyAnb3ZlcmNsYWltJyA6ICd2ZXJpZmllZCc7XG4gICAgY29uc3QgdmVyZGljdENvcnJlY3QgPSB2ZXJkaWN0ID09PSBleHBlY3RlZFZlcmRpY3Q7XG5cbiAgICBjb25zdCBtaXNtYXRjaGVkOiBBdWRpdENyaXRlcmlvbltdID0gW107XG4gICAgZm9yIChjb25zdCBjIG9mIENSSVRFUklBKSB7XG4gICAgICBpZiAoc2VsZWN0aW9uW2NdICE9PSBhdWRpdENhc2UuZmxhZ2dlZFtjXSkge1xuICAgICAgICBtaXNtYXRjaGVkLnB1c2goYyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgbGV0IHBlcmZlY3QgPSBmYWxzZTtcbiAgICBsZXQgc3RyaWtlQWRkZWQgPSBmYWxzZTtcbiAgICBsZXQgcG9pbnRzQXdhcmRlZCA9IDA7XG4gICAgbGV0IHJlYXNvbiA9ICcnO1xuXG4gICAgaWYgKCF2ZXJkaWN0Q29ycmVjdCkge1xuICAgICAgc3RyaWtlQWRkZWQgPSB0cnVlO1xuICAgICAgcmVhc29uID1cbiAgICAgICAgZXhwZWN0ZWRWZXJkaWN0ID09PSAnb3ZlcmNsYWltJ1xuICAgICAgICAgID8gJ1JldHJhY3Rpb24gUGVuYWx0eTogVmlyYWwgb3ZlcmNsYWltIHB1Ymxpc2hlZCBhcyBWZXJpZmllZCEnXG4gICAgICAgICAgOiAnUmV0cmFjdGlvbiBQZW5hbHR5OiBBY2N1cmF0ZSBzY2llbmNlIHN0b3J5IGZhbHNlbHkgZmxhZ2dlZCBhcyBPdmVyY2xhaW0hJztcbiAgICB9IGVsc2UgaWYgKGV4cGVjdGVkVmVyZGljdCA9PT0gJ3ZlcmlmaWVkJykge1xuICAgICAgaWYgKG1pc21hdGNoZWQubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHBlcmZlY3QgPSB0cnVlO1xuICAgICAgICBwb2ludHNBd2FyZGVkID0gMTUwICsgdGhpcy5zdHJlYWsgKiAyNSArICh0aGlzLmlzQnJlYWtpbmdMZWFrID8gNTAgOiAwKTtcbiAgICAgICAgcmVhc29uID0gJ1BlcmZlY3QgVmVyaWZpY2F0aW9uISBBY2N1cmF0ZSBzY2llbmNlIGhlYWRsaW5lIGNsZWFyZWQgZm9yIHByZXNzLic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwb2ludHNBd2FyZGVkID0gODA7XG4gICAgICAgIHJlYXNvbiA9ICdWZXJpZmllZCBjb3JyZWN0bHksIHRob3VnaCBmbGF3IGJveGVzIGNhbiBzdGF5IHVuY2hlY2tlZCBvbiBhY2N1cmF0ZSBoZWFkbGluZXMuJztcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRXhwZWN0ZWQgb3ZlcmNsYWltIGFuZCBwbGF5ZXIgc3RhbXBlZCBvdmVyY2xhaW1cbiAgICAgIGlmIChtaXNtYXRjaGVkLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwZXJmZWN0ID0gdHJ1ZTtcbiAgICAgICAgcG9pbnRzQXdhcmRlZCA9IDE1MCArIHRoaXMuc3RyZWFrICogMjUgKyAodGhpcy5pc0JyZWFraW5nTGVhayA/IDUwIDogMCk7XG4gICAgICAgIHJlYXNvbiA9ICdQZXJmZWN0IEF1ZGl0ISBFdmVyeSBvdmVyY2xhaW1lZCBmbGF3IGNhdWdodCBiZWZvcmUgcHJpbnQuJztcbiAgICAgIH0gZWxzZSBpZiAobWlzbWF0Y2hlZC5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgcG9pbnRzQXdhcmRlZCA9IDg1ICsgKHRoaXMuaXNCcmVha2luZ0xlYWsgPyAyNSA6IDApO1xuICAgICAgICBjb25zdCBtaXNzZWRMYWJlbCA9IENSSVRFUklPTl9NRVRBW21pc21hdGNoZWRbMF1dLmxhYmVsO1xuICAgICAgICByZWFzb24gPSBgR29vZCBjYXRjaCBvbiBPdmVyY2xhaW0sIGJ1dCBjaGVjayBcIiR7bWlzc2VkTGFiZWx9XCIgbmV4dCB0aW1lLmA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzdHJpa2VBZGRlZCA9IHRydWU7XG4gICAgICAgIHBvaW50c0F3YXJkZWQgPSAyNTtcbiAgICAgICAgcmVhc29uID0gYEluY29tcGxldGUgQXVkaXQgKCsxIFN0cmlrZSk6ICR7bWlzbWF0Y2hlZC5sZW5ndGh9IGF1ZGl0IGJveGVzIG1pc21hdGNoZWQgdGhlIGFic3RyYWN0LmA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIHZlcmRpY3RDb3JyZWN0LFxuICAgICAgcGVyZmVjdCxcbiAgICAgIHN0cmlrZUFkZGVkLFxuICAgICAgcmVhc29uLFxuICAgICAgcG9pbnRzQXdhcmRlZCxcbiAgICAgIHBsYXllclZlcmRpY3Q6IHZlcmRpY3QsXG4gICAgICBleHBlY3RlZFZlcmRpY3QsXG4gICAgICBtaXNtYXRjaGVkQ3JpdGVyaWE6IG1pc21hdGNoZWQsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTGVha1RpbWVvdXQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRDYXNlIHx8IHRoaXMuaW5GZWVkYmFjaykgcmV0dXJuO1xuICAgIGNvbnN0IGFueUZsYWdnZWQgPSBDUklURVJJQS5zb21lKChjKSA9PiB0aGlzLmN1cnJlbnRDYXNlIS5mbGFnZ2VkW2NdKTtcbiAgICBjb25zdCBvdXRjb21lOiBDYXNlT3V0Y29tZSA9IHtcbiAgICAgIHZlcmRpY3RDb3JyZWN0OiBmYWxzZSxcbiAgICAgIHBlcmZlY3Q6IGZhbHNlLFxuICAgICAgc3RyaWtlQWRkZWQ6IHRydWUsXG4gICAgICByZWFzb246ICdCUkVBS0lORyBMRUFLIE1JU1NFRCEgUHVibGljIHBhbmljIGhpdCBiZWZvcmUgeW91ciBhdWRpdCBjbGVhcmVkLicsXG4gICAgICBwb2ludHNBd2FyZGVkOiAwLFxuICAgICAgcGxheWVyVmVyZGljdDogJ3RpbWVvdXQnLFxuICAgICAgZXhwZWN0ZWRWZXJkaWN0OiBhbnlGbGFnZ2VkID8gJ292ZXJjbGFpbScgOiAndmVyaWZpZWQnLFxuICAgICAgbWlzbWF0Y2hlZENyaXRlcmlhOiBbXSxcbiAgICB9O1xuICAgIHRoaXMuZWxTdGFtcEltcHJlc3Npb24udGV4dENvbnRlbnQgPSAnTEVBS0VEISc7XG4gICAgdGhpcy5lbFN0YW1wSW1wcmVzc2lvbi5jbGFzc05hbWUgPSAnc3RhbXAtaW1wcmVzc2lvbiB2aXNpYmxlIG92ZXJjbGFpbSc7XG4gICAgdGhpcy5hcHBseU91dGNvbWUob3V0Y29tZSk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5T3V0Y29tZShvdXRjb21lOiBDYXNlT3V0Y29tZSk6IHZvaWQge1xuICAgIHRoaXMuY2FzZXNBdWRpdGVkICs9IDE7XG4gICAgdGhpcy5sYXN0VmVyZGljdCA9IG91dGNvbWUucGxheWVyVmVyZGljdDtcbiAgICB0aGlzLmxhc3RPdXRjb21lID0gb3V0Y29tZTtcbiAgICB0aGlzLmluRmVlZGJhY2sgPSB0cnVlO1xuXG4gICAgdGhpcy5zY29yZSArPSBvdXRjb21lLnBvaW50c0F3YXJkZWQ7XG4gICAgaWYgKG91dGNvbWUucGVyZmVjdCkge1xuICAgICAgdGhpcy5wZXJmZWN0QXVkaXRzICs9IDE7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgdGhpcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3N1Y2Nlc3MnLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIH1cblxuICAgIGlmIChvdXRjb21lLnN0cmlrZUFkZGVkKSB7XG4gICAgICB0aGlzLnN0cmlrZXMgKz0gMTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3RyaWtlJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICAgIHRoaXMuZ2V0U2NlbmUoKT8udHJpZ2dlclN0cmlrZVNoYWtlKCk7XG4gICAgfSBlbHNlIGlmICghb3V0Y29tZS5wZXJmZWN0KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3N1Y2Nlc3MnLCB7IHZvbHVtZTogMC40NSwgcmF0ZTogMC45MiB9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVySHVkKCk7XG4gICAgdGhpcy5yZW5kZXJGZWVkYmFjayhvdXRjb21lKTtcbiAgfVxuXG4gIG5leHRDYXNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICF0aGlzLmluRmVlZGJhY2spIHJldHVybjtcblxuICAgIGlmICh0aGlzLnN0cmlrZXMgPj0gTUFYX1NUUklLRVMpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuaW5GZWVkYmFjayA9IGZhbHNlO1xuICAgICAgdGhpcy5wZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgIHRoaXMucmVuZGVyU3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmxvYWROZXh0Q2FzZUZyb21EZWNrKHRydWUpO1xuICAgIHRoaXMucmVuZGVyU3RhdGUoKTtcbiAgfVxuXG4gIC8qKiBEZXRlcm1pbmlzdGljIHNpbXVsYXRpb24gdGljayB1c2VkIGJvdGggYnkgckFGIGFuZCB3aW5kb3cuZ2FtZS5zaW0oc2Vjb25kcykuICovXG4gIHN0ZXAoZHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLnBvbGxIYXJkd2FyZUdhbWVwYWQoKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmluRmVlZGJhY2sgJiYgdGhpcy5pc0JyZWFraW5nTGVhaykge1xuICAgICAgdGhpcy5sZWFrVGltZUxlZnQgPSBNYXRoLm1heCgwLCB0aGlzLmxlYWtUaW1lTGVmdCAtIGR0U2Vjb25kcyk7XG4gICAgICB0aGlzLnJlbmRlckxlYWtUaW1lcigpO1xuICAgICAgaWYgKHRoaXMubGVha1RpbWVMZWZ0IDw9IDApIHtcbiAgICAgICAgdGhpcy5oYW5kbGVMZWFrVGltZW91dCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEhhcmR3YXJlR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PiB7XG4gICAgICBjb25zdCBub3cgPSBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgICAgY29uc3QgcHJldiA9IEJvb2xlYW4odGhpcy5sYXN0R2FtZXBhZEJ1dHRvbnNbaWR4XSk7XG4gICAgICB0aGlzLmxhc3RHYW1lcGFkQnV0dG9uc1tpZHhdID0gbm93O1xuICAgICAgcmV0dXJuIG5vdyAmJiAhcHJldjtcbiAgICB9O1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICBpZiAocHJlc3NlZCgwKSB8fCBwcmVzc2VkKDkpKSB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmluRmVlZGJhY2spIHtcbiAgICAgIGlmIChwcmVzc2VkKDApIHx8IHByZXNzZWQoOSkpIHRoaXMubmV4dENhc2UoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAocHJlc3NlZCgxMikpIHRoaXMudG9nZ2xlQ3JpdGVyaW9uKCdzcGVjaWVzJyk7XG4gICAgaWYgKHByZXNzZWQoMTUpKSB0aGlzLnRvZ2dsZUNyaXRlcmlvbignc2FtcGxlU2l6ZScpO1xuICAgIGlmIChwcmVzc2VkKDEzKSkgdGhpcy50b2dnbGVDcml0ZXJpb24oJ2NhdXNhdGlvbicpO1xuICAgIGlmIChwcmVzc2VkKDE0KSkgdGhpcy50b2dnbGVDcml0ZXJpb24oJ2VmZmVjdFNpemUnKTtcbiAgICBpZiAocHJlc3NlZCgxKSB8fCBwcmVzc2VkKDUpKSB0aGlzLnNsYW1TdGFtcCgnb3ZlcmNsYWltJyk7XG4gICAgaWYgKHByZXNzZWQoMCkgfHwgcHJlc3NlZCg0KSkgdGhpcy5zbGFtU3RhbXAoJ3ZlcmlmaWVkJyk7XG4gIH1cblxuICBwYXVzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gIH1cblxuICByZXN1bWUoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgfVxuXG4gIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNQVhfU1RSSUtFUyAtIHRoaXMuc3RyaWtlcyksXG4gICAgICBzdHJpa2VzOiB0aGlzLnN0cmlrZXMsXG4gICAgICBtYXhTdHJpa2VzOiBNQVhfU1RSSUtFUyxcbiAgICAgIGNhc2VzQXVkaXRlZDogdGhpcy5jYXNlc0F1ZGl0ZWQsXG4gICAgICBwZXJmZWN0QXVkaXRzOiB0aGlzLnBlcmZlY3RBdWRpdHMsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgYmVzdFN0cmVhazogdGhpcy5iZXN0U3RyZWFrLFxuICAgICAgaXNCcmVha2luZ0xlYWs6IHRoaXMuaXNCcmVha2luZ0xlYWssXG4gICAgICBsZWFrVGltZUxlZnQ6IE51bWJlcih0aGlzLmxlYWtUaW1lTGVmdC50b0ZpeGVkKDIpKSxcbiAgICAgIGxlYWtUaW1lTWF4OiB0aGlzLmxlYWtUaW1lTWF4LFxuICAgICAgaW5GZWVkYmFjazogdGhpcy5pbkZlZWRiYWNrLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgY3VycmVudENhc2VJZDogdGhpcy5jdXJyZW50Q2FzZT8uaWQgPz8gbnVsbCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBzZWxlY3Rpb246IHsgLi4udGhpcy5zZWxlY3Rpb24gfSxcbiAgICAgICAgbGFzdFZlcmRpY3Q6IHRoaXMubGFzdFZlcmRpY3QsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRoaXMuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLmRlc2tXb3Jrc3BhY2UuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgISh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuaW5GZWVkYmFjaykpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLmVsVGl0bGVIaWdoLnRleHRDb250ZW50ID0gYEJFU1QgU0NPUkU6ICR7dGhpcy5oaWdoU2NvcmV9YDtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMucmVuZGVySHVkKCk7XG4gICAgICB0aGlzLnJlbmRlckNoZWNrYm94ZXMoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICBjb25zdCBhY2N1cmFjeSA9XG4gICAgICAgIHRoaXMuY2FzZXNBdWRpdGVkID4gMCA/IE1hdGgucm91bmQoKHRoaXMucGVyZmVjdEF1ZGl0cyAvIHRoaXMuY2FzZXNBdWRpdGVkKSAqIDEwMCkgOiAwO1xuICAgICAgdGhpcy5lbEdvU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgICB0aGlzLmVsR29IaWdoLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuaGlnaFNjb3JlKTtcbiAgICAgIHRoaXMuZWxHb0Nhc2VzLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuY2FzZXNBdWRpdGVkKTtcbiAgICAgIHRoaXMuZWxHb0FjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7YWNjdXJhY3l9JWA7XG4gICAgICB0aGlzLmVsR29TdHJlYWsudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5iZXN0U3RyZWFrKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmVsU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy5lbFN0cmVhay50ZXh0Q29udGVudCA9IHRoaXMuc3RyZWFrID4gMSA/IGBcdTAwRDcke3RoaXMuc3RyZWFrfSBTVFJFQUtgIDogJ1NURUFEWSc7XG4gICAgdGhpcy5lbENhc2VzLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuY2FzZXNBdWRpdGVkKTtcblxuICAgIC8vIFJlbmRlciBzdHJpa2UgcGlwcyAoMyBzbG90czogZmlsbGVkIGNyaW1zb24gd2hlbiBzdHJ1Y2spXG4gICAgdGhpcy5lbFN0cmlrZXMuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNQVhfU1RSSUtFUzsgaSsrKSB7XG4gICAgICBjb25zdCBwaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBwaXAuY2xhc3NOYW1lID0gaSA8IHRoaXMuc3RyaWtlcyA/ICdzdHJpa2UtcGlwIHN0cnVjaycgOiAnc3RyaWtlLXBpcCc7XG4gICAgICBwaXAudGV4dENvbnRlbnQgPSBpIDwgdGhpcy5zdHJpa2VzID8gJ1x1MjcxNScgOiAnXHUyMDIyJztcbiAgICAgIHRoaXMuZWxTdHJpa2VzLmFwcGVuZENoaWxkKHBpcCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJMZWFrVGltZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTGVha1RpbWVyKCk6IHZvaWQge1xuICAgIHRoaXMuZWxMZWFrQmFkZ2UuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5pc0JyZWFraW5nTGVhayAmJiAhdGhpcy5pbkZlZWRiYWNrKTtcbiAgICBpZiAoIXRoaXMuaXNCcmVha2luZ0xlYWspIHtcbiAgICAgIHRoaXMuZWxMZWFrU2Vjb25kcy50ZXh0Q29udGVudCA9ICdDQUxNJztcbiAgICAgIHRoaXMuZWxMZWFrQmFyRmlsbC5zdHlsZS53aWR0aCA9ICcxMDAlJztcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAodGhpcy5sZWFrVGltZUxlZnQgLyB0aGlzLmxlYWtUaW1lTWF4KSAqIDEwMCkpO1xuICAgIHRoaXMuZWxMZWFrQmFyRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmVsTGVha1NlY29uZHMudGV4dENvbnRlbnQgPSBgJHtNYXRoLmNlaWwodGhpcy5sZWFrVGltZUxlZnQpfXNgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDYXNlKCk6IHZvaWQge1xuICAgIGNvbnN0IGMgPSB0aGlzLmN1cnJlbnRDYXNlO1xuICAgIGlmICghYykgcmV0dXJuO1xuXG4gICAgdGhpcy5lbE91dGxldC50ZXh0Q29udGVudCA9IGMub3V0bGV0O1xuICAgIHRoaXMuZWxCcmVha2luZ1RhZy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdGhpcy5pc0JyZWFraW5nTGVhayk7XG4gICAgdGhpcy5lbEhlYWRsaW5lLnRleHRDb250ZW50ID0gYFx1MjAxQyR7Yy5oZWFkbGluZX1cdTIwMURgO1xuICAgIHRoaXMuZWxTdWJoZWFkLnRleHRDb250ZW50ID0gYy5zdWJoZWFkO1xuICAgIHRoaXMuZWxTdGFtcEltcHJlc3Npb24uY2xhc3NOYW1lID0gJ3N0YW1wLWltcHJlc3Npb24nO1xuICAgIHRoaXMuZWxTdGFtcEltcHJlc3Npb24udGV4dENvbnRlbnQgPSAnJztcbiAgICBjb25zdCBzcGxhdExheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhcGVyLXNwbGF0dGVyLWxheWVyJyk7XG4gICAgaWYgKHNwbGF0TGF5ZXIpIHNwbGF0TGF5ZXIuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3Qgc2xhbUltZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaHlzaWNhbC1zdGFtcC1zbGFtJyk7XG4gICAgaWYgKHNsYW1JbWcpIHNsYW1JbWcuY2xhc3NMaXN0LnJlbW92ZSgnc2xhbW1pbmcnKTtcblxuICAgIHRoaXMuZWxKb3VybmFsLnRleHRDb250ZW50ID0gYCR7Yy5qb3VybmFsfSBcdTIwMjIgJHtjLnllYXJ9YDtcbiAgICB0aGlzLmVsU3R1ZHlUaXRsZS50ZXh0Q29udGVudCA9IGMuc3R1ZHlUaXRsZTtcbiAgICB0aGlzLmVsRXZpZGVuY2VJbnNwZWN0b3IudGV4dENvbnRlbnQgPSB0aGlzLmFjdGl2ZUV2aWRlbmNlTm90ZTtcblxuICAgIC8vIEJ1aWxkIGludGVyYWN0aXZlIGV2aWRlbmNlIHNwYW5zIGluIGFic3RyYWN0XG4gICAgdGhpcy5lbEFic3RyYWN0Qm9keS5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHNlZyBvZiBjLmFic3RyYWN0U2VnbWVudHMpIHtcbiAgICAgIGlmICghc2VnLmNyaXRlcmlvbikge1xuICAgICAgICB0aGlzLmVsQWJzdHJhY3RCb2R5LmFwcGVuZENoaWxkKGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKHNlZy50ZXh0KSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBzcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIHNwYW4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBzcGFuLmNsYXNzTmFtZSA9IGBldmlkZW5jZS1waHJhc2UgY3JpdC0ke3NlZy5jcml0ZXJpb259YDtcbiAgICAgICAgc3Bhbi50ZXh0Q29udGVudCA9IHNlZy50ZXh0O1xuICAgICAgICBjb25zdCBtZXRhID0gQ1JJVEVSSU9OX01FVEFbc2VnLmNyaXRlcmlvbl07XG4gICAgICAgIGNvbnN0IG5vdGVUZXh0ID0gYFske21ldGEubGFiZWwudG9VcHBlckNhc2UoKX1dICR7c2VnLm5vdGUgPz8gJyd9YDtcbiAgICAgICAgY29uc3QgaW5zcGVjdCA9IChwbGF5U2Z4OiBib29sZWFuKTogdm9pZCA9PiB7XG4gICAgICAgICAgdGhpcy5hY3RpdmVFdmlkZW5jZU5vdGUgPSBub3RlVGV4dDtcbiAgICAgICAgICB0aGlzLmVsRXZpZGVuY2VJbnNwZWN0b3IudGV4dENvbnRlbnQgPSBub3RlVGV4dDtcbiAgICAgICAgICBzcGFuLmNsYXNzTGlzdC5hZGQoJ2luc3BlY3RlZCcpO1xuICAgICAgICAgIGlmIChwbGF5U2Z4KSB7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2hpZ2hsaWdodCcsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDggfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgICBzcGFuLmFkZEV2ZW50TGlzdGVuZXIoJ21vdXNlZW50ZXInLCAoKSA9PiBpbnNwZWN0KGZhbHNlKSk7XG4gICAgICAgIHNwYW4uYWRkRXZlbnRMaXN0ZW5lcignZm9jdXMnLCAoKSA9PiBpbnNwZWN0KGZhbHNlKSk7XG4gICAgICAgIHNwYW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBpbnNwZWN0KHRydWUpKTtcbiAgICAgICAgdGhpcy5lbEFic3RyYWN0Qm9keS5hcHBlbmRDaGlsZChzcGFuKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgcGFwZXIgc2xpZGUgZW50cmFuY2VcbiAgICB0aGlzLmRlc2tXb3Jrc3BhY2UuY2xhc3NMaXN0LnJlbW92ZSgnc2xpZGUtaW4nKTtcbiAgICB2b2lkIHRoaXMuZGVza1dvcmtzcGFjZS5vZmZzZXRXaWR0aDtcbiAgICB0aGlzLmRlc2tXb3Jrc3BhY2UuY2xhc3NMaXN0LmFkZCgnc2xpZGUtaW4nKTtcblxuICAgIHRoaXMucmVuZGVyQ2hlY2tib3hlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDaGVja2JveGVzKCk6IHZvaWQge1xuICAgIGxldCBhY3RpdmVDb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBjIG9mIENSSVRFUklBKSB7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLmNoZWNrYm94QnV0dG9ucy5nZXQoYyk7XG4gICAgICBpZiAoIWJ0bikgY29udGludWU7XG4gICAgICBjb25zdCBjaGVja2VkID0gdGhpcy5zZWxlY3Rpb25bY107XG4gICAgICBpZiAoY2hlY2tlZCkgYWN0aXZlQ291bnQgKz0gMTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdjaGVja2VkJywgY2hlY2tlZCk7XG4gICAgICBidG4uc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBTdHJpbmcoY2hlY2tlZCkpO1xuICAgICAgYnRuLmRpc2FibGVkID0gdGhpcy5pbkZlZWRiYWNrO1xuICAgIH1cblxuICAgIHRoaXMuZWxGbGFnc0NvdW50LnRleHRDb250ZW50ID1cbiAgICAgIGFjdGl2ZUNvdW50ID09PSAwID8gJzAgRkxBR1MgKFZFUklGSUVEPyknIDogYCR7YWN0aXZlQ291bnR9IE9WRVJDTEFJTSBGTEFHJHthY3RpdmVDb3VudCA+IDEgPyAnUycgOiAnJ31gO1xuICAgIHRoaXMuZWxGbGFnc0NvdW50LmNsYXNzTGlzdC50b2dnbGUoJ2hhcy1mbGFncycsIGFjdGl2ZUNvdW50ID4gMCk7XG5cbiAgICB0aGlzLmJ0blN0YW1wUmVkLmRpc2FibGVkID0gdGhpcy5pbkZlZWRiYWNrO1xuICAgIHRoaXMuYnRuU3RhbXBHcmVlbi5kaXNhYmxlZCA9IHRoaXMuaW5GZWVkYmFjaztcbiAgICB0aGlzLmJ0blN0YW1wUmVkLmNsYXNzTGlzdC50b2dnbGUoJ3N1Z2dlc3RlZCcsIGFjdGl2ZUNvdW50ID4gMCAmJiAhdGhpcy5pbkZlZWRiYWNrKTtcbiAgICB0aGlzLmJ0blN0YW1wR3JlZW4uY2xhc3NMaXN0LnRvZ2dsZSgnc3VnZ2VzdGVkJywgYWN0aXZlQ291bnQgPT09IDAgJiYgIXRoaXMuaW5GZWVkYmFjayk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZlZWRiYWNrKG91dGNvbWU6IENhc2VPdXRjb21lKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IHRoaXMuY3VycmVudENhc2U7XG4gICAgaWYgKCFjKSByZXR1cm47XG5cbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicsICdmYi1wZXJmZWN0JywgJ2ZiLXBhcnRpYWwnLCAnZmItc3RyaWtlJyk7XG4gICAgaWYgKG91dGNvbWUuc3RyaWtlQWRkZWQpIHtcbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCgnZmItc3RyaWtlJyk7XG4gICAgICB0aGlzLmVsRmVlZGJhY2tUaXRsZS50ZXh0Q29udGVudCA9XG4gICAgICAgIG91dGNvbWUucGxheWVyVmVyZGljdCA9PT0gJ3RpbWVvdXQnID8gJ1BVQkxJQyBQQU5JQyBcdTIwMTQgKzEgU1RSSUtFJyA6ICdSRVRSQUNUSU9OIFx1MjAxNCArMSBTVFJJS0UnO1xuICAgIH0gZWxzZSBpZiAob3V0Y29tZS5wZXJmZWN0KSB7XG4gICAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2ZiLXBlcmZlY3QnKTtcbiAgICAgIHRoaXMuZWxGZWVkYmFja1RpdGxlLnRleHRDb250ZW50ID0gJ1BFUkZFQ1QgRkFDVCBBVURJVCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCgnZmItcGFydGlhbCcpO1xuICAgICAgdGhpcy5lbEZlZWRiYWNrVGl0bGUudGV4dENvbnRlbnQgPSAnVkVSRElDVCBBQ0NFUFRFRCAoUEFSVElBTCknO1xuICAgIH1cblxuICAgIHRoaXMuZWxGZWVkYmFja1BvaW50cy50ZXh0Q29udGVudCA9XG4gICAgICBvdXRjb21lLnBvaW50c0F3YXJkZWQgPiAwID8gYCske291dGNvbWUucG9pbnRzQXdhcmRlZH0gUFRTYCA6ICcwIFBUUyc7XG4gICAgdGhpcy5lbEZlZWRiYWNrUmVhc29uLnRleHRDb250ZW50ID0gb3V0Y29tZS5yZWFzb247XG4gICAgdGhpcy5lbEZlZWRiYWNrUmV3cml0ZS50ZXh0Q29udGVudCA9IGBBY2N1cmF0ZSBIZWFkbGluZTogXHUyMDFDJHtjLmFjY3VyYXRlSGVhZGxpbmV9XHUyMDFEYDtcblxuICAgIC8vIFNob3cgYWN0dWFsIGZsYWdnZWQgY3JpdGVyaWEgY2hpcHNcbiAgICB0aGlzLmVsRmVlZGJhY2tUYWdzLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IGFueUZsYWdnZWQgPSBDUklURVJJQS5zb21lKChrKSA9PiBjLmZsYWdnZWRba10pO1xuICAgIGlmICghYW55RmxhZ2dlZCkge1xuICAgICAgY29uc3QgY2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGNoaXAuY2xhc3NOYW1lID0gJ2ZiLWNoaXAgb2snO1xuICAgICAgY2hpcC50ZXh0Q29udGVudCA9ICdcdTI3MTMgTk8gT1ZFUkNMQUlNUyAoVkVSSUZJRUQpJztcbiAgICAgIHRoaXMuZWxGZWVkYmFja1RhZ3MuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGZvciAoY29uc3QgayBvZiBDUklURVJJQSkge1xuICAgICAgICBpZiAoIWMuZmxhZ2dlZFtrXSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGNvbnN0IGNhdWdodCA9IHRoaXMuc2VsZWN0aW9uW2tdO1xuICAgICAgICBjaGlwLmNsYXNzTmFtZSA9IGNhdWdodCA/ICdmYi1jaGlwIGNhdWdodCcgOiAnZmItY2hpcCBtaXNzZWQnO1xuICAgICAgICBjaGlwLnRleHRDb250ZW50ID0gYCR7Y2F1Z2h0ID8gJ1x1MjcxMycgOiAnXHUyNzE1J30gJHtDUklURVJJT05fTUVUQVtrXS5sYWJlbH1gO1xuICAgICAgICB0aGlzLmVsRmVlZGJhY2tUYWdzLmFwcGVuZENoaWxkKGNoaXApO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYnRuTmV4dENhc2UudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy5zdHJpa2VzID49IE1BWF9TVFJJS0VTID8gJ1ZJRVcgUFJFU1MgUkVWSUVXIFx1MjE5MicgOiAnTkVYVCBDQVNFIFx1MjE5Mic7XG4gICAgdGhpcy5yZW5kZXJDaGVja2JveGVzKCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FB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
