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

  // ../tmp/pf-build-phaser-shim-hyTPMQ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-hyTPMQ/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/ConveyorScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var ConveyorScene = class extends import_phaser.default.Scene {
    deskBg;
    beltTile;
    gateSprite;
    shieldAura;
    laserBeam;
    glowStrip;
    chevronGraphics;
    sparkEmitter;
    trailEmitter;
    chevronOffset = 0;
    pulseTime = 0;
    gateX = 0;
    beltY = 0;
    beltHeight = 260;
    bridge;
    readyCallback;
    constructor() {
      super({ key: "ConveyorScene" });
    }
    setBridge(bridge, onReady) {
      this.bridge = bridge;
      this.readyCallback = onReady;
    }
    preload() {
      this.load.image("desk_bg", "assets/backgrounds/desk_bg.png");
      this.load.image("conveyor_belt", "assets/backgrounds/conveyor_belt.png");
      this.load.image("inspection_gate", "assets/sprites/inspection_gate.png");
      this.load.image("shield_emblem", "assets/sprites/shield_emblem.png");
    }
    create() {
      this.chevronOffset = 0;
      this.pulseTime = 0;
      if (!this.textures.exists("spark_dot")) {
        const g = this.make.graphics({ x: 0, y: 0 }, false);
        g.fillStyle(16777215, 1);
        g.fillCircle(8, 8, 7);
        g.fillStyle(16777215, 0.45);
        g.fillCircle(8, 8, 8);
        g.generateTexture("spark_dot", 16, 16);
        g.destroy();
      }
      const w = this.scale.width;
      const h = this.scale.height;
      this.deskBg = this.add.image(w / 2, h / 2, "desk_bg").setDepth(0);
      this.beltTile = this.add.tileSprite(w / 2, h / 2, w, 260, "conveyor_belt").setDepth(2);
      this.chevronGraphics = this.add.graphics().setDepth(3);
      this.glowStrip = this.add.rectangle(w * 0.84, h / 2, 26, 240, 3718648, 0.16).setDepth(4);
      this.laserBeam = this.add.rectangle(w * 0.84, h / 2, 4, 240, 3718648, 0.9).setDepth(5);
      this.gateSprite = this.add.image(w * 0.84, h / 2, "inspection_gate").setDepth(6);
      this.shieldAura = this.add.image(w * 0.84, h / 2 - 140, "shield_emblem").setDepth(8).setAlpha(0);
      this.sparkEmitter = this.add.particles(0, 0, "spark_dot", {
        speed: { min: 140, max: 420 },
        angle: { min: 120, max: 240 },
        scale: { start: 0.95, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 320, max: 680 },
        blendMode: "ADD",
        emitting: false
      }).setDepth(9);
      this.trailEmitter = this.add.particles(0, 0, "spark_dot", {
        speedX: { min: -160, max: -60 },
        speedY: { min: -40, max: 40 },
        scale: { start: 0.65, end: 0 },
        alpha: { start: 0.85, end: 0 },
        lifespan: 420,
        blendMode: "ADD",
        frequency: 45,
        emitting: false
      }).setDepth(7);
      this.layout(w, h);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.readyCallback?.();
    }
    layout(w, h) {
      if (this.deskBg) {
        this.deskBg.setPosition(w / 2, h / 2);
        const scaleX = w / this.deskBg.width;
        const scaleY = h / this.deskBg.height;
        const coverScale = Math.max(scaleX, scaleY);
        this.deskBg.setScale(coverScale);
      }
      this.beltY = h * 0.5;
      this.beltHeight = import_phaser.default.Math.Clamp(h * 0.44, 160, 340);
      if (this.beltTile) {
        this.beltTile.setPosition(w / 2, this.beltY);
        this.beltTile.setSize(w, this.beltHeight);
        const tileScale = this.beltHeight / 512;
        this.beltTile.setTileScale(tileScale, tileScale);
      }
      this.gateX = Math.min(w * 0.86, w - 76);
      if (this.gateSprite) {
        this.gateSprite.setPosition(this.gateX, this.beltY);
        const gateScale = this.beltHeight * 1.18 / 512;
        this.gateSprite.setScale(gateScale);
      }
      if (this.laserBeam && this.glowStrip) {
        const beamH = this.beltHeight * 0.88;
        this.laserBeam.setPosition(this.gateX, this.beltY).setSize(4, beamH);
        this.glowStrip.setPosition(this.gateX, this.beltY).setSize(28, beamH);
      }
      if (this.shieldAura) {
        const auraScale = import_phaser.default.Math.Clamp(this.beltHeight / 860, 0.18, 0.3);
        this.shieldAura.setPosition(this.gateX, this.beltY - this.beltHeight * 0.56);
        this.shieldAura.setScale(auraScale);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepVisuals(dt);
      this.bridge?.onTick(dt);
    }
    stepVisuals(dt) {
      this.pulseTime += dt;
      const speed = this.bridge?.isPlaying ? this.bridge.beltSpeedPx : 42;
      if (this.beltTile) {
        const tileScale = this.beltHeight / 512;
        this.beltTile.tilePositionX -= speed * dt / Math.max(tileScale, 0.2);
      }
      this.chevronOffset = (this.chevronOffset + speed * dt) % 90;
      this.drawChevrons();
      if (this.laserBeam && this.glowStrip) {
        const pulse = 0.72 + Math.sin(this.pulseTime * 7.5) * 0.22;
        this.laserBeam.setAlpha(pulse);
        this.glowStrip.setAlpha(0.12 + Math.sin(this.pulseTime * 7.5) * 0.06);
      }
      if (this.shieldAura) {
        const hasShield = (this.bridge?.shields ?? 0) > 0;
        const targetAlpha = hasShield ? 0.85 + Math.sin(this.pulseTime * 5) * 0.15 : 0;
        this.shieldAura.setAlpha(import_phaser.default.Math.Linear(this.shieldAura.alpha, targetAlpha, Math.min(1, dt * 8)));
        if (hasShield) {
          this.shieldAura.setAngle(Math.sin(this.pulseTime * 2.5) * 8);
        }
      }
      if (this.trailEmitter) {
        const streak = this.bridge?.streak ?? 0;
        const active = Boolean(this.bridge?.isPlaying && streak >= 3);
        if (active) {
          const w = this.scale.width;
          const prog = this.bridge?.beltProgress ?? 0;
          const cardX = import_phaser.default.Math.Linear(w * 0.16, this.gateX - 60, prog);
          this.trailEmitter.setPosition(cardX, this.beltY + Math.sin(this.pulseTime * 11) * (this.beltHeight * 0.22));
          const tint = streak >= 8 ? 16096779 : streak >= 5 ? 1096065 : 3718648;
          this.trailEmitter.setParticleTint(tint);
          if (!this.trailEmitter.emitting) this.trailEmitter.start();
        } else if (this.trailEmitter.emitting) {
          this.trailEmitter.stop();
        }
      }
    }
    drawChevrons() {
      const g = this.chevronGraphics;
      if (!g) return;
      g.clear();
      const w = this.scale.width;
      const streak = this.bridge?.streak ?? 0;
      const color = streak >= 5 ? 1096065 : 3718648;
      const alpha = this.bridge?.isPlaying ? 0.16 : 0.08;
      g.lineStyle(2, color, alpha);
      const halfH = this.beltHeight * 0.24;
      for (let x = -90 + this.chevronOffset; x < this.gateX - 24; x += 90) {
        g.beginPath();
        g.moveTo(x - 14, this.beltY - halfH);
        g.lineTo(x + 6, this.beltY);
        g.lineTo(x - 14, this.beltY + halfH);
        g.strokePath();
      }
    }
    triggerGateClear(streak) {
      const color = streak >= 8 ? 16096779 : streak >= 5 ? 1096065 : 3718648;
      if (this.laserBeam && this.glowStrip) {
        this.laserBeam.setFillStyle(color, 1);
        this.glowStrip.setFillStyle(color, 0.38);
        this.time.delayedCall(220, () => {
          this.laserBeam?.setFillStyle(3718648, 0.9);
          this.glowStrip?.setFillStyle(3718648, 0.16);
        });
      }
      if (this.sparkEmitter) {
        this.sparkEmitter.setParticleTint(color);
        const count = Math.min(34, 14 + streak * 2);
        this.sparkEmitter.explode(count, this.gateX, this.beltY);
      }
    }
    triggerShieldAbsorb() {
      if (this.laserBeam && this.glowStrip) {
        this.laserBeam.setFillStyle(1096065, 1);
        this.glowStrip.setFillStyle(1096065, 0.45);
        this.time.delayedCall(340, () => {
          this.laserBeam?.setFillStyle(3718648, 0.9);
          this.glowStrip?.setFillStyle(3718648, 0.16);
        });
      }
      if (this.sparkEmitter) {
        this.sparkEmitter.setParticleTint(1096065);
        this.sparkEmitter.explode(26, this.gateX, this.beltY);
      }
      this.cameras.main.shake(140, 4e-3);
    }
    triggerGateError() {
      if (this.laserBeam && this.glowStrip) {
        this.laserBeam.setFillStyle(16007006, 1);
        this.glowStrip.setFillStyle(16007006, 0.45);
        this.time.delayedCall(320, () => {
          this.laserBeam?.setFillStyle(3718648, 0.9);
          this.glowStrip?.setFillStyle(3718648, 0.16);
        });
      }
      if (this.sparkEmitter) {
        this.sparkEmitter.setParticleTint(16007006);
        this.sparkEmitter.explode(18, this.gateX, this.beltY);
      }
      this.cameras.main.shake(220, 8e-3);
    }
    getGateScreenX() {
      return this.gateX || this.scale.width * 0.86;
    }
  };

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

  // src/audio.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_desk.mp3",
    click: "assets/audio/sfx_click.wav",
    pass: "assets/audio/sfx_pass.wav",
    shield: "assets/audio/sfx_shield.wav",
    absorb: "assets/audio/sfx_absorb.wav",
    error: "assets/audio/sfx_error.wav",
    gameover: "assets/audio/sfx_gameover.wav"
  };
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.75,
        muteStorageKey: "syntax_gate_gauntlet_muted",
        defaultSfxMinGapMs: 30
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
    }
    playClick() {
      this.audio.unlock();
      this.audio.playSfx("click", { volume: 0.55, jitter: 0.03 });
    }
    playPass(streak) {
      this.audio.unlock();
      const semitoneSteps = Math.min(streak - 1, 10);
      const rate = Math.pow(2, semitoneSteps * 1.15 / 12);
      this.audio.playSfx("pass", { volume: 0.78, rate });
    }
    playShieldGain() {
      this.audio.unlock();
      this.audio.playSfx("shield", { volume: 0.85 });
    }
    playShieldAbsorb() {
      this.audio.unlock();
      this.audio.playSfx("absorb", { volume: 0.85 });
    }
    playError() {
      this.audio.unlock();
      this.audio.playSfx("error", { volume: 0.7 });
    }
    playGameOver() {
      this.audio.unlock();
      this.audio.playSfx("gameover", { volume: 0.75 });
    }
    toggleMute() {
      const next = !this.audio.isMuted();
      this.audio.setMuted(next);
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/ui.ts
  var KEY_LABELS = ["1 / A", "2 / S", "3 / D", "4 / F"];
  var ExamHUD = class {
    hudTop;
    gateConsole;
    titleOverlay;
    gameoverOverlay;
    btnStart;
    btnReplay;
    btnMute;
    modeCards;
    hudScore;
    hudMult;
    hudStreak;
    hudShield;
    hudShieldVal;
    hudWave;
    hudLives;
    titleBestScore;
    titleBestStreak;
    beltStage;
    sentenceCard;
    cardCategory;
    cardHint;
    cardTimerFill;
    sentenceBody;
    gateGrid;
    feedbackToast;
    controlsHint;
    sumScore;
    sumAcc;
    sumStreak;
    sumCleared;
    missedList;
    selectedMode = "standard";
    focusedGateIndex = 0;
    gateButtons = [];
    toastTimeout = null;
    callbacks;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.hudTop = this.mustGet("hud-top");
      this.gateConsole = this.mustGet("gate-console");
      this.titleOverlay = this.mustGet("title-overlay");
      this.gameoverOverlay = this.mustGet("gameover-overlay");
      this.btnStart = this.mustGet("btn-start");
      this.btnReplay = this.mustGet("btn-replay");
      this.btnMute = this.mustGet("btn-mute");
      this.modeCards = document.querySelectorAll(".mode-card");
      this.hudScore = this.mustGet("hud-score");
      this.hudMult = this.mustGet("hud-mult");
      this.hudStreak = this.mustGet("hud-streak");
      this.hudShield = this.mustGet("hud-shield");
      this.hudShieldVal = this.mustGet("hud-shield-val");
      this.hudWave = this.mustGet("hud-wave");
      this.hudLives = this.mustGet("hud-lives");
      this.titleBestScore = this.mustGet("title-best-score");
      this.titleBestStreak = this.mustGet("title-best-streak");
      this.beltStage = this.mustGet("belt-stage");
      this.sentenceCard = this.mustGet("sentence-card");
      this.cardCategory = this.mustGet("card-category");
      this.cardHint = this.mustGet("card-hint");
      this.cardTimerFill = this.mustGet("card-timer-fill");
      this.sentenceBody = this.mustGet("sentence-body");
      this.gateGrid = this.mustGet("gate-grid");
      this.feedbackToast = this.mustGet("feedback-toast");
      this.controlsHint = this.mustGet("controls-hint");
      this.sumScore = this.mustGet("sum-score");
      this.sumAcc = this.mustGet("sum-acc");
      this.sumStreak = this.mustGet("sum-streak");
      this.sumCleared = this.mustGet("sum-cleared");
      this.missedList = this.mustGet("missed-list");
      this.bindEvents();
      this.updatePointerCopy();
    }
    mustGet(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required HUD element #${id}`);
      return el;
    }
    bindEvents() {
      this.modeCards.forEach((card) => {
        card.addEventListener("click", () => {
          const mode = card.dataset.mode === "speed" ? "speed" : "standard";
          this.selectedMode = mode;
          this.modeCards.forEach((c) => c.classList.toggle("selected", c === card));
        });
      });
      this.btnStart.addEventListener("click", () => {
        if (this.btnStart.disabled) return;
        this.callbacks.onStart(this.selectedMode);
      });
      this.btnReplay.addEventListener("click", () => {
        this.callbacks.onStart(this.selectedMode);
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMuteVisual(muted);
      });
    }
    updatePointerCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.controlsHint.textContent = "TAP THE EXACT GRAMMAR GATE BEFORE THE CARD HITS THE SCANNER";
      }
    }
    enableStart() {
      this.btnStart.disabled = false;
    }
    setMuteVisual(muted) {
      this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
    }
    updateRecords(bestScore, bestStreak) {
      this.titleBestScore.textContent = bestScore.toLocaleString();
      this.titleBestStreak.textContent = String(bestStreak);
    }
    setScreen(screen) {
      const playing = screen === "playing";
      this.hudTop.classList.toggle("visible", playing);
      this.gateConsole.classList.toggle("visible", playing);
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.gameoverOverlay.classList.toggle("hidden", screen !== "gameover");
      if (!playing) {
        this.sentenceCard.classList.remove("active", "urgent", "critical", "cleared");
      }
    }
    updateStats(state) {
      this.hudScore.textContent = state.score.toLocaleString();
      this.hudMult.textContent = `${state.multiplier}x`;
      this.hudStreak.textContent = String(state.streak);
      this.hudWave.textContent = String(state.wave);
      this.hudShieldVal.textContent = String(state.shields);
      this.hudShield.classList.toggle("inactive", state.shields <= 0);
      if (this.hudLives.childElementCount !== state.maxLives) {
        this.hudLives.innerHTML = "";
        for (let i = 0; i < state.maxLives; i++) {
          const cell = document.createElement("div");
          cell.className = "life-cell";
          this.hudLives.appendChild(cell);
        }
      }
      const cells = this.hudLives.children;
      for (let i = 0; i < cells.length; i++) {
        cells[i].classList.toggle("lost", i >= state.lives);
      }
    }
    renderQuestion(question, optionOrder) {
      this.cardCategory.textContent = question.categoryLabel;
      this.cardHint.textContent = question.scanHint;
      this.sentenceBody.innerHTML = "";
      for (const seg of question.segments) {
        if (seg.role === "slot") {
          const slot = document.createElement("span");
          slot.className = "syn-slot";
          slot.textContent = "___";
          this.sentenceBody.appendChild(slot);
        } else if (seg.role && seg.role !== "plain") {
          const span = document.createElement("span");
          span.className = `syn-seg syn-${seg.role}`;
          if (seg.tag) {
            const tag = document.createElement("span");
            tag.className = "syn-tag";
            tag.textContent = `[${seg.tag}]`;
            span.appendChild(tag);
          }
          span.appendChild(document.createTextNode(seg.text));
          this.sentenceBody.appendChild(span);
        } else {
          this.sentenceBody.appendChild(document.createTextNode(seg.text));
        }
        this.sentenceBody.appendChild(document.createTextNode(" "));
      }
      this.gateGrid.innerHTML = "";
      this.gateButtons = [];
      this.focusedGateIndex = 0;
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      optionOrder.forEach((origIdx, btnIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "gate-btn";
        btn.dataset.index = String(btnIdx);
        if (!isCoarse) {
          const keyBadge = document.createElement("span");
          keyBadge.className = "gate-key";
          keyBadge.textContent = KEY_LABELS[btnIdx] ?? String(btnIdx + 1);
          btn.appendChild(keyBadge);
        }
        const choiceSpan = document.createElement("span");
        choiceSpan.className = "gate-choice";
        choiceSpan.textContent = question.options[origIdx];
        btn.appendChild(choiceSpan);
        btn.addEventListener("click", () => {
          this.callbacks.onSelectGate(btnIdx);
        });
        this.gateGrid.appendChild(btn);
        this.gateButtons.push(btn);
      });
      this.sentenceCard.classList.remove("urgent", "critical", "cleared");
      this.sentenceCard.classList.add("active");
      this.setFocusedGate(0);
    }
    setFocusedGate(index) {
      if (this.gateButtons.length === 0) return;
      this.focusedGateIndex = (index % this.gateButtons.length + this.gateButtons.length) % this.gateButtons.length;
      this.gateButtons.forEach((b, i) => {
        b.classList.toggle("focused", i === this.focusedGateIndex);
      });
    }
    getFocusedGateIndex() {
      return this.focusedGateIndex;
    }
    updateBeltPosition(progress, gateScreenX) {
      const stageWidth = this.beltStage.clientWidth || window.innerWidth;
      const cardWidth = this.sentenceCard.offsetWidth || Math.min(620, stageWidth * 0.76);
      const startX = 12;
      const endX = Math.max(startX + 40, Math.min(gateScreenX - cardWidth - 18, stageWidth - cardWidth - 12));
      const currentX = startX + (endX - startX) * Math.min(1, Math.max(0, progress));
      this.sentenceCard.style.transform = `translate3d(${currentX.toFixed(1)}px, -50%, 0)`;
      const remaining = Math.max(0, 1 - progress);
      this.cardTimerFill.style.transform = `scaleX(${remaining.toFixed(4)})`;
      if (remaining < 0.24) {
        this.sentenceCard.classList.add("critical");
        this.sentenceCard.classList.remove("urgent");
        this.cardTimerFill.style.background = "#f43f5e";
      } else if (remaining < 0.48) {
        this.sentenceCard.classList.add("urgent");
        this.sentenceCard.classList.remove("critical");
        this.cardTimerFill.style.background = "#f59e0b";
      } else {
        this.sentenceCard.classList.remove("urgent", "critical");
        this.cardTimerFill.style.background = "linear-gradient(90deg, #10b981, #38bdf8)";
      }
    }
    flashGateResult(btnIndex, isCorrect, fillText) {
      if (btnIndex >= 0 && btnIndex < this.gateButtons.length) {
        const cls = isCorrect ? "correct-flash" : "wrong-flash";
        this.gateButtons[btnIndex].classList.add(cls);
        window.setTimeout(() => {
          this.gateButtons[btnIndex]?.classList.remove(cls);
        }, 240);
      }
      if (isCorrect) {
        this.sentenceCard.classList.add("cleared");
        const slot = this.sentenceBody.querySelector(".syn-slot");
        if (slot && fillText) {
          slot.textContent = fillText;
        }
      }
    }
    showToast(message, kind) {
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.feedbackToast.textContent = message;
      this.feedbackToast.className = `show ${kind}`;
      this.toastTimeout = window.setTimeout(() => {
        this.feedbackToast.classList.remove("show");
      }, kind === "ok" ? 1300 : 2800);
    }
    renderSummary(state, missed) {
      this.sumScore.textContent = state.score.toLocaleString();
      this.sumAcc.textContent = `${state.accuracy}%`;
      this.sumStreak.textContent = String(state.bestStreak);
      this.sumCleared.textContent = String(state.cleared);
      this.missedList.innerHTML = "";
      if (missed.length === 0) {
        const perfect = document.createElement("div");
        perfect.className = "missed-item";
        perfect.style.borderLeftColor = "#10b981";
        perfect.textContent = "Flawless copy-desk shift! Zero grammar errors recorded.";
        this.missedList.appendChild(perfect);
        return;
      }
      for (const item of missed) {
        const row = document.createElement("div");
        row.className = "missed-item";
        const rule = document.createElement("span");
        rule.className = "missed-rule";
        rule.textContent = `[${item.categoryLabel}] ${item.ruleSummary}`;
        row.appendChild(rule);
        const ans = document.createElement("div");
        ans.className = "missed-ans";
        ans.textContent = `Correct: "${item.correct}" (Selected: ${item.chosen}) \u2014 ${item.sentencePreview}`;
        row.appendChild(ans);
        this.missedList.appendChild(row);
      }
    }
  };

  // src/questions.ts
  var QUESTION_BANK = [
    // =========================================================================
    // 1. CLAUSE BOUNDARIES & COMMA SPLICES (11 questions)
    // =========================================================================
    {
      id: "cl-01",
      category: "clauses",
      categoryLabel: "Clause Boundaries",
      scanHint: "Scan: Independent + Independent?",
      segments: [
        { text: "The lunar rover completed its ridge survey", role: "clause", tag: "IND" },
        { text: "___", role: "slot" },
        { text: "mission control immediately archived the telemetry.", role: "clause", tag: "IND" }
      ],
      options: [";", ",", ":", "\u2014"],
      correctIndex: 0,
      ruleSummary: "Independent + Independent -> Semicolon (avoids a comma splice)."
    },
    {
      id: "cl-02",
      category: "clauses",
      categoryLabel: "Clause Boundaries",
      scanHint: "Scan: Independent + FANBOYS + Independent?",
      segments: [
        { text: "The conservatory restored the Baroque organ", role: "clause", tag: "IND" },
        { text: "___", role: "slot" },
        { text: "the acoustic panels still required recalibration.", role: "clause", tag: "IND" }
      ],
      options: [", but", "; but", "but", ","],
      correctIndex: 0,
      ruleSummary: 'Independent + Independent -> Comma + FANBOYS (", but").'
    },
    {
      id: "cl-03",
      category: "clauses",
      categoryLabel: "Clause Boundaries",
      scanHint: "Scan: Dependent + Independent?",
      segments: [
        { text: "Although the archive digitized four thousand letters", role: "modifier", tag: "DEP" },
        { text: "___", role: "slot" },
        { text: "several brittle folios remain in cold storage.", role: "clause", tag: "IND" }
      ],
      options: [",", ";", ":", ", and"],
      correctIndex: 0,
      ruleSummary: "Introductory Dependent + Independent -> Single comma (never a semicolon)."
    },
    {
      id: "cl-04",
      category: "clauses",
      categoryLabel: "Clause Boundaries",
      scanHint: 'Scan: Conjunctive Adverb ("however") between 2 Ind. Clauses?',
      segments: [
        { text: "The prototype passed every thermal stress test", role: "clause", tag: "IND" },
        { text: "___", role: "slot" },
        { text: "the battery casing exceeded weight limits.", role: "clause", tag: "IND" }
      ],
      options: ["; however,", ", however,", "however,", ": however"],
      correctIndex: 0,
      ruleSummary: 'Independent + "; however," + Independent (a comma before "however" creates a comma splice).'
    },
    {
      id: "cl-05",
      category: "clauses",
      categoryLabel: "Clause Boundaries",
      scanHint: "Scan: Independent + Dependent (essential)?",
      segments: [
        { text: "Marine biologists tracked the reef migration", role: "clause", tag: "IND" },
        { text: "___", role: "slot" },
        { text: "water temperatures rose two degrees above normal.", role: "modifier", tag: "DEP" }
      ],
      options: ["because", "; because", ", because;", ": because"],
      correctIndex: 0,
      ruleSummary: 'Independent + essential Dependent ("because...") -> No punctuation before "because".'
    },
    {
      id: "cl-06",
      category: "clauses",
      categoryLabel: "Clause Boundaries",
      scanHint: "Scan: Independent + Independent?",
      segments: [
        { text: "Early cartographers relied on coastal compass bearings", role: "clause", tag: "IND" },
        { text: "___", role: "slot" },
        { text: "satellite altimetry now maps the seafloor in minutes.", role: "clause", tag: "IND" }
      ],
      options: [";", ",", ", which", "and"],
      correctIndex: 0,
      ruleSummary: "Two complete independent clauses require a semicolon, period, or comma + FANBOYS."
    },
    {
      id: "cl-07",
      category: "clauses",
      categoryLabel: "Clause Boundaries",
      scanHint: "Scan: Compound Predicate (1 Subject, 2 Verbs)?",
      segments: [
        { text: "The curator cataloged the bronze vessels", role: "clause", tag: "IND" },
        { text: "___", role: "slot" },
        { text: "commissioned high-resolution scans of each inscription.", role: "phrase", tag: "VERB PHRASE" }
      ],
      options: ["and", ", and", "; and", ","],
      correctIndex: 0,
      ruleSummary: 'Compound predicate (no second subject) -> "and" with no comma.'
    },
    {
      id: "cl-08",
      category: "clauses",
      categoryLabel: "Clause Boundaries",
      scanHint: 'Scan: Independent + "; therefore," + Independent?',
      segments: [
        { text: "Rainfall dropped thirty percent across the basin", role: "clause", tag: "IND" },
        { text: "___", role: "slot" },
        { text: "municipal reservoirs instituted tiered conservation.", role: "clause", tag: "IND" }
      ],
      options: ["; therefore,", ", therefore,", "therefore,", ", so;"],
      correctIndex: 0,
      ruleSummary: 'Conjunctive adverbs ("therefore", "moreover") need a semicolon before and comma after.'
    },
    {
      id: "cl-09",
      category: "clauses",
      categoryLabel: "Clause Boundaries",
      scanHint: "Scan: Independent + Participle Phrase?",
      segments: [
        { text: "The observatory calibrated its mirror array", role: "clause", tag: "IND" },
        { text: "___", role: "slot" },
        { text: "sharpening infrared images of distant nebulae.", role: "modifier", tag: "PARTICIPLE" }
      ],
      options: [",", ";", ":", "."],
      correctIndex: 0,
      ruleSummary: "Independent clause + trailing participial phrase -> Comma (not semicolon or period)."
    },
    {
      id: "cl-10",
      category: "clauses",
      categoryLabel: "Clause Boundaries",
      scanHint: "Scan: Two Independent Clauses?",
      segments: [
        { text: "The novel opens in a quiet harbor town", role: "clause", tag: "IND" },
        { text: "___", role: "slot" },
        { text: "by chapter three, the storm reshapes every alliance.", role: "clause", tag: "IND" }
      ],
      options: [". By", ", by", "; by,", ": by"],
      correctIndex: 0,
      ruleSummary: "Period + capital letter cleanly separates two independent clauses (avoid comma splice)."
    },
    {
      id: "cl-11",
      category: "clauses",
      categoryLabel: "Clause Boundaries",
      scanHint: 'Scan: Relative Clause ("which")?',
      segments: [
        { text: "The committee approved the transit corridor", role: "clause", tag: "IND" },
        { text: "___", role: "slot" },
        { text: "will cut regional commute times nearly in half.", role: "modifier", tag: "NONESSENTIAL" }
      ],
      options: [", which", "; which", "which", ": which"],
      correctIndex: 0,
      ruleSummary: 'Nonessential "which" clause takes a preceding comma (never a semicolon).'
    },
    // =========================================================================
    // 2. PUNCTUATION: SEMICOLONS, COLONS & DASHES (11 questions)
    // =========================================================================
    {
      id: "pu-01",
      category: "punctuation",
      categoryLabel: "Punctuation Pairs",
      scanHint: "Scan: Nonessential Clause Pair (Matching Dashes)?",
      segments: [
        { text: "The glacier core", role: "subject", tag: "SUBJ" },
        { text: "\u2014 drilled nearly two miles beneath the ice sheet", role: "phrase", tag: "NONESSENTIAL" },
        { text: "___", role: "slot" },
        { text: "preserves ancient atmospheric bubbles.", role: "clause", tag: "PREDICATE" }
      ],
      options: ["\u2014", ",", ";", ":"],
      correctIndex: 0,
      ruleSummary: "Nonessential clause pair must match: opening dash (\u2014) requires a closing dash (\u2014)."
    },
    {
      id: "pu-02",
      category: "punctuation",
      categoryLabel: "Punctuation Pairs",
      scanHint: "Scan: Independent Clause Introducing Explanation?",
      segments: [
        { text: "The botanist reached one unmistakable conclusion", role: "clause", tag: "IND" },
        { text: "___", role: "slot" },
        { text: "the alpine moss thrives only in volcanic ash.", role: "clause", tag: "EXPLANATION" }
      ],
      options: [":", ",", "; that", "\u2014 and"],
      correctIndex: 0,
      ruleSummary: "Complete independent clause introducing a direct explanation -> Colon (:)."
    },
    {
      id: "pu-03",
      category: "punctuation",
      categoryLabel: "Punctuation Pairs",
      scanHint: "Scan: Nonessential Appositive Pair (Matching Commas)?",
      segments: [
        { text: "Ada Lovelace", role: "subject", tag: "SUBJ" },
        { text: ", a nineteenth-century mathematician", role: "phrase", tag: "APPOSITIVE" },
        { text: "___", role: "slot" },
        { text: "published the first algorithm intended for a machine.", role: "clause", tag: "PREDICATE" }
      ],
      options: [",", "\u2014", ";", ":"],
      correctIndex: 0,
      ruleSummary: "Nonessential appositive opened with a comma must close with a matching comma."
    },
    {
      id: "pu-04",
      category: "punctuation",
      categoryLabel: "Punctuation Pairs",
      scanHint: "Scan: Colon Trap (Preposition before List)?",
      segments: [
        { text: "The field kit includes", role: "clause", tag: "INCOMPLETE" },
        { text: "___", role: "slot" },
        { text: "a spectrometer, sterile vials, and a waterproof ledger.", role: "phrase", tag: "LIST" }
      ],
      options: ["(no punctuation)", ":", ";", ","],
      correctIndex: 0,
      ruleSummary: 'Never place a colon directly after a verb ("includes") or preposition \u2014 no punctuation needed.'
    },
    {
      id: "pu-05",
      category: "punctuation",
      categoryLabel: "Punctuation Pairs",
      scanHint: "Scan: Complex List with Internal Commas?",
      segments: [
        { text: "The symposium hosted delegations from Kyoto, Japan", role: "phrase", tag: "ITEM 1" },
        { text: "___", role: "slot" },
        { text: "Oslo, Norway; and Lima, Peru.", role: "phrase", tag: "ITEMS 2-3" }
      ],
      options: [";", ",", ":", "\u2014"],
      correctIndex: 0,
      ruleSummary: "Use semicolons to separate complex list items that already contain internal commas."
    },
    {
      id: "pu-06",
      category: "punctuation",
      categoryLabel: "Punctuation Pairs",
      scanHint: "Scan: Independent Clause + List?",
      segments: [
        { text: "Three factors govern tidal resonance", role: "clause", tag: "IND" },
        { text: "___", role: "slot" },
        { text: "basin depth, coastline geometry, and lunar phase.", role: "phrase", tag: "LIST" }
      ],
      options: [":", ";", ",", "."],
      correctIndex: 0,
      ruleSummary: "An independent clause introducing a list takes a colon (not a semicolon)."
    },
    {
      id: "pu-07",
      category: "punctuation",
      categoryLabel: "Punctuation Pairs",
      scanHint: "Scan: Essential Title + Name (No Commas)?",
      segments: [
        { text: "Acclaimed astrophysicist", role: "phrase", tag: "TITLE" },
        { text: "___", role: "slot" },
        { text: "Vera Rubin confirmed the existence of dark matter.", role: "subject", tag: "NAME" }
      ],
      options: ["(no punctuation)", ",", ":", "\u2014"],
      correctIndex: 0,
      ruleSummary: 'When a job title directly precedes a name without "the", omit commas around the name.'
    },
    {
      id: "pu-08",
      category: "punctuation",
      categoryLabel: "Punctuation Pairs",
      scanHint: "Scan: Single Dash for Dramatic Reveal?",
      segments: [
        { text: "After six months of excavation, the trench yielded a surprise", role: "clause", tag: "IND" },
        { text: "___", role: "slot" },
        { text: "an intact mosaic floor from the third century.", role: "phrase", tag: "REVEAL" }
      ],
      options: ["\u2014", ";", ",", ",;"],
      correctIndex: 0,
      ruleSummary: "A single em-dash (or colon) after an independent clause introduces an emphatic reveal."
    },
    {
      id: "pu-09",
      category: "punctuation",
      categoryLabel: "Punctuation Pairs",
      scanHint: "Scan: Nonessential Clause Pair (Matching Dashes)?",
      segments: [
        { text: "The new lithium-sulfur cells", role: "subject", tag: "SUBJ" },
        { text: "___", role: "slot" },
        { text: "lighter than conventional packs \u2014 doubled drone flight time.", role: "phrase", tag: "CLOSES WITH \u2014" }
      ],
      options: ["\u2014", ",", ";", ":"],
      correctIndex: 0,
      ruleSummary: "Closing em-dash (\u2014) requires a matching opening em-dash (\u2014) for the nonessential phrase."
    },
    {
      id: "pu-10",
      category: "punctuation",
      categoryLabel: "Punctuation Pairs",
      scanHint: 'Scan: "Such as" Before Examples?',
      segments: [
        { text: "Pollinators such as", role: "phrase", tag: "PREPOSITION" },
        { text: "___", role: "slot" },
        { text: "bumblebees, hoverflies, and hawk moths sustain orchard yields.", role: "phrase", tag: "EXAMPLES" }
      ],
      options: ["(no punctuation)", ":", ";", ","],
      correctIndex: 0,
      ruleSummary: 'Never put a colon or comma immediately after "such as".'
    },
    {
      id: "pu-11",
      category: "punctuation",
      categoryLabel: "Punctuation Pairs",
      scanHint: "Scan: Independent + Direct Definition?",
      segments: [
        { text: "The architect favored a minimalist principle", role: "clause", tag: "IND" },
        { text: "___", role: "slot" },
        { text: "every structural beam should remain openly visible.", role: "clause", tag: "DEFINITION" }
      ],
      options: [":", ",", "; because", "\u2014 but"],
      correctIndex: 0,
      ruleSummary: "A colon cleanly connects an independent clause to the principle or definition it names."
    },
    // =========================================================================
    // 3. SUBJECT-VERB AGREEMENT TRAPS (11 questions)
    // =========================================================================
    {
      id: "ag-01",
      category: "agreement",
      categoryLabel: "Subject-Verb Agreement",
      scanHint: "Scan: Singular Subject + Long Prepositional Phrase!",
      segments: [
        { text: "The collection", role: "subject", tag: "SING SUBJ" },
        { text: "(of rare botanical sketches and field notebooks)", role: "phrase", tag: "PREP PHRASE" },
        { text: "___", role: "slot" },
        { text: "on display in the west wing.", role: "plain" }
      ],
      options: ["is", "are", "were", "have been"],
      correctIndex: 0,
      ruleSummary: 'Ignore prepositional phrases: singular subject "collection" takes singular verb "is".'
    },
    {
      id: "ag-02",
      category: "agreement",
      categoryLabel: "Subject-Verb Agreement",
      scanHint: "Scan: Plural Subject + Singular Interrupting Noun!",
      segments: [
        { text: "The turbines", role: "subject", tag: "PLURAL SUBJ" },
        { text: "(along the northern ridge of the valley)", role: "phrase", tag: "PREP PHRASE" },
        { text: "___", role: "slot" },
        { text: "nearly forty percent of the island\u2019s power.", role: "plain" }
      ],
      options: ["generate", "generates", "has generated", "is generating"],
      correctIndex: 0,
      ruleSummary: 'Plural subject "turbines" (not "valley") takes plural verb "generate".'
    },
    {
      id: "ag-03",
      category: "agreement",
      categoryLabel: "Subject-Verb Agreement",
      scanHint: 'Scan: Indefinite Pronoun "Each" (Always Singular)!',
      segments: [
        { text: "Each", role: "subject", tag: "SING SUBJ" },
        { text: "(of the acoustic sensors along the bridge)", role: "phrase", tag: "PREP PHRASE" },
        { text: "___", role: "slot" },
        { text: "micro-vibrations every five milliseconds.", role: "plain" }
      ],
      options: ["records", "record", "are recording", "have recorded"],
      correctIndex: 0,
      ruleSummary: '"Each" is always singular -> takes singular verb "records".'
    },
    {
      id: "ag-04",
      category: "agreement",
      categoryLabel: "Subject-Verb Agreement",
      scanHint: 'Scan: "The number of" (Singular) vs. "A number of" (Plural)!',
      segments: [
        { text: "The number", role: "subject", tag: "SING SUBJ" },
        { text: "(of migratory cranes nesting in the marsh)", role: "phrase", tag: "PREP PHRASE" },
        { text: "___", role: "slot" },
        { text: "risen steadily since 2018.", role: "plain" }
      ],
      options: ["has", "have", "are", "were"],
      correctIndex: 0,
      ruleSummary: '"The number of..." is singular ("has"); "A number of..." is plural ("have").'
    },
    {
      id: "ag-05",
      category: "agreement",
      categoryLabel: "Subject-Verb Agreement",
      scanHint: "Scan: Inverted Subject After Verb!",
      segments: [
        { text: "Beneath the limestone arches of the aqueduct", role: "phrase", tag: "PREP PHRASE" },
        { text: "___", role: "slot" },
        { text: "two intact ceramic kilns.", role: "subject", tag: "PLURAL SUBJ" }
      ],
      options: ["lie", "lies", "was lying", "has lain"],
      correctIndex: 0,
      ruleSummary: 'Inverted sentence: plural subject "two intact ceramic kilns" takes plural verb "lie".'
    },
    {
      id: "ag-06",
      category: "agreement",
      categoryLabel: "Subject-Verb Agreement",
      scanHint: "Scan: Nonessential Clause Does Not Change Subject Number!",
      segments: [
        { text: "The orchestra\u2019s conductor", role: "subject", tag: "SING SUBJ" },
        { text: ", along with three guest soloists,", role: "phrase", tag: "NONESSENTIAL" },
        { text: "___", role: "slot" },
        { text: "rehearsing the finale tonight.", role: "plain" }
      ],
      options: ["is", "are", "were", "have been"],
      correctIndex: 0,
      ruleSummary: 'Phrases like "along with..." are nonessential; singular subject "conductor" takes "is".'
    },
    {
      id: "ag-07",
      category: "agreement",
      categoryLabel: "Subject-Verb Agreement",
      scanHint: 'Scan: Compound Subject Joined by "and"!',
      segments: [
        { text: "Soil salinity and seasonal wind speed", role: "subject", tag: "PLURAL SUBJ" },
        { text: "___", role: "slot" },
        { text: "which dune grasses survive the dry season.", role: "plain" }
      ],
      options: ["determine", "determines", "has determined", "is determining"],
      correctIndex: 0,
      ruleSummary: 'Two subjects joined by "and" form a plural compound subject -> "determine".'
    },
    {
      id: "ag-08",
      category: "agreement",
      categoryLabel: "Subject-Verb Agreement",
      scanHint: 'Scan: "Neither... nor" Matches Closest Subject!',
      segments: [
        { text: "Neither the blueprints nor the final", role: "phrase", tag: "CORRELATIVE" },
        { text: "cost estimate", role: "subject", tag: "CLOSER SING" },
        { text: "___", role: "slot" },
        { text: "approved before the deadline.", role: "plain" }
      ],
      options: ["was", "were", "have been", "are"],
      correctIndex: 0,
      ruleSummary: 'With "neither... nor", the verb agrees with the closer subject ("estimate" -> "was").'
    },
    {
      id: "ag-09",
      category: "agreement",
      categoryLabel: "Subject-Verb Agreement",
      scanHint: "Scan: Gerund Phrase as Singular Subject!",
      segments: [
        { text: "Analyzing thousands of coral core samples", role: "subject", tag: "GERUND SUBJ" },
        { text: "___", role: "slot" },
        { text: "climatologists to reconstruct centuries of ocean temperatures.", role: "plain" }
      ],
      options: ["allows", "allow", "are allowing", "have allowed"],
      correctIndex: 0,
      ruleSummary: 'A gerund phrase ("Analyzing...") acts as a singular subject -> singular verb "allows".'
    },
    {
      id: "ag-10",
      category: "agreement",
      categoryLabel: "Subject-Verb Agreement",
      scanHint: "Scan: Singular Subject Separated by Relative Clause!",
      segments: [
        { text: "The manuscript", role: "subject", tag: "SING SUBJ" },
        { text: "(that historians discovered inside the monastery vaults)", role: "phrase", tag: "REL CLAUSE" },
        { text: "___", role: "slot" },
        { text: "detailed marginalia in two languages.", role: "plain" }
      ],
      options: ["contains", "contain", "are containing", "have contained"],
      correctIndex: 0,
      ruleSummary: 'Strip out the relative clause: singular subject "manuscript" takes singular "contains".'
    },
    {
      id: "ag-11",
      category: "agreement",
      categoryLabel: "Subject-Verb Agreement",
      scanHint: 'Scan: "A number of" = Plural!',
      segments: [
        { text: "A number", role: "subject", tag: "PLURAL IDIOM" },
        { text: "(of independent transit studies)", role: "phrase", tag: "PREP PHRASE" },
        { text: "___", role: "slot" },
        { text: "dedicated bus lanes reduce downtown congestion.", role: "plain" }
      ],
      options: ["show", "shows", "has shown", "is showing"],
      correctIndex: 0,
      ruleSummary: '"A number of" means "several" and takes a plural verb ("show").'
    },
    // =========================================================================
    // 4. PRONOUNS & MODIFIERS (11 questions)
    // =========================================================================
    {
      id: "pm-01",
      category: "pronouns_modifiers",
      categoryLabel: "Pronouns & Modifiers",
      scanHint: `Scan: Possessive ("its") vs. Contraction ("it's")!`,
      segments: [
        { text: "The observatory adjusted", role: "clause", tag: "SING SUBJ" },
        { text: "___", role: "slot" },
        { text: "primary mirror to compensate for atmospheric distortion.", role: "plain" }
      ],
      options: ["its", "it's", "its'", "their"],
      correctIndex: 0,
      ruleSummary: `"its" = possessive (belongs to the observatory); "it's" = "it is"; "its'" is never a word.`
    },
    {
      id: "pm-02",
      category: "pronouns_modifiers",
      categoryLabel: "Pronouns & Modifiers",
      scanHint: `Scan: Possessive ("their") vs. Contraction ("they're")!`,
      segments: [
        { text: "The architects presented", role: "clause", tag: "PLURAL SUBJ" },
        { text: "___", role: "slot" },
        { text: "solar-canopy proposal to the zoning board.", role: "plain" }
      ],
      options: ["their", "they're", "there", "its"],
      correctIndex: 0,
      ruleSummary: `"their" shows possession for plural "architects" ("they're" = they are; "there" = place).`
    },
    {
      id: "pm-03",
      category: "pronouns_modifiers",
      categoryLabel: "Pronouns & Modifiers",
      scanHint: `Scan: Possessive ("whose") vs. Contraction ("who's")!`,
      segments: [
        { text: "The chemist", role: "subject", tag: "NOUN" },
        { text: "___", role: "slot" },
        { text: "catalyst cut synthesis time in half won the fellowship.", role: "plain" }
      ],
      options: ["whose", "who's", "whom", "which"],
      correctIndex: 0,
      ruleSummary: `"whose" is possessive (the chemist's catalyst); "who's" means "who is" or "who has".`
    },
    {
      id: "pm-04",
      category: "pronouns_modifiers",
      categoryLabel: "Pronouns & Modifiers",
      scanHint: 'Scan: Dangling Modifier! Who is "Working through the night"?',
      segments: [
        { text: "Working through the night to repair the relay,", role: "modifier", tag: "MODIFIER" },
        { text: "___", role: "slot" },
        { text: "restored full signal before sunrise.", role: "plain" }
      ],
      options: ["the technicians", "the telemetry dish", "the signal tower", "the backup generator"],
      correctIndex: 0,
      ruleSummary: 'The subject immediately after an opening modifier must perform that action ("the technicians").'
    },
    {
      id: "pm-05",
      category: "pronouns_modifiers",
      categoryLabel: "Pronouns & Modifiers",
      scanHint: 'Scan: Dangling Modifier! What was "Carved from a single cedar trunk"?',
      segments: [
        { text: "Carved from a single cedar trunk,", role: "modifier", tag: "MODIFIER" },
        { text: "___", role: "slot" },
        { text: "has stood in the museum atrium since 1962.", role: "plain" }
      ],
      options: ["the ceremonial canoe", "the museum curator", "visitors admiring it", "the coastal expedition"],
      correctIndex: 0,
      ruleSummary: 'Modifier target rule: "the ceremonial canoe" is what was carved from cedar, not the curator or visitors.'
    },
    {
      id: "pm-06",
      category: "pronouns_modifiers",
      categoryLabel: "Pronouns & Modifiers",
      scanHint: "Scan: Plural Possessive vs. Plain Plural!",
      segments: [
        { text: "After reviewing the", role: "plain" },
        { text: "___", role: "slot" },
        { text: "field logs, the editor verified every latitude coordinate.", role: "plain" }
      ],
      options: ["researchers'", "researchers", "researcher's", "researcher"],
      correctIndex: 0,
      ruleSummary: `Logs belonging to multiple researchers -> plural possessive "researchers'" (apostrophe after s).`
    },
    {
      id: "pm-07",
      category: "pronouns_modifiers",
      categoryLabel: "Pronouns & Modifiers",
      scanHint: `Scan: Contraction ("it's") vs. Possessive ("its")!`,
      segments: [
        { text: "Because the glacier retreats faster each summer,", role: "modifier", tag: "DEP" },
        { text: "___", role: "slot" },
        { text: "essential to update the watershed forecast annually.", role: "clause", tag: "IND" }
      ],
      options: ["it's", "its", "its'", "their"],
      correctIndex: 0,
      ruleSummary: `Test "it is essential" -> contraction "it's" is required.`
    },
    {
      id: "pm-08",
      category: "pronouns_modifiers",
      categoryLabel: "Pronouns & Modifiers",
      scanHint: "Scan: Pronoun-Antecedent Agreement (Singular Organization)!",
      segments: [
        { text: "The symphony orchestra unveiled", role: "clause", tag: "SING SUBJ" },
        { text: "___", role: "slot" },
        { text: "autumn repertoire during a livestreamed gala.", role: "plain" }
      ],
      options: ["its", "their", "it's", "they're"],
      correctIndex: 0,
      ruleSummary: 'A singular collective organization ("orchestra") takes the singular possessive pronoun "its".'
    },
    {
      id: "pm-09",
      category: "pronouns_modifiers",
      categoryLabel: "Pronouns & Modifiers",
      scanHint: 'Scan: Dangling Modifier! What was "Published in 1925"?',
      segments: [
        { text: "Published in 1925 to widespread acclaim,", role: "modifier", tag: "MODIFIER" },
        { text: "___", role: "slot" },
        { text: "redefined how astronomers classified spiral galaxies.", role: "plain" }
      ],
      options: ["the monograph", "the author\u2019s career", "readers across Europe", "the observatory staff"],
      correctIndex: 0,
      ruleSummary: 'The noun right after the comma must be what was published -> "the monograph".'
    },
    {
      id: "pm-10",
      category: "pronouns_modifiers",
      categoryLabel: "Pronouns & Modifiers",
      scanHint: "Scan: Singular Noun Possessive vs. Plain Plural!",
      segments: [
        { text: "The", role: "plain" },
        { text: "___", role: "slot" },
        { text: "bioluminescent glow attracts prey in the midnight zone.", role: "plain" }
      ],
      options: ["anglerfish's", "anglerfish", "anglerfishes'", "anglerfishes"],
      correctIndex: 0,
      ruleSummary: `The glow belonging to the singular anglerfish takes singular possessive "anglerfish's".`
    },
    {
      id: "pm-11",
      category: "pronouns_modifiers",
      categoryLabel: "Pronouns & Modifiers",
      scanHint: `Scan: Contraction ("they're") vs. Possessive ("their")!`,
      segments: [
        { text: "Once the ceramic tiles cool in the kiln,", role: "modifier", tag: "DEP" },
        { text: "___", role: "slot" },
        { text: "inspected under polarized light for hairline fractures.", role: "clause", tag: "IND" }
      ],
      options: ["they're", "their", "there", "it's"],
      correctIndex: 0,
      ruleSummary: `Test "they are inspected" -> contraction "they're" is required.`
    }
  ];

  // src/gameController.ts
  var SAVE_KEY = "syntax_gate_records_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    bestStreak: 0,
    totalCleared: 0
  };
  var GameController = class {
    screen = "title";
    mode = "standard";
    paused = false;
    score = 0;
    multiplier = 1;
    streak = 0;
    bestStreak = 0;
    shields = 0;
    lives = 3;
    maxLives = 3;
    wave = 1;
    cleared = 0;
    attempted = 0;
    beltProgress = 0;
    cardDuration = 12;
    transitionDelay = 0;
    currentQuestion = null;
    currentOptionOrder = [];
    deck = [];
    missedItems = [];
    saveData = { ...DEFAULT_SAVE };
    lastGamepadButtons = [];
    scene;
    hud;
    sound;
    constructor(scene, hud, sound) {
      this.scene = scene;
      this.hud = hud;
      this.sound = sound;
      this.bindKeyboard();
      this.hydrateSave();
    }
    async hydrateSave() {
      const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
      this.saveData = {
        schemaVersion: 1,
        bestScore: Number.isFinite(raw?.bestScore) ? Math.max(0, raw.bestScore) : 0,
        bestStreak: Number.isFinite(raw?.bestStreak) ? Math.max(0, raw.bestStreak) : 0,
        totalCleared: Number.isFinite(raw?.totalCleared) ? Math.max(0, raw.totalCleared) : 0
      };
      this.hud.updateRecords(this.saveData.bestScore, this.saveData.bestStreak);
      registerAutoSave(
        () => ({
          [SAVE_KEY]: {
            schemaVersion: 1,
            bestScore: Math.max(this.saveData.bestScore, this.score),
            bestStreak: Math.max(this.saveData.bestStreak, this.bestStreak),
            totalCleared: this.saveData.totalCleared
          }
        }),
        { intervalMs: 12e3 }
      );
    }
    persistRecords() {
      const next = {
        schemaVersion: 1,
        bestScore: Math.max(this.saveData.bestScore, this.score),
        bestStreak: Math.max(this.saveData.bestStreak, this.bestStreak),
        totalCleared: this.saveData.totalCleared
      };
      this.saveData = next;
      this.hud.updateRecords(next.bestScore, next.bestStreak);
      void saveState(SAVE_KEY, next);
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        const key = e.key.toLowerCase();
        if (key === "m") {
          const muted = this.sound.toggleMute();
          this.hud.setMuteVisual(muted);
          return;
        }
        if (this.screen === "title" && (key === "enter" || key === " ")) {
          e.preventDefault();
          this.startGame(this.mode);
          return;
        }
        if (this.screen === "gameover" && (key === "enter" || key === " ")) {
          e.preventDefault();
          this.startGame(this.mode);
          return;
        }
        if (this.screen !== "playing" || this.paused) return;
        const directMap = {
          "1": 0,
          a: 0,
          "2": 1,
          s: 1,
          "3": 2,
          d: 2,
          "4": 3,
          f: 3
        };
        if (key in directMap) {
          e.preventDefault();
          this.selectGate(directMap[key]);
        } else if (key === "arrowleft") {
          e.preventDefault();
          this.hud.setFocusedGate(this.hud.getFocusedGateIndex() - 1);
        } else if (key === "arrowright") {
          e.preventDefault();
          this.hud.setFocusedGate(this.hud.getFocusedGateIndex() + 1);
        } else if (key === "enter" || key === " ") {
          e.preventDefault();
          this.selectGate(this.hud.getFocusedGateIndex());
        }
      });
    }
    pollGamepad() {
      if (this.screen !== "playing" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      for (let i = 0; i < 4; i++) {
        const pressed = Boolean(pad.buttons[i]?.pressed);
        if (pressed && !this.lastGamepadButtons[i]) {
          this.selectGate(i);
        }
        this.lastGamepadButtons[i] = pressed;
      }
    }
    startGame(mode = "standard") {
      this.mode = mode;
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.multiplier = 1;
      this.streak = 0;
      this.bestStreak = 0;
      this.shields = 0;
      this.maxLives = mode === "speed" ? 2 : 3;
      this.lives = this.maxLives;
      this.wave = 1;
      this.cleared = 0;
      this.attempted = 0;
      this.missedItems = [];
      this.transitionDelay = 0;
      this.refillDeck();
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.hud.setScreen("playing");
      this.hud.updateStats(this.getSnapshot());
      this.spawnNextCard();
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
    }
    refillDeck() {
      const copy = [...QUESTION_BANK];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      this.deck = copy;
    }
    computeCardDuration() {
      const base = this.mode === "speed" ? 8.8 : 13;
      const waveReduction = (this.wave - 1) * (this.mode === "speed" ? 0.55 : 0.72);
      const floor = this.mode === "speed" ? 4.4 : 5.8;
      return Math.max(floor, base - waveReduction);
    }
    spawnNextCard() {
      if (this.deck.length === 0) {
        this.refillDeck();
      }
      const q = this.deck.pop();
      this.currentQuestion = q;
      this.beltProgress = 0;
      this.cardDuration = this.computeCardDuration();
      const order = q.options.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      this.currentOptionOrder = order;
      this.hud.renderQuestion(q, order);
      this.hud.updateBeltPosition(0, this.scene.getGateScreenX());
    }
    selectGate(btnIndex) {
      if (this.screen !== "playing" || this.paused || this.transitionDelay > 0 || !this.currentQuestion) {
        return;
      }
      if (btnIndex < 0 || btnIndex >= this.currentOptionOrder.length) return;
      this.sound.unlockAndStartBgm();
      const chosenOrigIdx = this.currentOptionOrder[btnIndex];
      const q = this.currentQuestion;
      const isCorrect = chosenOrigIdx === q.correctIndex;
      this.attempted += 1;
      if (isCorrect) {
        this.handleCorrect(btnIndex, q);
      } else {
        this.handleMistake(btnIndex, q, q.options[chosenOrigIdx]);
      }
    }
    handleCorrect(btnIndex, q) {
      this.cleared += 1;
      this.saveData.totalCleared += 1;
      this.streak += 1;
      if (this.streak > this.bestStreak) {
        this.bestStreak = this.streak;
      }
      if (this.streak >= 10) this.multiplier = 4;
      else if (this.streak >= 6) this.multiplier = 3;
      else if (this.streak >= 3) this.multiplier = 2;
      else this.multiplier = 1;
      let gainedShield = false;
      if (this.streak > 0 && this.streak % 5 === 0 && this.shields < 2) {
        this.shields += 1;
        gainedShield = true;
      }
      const speedRemaining = Math.max(0, 1 - this.beltProgress);
      const modeFactor = this.mode === "speed" ? 1.5 : 1;
      const points = Math.round((100 + speedRemaining * 65) * this.multiplier * modeFactor);
      this.score += points;
      this.wave = 1 + Math.floor(this.cleared / 5);
      this.hud.flashGateResult(btnIndex, true, q.options[q.correctIndex]);
      this.scene.triggerGateClear(this.streak);
      this.sound.playPass(this.streak);
      if (gainedShield) {
        this.sound.playShieldGain();
        this.hud.showToast(`SHIELD CHARGED! +${points} pts \xB7 ${this.streak} Streak`, "shield");
      } else {
        this.hud.showToast(`GATE CLEARED +${points} pts (${this.multiplier}x)`, "ok");
      }
      this.hud.updateStats(this.getSnapshot());
      this.transitionDelay = 0.24;
    }
    handleMistake(btnIndex, q, chosenLabel) {
      const preview = q.segments.map((s) => s.role === "slot" ? `[${q.options[q.correctIndex]}]` : s.text).join(" ");
      this.missedItems.push({
        questionId: q.id,
        categoryLabel: q.categoryLabel,
        chosen: chosenLabel,
        correct: q.options[q.correctIndex],
        ruleSummary: q.ruleSummary,
        sentencePreview: preview
      });
      if (btnIndex >= 0) {
        this.hud.flashGateResult(btnIndex, false);
      }
      if (this.shields > 0) {
        this.shields -= 1;
        this.scene.triggerShieldAbsorb();
        this.sound.playShieldAbsorb();
        this.hud.showToast(`SHIELD ABSORBED! Rule: ${q.ruleSummary}`, "shield");
        this.hud.updateStats(this.getSnapshot());
        this.transitionDelay = 0.42;
        return;
      }
      this.streak = 0;
      this.multiplier = 1;
      this.lives = Math.max(0, this.lives - 1);
      this.scene.triggerGateError();
      this.sound.playError();
      this.hud.showToast(`RULE: ${q.ruleSummary}`, "err");
      this.hud.updateStats(this.getSnapshot());
      if (this.lives <= 0) {
        this.endShift();
      } else {
        this.transitionDelay = 0.45;
      }
    }
    endShift() {
      this.screen = "gameover";
      this.currentQuestion = null;
      this.sound.playGameOver();
      this.persistRecords();
      const snap = this.getSnapshot();
      this.hud.setScreen("gameover");
      this.hud.renderSummary(snap, this.missedItems);
    }
    step(dt) {
      this.pollGamepad();
      if (this.screen !== "playing" || this.paused) return;
      if (this.transitionDelay > 0) {
        this.transitionDelay -= dt;
        if (this.transitionDelay <= 0) {
          this.transitionDelay = 0;
          this.spawnNextCard();
        }
        return;
      }
      if (!this.currentQuestion) return;
      this.beltProgress += dt / this.cardDuration;
      if (this.beltProgress >= 1) {
        this.beltProgress = 1;
        this.attempted += 1;
        this.handleMistake(-1, this.currentQuestion, "Timed Out");
        return;
      }
      this.hud.updateBeltPosition(this.beltProgress, this.scene.getGateScreenX());
    }
    getBeltSpeedPx() {
      if (this.screen !== "playing") return 42;
      const base = this.mode === "speed" ? 145 : 95;
      return base + (this.wave - 1) * 16;
    }
    getSnapshot() {
      const accuracy = this.attempted > 0 ? Math.round(this.cleared / this.attempted * 100) : 100;
      return {
        screen: this.screen,
        mode: this.mode,
        score: this.score,
        highScore: Math.max(this.saveData.bestScore, this.score),
        multiplier: this.multiplier,
        streak: this.streak,
        bestStreak: this.bestStreak,
        shields: this.shields,
        lives: this.lives,
        maxLives: this.maxLives,
        wave: this.wave,
        cleared: this.cleared,
        attempted: this.attempted,
        accuracy,
        beltProgress: Math.round(this.beltProgress * 1e3) / 1e3,
        currentQuestionId: this.currentQuestion?.id ?? null,
        player: {
          x: Math.round(this.beltProgress * 1e3),
          y: 0,
          shielded: this.shields > 0,
          streak: this.streak
        }
      };
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => window.setTimeout(resolve, 1200))
        ]);
      } catch {
      }
    }
    const sound = new SoundController();
    void sound.init();
    const scene = new ConveyorScene();
    let controller = null;
    const hud = new ExamHUD({
      onStart: (mode) => controller?.startGame(mode),
      onSelectGate: (index) => controller?.selectGate(index),
      onToggleMute: () => sound.toggleMute()
    });
    hud.setMuteVisual(sound.isMuted());
    controller = new GameController(scene, hud, sound);
    scene.setBridge(
      {
        get beltSpeedPx() {
          return controller?.getBeltSpeedPx() ?? 42;
        },
        get beltProgress() {
          return controller?.getSnapshot().beltProgress ?? 0;
        },
        get shields() {
          return controller?.getSnapshot().shields ?? 0;
        },
        get streak() {
          return controller?.getSnapshot().streak ?? 0;
        },
        get isPlaying() {
          return controller?.getSnapshot().screen === "playing";
        },
        onTick: (dt) => {
          controller?.step(dt);
        }
      },
      () => {
        hud.enableStart();
      }
    );
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0f172a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
      controller?.pause();
    });
    game.canvas?.addEventListener("webglcontextrestored", () => {
      controller?.resume();
    });
    window.game = {
      get state() {
        return controller.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepVisuals(dt);
          controller.step(dt);
        }
      },
      pause() {
        controller.pause();
      },
      resume() {
        controller.resume();
      },
      startGame(mode) {
        controller.startGame(mode);
      },
      selectGate(index) {
        controller.selectGate(index);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWh5VFBNUS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ29udmV5b3JTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvcXVlc3Rpb25zLnRzIiwgIi4uL3NyYy9nYW1lQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDb252ZXlvclNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQ29udmV5b3JTY2VuZSc7XG5pbXBvcnQgeyBTb3VuZENvbnRyb2xsZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEV4YW1IVUQgfSBmcm9tICcuL3VpJztcbmltcG9ydCB7IEdhbWVDb250cm9sbGVyIH0gZnJvbSAnLi9nYW1lQ29udHJvbGxlcic7XG5pbXBvcnQgdHlwZSB7IEdhbWVNb2RlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMge1xuICAgIHJlbmRlck5vZGVzPzoge1xuICAgICAgZ2V0Tm9kZT86IChuYW1lOiBzdHJpbmcpID0+IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5kZWZpbmVkO1xuICAgIH07XG4gIH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpIGFzXG4gICAgfCB7IF9yZW5kZXJPcHRpb25zOiB7IHdyYXBGcmFtZTogYm9vbGVhbiB9IH1cbiAgICB8IHVuZGVmaW5lZDtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKSBhc1xuICAgIHwge1xuICAgICAgICBfaHdSZXBlYXRQYXRjaGVkPzogYm9vbGVhbjtcbiAgICAgICAgcnVuOiAoY3R4OiB1bmtub3duLCBnbzogeyBpc0Nyb3BwZWQ/OiBib29sZWFuIH0sIGVsOiB1bmtub3duKSA9PiB2b2lkO1xuICAgICAgICBmcmFtZT86IHtcbiAgICAgICAgICB1MDogbnVtYmVyO1xuICAgICAgICAgIHYwOiBudW1iZXI7XG4gICAgICAgICAgdTE6IG51bWJlcjtcbiAgICAgICAgICB2MTogbnVtYmVyO1xuICAgICAgICAgIHNvdXJjZT86IHsgZ2xUZXh0dXJlPzogeyB3cmFwUzogbnVtYmVyOyB3cmFwVDogbnVtYmVyIH0gfTtcbiAgICAgICAgfTtcbiAgICAgICAgdXZNYXRyaXg6IHsgcXVhZDogbnVtYmVyW10gfTtcbiAgICAgIH1cbiAgICB8IHVuZGVmaW5lZDtcblxuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKGN0eCwgZ28sIGVsKSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmPy51MCA9PT0gMCAmJlxuICAgICAgZj8udjAgPT09IDEgJiZcbiAgICAgIGY/LnUxID09PSAxICYmXG4gICAgICBmPy52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHdpbmRvdy5zZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gQ29udGludWUgd2l0aCBmYWxsYmFjayBmb250IGlmIG5lZWRlZFxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuICB2b2lkIHNvdW5kLmluaXQoKTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBDb252ZXlvclNjZW5lKCk7XG4gIGxldCBjb250cm9sbGVyOiBHYW1lQ29udHJvbGxlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBFeGFtSFVEKHtcbiAgICBvblN0YXJ0OiAobW9kZTogR2FtZU1vZGUpID0+IGNvbnRyb2xsZXI/LnN0YXJ0R2FtZShtb2RlKSxcbiAgICBvblNlbGVjdEdhdGU6IChpbmRleDogbnVtYmVyKSA9PiBjb250cm9sbGVyPy5zZWxlY3RHYXRlKGluZGV4KSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHNvdW5kLnRvZ2dsZU11dGUoKSxcbiAgfSk7XG4gIGh1ZC5zZXRNdXRlVmlzdWFsKHNvdW5kLmlzTXV0ZWQoKSk7XG5cbiAgY29udHJvbGxlciA9IG5ldyBHYW1lQ29udHJvbGxlcihzY2VuZSwgaHVkLCBzb3VuZCk7XG5cbiAgc2NlbmUuc2V0QnJpZGdlKFxuICAgIHtcbiAgICAgIGdldCBiZWx0U3BlZWRQeCgpIHtcbiAgICAgICAgcmV0dXJuIGNvbnRyb2xsZXI/LmdldEJlbHRTcGVlZFB4KCkgPz8gNDI7XG4gICAgICB9LFxuICAgICAgZ2V0IGJlbHRQcm9ncmVzcygpIHtcbiAgICAgICAgcmV0dXJuIGNvbnRyb2xsZXI/LmdldFNuYXBzaG90KCkuYmVsdFByb2dyZXNzID8/IDA7XG4gICAgICB9LFxuICAgICAgZ2V0IHNoaWVsZHMoKSB7XG4gICAgICAgIHJldHVybiBjb250cm9sbGVyPy5nZXRTbmFwc2hvdCgpLnNoaWVsZHMgPz8gMDtcbiAgICAgIH0sXG4gICAgICBnZXQgc3RyZWFrKCkge1xuICAgICAgICByZXR1cm4gY29udHJvbGxlcj8uZ2V0U25hcHNob3QoKS5zdHJlYWsgPz8gMDtcbiAgICAgIH0sXG4gICAgICBnZXQgaXNQbGF5aW5nKCkge1xuICAgICAgICByZXR1cm4gY29udHJvbGxlcj8uZ2V0U25hcHNob3QoKS5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICAgIH0sXG4gICAgICBvblRpY2s6IChkdDogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnRyb2xsZXI/LnN0ZXAoZHQpO1xuICAgICAgfSxcbiAgICB9LFxuICAgICgpID0+IHtcbiAgICAgIGh1ZC5lbmFibGVTdGFydCgpO1xuICAgIH1cbiAgKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBmMTcyYScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0LFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgY29udHJvbGxlcj8ucGF1c2UoKTtcbiAgfSk7XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICBjb250cm9sbGVyPy5yZXN1bWUoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgZGVidWcgJiBwbGF5dGVzdCBoYW5kbGVcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGNvbnRyb2xsZXIhLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lLnN0ZXBWaXN1YWxzKGR0KTtcbiAgICAgICAgY29udHJvbGxlciEuc3RlcChkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGNvbnRyb2xsZXIhLnBhdXNlKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBjb250cm9sbGVyIS5yZXN1bWUoKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZShtb2RlPzogR2FtZU1vZGUpIHtcbiAgICAgIGNvbnRyb2xsZXIhLnN0YXJ0R2FtZShtb2RlKTtcbiAgICB9LFxuICAgIHNlbGVjdEdhdGUoaW5kZXg6IG51bWJlcikge1xuICAgICAgY29udHJvbGxlciEuc2VsZWN0R2F0ZShpbmRleCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2F0ZVZpc3VhbFN0YXRlIHtcbiAgYmVsdFNwZWVkUHg6IG51bWJlcjtcbiAgYmVsdFByb2dyZXNzOiBudW1iZXI7XG4gIHNoaWVsZHM6IG51bWJlcjtcbiAgc3RyZWFrOiBudW1iZXI7XG4gIGlzUGxheWluZzogYm9vbGVhbjtcbiAgb25UaWNrOiAoZHRTZWNvbmRzOiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBDb252ZXlvclNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBkZXNrQmc/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmVsdFRpbGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBnYXRlU3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNoaWVsZEF1cmE/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGFzZXJCZWFtPzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBnbG93U3RyaXA/OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGNoZXZyb25HcmFwaGljcz86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzcGFya0VtaXR0ZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcjtcbiAgcHJpdmF0ZSB0cmFpbEVtaXR0ZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcjtcblxuICBwcml2YXRlIGNoZXZyb25PZmZzZXQgPSAwO1xuICBwcml2YXRlIHB1bHNlVGltZSA9IDA7XG4gIHByaXZhdGUgZ2F0ZVggPSAwO1xuICBwcml2YXRlIGJlbHRZID0gMDtcbiAgcHJpdmF0ZSBiZWx0SGVpZ2h0ID0gMjYwO1xuXG4gIHByaXZhdGUgYnJpZGdlPzogR2F0ZVZpc3VhbFN0YXRlO1xuICBwcml2YXRlIHJlYWR5Q2FsbGJhY2s/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQ29udmV5b3JTY2VuZScgfSk7XG4gIH1cblxuICBzZXRCcmlkZ2UoYnJpZGdlOiBHYXRlVmlzdWFsU3RhdGUsIG9uUmVhZHk/OiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5icmlkZ2UgPSBicmlkZ2U7XG4gICAgdGhpcy5yZWFkeUNhbGxiYWNrID0gb25SZWFkeTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZXNrX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZXNrX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29udmV5b3JfYmVsdCcsICdhc3NldHMvYmFja2dyb3VuZHMvY29udmV5b3JfYmVsdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2luc3BlY3Rpb25fZ2F0ZScsICdhc3NldHMvc3ByaXRlcy9pbnNwZWN0aW9uX2dhdGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzaGllbGRfZW1ibGVtJywgJ2Fzc2V0cy9zcHJpdGVzL3NoaWVsZF9lbWJsZW0ucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jaGV2cm9uT2Zmc2V0ID0gMDtcbiAgICB0aGlzLnB1bHNlVGltZSA9IDA7XG5cbiAgICAvLyBDcmVhdGUgYSBjcmlzcCBjaXJjdWxhciBzcGFyayB0ZXh0dXJlIG9uY2UgKHBlcnNpc3RzIGFjcm9zcyByZXN0YXJ0cylcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzcGFya19kb3QnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSwgZmFsc2UpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDgsIDgsIDcpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuNDUpO1xuICAgICAgZy5maWxsQ2lyY2xlKDgsIDgsIDgpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3NwYXJrX2RvdCcsIDE2LCAxNik7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLmRlc2tCZyA9IHRoaXMuYWRkLmltYWdlKHcgLyAyLCBoIC8gMiwgJ2Rlc2tfYmcnKS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmJlbHRUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSh3IC8gMiwgaCAvIDIsIHcsIDI2MCwgJ2NvbnZleW9yX2JlbHQnKS5zZXREZXB0aCgyKTtcblxuICAgIHRoaXMuY2hldnJvbkdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIC8vIFNjYW5uZXIgbGFzZXIgZ2xvdyBzdHJpcCBiZWhpbmQgdGhlIGdhdGUgYXJjaFxuICAgIHRoaXMuZ2xvd1N0cmlwID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodyAqIDAuODQsIGggLyAyLCAyNiwgMjQwLCAweDM4YmRmOCwgMC4xNilcbiAgICAgIC5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmxhc2VyQmVhbSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHcgKiAwLjg0LCBoIC8gMiwgNCwgMjQwLCAweDM4YmRmOCwgMC45KVxuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgLy8gVG9wLWRvd24gbWVjaGFuaWNhbCBvcHRpY2FsIGluc3BlY3Rpb24gZ2F0ZSBhcmNoXG4gICAgdGhpcy5nYXRlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UodyAqIDAuODQsIGggLyAyLCAnaW5zcGVjdGlvbl9nYXRlJykuc2V0RGVwdGgoNik7XG5cbiAgICAvLyBTaGllbGQgZW1ibGVtIGF1cmEgbW91bnRlZCBvbiB0b3Agb2YgdGhlIGdhdGUgd2hlbiBTdHJlYWsgU2hpZWxkIGlzIGNoYXJnZWRcbiAgICB0aGlzLnNoaWVsZEF1cmEgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHcgKiAwLjg0LCBoIC8gMiAtIDE0MCwgJ3NoaWVsZF9lbWJsZW0nKVxuICAgICAgLnNldERlcHRoKDgpXG4gICAgICAuc2V0QWxwaGEoMCk7XG5cbiAgICAvLyBTcGFyayBidXJzdCBlbWl0dGVyIGZvciBnYXRlIGNsZWFyc1xuICAgIHRoaXMuc3BhcmtFbWl0dGVyID0gdGhpcy5hZGRcbiAgICAgIC5wYXJ0aWNsZXMoMCwgMCwgJ3NwYXJrX2RvdCcsIHtcbiAgICAgICAgc3BlZWQ6IHsgbWluOiAxNDAsIG1heDogNDIwIH0sXG4gICAgICAgIGFuZ2xlOiB7IG1pbjogMTIwLCBtYXg6IDI0MCB9LFxuICAgICAgICBzY2FsZTogeyBzdGFydDogMC45NSwgZW5kOiAwIH0sXG4gICAgICAgIGFscGhhOiB7IHN0YXJ0OiAxLCBlbmQ6IDAgfSxcbiAgICAgICAgbGlmZXNwYW46IHsgbWluOiAzMjAsIG1heDogNjgwIH0sXG4gICAgICAgIGJsZW5kTW9kZTogJ0FERCcsXG4gICAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoOSk7XG5cbiAgICAvLyBHbG93aW5nIHRyYWlsIGVtaXR0ZXIgZHVyaW5nIHN0cmVha3NcbiAgICB0aGlzLnRyYWlsRW1pdHRlciA9IHRoaXMuYWRkXG4gICAgICAucGFydGljbGVzKDAsIDAsICdzcGFya19kb3QnLCB7XG4gICAgICAgIHNwZWVkWDogeyBtaW46IC0xNjAsIG1heDogLTYwIH0sXG4gICAgICAgIHNwZWVkWTogeyBtaW46IC00MCwgbWF4OiA0MCB9LFxuICAgICAgICBzY2FsZTogeyBzdGFydDogMC42NSwgZW5kOiAwIH0sXG4gICAgICAgIGFscGhhOiB7IHN0YXJ0OiAwLjg1LCBlbmQ6IDAgfSxcbiAgICAgICAgbGlmZXNwYW46IDQyMCxcbiAgICAgICAgYmxlbmRNb2RlOiAnQUREJyxcbiAgICAgICAgZnJlcXVlbmN5OiA0NSxcbiAgICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCg3KTtcblxuICAgIHRoaXMubGF5b3V0KHcsIGgpO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVhZHlDYWxsYmFjaz8uKCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmRlc2tCZykge1xuICAgICAgdGhpcy5kZXNrQmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKTtcbiAgICAgIGNvbnN0IHNjYWxlWCA9IHcgLyB0aGlzLmRlc2tCZy53aWR0aDtcbiAgICAgIGNvbnN0IHNjYWxlWSA9IGggLyB0aGlzLmRlc2tCZy5oZWlnaHQ7XG4gICAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpO1xuICAgICAgdGhpcy5kZXNrQmcuc2V0U2NhbGUoY292ZXJTY2FsZSk7XG4gICAgfVxuXG4gICAgdGhpcy5iZWx0WSA9IGggKiAwLjU7XG4gICAgdGhpcy5iZWx0SGVpZ2h0ID0gUGhhc2VyLk1hdGguQ2xhbXAoaCAqIDAuNDQsIDE2MCwgMzQwKTtcblxuICAgIGlmICh0aGlzLmJlbHRUaWxlKSB7XG4gICAgICB0aGlzLmJlbHRUaWxlLnNldFBvc2l0aW9uKHcgLyAyLCB0aGlzLmJlbHRZKTtcbiAgICAgIHRoaXMuYmVsdFRpbGUuc2V0U2l6ZSh3LCB0aGlzLmJlbHRIZWlnaHQpO1xuICAgICAgY29uc3QgdGlsZVNjYWxlID0gdGhpcy5iZWx0SGVpZ2h0IC8gNTEyO1xuICAgICAgdGhpcy5iZWx0VGlsZS5zZXRUaWxlU2NhbGUodGlsZVNjYWxlLCB0aWxlU2NhbGUpO1xuICAgIH1cblxuICAgIHRoaXMuZ2F0ZVggPSBNYXRoLm1pbih3ICogMC44NiwgdyAtIDc2KTtcblxuICAgIGlmICh0aGlzLmdhdGVTcHJpdGUpIHtcbiAgICAgIHRoaXMuZ2F0ZVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmdhdGVYLCB0aGlzLmJlbHRZKTtcbiAgICAgIGNvbnN0IGdhdGVTY2FsZSA9ICh0aGlzLmJlbHRIZWlnaHQgKiAxLjE4KSAvIDUxMjtcbiAgICAgIHRoaXMuZ2F0ZVNwcml0ZS5zZXRTY2FsZShnYXRlU2NhbGUpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmxhc2VyQmVhbSAmJiB0aGlzLmdsb3dTdHJpcCkge1xuICAgICAgY29uc3QgYmVhbUggPSB0aGlzLmJlbHRIZWlnaHQgKiAwLjg4O1xuICAgICAgdGhpcy5sYXNlckJlYW0uc2V0UG9zaXRpb24odGhpcy5nYXRlWCwgdGhpcy5iZWx0WSkuc2V0U2l6ZSg0LCBiZWFtSCk7XG4gICAgICB0aGlzLmdsb3dTdHJpcC5zZXRQb3NpdGlvbih0aGlzLmdhdGVYLCB0aGlzLmJlbHRZKS5zZXRTaXplKDI4LCBiZWFtSCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2hpZWxkQXVyYSkge1xuICAgICAgY29uc3QgYXVyYVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5iZWx0SGVpZ2h0IC8gODYwLCAwLjE4LCAwLjMpO1xuICAgICAgdGhpcy5zaGllbGRBdXJhLnNldFBvc2l0aW9uKHRoaXMuZ2F0ZVgsIHRoaXMuYmVsdFkgLSB0aGlzLmJlbHRIZWlnaHQgKiAwLjU2KTtcbiAgICAgIHRoaXMuc2hpZWxkQXVyYS5zZXRTY2FsZShhdXJhU2NhbGUpO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFZpc3VhbHMoZHQpO1xuICAgIHRoaXMuYnJpZGdlPy5vblRpY2soZHQpO1xuICB9XG5cbiAgc3RlcFZpc3VhbHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucHVsc2VUaW1lICs9IGR0O1xuICAgIGNvbnN0IHNwZWVkID0gdGhpcy5icmlkZ2U/LmlzUGxheWluZyA/IHRoaXMuYnJpZGdlLmJlbHRTcGVlZFB4IDogNDI7XG5cbiAgICBpZiAodGhpcy5iZWx0VGlsZSkge1xuICAgICAgY29uc3QgdGlsZVNjYWxlID0gdGhpcy5iZWx0SGVpZ2h0IC8gNTEyO1xuICAgICAgdGhpcy5iZWx0VGlsZS50aWxlUG9zaXRpb25YIC09IChzcGVlZCAqIGR0KSAvIE1hdGgubWF4KHRpbGVTY2FsZSwgMC4yKTtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlZCBkaXJlY3Rpb25hbCBjb252ZXlvciBjaGV2cm9ucyBhbG9uZyB0aGUgYmVsdFxuICAgIHRoaXMuY2hldnJvbk9mZnNldCA9ICh0aGlzLmNoZXZyb25PZmZzZXQgKyBzcGVlZCAqIGR0KSAlIDkwO1xuICAgIHRoaXMuZHJhd0NoZXZyb25zKCk7XG5cbiAgICAvLyBTdWJ0bGUgc2Nhbm5lciBiZWFtIGJyZWF0aGluZ1xuICAgIGlmICh0aGlzLmxhc2VyQmVhbSAmJiB0aGlzLmdsb3dTdHJpcCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjcyICsgTWF0aC5zaW4odGhpcy5wdWxzZVRpbWUgKiA3LjUpICogMC4yMjtcbiAgICAgIHRoaXMubGFzZXJCZWFtLnNldEFscGhhKHB1bHNlKTtcbiAgICAgIHRoaXMuZ2xvd1N0cmlwLnNldEFscGhhKDAuMTIgKyBNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDcuNSkgKiAwLjA2KTtcbiAgICB9XG5cbiAgICAvLyBTaGllbGQgZW1ibGVtIGluZGljYXRvciBvbiBnYXRlXG4gICAgaWYgKHRoaXMuc2hpZWxkQXVyYSkge1xuICAgICAgY29uc3QgaGFzU2hpZWxkID0gKHRoaXMuYnJpZGdlPy5zaGllbGRzID8/IDApID4gMDtcbiAgICAgIGNvbnN0IHRhcmdldEFscGhhID0gaGFzU2hpZWxkID8gMC44NSArIE1hdGguc2luKHRoaXMucHVsc2VUaW1lICogNSkgKiAwLjE1IDogMDtcbiAgICAgIHRoaXMuc2hpZWxkQXVyYS5zZXRBbHBoYShQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5zaGllbGRBdXJhLmFscGhhLCB0YXJnZXRBbHBoYSwgTWF0aC5taW4oMSwgZHQgKiA4KSkpO1xuICAgICAgaWYgKGhhc1NoaWVsZCkge1xuICAgICAgICB0aGlzLnNoaWVsZEF1cmEuc2V0QW5nbGUoTWF0aC5zaW4odGhpcy5wdWxzZVRpbWUgKiAyLjUpICogOCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gR2xvd2luZyB0cmFpbCBvZiBzcGFya3MgZm9yIGFjdGl2ZSBzdHJlYWtzID49IDNcbiAgICBpZiAodGhpcy50cmFpbEVtaXR0ZXIpIHtcbiAgICAgIGNvbnN0IHN0cmVhayA9IHRoaXMuYnJpZGdlPy5zdHJlYWsgPz8gMDtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IEJvb2xlYW4odGhpcy5icmlkZ2U/LmlzUGxheWluZyAmJiBzdHJlYWsgPj0gMyk7XG4gICAgICBpZiAoYWN0aXZlKSB7XG4gICAgICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgICAgICBjb25zdCBwcm9nID0gdGhpcy5icmlkZ2U/LmJlbHRQcm9ncmVzcyA/PyAwO1xuICAgICAgICBjb25zdCBjYXJkWCA9IFBoYXNlci5NYXRoLkxpbmVhcih3ICogMC4xNiwgdGhpcy5nYXRlWCAtIDYwLCBwcm9nKTtcbiAgICAgICAgdGhpcy50cmFpbEVtaXR0ZXIuc2V0UG9zaXRpb24oY2FyZFgsIHRoaXMuYmVsdFkgKyBNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDExKSAqICh0aGlzLmJlbHRIZWlnaHQgKiAwLjIyKSk7XG4gICAgICAgIGNvbnN0IHRpbnQgPSBzdHJlYWsgPj0gOCA/IDB4ZjU5ZTBiIDogc3RyZWFrID49IDUgPyAweDEwYjk4MSA6IDB4MzhiZGY4O1xuICAgICAgICB0aGlzLnRyYWlsRW1pdHRlci5zZXRQYXJ0aWNsZVRpbnQodGludCk7XG4gICAgICAgIGlmICghdGhpcy50cmFpbEVtaXR0ZXIuZW1pdHRpbmcpIHRoaXMudHJhaWxFbWl0dGVyLnN0YXJ0KCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudHJhaWxFbWl0dGVyLmVtaXR0aW5nKSB7XG4gICAgICAgIHRoaXMudHJhaWxFbWl0dGVyLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDaGV2cm9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5jaGV2cm9uR3JhcGhpY3M7XG4gICAgaWYgKCFnKSByZXR1cm47XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3Qgc3RyZWFrID0gdGhpcy5icmlkZ2U/LnN0cmVhayA/PyAwO1xuICAgIGNvbnN0IGNvbG9yID0gc3RyZWFrID49IDUgPyAweDEwYjk4MSA6IDB4MzhiZGY4O1xuICAgIGNvbnN0IGFscGhhID0gdGhpcy5icmlkZ2U/LmlzUGxheWluZyA/IDAuMTYgOiAwLjA4O1xuXG4gICAgZy5saW5lU3R5bGUoMiwgY29sb3IsIGFscGhhKTtcbiAgICBjb25zdCBoYWxmSCA9IHRoaXMuYmVsdEhlaWdodCAqIDAuMjQ7XG4gICAgZm9yIChsZXQgeCA9IC05MCArIHRoaXMuY2hldnJvbk9mZnNldDsgeCA8IHRoaXMuZ2F0ZVggLSAyNDsgeCArPSA5MCkge1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHggLSAxNCwgdGhpcy5iZWx0WSAtIGhhbGZIKTtcbiAgICAgIGcubGluZVRvKHggKyA2LCB0aGlzLmJlbHRZKTtcbiAgICAgIGcubGluZVRvKHggLSAxNCwgdGhpcy5iZWx0WSArIGhhbGZIKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHRyaWdnZXJHYXRlQ2xlYXIoc3RyZWFrOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb2xvciA9IHN0cmVhayA+PSA4ID8gMHhmNTllMGIgOiBzdHJlYWsgPj0gNSA/IDB4MTBiOTgxIDogMHgzOGJkZjg7XG4gICAgaWYgKHRoaXMubGFzZXJCZWFtICYmIHRoaXMuZ2xvd1N0cmlwKSB7XG4gICAgICB0aGlzLmxhc2VyQmVhbS5zZXRGaWxsU3R5bGUoY29sb3IsIDEpO1xuICAgICAgdGhpcy5nbG93U3RyaXAuc2V0RmlsbFN0eWxlKGNvbG9yLCAwLjM4KTtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyMjAsICgpID0+IHtcbiAgICAgICAgdGhpcy5sYXNlckJlYW0/LnNldEZpbGxTdHlsZSgweDM4YmRmOCwgMC45KTtcbiAgICAgICAgdGhpcy5nbG93U3RyaXA/LnNldEZpbGxTdHlsZSgweDM4YmRmOCwgMC4xNik7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zcGFya0VtaXR0ZXIpIHtcbiAgICAgIHRoaXMuc3BhcmtFbWl0dGVyLnNldFBhcnRpY2xlVGludChjb2xvcik7XG4gICAgICBjb25zdCBjb3VudCA9IE1hdGgubWluKDM0LCAxNCArIHN0cmVhayAqIDIpO1xuICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuZXhwbG9kZShjb3VudCwgdGhpcy5nYXRlWCwgdGhpcy5iZWx0WSk7XG4gICAgfVxuICB9XG5cbiAgdHJpZ2dlclNoaWVsZEFic29yYigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sYXNlckJlYW0gJiYgdGhpcy5nbG93U3RyaXApIHtcbiAgICAgIHRoaXMubGFzZXJCZWFtLnNldEZpbGxTdHlsZSgweDEwYjk4MSwgMSk7XG4gICAgICB0aGlzLmdsb3dTdHJpcC5zZXRGaWxsU3R5bGUoMHgxMGI5ODEsIDAuNDUpO1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDM0MCwgKCkgPT4ge1xuICAgICAgICB0aGlzLmxhc2VyQmVhbT8uc2V0RmlsbFN0eWxlKDB4MzhiZGY4LCAwLjkpO1xuICAgICAgICB0aGlzLmdsb3dTdHJpcD8uc2V0RmlsbFN0eWxlKDB4MzhiZGY4LCAwLjE2KTtcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy5zcGFya0VtaXR0ZXIpIHtcbiAgICAgIHRoaXMuc3BhcmtFbWl0dGVyLnNldFBhcnRpY2xlVGludCgweDEwYjk4MSk7XG4gICAgICB0aGlzLnNwYXJrRW1pdHRlci5leHBsb2RlKDI2LCB0aGlzLmdhdGVYLCB0aGlzLmJlbHRZKTtcbiAgICB9XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTQwLCAwLjAwNCk7XG4gIH1cblxuICB0cmlnZ2VyR2F0ZUVycm9yKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxhc2VyQmVhbSAmJiB0aGlzLmdsb3dTdHJpcCkge1xuICAgICAgdGhpcy5sYXNlckJlYW0uc2V0RmlsbFN0eWxlKDB4ZjQzZjVlLCAxKTtcbiAgICAgIHRoaXMuZ2xvd1N0cmlwLnNldEZpbGxTdHlsZSgweGY0M2Y1ZSwgMC40NSk7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMzIwLCAoKSA9PiB7XG4gICAgICAgIHRoaXMubGFzZXJCZWFtPy5zZXRGaWxsU3R5bGUoMHgzOGJkZjgsIDAuOSk7XG4gICAgICAgIHRoaXMuZ2xvd1N0cmlwPy5zZXRGaWxsU3R5bGUoMHgzOGJkZjgsIDAuMTYpO1xuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNwYXJrRW1pdHRlcikge1xuICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuc2V0UGFydGljbGVUaW50KDB4ZjQzZjVlKTtcbiAgICAgIHRoaXMuc3BhcmtFbWl0dGVyLmV4cGxvZGUoMTgsIHRoaXMuZ2F0ZVgsIHRoaXMuYmVsdFkpO1xuICAgIH1cbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDA4KTtcbiAgfVxuXG4gIGdldEdhdGVTY3JlZW5YKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuZ2F0ZVggfHwgdGhpcy5zY2FsZS53aWR0aCAqIDAuODY7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUyA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9kZXNrLm1wMycsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICBwYXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXNzLndhdicsXG4gIHNoaWVsZDogJ2Fzc2V0cy9hdWRpby9zZnhfc2hpZWxkLndhdicsXG4gIGFic29yYjogJ2Fzc2V0cy9hdWRpby9zZnhfYWJzb3JiLndhdicsXG4gIGVycm9yOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnJvci53YXYnLFxuICBnYW1lb3ZlcjogJ2Fzc2V0cy9hdWRpby9zZnhfZ2FtZW92ZXIud2F2Jyxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHJlYWRvbmx5IGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3N5bnRheF9nYXRlX2dhdW50bGV0X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKFRSQUNLUyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNDAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjAzIH0pO1xuICB9XG5cbiAgcGxheVBhc3Moc3RyZWFrOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIC8vIEFzY2VuZGluZyBwaXRjaCB0b25lIHJld2FyZGluZyBjb25zZWN1dGl2ZSBjb3JyZWN0IGdhdGVzXG4gICAgY29uc3Qgc2VtaXRvbmVTdGVwcyA9IE1hdGgubWluKHN0cmVhayAtIDEsIDEwKTtcbiAgICBjb25zdCByYXRlID0gTWF0aC5wb3coMiwgKHNlbWl0b25lU3RlcHMgKiAxLjE1KSAvIDEyKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3Bhc3MnLCB7IHZvbHVtZTogMC43OCwgcmF0ZSB9KTtcbiAgfVxuXG4gIHBsYXlTaGllbGRHYWluKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzaGllbGQnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHBsYXlTaGllbGRBYnNvcmIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Fic29yYicsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcGxheUVycm9yKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdlcnJvcicsIHsgdm9sdW1lOiAwLjcgfSk7XG4gIH1cblxuICBwbGF5R2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2dhbWVvdmVyJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSAhdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5hdWRpby5zZXRNdXRlZChuZXh0KTtcbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBHYW1lTW9kZSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIEdyYW1tYXJRdWVzdGlvbixcbiAgTWlzc2VkSXRlbSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IEtFWV9MQUJFTFMgPSBbJzEgLyBBJywgJzIgLyBTJywgJzMgLyBEJywgJzQgLyBGJ107XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAobW9kZTogR2FtZU1vZGUpID0+IHZvaWQ7XG4gIG9uU2VsZWN0R2F0ZTogKGluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIEV4YW1IVUQge1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZFRvcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgZ2F0ZUNvbnNvbGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgZ2FtZW92ZXJPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuUmVwbGF5OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBtb2RlQ2FyZHM6IE5vZGVMaXN0T2Y8SFRNTEJ1dHRvbkVsZW1lbnQ+O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgaHVkU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZE11bHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZFN0cmVhazogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgaHVkU2hpZWxkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRTaGllbGRWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZFdhdmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZExpdmVzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB0aXRsZUJlc3RTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGl0bGVCZXN0U3RyZWFrOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IGJlbHRTdGFnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc2VudGVuY2VDYXJkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBjYXJkQ2F0ZWdvcnk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGNhcmRIaW50OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBjYXJkVGltZXJGaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBzZW50ZW5jZUJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGdhdGVHcmlkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBmZWVkYmFja1RvYXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBjb250cm9sc0hpbnQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgc3VtU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHN1bUFjYzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3VtU3RyZWFrOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBzdW1DbGVhcmVkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBtaXNzZWRMaXN0OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHNlbGVjdGVkTW9kZTogR2FtZU1vZGUgPSAnc3RhbmRhcmQnO1xuICBwcml2YXRlIGZvY3VzZWRHYXRlSW5kZXggPSAwO1xuICBwcml2YXRlIGdhdGVCdXR0b25zOiBIVE1MQnV0dG9uRWxlbWVudFtdID0gW107XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByZWFkb25seSBjYWxsYmFja3M6IFVJQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogVUlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMuaHVkVG9wID0gdGhpcy5tdXN0R2V0KCdodWQtdG9wJyk7XG4gICAgdGhpcy5nYXRlQ29uc29sZSA9IHRoaXMubXVzdEdldCgnZ2F0ZS1jb25zb2xlJyk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLm11c3RHZXQoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheSA9IHRoaXMubXVzdEdldCgnZ2FtZW92ZXItb3ZlcmxheScpO1xuICAgIHRoaXMuYnRuU3RhcnQgPSB0aGlzLm11c3RHZXQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuUmVwbGF5ID0gdGhpcy5tdXN0R2V0KCdidG4tcmVwbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5NdXRlID0gdGhpcy5tdXN0R2V0KCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMubW9kZUNhcmRzID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLm1vZGUtY2FyZCcpO1xuXG4gICAgdGhpcy5odWRTY29yZSA9IHRoaXMubXVzdEdldCgnaHVkLXNjb3JlJyk7XG4gICAgdGhpcy5odWRNdWx0ID0gdGhpcy5tdXN0R2V0KCdodWQtbXVsdCcpO1xuICAgIHRoaXMuaHVkU3RyZWFrID0gdGhpcy5tdXN0R2V0KCdodWQtc3RyZWFrJyk7XG4gICAgdGhpcy5odWRTaGllbGQgPSB0aGlzLm11c3RHZXQoJ2h1ZC1zaGllbGQnKTtcbiAgICB0aGlzLmh1ZFNoaWVsZFZhbCA9IHRoaXMubXVzdEdldCgnaHVkLXNoaWVsZC12YWwnKTtcbiAgICB0aGlzLmh1ZFdhdmUgPSB0aGlzLm11c3RHZXQoJ2h1ZC13YXZlJyk7XG4gICAgdGhpcy5odWRMaXZlcyA9IHRoaXMubXVzdEdldCgnaHVkLWxpdmVzJyk7XG4gICAgdGhpcy50aXRsZUJlc3RTY29yZSA9IHRoaXMubXVzdEdldCgndGl0bGUtYmVzdC1zY29yZScpO1xuICAgIHRoaXMudGl0bGVCZXN0U3RyZWFrID0gdGhpcy5tdXN0R2V0KCd0aXRsZS1iZXN0LXN0cmVhaycpO1xuXG4gICAgdGhpcy5iZWx0U3RhZ2UgPSB0aGlzLm11c3RHZXQoJ2JlbHQtc3RhZ2UnKTtcbiAgICB0aGlzLnNlbnRlbmNlQ2FyZCA9IHRoaXMubXVzdEdldCgnc2VudGVuY2UtY2FyZCcpO1xuICAgIHRoaXMuY2FyZENhdGVnb3J5ID0gdGhpcy5tdXN0R2V0KCdjYXJkLWNhdGVnb3J5Jyk7XG4gICAgdGhpcy5jYXJkSGludCA9IHRoaXMubXVzdEdldCgnY2FyZC1oaW50Jyk7XG4gICAgdGhpcy5jYXJkVGltZXJGaWxsID0gdGhpcy5tdXN0R2V0KCdjYXJkLXRpbWVyLWZpbGwnKTtcbiAgICB0aGlzLnNlbnRlbmNlQm9keSA9IHRoaXMubXVzdEdldCgnc2VudGVuY2UtYm9keScpO1xuICAgIHRoaXMuZ2F0ZUdyaWQgPSB0aGlzLm11c3RHZXQoJ2dhdGUtZ3JpZCcpO1xuICAgIHRoaXMuZmVlZGJhY2tUb2FzdCA9IHRoaXMubXVzdEdldCgnZmVlZGJhY2stdG9hc3QnKTtcbiAgICB0aGlzLmNvbnRyb2xzSGludCA9IHRoaXMubXVzdEdldCgnY29udHJvbHMtaGludCcpO1xuXG4gICAgdGhpcy5zdW1TY29yZSA9IHRoaXMubXVzdEdldCgnc3VtLXNjb3JlJyk7XG4gICAgdGhpcy5zdW1BY2MgPSB0aGlzLm11c3RHZXQoJ3N1bS1hY2MnKTtcbiAgICB0aGlzLnN1bVN0cmVhayA9IHRoaXMubXVzdEdldCgnc3VtLXN0cmVhaycpO1xuICAgIHRoaXMuc3VtQ2xlYXJlZCA9IHRoaXMubXVzdEdldCgnc3VtLWNsZWFyZWQnKTtcbiAgICB0aGlzLm1pc3NlZExpc3QgPSB0aGlzLm11c3RHZXQoJ21pc3NlZC1saXN0Jyk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZVBvaW50ZXJDb3B5KCk7XG4gIH1cblxuICBwcml2YXRlIG11c3RHZXQoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgcmVxdWlyZWQgSFVEIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgcmV0dXJuIGVsO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMubW9kZUNhcmRzLmZvckVhY2goKGNhcmQpID0+IHtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG1vZGUgPSBjYXJkLmRhdGFzZXQubW9kZSA9PT0gJ3NwZWVkJyA/ICdzcGVlZCcgOiAnc3RhbmRhcmQnO1xuICAgICAgICB0aGlzLnNlbGVjdGVkTW9kZSA9IG1vZGU7XG4gICAgICAgIHRoaXMubW9kZUNhcmRzLmZvckVhY2goKGMpID0+IGMuY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBjID09PSBjYXJkKSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5idG5TdGFydC5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCh0aGlzLnNlbGVjdGVkTW9kZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQodGhpcy5zZWxlY3RlZE1vZGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZVZpc3VhbChtdXRlZCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBvaW50ZXJDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGlmIChpc0NvYXJzZSkge1xuICAgICAgdGhpcy5jb250cm9sc0hpbnQudGV4dENvbnRlbnQgPSAnVEFQIFRIRSBFWEFDVCBHUkFNTUFSIEdBVEUgQkVGT1JFIFRIRSBDQVJEIEhJVFMgVEhFIFNDQU5ORVInO1xuICAgIH1cbiAgfVxuXG4gIGVuYWJsZVN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgfVxuXG4gIHNldE11dGVWaXN1YWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICB9XG5cbiAgdXBkYXRlUmVjb3JkcyhiZXN0U2NvcmU6IG51bWJlciwgYmVzdFN0cmVhazogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZUJlc3RTY29yZS50ZXh0Q29udGVudCA9IGJlc3RTY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgIHRoaXMudGl0bGVCZXN0U3RyZWFrLnRleHRDb250ZW50ID0gU3RyaW5nKGJlc3RTdHJlYWspO1xuICB9XG5cbiAgc2V0U2NyZWVuKHNjcmVlbjogR2FtZVN0YXRlU25hcHNob3RbJ3NjcmVlbiddKTogdm9pZCB7XG4gICAgY29uc3QgcGxheWluZyA9IHNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBwbGF5aW5nKTtcbiAgICB0aGlzLmdhdGVDb25zb2xlLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBwbGF5aW5nKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ2dhbWVvdmVyJyk7XG5cbiAgICBpZiAoIXBsYXlpbmcpIHtcbiAgICAgIHRoaXMuc2VudGVuY2VDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScsICd1cmdlbnQnLCAnY3JpdGljYWwnLCAnY2xlYXJlZCcpO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZVN0YXRzKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBzdGF0ZS5zY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgIHRoaXMuaHVkTXVsdC50ZXh0Q29udGVudCA9IGAke3N0YXRlLm11bHRpcGxpZXJ9eGA7XG4gICAgdGhpcy5odWRTdHJlYWsudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuc3RyZWFrKTtcbiAgICB0aGlzLmh1ZFdhdmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUud2F2ZSk7XG5cbiAgICB0aGlzLmh1ZFNoaWVsZFZhbC50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5zaGllbGRzKTtcbiAgICB0aGlzLmh1ZFNoaWVsZC5jbGFzc0xpc3QudG9nZ2xlKCdpbmFjdGl2ZScsIHN0YXRlLnNoaWVsZHMgPD0gMCk7XG5cbiAgICAvLyBSZWJ1aWxkIEludGVncml0eSBjZWxscyBvbmx5IGlmIGNvdW50IGNoYW5nZWRcbiAgICBpZiAodGhpcy5odWRMaXZlcy5jaGlsZEVsZW1lbnRDb3VudCAhPT0gc3RhdGUubWF4TGl2ZXMpIHtcbiAgICAgIHRoaXMuaHVkTGl2ZXMuaW5uZXJIVE1MID0gJyc7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0YXRlLm1heExpdmVzOyBpKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBjZWxsLmNsYXNzTmFtZSA9ICdsaWZlLWNlbGwnO1xuICAgICAgICB0aGlzLmh1ZExpdmVzLmFwcGVuZENoaWxkKGNlbGwpO1xuICAgICAgfVxuICAgIH1cbiAgICBjb25zdCBjZWxscyA9IHRoaXMuaHVkTGl2ZXMuY2hpbGRyZW47XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjZWxscy5sZW5ndGg7IGkrKykge1xuICAgICAgY2VsbHNbaV0uY2xhc3NMaXN0LnRvZ2dsZSgnbG9zdCcsIGkgPj0gc3RhdGUubGl2ZXMpO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlclF1ZXN0aW9uKHF1ZXN0aW9uOiBHcmFtbWFyUXVlc3Rpb24sIG9wdGlvbk9yZGVyOiBudW1iZXJbXSk6IHZvaWQge1xuICAgIHRoaXMuY2FyZENhdGVnb3J5LnRleHRDb250ZW50ID0gcXVlc3Rpb24uY2F0ZWdvcnlMYWJlbDtcbiAgICB0aGlzLmNhcmRIaW50LnRleHRDb250ZW50ID0gcXVlc3Rpb24uc2NhbkhpbnQ7XG5cbiAgICB0aGlzLnNlbnRlbmNlQm9keS5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHNlZyBvZiBxdWVzdGlvbi5zZWdtZW50cykge1xuICAgICAgaWYgKHNlZy5yb2xlID09PSAnc2xvdCcpIHtcbiAgICAgICAgY29uc3Qgc2xvdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgc2xvdC5jbGFzc05hbWUgPSAnc3luLXNsb3QnO1xuICAgICAgICBzbG90LnRleHRDb250ZW50ID0gJ19fXyc7XG4gICAgICAgIHRoaXMuc2VudGVuY2VCb2R5LmFwcGVuZENoaWxkKHNsb3QpO1xuICAgICAgfSBlbHNlIGlmIChzZWcucm9sZSAmJiBzZWcucm9sZSAhPT0gJ3BsYWluJykge1xuICAgICAgICBjb25zdCBzcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBzcGFuLmNsYXNzTmFtZSA9IGBzeW4tc2VnIHN5bi0ke3NlZy5yb2xlfWA7XG4gICAgICAgIGlmIChzZWcudGFnKSB7XG4gICAgICAgICAgY29uc3QgdGFnID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICAgIHRhZy5jbGFzc05hbWUgPSAnc3luLXRhZyc7XG4gICAgICAgICAgdGFnLnRleHRDb250ZW50ID0gYFske3NlZy50YWd9XWA7XG4gICAgICAgICAgc3Bhbi5hcHBlbmRDaGlsZCh0YWcpO1xuICAgICAgICB9XG4gICAgICAgIHNwYW4uYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUoc2VnLnRleHQpKTtcbiAgICAgICAgdGhpcy5zZW50ZW5jZUJvZHkuYXBwZW5kQ2hpbGQoc3Bhbik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNlbnRlbmNlQm9keS5hcHBlbmRDaGlsZChkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShzZWcudGV4dCkpO1xuICAgICAgfVxuICAgICAgdGhpcy5zZW50ZW5jZUJvZHkuYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUoJyAnKSk7XG4gICAgfVxuXG4gICAgLy8gQnVpbGQgZ2F0ZSBidXR0b25zIGluIHNodWZmbGVkIG9yZGVyXG4gICAgdGhpcy5nYXRlR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLmdhdGVCdXR0b25zID0gW107XG4gICAgdGhpcy5mb2N1c2VkR2F0ZUluZGV4ID0gMDtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcblxuICAgIG9wdGlvbk9yZGVyLmZvckVhY2goKG9yaWdJZHgsIGJ0bklkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdnYXRlLWJ0bic7XG4gICAgICBidG4uZGF0YXNldC5pbmRleCA9IFN0cmluZyhidG5JZHgpO1xuXG4gICAgICBpZiAoIWlzQ29hcnNlKSB7XG4gICAgICAgIGNvbnN0IGtleUJhZGdlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBrZXlCYWRnZS5jbGFzc05hbWUgPSAnZ2F0ZS1rZXknO1xuICAgICAgICBrZXlCYWRnZS50ZXh0Q29udGVudCA9IEtFWV9MQUJFTFNbYnRuSWR4XSA/PyBTdHJpbmcoYnRuSWR4ICsgMSk7XG4gICAgICAgIGJ0bi5hcHBlbmRDaGlsZChrZXlCYWRnZSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGNob2ljZVNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBjaG9pY2VTcGFuLmNsYXNzTmFtZSA9ICdnYXRlLWNob2ljZSc7XG4gICAgICBjaG9pY2VTcGFuLnRleHRDb250ZW50ID0gcXVlc3Rpb24ub3B0aW9uc1tvcmlnSWR4XTtcbiAgICAgIGJ0bi5hcHBlbmRDaGlsZChjaG9pY2VTcGFuKTtcblxuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdEdhdGUoYnRuSWR4KTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmdhdGVHcmlkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLmdhdGVCdXR0b25zLnB1c2goYnRuKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2VudGVuY2VDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ3VyZ2VudCcsICdjcml0aWNhbCcsICdjbGVhcmVkJyk7XG4gICAgdGhpcy5zZW50ZW5jZUNhcmQuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgdGhpcy5zZXRGb2N1c2VkR2F0ZSgwKTtcbiAgfVxuXG4gIHNldEZvY3VzZWRHYXRlKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5nYXRlQnV0dG9ucy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICB0aGlzLmZvY3VzZWRHYXRlSW5kZXggPVxuICAgICAgKChpbmRleCAlIHRoaXMuZ2F0ZUJ1dHRvbnMubGVuZ3RoKSArIHRoaXMuZ2F0ZUJ1dHRvbnMubGVuZ3RoKSAlIHRoaXMuZ2F0ZUJ1dHRvbnMubGVuZ3RoO1xuICAgIHRoaXMuZ2F0ZUJ1dHRvbnMuZm9yRWFjaCgoYiwgaSkgPT4ge1xuICAgICAgYi5jbGFzc0xpc3QudG9nZ2xlKCdmb2N1c2VkJywgaSA9PT0gdGhpcy5mb2N1c2VkR2F0ZUluZGV4KTtcbiAgICB9KTtcbiAgfVxuXG4gIGdldEZvY3VzZWRHYXRlSW5kZXgoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5mb2N1c2VkR2F0ZUluZGV4O1xuICB9XG5cbiAgdXBkYXRlQmVsdFBvc2l0aW9uKHByb2dyZXNzOiBudW1iZXIsIGdhdGVTY3JlZW5YOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFnZVdpZHRoID0gdGhpcy5iZWx0U3RhZ2UuY2xpZW50V2lkdGggfHwgd2luZG93LmlubmVyV2lkdGg7XG4gICAgY29uc3QgY2FyZFdpZHRoID0gdGhpcy5zZW50ZW5jZUNhcmQub2Zmc2V0V2lkdGggfHwgTWF0aC5taW4oNjIwLCBzdGFnZVdpZHRoICogMC43Nik7XG5cbiAgICAvLyBNb3ZlIHNtb290aGx5IGZyb20gbGVmdCBlZGdlIG9mIGJlbHQgc3RhZ2UgdG8gcmlnaHQgYmVmb3JlIHRoZSBpbnNwZWN0aW9uIGdhdGUgYXJjaFxuICAgIGNvbnN0IHN0YXJ0WCA9IDEyO1xuICAgIGNvbnN0IGVuZFggPSBNYXRoLm1heChzdGFydFggKyA0MCwgTWF0aC5taW4oZ2F0ZVNjcmVlblggLSBjYXJkV2lkdGggLSAxOCwgc3RhZ2VXaWR0aCAtIGNhcmRXaWR0aCAtIDEyKSk7XG4gICAgY29uc3QgY3VycmVudFggPSBzdGFydFggKyAoZW5kWCAtIHN0YXJ0WCkgKiBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCBwcm9ncmVzcykpO1xuXG4gICAgdGhpcy5zZW50ZW5jZUNhcmQuc3R5bGUudHJhbnNmb3JtID0gYHRyYW5zbGF0ZTNkKCR7Y3VycmVudFgudG9GaXhlZCgxKX1weCwgLTUwJSwgMClgO1xuXG4gICAgY29uc3QgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgMSAtIHByb2dyZXNzKTtcbiAgICB0aGlzLmNhcmRUaW1lckZpbGwuc3R5bGUudHJhbnNmb3JtID0gYHNjYWxlWCgke3JlbWFpbmluZy50b0ZpeGVkKDQpfSlgO1xuXG4gICAgaWYgKHJlbWFpbmluZyA8IDAuMjQpIHtcbiAgICAgIHRoaXMuc2VudGVuY2VDYXJkLmNsYXNzTGlzdC5hZGQoJ2NyaXRpY2FsJyk7XG4gICAgICB0aGlzLnNlbnRlbmNlQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCd1cmdlbnQnKTtcbiAgICAgIHRoaXMuY2FyZFRpbWVyRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJyNmNDNmNWUnO1xuICAgIH0gZWxzZSBpZiAocmVtYWluaW5nIDwgMC40OCkge1xuICAgICAgdGhpcy5zZW50ZW5jZUNhcmQuY2xhc3NMaXN0LmFkZCgndXJnZW50Jyk7XG4gICAgICB0aGlzLnNlbnRlbmNlQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdjcml0aWNhbCcpO1xuICAgICAgdGhpcy5jYXJkVGltZXJGaWxsLnN0eWxlLmJhY2tncm91bmQgPSAnI2Y1OWUwYic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2VudGVuY2VDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ3VyZ2VudCcsICdjcml0aWNhbCcpO1xuICAgICAgdGhpcy5jYXJkVGltZXJGaWxsLnN0eWxlLmJhY2tncm91bmQgPSAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjMTBiOTgxLCAjMzhiZGY4KSc7XG4gICAgfVxuICB9XG5cbiAgZmxhc2hHYXRlUmVzdWx0KGJ0bkluZGV4OiBudW1iZXIsIGlzQ29ycmVjdDogYm9vbGVhbiwgZmlsbFRleHQ/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoYnRuSW5kZXggPj0gMCAmJiBidG5JbmRleCA8IHRoaXMuZ2F0ZUJ1dHRvbnMubGVuZ3RoKSB7XG4gICAgICBjb25zdCBjbHMgPSBpc0NvcnJlY3QgPyAnY29ycmVjdC1mbGFzaCcgOiAnd3JvbmctZmxhc2gnO1xuICAgICAgdGhpcy5nYXRlQnV0dG9uc1tidG5JbmRleF0uY2xhc3NMaXN0LmFkZChjbHMpO1xuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICB0aGlzLmdhdGVCdXR0b25zW2J0bkluZGV4XT8uY2xhc3NMaXN0LnJlbW92ZShjbHMpO1xuICAgICAgfSwgMjQwKTtcbiAgICB9XG5cbiAgICBpZiAoaXNDb3JyZWN0KSB7XG4gICAgICB0aGlzLnNlbnRlbmNlQ2FyZC5jbGFzc0xpc3QuYWRkKCdjbGVhcmVkJyk7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5zZW50ZW5jZUJvZHkucXVlcnlTZWxlY3RvcignLnN5bi1zbG90Jyk7XG4gICAgICBpZiAoc2xvdCAmJiBmaWxsVGV4dCkge1xuICAgICAgICBzbG90LnRleHRDb250ZW50ID0gZmlsbFRleHQ7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywga2luZDogJ29rJyB8ICdzaGllbGQnIHwgJ2VycicpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLmZlZWRiYWNrVG9hc3QudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMuZmVlZGJhY2tUb2FzdC5jbGFzc05hbWUgPSBgc2hvdyAke2tpbmR9YDtcbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZmVlZGJhY2tUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgfSwga2luZCA9PT0gJ29rJyA/IDEzMDAgOiAyODAwKTtcbiAgfVxuXG4gIHJlbmRlclN1bW1hcnkoc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90LCBtaXNzZWQ6IE1pc3NlZEl0ZW1bXSk6IHZvaWQge1xuICAgIHRoaXMuc3VtU2NvcmUudGV4dENvbnRlbnQgPSBzdGF0ZS5zY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgIHRoaXMuc3VtQWNjLnRleHRDb250ZW50ID0gYCR7c3RhdGUuYWNjdXJhY3l9JWA7XG4gICAgdGhpcy5zdW1TdHJlYWsudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuYmVzdFN0cmVhayk7XG4gICAgdGhpcy5zdW1DbGVhcmVkLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLmNsZWFyZWQpO1xuXG4gICAgdGhpcy5taXNzZWRMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGlmIChtaXNzZWQubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zdCBwZXJmZWN0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBwZXJmZWN0LmNsYXNzTmFtZSA9ICdtaXNzZWQtaXRlbSc7XG4gICAgICBwZXJmZWN0LnN0eWxlLmJvcmRlckxlZnRDb2xvciA9ICcjMTBiOTgxJztcbiAgICAgIHBlcmZlY3QudGV4dENvbnRlbnQgPSAnRmxhd2xlc3MgY29weS1kZXNrIHNoaWZ0ISBaZXJvIGdyYW1tYXIgZXJyb3JzIHJlY29yZGVkLic7XG4gICAgICB0aGlzLm1pc3NlZExpc3QuYXBwZW5kQ2hpbGQocGVyZmVjdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBpdGVtIG9mIG1pc3NlZCkge1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ21pc3NlZC1pdGVtJztcblxuICAgICAgY29uc3QgcnVsZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHJ1bGUuY2xhc3NOYW1lID0gJ21pc3NlZC1ydWxlJztcbiAgICAgIHJ1bGUudGV4dENvbnRlbnQgPSBgWyR7aXRlbS5jYXRlZ29yeUxhYmVsfV0gJHtpdGVtLnJ1bGVTdW1tYXJ5fWA7XG4gICAgICByb3cuYXBwZW5kQ2hpbGQocnVsZSk7XG5cbiAgICAgIGNvbnN0IGFucyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgYW5zLmNsYXNzTmFtZSA9ICdtaXNzZWQtYW5zJztcbiAgICAgIGFucy50ZXh0Q29udGVudCA9IGBDb3JyZWN0OiBcIiR7aXRlbS5jb3JyZWN0fVwiIChTZWxlY3RlZDogJHtpdGVtLmNob3Nlbn0pIFx1MjAxNCAke2l0ZW0uc2VudGVuY2VQcmV2aWV3fWA7XG4gICAgICByb3cuYXBwZW5kQ2hpbGQoYW5zKTtcblxuICAgICAgdGhpcy5taXNzZWRMaXN0LmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBHcmFtbWFyUXVlc3Rpb24gfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFFVRVNUSU9OX0JBTks6IEdyYW1tYXJRdWVzdGlvbltdID0gW1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIDEuIENMQVVTRSBCT1VOREFSSUVTICYgQ09NTUEgU1BMSUNFUyAoMTEgcXVlc3Rpb25zKVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2NsLTAxJyxcbiAgICBjYXRlZ29yeTogJ2NsYXVzZXMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdDbGF1c2UgQm91bmRhcmllcycsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBJbmRlcGVuZGVudCArIEluZGVwZW5kZW50PycsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ1RoZSBsdW5hciByb3ZlciBjb21wbGV0ZWQgaXRzIHJpZGdlIHN1cnZleScsIHJvbGU6ICdjbGF1c2UnLCB0YWc6ICdJTkQnIH0sXG4gICAgICB7IHRleHQ6ICdfX18nLCByb2xlOiAnc2xvdCcgfSxcbiAgICAgIHsgdGV4dDogJ21pc3Npb24gY29udHJvbCBpbW1lZGlhdGVseSBhcmNoaXZlZCB0aGUgdGVsZW1ldHJ5LicsIHJvbGU6ICdjbGF1c2UnLCB0YWc6ICdJTkQnIH0sXG4gICAgXSxcbiAgICBvcHRpb25zOiBbJzsnLCAnLCcsICc6JywgJ1x1MjAxNCddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ0luZGVwZW5kZW50ICsgSW5kZXBlbmRlbnQgLT4gU2VtaWNvbG9uIChhdm9pZHMgYSBjb21tYSBzcGxpY2UpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NsLTAyJyxcbiAgICBjYXRlZ29yeTogJ2NsYXVzZXMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdDbGF1c2UgQm91bmRhcmllcycsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBJbmRlcGVuZGVudCArIEZBTkJPWVMgKyBJbmRlcGVuZGVudD8nLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdUaGUgY29uc2VydmF0b3J5IHJlc3RvcmVkIHRoZSBCYXJvcXVlIG9yZ2FuJywgcm9sZTogJ2NsYXVzZScsIHRhZzogJ0lORCcgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAndGhlIGFjb3VzdGljIHBhbmVscyBzdGlsbCByZXF1aXJlZCByZWNhbGlicmF0aW9uLicsIHJvbGU6ICdjbGF1c2UnLCB0YWc6ICdJTkQnIH0sXG4gICAgXSxcbiAgICBvcHRpb25zOiBbJywgYnV0JywgJzsgYnV0JywgJ2J1dCcsICcsJ10sXG4gICAgY29ycmVjdEluZGV4OiAwLFxuICAgIHJ1bGVTdW1tYXJ5OiAnSW5kZXBlbmRlbnQgKyBJbmRlcGVuZGVudCAtPiBDb21tYSArIEZBTkJPWVMgKFwiLCBidXRcIikuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2wtMDMnLFxuICAgIGNhdGVnb3J5OiAnY2xhdXNlcycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0NsYXVzZSBCb3VuZGFyaWVzJyxcbiAgICBzY2FuSGludDogJ1NjYW46IERlcGVuZGVudCArIEluZGVwZW5kZW50PycsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ0FsdGhvdWdoIHRoZSBhcmNoaXZlIGRpZ2l0aXplZCBmb3VyIHRob3VzYW5kIGxldHRlcnMnLCByb2xlOiAnbW9kaWZpZXInLCB0YWc6ICdERVAnIH0sXG4gICAgICB7IHRleHQ6ICdfX18nLCByb2xlOiAnc2xvdCcgfSxcbiAgICAgIHsgdGV4dDogJ3NldmVyYWwgYnJpdHRsZSBmb2xpb3MgcmVtYWluIGluIGNvbGQgc3RvcmFnZS4nLCByb2xlOiAnY2xhdXNlJywgdGFnOiAnSU5EJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWycsJywgJzsnLCAnOicsICcsIGFuZCddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ0ludHJvZHVjdG9yeSBEZXBlbmRlbnQgKyBJbmRlcGVuZGVudCAtPiBTaW5nbGUgY29tbWEgKG5ldmVyIGEgc2VtaWNvbG9uKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbC0wNCcsXG4gICAgY2F0ZWdvcnk6ICdjbGF1c2VzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnQ2xhdXNlIEJvdW5kYXJpZXMnLFxuICAgIHNjYW5IaW50OiAnU2NhbjogQ29uanVuY3RpdmUgQWR2ZXJiIChcImhvd2V2ZXJcIikgYmV0d2VlbiAyIEluZC4gQ2xhdXNlcz8nLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdUaGUgcHJvdG90eXBlIHBhc3NlZCBldmVyeSB0aGVybWFsIHN0cmVzcyB0ZXN0Jywgcm9sZTogJ2NsYXVzZScsIHRhZzogJ0lORCcgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAndGhlIGJhdHRlcnkgY2FzaW5nIGV4Y2VlZGVkIHdlaWdodCBsaW1pdHMuJywgcm9sZTogJ2NsYXVzZScsIHRhZzogJ0lORCcgfSxcbiAgICBdLFxuICAgIG9wdGlvbnM6IFsnOyBob3dldmVyLCcsICcsIGhvd2V2ZXIsJywgJ2hvd2V2ZXIsJywgJzogaG93ZXZlciddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ0luZGVwZW5kZW50ICsgXCI7IGhvd2V2ZXIsXCIgKyBJbmRlcGVuZGVudCAoYSBjb21tYSBiZWZvcmUgXCJob3dldmVyXCIgY3JlYXRlcyBhIGNvbW1hIHNwbGljZSkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2wtMDUnLFxuICAgIGNhdGVnb3J5OiAnY2xhdXNlcycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0NsYXVzZSBCb3VuZGFyaWVzJyxcbiAgICBzY2FuSGludDogJ1NjYW46IEluZGVwZW5kZW50ICsgRGVwZW5kZW50IChlc3NlbnRpYWwpPycsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ01hcmluZSBiaW9sb2dpc3RzIHRyYWNrZWQgdGhlIHJlZWYgbWlncmF0aW9uJywgcm9sZTogJ2NsYXVzZScsIHRhZzogJ0lORCcgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAnd2F0ZXIgdGVtcGVyYXR1cmVzIHJvc2UgdHdvIGRlZ3JlZXMgYWJvdmUgbm9ybWFsLicsIHJvbGU6ICdtb2RpZmllcicsIHRhZzogJ0RFUCcgfSxcbiAgICBdLFxuICAgIG9wdGlvbnM6IFsnYmVjYXVzZScsICc7IGJlY2F1c2UnLCAnLCBiZWNhdXNlOycsICc6IGJlY2F1c2UnXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdJbmRlcGVuZGVudCArIGVzc2VudGlhbCBEZXBlbmRlbnQgKFwiYmVjYXVzZS4uLlwiKSAtPiBObyBwdW5jdHVhdGlvbiBiZWZvcmUgXCJiZWNhdXNlXCIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2wtMDYnLFxuICAgIGNhdGVnb3J5OiAnY2xhdXNlcycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0NsYXVzZSBCb3VuZGFyaWVzJyxcbiAgICBzY2FuSGludDogJ1NjYW46IEluZGVwZW5kZW50ICsgSW5kZXBlbmRlbnQ/JyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnRWFybHkgY2FydG9ncmFwaGVycyByZWxpZWQgb24gY29hc3RhbCBjb21wYXNzIGJlYXJpbmdzJywgcm9sZTogJ2NsYXVzZScsIHRhZzogJ0lORCcgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAnc2F0ZWxsaXRlIGFsdGltZXRyeSBub3cgbWFwcyB0aGUgc2VhZmxvb3IgaW4gbWludXRlcy4nLCByb2xlOiAnY2xhdXNlJywgdGFnOiAnSU5EJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWyc7JywgJywnLCAnLCB3aGljaCcsICdhbmQnXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdUd28gY29tcGxldGUgaW5kZXBlbmRlbnQgY2xhdXNlcyByZXF1aXJlIGEgc2VtaWNvbG9uLCBwZXJpb2QsIG9yIGNvbW1hICsgRkFOQk9ZUy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbC0wNycsXG4gICAgY2F0ZWdvcnk6ICdjbGF1c2VzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnQ2xhdXNlIEJvdW5kYXJpZXMnLFxuICAgIHNjYW5IaW50OiAnU2NhbjogQ29tcG91bmQgUHJlZGljYXRlICgxIFN1YmplY3QsIDIgVmVyYnMpPycsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ1RoZSBjdXJhdG9yIGNhdGFsb2dlZCB0aGUgYnJvbnplIHZlc3NlbHMnLCByb2xlOiAnY2xhdXNlJywgdGFnOiAnSU5EJyB9LFxuICAgICAgeyB0ZXh0OiAnX19fJywgcm9sZTogJ3Nsb3QnIH0sXG4gICAgICB7IHRleHQ6ICdjb21taXNzaW9uZWQgaGlnaC1yZXNvbHV0aW9uIHNjYW5zIG9mIGVhY2ggaW5zY3JpcHRpb24uJywgcm9sZTogJ3BocmFzZScsIHRhZzogJ1ZFUkIgUEhSQVNFJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWydhbmQnLCAnLCBhbmQnLCAnOyBhbmQnLCAnLCddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ0NvbXBvdW5kIHByZWRpY2F0ZSAobm8gc2Vjb25kIHN1YmplY3QpIC0+IFwiYW5kXCIgd2l0aCBubyBjb21tYS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbC0wOCcsXG4gICAgY2F0ZWdvcnk6ICdjbGF1c2VzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnQ2xhdXNlIEJvdW5kYXJpZXMnLFxuICAgIHNjYW5IaW50OiAnU2NhbjogSW5kZXBlbmRlbnQgKyBcIjsgdGhlcmVmb3JlLFwiICsgSW5kZXBlbmRlbnQ/JyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnUmFpbmZhbGwgZHJvcHBlZCB0aGlydHkgcGVyY2VudCBhY3Jvc3MgdGhlIGJhc2luJywgcm9sZTogJ2NsYXVzZScsIHRhZzogJ0lORCcgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAnbXVuaWNpcGFsIHJlc2Vydm9pcnMgaW5zdGl0dXRlZCB0aWVyZWQgY29uc2VydmF0aW9uLicsIHJvbGU6ICdjbGF1c2UnLCB0YWc6ICdJTkQnIH0sXG4gICAgXSxcbiAgICBvcHRpb25zOiBbJzsgdGhlcmVmb3JlLCcsICcsIHRoZXJlZm9yZSwnLCAndGhlcmVmb3JlLCcsICcsIHNvOyddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ0Nvbmp1bmN0aXZlIGFkdmVyYnMgKFwidGhlcmVmb3JlXCIsIFwibW9yZW92ZXJcIikgbmVlZCBhIHNlbWljb2xvbiBiZWZvcmUgYW5kIGNvbW1hIGFmdGVyLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NsLTA5JyxcbiAgICBjYXRlZ29yeTogJ2NsYXVzZXMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdDbGF1c2UgQm91bmRhcmllcycsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBJbmRlcGVuZGVudCArIFBhcnRpY2lwbGUgUGhyYXNlPycsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ1RoZSBvYnNlcnZhdG9yeSBjYWxpYnJhdGVkIGl0cyBtaXJyb3IgYXJyYXknLCByb2xlOiAnY2xhdXNlJywgdGFnOiAnSU5EJyB9LFxuICAgICAgeyB0ZXh0OiAnX19fJywgcm9sZTogJ3Nsb3QnIH0sXG4gICAgICB7IHRleHQ6ICdzaGFycGVuaW5nIGluZnJhcmVkIGltYWdlcyBvZiBkaXN0YW50IG5lYnVsYWUuJywgcm9sZTogJ21vZGlmaWVyJywgdGFnOiAnUEFSVElDSVBMRScgfSxcbiAgICBdLFxuICAgIG9wdGlvbnM6IFsnLCcsICc7JywgJzonLCAnLiddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ0luZGVwZW5kZW50IGNsYXVzZSArIHRyYWlsaW5nIHBhcnRpY2lwaWFsIHBocmFzZSAtPiBDb21tYSAobm90IHNlbWljb2xvbiBvciBwZXJpb2QpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NsLTEwJyxcbiAgICBjYXRlZ29yeTogJ2NsYXVzZXMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdDbGF1c2UgQm91bmRhcmllcycsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBUd28gSW5kZXBlbmRlbnQgQ2xhdXNlcz8nLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdUaGUgbm92ZWwgb3BlbnMgaW4gYSBxdWlldCBoYXJib3IgdG93bicsIHJvbGU6ICdjbGF1c2UnLCB0YWc6ICdJTkQnIH0sXG4gICAgICB7IHRleHQ6ICdfX18nLCByb2xlOiAnc2xvdCcgfSxcbiAgICAgIHsgdGV4dDogJ2J5IGNoYXB0ZXIgdGhyZWUsIHRoZSBzdG9ybSByZXNoYXBlcyBldmVyeSBhbGxpYW5jZS4nLCByb2xlOiAnY2xhdXNlJywgdGFnOiAnSU5EJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWycuIEJ5JywgJywgYnknLCAnOyBieSwnLCAnOiBieSddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ1BlcmlvZCArIGNhcGl0YWwgbGV0dGVyIGNsZWFubHkgc2VwYXJhdGVzIHR3byBpbmRlcGVuZGVudCBjbGF1c2VzIChhdm9pZCBjb21tYSBzcGxpY2UpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NsLTExJyxcbiAgICBjYXRlZ29yeTogJ2NsYXVzZXMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdDbGF1c2UgQm91bmRhcmllcycsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBSZWxhdGl2ZSBDbGF1c2UgKFwid2hpY2hcIik/JyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnVGhlIGNvbW1pdHRlZSBhcHByb3ZlZCB0aGUgdHJhbnNpdCBjb3JyaWRvcicsIHJvbGU6ICdjbGF1c2UnLCB0YWc6ICdJTkQnIH0sXG4gICAgICB7IHRleHQ6ICdfX18nLCByb2xlOiAnc2xvdCcgfSxcbiAgICAgIHsgdGV4dDogJ3dpbGwgY3V0IHJlZ2lvbmFsIGNvbW11dGUgdGltZXMgbmVhcmx5IGluIGhhbGYuJywgcm9sZTogJ21vZGlmaWVyJywgdGFnOiAnTk9ORVNTRU5USUFMJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWycsIHdoaWNoJywgJzsgd2hpY2gnLCAnd2hpY2gnLCAnOiB3aGljaCddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ05vbmVzc2VudGlhbCBcIndoaWNoXCIgY2xhdXNlIHRha2VzIGEgcHJlY2VkaW5nIGNvbW1hIChuZXZlciBhIHNlbWljb2xvbikuJyxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIDIuIFBVTkNUVUFUSU9OOiBTRU1JQ09MT05TLCBDT0xPTlMgJiBEQVNIRVMgKDExIHF1ZXN0aW9ucylcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6ICdwdS0wMScsXG4gICAgY2F0ZWdvcnk6ICdwdW5jdHVhdGlvbicsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1B1bmN0dWF0aW9uIFBhaXJzJyxcbiAgICBzY2FuSGludDogJ1NjYW46IE5vbmVzc2VudGlhbCBDbGF1c2UgUGFpciAoTWF0Y2hpbmcgRGFzaGVzKT8nLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdUaGUgZ2xhY2llciBjb3JlJywgcm9sZTogJ3N1YmplY3QnLCB0YWc6ICdTVUJKJyB9LFxuICAgICAgeyB0ZXh0OiAnXHUyMDE0IGRyaWxsZWQgbmVhcmx5IHR3byBtaWxlcyBiZW5lYXRoIHRoZSBpY2Ugc2hlZXQnLCByb2xlOiAncGhyYXNlJywgdGFnOiAnTk9ORVNTRU5USUFMJyB9LFxuICAgICAgeyB0ZXh0OiAnX19fJywgcm9sZTogJ3Nsb3QnIH0sXG4gICAgICB7IHRleHQ6ICdwcmVzZXJ2ZXMgYW5jaWVudCBhdG1vc3BoZXJpYyBidWJibGVzLicsIHJvbGU6ICdjbGF1c2UnLCB0YWc6ICdQUkVESUNBVEUnIH0sXG4gICAgXSxcbiAgICBvcHRpb25zOiBbJ1x1MjAxNCcsICcsJywgJzsnLCAnOiddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ05vbmVzc2VudGlhbCBjbGF1c2UgcGFpciBtdXN0IG1hdGNoOiBvcGVuaW5nIGRhc2ggKFx1MjAxNCkgcmVxdWlyZXMgYSBjbG9zaW5nIGRhc2ggKFx1MjAxNCkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncHUtMDInLFxuICAgIGNhdGVnb3J5OiAncHVuY3R1YXRpb24nLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdQdW5jdHVhdGlvbiBQYWlycycsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBJbmRlcGVuZGVudCBDbGF1c2UgSW50cm9kdWNpbmcgRXhwbGFuYXRpb24/JyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnVGhlIGJvdGFuaXN0IHJlYWNoZWQgb25lIHVubWlzdGFrYWJsZSBjb25jbHVzaW9uJywgcm9sZTogJ2NsYXVzZScsIHRhZzogJ0lORCcgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAndGhlIGFscGluZSBtb3NzIHRocml2ZXMgb25seSBpbiB2b2xjYW5pYyBhc2guJywgcm9sZTogJ2NsYXVzZScsIHRhZzogJ0VYUExBTkFUSU9OJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWyc6JywgJywnLCAnOyB0aGF0JywgJ1x1MjAxNCBhbmQnXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdDb21wbGV0ZSBpbmRlcGVuZGVudCBjbGF1c2UgaW50cm9kdWNpbmcgYSBkaXJlY3QgZXhwbGFuYXRpb24gLT4gQ29sb24gKDopLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3B1LTAzJyxcbiAgICBjYXRlZ29yeTogJ3B1bmN0dWF0aW9uJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUHVuY3R1YXRpb24gUGFpcnMnLFxuICAgIHNjYW5IaW50OiAnU2NhbjogTm9uZXNzZW50aWFsIEFwcG9zaXRpdmUgUGFpciAoTWF0Y2hpbmcgQ29tbWFzKT8nLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdBZGEgTG92ZWxhY2UnLCByb2xlOiAnc3ViamVjdCcsIHRhZzogJ1NVQkonIH0sXG4gICAgICB7IHRleHQ6ICcsIGEgbmluZXRlZW50aC1jZW50dXJ5IG1hdGhlbWF0aWNpYW4nLCByb2xlOiAncGhyYXNlJywgdGFnOiAnQVBQT1NJVElWRScgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAncHVibGlzaGVkIHRoZSBmaXJzdCBhbGdvcml0aG0gaW50ZW5kZWQgZm9yIGEgbWFjaGluZS4nLCByb2xlOiAnY2xhdXNlJywgdGFnOiAnUFJFRElDQVRFJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWycsJywgJ1x1MjAxNCcsICc7JywgJzonXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdOb25lc3NlbnRpYWwgYXBwb3NpdGl2ZSBvcGVuZWQgd2l0aCBhIGNvbW1hIG11c3QgY2xvc2Ugd2l0aCBhIG1hdGNoaW5nIGNvbW1hLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3B1LTA0JyxcbiAgICBjYXRlZ29yeTogJ3B1bmN0dWF0aW9uJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUHVuY3R1YXRpb24gUGFpcnMnLFxuICAgIHNjYW5IaW50OiAnU2NhbjogQ29sb24gVHJhcCAoUHJlcG9zaXRpb24gYmVmb3JlIExpc3QpPycsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ1RoZSBmaWVsZCBraXQgaW5jbHVkZXMnLCByb2xlOiAnY2xhdXNlJywgdGFnOiAnSU5DT01QTEVURScgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAnYSBzcGVjdHJvbWV0ZXIsIHN0ZXJpbGUgdmlhbHMsIGFuZCBhIHdhdGVycHJvb2YgbGVkZ2VyLicsIHJvbGU6ICdwaHJhc2UnLCB0YWc6ICdMSVNUJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWycobm8gcHVuY3R1YXRpb24pJywgJzonLCAnOycsICcsJ10sXG4gICAgY29ycmVjdEluZGV4OiAwLFxuICAgIHJ1bGVTdW1tYXJ5OiAnTmV2ZXIgcGxhY2UgYSBjb2xvbiBkaXJlY3RseSBhZnRlciBhIHZlcmIgKFwiaW5jbHVkZXNcIikgb3IgcHJlcG9zaXRpb24gXHUyMDE0IG5vIHB1bmN0dWF0aW9uIG5lZWRlZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwdS0wNScsXG4gICAgY2F0ZWdvcnk6ICdwdW5jdHVhdGlvbicsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1B1bmN0dWF0aW9uIFBhaXJzJyxcbiAgICBzY2FuSGludDogJ1NjYW46IENvbXBsZXggTGlzdCB3aXRoIEludGVybmFsIENvbW1hcz8nLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdUaGUgc3ltcG9zaXVtIGhvc3RlZCBkZWxlZ2F0aW9ucyBmcm9tIEt5b3RvLCBKYXBhbicsIHJvbGU6ICdwaHJhc2UnLCB0YWc6ICdJVEVNIDEnIH0sXG4gICAgICB7IHRleHQ6ICdfX18nLCByb2xlOiAnc2xvdCcgfSxcbiAgICAgIHsgdGV4dDogJ09zbG8sIE5vcndheTsgYW5kIExpbWEsIFBlcnUuJywgcm9sZTogJ3BocmFzZScsIHRhZzogJ0lURU1TIDItMycgfSxcbiAgICBdLFxuICAgIG9wdGlvbnM6IFsnOycsICcsJywgJzonLCAnXHUyMDE0J10sXG4gICAgY29ycmVjdEluZGV4OiAwLFxuICAgIHJ1bGVTdW1tYXJ5OiAnVXNlIHNlbWljb2xvbnMgdG8gc2VwYXJhdGUgY29tcGxleCBsaXN0IGl0ZW1zIHRoYXQgYWxyZWFkeSBjb250YWluIGludGVybmFsIGNvbW1hcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwdS0wNicsXG4gICAgY2F0ZWdvcnk6ICdwdW5jdHVhdGlvbicsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1B1bmN0dWF0aW9uIFBhaXJzJyxcbiAgICBzY2FuSGludDogJ1NjYW46IEluZGVwZW5kZW50IENsYXVzZSArIExpc3Q/JyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnVGhyZWUgZmFjdG9ycyBnb3Zlcm4gdGlkYWwgcmVzb25hbmNlJywgcm9sZTogJ2NsYXVzZScsIHRhZzogJ0lORCcgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAnYmFzaW4gZGVwdGgsIGNvYXN0bGluZSBnZW9tZXRyeSwgYW5kIGx1bmFyIHBoYXNlLicsIHJvbGU6ICdwaHJhc2UnLCB0YWc6ICdMSVNUJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWyc6JywgJzsnLCAnLCcsICcuJ10sXG4gICAgY29ycmVjdEluZGV4OiAwLFxuICAgIHJ1bGVTdW1tYXJ5OiAnQW4gaW5kZXBlbmRlbnQgY2xhdXNlIGludHJvZHVjaW5nIGEgbGlzdCB0YWtlcyBhIGNvbG9uIChub3QgYSBzZW1pY29sb24pLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3B1LTA3JyxcbiAgICBjYXRlZ29yeTogJ3B1bmN0dWF0aW9uJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUHVuY3R1YXRpb24gUGFpcnMnLFxuICAgIHNjYW5IaW50OiAnU2NhbjogRXNzZW50aWFsIFRpdGxlICsgTmFtZSAoTm8gQ29tbWFzKT8nLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdBY2NsYWltZWQgYXN0cm9waHlzaWNpc3QnLCByb2xlOiAncGhyYXNlJywgdGFnOiAnVElUTEUnIH0sXG4gICAgICB7IHRleHQ6ICdfX18nLCByb2xlOiAnc2xvdCcgfSxcbiAgICAgIHsgdGV4dDogJ1ZlcmEgUnViaW4gY29uZmlybWVkIHRoZSBleGlzdGVuY2Ugb2YgZGFyayBtYXR0ZXIuJywgcm9sZTogJ3N1YmplY3QnLCB0YWc6ICdOQU1FJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWycobm8gcHVuY3R1YXRpb24pJywgJywnLCAnOicsICdcdTIwMTQnXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdXaGVuIGEgam9iIHRpdGxlIGRpcmVjdGx5IHByZWNlZGVzIGEgbmFtZSB3aXRob3V0IFwidGhlXCIsIG9taXQgY29tbWFzIGFyb3VuZCB0aGUgbmFtZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwdS0wOCcsXG4gICAgY2F0ZWdvcnk6ICdwdW5jdHVhdGlvbicsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1B1bmN0dWF0aW9uIFBhaXJzJyxcbiAgICBzY2FuSGludDogJ1NjYW46IFNpbmdsZSBEYXNoIGZvciBEcmFtYXRpYyBSZXZlYWw/JyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnQWZ0ZXIgc2l4IG1vbnRocyBvZiBleGNhdmF0aW9uLCB0aGUgdHJlbmNoIHlpZWxkZWQgYSBzdXJwcmlzZScsIHJvbGU6ICdjbGF1c2UnLCB0YWc6ICdJTkQnIH0sXG4gICAgICB7IHRleHQ6ICdfX18nLCByb2xlOiAnc2xvdCcgfSxcbiAgICAgIHsgdGV4dDogJ2FuIGludGFjdCBtb3NhaWMgZmxvb3IgZnJvbSB0aGUgdGhpcmQgY2VudHVyeS4nLCByb2xlOiAncGhyYXNlJywgdGFnOiAnUkVWRUFMJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWydcdTIwMTQnLCAnOycsICcsJywgJyw7J10sXG4gICAgY29ycmVjdEluZGV4OiAwLFxuICAgIHJ1bGVTdW1tYXJ5OiAnQSBzaW5nbGUgZW0tZGFzaCAob3IgY29sb24pIGFmdGVyIGFuIGluZGVwZW5kZW50IGNsYXVzZSBpbnRyb2R1Y2VzIGFuIGVtcGhhdGljIHJldmVhbC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwdS0wOScsXG4gICAgY2F0ZWdvcnk6ICdwdW5jdHVhdGlvbicsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1B1bmN0dWF0aW9uIFBhaXJzJyxcbiAgICBzY2FuSGludDogJ1NjYW46IE5vbmVzc2VudGlhbCBDbGF1c2UgUGFpciAoTWF0Y2hpbmcgRGFzaGVzKT8nLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdUaGUgbmV3IGxpdGhpdW0tc3VsZnVyIGNlbGxzJywgcm9sZTogJ3N1YmplY3QnLCB0YWc6ICdTVUJKJyB9LFxuICAgICAgeyB0ZXh0OiAnX19fJywgcm9sZTogJ3Nsb3QnIH0sXG4gICAgICB7IHRleHQ6ICdsaWdodGVyIHRoYW4gY29udmVudGlvbmFsIHBhY2tzIFx1MjAxNCBkb3VibGVkIGRyb25lIGZsaWdodCB0aW1lLicsIHJvbGU6ICdwaHJhc2UnLCB0YWc6ICdDTE9TRVMgV0lUSCBcdTIwMTQnIH0sXG4gICAgXSxcbiAgICBvcHRpb25zOiBbJ1x1MjAxNCcsICcsJywgJzsnLCAnOiddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ0Nsb3NpbmcgZW0tZGFzaCAoXHUyMDE0KSByZXF1aXJlcyBhIG1hdGNoaW5nIG9wZW5pbmcgZW0tZGFzaCAoXHUyMDE0KSBmb3IgdGhlIG5vbmVzc2VudGlhbCBwaHJhc2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncHUtMTAnLFxuICAgIGNhdGVnb3J5OiAncHVuY3R1YXRpb24nLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdQdW5jdHVhdGlvbiBQYWlycycsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBcIlN1Y2ggYXNcIiBCZWZvcmUgRXhhbXBsZXM/JyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnUG9sbGluYXRvcnMgc3VjaCBhcycsIHJvbGU6ICdwaHJhc2UnLCB0YWc6ICdQUkVQT1NJVElPTicgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAnYnVtYmxlYmVlcywgaG92ZXJmbGllcywgYW5kIGhhd2sgbW90aHMgc3VzdGFpbiBvcmNoYXJkIHlpZWxkcy4nLCByb2xlOiAncGhyYXNlJywgdGFnOiAnRVhBTVBMRVMnIH0sXG4gICAgXSxcbiAgICBvcHRpb25zOiBbJyhubyBwdW5jdHVhdGlvbiknLCAnOicsICc7JywgJywnXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdOZXZlciBwdXQgYSBjb2xvbiBvciBjb21tYSBpbW1lZGlhdGVseSBhZnRlciBcInN1Y2ggYXNcIi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwdS0xMScsXG4gICAgY2F0ZWdvcnk6ICdwdW5jdHVhdGlvbicsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1B1bmN0dWF0aW9uIFBhaXJzJyxcbiAgICBzY2FuSGludDogJ1NjYW46IEluZGVwZW5kZW50ICsgRGlyZWN0IERlZmluaXRpb24/JyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnVGhlIGFyY2hpdGVjdCBmYXZvcmVkIGEgbWluaW1hbGlzdCBwcmluY2lwbGUnLCByb2xlOiAnY2xhdXNlJywgdGFnOiAnSU5EJyB9LFxuICAgICAgeyB0ZXh0OiAnX19fJywgcm9sZTogJ3Nsb3QnIH0sXG4gICAgICB7IHRleHQ6ICdldmVyeSBzdHJ1Y3R1cmFsIGJlYW0gc2hvdWxkIHJlbWFpbiBvcGVubHkgdmlzaWJsZS4nLCByb2xlOiAnY2xhdXNlJywgdGFnOiAnREVGSU5JVElPTicgfSxcbiAgICBdLFxuICAgIG9wdGlvbnM6IFsnOicsICcsJywgJzsgYmVjYXVzZScsICdcdTIwMTQgYnV0J10sXG4gICAgY29ycmVjdEluZGV4OiAwLFxuICAgIHJ1bGVTdW1tYXJ5OiAnQSBjb2xvbiBjbGVhbmx5IGNvbm5lY3RzIGFuIGluZGVwZW5kZW50IGNsYXVzZSB0byB0aGUgcHJpbmNpcGxlIG9yIGRlZmluaXRpb24gaXQgbmFtZXMuJyxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIDMuIFNVQkpFQ1QtVkVSQiBBR1JFRU1FTlQgVFJBUFMgKDExIHF1ZXN0aW9ucylcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6ICdhZy0wMScsXG4gICAgY2F0ZWdvcnk6ICdhZ3JlZW1lbnQnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdTdWJqZWN0LVZlcmIgQWdyZWVtZW50JyxcbiAgICBzY2FuSGludDogJ1NjYW46IFNpbmd1bGFyIFN1YmplY3QgKyBMb25nIFByZXBvc2l0aW9uYWwgUGhyYXNlIScsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ1RoZSBjb2xsZWN0aW9uJywgcm9sZTogJ3N1YmplY3QnLCB0YWc6ICdTSU5HIFNVQkonIH0sXG4gICAgICB7IHRleHQ6ICcob2YgcmFyZSBib3RhbmljYWwgc2tldGNoZXMgYW5kIGZpZWxkIG5vdGVib29rcyknLCByb2xlOiAncGhyYXNlJywgdGFnOiAnUFJFUCBQSFJBU0UnIH0sXG4gICAgICB7IHRleHQ6ICdfX18nLCByb2xlOiAnc2xvdCcgfSxcbiAgICAgIHsgdGV4dDogJ29uIGRpc3BsYXkgaW4gdGhlIHdlc3Qgd2luZy4nLCByb2xlOiAncGxhaW4nIH0sXG4gICAgXSxcbiAgICBvcHRpb25zOiBbJ2lzJywgJ2FyZScsICd3ZXJlJywgJ2hhdmUgYmVlbiddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ0lnbm9yZSBwcmVwb3NpdGlvbmFsIHBocmFzZXM6IHNpbmd1bGFyIHN1YmplY3QgXCJjb2xsZWN0aW9uXCIgdGFrZXMgc2luZ3VsYXIgdmVyYiBcImlzXCIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWctMDInLFxuICAgIGNhdGVnb3J5OiAnYWdyZWVtZW50JyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnU3ViamVjdC1WZXJiIEFncmVlbWVudCcsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBQbHVyYWwgU3ViamVjdCArIFNpbmd1bGFyIEludGVycnVwdGluZyBOb3VuIScsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ1RoZSB0dXJiaW5lcycsIHJvbGU6ICdzdWJqZWN0JywgdGFnOiAnUExVUkFMIFNVQkonIH0sXG4gICAgICB7IHRleHQ6ICcoYWxvbmcgdGhlIG5vcnRoZXJuIHJpZGdlIG9mIHRoZSB2YWxsZXkpJywgcm9sZTogJ3BocmFzZScsIHRhZzogJ1BSRVAgUEhSQVNFJyB9LFxuICAgICAgeyB0ZXh0OiAnX19fJywgcm9sZTogJ3Nsb3QnIH0sXG4gICAgICB7IHRleHQ6ICduZWFybHkgZm9ydHkgcGVyY2VudCBvZiB0aGUgaXNsYW5kXHUyMDE5cyBwb3dlci4nLCByb2xlOiAncGxhaW4nIH0sXG4gICAgXSxcbiAgICBvcHRpb25zOiBbJ2dlbmVyYXRlJywgJ2dlbmVyYXRlcycsICdoYXMgZ2VuZXJhdGVkJywgJ2lzIGdlbmVyYXRpbmcnXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdQbHVyYWwgc3ViamVjdCBcInR1cmJpbmVzXCIgKG5vdCBcInZhbGxleVwiKSB0YWtlcyBwbHVyYWwgdmVyYiBcImdlbmVyYXRlXCIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWctMDMnLFxuICAgIGNhdGVnb3J5OiAnYWdyZWVtZW50JyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnU3ViamVjdC1WZXJiIEFncmVlbWVudCcsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBJbmRlZmluaXRlIFByb25vdW4gXCJFYWNoXCIgKEFsd2F5cyBTaW5ndWxhcikhJyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnRWFjaCcsIHJvbGU6ICdzdWJqZWN0JywgdGFnOiAnU0lORyBTVUJKJyB9LFxuICAgICAgeyB0ZXh0OiAnKG9mIHRoZSBhY291c3RpYyBzZW5zb3JzIGFsb25nIHRoZSBicmlkZ2UpJywgcm9sZTogJ3BocmFzZScsIHRhZzogJ1BSRVAgUEhSQVNFJyB9LFxuICAgICAgeyB0ZXh0OiAnX19fJywgcm9sZTogJ3Nsb3QnIH0sXG4gICAgICB7IHRleHQ6ICdtaWNyby12aWJyYXRpb25zIGV2ZXJ5IGZpdmUgbWlsbGlzZWNvbmRzLicsIHJvbGU6ICdwbGFpbicgfSxcbiAgICBdLFxuICAgIG9wdGlvbnM6IFsncmVjb3JkcycsICdyZWNvcmQnLCAnYXJlIHJlY29yZGluZycsICdoYXZlIHJlY29yZGVkJ10sXG4gICAgY29ycmVjdEluZGV4OiAwLFxuICAgIHJ1bGVTdW1tYXJ5OiAnXCJFYWNoXCIgaXMgYWx3YXlzIHNpbmd1bGFyIC0+IHRha2VzIHNpbmd1bGFyIHZlcmIgXCJyZWNvcmRzXCIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWctMDQnLFxuICAgIGNhdGVnb3J5OiAnYWdyZWVtZW50JyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnU3ViamVjdC1WZXJiIEFncmVlbWVudCcsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBcIlRoZSBudW1iZXIgb2ZcIiAoU2luZ3VsYXIpIHZzLiBcIkEgbnVtYmVyIG9mXCIgKFBsdXJhbCkhJyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnVGhlIG51bWJlcicsIHJvbGU6ICdzdWJqZWN0JywgdGFnOiAnU0lORyBTVUJKJyB9LFxuICAgICAgeyB0ZXh0OiAnKG9mIG1pZ3JhdG9yeSBjcmFuZXMgbmVzdGluZyBpbiB0aGUgbWFyc2gpJywgcm9sZTogJ3BocmFzZScsIHRhZzogJ1BSRVAgUEhSQVNFJyB9LFxuICAgICAgeyB0ZXh0OiAnX19fJywgcm9sZTogJ3Nsb3QnIH0sXG4gICAgICB7IHRleHQ6ICdyaXNlbiBzdGVhZGlseSBzaW5jZSAyMDE4LicsIHJvbGU6ICdwbGFpbicgfSxcbiAgICBdLFxuICAgIG9wdGlvbnM6IFsnaGFzJywgJ2hhdmUnLCAnYXJlJywgJ3dlcmUnXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdcIlRoZSBudW1iZXIgb2YuLi5cIiBpcyBzaW5ndWxhciAoXCJoYXNcIik7IFwiQSBudW1iZXIgb2YuLi5cIiBpcyBwbHVyYWwgKFwiaGF2ZVwiKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZy0wNScsXG4gICAgY2F0ZWdvcnk6ICdhZ3JlZW1lbnQnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdTdWJqZWN0LVZlcmIgQWdyZWVtZW50JyxcbiAgICBzY2FuSGludDogJ1NjYW46IEludmVydGVkIFN1YmplY3QgQWZ0ZXIgVmVyYiEnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdCZW5lYXRoIHRoZSBsaW1lc3RvbmUgYXJjaGVzIG9mIHRoZSBhcXVlZHVjdCcsIHJvbGU6ICdwaHJhc2UnLCB0YWc6ICdQUkVQIFBIUkFTRScgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAndHdvIGludGFjdCBjZXJhbWljIGtpbG5zLicsIHJvbGU6ICdzdWJqZWN0JywgdGFnOiAnUExVUkFMIFNVQkonIH0sXG4gICAgXSxcbiAgICBvcHRpb25zOiBbJ2xpZScsICdsaWVzJywgJ3dhcyBseWluZycsICdoYXMgbGFpbiddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ0ludmVydGVkIHNlbnRlbmNlOiBwbHVyYWwgc3ViamVjdCBcInR3byBpbnRhY3QgY2VyYW1pYyBraWxuc1wiIHRha2VzIHBsdXJhbCB2ZXJiIFwibGllXCIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWctMDYnLFxuICAgIGNhdGVnb3J5OiAnYWdyZWVtZW50JyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnU3ViamVjdC1WZXJiIEFncmVlbWVudCcsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBOb25lc3NlbnRpYWwgQ2xhdXNlIERvZXMgTm90IENoYW5nZSBTdWJqZWN0IE51bWJlciEnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdUaGUgb3JjaGVzdHJhXHUyMDE5cyBjb25kdWN0b3InLCByb2xlOiAnc3ViamVjdCcsIHRhZzogJ1NJTkcgU1VCSicgfSxcbiAgICAgIHsgdGV4dDogJywgYWxvbmcgd2l0aCB0aHJlZSBndWVzdCBzb2xvaXN0cywnLCByb2xlOiAncGhyYXNlJywgdGFnOiAnTk9ORVNTRU5USUFMJyB9LFxuICAgICAgeyB0ZXh0OiAnX19fJywgcm9sZTogJ3Nsb3QnIH0sXG4gICAgICB7IHRleHQ6ICdyZWhlYXJzaW5nIHRoZSBmaW5hbGUgdG9uaWdodC4nLCByb2xlOiAncGxhaW4nIH0sXG4gICAgXSxcbiAgICBvcHRpb25zOiBbJ2lzJywgJ2FyZScsICd3ZXJlJywgJ2hhdmUgYmVlbiddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ1BocmFzZXMgbGlrZSBcImFsb25nIHdpdGguLi5cIiBhcmUgbm9uZXNzZW50aWFsOyBzaW5ndWxhciBzdWJqZWN0IFwiY29uZHVjdG9yXCIgdGFrZXMgXCJpc1wiLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FnLTA3JyxcbiAgICBjYXRlZ29yeTogJ2FncmVlbWVudCcsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1N1YmplY3QtVmVyYiBBZ3JlZW1lbnQnLFxuICAgIHNjYW5IaW50OiAnU2NhbjogQ29tcG91bmQgU3ViamVjdCBKb2luZWQgYnkgXCJhbmRcIiEnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdTb2lsIHNhbGluaXR5IGFuZCBzZWFzb25hbCB3aW5kIHNwZWVkJywgcm9sZTogJ3N1YmplY3QnLCB0YWc6ICdQTFVSQUwgU1VCSicgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAnd2hpY2ggZHVuZSBncmFzc2VzIHN1cnZpdmUgdGhlIGRyeSBzZWFzb24uJywgcm9sZTogJ3BsYWluJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWydkZXRlcm1pbmUnLCAnZGV0ZXJtaW5lcycsICdoYXMgZGV0ZXJtaW5lZCcsICdpcyBkZXRlcm1pbmluZyddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ1R3byBzdWJqZWN0cyBqb2luZWQgYnkgXCJhbmRcIiBmb3JtIGEgcGx1cmFsIGNvbXBvdW5kIHN1YmplY3QgLT4gXCJkZXRlcm1pbmVcIi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZy0wOCcsXG4gICAgY2F0ZWdvcnk6ICdhZ3JlZW1lbnQnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdTdWJqZWN0LVZlcmIgQWdyZWVtZW50JyxcbiAgICBzY2FuSGludDogJ1NjYW46IFwiTmVpdGhlci4uLiBub3JcIiBNYXRjaGVzIENsb3Nlc3QgU3ViamVjdCEnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdOZWl0aGVyIHRoZSBibHVlcHJpbnRzIG5vciB0aGUgZmluYWwnLCByb2xlOiAncGhyYXNlJywgdGFnOiAnQ09SUkVMQVRJVkUnIH0sXG4gICAgICB7IHRleHQ6ICdjb3N0IGVzdGltYXRlJywgcm9sZTogJ3N1YmplY3QnLCB0YWc6ICdDTE9TRVIgU0lORycgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAnYXBwcm92ZWQgYmVmb3JlIHRoZSBkZWFkbGluZS4nLCByb2xlOiAncGxhaW4nIH0sXG4gICAgXSxcbiAgICBvcHRpb25zOiBbJ3dhcycsICd3ZXJlJywgJ2hhdmUgYmVlbicsICdhcmUnXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdXaXRoIFwibmVpdGhlci4uLiBub3JcIiwgdGhlIHZlcmIgYWdyZWVzIHdpdGggdGhlIGNsb3NlciBzdWJqZWN0IChcImVzdGltYXRlXCIgLT4gXCJ3YXNcIikuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWctMDknLFxuICAgIGNhdGVnb3J5OiAnYWdyZWVtZW50JyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnU3ViamVjdC1WZXJiIEFncmVlbWVudCcsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBHZXJ1bmQgUGhyYXNlIGFzIFNpbmd1bGFyIFN1YmplY3QhJyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnQW5hbHl6aW5nIHRob3VzYW5kcyBvZiBjb3JhbCBjb3JlIHNhbXBsZXMnLCByb2xlOiAnc3ViamVjdCcsIHRhZzogJ0dFUlVORCBTVUJKJyB9LFxuICAgICAgeyB0ZXh0OiAnX19fJywgcm9sZTogJ3Nsb3QnIH0sXG4gICAgICB7IHRleHQ6ICdjbGltYXRvbG9naXN0cyB0byByZWNvbnN0cnVjdCBjZW50dXJpZXMgb2Ygb2NlYW4gdGVtcGVyYXR1cmVzLicsIHJvbGU6ICdwbGFpbicgfSxcbiAgICBdLFxuICAgIG9wdGlvbnM6IFsnYWxsb3dzJywgJ2FsbG93JywgJ2FyZSBhbGxvd2luZycsICdoYXZlIGFsbG93ZWQnXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdBIGdlcnVuZCBwaHJhc2UgKFwiQW5hbHl6aW5nLi4uXCIpIGFjdHMgYXMgYSBzaW5ndWxhciBzdWJqZWN0IC0+IHNpbmd1bGFyIHZlcmIgXCJhbGxvd3NcIi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZy0xMCcsXG4gICAgY2F0ZWdvcnk6ICdhZ3JlZW1lbnQnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdTdWJqZWN0LVZlcmIgQWdyZWVtZW50JyxcbiAgICBzY2FuSGludDogJ1NjYW46IFNpbmd1bGFyIFN1YmplY3QgU2VwYXJhdGVkIGJ5IFJlbGF0aXZlIENsYXVzZSEnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdUaGUgbWFudXNjcmlwdCcsIHJvbGU6ICdzdWJqZWN0JywgdGFnOiAnU0lORyBTVUJKJyB9LFxuICAgICAgeyB0ZXh0OiAnKHRoYXQgaGlzdG9yaWFucyBkaXNjb3ZlcmVkIGluc2lkZSB0aGUgbW9uYXN0ZXJ5IHZhdWx0cyknLCByb2xlOiAncGhyYXNlJywgdGFnOiAnUkVMIENMQVVTRScgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAnZGV0YWlsZWQgbWFyZ2luYWxpYSBpbiB0d28gbGFuZ3VhZ2VzLicsIHJvbGU6ICdwbGFpbicgfSxcbiAgICBdLFxuICAgIG9wdGlvbnM6IFsnY29udGFpbnMnLCAnY29udGFpbicsICdhcmUgY29udGFpbmluZycsICdoYXZlIGNvbnRhaW5lZCddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ1N0cmlwIG91dCB0aGUgcmVsYXRpdmUgY2xhdXNlOiBzaW5ndWxhciBzdWJqZWN0IFwibWFudXNjcmlwdFwiIHRha2VzIHNpbmd1bGFyIFwiY29udGFpbnNcIi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZy0xMScsXG4gICAgY2F0ZWdvcnk6ICdhZ3JlZW1lbnQnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdTdWJqZWN0LVZlcmIgQWdyZWVtZW50JyxcbiAgICBzY2FuSGludDogJ1NjYW46IFwiQSBudW1iZXIgb2ZcIiA9IFBsdXJhbCEnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdBIG51bWJlcicsIHJvbGU6ICdzdWJqZWN0JywgdGFnOiAnUExVUkFMIElESU9NJyB9LFxuICAgICAgeyB0ZXh0OiAnKG9mIGluZGVwZW5kZW50IHRyYW5zaXQgc3R1ZGllcyknLCByb2xlOiAncGhyYXNlJywgdGFnOiAnUFJFUCBQSFJBU0UnIH0sXG4gICAgICB7IHRleHQ6ICdfX18nLCByb2xlOiAnc2xvdCcgfSxcbiAgICAgIHsgdGV4dDogJ2RlZGljYXRlZCBidXMgbGFuZXMgcmVkdWNlIGRvd250b3duIGNvbmdlc3Rpb24uJywgcm9sZTogJ3BsYWluJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWydzaG93JywgJ3Nob3dzJywgJ2hhcyBzaG93bicsICdpcyBzaG93aW5nJ10sXG4gICAgY29ycmVjdEluZGV4OiAwLFxuICAgIHJ1bGVTdW1tYXJ5OiAnXCJBIG51bWJlciBvZlwiIG1lYW5zIFwic2V2ZXJhbFwiIGFuZCB0YWtlcyBhIHBsdXJhbCB2ZXJiIChcInNob3dcIikuJyxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIDQuIFBST05PVU5TICYgTU9ESUZJRVJTICgxMSBxdWVzdGlvbnMpXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAncG0tMDEnLFxuICAgIGNhdGVnb3J5OiAncHJvbm91bnNfbW9kaWZpZXJzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUHJvbm91bnMgJiBNb2RpZmllcnMnLFxuICAgIHNjYW5IaW50OiAnU2NhbjogUG9zc2Vzc2l2ZSAoXCJpdHNcIikgdnMuIENvbnRyYWN0aW9uIChcIml0XFwnc1wiKSEnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdUaGUgb2JzZXJ2YXRvcnkgYWRqdXN0ZWQnLCByb2xlOiAnY2xhdXNlJywgdGFnOiAnU0lORyBTVUJKJyB9LFxuICAgICAgeyB0ZXh0OiAnX19fJywgcm9sZTogJ3Nsb3QnIH0sXG4gICAgICB7IHRleHQ6ICdwcmltYXJ5IG1pcnJvciB0byBjb21wZW5zYXRlIGZvciBhdG1vc3BoZXJpYyBkaXN0b3J0aW9uLicsIHJvbGU6ICdwbGFpbicgfSxcbiAgICBdLFxuICAgIG9wdGlvbnM6IFsnaXRzJywgXCJpdCdzXCIsIFwiaXRzJ1wiLCAndGhlaXInXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdcIml0c1wiID0gcG9zc2Vzc2l2ZSAoYmVsb25ncyB0byB0aGUgb2JzZXJ2YXRvcnkpOyBcIml0XFwnc1wiID0gXCJpdCBpc1wiOyBcIml0c1xcJ1wiIGlzIG5ldmVyIGEgd29yZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwbS0wMicsXG4gICAgY2F0ZWdvcnk6ICdwcm9ub3Vuc19tb2RpZmllcnMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdQcm9ub3VucyAmIE1vZGlmaWVycycsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBQb3NzZXNzaXZlIChcInRoZWlyXCIpIHZzLiBDb250cmFjdGlvbiAoXCJ0aGV5XFwncmVcIikhJyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnVGhlIGFyY2hpdGVjdHMgcHJlc2VudGVkJywgcm9sZTogJ2NsYXVzZScsIHRhZzogJ1BMVVJBTCBTVUJKJyB9LFxuICAgICAgeyB0ZXh0OiAnX19fJywgcm9sZTogJ3Nsb3QnIH0sXG4gICAgICB7IHRleHQ6ICdzb2xhci1jYW5vcHkgcHJvcG9zYWwgdG8gdGhlIHpvbmluZyBib2FyZC4nLCByb2xlOiAncGxhaW4nIH0sXG4gICAgXSxcbiAgICBvcHRpb25zOiBbJ3RoZWlyJywgXCJ0aGV5J3JlXCIsICd0aGVyZScsICdpdHMnXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdcInRoZWlyXCIgc2hvd3MgcG9zc2Vzc2lvbiBmb3IgcGx1cmFsIFwiYXJjaGl0ZWN0c1wiIChcInRoZXlcXCdyZVwiID0gdGhleSBhcmU7IFwidGhlcmVcIiA9IHBsYWNlKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwbS0wMycsXG4gICAgY2F0ZWdvcnk6ICdwcm9ub3Vuc19tb2RpZmllcnMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdQcm9ub3VucyAmIE1vZGlmaWVycycsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBQb3NzZXNzaXZlIChcIndob3NlXCIpIHZzLiBDb250cmFjdGlvbiAoXCJ3aG9cXCdzXCIpIScsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ1RoZSBjaGVtaXN0Jywgcm9sZTogJ3N1YmplY3QnLCB0YWc6ICdOT1VOJyB9LFxuICAgICAgeyB0ZXh0OiAnX19fJywgcm9sZTogJ3Nsb3QnIH0sXG4gICAgICB7IHRleHQ6ICdjYXRhbHlzdCBjdXQgc3ludGhlc2lzIHRpbWUgaW4gaGFsZiB3b24gdGhlIGZlbGxvd3NoaXAuJywgcm9sZTogJ3BsYWluJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWyd3aG9zZScsIFwid2hvJ3NcIiwgJ3dob20nLCAnd2hpY2gnXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdcIndob3NlXCIgaXMgcG9zc2Vzc2l2ZSAodGhlIGNoZW1pc3RcXCdzIGNhdGFseXN0KTsgXCJ3aG9cXCdzXCIgbWVhbnMgXCJ3aG8gaXNcIiBvciBcIndobyBoYXNcIi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwbS0wNCcsXG4gICAgY2F0ZWdvcnk6ICdwcm9ub3Vuc19tb2RpZmllcnMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdQcm9ub3VucyAmIE1vZGlmaWVycycsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBEYW5nbGluZyBNb2RpZmllciEgV2hvIGlzIFwiV29ya2luZyB0aHJvdWdoIHRoZSBuaWdodFwiPycsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ1dvcmtpbmcgdGhyb3VnaCB0aGUgbmlnaHQgdG8gcmVwYWlyIHRoZSByZWxheSwnLCByb2xlOiAnbW9kaWZpZXInLCB0YWc6ICdNT0RJRklFUicgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAncmVzdG9yZWQgZnVsbCBzaWduYWwgYmVmb3JlIHN1bnJpc2UuJywgcm9sZTogJ3BsYWluJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWyd0aGUgdGVjaG5pY2lhbnMnLCAndGhlIHRlbGVtZXRyeSBkaXNoJywgJ3RoZSBzaWduYWwgdG93ZXInLCAndGhlIGJhY2t1cCBnZW5lcmF0b3InXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdUaGUgc3ViamVjdCBpbW1lZGlhdGVseSBhZnRlciBhbiBvcGVuaW5nIG1vZGlmaWVyIG11c3QgcGVyZm9ybSB0aGF0IGFjdGlvbiAoXCJ0aGUgdGVjaG5pY2lhbnNcIikuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncG0tMDUnLFxuICAgIGNhdGVnb3J5OiAncHJvbm91bnNfbW9kaWZpZXJzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUHJvbm91bnMgJiBNb2RpZmllcnMnLFxuICAgIHNjYW5IaW50OiAnU2NhbjogRGFuZ2xpbmcgTW9kaWZpZXIhIFdoYXQgd2FzIFwiQ2FydmVkIGZyb20gYSBzaW5nbGUgY2VkYXIgdHJ1bmtcIj8nLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdDYXJ2ZWQgZnJvbSBhIHNpbmdsZSBjZWRhciB0cnVuaywnLCByb2xlOiAnbW9kaWZpZXInLCB0YWc6ICdNT0RJRklFUicgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAnaGFzIHN0b29kIGluIHRoZSBtdXNldW0gYXRyaXVtIHNpbmNlIDE5NjIuJywgcm9sZTogJ3BsYWluJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWyd0aGUgY2VyZW1vbmlhbCBjYW5vZScsICd0aGUgbXVzZXVtIGN1cmF0b3InLCAndmlzaXRvcnMgYWRtaXJpbmcgaXQnLCAndGhlIGNvYXN0YWwgZXhwZWRpdGlvbiddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ01vZGlmaWVyIHRhcmdldCBydWxlOiBcInRoZSBjZXJlbW9uaWFsIGNhbm9lXCIgaXMgd2hhdCB3YXMgY2FydmVkIGZyb20gY2VkYXIsIG5vdCB0aGUgY3VyYXRvciBvciB2aXNpdG9ycy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwbS0wNicsXG4gICAgY2F0ZWdvcnk6ICdwcm9ub3Vuc19tb2RpZmllcnMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdQcm9ub3VucyAmIE1vZGlmaWVycycsXG4gICAgc2NhbkhpbnQ6ICdTY2FuOiBQbHVyYWwgUG9zc2Vzc2l2ZSB2cy4gUGxhaW4gUGx1cmFsIScsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ0FmdGVyIHJldmlld2luZyB0aGUnLCByb2xlOiAncGxhaW4nIH0sXG4gICAgICB7IHRleHQ6ICdfX18nLCByb2xlOiAnc2xvdCcgfSxcbiAgICAgIHsgdGV4dDogJ2ZpZWxkIGxvZ3MsIHRoZSBlZGl0b3IgdmVyaWZpZWQgZXZlcnkgbGF0aXR1ZGUgY29vcmRpbmF0ZS4nLCByb2xlOiAncGxhaW4nIH0sXG4gICAgXSxcbiAgICBvcHRpb25zOiBbXCJyZXNlYXJjaGVycydcIiwgJ3Jlc2VhcmNoZXJzJywgXCJyZXNlYXJjaGVyJ3NcIiwgJ3Jlc2VhcmNoZXInXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdMb2dzIGJlbG9uZ2luZyB0byBtdWx0aXBsZSByZXNlYXJjaGVycyAtPiBwbHVyYWwgcG9zc2Vzc2l2ZSBcInJlc2VhcmNoZXJzXFwnXCIgKGFwb3N0cm9waGUgYWZ0ZXIgcykuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncG0tMDcnLFxuICAgIGNhdGVnb3J5OiAncHJvbm91bnNfbW9kaWZpZXJzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUHJvbm91bnMgJiBNb2RpZmllcnMnLFxuICAgIHNjYW5IaW50OiAnU2NhbjogQ29udHJhY3Rpb24gKFwiaXRcXCdzXCIpIHZzLiBQb3NzZXNzaXZlIChcIml0c1wiKSEnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdCZWNhdXNlIHRoZSBnbGFjaWVyIHJldHJlYXRzIGZhc3RlciBlYWNoIHN1bW1lciwnLCByb2xlOiAnbW9kaWZpZXInLCB0YWc6ICdERVAnIH0sXG4gICAgICB7IHRleHQ6ICdfX18nLCByb2xlOiAnc2xvdCcgfSxcbiAgICAgIHsgdGV4dDogJ2Vzc2VudGlhbCB0byB1cGRhdGUgdGhlIHdhdGVyc2hlZCBmb3JlY2FzdCBhbm51YWxseS4nLCByb2xlOiAnY2xhdXNlJywgdGFnOiAnSU5EJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogW1wiaXQnc1wiLCAnaXRzJywgXCJpdHMnXCIsICd0aGVpciddLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ1Rlc3QgXCJpdCBpcyBlc3NlbnRpYWxcIiAtPiBjb250cmFjdGlvbiBcIml0XFwnc1wiIGlzIHJlcXVpcmVkLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BtLTA4JyxcbiAgICBjYXRlZ29yeTogJ3Byb25vdW5zX21vZGlmaWVycycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1Byb25vdW5zICYgTW9kaWZpZXJzJyxcbiAgICBzY2FuSGludDogJ1NjYW46IFByb25vdW4tQW50ZWNlZGVudCBBZ3JlZW1lbnQgKFNpbmd1bGFyIE9yZ2FuaXphdGlvbikhJyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnVGhlIHN5bXBob255IG9yY2hlc3RyYSB1bnZlaWxlZCcsIHJvbGU6ICdjbGF1c2UnLCB0YWc6ICdTSU5HIFNVQkonIH0sXG4gICAgICB7IHRleHQ6ICdfX18nLCByb2xlOiAnc2xvdCcgfSxcbiAgICAgIHsgdGV4dDogJ2F1dHVtbiByZXBlcnRvaXJlIGR1cmluZyBhIGxpdmVzdHJlYW1lZCBnYWxhLicsIHJvbGU6ICdwbGFpbicgfSxcbiAgICBdLFxuICAgIG9wdGlvbnM6IFsnaXRzJywgJ3RoZWlyJywgXCJpdCdzXCIsIFwidGhleSdyZVwiXSxcbiAgICBjb3JyZWN0SW5kZXg6IDAsXG4gICAgcnVsZVN1bW1hcnk6ICdBIHNpbmd1bGFyIGNvbGxlY3RpdmUgb3JnYW5pemF0aW9uIChcIm9yY2hlc3RyYVwiKSB0YWtlcyB0aGUgc2luZ3VsYXIgcG9zc2Vzc2l2ZSBwcm9ub3VuIFwiaXRzXCIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncG0tMDknLFxuICAgIGNhdGVnb3J5OiAncHJvbm91bnNfbW9kaWZpZXJzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUHJvbm91bnMgJiBNb2RpZmllcnMnLFxuICAgIHNjYW5IaW50OiAnU2NhbjogRGFuZ2xpbmcgTW9kaWZpZXIhIFdoYXQgd2FzIFwiUHVibGlzaGVkIGluIDE5MjVcIj8nLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdQdWJsaXNoZWQgaW4gMTkyNSB0byB3aWRlc3ByZWFkIGFjY2xhaW0sJywgcm9sZTogJ21vZGlmaWVyJywgdGFnOiAnTU9ESUZJRVInIH0sXG4gICAgICB7IHRleHQ6ICdfX18nLCByb2xlOiAnc2xvdCcgfSxcbiAgICAgIHsgdGV4dDogJ3JlZGVmaW5lZCBob3cgYXN0cm9ub21lcnMgY2xhc3NpZmllZCBzcGlyYWwgZ2FsYXhpZXMuJywgcm9sZTogJ3BsYWluJyB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogWyd0aGUgbW9ub2dyYXBoJywgJ3RoZSBhdXRob3JcdTIwMTlzIGNhcmVlcicsICdyZWFkZXJzIGFjcm9zcyBFdXJvcGUnLCAndGhlIG9ic2VydmF0b3J5IHN0YWZmJ10sXG4gICAgY29ycmVjdEluZGV4OiAwLFxuICAgIHJ1bGVTdW1tYXJ5OiAnVGhlIG5vdW4gcmlnaHQgYWZ0ZXIgdGhlIGNvbW1hIG11c3QgYmUgd2hhdCB3YXMgcHVibGlzaGVkIC0+IFwidGhlIG1vbm9ncmFwaFwiLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BtLTEwJyxcbiAgICBjYXRlZ29yeTogJ3Byb25vdW5zX21vZGlmaWVycycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1Byb25vdW5zICYgTW9kaWZpZXJzJyxcbiAgICBzY2FuSGludDogJ1NjYW46IFNpbmd1bGFyIE5vdW4gUG9zc2Vzc2l2ZSB2cy4gUGxhaW4gUGx1cmFsIScsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ1RoZScsIHJvbGU6ICdwbGFpbicgfSxcbiAgICAgIHsgdGV4dDogJ19fXycsIHJvbGU6ICdzbG90JyB9LFxuICAgICAgeyB0ZXh0OiAnYmlvbHVtaW5lc2NlbnQgZ2xvdyBhdHRyYWN0cyBwcmV5IGluIHRoZSBtaWRuaWdodCB6b25lLicsIHJvbGU6ICdwbGFpbicgfSxcbiAgICBdLFxuICAgIG9wdGlvbnM6IFtcImFuZ2xlcmZpc2gnc1wiLCAnYW5nbGVyZmlzaCcsIFwiYW5nbGVyZmlzaGVzJ1wiLCAnYW5nbGVyZmlzaGVzJ10sXG4gICAgY29ycmVjdEluZGV4OiAwLFxuICAgIHJ1bGVTdW1tYXJ5OiAnVGhlIGdsb3cgYmVsb25naW5nIHRvIHRoZSBzaW5ndWxhciBhbmdsZXJmaXNoIHRha2VzIHNpbmd1bGFyIHBvc3Nlc3NpdmUgXCJhbmdsZXJmaXNoXFwnc1wiLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BtLTExJyxcbiAgICBjYXRlZ29yeTogJ3Byb25vdW5zX21vZGlmaWVycycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1Byb25vdW5zICYgTW9kaWZpZXJzJyxcbiAgICBzY2FuSGludDogJ1NjYW46IENvbnRyYWN0aW9uIChcInRoZXlcXCdyZVwiKSB2cy4gUG9zc2Vzc2l2ZSAoXCJ0aGVpclwiKSEnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHRleHQ6ICdPbmNlIHRoZSBjZXJhbWljIHRpbGVzIGNvb2wgaW4gdGhlIGtpbG4sJywgcm9sZTogJ21vZGlmaWVyJywgdGFnOiAnREVQJyB9LFxuICAgICAgeyB0ZXh0OiAnX19fJywgcm9sZTogJ3Nsb3QnIH0sXG4gICAgICB7IHRleHQ6ICdpbnNwZWN0ZWQgdW5kZXIgcG9sYXJpemVkIGxpZ2h0IGZvciBoYWlybGluZSBmcmFjdHVyZXMuJywgcm9sZTogJ2NsYXVzZScsIHRhZzogJ0lORCcgfSxcbiAgICBdLFxuICAgIG9wdGlvbnM6IFtcInRoZXkncmVcIiwgJ3RoZWlyJywgJ3RoZXJlJywgXCJpdCdzXCJdLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBydWxlU3VtbWFyeTogJ1Rlc3QgXCJ0aGV5IGFyZSBpbnNwZWN0ZWRcIiAtPiBjb250cmFjdGlvbiBcInRoZXlcXCdyZVwiIGlzIHJlcXVpcmVkLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBRVUVTVElPTl9CQU5LIH0gZnJvbSAnLi9xdWVzdGlvbnMnO1xuaW1wb3J0IHR5cGUgeyBTb3VuZENvbnRyb2xsZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgQ29udmV5b3JTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0NvbnZleW9yU2NlbmUnO1xuaW1wb3J0IHR5cGUgeyBFeGFtSFVEIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVNb2RlLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgR3JhbW1hclF1ZXN0aW9uLFxuICBNaXNzZWRJdGVtLFxuICBTYXZlRGF0YSxcbiAgU2NyZWVuU3RhdGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdzeW50YXhfZ2F0ZV9yZWNvcmRzX3YxJztcbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJlc3RTY29yZTogMCxcbiAgYmVzdFN0cmVhazogMCxcbiAgdG90YWxDbGVhcmVkOiAwLFxufTtcblxuZXhwb3J0IGNsYXNzIEdhbWVDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBtb2RlOiBHYW1lTW9kZSA9ICdzdGFuZGFyZCc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbXVsdGlwbGllciA9IDE7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBiZXN0U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBzaGllbGRzID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgbWF4TGl2ZXMgPSAzO1xuICBwcml2YXRlIHdhdmUgPSAxO1xuICBwcml2YXRlIGNsZWFyZWQgPSAwO1xuICBwcml2YXRlIGF0dGVtcHRlZCA9IDA7XG5cbiAgcHJpdmF0ZSBiZWx0UHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIGNhcmREdXJhdGlvbiA9IDEyLjA7XG4gIHByaXZhdGUgdHJhbnNpdGlvbkRlbGF5ID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50UXVlc3Rpb246IEdyYW1tYXJRdWVzdGlvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGN1cnJlbnRPcHRpb25PcmRlcjogbnVtYmVyW10gPSBbXTtcbiAgcHJpdmF0ZSBkZWNrOiBHcmFtbWFyUXVlc3Rpb25bXSA9IFtdO1xuICBwcml2YXRlIG1pc3NlZEl0ZW1zOiBNaXNzZWRJdGVtW10gPSBbXTtcblxuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIHByaXZhdGUgbGFzdEdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICBwcml2YXRlIHJlYWRvbmx5IHNjZW5lOiBDb252ZXlvclNjZW5lO1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZDogRXhhbUhVRDtcbiAgcHJpdmF0ZSByZWFkb25seSBzb3VuZDogU291bmRDb250cm9sbGVyO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBDb252ZXlvclNjZW5lLCBodWQ6IEV4YW1IVUQsIHNvdW5kOiBTb3VuZENvbnRyb2xsZXIpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5odWQgPSBodWQ7XG4gICAgdGhpcy5zb3VuZCA9IHNvdW5kO1xuXG4gICAgdGhpcy5iaW5kS2V5Ym9hcmQoKTtcbiAgICB0aGlzLmh5ZHJhdGVTYXZlKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXc/LmJlc3RTY29yZSkgPyBNYXRoLm1heCgwLCByYXcuYmVzdFNjb3JlISkgOiAwLFxuICAgICAgYmVzdFN0cmVhazogTnVtYmVyLmlzRmluaXRlKHJhdz8uYmVzdFN0cmVhaykgPyBNYXRoLm1heCgwLCByYXcuYmVzdFN0cmVhayEpIDogMCxcbiAgICAgIHRvdGFsQ2xlYXJlZDogTnVtYmVyLmlzRmluaXRlKHJhdz8udG90YWxDbGVhcmVkKSA/IE1hdGgubWF4KDAsIHJhdy50b3RhbENsZWFyZWQhKSA6IDAsXG4gICAgfTtcbiAgICB0aGlzLmh1ZC51cGRhdGVSZWNvcmRzKHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlLCB0aGlzLnNhdmVEYXRhLmJlc3RTdHJlYWspO1xuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIFtTQVZFX0tFWV06IHtcbiAgICAgICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgICAgIGJlc3RTdHJlYWs6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFN0cmVhaywgdGhpcy5iZXN0U3RyZWFrKSxcbiAgICAgICAgICB0b3RhbENsZWFyZWQ6IHRoaXMuc2F2ZURhdGEudG90YWxDbGVhcmVkLFxuICAgICAgICB9LFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0UmVjb3JkcygpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0OiBTYXZlRGF0YSA9IHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIGJlc3RTdHJlYWs6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFN0cmVhaywgdGhpcy5iZXN0U3RyZWFrKSxcbiAgICAgIHRvdGFsQ2xlYXJlZDogdGhpcy5zYXZlRGF0YS50b3RhbENsZWFyZWQsXG4gICAgfTtcbiAgICB0aGlzLnNhdmVEYXRhID0gbmV4dDtcbiAgICB0aGlzLmh1ZC51cGRhdGVSZWNvcmRzKG5leHQuYmVzdFNjb3JlLCBuZXh0LmJlc3RTdHJlYWspO1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCBuZXh0KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnJlcGVhdCkgcmV0dXJuO1xuICAgICAgY29uc3Qga2V5ID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcblxuICAgICAgaWYgKGtleSA9PT0gJ20nKSB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuaHVkLnNldE11dGVWaXN1YWwobXV0ZWQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoa2V5ID09PSAnZW50ZXInIHx8IGtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKHRoaXMubW9kZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInICYmIChrZXkgPT09ICdlbnRlcicgfHwga2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUodGhpcy5tb2RlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgICBjb25zdCBkaXJlY3RNYXA6IFJlY29yZDxzdHJpbmcsIG51bWJlcj4gPSB7XG4gICAgICAgICcxJzogMCxcbiAgICAgICAgYTogMCxcbiAgICAgICAgJzInOiAxLFxuICAgICAgICBzOiAxLFxuICAgICAgICAnMyc6IDIsXG4gICAgICAgIGQ6IDIsXG4gICAgICAgICc0JzogMyxcbiAgICAgICAgZjogMyxcbiAgICAgIH07XG5cbiAgICAgIGlmIChrZXkgaW4gZGlyZWN0TWFwKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zZWxlY3RHYXRlKGRpcmVjdE1hcFtrZXldKTtcbiAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnYXJyb3dsZWZ0Jykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuaHVkLnNldEZvY3VzZWRHYXRlKHRoaXMuaHVkLmdldEZvY3VzZWRHYXRlSW5kZXgoKSAtIDEpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdhcnJvd3JpZ2h0Jykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuaHVkLnNldEZvY3VzZWRHYXRlKHRoaXMuaHVkLmdldEZvY3VzZWRHYXRlSW5kZXgoKSArIDEpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdlbnRlcicgfHwga2V5ID09PSAnICcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNlbGVjdEdhdGUodGhpcy5odWQuZ2V0Rm9jdXNlZEdhdGVJbmRleCgpKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIC8vIE1hcCBBL0IvWC9ZIChidXR0b25zIDAuLjMpIHRvIGdhdGVzIDAuLjNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgcHJlc3NlZCA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbaV0/LnByZXNzZWQpO1xuICAgICAgaWYgKHByZXNzZWQgJiYgIXRoaXMubGFzdEdhbWVwYWRCdXR0b25zW2ldKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0R2F0ZShpKTtcbiAgICAgIH1cbiAgICAgIHRoaXMubGFzdEdhbWVwYWRCdXR0b25zW2ldID0gcHJlc3NlZDtcbiAgICB9XG4gIH1cblxuICBzdGFydEdhbWUobW9kZTogR2FtZU1vZGUgPSAnc3RhbmRhcmQnKTogdm9pZCB7XG4gICAgdGhpcy5tb2RlID0gbW9kZTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5tdWx0aXBsaWVyID0gMTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLnNoaWVsZHMgPSAwO1xuICAgIHRoaXMubWF4TGl2ZXMgPSBtb2RlID09PSAnc3BlZWQnID8gMiA6IDM7XG4gICAgdGhpcy5saXZlcyA9IHRoaXMubWF4TGl2ZXM7XG4gICAgdGhpcy53YXZlID0gMTtcbiAgICB0aGlzLmNsZWFyZWQgPSAwO1xuICAgIHRoaXMuYXR0ZW1wdGVkID0gMDtcbiAgICB0aGlzLm1pc3NlZEl0ZW1zID0gW107XG4gICAgdGhpcy50cmFuc2l0aW9uRGVsYXkgPSAwO1xuXG4gICAgdGhpcy5yZWZpbGxEZWNrKCk7XG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG5cbiAgICB0aGlzLmh1ZC5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICB0aGlzLmh1ZC51cGRhdGVTdGF0cyh0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHRoaXMuc3Bhd25OZXh0Q2FyZCgpO1xuICB9XG5cbiAgcGF1c2UoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICB9XG5cbiAgcmVzdW1lKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIHJlZmlsbERlY2soKTogdm9pZCB7XG4gICAgY29uc3QgY29weSA9IFsuLi5RVUVTVElPTl9CQU5LXTtcbiAgICBmb3IgKGxldCBpID0gY29weS5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICBbY29weVtpXSwgY29weVtqXV0gPSBbY29weVtqXSwgY29weVtpXV07XG4gICAgfVxuICAgIHRoaXMuZGVjayA9IGNvcHk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVDYXJkRHVyYXRpb24oKTogbnVtYmVyIHtcbiAgICBjb25zdCBiYXNlID0gdGhpcy5tb2RlID09PSAnc3BlZWQnID8gOC44IDogMTMuMDtcbiAgICBjb25zdCB3YXZlUmVkdWN0aW9uID0gKHRoaXMud2F2ZSAtIDEpICogKHRoaXMubW9kZSA9PT0gJ3NwZWVkJyA/IDAuNTUgOiAwLjcyKTtcbiAgICBjb25zdCBmbG9vciA9IHRoaXMubW9kZSA9PT0gJ3NwZWVkJyA/IDQuNCA6IDUuODtcbiAgICByZXR1cm4gTWF0aC5tYXgoZmxvb3IsIGJhc2UgLSB3YXZlUmVkdWN0aW9uKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25OZXh0Q2FyZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5kZWNrLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5yZWZpbGxEZWNrKCk7XG4gICAgfVxuICAgIGNvbnN0IHEgPSB0aGlzLmRlY2sucG9wKCkhO1xuICAgIHRoaXMuY3VycmVudFF1ZXN0aW9uID0gcTtcbiAgICB0aGlzLmJlbHRQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5jYXJkRHVyYXRpb24gPSB0aGlzLmNvbXB1dGVDYXJkRHVyYXRpb24oKTtcblxuICAgIC8vIFNodWZmbGUgb3B0aW9uIHByZXNlbnRhdGlvbiBvcmRlciB3aGlsZSBrZWVwaW5nIHRyYWNrIG9mIG9yaWdpbmFsIGluZGljZXNcbiAgICBjb25zdCBvcmRlciA9IHEub3B0aW9ucy5tYXAoKF8sIGkpID0+IGkpO1xuICAgIGZvciAobGV0IGkgPSBvcmRlci5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICBbb3JkZXJbaV0sIG9yZGVyW2pdXSA9IFtvcmRlcltqXSwgb3JkZXJbaV1dO1xuICAgIH1cbiAgICB0aGlzLmN1cnJlbnRPcHRpb25PcmRlciA9IG9yZGVyO1xuXG4gICAgdGhpcy5odWQucmVuZGVyUXVlc3Rpb24ocSwgb3JkZXIpO1xuICAgIHRoaXMuaHVkLnVwZGF0ZUJlbHRQb3NpdGlvbigwLCB0aGlzLnNjZW5lLmdldEdhdGVTY3JlZW5YKCkpO1xuICB9XG5cbiAgc2VsZWN0R2F0ZShidG5JbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQgfHwgdGhpcy50cmFuc2l0aW9uRGVsYXkgPiAwIHx8ICF0aGlzLmN1cnJlbnRRdWVzdGlvbikge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoYnRuSW5kZXggPCAwIHx8IGJ0bkluZGV4ID49IHRoaXMuY3VycmVudE9wdGlvbk9yZGVyLmxlbmd0aCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IGNob3Nlbk9yaWdJZHggPSB0aGlzLmN1cnJlbnRPcHRpb25PcmRlcltidG5JbmRleF07XG4gICAgY29uc3QgcSA9IHRoaXMuY3VycmVudFF1ZXN0aW9uO1xuICAgIGNvbnN0IGlzQ29ycmVjdCA9IGNob3Nlbk9yaWdJZHggPT09IHEuY29ycmVjdEluZGV4O1xuXG4gICAgdGhpcy5hdHRlbXB0ZWQgKz0gMTtcblxuICAgIGlmIChpc0NvcnJlY3QpIHtcbiAgICAgIHRoaXMuaGFuZGxlQ29ycmVjdChidG5JbmRleCwgcSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGFuZGxlTWlzdGFrZShidG5JbmRleCwgcSwgcS5vcHRpb25zW2Nob3Nlbk9yaWdJZHhdKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNvcnJlY3QoYnRuSW5kZXg6IG51bWJlciwgcTogR3JhbW1hclF1ZXN0aW9uKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhcmVkICs9IDE7XG4gICAgdGhpcy5zYXZlRGF0YS50b3RhbENsZWFyZWQgKz0gMTtcbiAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgIGlmICh0aGlzLnN0cmVhayA+IHRoaXMuYmVzdFN0cmVhaykge1xuICAgICAgdGhpcy5iZXN0U3RyZWFrID0gdGhpcy5zdHJlYWs7XG4gICAgfVxuXG4gICAgLy8gTXVsdGlwbGllciBzY2FsZXM6IDF4ICgwLTIpLCAyeCAoMy01KSwgM3ggKDYtOSksIDR4ICgxMCspXG4gICAgaWYgKHRoaXMuc3RyZWFrID49IDEwKSB0aGlzLm11bHRpcGxpZXIgPSA0O1xuICAgIGVsc2UgaWYgKHRoaXMuc3RyZWFrID49IDYpIHRoaXMubXVsdGlwbGllciA9IDM7XG4gICAgZWxzZSBpZiAodGhpcy5zdHJlYWsgPj0gMykgdGhpcy5tdWx0aXBsaWVyID0gMjtcbiAgICBlbHNlIHRoaXMubXVsdGlwbGllciA9IDE7XG5cbiAgICAvLyBBd2FyZCBwcm90ZWN0aXZlIFNoaWVsZCBldmVyeSA1IGNvbnNlY3V0aXZlIGNsZWFycyAobWF4IDIpXG4gICAgbGV0IGdhaW5lZFNoaWVsZCA9IGZhbHNlO1xuICAgIGlmICh0aGlzLnN0cmVhayA+IDAgJiYgdGhpcy5zdHJlYWsgJSA1ID09PSAwICYmIHRoaXMuc2hpZWxkcyA8IDIpIHtcbiAgICAgIHRoaXMuc2hpZWxkcyArPSAxO1xuICAgICAgZ2FpbmVkU2hpZWxkID0gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBTcGVlZCBib251cyArIG1vZGUgYm9udXNcbiAgICBjb25zdCBzcGVlZFJlbWFpbmluZyA9IE1hdGgubWF4KDAsIDEgLSB0aGlzLmJlbHRQcm9ncmVzcyk7XG4gICAgY29uc3QgbW9kZUZhY3RvciA9IHRoaXMubW9kZSA9PT0gJ3NwZWVkJyA/IDEuNSA6IDEuMDtcbiAgICBjb25zdCBwb2ludHMgPSBNYXRoLnJvdW5kKCgxMDAgKyBzcGVlZFJlbWFpbmluZyAqIDY1KSAqIHRoaXMubXVsdGlwbGllciAqIG1vZGVGYWN0b3IpO1xuICAgIHRoaXMuc2NvcmUgKz0gcG9pbnRzO1xuXG4gICAgLy8gQWR2YW5jZSB3YXZlIGV2ZXJ5IDUgY2xlYXJlZCBnYXRlc1xuICAgIHRoaXMud2F2ZSA9IDEgKyBNYXRoLmZsb29yKHRoaXMuY2xlYXJlZCAvIDUpO1xuXG4gICAgdGhpcy5odWQuZmxhc2hHYXRlUmVzdWx0KGJ0bkluZGV4LCB0cnVlLCBxLm9wdGlvbnNbcS5jb3JyZWN0SW5kZXhdKTtcbiAgICB0aGlzLnNjZW5lLnRyaWdnZXJHYXRlQ2xlYXIodGhpcy5zdHJlYWspO1xuICAgIHRoaXMuc291bmQucGxheVBhc3ModGhpcy5zdHJlYWspO1xuXG4gICAgaWYgKGdhaW5lZFNoaWVsZCkge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U2hpZWxkR2FpbigpO1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KGBTSElFTEQgQ0hBUkdFRCEgKyR7cG9pbnRzfSBwdHMgXHUwMEI3ICR7dGhpcy5zdHJlYWt9IFN0cmVha2AsICdzaGllbGQnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KGBHQVRFIENMRUFSRUQgKyR7cG9pbnRzfSBwdHMgKCR7dGhpcy5tdWx0aXBsaWVyfXgpYCwgJ29rJyk7XG4gICAgfVxuXG4gICAgdGhpcy5odWQudXBkYXRlU3RhdHModGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICB0aGlzLnRyYW5zaXRpb25EZWxheSA9IDAuMjQ7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZU1pc3Rha2UoYnRuSW5kZXg6IG51bWJlciwgcTogR3JhbW1hclF1ZXN0aW9uLCBjaG9zZW5MYWJlbDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgcHJldmlldyA9IHEuc2VnbWVudHNcbiAgICAgIC5tYXAoKHMpID0+IChzLnJvbGUgPT09ICdzbG90JyA/IGBbJHtxLm9wdGlvbnNbcS5jb3JyZWN0SW5kZXhdfV1gIDogcy50ZXh0KSlcbiAgICAgIC5qb2luKCcgJyk7XG5cbiAgICB0aGlzLm1pc3NlZEl0ZW1zLnB1c2goe1xuICAgICAgcXVlc3Rpb25JZDogcS5pZCxcbiAgICAgIGNhdGVnb3J5TGFiZWw6IHEuY2F0ZWdvcnlMYWJlbCxcbiAgICAgIGNob3NlbjogY2hvc2VuTGFiZWwsXG4gICAgICBjb3JyZWN0OiBxLm9wdGlvbnNbcS5jb3JyZWN0SW5kZXhdLFxuICAgICAgcnVsZVN1bW1hcnk6IHEucnVsZVN1bW1hcnksXG4gICAgICBzZW50ZW5jZVByZXZpZXc6IHByZXZpZXcsXG4gICAgfSk7XG5cbiAgICBpZiAoYnRuSW5kZXggPj0gMCkge1xuICAgICAgdGhpcy5odWQuZmxhc2hHYXRlUmVzdWx0KGJ0bkluZGV4LCBmYWxzZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2hpZWxkcyA+IDApIHtcbiAgICAgIC8vIFByb3RlY3RpdmUgU2hpZWxkIGFic29yYnMgdGhlIG1pc3Rha2Ugd2l0aG91dCBsb3Npbmcgc3RyZWFrIG9yIGxpZmUhXG4gICAgICB0aGlzLnNoaWVsZHMgLT0gMTtcbiAgICAgIHRoaXMuc2NlbmUudHJpZ2dlclNoaWVsZEFic29yYigpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U2hpZWxkQWJzb3JiKCk7XG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoYFNISUVMRCBBQlNPUkJFRCEgUnVsZTogJHtxLnJ1bGVTdW1tYXJ5fWAsICdzaGllbGQnKTtcbiAgICAgIHRoaXMuaHVkLnVwZGF0ZVN0YXRzKHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgICB0aGlzLnRyYW5zaXRpb25EZWxheSA9IDAuNDI7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU3RhbmRhcmQgbWlzczogcmVzZXQgc3RyZWFrL211bHRpcGxpZXIgYW5kIGxvc2UgMSBpbnRlZ3JpdHlcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5tdWx0aXBsaWVyID0gMTtcbiAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuXG4gICAgdGhpcy5zY2VuZS50cmlnZ2VyR2F0ZUVycm9yKCk7XG4gICAgdGhpcy5zb3VuZC5wbGF5RXJyb3IoKTtcbiAgICB0aGlzLmh1ZC5zaG93VG9hc3QoYFJVTEU6ICR7cS5ydWxlU3VtbWFyeX1gLCAnZXJyJyk7XG4gICAgdGhpcy5odWQudXBkYXRlU3RhdHModGhpcy5nZXRTbmFwc2hvdCgpKTtcblxuICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgIHRoaXMuZW5kU2hpZnQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50cmFuc2l0aW9uRGVsYXkgPSAwLjQ1O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW5kU2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuY3VycmVudFF1ZXN0aW9uID0gbnVsbDtcbiAgICB0aGlzLnNvdW5kLnBsYXlHYW1lT3ZlcigpO1xuICAgIHRoaXMucGVyc2lzdFJlY29yZHMoKTtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgIHRoaXMuaHVkLnNldFNjcmVlbignZ2FtZW92ZXInKTtcbiAgICB0aGlzLmh1ZC5yZW5kZXJTdW1tYXJ5KHNuYXAsIHRoaXMubWlzc2VkSXRlbXMpO1xuICB9XG5cbiAgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy50cmFuc2l0aW9uRGVsYXkgPiAwKSB7XG4gICAgICB0aGlzLnRyYW5zaXRpb25EZWxheSAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnRyYW5zaXRpb25EZWxheSA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJhbnNpdGlvbkRlbGF5ID0gMDtcbiAgICAgICAgdGhpcy5zcGF3bk5leHRDYXJkKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmN1cnJlbnRRdWVzdGlvbikgcmV0dXJuO1xuXG4gICAgdGhpcy5iZWx0UHJvZ3Jlc3MgKz0gZHQgLyB0aGlzLmNhcmREdXJhdGlvbjtcbiAgICBpZiAodGhpcy5iZWx0UHJvZ3Jlc3MgPj0gMS4wKSB7XG4gICAgICB0aGlzLmJlbHRQcm9ncmVzcyA9IDEuMDtcbiAgICAgIHRoaXMuYXR0ZW1wdGVkICs9IDE7XG4gICAgICB0aGlzLmhhbmRsZU1pc3Rha2UoLTEsIHRoaXMuY3VycmVudFF1ZXN0aW9uLCAnVGltZWQgT3V0Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5odWQudXBkYXRlQmVsdFBvc2l0aW9uKHRoaXMuYmVsdFByb2dyZXNzLCB0aGlzLnNjZW5lLmdldEdhdGVTY3JlZW5YKCkpO1xuICB9XG5cbiAgZ2V0QmVsdFNwZWVkUHgoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIDQyO1xuICAgIGNvbnN0IGJhc2UgPSB0aGlzLm1vZGUgPT09ICdzcGVlZCcgPyAxNDUgOiA5NTtcbiAgICByZXR1cm4gYmFzZSArICh0aGlzLndhdmUgLSAxKSAqIDE2O1xuICB9XG5cbiAgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGFjY3VyYWN5ID1cbiAgICAgIHRoaXMuYXR0ZW1wdGVkID4gMCA/IE1hdGgucm91bmQoKHRoaXMuY2xlYXJlZCAvIHRoaXMuYXR0ZW1wdGVkKSAqIDEwMCkgOiAxMDA7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBtb2RlOiB0aGlzLm1vZGUsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgbXVsdGlwbGllcjogdGhpcy5tdWx0aXBsaWVyLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIHNoaWVsZHM6IHRoaXMuc2hpZWxkcyxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgbWF4TGl2ZXM6IHRoaXMubWF4TGl2ZXMsXG4gICAgICB3YXZlOiB0aGlzLndhdmUsXG4gICAgICBjbGVhcmVkOiB0aGlzLmNsZWFyZWQsXG4gICAgICBhdHRlbXB0ZWQ6IHRoaXMuYXR0ZW1wdGVkLFxuICAgICAgYWNjdXJhY3ksXG4gICAgICBiZWx0UHJvZ3Jlc3M6IE1hdGgucm91bmQodGhpcy5iZWx0UHJvZ3Jlc3MgKiAxMDAwKSAvIDEwMDAsXG4gICAgICBjdXJyZW50UXVlc3Rpb25JZDogdGhpcy5jdXJyZW50UXVlc3Rpb24/LmlkID8/IG51bGwsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmJlbHRQcm9ncmVzcyAqIDEwMDApLFxuICAgICAgICB5OiAwLFxuICAgICAgICBzaGllbGRlZDogdGhpcy5zaGllbGRzID4gMCxcbiAgICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1CO0FBV1osTUFBTSxnQkFBTixjQUE0QixjQUFBQyxRQUFPLE1BQU07QUFBQSxJQUN0QztBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNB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QUFBQSxRQUM5QztBQUFBLFFBQ0EsSUFBSSxTQUFTO0FBQ1gsaUJBQU8sWUFBWSxZQUFZLEVBQUUsVUFBVTtBQUFBLFFBQzdDO0FBQUEsUUFDQSxJQUFJLFlBQVk7QUFDZCxpQkFBTyxZQUFZLFlBQVksRUFBRSxXQUFXO0FBQUEsUUFDOUM7QUFBQSxRQUNBLFFBQVEsQ0FBQyxPQUFlO0FBQ3RCLHNCQUFZLEtBQUssRUFBRTtBQUFBLFFBQ3JCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsTUFBTTtBQUNKLFlBQUksWUFBWTtBQUFBLE1BQ2xCO0FBQUEsSUFDRjtBQUVBLFVBQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSztBQUFBLE1BQzNCLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULFVBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxPQUFPLENBQUMsS0FBSztBQUFBLElBQ2YsQ0FBQztBQUdELFNBQUssUUFBUSxpQkFBaUIsb0JBQW9CLENBQUMsT0FBTztBQUN4RCxTQUFHLGVBQWU7QUFDbEIsa0JBQVksTUFBTTtBQUFBLElBQ3BCLENBQUM7QUFDRCxTQUFLLFFBQVEsaUJBQWlCLHdCQUF3QixNQUFNO0FBQzFELGtCQUFZLE9BQU87QUFBQSxJQUNyQixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLFdBQVksWUFBWTtBQUFBLE1BQ2pDO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssV0FBVyxJQUFJLEdBQUcsQ0FBQztBQUN2RCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsZ0JBQU0sWUFBWSxFQUFFO0FBQ3BCLHFCQUFZLEtBQUssRUFBRTtBQUFBLFFBQ3JCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLG1CQUFZLE1BQU07QUFBQSxNQUNwQjtBQUFBLE1BQ0EsU0FBUztBQUNQLG1CQUFZLE9BQU87QUFBQSxNQUNyQjtBQUFBLE1BQ0EsVUFBVSxNQUFpQjtBQUN6QixtQkFBWSxVQUFVLElBQUk7QUFBQSxNQUM1QjtBQUFBLE1BQ0EsV0FBVyxPQUFlO0FBQ3hCLG1CQUFZLFdBQVcsS0FBSztBQUFBLE1BQzlCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
