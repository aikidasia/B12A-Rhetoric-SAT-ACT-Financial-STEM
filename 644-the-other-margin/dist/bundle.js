(() => {
  // src/ambientCanvas.ts
  var AmbientDeskCanvas = class {
    canvas;
    ctx;
    bgImg;
    bgLoaded = false;
    width = 1280;
    height = 720;
    time = 0;
    motes = [];
    sparks = [];
    onResizeBound;
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = context;
      this.bgImg = new Image();
      this.bgImg.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImg.src = "assets/backgrounds/courtroom_desk.png";
      this.initMotes();
      this.resize();
      this.onResizeBound = () => this.resize();
      window.addEventListener("resize", this.onResizeBound);
    }
    initMotes() {
      this.motes = [];
      for (let i = 0; i < 36; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.1 + Math.random() * 2.1,
          vx: (Math.random() - 0.5) * 8e-3,
          vy: -4e-3 - Math.random() * 8e-3,
          alpha: 0.14 + Math.random() * 0.34,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth || 1280;
      this.height = window.innerHeight || 720;
      this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    emitInkBurst(normX, normY, tone) {
      const palette = tone === "sympathy" ? ["#e6c278", "#f5dfa2", "#c89b44"] : tone === "condemn" ? ["#a63b3b", "#c75c4a", "#7c2525"] : ["#d94136", "#2b1b18", "#e68c5a"];
      const cx = normX * this.width;
      const cy = normY * this.height;
      for (let i = 0; i < 16; i++) {
        const ang = Math.PI * 2 * i / 16 + Math.random() * 0.35;
        const spd = 45 + Math.random() * 110;
        this.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 15,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          color: palette[i % palette.length],
          size: 2 + Math.random() * 2.5
        });
      }
    }
    step(dt, sympathyNorm) {
      const clampedDt = Math.min(dt, 0.1);
      this.time += clampedDt;
      for (const m of this.motes) {
        m.x += m.vx * clampedDt + Math.sin(this.time * 0.5 + m.phase) * 2e-3 * clampedDt;
        m.y += m.vy * clampedDt;
        if (m.y < -0.05) {
          m.y = 1.05;
          m.x = Math.random();
        }
        if (m.x < -0.05) m.x = 1.05;
        if (m.x > 1.05) m.x = -0.05;
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += clampedDt;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * clampedDt;
        s.y += s.vy * clampedDt;
        s.vx *= 0.94;
        s.vy = s.vy * 0.94 + 35 * clampedDt;
      }
      this.render(sympathyNorm);
    }
    render(sympathyNorm) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.fillStyle = "#140f0c";
      ctx.fillRect(0, 0, w, h);
      if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
        const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
        const viewAspect = w / h;
        let drawW = w;
        let drawH = h;
        let ox = 0;
        let oy = 0;
        if (viewAspect > imgAspect) {
          drawW = w;
          drawH = w / imgAspect;
          oy = (h - drawH) * 0.5;
        } else {
          drawH = h;
          drawW = h * imgAspect;
          ox = (w - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImg, ox, oy, drawW, drawH);
      }
      const pulse = 0.04 * Math.sin(this.time * 1.4);
      const warmR = Math.round(235 + sympathyNorm * 12);
      const warmG = Math.round(180 + sympathyNorm * 22);
      const warmB = Math.round(98 + sympathyNorm * 14);
      const grad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.42,
        Math.min(w, h) * 0.08,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72
      );
      grad.addColorStop(0, `rgba(${warmR}, ${warmG}, ${warmB}, ${0.14 + pulse})`);
      grad.addColorStop(0.55, "rgba(32, 20, 14, 0.25)");
      grad.addColorStop(1, "rgba(10, 7, 6, 0.78)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      for (const m of this.motes) {
        const twinkle = 0.65 + 0.35 * Math.sin(this.time * 1.8 + m.phase);
        ctx.beginPath();
        ctx.fillStyle = `rgba(246, 220, 165, ${m.alpha * twinkle})`;
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const s of this.sparks) {
        const t = 1 - s.life / s.maxLife;
        ctx.globalAlpha = Math.max(0, t);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    destroy() {
      window.removeEventListener("resize", this.onResizeBound);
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

  // src/audioManager.ts
  var CourtroomAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "the_other_margin_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      try {
        await this.audio.load({
          bgm: "assets/audio/courtroom_bgm.mp3",
          quill: "assets/audio/quill_scratch.wav",
          page: "assets/audio/page_turn.wav",
          pin: "assets/audio/pin_clink.wav",
          scale: "assets/audio/scale_tilt.wav",
          contradiction: "assets/audio/contradiction_blot.wav",
          gavel: "assets/audio/gavel_verdict.wav"
        });
        this.loaded = true;
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        void this.preload().then(() => {
          if (!this.audio.isMuted()) {
            this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
          }
        });
      }
    }
    playSfx(key, opts) {
      this.audio.unlock();
      if (this.audio.isMuted()) return;
      this.audio.playSfx(key, {
        volume: opts?.volume ?? 0.72,
        jitter: opts?.jitter ?? 0.05
      });
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && this.bgmStarted) {
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/storyData.ts
  var COURT_BEATS = [
    {
      id: "beat-1",
      romanNumeral: "I",
      title: "Exhibit A: The Stilled Watch",
      timestamp: "10:15 AM \xB7 Assize Hall IV",
      docketSubtitle: "Crown v. Clara Mercer \u2014 Introduction of Physical Evidence",
      factPins: [
        {
          id: "fact-1142",
          label: "Watch stopped at 11:42 PM",
          officialPhrase: "hands arrested at 11:42 PM",
          marginPhrase: "stilled at 11:42 PM"
        },
        {
          id: "fact-inward",
          label: "Glass shattered inward",
          officialPhrase: "crystal shattered inward",
          marginPhrase: "glass fractured inward"
        }
      ],
      officialParagraphs: [
        "The Crown submits Exhibit A: the Defendant\u2019s brass pocket watch, recovered beside the guild vault threshold. Its {{fact-1142}}, coinciding precisely with the forced latch.",
        "Inspection confirms the {{fact-inward}} under blunt impact\u2014proof of a violent struggle as Mercer pried open her master\u2019s iron door."
      ],
      marginLeadIn: "From the back clerk\u2019s bench I watch the bailiff lay the watch on green baize. Its {{fact-1142}}, and the {{fact-inward}} in a tight spiderweb.",
      slots: [
        {
          id: "b1-perceptual",
          category: "perceptual",
          promptLabel: "Perceptual Detail",
          prefixText: "Yet leaning forward past the juror rail, I notice ",
          suffixText: ".",
          options: [
            {
              id: "b1-p-symp",
              text: "a fresh bruise ringing Clara\u2019s left wrist, shaped like the heavy brass latch that slams shut on its own",
              shortTag: "Observant Empathy",
              sympathyDelta: 18,
              craftNote: "Noticing the wrist bruise reframes the inward-shattered crystal as an injury, not an attack."
            },
            {
              id: "b1-p-neut",
              text: "the bailiff\u2019s gloved thumb leaving a faint chalk smudge beside the Roman numerals",
              shortTag: "Detached Record",
              sympathyDelta: 2,
              craftNote: "A cool procedural detail keeps the reader suspended between doubt and judgment."
            },
            {
              id: "b1-p-cond",
              text: "a smear of dark vault-door grease still lodged beneath the watch\u2019s winding crown",
              shortTag: "Prosecutorial Eye",
              sympathyDelta: -16,
              craftNote: "Highlighting the vault grease reinforces the Crown\u2019s timeline of forced entry."
            },
            {
              id: "b1-p-contra",
              text: "the watch hands clearly resting at 10:15 PM, long before the guild hall even locked its doors",
              shortTag: "Alters Time",
              sympathyDelta: 0,
              contradictsFactId: "fact-1142",
              contradictionReason: 'Contradicts Pinned Fact "Watch stopped at 11:42 PM." An alternate perspective changes interpretation, never the objective record.',
              craftNote: "Fact violation."
            }
          ]
        },
        {
          id: "b1-diction",
          category: "diction",
          promptLabel: "Diction Choice",
          prefixText: "Under the sputtering gaslight, the broken timepiece rests on the table like ",
          suffixText: ".",
          options: [
            {
              id: "b1-d-symp",
              text: "a wounded heirloom\u2014an apprentice\u2019s sole keepsake caught in a trap",
              shortTag: "Tender Framing",
              sympathyDelta: 15,
              craftNote: 'Words like "wounded heirloom" and "keepsake" invite emotional warmth.'
            },
            {
              id: "b1-d-neut",
              text: "a silent brass instrument waiting for someone to read its gearwork plainly",
              shortTag: "Measured Tone",
              sympathyDelta: 0,
              craftNote: "Technical diction signals impartiality without nudging the gallery."
            },
            {
              id: "b1-d-cond",
              text: "a damning iron witness\u2014a silent accomplice caught red-handed at the scene",
              shortTag: "Harsh Diction",
              sympathyDelta: -15,
              craftNote: 'Charged legal metaphors ("damning", "accomplice") harden the gallery against her.'
            }
          ]
        },
        {
          id: "b1-reaction",
          category: "reaction",
          promptLabel: "Internal Reaction",
          prefixText: "My nib hovers above the ledger; ",
          suffixText: "",
          options: [
            {
              id: "b1-r-symp",
              text: "I wonder how many in the gallery have ever felt an oak door bolt shut on their own hand in the dark.",
              shortTag: "Quiet Doubt",
              sympathyDelta: 12,
              craftNote: "Inviting the reader to imagine Clara\u2019s physical experience deepens sympathy."
            },
            {
              id: "b1-r-cond",
              text: "even from the back row, the clockwork precision of the Prosecutor\u2019s timeline is difficult to dismiss.",
              shortTag: "Grudging Assent",
              sympathyDelta: -12,
              craftNote: "Acknowledging the Prosecutor\u2019s logic lends institutional weight to guilt."
            }
          ]
        }
      ],
      marginOutro: "Juror Three leans closer to examine the cracked face."
    },
    {
      id: "beat-2",
      romanNumeral: "II",
      title: "The Corridor at 11:44 PM",
      timestamp: "10:40 AM \xB7 Night Watchman\u2019s Testimony",
      docketSubtitle: "Testimony of Watchman Silas Greaves",
      factPins: [
        {
          id: "fact-1144",
          label: "Exited corridor at 11:44 PM",
          officialPhrase: "departed the vault corridor at 11:44 PM",
          marginPhrase: "stepped out of the corridor at 11:44 PM"
        },
        {
          id: "fact-no-ledger",
          label: "No ledger found on her person",
          officialPhrase: "no ledger was recovered upon her person",
          marginPhrase: "no ledger was found in her coat or satchel"
        }
      ],
      officialParagraphs: [
        "Watchman Greaves swears under oath that the Defendant {{fact-1144}}, breathless and unannounced, two minutes after the watch ceased ticking.",
        "Although {{fact-no-ledger}} when detained at the courtyard gate, the Crown submits she passed the stolen accounts through the alley grate."
      ],
      marginLeadIn: "Greaves grips the witness rail. He repeats that Clara {{fact-1144}}, and admits {{fact-no-ledger}} when he stopped her.",
      slots: [
        {
          id: "b2-perceptual",
          category: "perceptual",
          promptLabel: "Perceptual Detail",
          prefixText: "As Greaves speaks, I catch ",
          suffixText: ".",
          options: [
            {
              id: "b2-p-symp",
              text: "his eyes flicking twice toward the guild master\u2019s empty chair, as if reciting a rehearsed script",
              shortTag: "Keen Suspicion",
              sympathyDelta: 18,
              craftNote: "Spotting the witness\u2019s nervous glances undercuts his certainty without changing his words."
            },
            {
              id: "b2-p-neut",
              text: "the rain tapping steadily against the high transom window above the witness box",
              shortTag: "Atmospheric Pause",
              sympathyDelta: 0,
              craftNote: "Environmental detail grounds the scene without taking sides."
            },
            {
              id: "b2-p-cond",
              text: "the iron keyring trembling on his belt\u2014the genuine fatigue of a man startled by an intruder",
              shortTag: "Crediting Witness",
              sympathyDelta: -16,
              craftNote: "Humanizing the watchman strengthens the prosecution\u2019s account."
            },
            {
              id: "b2-p-contra",
              text: "the corridor logbook proving Clara never left the workshop until well past 1:00 AM",
              shortTag: "Alters Exit",
              sympathyDelta: 0,
              contradictsFactId: "fact-1144",
              contradictionReason: 'Contradicts Pinned Fact "Exited corridor at 11:44 PM." Keep the established timeline intact and reframe its meaning instead.',
              craftNote: "Fact violation."
            }
          ]
        },
        {
          id: "b2-diction",
          category: "diction",
          promptLabel: "Diction Choice",
          prefixText: "Two minutes between 11:42 and 11:44\u2014the Prosecutor calls it flight; in my margin it reads as ",
          suffixText: ".",
          options: [
            {
              id: "b2-d-symp",
              text: "a frantic scramble to summon help after discovering the vault already ransacked",
              shortTag: "Protective Lens",
              sympathyDelta: 15,
              craftNote: 'Reframing "flight" as "summoning help" flips the same 120 seconds completely.'
            },
            {
              id: "b2-d-neut",
              text: "an unaccounted interval of two minutes in an unlit hallway",
              shortTag: "Strict Neutrality",
              sympathyDelta: 0,
              craftNote: "Clinical phrasing leaves the motive open."
            },
            {
              id: "b2-d-cond",
              text: "a calculated dash to stash the contraband before the gate bell sounded",
              shortTag: "Incriminating Lens",
              sympathyDelta: -15,
              craftNote: 'Action verbs like "stash" and "calculated dash" imply premeditation.'
            }
          ]
        },
        {
          id: "b2-reaction",
          category: "reaction",
          promptLabel: "Internal Reaction",
          prefixText: "I underline the empty-handed search twice: ",
          suffixText: "",
          options: [
            {
              id: "b2-r-symp",
              text: "a thief who drops her own watch yet vanishes a leather ledger into thin air strains belief.",
              shortTag: "Skeptical Margin",
              sympathyDelta: 12,
              craftNote: "Questioning the missing evidence shifts reader focus onto the Crown\u2019s gap."
            },
            {
              id: "b2-r-cond",
              text: "an apprentice who knows every air-shaft in the guildhall would never carry stolen pages past the gate.",
              shortTag: "Suspicious Margin",
              sympathyDelta: -12,
              craftNote: "Turning her familiarity with the building into suspicion deepens condemnation."
            }
          ]
        }
      ],
      marginOutro: "A low murmur ripples across the public gallery behind me."
    },
    {
      id: "beat-3",
      romanNumeral: "III",
      title: "Clara Mercer at the Bar",
      timestamp: "11:20 AM \xB7 Cross-Examination",
      docketSubtitle: "Demeanor of the Accused Under Questioning",
      factPins: [
        {
          id: "fact-trembled",
          label: "Defendant\u2019s hands trembled",
          officialPhrase: "the Defendant\u2019s hands visibly trembled",
          marginPhrase: "Clara\u2019s fingers trembled against the wood"
        },
        {
          id: "fact-voice",
          label: "Voice broke on second question",
          officialPhrase: "her voice fractured upon the second inquiry",
          marginPhrase: "her voice broke on the second question"
        }
      ],
      officialParagraphs: [
        "When pressed on how her watch reached the vault floor, {{fact-trembled}} against the dock rail, and {{fact-voice}}.",
        "Such faltering composure before plain evidence speaks to the conscience of the guilty."
      ],
      marginLeadIn: "Prosecutor Halstead steps close to the dock. {{fact-trembled}}, and {{fact-voice}}.",
      slots: [
        {
          id: "b3-perceptual",
          category: "perceptual",
          promptLabel: "Perceptual Detail",
          prefixText: "Only from my low desk angle can one see ",
          suffixText: ".",
          options: [
            {
              id: "b3-p-symp",
              text: "how thinly clad she is in the drafty hall, her knuckles white from cold and exhaustion after three nights in remand",
              shortTag: "Humanizing Detail",
              sympathyDelta: 18,
              craftNote: "Linking the tremor to cold and sleeplessness transforms guilt into vulnerability."
            },
            {
              id: "b3-p-neut",
              text: "the brass rail polished smooth by decades of earlier defendants gripping the exact same spot",
              shortTag: "Historical Gaze",
              sympathyDelta: 2,
              craftNote: "Widening the frame turns the moment into a quiet reflection on courtroom ritual."
            },
            {
              id: "b3-p-cond",
              text: "her eyes darting away from the broken watch the instant Halstead lifts it toward the lamp",
              shortTag: "Guilty Cue",
              sympathyDelta: -16,
              craftNote: "Focusing on averted eyes cues the reader to suspect concealment."
            },
            {
              id: "b3-p-contra",
              text: "her hands resting completely steady and composed as she answers without a single falter",
              shortTag: "Denies Tremor",
              sympathyDelta: 0,
              contradictsFactId: "fact-trembled",
              contradictionReason: 'Contradicts Pinned Fact "Defendant\u2019s hands trembled." You must keep her physical tremor intact and re-examine why she trembled.',
              craftNote: "Fact violation."
            }
          ]
        },
        {
          id: "b3-diction",
          category: "diction",
          promptLabel: "Diction Choice",
          prefixText: "When her answer catches in her throat, it sounds less like evasion than ",
          suffixText: ".",
          options: [
            {
              id: "b3-d-symp",
              text: "the quiet terror of an innocent worker realizing no one in authority intends to listen",
              shortTag: "Compassionate Voice",
              sympathyDelta: 15,
              craftNote: "Naming powerlessness evokes moral sympathy from the reader."
            },
            {
              id: "b3-d-neut",
              text: "the strained cadence of anyone speaking for the first time in a vaulted hall",
              shortTag: "Plain Observation",
              sympathyDelta: 0,
              craftNote: "Everyday language de-escalates the Prosecutor\u2019s drama."
            },
            {
              id: "b3-d-cond",
              text: "a rehearsed alibi cracking under the first sharp tap of cross-examination",
              shortTag: "Prosecutorial Tone",
              sympathyDelta: -15,
              craftNote: "Metaphors of cracking and rehearsal cast doubt on her honesty."
            }
          ]
        },
        {
          id: "b3-reaction",
          category: "reaction",
          promptLabel: "Internal Reaction",
          prefixText: "In the margin beside the official shorthand, I write: ",
          suffixText: "",
          options: [
            {
              id: "b3-r-symp",
              text: '"Fear and guilt wear the exact same pulse\u2014only a lazy clerk mistakes one for the other."',
              shortTag: "Moral Clarity",
              sympathyDelta: 12,
              craftNote: "Directly challenging the Prosecutor\u2019s inference crystallizes reader doubt."
            },
            {
              id: "b3-r-cond",
              text: '"Yet if she truly went to warn the watchman, why did she never cry out in the corridor?"',
              shortTag: "Lingering Doubt",
              sympathyDelta: -12,
              craftNote: "Voicing an unanswered question pulls the reader back toward condemnation."
            }
          ]
        }
      ],
      marginOutro: "Halstead folds his spectacles and returns to counsel\u2019s table."
    },
    {
      id: "beat-4",
      romanNumeral: "IV",
      title: "Before the Gavel Falls",
      timestamp: "12:05 PM \xB7 Jurors Retiring",
      docketSubtitle: "Closing Entry \u2014 The Same Record, Two Truths",
      factPins: [
        {
          id: "fact-evidence",
          label: "Watch remains sealed in evidence",
          officialPhrase: "Exhibit A remains sealed in the Crown box",
          marginPhrase: "the watch stays locked inside the evidence tray"
        },
        {
          id: "fact-jurors",
          label: "Jurors rise for deliberation",
          officialPhrase: "the twelve jurors rise to deliberate",
          marginPhrase: "the jurors rise in a hushed file to deliberate"
        }
      ],
      officialParagraphs: [
        "Closing arguments concluded. {{fact-evidence}}, its stopped dial a permanent monument to the hour of the crime.",
        "At twelve o\u2019clock noon, {{fact-jurors}}. The official record stands complete and unassailable."
      ],
      marginLeadIn: "As the noon bell tolls, {{fact-evidence}} and {{fact-jurors}}.",
      slots: [
        {
          id: "b4-perceptual",
          category: "perceptual",
          promptLabel: "Final Observation",
          prefixText: "Before closing my folio, I notice ",
          suffixText: ".",
          options: [
            {
              id: "b4-p-symp",
              text: "the forewoman pausing at the exit to glance back\u2014not at the Prosecutor, but at Clara\u2019s bruised wrist",
              shortTag: "Turning Tide",
              sympathyDelta: 16,
              craftNote: "Ending on the forewoman\u2019s gaze leaves the reader sensing genuine doubt in the jury."
            },
            {
              id: "b4-p-neut",
              text: "dust motes drifting slowly through the pale shaft of noon light between bench and bar",
              shortTag: "Quiet Ambiguity",
              sympathyDelta: 0,
              craftNote: "A still visual image lets the reader weigh both columns for themselves."
            },
            {
              id: "b4-p-cond",
              text: "two jurors already exchanging solemn, settled nods before the deliberation door even shuts",
              shortTag: "Foregone Verdict",
              sympathyDelta: -16,
              craftNote: "Signaling early juror agreement closes the scene with grim inevitability."
            }
          ]
        },
        {
          id: "b4-diction",
          category: "diction",
          promptLabel: "Closing Diction",
          prefixText: "Two columns on one desk share every single pinned fact, yet my margin leaves behind ",
          suffixText: ".",
          options: [
            {
              id: "b4-d-symp",
              text: "a quiet testimony to human frailty\u2014proof that truth lives in what the record leaves unasked",
              shortTag: "Compassionate Legacy",
              sympathyDelta: 14,
              craftNote: "Elevating the unasked questions frames perspective as an act of empathy."
            },
            {
              id: "b4-d-cond",
              text: "an echo of the Crown\u2019s cold arithmetic\u2014every shard of glass pointing back to the dock",
              shortTag: "Stern Legacy",
              sympathyDelta: -14,
              craftNote: 'Calling the evidence "cold arithmetic" seals the prosecutorial lens.'
            }
          ]
        }
      ],
      marginOutro: "I blot the ink, fold the ribbon, and wait for the gavel."
    }
  ];
  var ALL_FACT_PINS = COURT_BEATS.flatMap(
    (b) => b.factPins.map((p) => ({ ...p, beatNumeral: b.romanNumeral, beatTitle: b.title }))
  );

  // src/gameController.ts
  function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  var OtherMarginGame = class {
    root;
    ambient;
    audio;
    screen = "title";
    beatIndex = 0;
    activeSlotIndex = 0;
    sympathy = 0;
    // -100 to +100
    selections = /* @__PURE__ */ new Map();
    contradictionWarnings = 0;
    lastContradiction = null;
    lastCraftNote = null;
    highlightedFactId = null;
    inspectingWatch = false;
    paused = false;
    rafId = null;
    lastTs = 0;
    onKeyDownBound;
    onResizeRibbonsBound;
    constructor(root, canvas) {
      this.root = root;
      this.ambient = new AmbientDeskCanvas(canvas);
      this.audio = new CourtroomAudio();
      this.onKeyDownBound = (e) => this.handleKeyDown(e);
      this.onResizeRibbonsBound = () => this.updateFactRibbons();
      window.addEventListener("keydown", this.onKeyDownBound);
      window.addEventListener("resize", this.onResizeRibbonsBound);
      this.render();
      this.startLoop();
    }
    startLoop() {
      this.lastTs = performance.now();
      const tick = (ts) => {
        const dt = Math.min((ts - this.lastTs) / 1e3, 0.1);
        this.lastTs = ts;
        if (!this.paused) {
          this.ambient.step(dt, this.sympathy / 100);
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.ambient.step(dt, this.sympathy / 100);
      }
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
      this.lastTs = performance.now();
    }
    getState() {
      const beat = COURT_BEATS[this.beatIndex] ?? COURT_BEATS[0];
      const filledInBeat = beat.slots.filter((s) => this.selections.has(s.id)).length;
      const totalAttempts = this.selections.size + this.contradictionWarnings;
      const consistencyPct = totalAttempts === 0 ? 100 : Math.round(this.selections.size / totalAttempts * 100);
      return {
        screen: this.screen,
        score: Math.abs(this.sympathy) * 10 + this.selections.size * 50,
        lives: Math.max(0, 3 - this.contradictionWarnings),
        sympathy: this.sympathy,
        beatIndex: this.beatIndex,
        totalBeats: COURT_BEATS.length,
        slotsFilledInBeat: filledInBeat,
        totalSlotsInBeat: beat.slots.length,
        contradictionWarnings: this.contradictionWarnings,
        consistencyPct,
        muted: this.audio.isMuted(),
        inspectingWatch: this.inspectingWatch,
        player: {
          name: "Clerk Julian Vance",
          role: "Back-Row Courtroom Clerk",
          mood: this.getClerkMood()
        }
      };
    }
    getProsecutorMood() {
      if (this.sympathy <= -15) return 1;
      if (this.sympathy >= 15) return 2;
      return 0;
    }
    getClerkMood() {
      if (this.lastContradiction) return 2;
      if (this.sympathy >= 15) return 1;
      if (this.sympathy <= -15) return 2;
      return 0;
    }
    getGalleryMoodLabel() {
      if (this.sympathy >= 45) return `Stirred to Sympathy (+${this.sympathy})`;
      if (this.sympathy >= 15) return `Leaning to Doubt (+${this.sympathy})`;
      if (this.sympathy <= -45) return `Hardened in Condemnation (${this.sympathy})`;
      if (this.sympathy <= -15) return `Swayed by Crown (${this.sympathy})`;
      return `Balanced (${this.sympathy >= 0 ? "+" : ""}${this.sympathy})`;
    }
    startNewTrial() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("page", { volume: 0.7 });
      this.screen = "playing";
      this.beatIndex = 0;
      this.activeSlotIndex = 0;
      this.sympathy = 0;
      this.selections.clear();
      this.contradictionWarnings = 0;
      this.lastContradiction = null;
      this.lastCraftNote = null;
      this.highlightedFactId = null;
      this.inspectingWatch = false;
      this.render();
    }
    recomputeSympathy() {
      let sum = 0;
      for (const rec of this.selections.values()) {
        sum += rec.sympathyDelta;
      }
      this.sympathy = Math.max(-100, Math.min(100, sum));
    }
    selectOption(slotId, optionId) {
      this.audio.unlockAndStartBgm();
      const beat = COURT_BEATS[this.beatIndex];
      if (!beat) return;
      const slotIdx = beat.slots.findIndex((s) => s.id === slotId);
      if (slotIdx === -1) return;
      const slot = beat.slots[slotIdx];
      const opt = slot.options.find((o) => o.id === optionId);
      if (!opt) return;
      if (opt.contradictsFactId) {
        this.contradictionWarnings += 1;
        this.lastContradiction = {
          factId: opt.contradictsFactId,
          message: opt.contradictionReason ?? "This choice contradicts an established pinned fact in the official record.",
          optionId: opt.id
        };
        this.highlightedFactId = opt.contradictsFactId;
        this.audio.playSfx("contradiction", { volume: 0.8 });
        this.ambient.emitInkBurst(0.68, 0.56, "contradiction");
        navigator.vibrate?.(35);
        this.render();
        return;
      }
      this.lastContradiction = null;
      this.highlightedFactId = null;
      this.selections.set(slot.id, {
        beatId: beat.id,
        slotId: slot.id,
        optionId: opt.id,
        category: slot.category,
        sympathyDelta: opt.sympathyDelta,
        text: opt.text,
        shortTag: opt.shortTag
      });
      this.recomputeSympathy();
      const tone = opt.sympathyDelta > 2 ? "symp" : opt.sympathyDelta < -2 ? "cond" : "neut";
      this.lastCraftNote = { text: opt.craftNote, tone };
      this.audio.playSfx("quill", { volume: 0.72 });
      if (opt.sympathyDelta !== 0) {
        setTimeout(() => this.audio.playSfx("scale", { volume: 0.55 }), 110);
      }
      this.ambient.emitInkBurst(0.72, 0.45, tone === "cond" ? "condemn" : "sympathy");
      navigator.vibrate?.(12);
      const nextUnfilled = beat.slots.findIndex((s) => !this.selections.has(s.id));
      if (nextUnfilled !== -1) {
        this.activeSlotIndex = nextUnfilled;
      } else {
        this.activeSlotIndex = slotIdx;
      }
      this.render();
    }
    advanceBeat() {
      this.audio.unlockAndStartBgm();
      const beat = COURT_BEATS[this.beatIndex];
      if (!beat) return;
      const allFilled = beat.slots.every((s) => this.selections.has(s.id));
      if (!allFilled) return;
      this.lastContradiction = null;
      this.lastCraftNote = null;
      this.highlightedFactId = null;
      if (this.beatIndex < COURT_BEATS.length - 1) {
        this.beatIndex += 1;
        this.activeSlotIndex = 0;
        this.audio.playSfx("page", { volume: 0.75 });
      } else {
        this.screen = "gameover";
        this.audio.playSfx("gavel", { volume: 0.85 });
        this.ambient.emitInkBurst(0.5, 0.35, this.sympathy >= 0 ? "sympathy" : "condemn");
      }
      this.render();
    }
    handleKeyDown(e) {
      if (e.key === "m" || e.key === "M") {
        this.audio.toggleMute();
        this.render();
        return;
      }
      if (this.screen === "title") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.startNewTrial();
        }
        return;
      }
      if (this.screen === "playing") {
        if (e.key === "Escape" && this.inspectingWatch) {
          this.inspectingWatch = false;
          this.render();
          return;
        }
        if (e.key === "w" || e.key === "W") {
          this.inspectingWatch = !this.inspectingWatch;
          this.audio.playSfx("pin", { volume: 0.6 });
          this.render();
          return;
        }
        if (this.inspectingWatch) return;
        const beat = COURT_BEATS[this.beatIndex];
        const slot = beat?.slots[this.activeSlotIndex];
        if (slot && ["1", "2", "3", "4"].includes(e.key)) {
          const idx = Number(e.key) - 1;
          if (slot.options[idx]) {
            e.preventDefault();
            this.selectOption(slot.id, slot.options[idx].id);
          }
          return;
        }
        if (beat && (e.key === "ArrowRight" || e.key === "d" || e.key === "D")) {
          e.preventDefault();
          this.activeSlotIndex = (this.activeSlotIndex + 1) % beat.slots.length;
          this.lastContradiction = null;
          this.audio.playSfx("pin", { volume: 0.45 });
          this.render();
          return;
        }
        if (beat && (e.key === "ArrowLeft" || e.key === "a" || e.key === "A")) {
          e.preventDefault();
          this.activeSlotIndex = (this.activeSlotIndex - 1 + beat.slots.length) % beat.slots.length;
          this.lastContradiction = null;
          this.audio.playSfx("pin", { volume: 0.45 });
          this.render();
          return;
        }
        if (slot && (e.key === " " || e.key === "ArrowDown" || e.key === "s" || e.key === "S")) {
          e.preventDefault();
          const safeOpt = slot.options.find((o) => !o.contradictsFactId) ?? slot.options[0];
          if (safeOpt) {
            this.selectOption(slot.id, safeOpt.id);
          }
          return;
        }
        if (e.key === "Enter") {
          const allFilled = beat.slots.every((s) => this.selections.has(s.id));
          if (allFilled) {
            e.preventDefault();
            this.advanceBeat();
          }
        }
      }
    }
    renderFactText(template, beat, side) {
      let out = escapeHtml(template);
      for (const pin of beat.factPins) {
        const phrase = side === "left" ? pin.officialPhrase : pin.marginPhrase;
        const isHighlighted = this.highlightedFactId === pin.id;
        const isContra = this.lastContradiction?.factId === pin.id;
        const cls = [
          "pinned-inline",
          isHighlighted ? "highlighted" : "",
          isContra ? "contradicted" : ""
        ].filter(Boolean).join(" ");
        const token = `{{${pin.id}}}`;
        out = out.replace(
          token,
          `<span class="${cls}" data-pin-${side}="${pin.id}" data-fact-id="${pin.id}" title="Shared Objective Fact: ${escapeHtml(pin.label)}">${escapeHtml(phrase)}</span>`
        );
      }
      return out;
    }
    renderScaleSvg() {
      const angle = this.sympathy / 100 * 14;
      const rad = angle * Math.PI / 180;
      const leftX = 155 - Math.cos(rad) * 105;
      const leftY = 16 - Math.sin(rad) * 105;
      const rightX = 155 + Math.cos(rad) * 105;
      const rightY = 16 + Math.sin(rad) * 105;
      return `
      <svg class="scale-svg" viewBox="0 0 320 44" aria-hidden="true">
        <!-- Center pillar -->
        <line x1="160" y1="6" x2="160" y2="39" stroke="#d9ae58" stroke-width="3.5" stroke-linecap="round" />
        <path d="M142 41 L178 41 L171 36 L149 36 Z" fill="#c99c4a" stroke="#f0ce7c" stroke-width="0.8" />
        <!-- Rotating beam -->
        <g class="scale-beam-group" style="transform: rotate(${angle.toFixed(2)}deg);">
          <line x1="55" y1="16" x2="265" y2="16" stroke="#785418" stroke-width="5.2" stroke-linecap="round" />
          <line x1="55" y1="16" x2="265" y2="16" stroke="#ebd088" stroke-width="2.8" stroke-linecap="round" />
          <circle cx="160" cy="16" r="5.2" fill="#f5d98e" stroke="#634412" stroke-width="1.6" />
          <circle cx="55" cy="16" r="3.4" fill="#f5d98e" stroke="#634412" stroke-width="1" />
          <circle cx="265" cy="16" r="3.4" fill="#f5d98e" stroke="#634412" stroke-width="1" />
        </g>
        <!-- Left Pan (Condemnation) -->
        <line x1="${(leftX + 5).toFixed(1)}" y1="${leftY.toFixed(1)}" x2="${(leftX - 6).toFixed(1)}" y2="${(leftY + 15).toFixed(1)}" stroke="#d9ae58" stroke-width="1.4" />
        <line x1="${(leftX + 5).toFixed(1)}" y1="${leftY.toFixed(1)}" x2="${(leftX + 16).toFixed(1)}" y2="${(leftY + 15).toFixed(1)}" stroke="#d9ae58" stroke-width="1.4" />
        <path d="M${(leftX - 11).toFixed(1)} ${(leftY + 15).toFixed(1)} Q${(leftX + 5).toFixed(1)} ${(leftY + 23).toFixed(1)} ${(leftX + 21).toFixed(1)} ${(leftY + 15).toFixed(1)} Z" fill="#a83b3b" stroke="#f0ce7c" stroke-width="1.3" />
        <!-- Right Pan (Sympathy) -->
        <line x1="${(rightX + 5).toFixed(1)}" y1="${rightY.toFixed(1)}" x2="${(rightX - 6).toFixed(1)}" y2="${(rightY + 15).toFixed(1)}" stroke="#d9ae58" stroke-width="1.4" />
        <line x1="${(rightX + 5).toFixed(1)}" y1="${rightY.toFixed(1)}" x2="${(rightX + 16).toFixed(1)}" y2="${(rightY + 15).toFixed(1)}" stroke="#d9ae58" stroke-width="1.4" />
        <path d="M${(rightX - 11).toFixed(1)} ${(rightY + 15).toFixed(1)} Q${(rightX + 5).toFixed(1)} ${(rightY + 23).toFixed(1)} ${(rightX + 21).toFixed(1)} ${(rightY + 15).toFixed(1)} Z" fill="#2e826a" stroke="#f0ce7c" stroke-width="1.3" />
      </svg>
    `;
    }
    renderTitle() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      const hintText = isCoarse ? "Tap Begin Entry to open the twin courtroom ledgers" : "Click Begin Entry or press Enter \xB7 Shortcuts: 1\u20134 choose, W inspect watch, M mute";
      return `
      <section class="title-overlay" aria-label="Title Screen">
        <div class="title-kicker">Assize Hall IV \xB7 Dual-Journal Fiction Lab</div>
        <h1 class="title-heading">The Other Margin</h1>
        <p class="title-subtitle">
          A broken brass pocket watch sits at the center of <em>Crown v. Clara Mercer</em>.
          Keep every pinned objective fact identical\u2014then reframe what Clerk Julian Vance notices from the back row to shift the gallery\u2019s sympathy.
        </p>
        <div class="title-showcase">
          <div class="title-portrait-card">
            <div class="portrait-frame portrait-prosecutor mood-0 large" role="img" aria-label="Prosecutor Arthur Halstead"></div>
            <span>Arthur Halstead</span>
            <small>Official Record</small>
          </div>
          <img class="title-watch" src="assets/sprites/pocket_watch.png" alt="Broken Brass Pocket Watch stopped at 11:42 PM" />
          <div class="title-portrait-card">
            <div class="portrait-frame portrait-clerk mood-0 large" role="img" aria-label="Clerk Julian Vance"></div>
            <span>Julian Vance</span>
            <small>Margin Journal</small>
          </div>
        </div>
        <div class="title-cta-row">
          <button id="btn-start" class="btn-primary" type="button">Begin Entry</button>
          <div class="title-hint">${hintText}</div>
        </div>
      </section>
    `;
    }
    renderPlaying() {
      const beat = COURT_BEATS[this.beatIndex];
      const activeSlot = beat.slots[this.activeSlotIndex] ?? beat.slots[0];
      const filledCount = beat.slots.filter((s) => this.selections.has(s.id)).length;
      const allFilled = filledCount === beat.slots.length;
      const prosecutorMood = this.getProsecutorMood();
      const clerkMood = this.getClerkMood();
      const prosecutorMoodLabel = prosecutorMood === 1 ? "Confident \xB7 Gallery swaying" : prosecutorMood === 2 ? "Unsettled \xB7 Doubt spreading" : "Measured \xB7 Reading docket";
      const clerkMoodLabel = this.lastContradiction ? "Fact Check \xB7 Record contradicted" : clerkMood === 1 ? "Empathetic \xB7 Noticing the unseen" : clerkMood === 2 ? "Conflicted \xB7 Echoing the Crown" : "Observant \xB7 Back-row bench";
      const slotsProseHtml = beat.slots.map((slot, idx) => {
        const sel = this.selections.get(slot.id);
        const isActive = idx === this.activeSlotIndex;
        let spanCls = "inline-slot ";
        let displayText = `[Select ${slot.promptLabel}]`;
        if (sel) {
          displayText = sel.text;
          spanCls += sel.sympathyDelta > 2 ? "filled-symp" : sel.sympathyDelta < -2 ? "filled-cond" : "filled-neut";
          if (isActive) spanCls += " active-slot";
        } else {
          spanCls += isActive ? "active-slot" : "empty";
        }
        return `<p class="slot-line">${escapeHtml(slot.prefixText)}<span class="${spanCls}" data-focus-slot="${idx}" role="button" tabindex="0">${escapeHtml(displayText)}</span>${escapeHtml(slot.suffixText)}</p>`;
      }).join("");
      const isLastBeat = this.beatIndex === COURT_BEATS.length - 1;
      const advanceLabel = isLastBeat ? "Seal Margin & Hear Verdict" : `Next Entry (${COURT_BEATS[this.beatIndex + 1].romanNumeral})`;
      const optionsHtml = activeSlot.options.map((opt, idx) => {
        const currentSel = this.selections.get(activeSlot.id);
        const isSelected = currentSel?.optionId === opt.id;
        const isFlagged = this.lastContradiction?.optionId === opt.id;
        const cls = [
          "choice-btn",
          isSelected ? "selected" : "",
          isFlagged ? "contra-flagged" : ""
        ].filter(Boolean).join(" ");
        return `
          <button type="button" class="${cls}" data-slot-id="${activeSlot.id}" data-option-id="${opt.id}">
            <div class="choice-meta-row">
              <span class="choice-tag">${escapeHtml(opt.shortTag)}</span>
              <span class="choice-key">Option ${idx + 1}</span>
            </div>
            <div>${escapeHtml(opt.text)}</div>
          </button>
        `;
      }).join("");
      const factChipsHtml = (side) => beat.factPins.map((pin) => {
        const hl = this.highlightedFactId === pin.id ? "highlighted" : "";
        const ct = this.lastContradiction?.factId === pin.id ? "contradicted" : "";
        return `<button type="button" class="fact-pin-chip ${hl} ${ct}" data-fact-chip="${pin.id}" data-chip-side="${side}">${escapeHtml(pin.label)}</button>`;
      }).join("");
      const muteLabel = this.audio.isMuted() ? "Audio: Off" : "Audio: On";
      return `
      <header class="top-hud">
        <div class="hud-left">
          <span class="beat-badge">Entry ${beat.romanNumeral} / ${COURT_BEATS.length}</span>
          <div class="beat-title-wrap">
            <div class="beat-title">${escapeHtml(beat.title)}</div>
            <div class="beat-meta">${escapeHtml(beat.timestamp)}</div>
          </div>
        </div>

        <div class="scale-widget" aria-label="Gallery Public Opinion Scale">
          <div class="scale-labels">
            <span class="scale-label-left">Condemnation</span>
            <span class="scale-label-center">Gallery: ${escapeHtml(this.getGalleryMoodLabel())}</span>
            <span class="scale-label-right">Sympathy / Doubt</span>
          </div>
          ${this.renderScaleSvg()}
        </div>

        <div class="hud-right">
          <div class="hud-stat-pill" title="Objective facts remain identical across both journals">
            Facts Pinned: <strong>${beat.factPins.length}/${beat.factPins.length}</strong>
          </div>
          <button type="button" id="btn-watch-top" class="icon-btn" title="Inspect Exhibit A: Broken Pocket Watch">
            Watch
          </button>
          <button type="button" id="btn-mute" class="icon-btn" title="Toggle Audio (M)">
            ${muteLabel}
          </button>
        </div>
      </header>

      <main class="diary-stage">
        <div class="diary-book" id="diary-book">
          <svg class="ribbon-overlay" id="ribbon-overlay" aria-hidden="true"></svg>

          <!-- LEFT PAGE: OFFICIAL COURT RECORD -->
          <article class="page page-official" aria-label="Official Court Record">
            <div class="page-header">
              <div class="portrait-frame portrait-prosecutor mood-${prosecutorMood}" role="img" aria-label="Prosecutor Arthur Halstead"></div>
              <div class="page-header-text">
                <div class="page-role-tag">Official Court Record \xB7 Fixed</div>
                <div class="page-character-name">Prosecutor Arthur Halstead</div>
                <div class="page-mood-note">${escapeHtml(prosecutorMoodLabel)}</div>
              </div>
            </div>

            <div class="fact-strip">${factChipsHtml("left")}</div>

            <div class="prose-body">
              ${beat.officialParagraphs.map((p) => `<p>${this.renderFactText(p, beat, "left")}</p>`).join("")}
            </div>

            <div class="official-seal-note">
              <span><strong>Rule of Record:</strong> Pinned facts cannot be altered\u2014only reframed.</span>
              <button type="button" class="btn-secondary" id="btn-inspect-watch-inline">Inspect Exhibit A</button>
            </div>
          </article>

          <!-- CENTER SPINE WITH EXHIBIT A MEDALLION -->
          <div class="book-spine">
            <button type="button" class="watch-medallion-btn" id="btn-watch-spine" title="Inspect Exhibit A: Broken Pocket Watch">
              <img src="assets/sprites/pocket_watch.png" alt="Exhibit A Pocket Watch" />
            </button>
          </div>

          <!-- RIGHT PAGE: CLERK JULIAN VANCE'S MARGIN JOURNAL -->
          <article class="page page-margin" aria-label="Clerk Julian Vance Margin Journal">
            <div class="page-header">
              <div class="portrait-frame portrait-clerk mood-${clerkMood}" role="img" aria-label="Clerk Julian Vance"></div>
              <div class="page-header-text">
                <div class="page-role-tag">The Other Margin \xB7 Interactive</div>
                <div class="page-character-name">Clerk Julian Vance</div>
                <div class="page-mood-note">${escapeHtml(clerkMoodLabel)}</div>
              </div>
            </div>

            <div class="fact-strip">${factChipsHtml("right")}</div>

            <div class="prose-body">
              <p>${this.renderFactText(beat.marginLeadIn, beat, "right")}</p>
              ${slotsProseHtml}
              <p><em>${escapeHtml(beat.marginOutro)}</em></p>
            </div>

            <section class="choice-deck" aria-label="Perspective Craft Choices">
              <div class="choice-deck-top">
                <div class="choice-tabs">
                  ${beat.slots.map((s, i) => {
        const done = this.selections.has(s.id) ? "done" : "";
        const act = i === this.activeSlotIndex ? "active" : "";
        return `<button type="button" class="slot-tab ${act} ${done}" data-slot-tab="${i}">${escapeHtml(s.promptLabel)}</button>`;
      }).join("")}
                </div>
                <button type="button" id="btn-advance" class="btn-advance" ${allFilled ? "" : "disabled"}>
                  ${escapeHtml(advanceLabel)}
                </button>
              </div>

              ${this.lastContradiction ? `<div class="contradiction-banner" role="alert">
                      <strong>Fact Contradiction Detected</strong>
                      ${escapeHtml(this.lastContradiction.message)}
                    </div>` : ""}

              ${!this.lastContradiction && this.lastCraftNote ? `<div class="craft-feedback ${this.lastCraftNote.tone === "cond" ? "condemn-note" : ""}">
                      <strong>Perspective Effect:</strong> ${escapeHtml(this.lastCraftNote.text)}
                    </div>` : ""}

              <div class="choice-list">${optionsHtml}</div>
            </section>
          </article>
        </div>
      </main>

      ${this.inspectingWatch ? this.renderWatchModal() : ""}
    `;
    }
    renderWatchModal() {
      return `
      <div class="modal-backdrop" id="watch-modal-backdrop" role="dialog" aria-modal="true" aria-label="Exhibit A Inspection">
        <div class="evidence-card">
          <div class="evidence-top">
            <img src="assets/sprites/pocket_watch.png" alt="Broken Brass Pocket Watch" />
            <div>
              <div class="page-role-tag">Exhibit A \xB7 Physical Evidence</div>
              <h2 style="font-size: 22px; margin: 2px 0 6px;">Clara Mercer\u2019s Brass Pocket Watch</h2>
              <p style="font-size: 14px; line-height: 1.45; color: var(--ink-muted);">
                Recovered from the guild vault threshold. Every pinned fact below is shared verbatim by both journals; only the narrator\u2019s lens changes what the gallery believes.
              </p>
            </div>
          </div>
          <ul class="evidence-facts-list">
            ${ALL_FACT_PINS.map((f) => `<li>Entry ${f.beatNumeral}: ${escapeHtml(f.label)}</li>`).join("")}
          </ul>
          <div style="display:flex; justify-content:flex-end;">
            <button type="button" id="btn-close-watch" class="btn-primary" style="font-size:15px; padding:8px 20px;">Return to Ledger</button>
          </div>
        </div>
      </div>
    `;
    }
    renderSummary() {
      const verdictTitle = this.sympathy >= 35 ? "The Gallery Wavers in Sympathy" : this.sympathy <= -35 ? "The Gallery Hardens in Condemnation" : "A Divided Courtroom Holds Its Breath";
      const verdictDesc = this.sympathy >= 35 ? "Without altering a single pinned fact, Julian Vance\u2019s watchful details and humane diction turned cold circumstantial evidence into compelling reasonable doubt." : this.sympathy <= -35 ? "Even from the back row, selecting suspicious observations and prosecutorial diction echoed the Crown\u2019s framing\u2014showing how perspective can amplify condemnation." : "By balancing observant empathy with procedural restraint, your margin notes left the gallery suspended between the Crown\u2019s certainty and quiet human doubt.";
      const totalAttempts = this.selections.size + this.contradictionWarnings;
      const consistencyPct = totalAttempts === 0 ? 100 : Math.round(this.selections.size / totalAttempts * 100);
      const chosenHighlights = Array.from(this.selections.values()).filter((s) => s.category === "perceptual" || s.category === "diction").slice(0, 4);
      return `
      <section class="summary-shell" aria-label="Trial Summary">
        <div class="summary-header">
          <div>
            <div class="title-kicker">Trial Concluded \xB7 Perspective Analysis</div>
            <h1 class="summary-verdict-title">${escapeHtml(verdictTitle)}</h1>
          </div>
          <div class="summary-metrics">
            <div class="metric-box">
              <small>Gallery Scale</small>
              <strong>${this.sympathy >= 0 ? `+${this.sympathy}` : this.sympathy}</strong>
            </div>
            <div class="metric-box">
              <small>Fact Integrity</small>
              <strong>${consistencyPct}%</strong>
            </div>
            <div class="metric-box">
              <small>Shared Facts Kept</small>
              <strong>${ALL_FACT_PINS.length} / ${ALL_FACT_PINS.length}</strong>
            </div>
          </div>
        </div>

        <p style="font-size:16px; line-height:1.52; color:var(--ink-muted); margin-bottom:14px;">
          ${escapeHtml(verdictDesc)}
        </p>

        <div class="summary-facts-bar" aria-label="Unchanged Pinned Facts">
          ${ALL_FACT_PINS.map((f) => `<span class="fact-pin-chip">${escapeHtml(f.label)}</span>`).join("")}
        </div>

        <div class="comparison-grid">
          <div class="comparison-col">
            <h3>Official Court Record (Prosecutor Halstead)</h3>
            <p>Framed the 11:42 PM stopped watch and inward-shattered crystal as proof of a violent vault break-in.</p>
            <p>Treated Clara\u2019s 11:44 PM exit, trembling hands, and broken voice as unmistakable signs of a guilty conscience.</p>
          </div>
          <div class="comparison-col">
            <h3>The Other Margin (Clerk Julian Vance)</h3>
            ${chosenHighlights.map(
        (rec) => `<p><strong>${escapeHtml(rec.shortTag)}:</strong> \u201C\u2026${escapeHtml(rec.text)}\u201D</p>`
      ).join("")}
          </div>
        </div>

        <div class="summary-actions">
          <div style="font-size:13.5px; color:var(--ink-muted);">
            <strong>Takeaway:</strong> Identical facts yield different emotional truths depending on what the narrator notices and how they name it.
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" id="btn-replay" class="btn-primary">Try Another Angle</button>
          </div>
        </div>
      </section>
    `;
    }
    render() {
      if (this.screen === "title") {
        this.root.innerHTML = this.renderTitle();
        this.bindTitleEvents();
      } else if (this.screen === "playing") {
        this.root.innerHTML = this.renderPlaying();
        this.bindPlayingEvents();
        requestAnimationFrame(() => this.updateFactRibbons());
      } else {
        this.root.innerHTML = this.renderSummary();
        this.bindSummaryEvents();
      }
    }
    bindTitleEvents() {
      const startBtn = this.root.querySelector("#btn-start");
      startBtn?.addEventListener("click", () => this.startNewTrial());
    }
    bindPlayingEvents() {
      const muteBtn = this.root.querySelector("#btn-mute");
      muteBtn?.addEventListener("click", () => {
        this.audio.toggleMute();
        this.render();
      });
      const openWatch = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("pin", { volume: 0.6 });
        this.inspectingWatch = true;
        this.render();
      };
      this.root.querySelector("#btn-watch-top")?.addEventListener("click", openWatch);
      this.root.querySelector("#btn-watch-spine")?.addEventListener("click", openWatch);
      this.root.querySelector("#btn-inspect-watch-inline")?.addEventListener("click", openWatch);
      this.root.querySelector("#btn-close-watch")?.addEventListener("click", () => {
        this.inspectingWatch = false;
        this.render();
      });
      this.root.querySelector("#watch-modal-backdrop")?.addEventListener("click", (e) => {
        if (e.target === e.currentTarget) {
          this.inspectingWatch = false;
          this.render();
        }
      });
      this.root.querySelectorAll("[data-slot-tab], [data-focus-slot]").forEach((el) => {
        el.addEventListener("click", () => {
          const idx = Number(el.dataset.slotTab ?? el.dataset.focusSlot ?? 0);
          if (!Number.isNaN(idx)) {
            this.activeSlotIndex = idx;
            this.lastContradiction = null;
            this.render();
          }
        });
      });
      this.root.querySelectorAll(".choice-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const slotId = btn.dataset.slotId;
          const optionId = btn.dataset.optionId;
          if (slotId && optionId) {
            this.selectOption(slotId, optionId);
          }
        });
      });
      const bindFactInteraction = (el, factId) => {
        el.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("pin", { volume: 0.55 });
          this.highlightedFactId = this.highlightedFactId === factId ? null : factId;
          this.render();
        });
      };
      this.root.querySelectorAll("[data-fact-chip]").forEach((el) => {
        const fid = el.dataset.factChip;
        if (fid) bindFactInteraction(el, fid);
      });
      this.root.querySelectorAll("[data-fact-id]").forEach((el) => {
        const fid = el.dataset.factId;
        if (fid) bindFactInteraction(el, fid);
      });
      this.root.querySelector("#btn-advance")?.addEventListener("click", () => this.advanceBeat());
      this.root.querySelectorAll(".page").forEach((p) => {
        p.addEventListener("scroll", this.onResizeRibbonsBound, { passive: true });
      });
    }
    bindSummaryEvents() {
      this.root.querySelector("#btn-replay")?.addEventListener("click", () => this.startNewTrial());
    }
    updateFactRibbons() {
      if (this.screen !== "playing") return;
      const book = this.root.querySelector("#diary-book");
      const svg = this.root.querySelector("#ribbon-overlay");
      if (!book || !svg) return;
      const bookRect = book.getBoundingClientRect();
      if (bookRect.width <= 0 || bookRect.height <= 0) return;
      const beat = COURT_BEATS[this.beatIndex];
      if (!beat) return;
      const paths = [];
      for (const pin of beat.factPins) {
        const leftEl = book.querySelector(`[data-fact-chip="${pin.id}"][data-chip-side="left"]`);
        const rightEl = book.querySelector(`[data-fact-chip="${pin.id}"][data-chip-side="right"]`);
        if (!leftEl || !rightEl) continue;
        const lr = leftEl.getBoundingClientRect();
        const rr = rightEl.getBoundingClientRect();
        const x1 = lr.right - bookRect.left;
        const y1 = lr.top + lr.height * 0.5 - bookRect.top;
        const x2 = rr.left - bookRect.left;
        const y2 = rr.top + rr.height * 0.5 - bookRect.top;
        if (x2 <= x1 + 10) continue;
        const midX = (x1 + x2) * 0.5;
        const arch = Math.min(26, Math.abs(x2 - x1) * 0.08);
        const isActive = this.highlightedFactId === pin.id;
        const isContra = this.lastContradiction?.factId === pin.id;
        const cls = ["ribbon-path", isActive ? "active" : "", isContra ? "contradiction" : ""].filter(Boolean).join(" ");
        paths.push(
          `<path class="${cls}" d="M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${midX.toFixed(1)} ${(y1 - arch).toFixed(1)}, ${midX.toFixed(1)} ${(y2 - arch).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}" />`
        );
        paths.push(
          `<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="${isActive || isContra ? 4 : 3}" fill="${isContra ? "#d94136" : "#e8c374"}" />`
        );
        paths.push(
          `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${isActive || isContra ? 4 : 3}" fill="${isContra ? "#d94136" : "#e8c374"}" />`
        );
      }
      svg.setAttribute("viewBox", `0 0 ${bookRect.width.toFixed(0)} ${bookRect.height.toFixed(0)}`);
      svg.innerHTML = paths.join("");
    }
    destroy() {
      if (this.rafId !== null) cancelAnimationFrame(this.rafId);
      window.removeEventListener("keydown", this.onKeyDownBound);
      window.removeEventListener("resize", this.onResizeRibbonsBound);
      this.ambient.destroy();
      this.audio.dispose();
    }
  };

  // src/main.ts
  function boot() {
    const root = document.getElementById("app");
    const canvas = document.getElementById("ambient-canvas");
    if (!root || !canvas) {
      throw new Error("Missing #app or #ambient-canvas mount elements");
    }
    const game = new OtherMarginGame(root, canvas);
    window.game = {
      get state() {
        return game.getState();
      },
      sim(seconds) {
        game.sim(seconds);
      },
      pause() {
        game.pause();
      },
      resume() {
        game.resume();
      },
      startNewTrial() {
        game.startNewTrial();
      },
      selectOption(slotId, optionId) {
        game.selectOption(slotId, optionId);
      },
      advanceBeat() {
        game.advanceBeat();
      }
    };
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2FtYmllbnRDYW52YXMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpb01hbmFnZXIudHMiLCAiLi4vc3JjL3N0b3J5RGF0YS50cyIsICIuLi9zcmMvZ2FtZUNvbnRyb2xsZXIudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBJbmtTcGFyayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQW1iaWVudERlc2tDYW52YXMge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYmdJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgYmdMb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIG1vdGVzOiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgc3BhcmtzOiBJbmtTcGFya1tdID0gW107XG4gIHByaXZhdGUgb25SZXNpemVCb3VuZDogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY29udGV4dCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY29udGV4dCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGNvbnRleHQ7XG5cbiAgICB0aGlzLmJnSW1nID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iZ0ltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJnTG9hZGVkID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuYmdJbWcuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jb3VydHJvb21fZGVzay5wbmcnO1xuXG4gICAgdGhpcy5pbml0TW90ZXMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9ICgpID0+IHRoaXMucmVzaXplKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRNb3RlcygpOiB2b2lkIHtcbiAgICB0aGlzLm1vdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAxLjEgKyBNYXRoLnJhbmRvbSgpICogMi4xLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4wMDgsXG4gICAgICAgIHZ5OiAtMC4wMDQgLSBNYXRoLnJhbmRvbSgpICogMC4wMDgsXG4gICAgICAgIGFscGhhOiAwLjE0ICsgTWF0aC5yYW5kb20oKSAqIDAuMzQsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy53aWR0aCAqIGRwcikpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiBkcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuICB9XG5cbiAgcHVibGljIGVtaXRJbmtCdXJzdChub3JtWDogbnVtYmVyLCBub3JtWTogbnVtYmVyLCB0b25lOiAnc3ltcGF0aHknIHwgJ2NvbmRlbW4nIHwgJ2NvbnRyYWRpY3Rpb24nKTogdm9pZCB7XG4gICAgY29uc3QgcGFsZXR0ZSA9XG4gICAgICB0b25lID09PSAnc3ltcGF0aHknXG4gICAgICAgID8gWycjZTZjMjc4JywgJyNmNWRmYTInLCAnI2M4OWI0NCddXG4gICAgICAgIDogdG9uZSA9PT0gJ2NvbmRlbW4nXG4gICAgICAgICAgPyBbJyNhNjNiM2InLCAnI2M3NWM0YScsICcjN2MyNTI1J11cbiAgICAgICAgICA6IFsnI2Q5NDEzNicsICcjMmIxYjE4JywgJyNlNjhjNWEnXTtcblxuICAgIGNvbnN0IGN4ID0gbm9ybVggKiB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGN5ID0gbm9ybVkgKiB0aGlzLmhlaWdodDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gMTYgKyBNYXRoLnJhbmRvbSgpICogMC4zNTtcbiAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDExMDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4OiBjeCxcbiAgICAgICAgeTogY3ksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAtIDE1LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIGNvbG9yOiBwYWxldHRlW2kgJSBwYWxldHRlLmxlbmd0aF0sXG4gICAgICAgIHNpemU6IDIgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlciwgc3ltcGF0aHlOb3JtOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4xKTtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZER0O1xuXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogY2xhbXBlZER0ICsgTWF0aC5zaW4odGhpcy50aW1lICogMC41ICsgbS5waGFzZSkgKiAwLjAwMiAqIGNsYW1wZWREdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogY2xhbXBlZER0O1xuICAgICAgaWYgKG0ueSA8IC0wLjA1KSB7XG4gICAgICAgIG0ueSA9IDEuMDU7XG4gICAgICAgIG0ueCA9IE1hdGgucmFuZG9tKCk7XG4gICAgICB9XG4gICAgICBpZiAobS54IDwgLTAuMDUpIG0ueCA9IDEuMDU7XG4gICAgICBpZiAobS54ID4gMS4wNSkgbS54ID0gLTAuMDU7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmxpZmUgKz0gY2xhbXBlZER0O1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHMueCArPSBzLnZ4ICogY2xhbXBlZER0O1xuICAgICAgcy55ICs9IHMudnkgKiBjbGFtcGVkRHQ7XG4gICAgICBzLnZ4ICo9IDAuOTQ7XG4gICAgICBzLnZ5ID0gcy52eSAqIDAuOTQgKyAzNSAqIGNsYW1wZWREdDtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlcihzeW1wYXRoeU5vcm0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXIoc3ltcGF0aHlOb3JtOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyMxNDBmMGMnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGlmICh0aGlzLmJnTG9hZGVkICYmIHRoaXMuYmdJbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3QgaW1nQXNwZWN0ID0gdGhpcy5iZ0ltZy5uYXR1cmFsV2lkdGggLyB0aGlzLmJnSW1nLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3QXNwZWN0ID0gdyAvIGg7XG4gICAgICBsZXQgZHJhd1cgPSB3O1xuICAgICAgbGV0IGRyYXdIID0gaDtcbiAgICAgIGxldCBveCA9IDA7XG4gICAgICBsZXQgb3kgPSAwO1xuICAgICAgaWYgKHZpZXdBc3BlY3QgPiBpbWdBc3BlY3QpIHtcbiAgICAgICAgZHJhd1cgPSB3O1xuICAgICAgICBkcmF3SCA9IHcgLyBpbWdBc3BlY3Q7XG4gICAgICAgIG95ID0gKGggLSBkcmF3SCkgKiAwLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkcmF3SCA9IGg7XG4gICAgICAgIGRyYXdXID0gaCAqIGltZ0FzcGVjdDtcbiAgICAgICAgb3ggPSAodyAtIGRyYXdXKSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltZywgb3gsIG95LCBkcmF3VywgZHJhd0gpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBlbW90aW9uYWwgbGFtcCB3YXJtdGggc2hpZnQgYmFzZWQgb24gc3ltcGF0aHlOb3JtICgtMSB0byArMSlcbiAgICBjb25zdCBwdWxzZSA9IDAuMDQgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiAxLjQpO1xuICAgIGNvbnN0IHdhcm1SID0gTWF0aC5yb3VuZCgyMzUgKyBzeW1wYXRoeU5vcm0gKiAxMik7XG4gICAgY29uc3Qgd2FybUcgPSBNYXRoLnJvdW5kKDE4MCArIHN5bXBhdGh5Tm9ybSAqIDIyKTtcbiAgICBjb25zdCB3YXJtQiA9IE1hdGgucm91bmQoOTggKyBzeW1wYXRoeU5vcm0gKiAxNCk7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHcgKiAwLjUsXG4gICAgICBoICogMC40MixcbiAgICAgIE1hdGgubWluKHcsIGgpICogMC4wOCxcbiAgICAgIHcgKiAwLjUsXG4gICAgICBoICogMC41LFxuICAgICAgTWF0aC5tYXgodywgaCkgKiAwLjcyXG4gICAgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgke3dhcm1SfSwgJHt3YXJtR30sICR7d2FybUJ9LCAkezAuMTQgKyBwdWxzZX0pYCk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMzIsIDIwLCAxNCwgMC4yNSknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxMCwgNywgNiwgMC43OCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBGbG9hdGluZyB3YXJtIGR1c3QgbW90ZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy50aW1lICogMS44ICsgbS5waGFzZSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjQ2LCAyMjAsIDE2NSwgJHttLmFscGhhICogdHdpbmtsZX0pYDtcbiAgICAgIGN0eC5hcmMobS54ICogdywgbS55ICogaCwgbS5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIEluay9icmFzcyBjaG9pY2UgZmVlZGJhY2sgc3BhcmtzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCB0ID0gMSAtIHMubGlmZSAvIHMubWF4TGlmZTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIHQpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHMuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCwgcy55LCBzLnNpemUgKiAoMC40ICsgMC42ICogdCksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAncXVpbGwnXG4gIHwgJ3BhZ2UnXG4gIHwgJ3BpbidcbiAgfCAnc2NhbGUnXG4gIHwgJ2NvbnRyYWRpY3Rpb24nXG4gIHwgJ2dhdmVsJztcblxuZXhwb3J0IGNsYXNzIENvdXJ0cm9vbUF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd0aGVfb3RoZXJfbWFyZ2luX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2NvdXJ0cm9vbV9iZ20ubXAzJyxcbiAgICAgICAgcXVpbGw6ICdhc3NldHMvYXVkaW8vcXVpbGxfc2NyYXRjaC53YXYnLFxuICAgICAgICBwYWdlOiAnYXNzZXRzL2F1ZGlvL3BhZ2VfdHVybi53YXYnLFxuICAgICAgICBwaW46ICdhc3NldHMvYXVkaW8vcGluX2NsaW5rLndhdicsXG4gICAgICAgIHNjYWxlOiAnYXNzZXRzL2F1ZGlvL3NjYWxlX3RpbHQud2F2JyxcbiAgICAgICAgY29udHJhZGljdGlvbjogJ2Fzc2V0cy9hdWRpby9jb250cmFkaWN0aW9uX2Jsb3Qud2F2JyxcbiAgICAgICAgZ2F2ZWw6ICdhc3NldHMvYXVkaW8vZ2F2ZWxfdmVyZGljdC53YXYnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaW4gaGVhZGxlc3Mgb3IgcmVzdHJpY3RlZCBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHZvaWQgdGhpcy5wcmVsb2FkKCkudGhlbigoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5hdWRpby5pc011dGVkKCkpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHtcbiAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuNzIsXG4gICAgICBqaXR0ZXI6IG9wdHM/LmppdHRlciA/PyAwLjA1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBCZWF0RGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ09VUlRfQkVBVFM6IEJlYXREYXRhW10gPSBbXG4gIHtcbiAgICBpZDogJ2JlYXQtMScsXG4gICAgcm9tYW5OdW1lcmFsOiAnSScsXG4gICAgdGl0bGU6ICdFeGhpYml0IEE6IFRoZSBTdGlsbGVkIFdhdGNoJyxcbiAgICB0aW1lc3RhbXA6ICcxMDoxNSBBTSBcdTAwQjcgQXNzaXplIEhhbGwgSVYnLFxuICAgIGRvY2tldFN1YnRpdGxlOiAnQ3Jvd24gdi4gQ2xhcmEgTWVyY2VyIFx1MjAxNCBJbnRyb2R1Y3Rpb24gb2YgUGh5c2ljYWwgRXZpZGVuY2UnLFxuICAgIGZhY3RQaW5zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmFjdC0xMTQyJyxcbiAgICAgICAgbGFiZWw6ICdXYXRjaCBzdG9wcGVkIGF0IDExOjQyIFBNJyxcbiAgICAgICAgb2ZmaWNpYWxQaHJhc2U6ICdoYW5kcyBhcnJlc3RlZCBhdCAxMTo0MiBQTScsXG4gICAgICAgIG1hcmdpblBocmFzZTogJ3N0aWxsZWQgYXQgMTE6NDIgUE0nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmYWN0LWlud2FyZCcsXG4gICAgICAgIGxhYmVsOiAnR2xhc3Mgc2hhdHRlcmVkIGlud2FyZCcsXG4gICAgICAgIG9mZmljaWFsUGhyYXNlOiAnY3J5c3RhbCBzaGF0dGVyZWQgaW53YXJkJyxcbiAgICAgICAgbWFyZ2luUGhyYXNlOiAnZ2xhc3MgZnJhY3R1cmVkIGlud2FyZCcsXG4gICAgICB9LFxuICAgIF0sXG4gICAgb2ZmaWNpYWxQYXJhZ3JhcGhzOiBbXG4gICAgICAnVGhlIENyb3duIHN1Ym1pdHMgRXhoaWJpdCBBOiB0aGUgRGVmZW5kYW50XHUyMDE5cyBicmFzcyBwb2NrZXQgd2F0Y2gsIHJlY292ZXJlZCBiZXNpZGUgdGhlIGd1aWxkIHZhdWx0IHRocmVzaG9sZC4gSXRzIHt7ZmFjdC0xMTQyfX0sIGNvaW5jaWRpbmcgcHJlY2lzZWx5IHdpdGggdGhlIGZvcmNlZCBsYXRjaC4nLFxuICAgICAgJ0luc3BlY3Rpb24gY29uZmlybXMgdGhlIHt7ZmFjdC1pbndhcmR9fSB1bmRlciBibHVudCBpbXBhY3RcdTIwMTRwcm9vZiBvZiBhIHZpb2xlbnQgc3RydWdnbGUgYXMgTWVyY2VyIHByaWVkIG9wZW4gaGVyIG1hc3Rlclx1MjAxOXMgaXJvbiBkb29yLicsXG4gICAgXSxcbiAgICBtYXJnaW5MZWFkSW46XG4gICAgICAnRnJvbSB0aGUgYmFjayBjbGVya1x1MjAxOXMgYmVuY2ggSSB3YXRjaCB0aGUgYmFpbGlmZiBsYXkgdGhlIHdhdGNoIG9uIGdyZWVuIGJhaXplLiBJdHMge3tmYWN0LTExNDJ9fSwgYW5kIHRoZSB7e2ZhY3QtaW53YXJkfX0gaW4gYSB0aWdodCBzcGlkZXJ3ZWIuJyxcbiAgICBzbG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2IxLXBlcmNlcHR1YWwnLFxuICAgICAgICBjYXRlZ29yeTogJ3BlcmNlcHR1YWwnLFxuICAgICAgICBwcm9tcHRMYWJlbDogJ1BlcmNlcHR1YWwgRGV0YWlsJyxcbiAgICAgICAgcHJlZml4VGV4dDogJ1lldCBsZWFuaW5nIGZvcndhcmQgcGFzdCB0aGUganVyb3IgcmFpbCwgSSBub3RpY2UgJyxcbiAgICAgICAgc3VmZml4VGV4dDogJy4nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiMS1wLXN5bXAnLFxuICAgICAgICAgICAgdGV4dDogJ2EgZnJlc2ggYnJ1aXNlIHJpbmdpbmcgQ2xhcmFcdTIwMTlzIGxlZnQgd3Jpc3QsIHNoYXBlZCBsaWtlIHRoZSBoZWF2eSBicmFzcyBsYXRjaCB0aGF0IHNsYW1zIHNodXQgb24gaXRzIG93bicsXG4gICAgICAgICAgICBzaG9ydFRhZzogJ09ic2VydmFudCBFbXBhdGh5JyxcbiAgICAgICAgICAgIHN5bXBhdGh5RGVsdGE6IDE4LFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnTm90aWNpbmcgdGhlIHdyaXN0IGJydWlzZSByZWZyYW1lcyB0aGUgaW53YXJkLXNoYXR0ZXJlZCBjcnlzdGFsIGFzIGFuIGluanVyeSwgbm90IGFuIGF0dGFjay4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiMS1wLW5ldXQnLFxuICAgICAgICAgICAgdGV4dDogJ3RoZSBiYWlsaWZmXHUyMDE5cyBnbG92ZWQgdGh1bWIgbGVhdmluZyBhIGZhaW50IGNoYWxrIHNtdWRnZSBiZXNpZGUgdGhlIFJvbWFuIG51bWVyYWxzJyxcbiAgICAgICAgICAgIHNob3J0VGFnOiAnRGV0YWNoZWQgUmVjb3JkJyxcbiAgICAgICAgICAgIHN5bXBhdGh5RGVsdGE6IDIsXG4gICAgICAgICAgICBjcmFmdE5vdGU6ICdBIGNvb2wgcHJvY2VkdXJhbCBkZXRhaWwga2VlcHMgdGhlIHJlYWRlciBzdXNwZW5kZWQgYmV0d2VlbiBkb3VidCBhbmQganVkZ21lbnQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYjEtcC1jb25kJyxcbiAgICAgICAgICAgIHRleHQ6ICdhIHNtZWFyIG9mIGRhcmsgdmF1bHQtZG9vciBncmVhc2Ugc3RpbGwgbG9kZ2VkIGJlbmVhdGggdGhlIHdhdGNoXHUyMDE5cyB3aW5kaW5nIGNyb3duJyxcbiAgICAgICAgICAgIHNob3J0VGFnOiAnUHJvc2VjdXRvcmlhbCBFeWUnLFxuICAgICAgICAgICAgc3ltcGF0aHlEZWx0YTogLTE2LFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnSGlnaGxpZ2h0aW5nIHRoZSB2YXVsdCBncmVhc2UgcmVpbmZvcmNlcyB0aGUgQ3Jvd25cdTIwMTlzIHRpbWVsaW5lIG9mIGZvcmNlZCBlbnRyeS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiMS1wLWNvbnRyYScsXG4gICAgICAgICAgICB0ZXh0OiAndGhlIHdhdGNoIGhhbmRzIGNsZWFybHkgcmVzdGluZyBhdCAxMDoxNSBQTSwgbG9uZyBiZWZvcmUgdGhlIGd1aWxkIGhhbGwgZXZlbiBsb2NrZWQgaXRzIGRvb3JzJyxcbiAgICAgICAgICAgIHNob3J0VGFnOiAnQWx0ZXJzIFRpbWUnLFxuICAgICAgICAgICAgc3ltcGF0aHlEZWx0YTogMCxcbiAgICAgICAgICAgIGNvbnRyYWRpY3RzRmFjdElkOiAnZmFjdC0xMTQyJyxcbiAgICAgICAgICAgIGNvbnRyYWRpY3Rpb25SZWFzb246XG4gICAgICAgICAgICAgICdDb250cmFkaWN0cyBQaW5uZWQgRmFjdCBcIldhdGNoIHN0b3BwZWQgYXQgMTE6NDIgUE0uXCIgQW4gYWx0ZXJuYXRlIHBlcnNwZWN0aXZlIGNoYW5nZXMgaW50ZXJwcmV0YXRpb24sIG5ldmVyIHRoZSBvYmplY3RpdmUgcmVjb3JkLicsXG4gICAgICAgICAgICBjcmFmdE5vdGU6ICdGYWN0IHZpb2xhdGlvbi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2IxLWRpY3Rpb24nLFxuICAgICAgICBjYXRlZ29yeTogJ2RpY3Rpb24nLFxuICAgICAgICBwcm9tcHRMYWJlbDogJ0RpY3Rpb24gQ2hvaWNlJyxcbiAgICAgICAgcHJlZml4VGV4dDogJ1VuZGVyIHRoZSBzcHV0dGVyaW5nIGdhc2xpZ2h0LCB0aGUgYnJva2VuIHRpbWVwaWVjZSByZXN0cyBvbiB0aGUgdGFibGUgbGlrZSAnLFxuICAgICAgICBzdWZmaXhUZXh0OiAnLicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2IxLWQtc3ltcCcsXG4gICAgICAgICAgICB0ZXh0OiAnYSB3b3VuZGVkIGhlaXJsb29tXHUyMDE0YW4gYXBwcmVudGljZVx1MjAxOXMgc29sZSBrZWVwc2FrZSBjYXVnaHQgaW4gYSB0cmFwJyxcbiAgICAgICAgICAgIHNob3J0VGFnOiAnVGVuZGVyIEZyYW1pbmcnLFxuICAgICAgICAgICAgc3ltcGF0aHlEZWx0YTogMTUsXG4gICAgICAgICAgICBjcmFmdE5vdGU6ICdXb3JkcyBsaWtlIFwid291bmRlZCBoZWlybG9vbVwiIGFuZCBcImtlZXBzYWtlXCIgaW52aXRlIGVtb3Rpb25hbCB3YXJtdGguJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYjEtZC1uZXV0JyxcbiAgICAgICAgICAgIHRleHQ6ICdhIHNpbGVudCBicmFzcyBpbnN0cnVtZW50IHdhaXRpbmcgZm9yIHNvbWVvbmUgdG8gcmVhZCBpdHMgZ2VhcndvcmsgcGxhaW5seScsXG4gICAgICAgICAgICBzaG9ydFRhZzogJ01lYXN1cmVkIFRvbmUnLFxuICAgICAgICAgICAgc3ltcGF0aHlEZWx0YTogMCxcbiAgICAgICAgICAgIGNyYWZ0Tm90ZTogJ1RlY2huaWNhbCBkaWN0aW9uIHNpZ25hbHMgaW1wYXJ0aWFsaXR5IHdpdGhvdXQgbnVkZ2luZyB0aGUgZ2FsbGVyeS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiMS1kLWNvbmQnLFxuICAgICAgICAgICAgdGV4dDogJ2EgZGFtbmluZyBpcm9uIHdpdG5lc3NcdTIwMTRhIHNpbGVudCBhY2NvbXBsaWNlIGNhdWdodCByZWQtaGFuZGVkIGF0IHRoZSBzY2VuZScsXG4gICAgICAgICAgICBzaG9ydFRhZzogJ0hhcnNoIERpY3Rpb24nLFxuICAgICAgICAgICAgc3ltcGF0aHlEZWx0YTogLTE1LFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnQ2hhcmdlZCBsZWdhbCBtZXRhcGhvcnMgKFwiZGFtbmluZ1wiLCBcImFjY29tcGxpY2VcIikgaGFyZGVuIHRoZSBnYWxsZXJ5IGFnYWluc3QgaGVyLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYjEtcmVhY3Rpb24nLFxuICAgICAgICBjYXRlZ29yeTogJ3JlYWN0aW9uJyxcbiAgICAgICAgcHJvbXB0TGFiZWw6ICdJbnRlcm5hbCBSZWFjdGlvbicsXG4gICAgICAgIHByZWZpeFRleHQ6ICdNeSBuaWIgaG92ZXJzIGFib3ZlIHRoZSBsZWRnZXI7ICcsXG4gICAgICAgIHN1ZmZpeFRleHQ6ICcnLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiMS1yLXN5bXAnLFxuICAgICAgICAgICAgdGV4dDogJ0kgd29uZGVyIGhvdyBtYW55IGluIHRoZSBnYWxsZXJ5IGhhdmUgZXZlciBmZWx0IGFuIG9hayBkb29yIGJvbHQgc2h1dCBvbiB0aGVpciBvd24gaGFuZCBpbiB0aGUgZGFyay4nLFxuICAgICAgICAgICAgc2hvcnRUYWc6ICdRdWlldCBEb3VidCcsXG4gICAgICAgICAgICBzeW1wYXRoeURlbHRhOiAxMixcbiAgICAgICAgICAgIGNyYWZ0Tm90ZTogJ0ludml0aW5nIHRoZSByZWFkZXIgdG8gaW1hZ2luZSBDbGFyYVx1MjAxOXMgcGh5c2ljYWwgZXhwZXJpZW5jZSBkZWVwZW5zIHN5bXBhdGh5LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2IxLXItY29uZCcsXG4gICAgICAgICAgICB0ZXh0OiAnZXZlbiBmcm9tIHRoZSBiYWNrIHJvdywgdGhlIGNsb2Nrd29yayBwcmVjaXNpb24gb2YgdGhlIFByb3NlY3V0b3JcdTIwMTlzIHRpbWVsaW5lIGlzIGRpZmZpY3VsdCB0byBkaXNtaXNzLicsXG4gICAgICAgICAgICBzaG9ydFRhZzogJ0dydWRnaW5nIEFzc2VudCcsXG4gICAgICAgICAgICBzeW1wYXRoeURlbHRhOiAtMTIsXG4gICAgICAgICAgICBjcmFmdE5vdGU6ICdBY2tub3dsZWRnaW5nIHRoZSBQcm9zZWN1dG9yXHUyMDE5cyBsb2dpYyBsZW5kcyBpbnN0aXR1dGlvbmFsIHdlaWdodCB0byBndWlsdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgbWFyZ2luT3V0cm86ICdKdXJvciBUaHJlZSBsZWFucyBjbG9zZXIgdG8gZXhhbWluZSB0aGUgY3JhY2tlZCBmYWNlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JlYXQtMicsXG4gICAgcm9tYW5OdW1lcmFsOiAnSUknLFxuICAgIHRpdGxlOiAnVGhlIENvcnJpZG9yIGF0IDExOjQ0IFBNJyxcbiAgICB0aW1lc3RhbXA6ICcxMDo0MCBBTSBcdTAwQjcgTmlnaHQgV2F0Y2htYW5cdTIwMTlzIFRlc3RpbW9ueScsXG4gICAgZG9ja2V0U3VidGl0bGU6ICdUZXN0aW1vbnkgb2YgV2F0Y2htYW4gU2lsYXMgR3JlYXZlcycsXG4gICAgZmFjdFBpbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmYWN0LTExNDQnLFxuICAgICAgICBsYWJlbDogJ0V4aXRlZCBjb3JyaWRvciBhdCAxMTo0NCBQTScsXG4gICAgICAgIG9mZmljaWFsUGhyYXNlOiAnZGVwYXJ0ZWQgdGhlIHZhdWx0IGNvcnJpZG9yIGF0IDExOjQ0IFBNJyxcbiAgICAgICAgbWFyZ2luUGhyYXNlOiAnc3RlcHBlZCBvdXQgb2YgdGhlIGNvcnJpZG9yIGF0IDExOjQ0IFBNJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmFjdC1uby1sZWRnZXInLFxuICAgICAgICBsYWJlbDogJ05vIGxlZGdlciBmb3VuZCBvbiBoZXIgcGVyc29uJyxcbiAgICAgICAgb2ZmaWNpYWxQaHJhc2U6ICdubyBsZWRnZXIgd2FzIHJlY292ZXJlZCB1cG9uIGhlciBwZXJzb24nLFxuICAgICAgICBtYXJnaW5QaHJhc2U6ICdubyBsZWRnZXIgd2FzIGZvdW5kIGluIGhlciBjb2F0IG9yIHNhdGNoZWwnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG9mZmljaWFsUGFyYWdyYXBoczogW1xuICAgICAgJ1dhdGNobWFuIEdyZWF2ZXMgc3dlYXJzIHVuZGVyIG9hdGggdGhhdCB0aGUgRGVmZW5kYW50IHt7ZmFjdC0xMTQ0fX0sIGJyZWF0aGxlc3MgYW5kIHVuYW5ub3VuY2VkLCB0d28gbWludXRlcyBhZnRlciB0aGUgd2F0Y2ggY2Vhc2VkIHRpY2tpbmcuJyxcbiAgICAgICdBbHRob3VnaCB7e2ZhY3Qtbm8tbGVkZ2VyfX0gd2hlbiBkZXRhaW5lZCBhdCB0aGUgY291cnR5YXJkIGdhdGUsIHRoZSBDcm93biBzdWJtaXRzIHNoZSBwYXNzZWQgdGhlIHN0b2xlbiBhY2NvdW50cyB0aHJvdWdoIHRoZSBhbGxleSBncmF0ZS4nLFxuICAgIF0sXG4gICAgbWFyZ2luTGVhZEluOlxuICAgICAgJ0dyZWF2ZXMgZ3JpcHMgdGhlIHdpdG5lc3MgcmFpbC4gSGUgcmVwZWF0cyB0aGF0IENsYXJhIHt7ZmFjdC0xMTQ0fX0sIGFuZCBhZG1pdHMge3tmYWN0LW5vLWxlZGdlcn19IHdoZW4gaGUgc3RvcHBlZCBoZXIuJyxcbiAgICBzbG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2IyLXBlcmNlcHR1YWwnLFxuICAgICAgICBjYXRlZ29yeTogJ3BlcmNlcHR1YWwnLFxuICAgICAgICBwcm9tcHRMYWJlbDogJ1BlcmNlcHR1YWwgRGV0YWlsJyxcbiAgICAgICAgcHJlZml4VGV4dDogJ0FzIEdyZWF2ZXMgc3BlYWtzLCBJIGNhdGNoICcsXG4gICAgICAgIHN1ZmZpeFRleHQ6ICcuJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYjItcC1zeW1wJyxcbiAgICAgICAgICAgIHRleHQ6ICdoaXMgZXllcyBmbGlja2luZyB0d2ljZSB0b3dhcmQgdGhlIGd1aWxkIG1hc3Rlclx1MjAxOXMgZW1wdHkgY2hhaXIsIGFzIGlmIHJlY2l0aW5nIGEgcmVoZWFyc2VkIHNjcmlwdCcsXG4gICAgICAgICAgICBzaG9ydFRhZzogJ0tlZW4gU3VzcGljaW9uJyxcbiAgICAgICAgICAgIHN5bXBhdGh5RGVsdGE6IDE4LFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnU3BvdHRpbmcgdGhlIHdpdG5lc3NcdTIwMTlzIG5lcnZvdXMgZ2xhbmNlcyB1bmRlcmN1dHMgaGlzIGNlcnRhaW50eSB3aXRob3V0IGNoYW5naW5nIGhpcyB3b3Jkcy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiMi1wLW5ldXQnLFxuICAgICAgICAgICAgdGV4dDogJ3RoZSByYWluIHRhcHBpbmcgc3RlYWRpbHkgYWdhaW5zdCB0aGUgaGlnaCB0cmFuc29tIHdpbmRvdyBhYm92ZSB0aGUgd2l0bmVzcyBib3gnLFxuICAgICAgICAgICAgc2hvcnRUYWc6ICdBdG1vc3BoZXJpYyBQYXVzZScsXG4gICAgICAgICAgICBzeW1wYXRoeURlbHRhOiAwLFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnRW52aXJvbm1lbnRhbCBkZXRhaWwgZ3JvdW5kcyB0aGUgc2NlbmUgd2l0aG91dCB0YWtpbmcgc2lkZXMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYjItcC1jb25kJyxcbiAgICAgICAgICAgIHRleHQ6ICd0aGUgaXJvbiBrZXlyaW5nIHRyZW1ibGluZyBvbiBoaXMgYmVsdFx1MjAxNHRoZSBnZW51aW5lIGZhdGlndWUgb2YgYSBtYW4gc3RhcnRsZWQgYnkgYW4gaW50cnVkZXInLFxuICAgICAgICAgICAgc2hvcnRUYWc6ICdDcmVkaXRpbmcgV2l0bmVzcycsXG4gICAgICAgICAgICBzeW1wYXRoeURlbHRhOiAtMTYsXG4gICAgICAgICAgICBjcmFmdE5vdGU6ICdIdW1hbml6aW5nIHRoZSB3YXRjaG1hbiBzdHJlbmd0aGVucyB0aGUgcHJvc2VjdXRpb25cdTIwMTlzIGFjY291bnQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYjItcC1jb250cmEnLFxuICAgICAgICAgICAgdGV4dDogJ3RoZSBjb3JyaWRvciBsb2dib29rIHByb3ZpbmcgQ2xhcmEgbmV2ZXIgbGVmdCB0aGUgd29ya3Nob3AgdW50aWwgd2VsbCBwYXN0IDE6MDAgQU0nLFxuICAgICAgICAgICAgc2hvcnRUYWc6ICdBbHRlcnMgRXhpdCcsXG4gICAgICAgICAgICBzeW1wYXRoeURlbHRhOiAwLFxuICAgICAgICAgICAgY29udHJhZGljdHNGYWN0SWQ6ICdmYWN0LTExNDQnLFxuICAgICAgICAgICAgY29udHJhZGljdGlvblJlYXNvbjpcbiAgICAgICAgICAgICAgJ0NvbnRyYWRpY3RzIFBpbm5lZCBGYWN0IFwiRXhpdGVkIGNvcnJpZG9yIGF0IDExOjQ0IFBNLlwiIEtlZXAgdGhlIGVzdGFibGlzaGVkIHRpbWVsaW5lIGludGFjdCBhbmQgcmVmcmFtZSBpdHMgbWVhbmluZyBpbnN0ZWFkLicsXG4gICAgICAgICAgICBjcmFmdE5vdGU6ICdGYWN0IHZpb2xhdGlvbi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2IyLWRpY3Rpb24nLFxuICAgICAgICBjYXRlZ29yeTogJ2RpY3Rpb24nLFxuICAgICAgICBwcm9tcHRMYWJlbDogJ0RpY3Rpb24gQ2hvaWNlJyxcbiAgICAgICAgcHJlZml4VGV4dDogJ1R3byBtaW51dGVzIGJldHdlZW4gMTE6NDIgYW5kIDExOjQ0XHUyMDE0dGhlIFByb3NlY3V0b3IgY2FsbHMgaXQgZmxpZ2h0OyBpbiBteSBtYXJnaW4gaXQgcmVhZHMgYXMgJyxcbiAgICAgICAgc3VmZml4VGV4dDogJy4nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiMi1kLXN5bXAnLFxuICAgICAgICAgICAgdGV4dDogJ2EgZnJhbnRpYyBzY3JhbWJsZSB0byBzdW1tb24gaGVscCBhZnRlciBkaXNjb3ZlcmluZyB0aGUgdmF1bHQgYWxyZWFkeSByYW5zYWNrZWQnLFxuICAgICAgICAgICAgc2hvcnRUYWc6ICdQcm90ZWN0aXZlIExlbnMnLFxuICAgICAgICAgICAgc3ltcGF0aHlEZWx0YTogMTUsXG4gICAgICAgICAgICBjcmFmdE5vdGU6ICdSZWZyYW1pbmcgXCJmbGlnaHRcIiBhcyBcInN1bW1vbmluZyBoZWxwXCIgZmxpcHMgdGhlIHNhbWUgMTIwIHNlY29uZHMgY29tcGxldGVseS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiMi1kLW5ldXQnLFxuICAgICAgICAgICAgdGV4dDogJ2FuIHVuYWNjb3VudGVkIGludGVydmFsIG9mIHR3byBtaW51dGVzIGluIGFuIHVubGl0IGhhbGx3YXknLFxuICAgICAgICAgICAgc2hvcnRUYWc6ICdTdHJpY3QgTmV1dHJhbGl0eScsXG4gICAgICAgICAgICBzeW1wYXRoeURlbHRhOiAwLFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnQ2xpbmljYWwgcGhyYXNpbmcgbGVhdmVzIHRoZSBtb3RpdmUgb3Blbi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiMi1kLWNvbmQnLFxuICAgICAgICAgICAgdGV4dDogJ2EgY2FsY3VsYXRlZCBkYXNoIHRvIHN0YXNoIHRoZSBjb250cmFiYW5kIGJlZm9yZSB0aGUgZ2F0ZSBiZWxsIHNvdW5kZWQnLFxuICAgICAgICAgICAgc2hvcnRUYWc6ICdJbmNyaW1pbmF0aW5nIExlbnMnLFxuICAgICAgICAgICAgc3ltcGF0aHlEZWx0YTogLTE1LFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnQWN0aW9uIHZlcmJzIGxpa2UgXCJzdGFzaFwiIGFuZCBcImNhbGN1bGF0ZWQgZGFzaFwiIGltcGx5IHByZW1lZGl0YXRpb24uJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiMi1yZWFjdGlvbicsXG4gICAgICAgIGNhdGVnb3J5OiAncmVhY3Rpb24nLFxuICAgICAgICBwcm9tcHRMYWJlbDogJ0ludGVybmFsIFJlYWN0aW9uJyxcbiAgICAgICAgcHJlZml4VGV4dDogJ0kgdW5kZXJsaW5lIHRoZSBlbXB0eS1oYW5kZWQgc2VhcmNoIHR3aWNlOiAnLFxuICAgICAgICBzdWZmaXhUZXh0OiAnJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYjItci1zeW1wJyxcbiAgICAgICAgICAgIHRleHQ6ICdhIHRoaWVmIHdobyBkcm9wcyBoZXIgb3duIHdhdGNoIHlldCB2YW5pc2hlcyBhIGxlYXRoZXIgbGVkZ2VyIGludG8gdGhpbiBhaXIgc3RyYWlucyBiZWxpZWYuJyxcbiAgICAgICAgICAgIHNob3J0VGFnOiAnU2tlcHRpY2FsIE1hcmdpbicsXG4gICAgICAgICAgICBzeW1wYXRoeURlbHRhOiAxMixcbiAgICAgICAgICAgIGNyYWZ0Tm90ZTogJ1F1ZXN0aW9uaW5nIHRoZSBtaXNzaW5nIGV2aWRlbmNlIHNoaWZ0cyByZWFkZXIgZm9jdXMgb250byB0aGUgQ3Jvd25cdTIwMTlzIGdhcC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiMi1yLWNvbmQnLFxuICAgICAgICAgICAgdGV4dDogJ2FuIGFwcHJlbnRpY2Ugd2hvIGtub3dzIGV2ZXJ5IGFpci1zaGFmdCBpbiB0aGUgZ3VpbGRoYWxsIHdvdWxkIG5ldmVyIGNhcnJ5IHN0b2xlbiBwYWdlcyBwYXN0IHRoZSBnYXRlLicsXG4gICAgICAgICAgICBzaG9ydFRhZzogJ1N1c3BpY2lvdXMgTWFyZ2luJyxcbiAgICAgICAgICAgIHN5bXBhdGh5RGVsdGE6IC0xMixcbiAgICAgICAgICAgIGNyYWZ0Tm90ZTogJ1R1cm5pbmcgaGVyIGZhbWlsaWFyaXR5IHdpdGggdGhlIGJ1aWxkaW5nIGludG8gc3VzcGljaW9uIGRlZXBlbnMgY29uZGVtbmF0aW9uLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBtYXJnaW5PdXRybzogJ0EgbG93IG11cm11ciByaXBwbGVzIGFjcm9zcyB0aGUgcHVibGljIGdhbGxlcnkgYmVoaW5kIG1lLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JlYXQtMycsXG4gICAgcm9tYW5OdW1lcmFsOiAnSUlJJyxcbiAgICB0aXRsZTogJ0NsYXJhIE1lcmNlciBhdCB0aGUgQmFyJyxcbiAgICB0aW1lc3RhbXA6ICcxMToyMCBBTSBcdTAwQjcgQ3Jvc3MtRXhhbWluYXRpb24nLFxuICAgIGRvY2tldFN1YnRpdGxlOiAnRGVtZWFub3Igb2YgdGhlIEFjY3VzZWQgVW5kZXIgUXVlc3Rpb25pbmcnLFxuICAgIGZhY3RQaW5zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmFjdC10cmVtYmxlZCcsXG4gICAgICAgIGxhYmVsOiAnRGVmZW5kYW50XHUyMDE5cyBoYW5kcyB0cmVtYmxlZCcsXG4gICAgICAgIG9mZmljaWFsUGhyYXNlOiAndGhlIERlZmVuZGFudFx1MjAxOXMgaGFuZHMgdmlzaWJseSB0cmVtYmxlZCcsXG4gICAgICAgIG1hcmdpblBocmFzZTogJ0NsYXJhXHUyMDE5cyBmaW5nZXJzIHRyZW1ibGVkIGFnYWluc3QgdGhlIHdvb2QnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmYWN0LXZvaWNlJyxcbiAgICAgICAgbGFiZWw6ICdWb2ljZSBicm9rZSBvbiBzZWNvbmQgcXVlc3Rpb24nLFxuICAgICAgICBvZmZpY2lhbFBocmFzZTogJ2hlciB2b2ljZSBmcmFjdHVyZWQgdXBvbiB0aGUgc2Vjb25kIGlucXVpcnknLFxuICAgICAgICBtYXJnaW5QaHJhc2U6ICdoZXIgdm9pY2UgYnJva2Ugb24gdGhlIHNlY29uZCBxdWVzdGlvbicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgb2ZmaWNpYWxQYXJhZ3JhcGhzOiBbXG4gICAgICAnV2hlbiBwcmVzc2VkIG9uIGhvdyBoZXIgd2F0Y2ggcmVhY2hlZCB0aGUgdmF1bHQgZmxvb3IsIHt7ZmFjdC10cmVtYmxlZH19IGFnYWluc3QgdGhlIGRvY2sgcmFpbCwgYW5kIHt7ZmFjdC12b2ljZX19LicsXG4gICAgICAnU3VjaCBmYWx0ZXJpbmcgY29tcG9zdXJlIGJlZm9yZSBwbGFpbiBldmlkZW5jZSBzcGVha3MgdG8gdGhlIGNvbnNjaWVuY2Ugb2YgdGhlIGd1aWx0eS4nLFxuICAgIF0sXG4gICAgbWFyZ2luTGVhZEluOlxuICAgICAgJ1Byb3NlY3V0b3IgSGFsc3RlYWQgc3RlcHMgY2xvc2UgdG8gdGhlIGRvY2suIHt7ZmFjdC10cmVtYmxlZH19LCBhbmQge3tmYWN0LXZvaWNlfX0uJyxcbiAgICBzbG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2IzLXBlcmNlcHR1YWwnLFxuICAgICAgICBjYXRlZ29yeTogJ3BlcmNlcHR1YWwnLFxuICAgICAgICBwcm9tcHRMYWJlbDogJ1BlcmNlcHR1YWwgRGV0YWlsJyxcbiAgICAgICAgcHJlZml4VGV4dDogJ09ubHkgZnJvbSBteSBsb3cgZGVzayBhbmdsZSBjYW4gb25lIHNlZSAnLFxuICAgICAgICBzdWZmaXhUZXh0OiAnLicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2IzLXAtc3ltcCcsXG4gICAgICAgICAgICB0ZXh0OiAnaG93IHRoaW5seSBjbGFkIHNoZSBpcyBpbiB0aGUgZHJhZnR5IGhhbGwsIGhlciBrbnVja2xlcyB3aGl0ZSBmcm9tIGNvbGQgYW5kIGV4aGF1c3Rpb24gYWZ0ZXIgdGhyZWUgbmlnaHRzIGluIHJlbWFuZCcsXG4gICAgICAgICAgICBzaG9ydFRhZzogJ0h1bWFuaXppbmcgRGV0YWlsJyxcbiAgICAgICAgICAgIHN5bXBhdGh5RGVsdGE6IDE4LFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnTGlua2luZyB0aGUgdHJlbW9yIHRvIGNvbGQgYW5kIHNsZWVwbGVzc25lc3MgdHJhbnNmb3JtcyBndWlsdCBpbnRvIHZ1bG5lcmFiaWxpdHkuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYjMtcC1uZXV0JyxcbiAgICAgICAgICAgIHRleHQ6ICd0aGUgYnJhc3MgcmFpbCBwb2xpc2hlZCBzbW9vdGggYnkgZGVjYWRlcyBvZiBlYXJsaWVyIGRlZmVuZGFudHMgZ3JpcHBpbmcgdGhlIGV4YWN0IHNhbWUgc3BvdCcsXG4gICAgICAgICAgICBzaG9ydFRhZzogJ0hpc3RvcmljYWwgR2F6ZScsXG4gICAgICAgICAgICBzeW1wYXRoeURlbHRhOiAyLFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnV2lkZW5pbmcgdGhlIGZyYW1lIHR1cm5zIHRoZSBtb21lbnQgaW50byBhIHF1aWV0IHJlZmxlY3Rpb24gb24gY291cnRyb29tIHJpdHVhbC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiMy1wLWNvbmQnLFxuICAgICAgICAgICAgdGV4dDogJ2hlciBleWVzIGRhcnRpbmcgYXdheSBmcm9tIHRoZSBicm9rZW4gd2F0Y2ggdGhlIGluc3RhbnQgSGFsc3RlYWQgbGlmdHMgaXQgdG93YXJkIHRoZSBsYW1wJyxcbiAgICAgICAgICAgIHNob3J0VGFnOiAnR3VpbHR5IEN1ZScsXG4gICAgICAgICAgICBzeW1wYXRoeURlbHRhOiAtMTYsXG4gICAgICAgICAgICBjcmFmdE5vdGU6ICdGb2N1c2luZyBvbiBhdmVydGVkIGV5ZXMgY3VlcyB0aGUgcmVhZGVyIHRvIHN1c3BlY3QgY29uY2VhbG1lbnQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYjMtcC1jb250cmEnLFxuICAgICAgICAgICAgdGV4dDogJ2hlciBoYW5kcyByZXN0aW5nIGNvbXBsZXRlbHkgc3RlYWR5IGFuZCBjb21wb3NlZCBhcyBzaGUgYW5zd2VycyB3aXRob3V0IGEgc2luZ2xlIGZhbHRlcicsXG4gICAgICAgICAgICBzaG9ydFRhZzogJ0RlbmllcyBUcmVtb3InLFxuICAgICAgICAgICAgc3ltcGF0aHlEZWx0YTogMCxcbiAgICAgICAgICAgIGNvbnRyYWRpY3RzRmFjdElkOiAnZmFjdC10cmVtYmxlZCcsXG4gICAgICAgICAgICBjb250cmFkaWN0aW9uUmVhc29uOlxuICAgICAgICAgICAgICAnQ29udHJhZGljdHMgUGlubmVkIEZhY3QgXCJEZWZlbmRhbnRcdTIwMTlzIGhhbmRzIHRyZW1ibGVkLlwiIFlvdSBtdXN0IGtlZXAgaGVyIHBoeXNpY2FsIHRyZW1vciBpbnRhY3QgYW5kIHJlLWV4YW1pbmUgd2h5IHNoZSB0cmVtYmxlZC4nLFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnRmFjdCB2aW9sYXRpb24uJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiMy1kaWN0aW9uJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdkaWN0aW9uJyxcbiAgICAgICAgcHJvbXB0TGFiZWw6ICdEaWN0aW9uIENob2ljZScsXG4gICAgICAgIHByZWZpeFRleHQ6ICdXaGVuIGhlciBhbnN3ZXIgY2F0Y2hlcyBpbiBoZXIgdGhyb2F0LCBpdCBzb3VuZHMgbGVzcyBsaWtlIGV2YXNpb24gdGhhbiAnLFxuICAgICAgICBzdWZmaXhUZXh0OiAnLicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2IzLWQtc3ltcCcsXG4gICAgICAgICAgICB0ZXh0OiAndGhlIHF1aWV0IHRlcnJvciBvZiBhbiBpbm5vY2VudCB3b3JrZXIgcmVhbGl6aW5nIG5vIG9uZSBpbiBhdXRob3JpdHkgaW50ZW5kcyB0byBsaXN0ZW4nLFxuICAgICAgICAgICAgc2hvcnRUYWc6ICdDb21wYXNzaW9uYXRlIFZvaWNlJyxcbiAgICAgICAgICAgIHN5bXBhdGh5RGVsdGE6IDE1LFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnTmFtaW5nIHBvd2VybGVzc25lc3MgZXZva2VzIG1vcmFsIHN5bXBhdGh5IGZyb20gdGhlIHJlYWRlci4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiMy1kLW5ldXQnLFxuICAgICAgICAgICAgdGV4dDogJ3RoZSBzdHJhaW5lZCBjYWRlbmNlIG9mIGFueW9uZSBzcGVha2luZyBmb3IgdGhlIGZpcnN0IHRpbWUgaW4gYSB2YXVsdGVkIGhhbGwnLFxuICAgICAgICAgICAgc2hvcnRUYWc6ICdQbGFpbiBPYnNlcnZhdGlvbicsXG4gICAgICAgICAgICBzeW1wYXRoeURlbHRhOiAwLFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnRXZlcnlkYXkgbGFuZ3VhZ2UgZGUtZXNjYWxhdGVzIHRoZSBQcm9zZWN1dG9yXHUyMDE5cyBkcmFtYS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiMy1kLWNvbmQnLFxuICAgICAgICAgICAgdGV4dDogJ2EgcmVoZWFyc2VkIGFsaWJpIGNyYWNraW5nIHVuZGVyIHRoZSBmaXJzdCBzaGFycCB0YXAgb2YgY3Jvc3MtZXhhbWluYXRpb24nLFxuICAgICAgICAgICAgc2hvcnRUYWc6ICdQcm9zZWN1dG9yaWFsIFRvbmUnLFxuICAgICAgICAgICAgc3ltcGF0aHlEZWx0YTogLTE1LFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnTWV0YXBob3JzIG9mIGNyYWNraW5nIGFuZCByZWhlYXJzYWwgY2FzdCBkb3VidCBvbiBoZXIgaG9uZXN0eS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2IzLXJlYWN0aW9uJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdyZWFjdGlvbicsXG4gICAgICAgIHByb21wdExhYmVsOiAnSW50ZXJuYWwgUmVhY3Rpb24nLFxuICAgICAgICBwcmVmaXhUZXh0OiAnSW4gdGhlIG1hcmdpbiBiZXNpZGUgdGhlIG9mZmljaWFsIHNob3J0aGFuZCwgSSB3cml0ZTogJyxcbiAgICAgICAgc3VmZml4VGV4dDogJycsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2IzLXItc3ltcCcsXG4gICAgICAgICAgICB0ZXh0OiAnXCJGZWFyIGFuZCBndWlsdCB3ZWFyIHRoZSBleGFjdCBzYW1lIHB1bHNlXHUyMDE0b25seSBhIGxhenkgY2xlcmsgbWlzdGFrZXMgb25lIGZvciB0aGUgb3RoZXIuXCInLFxuICAgICAgICAgICAgc2hvcnRUYWc6ICdNb3JhbCBDbGFyaXR5JyxcbiAgICAgICAgICAgIHN5bXBhdGh5RGVsdGE6IDEyLFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnRGlyZWN0bHkgY2hhbGxlbmdpbmcgdGhlIFByb3NlY3V0b3JcdTIwMTlzIGluZmVyZW5jZSBjcnlzdGFsbGl6ZXMgcmVhZGVyIGRvdWJ0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2IzLXItY29uZCcsXG4gICAgICAgICAgICB0ZXh0OiAnXCJZZXQgaWYgc2hlIHRydWx5IHdlbnQgdG8gd2FybiB0aGUgd2F0Y2htYW4sIHdoeSBkaWQgc2hlIG5ldmVyIGNyeSBvdXQgaW4gdGhlIGNvcnJpZG9yP1wiJyxcbiAgICAgICAgICAgIHNob3J0VGFnOiAnTGluZ2VyaW5nIERvdWJ0JyxcbiAgICAgICAgICAgIHN5bXBhdGh5RGVsdGE6IC0xMixcbiAgICAgICAgICAgIGNyYWZ0Tm90ZTogJ1ZvaWNpbmcgYW4gdW5hbnN3ZXJlZCBxdWVzdGlvbiBwdWxscyB0aGUgcmVhZGVyIGJhY2sgdG93YXJkIGNvbmRlbW5hdGlvbi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgbWFyZ2luT3V0cm86ICdIYWxzdGVhZCBmb2xkcyBoaXMgc3BlY3RhY2xlcyBhbmQgcmV0dXJucyB0byBjb3Vuc2VsXHUyMDE5cyB0YWJsZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiZWF0LTQnLFxuICAgIHJvbWFuTnVtZXJhbDogJ0lWJyxcbiAgICB0aXRsZTogJ0JlZm9yZSB0aGUgR2F2ZWwgRmFsbHMnLFxuICAgIHRpbWVzdGFtcDogJzEyOjA1IFBNIFx1MDBCNyBKdXJvcnMgUmV0aXJpbmcnLFxuICAgIGRvY2tldFN1YnRpdGxlOiAnQ2xvc2luZyBFbnRyeSBcdTIwMTQgVGhlIFNhbWUgUmVjb3JkLCBUd28gVHJ1dGhzJyxcbiAgICBmYWN0UGluczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2ZhY3QtZXZpZGVuY2UnLFxuICAgICAgICBsYWJlbDogJ1dhdGNoIHJlbWFpbnMgc2VhbGVkIGluIGV2aWRlbmNlJyxcbiAgICAgICAgb2ZmaWNpYWxQaHJhc2U6ICdFeGhpYml0IEEgcmVtYWlucyBzZWFsZWQgaW4gdGhlIENyb3duIGJveCcsXG4gICAgICAgIG1hcmdpblBocmFzZTogJ3RoZSB3YXRjaCBzdGF5cyBsb2NrZWQgaW5zaWRlIHRoZSBldmlkZW5jZSB0cmF5JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmFjdC1qdXJvcnMnLFxuICAgICAgICBsYWJlbDogJ0p1cm9ycyByaXNlIGZvciBkZWxpYmVyYXRpb24nLFxuICAgICAgICBvZmZpY2lhbFBocmFzZTogJ3RoZSB0d2VsdmUganVyb3JzIHJpc2UgdG8gZGVsaWJlcmF0ZScsXG4gICAgICAgIG1hcmdpblBocmFzZTogJ3RoZSBqdXJvcnMgcmlzZSBpbiBhIGh1c2hlZCBmaWxlIHRvIGRlbGliZXJhdGUnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG9mZmljaWFsUGFyYWdyYXBoczogW1xuICAgICAgJ0Nsb3NpbmcgYXJndW1lbnRzIGNvbmNsdWRlZC4ge3tmYWN0LWV2aWRlbmNlfX0sIGl0cyBzdG9wcGVkIGRpYWwgYSBwZXJtYW5lbnQgbW9udW1lbnQgdG8gdGhlIGhvdXIgb2YgdGhlIGNyaW1lLicsXG4gICAgICAnQXQgdHdlbHZlIG9cdTIwMTljbG9jayBub29uLCB7e2ZhY3QtanVyb3JzfX0uIFRoZSBvZmZpY2lhbCByZWNvcmQgc3RhbmRzIGNvbXBsZXRlIGFuZCB1bmFzc2FpbGFibGUuJyxcbiAgICBdLFxuICAgIG1hcmdpbkxlYWRJbjpcbiAgICAgICdBcyB0aGUgbm9vbiBiZWxsIHRvbGxzLCB7e2ZhY3QtZXZpZGVuY2V9fSBhbmQge3tmYWN0LWp1cm9yc319LicsXG4gICAgc2xvdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiNC1wZXJjZXB0dWFsJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdwZXJjZXB0dWFsJyxcbiAgICAgICAgcHJvbXB0TGFiZWw6ICdGaW5hbCBPYnNlcnZhdGlvbicsXG4gICAgICAgIHByZWZpeFRleHQ6ICdCZWZvcmUgY2xvc2luZyBteSBmb2xpbywgSSBub3RpY2UgJyxcbiAgICAgICAgc3VmZml4VGV4dDogJy4nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiNC1wLXN5bXAnLFxuICAgICAgICAgICAgdGV4dDogJ3RoZSBmb3Jld29tYW4gcGF1c2luZyBhdCB0aGUgZXhpdCB0byBnbGFuY2UgYmFja1x1MjAxNG5vdCBhdCB0aGUgUHJvc2VjdXRvciwgYnV0IGF0IENsYXJhXHUyMDE5cyBicnVpc2VkIHdyaXN0JyxcbiAgICAgICAgICAgIHNob3J0VGFnOiAnVHVybmluZyBUaWRlJyxcbiAgICAgICAgICAgIHN5bXBhdGh5RGVsdGE6IDE2LFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnRW5kaW5nIG9uIHRoZSBmb3Jld29tYW5cdTIwMTlzIGdhemUgbGVhdmVzIHRoZSByZWFkZXIgc2Vuc2luZyBnZW51aW5lIGRvdWJ0IGluIHRoZSBqdXJ5LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2I0LXAtbmV1dCcsXG4gICAgICAgICAgICB0ZXh0OiAnZHVzdCBtb3RlcyBkcmlmdGluZyBzbG93bHkgdGhyb3VnaCB0aGUgcGFsZSBzaGFmdCBvZiBub29uIGxpZ2h0IGJldHdlZW4gYmVuY2ggYW5kIGJhcicsXG4gICAgICAgICAgICBzaG9ydFRhZzogJ1F1aWV0IEFtYmlndWl0eScsXG4gICAgICAgICAgICBzeW1wYXRoeURlbHRhOiAwLFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnQSBzdGlsbCB2aXN1YWwgaW1hZ2UgbGV0cyB0aGUgcmVhZGVyIHdlaWdoIGJvdGggY29sdW1ucyBmb3IgdGhlbXNlbHZlcy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiNC1wLWNvbmQnLFxuICAgICAgICAgICAgdGV4dDogJ3R3byBqdXJvcnMgYWxyZWFkeSBleGNoYW5naW5nIHNvbGVtbiwgc2V0dGxlZCBub2RzIGJlZm9yZSB0aGUgZGVsaWJlcmF0aW9uIGRvb3IgZXZlbiBzaHV0cycsXG4gICAgICAgICAgICBzaG9ydFRhZzogJ0ZvcmVnb25lIFZlcmRpY3QnLFxuICAgICAgICAgICAgc3ltcGF0aHlEZWx0YTogLTE2LFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnU2lnbmFsaW5nIGVhcmx5IGp1cm9yIGFncmVlbWVudCBjbG9zZXMgdGhlIHNjZW5lIHdpdGggZ3JpbSBpbmV2aXRhYmlsaXR5LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYjQtZGljdGlvbicsXG4gICAgICAgIGNhdGVnb3J5OiAnZGljdGlvbicsXG4gICAgICAgIHByb21wdExhYmVsOiAnQ2xvc2luZyBEaWN0aW9uJyxcbiAgICAgICAgcHJlZml4VGV4dDogJ1R3byBjb2x1bW5zIG9uIG9uZSBkZXNrIHNoYXJlIGV2ZXJ5IHNpbmdsZSBwaW5uZWQgZmFjdCwgeWV0IG15IG1hcmdpbiBsZWF2ZXMgYmVoaW5kICcsXG4gICAgICAgIHN1ZmZpeFRleHQ6ICcuJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYjQtZC1zeW1wJyxcbiAgICAgICAgICAgIHRleHQ6ICdhIHF1aWV0IHRlc3RpbW9ueSB0byBodW1hbiBmcmFpbHR5XHUyMDE0cHJvb2YgdGhhdCB0cnV0aCBsaXZlcyBpbiB3aGF0IHRoZSByZWNvcmQgbGVhdmVzIHVuYXNrZWQnLFxuICAgICAgICAgICAgc2hvcnRUYWc6ICdDb21wYXNzaW9uYXRlIExlZ2FjeScsXG4gICAgICAgICAgICBzeW1wYXRoeURlbHRhOiAxNCxcbiAgICAgICAgICAgIGNyYWZ0Tm90ZTogJ0VsZXZhdGluZyB0aGUgdW5hc2tlZCBxdWVzdGlvbnMgZnJhbWVzIHBlcnNwZWN0aXZlIGFzIGFuIGFjdCBvZiBlbXBhdGh5LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2I0LWQtY29uZCcsXG4gICAgICAgICAgICB0ZXh0OiAnYW4gZWNobyBvZiB0aGUgQ3Jvd25cdTIwMTlzIGNvbGQgYXJpdGhtZXRpY1x1MjAxNGV2ZXJ5IHNoYXJkIG9mIGdsYXNzIHBvaW50aW5nIGJhY2sgdG8gdGhlIGRvY2snLFxuICAgICAgICAgICAgc2hvcnRUYWc6ICdTdGVybiBMZWdhY3knLFxuICAgICAgICAgICAgc3ltcGF0aHlEZWx0YTogLTE0LFxuICAgICAgICAgICAgY3JhZnROb3RlOiAnQ2FsbGluZyB0aGUgZXZpZGVuY2UgXCJjb2xkIGFyaXRobWV0aWNcIiBzZWFscyB0aGUgcHJvc2VjdXRvcmlhbCBsZW5zLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBtYXJnaW5PdXRybzogJ0kgYmxvdCB0aGUgaW5rLCBmb2xkIHRoZSByaWJib24sIGFuZCB3YWl0IGZvciB0aGUgZ2F2ZWwuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBBTExfRkFDVF9QSU5TID0gQ09VUlRfQkVBVFMuZmxhdE1hcCgoYikgPT5cbiAgYi5mYWN0UGlucy5tYXAoKHApID0+ICh7IC4uLnAsIGJlYXROdW1lcmFsOiBiLnJvbWFuTnVtZXJhbCwgYmVhdFRpdGxlOiBiLnRpdGxlIH0pKVxuKTtcbiIsICJpbXBvcnQgeyBBbWJpZW50RGVza0NhbnZhcyB9IGZyb20gJy4vYW1iaWVudENhbnZhcyc7XG5pbXBvcnQgeyBDb3VydHJvb21BdWRpbyB9IGZyb20gJy4vYXVkaW9NYW5hZ2VyJztcbmltcG9ydCB7IEFMTF9GQUNUX1BJTlMsIENPVVJUX0JFQVRTIH0gZnJvbSAnLi9zdG9yeURhdGEnO1xuaW1wb3J0IHtcbiAgQmVhdERhdGEsXG4gIENob2ljZU9wdGlvbixcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFBvcnRyYWl0TW9vZCxcbiAgU2VsZWN0ZWRSZWNvcmQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlc2NhcGVIdG1sKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgcmV0dXJuIHN0clxuICAgIC5yZXBsYWNlKC8mL2csICcmYW1wOycpXG4gICAgLnJlcGxhY2UoLzwvZywgJyZsdDsnKVxuICAgIC5yZXBsYWNlKC8+L2csICcmZ3Q7JylcbiAgICAucmVwbGFjZSgvXCIvZywgJyZxdW90OycpO1xufVxuXG5leHBvcnQgY2xhc3MgT3RoZXJNYXJnaW5HYW1lIHtcbiAgcHJpdmF0ZSByb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhbWJpZW50OiBBbWJpZW50RGVza0NhbnZhcztcbiAgcHJpdmF0ZSBhdWRpbzogQ291cnRyb29tQXVkaW87XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIGJlYXRJbmRleCA9IDA7XG4gIHByaXZhdGUgYWN0aXZlU2xvdEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzeW1wYXRoeSA9IDA7IC8vIC0xMDAgdG8gKzEwMFxuICBwcml2YXRlIHNlbGVjdGlvbnM6IE1hcDxzdHJpbmcsIFNlbGVjdGVkUmVjb3JkPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBjb250cmFkaWN0aW9uV2FybmluZ3MgPSAwO1xuICBwcml2YXRlIGxhc3RDb250cmFkaWN0aW9uOiB7IGZhY3RJZDogc3RyaW5nOyBtZXNzYWdlOiBzdHJpbmc7IG9wdGlvbklkOiBzdHJpbmcgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RDcmFmdE5vdGU6IHsgdGV4dDogc3RyaW5nOyB0b25lOiAnc3ltcCcgfCAnY29uZCcgfCAnbmV1dCcgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhpZ2hsaWdodGVkRmFjdElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpbnNwZWN0aW5nV2F0Y2ggPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIHJhZklkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0VHMgPSAwO1xuICBwcml2YXRlIG9uS2V5RG93bkJvdW5kOiAoZTogS2V5Ym9hcmRFdmVudCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblJlc2l6ZVJpYmJvbnNCb3VuZDogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3Rvcihyb290OiBIVE1MRWxlbWVudCwgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMucm9vdCA9IHJvb3Q7XG4gICAgdGhpcy5hbWJpZW50ID0gbmV3IEFtYmllbnREZXNrQ2FudmFzKGNhbnZhcyk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBDb3VydHJvb21BdWRpbygpO1xuXG4gICAgdGhpcy5vbktleURvd25Cb3VuZCA9IChlOiBLZXlib2FyZEV2ZW50KSA9PiB0aGlzLmhhbmRsZUtleURvd24oZSk7XG4gICAgdGhpcy5vblJlc2l6ZVJpYmJvbnNCb3VuZCA9ICgpID0+IHRoaXMudXBkYXRlRmFjdFJpYmJvbnMoKTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5vbktleURvd25Cb3VuZCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVSaWJib25zQm91bmQpO1xuXG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgICB0aGlzLnN0YXJ0TG9vcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydExvb3AoKTogdm9pZCB7XG4gICAgdGhpcy5sYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCB0aWNrID0gKHRzOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oKHRzIC0gdGhpcy5sYXN0VHMpIC8gMTAwMCwgMC4xKTtcbiAgICAgIHRoaXMubGFzdFRzID0gdHM7XG4gICAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuYW1iaWVudC5zdGVwKGR0LCB0aGlzLnN5bXBhdGh5IC8gMTAwKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHVibGljIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICB0aGlzLmFtYmllbnQuc3RlcChkdCwgdGhpcy5zeW1wYXRoeSAvIDEwMCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBhdXNlKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyByZXN1bWUoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICB9XG5cbiAgcHVibGljIGdldFN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBiZWF0ID0gQ09VUlRfQkVBVFNbdGhpcy5iZWF0SW5kZXhdID8/IENPVVJUX0JFQVRTWzBdO1xuICAgIGNvbnN0IGZpbGxlZEluQmVhdCA9IGJlYXQuc2xvdHMuZmlsdGVyKChzKSA9PiB0aGlzLnNlbGVjdGlvbnMuaGFzKHMuaWQpKS5sZW5ndGg7XG4gICAgY29uc3QgdG90YWxBdHRlbXB0cyA9IHRoaXMuc2VsZWN0aW9ucy5zaXplICsgdGhpcy5jb250cmFkaWN0aW9uV2FybmluZ3M7XG4gICAgY29uc3QgY29uc2lzdGVuY3lQY3QgPVxuICAgICAgdG90YWxBdHRlbXB0cyA9PT0gMCA/IDEwMCA6IE1hdGgucm91bmQoKHRoaXMuc2VsZWN0aW9ucy5zaXplIC8gdG90YWxBdHRlbXB0cykgKiAxMDApO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogTWF0aC5hYnModGhpcy5zeW1wYXRoeSkgKiAxMCArIHRoaXMuc2VsZWN0aW9ucy5zaXplICogNTAsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgMyAtIHRoaXMuY29udHJhZGljdGlvbldhcm5pbmdzKSxcbiAgICAgIHN5bXBhdGh5OiB0aGlzLnN5bXBhdGh5LFxuICAgICAgYmVhdEluZGV4OiB0aGlzLmJlYXRJbmRleCxcbiAgICAgIHRvdGFsQmVhdHM6IENPVVJUX0JFQVRTLmxlbmd0aCxcbiAgICAgIHNsb3RzRmlsbGVkSW5CZWF0OiBmaWxsZWRJbkJlYXQsXG4gICAgICB0b3RhbFNsb3RzSW5CZWF0OiBiZWF0LnNsb3RzLmxlbmd0aCxcbiAgICAgIGNvbnRyYWRpY3Rpb25XYXJuaW5nczogdGhpcy5jb250cmFkaWN0aW9uV2FybmluZ3MsXG4gICAgICBjb25zaXN0ZW5jeVBjdCxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIGluc3BlY3RpbmdXYXRjaDogdGhpcy5pbnNwZWN0aW5nV2F0Y2gsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgbmFtZTogJ0NsZXJrIEp1bGlhbiBWYW5jZScsXG4gICAgICAgIHJvbGU6ICdCYWNrLVJvdyBDb3VydHJvb20gQ2xlcmsnLFxuICAgICAgICBtb29kOiB0aGlzLmdldENsZXJrTW9vZCgpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRQcm9zZWN1dG9yTW9vZCgpOiBQb3J0cmFpdE1vb2Qge1xuICAgIGlmICh0aGlzLnN5bXBhdGh5IDw9IC0xNSkgcmV0dXJuIDE7IC8vIFNtdWdcbiAgICBpZiAodGhpcy5zeW1wYXRoeSA+PSAxNSkgcmV0dXJuIDI7IC8vIFVuc2V0dGxlZFxuICAgIHJldHVybiAwOyAvLyBDb21wb3NlZFxuICB9XG5cbiAgcHJpdmF0ZSBnZXRDbGVya01vb2QoKTogUG9ydHJhaXRNb29kIHtcbiAgICBpZiAodGhpcy5sYXN0Q29udHJhZGljdGlvbikgcmV0dXJuIDI7IC8vIFRlbnNlXG4gICAgaWYgKHRoaXMuc3ltcGF0aHkgPj0gMTUpIHJldHVybiAxOyAvLyBFbXBhdGhldGljXG4gICAgaWYgKHRoaXMuc3ltcGF0aHkgPD0gLTE1KSByZXR1cm4gMjsgLy8gQ29uZmxpY3RlZFxuICAgIHJldHVybiAwOyAvLyBPYnNlcnZhbnRcbiAgfVxuXG4gIHByaXZhdGUgZ2V0R2FsbGVyeU1vb2RMYWJlbCgpOiBzdHJpbmcge1xuICAgIGlmICh0aGlzLnN5bXBhdGh5ID49IDQ1KSByZXR1cm4gYFN0aXJyZWQgdG8gU3ltcGF0aHkgKCske3RoaXMuc3ltcGF0aHl9KWA7XG4gICAgaWYgKHRoaXMuc3ltcGF0aHkgPj0gMTUpIHJldHVybiBgTGVhbmluZyB0byBEb3VidCAoKyR7dGhpcy5zeW1wYXRoeX0pYDtcbiAgICBpZiAodGhpcy5zeW1wYXRoeSA8PSAtNDUpIHJldHVybiBgSGFyZGVuZWQgaW4gQ29uZGVtbmF0aW9uICgke3RoaXMuc3ltcGF0aHl9KWA7XG4gICAgaWYgKHRoaXMuc3ltcGF0aHkgPD0gLTE1KSByZXR1cm4gYFN3YXllZCBieSBDcm93biAoJHt0aGlzLnN5bXBhdGh5fSlgO1xuICAgIHJldHVybiBgQmFsYW5jZWQgKCR7dGhpcy5zeW1wYXRoeSA+PSAwID8gJysnIDogJyd9JHt0aGlzLnN5bXBhdGh5fSlgO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3VHJpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGFnZScsIHsgdm9sdW1lOiAwLjcgfSk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5iZWF0SW5kZXggPSAwO1xuICAgIHRoaXMuYWN0aXZlU2xvdEluZGV4ID0gMDtcbiAgICB0aGlzLnN5bXBhdGh5ID0gMDtcbiAgICB0aGlzLnNlbGVjdGlvbnMuY2xlYXIoKTtcbiAgICB0aGlzLmNvbnRyYWRpY3Rpb25XYXJuaW5ncyA9IDA7XG4gICAgdGhpcy5sYXN0Q29udHJhZGljdGlvbiA9IG51bGw7XG4gICAgdGhpcy5sYXN0Q3JhZnROb3RlID0gbnVsbDtcbiAgICB0aGlzLmhpZ2hsaWdodGVkRmFjdElkID0gbnVsbDtcbiAgICB0aGlzLmluc3BlY3RpbmdXYXRjaCA9IGZhbHNlO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZVN5bXBhdGh5KCk6IHZvaWQge1xuICAgIGxldCBzdW0gPSAwO1xuICAgIGZvciAoY29uc3QgcmVjIG9mIHRoaXMuc2VsZWN0aW9ucy52YWx1ZXMoKSkge1xuICAgICAgc3VtICs9IHJlYy5zeW1wYXRoeURlbHRhO1xuICAgIH1cbiAgICB0aGlzLnN5bXBhdGh5ID0gTWF0aC5tYXgoLTEwMCwgTWF0aC5taW4oMTAwLCBzdW0pKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RPcHRpb24oc2xvdElkOiBzdHJpbmcsIG9wdGlvbklkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgYmVhdCA9IENPVVJUX0JFQVRTW3RoaXMuYmVhdEluZGV4XTtcbiAgICBpZiAoIWJlYXQpIHJldHVybjtcbiAgICBjb25zdCBzbG90SWR4ID0gYmVhdC5zbG90cy5maW5kSW5kZXgoKHMpID0+IHMuaWQgPT09IHNsb3RJZCk7XG4gICAgaWYgKHNsb3RJZHggPT09IC0xKSByZXR1cm47XG4gICAgY29uc3Qgc2xvdCA9IGJlYXQuc2xvdHNbc2xvdElkeF07XG4gICAgY29uc3Qgb3B0ID0gc2xvdC5vcHRpb25zLmZpbmQoKG8pID0+IG8uaWQgPT09IG9wdGlvbklkKTtcbiAgICBpZiAoIW9wdCkgcmV0dXJuO1xuXG4gICAgaWYgKG9wdC5jb250cmFkaWN0c0ZhY3RJZCkge1xuICAgICAgdGhpcy5jb250cmFkaWN0aW9uV2FybmluZ3MgKz0gMTtcbiAgICAgIHRoaXMubGFzdENvbnRyYWRpY3Rpb24gPSB7XG4gICAgICAgIGZhY3RJZDogb3B0LmNvbnRyYWRpY3RzRmFjdElkLFxuICAgICAgICBtZXNzYWdlOlxuICAgICAgICAgIG9wdC5jb250cmFkaWN0aW9uUmVhc29uID8/XG4gICAgICAgICAgJ1RoaXMgY2hvaWNlIGNvbnRyYWRpY3RzIGFuIGVzdGFibGlzaGVkIHBpbm5lZCBmYWN0IGluIHRoZSBvZmZpY2lhbCByZWNvcmQuJyxcbiAgICAgICAgb3B0aW9uSWQ6IG9wdC5pZCxcbiAgICAgIH07XG4gICAgICB0aGlzLmhpZ2hsaWdodGVkRmFjdElkID0gb3B0LmNvbnRyYWRpY3RzRmFjdElkO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjb250cmFkaWN0aW9uJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICAgIHRoaXMuYW1iaWVudC5lbWl0SW5rQnVyc3QoMC42OCwgMC41NiwgJ2NvbnRyYWRpY3Rpb24nKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMzUpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmxhc3RDb250cmFkaWN0aW9uID0gbnVsbDtcbiAgICB0aGlzLmhpZ2hsaWdodGVkRmFjdElkID0gbnVsbDtcblxuICAgIHRoaXMuc2VsZWN0aW9ucy5zZXQoc2xvdC5pZCwge1xuICAgICAgYmVhdElkOiBiZWF0LmlkLFxuICAgICAgc2xvdElkOiBzbG90LmlkLFxuICAgICAgb3B0aW9uSWQ6IG9wdC5pZCxcbiAgICAgIGNhdGVnb3J5OiBzbG90LmNhdGVnb3J5LFxuICAgICAgc3ltcGF0aHlEZWx0YTogb3B0LnN5bXBhdGh5RGVsdGEsXG4gICAgICB0ZXh0OiBvcHQudGV4dCxcbiAgICAgIHNob3J0VGFnOiBvcHQuc2hvcnRUYWcsXG4gICAgfSk7XG4gICAgdGhpcy5yZWNvbXB1dGVTeW1wYXRoeSgpO1xuXG4gICAgY29uc3QgdG9uZTogJ3N5bXAnIHwgJ2NvbmQnIHwgJ25ldXQnID1cbiAgICAgIG9wdC5zeW1wYXRoeURlbHRhID4gMiA/ICdzeW1wJyA6IG9wdC5zeW1wYXRoeURlbHRhIDwgLTIgPyAnY29uZCcgOiAnbmV1dCc7XG4gICAgdGhpcy5sYXN0Q3JhZnROb3RlID0geyB0ZXh0OiBvcHQuY3JhZnROb3RlLCB0b25lIH07XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3F1aWxsJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gICAgaWYgKG9wdC5zeW1wYXRoeURlbHRhICE9PSAwKSB7XG4gICAgICBzZXRUaW1lb3V0KCgpID0+IHRoaXMuYXVkaW8ucGxheVNmeCgnc2NhbGUnLCB7IHZvbHVtZTogMC41NSB9KSwgMTEwKTtcbiAgICB9XG4gICAgdGhpcy5hbWJpZW50LmVtaXRJbmtCdXJzdCgwLjcyLCAwLjQ1LCB0b25lID09PSAnY29uZCcgPyAnY29uZGVtbicgOiAnc3ltcGF0aHknKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEyKTtcblxuICAgIC8vIEF1dG8tZm9jdXMgbmV4dCB1bmZpbGxlZCBzbG90IGluIHRoaXMgYmVhdFxuICAgIGNvbnN0IG5leHRVbmZpbGxlZCA9IGJlYXQuc2xvdHMuZmluZEluZGV4KChzKSA9PiAhdGhpcy5zZWxlY3Rpb25zLmhhcyhzLmlkKSk7XG4gICAgaWYgKG5leHRVbmZpbGxlZCAhPT0gLTEpIHtcbiAgICAgIHRoaXMuYWN0aXZlU2xvdEluZGV4ID0gbmV4dFVuZmlsbGVkO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFjdGl2ZVNsb3RJbmRleCA9IHNsb3RJZHg7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBhZHZhbmNlQmVhdCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgYmVhdCA9IENPVVJUX0JFQVRTW3RoaXMuYmVhdEluZGV4XTtcbiAgICBpZiAoIWJlYXQpIHJldHVybjtcbiAgICBjb25zdCBhbGxGaWxsZWQgPSBiZWF0LnNsb3RzLmV2ZXJ5KChzKSA9PiB0aGlzLnNlbGVjdGlvbnMuaGFzKHMuaWQpKTtcbiAgICBpZiAoIWFsbEZpbGxlZCkgcmV0dXJuO1xuXG4gICAgdGhpcy5sYXN0Q29udHJhZGljdGlvbiA9IG51bGw7XG4gICAgdGhpcy5sYXN0Q3JhZnROb3RlID0gbnVsbDtcbiAgICB0aGlzLmhpZ2hsaWdodGVkRmFjdElkID0gbnVsbDtcblxuICAgIGlmICh0aGlzLmJlYXRJbmRleCA8IENPVVJUX0JFQVRTLmxlbmd0aCAtIDEpIHtcbiAgICAgIHRoaXMuYmVhdEluZGV4ICs9IDE7XG4gICAgICB0aGlzLmFjdGl2ZVNsb3RJbmRleCA9IDA7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BhZ2UnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdnYXZlbCcsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgICAgdGhpcy5hbWJpZW50LmVtaXRJbmtCdXJzdCgwLjUsIDAuMzUsIHRoaXMuc3ltcGF0aHkgPj0gMCA/ICdzeW1wYXRoeScgOiAnY29uZGVtbicpO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlEb3duKGU6IEtleWJvYXJkRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0TmV3VHJpYWwoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScgJiYgdGhpcy5pbnNwZWN0aW5nV2F0Y2gpIHtcbiAgICAgICAgdGhpcy5pbnNwZWN0aW5nV2F0Y2ggPSBmYWxzZTtcbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAndycgfHwgZS5rZXkgPT09ICdXJykge1xuICAgICAgICB0aGlzLmluc3BlY3RpbmdXYXRjaCA9ICF0aGlzLmluc3BlY3RpbmdXYXRjaDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwaW4nLCB7IHZvbHVtZTogMC42IH0pO1xuICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5pbnNwZWN0aW5nV2F0Y2gpIHJldHVybjtcblxuICAgICAgY29uc3QgYmVhdCA9IENPVVJUX0JFQVRTW3RoaXMuYmVhdEluZGV4XTtcbiAgICAgIGNvbnN0IHNsb3QgPSBiZWF0Py5zbG90c1t0aGlzLmFjdGl2ZVNsb3RJbmRleF07XG4gICAgICBpZiAoc2xvdCAmJiBbJzEnLCAnMicsICczJywgJzQnXS5pbmNsdWRlcyhlLmtleSkpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGUua2V5KSAtIDE7XG4gICAgICAgIGlmIChzbG90Lm9wdGlvbnNbaWR4XSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnNlbGVjdE9wdGlvbihzbG90LmlkLCBzbG90Lm9wdGlvbnNbaWR4XS5pZCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGJlYXQgJiYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYWN0aXZlU2xvdEluZGV4ID0gKHRoaXMuYWN0aXZlU2xvdEluZGV4ICsgMSkgJSBiZWF0LnNsb3RzLmxlbmd0aDtcbiAgICAgICAgdGhpcy5sYXN0Q29udHJhZGljdGlvbiA9IG51bGw7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGluJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChiZWF0ICYmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICdhJyB8fCBlLmtleSA9PT0gJ0EnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYWN0aXZlU2xvdEluZGV4ID0gKHRoaXMuYWN0aXZlU2xvdEluZGV4IC0gMSArIGJlYXQuc2xvdHMubGVuZ3RoKSAlIGJlYXQuc2xvdHMubGVuZ3RoO1xuICAgICAgICB0aGlzLmxhc3RDb250cmFkaWN0aW9uID0gbnVsbDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwaW4nLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHNsb3QgJiYgKGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdBcnJvd0Rvd24nIHx8IGUua2V5ID09PSAncycgfHwgZS5rZXkgPT09ICdTJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBjb25zdCBzYWZlT3B0ID0gc2xvdC5vcHRpb25zLmZpbmQoKG8pID0+ICFvLmNvbnRyYWRpY3RzRmFjdElkKSA/PyBzbG90Lm9wdGlvbnNbMF07XG4gICAgICAgIGlmIChzYWZlT3B0KSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RPcHRpb24oc2xvdC5pZCwgc2FmZU9wdC5pZCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIGNvbnN0IGFsbEZpbGxlZCA9IGJlYXQuc2xvdHMuZXZlcnkoKHMpID0+IHRoaXMuc2VsZWN0aW9ucy5oYXMocy5pZCkpO1xuICAgICAgICBpZiAoYWxsRmlsbGVkKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYWR2YW5jZUJlYXQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRmFjdFRleHQodGVtcGxhdGU6IHN0cmluZywgYmVhdDogQmVhdERhdGEsIHNpZGU6ICdsZWZ0JyB8ICdyaWdodCcpOiBzdHJpbmcge1xuICAgIGxldCBvdXQgPSBlc2NhcGVIdG1sKHRlbXBsYXRlKTtcbiAgICBmb3IgKGNvbnN0IHBpbiBvZiBiZWF0LmZhY3RQaW5zKSB7XG4gICAgICBjb25zdCBwaHJhc2UgPSBzaWRlID09PSAnbGVmdCcgPyBwaW4ub2ZmaWNpYWxQaHJhc2UgOiBwaW4ubWFyZ2luUGhyYXNlO1xuICAgICAgY29uc3QgaXNIaWdobGlnaHRlZCA9IHRoaXMuaGlnaGxpZ2h0ZWRGYWN0SWQgPT09IHBpbi5pZDtcbiAgICAgIGNvbnN0IGlzQ29udHJhID0gdGhpcy5sYXN0Q29udHJhZGljdGlvbj8uZmFjdElkID09PSBwaW4uaWQ7XG4gICAgICBjb25zdCBjbHMgPSBbXG4gICAgICAgICdwaW5uZWQtaW5saW5lJyxcbiAgICAgICAgaXNIaWdobGlnaHRlZCA/ICdoaWdobGlnaHRlZCcgOiAnJyxcbiAgICAgICAgaXNDb250cmEgPyAnY29udHJhZGljdGVkJyA6ICcnLFxuICAgICAgXVxuICAgICAgICAuZmlsdGVyKEJvb2xlYW4pXG4gICAgICAgIC5qb2luKCcgJyk7XG4gICAgICBjb25zdCB0b2tlbiA9IGB7eyR7cGluLmlkfX19YDtcbiAgICAgIG91dCA9IG91dC5yZXBsYWNlKFxuICAgICAgICB0b2tlbixcbiAgICAgICAgYDxzcGFuIGNsYXNzPVwiJHtjbHN9XCIgZGF0YS1waW4tJHtzaWRlfT1cIiR7cGluLmlkfVwiIGRhdGEtZmFjdC1pZD1cIiR7cGluLmlkfVwiIHRpdGxlPVwiU2hhcmVkIE9iamVjdGl2ZSBGYWN0OiAke2VzY2FwZUh0bWwocGluLmxhYmVsKX1cIj4ke2VzY2FwZUh0bWwocGhyYXNlKX08L3NwYW4+YFxuICAgICAgKTtcbiAgICB9XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2NhbGVTdmcoKTogc3RyaW5nIHtcbiAgICAvLyBUaWx0IGFuZ2xlOiBwb3NpdGl2ZSBzeW1wYXRoeSB0aWx0cyByaWdodCBwYW4gZG93biAoY2xvY2t3aXNlICtkZWcpIG9yIHJhaXNlcyBzeW1wYXRoeSBzaWRlXG4gICAgY29uc3QgYW5nbGUgPSAodGhpcy5zeW1wYXRoeSAvIDEwMCkgKiAxNDtcbiAgICBjb25zdCByYWQgPSAoYW5nbGUgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICBjb25zdCBsZWZ0WCA9IDE1NSAtIE1hdGguY29zKHJhZCkgKiAxMDU7XG4gICAgY29uc3QgbGVmdFkgPSAxNiAtIE1hdGguc2luKHJhZCkgKiAxMDU7XG4gICAgY29uc3QgcmlnaHRYID0gMTU1ICsgTWF0aC5jb3MocmFkKSAqIDEwNTtcbiAgICBjb25zdCByaWdodFkgPSAxNiArIE1hdGguc2luKHJhZCkgKiAxMDU7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPHN2ZyBjbGFzcz1cInNjYWxlLXN2Z1wiIHZpZXdCb3g9XCIwIDAgMzIwIDQ0XCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+XG4gICAgICAgIDwhLS0gQ2VudGVyIHBpbGxhciAtLT5cbiAgICAgICAgPGxpbmUgeDE9XCIxNjBcIiB5MT1cIjZcIiB4Mj1cIjE2MFwiIHkyPVwiMzlcIiBzdHJva2U9XCIjZDlhZTU4XCIgc3Ryb2tlLXdpZHRoPVwiMy41XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIC8+XG4gICAgICAgIDxwYXRoIGQ9XCJNMTQyIDQxIEwxNzggNDEgTDE3MSAzNiBMMTQ5IDM2IFpcIiBmaWxsPVwiI2M5OWM0YVwiIHN0cm9rZT1cIiNmMGNlN2NcIiBzdHJva2Utd2lkdGg9XCIwLjhcIiAvPlxuICAgICAgICA8IS0tIFJvdGF0aW5nIGJlYW0gLS0+XG4gICAgICAgIDxnIGNsYXNzPVwic2NhbGUtYmVhbS1ncm91cFwiIHN0eWxlPVwidHJhbnNmb3JtOiByb3RhdGUoJHthbmdsZS50b0ZpeGVkKDIpfWRlZyk7XCI+XG4gICAgICAgICAgPGxpbmUgeDE9XCI1NVwiIHkxPVwiMTZcIiB4Mj1cIjI2NVwiIHkyPVwiMTZcIiBzdHJva2U9XCIjNzg1NDE4XCIgc3Ryb2tlLXdpZHRoPVwiNS4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIC8+XG4gICAgICAgICAgPGxpbmUgeDE9XCI1NVwiIHkxPVwiMTZcIiB4Mj1cIjI2NVwiIHkyPVwiMTZcIiBzdHJva2U9XCIjZWJkMDg4XCIgc3Ryb2tlLXdpZHRoPVwiMi44XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIC8+XG4gICAgICAgICAgPGNpcmNsZSBjeD1cIjE2MFwiIGN5PVwiMTZcIiByPVwiNS4yXCIgZmlsbD1cIiNmNWQ5OGVcIiBzdHJva2U9XCIjNjM0NDEyXCIgc3Ryb2tlLXdpZHRoPVwiMS42XCIgLz5cbiAgICAgICAgICA8Y2lyY2xlIGN4PVwiNTVcIiBjeT1cIjE2XCIgcj1cIjMuNFwiIGZpbGw9XCIjZjVkOThlXCIgc3Ryb2tlPVwiIzYzNDQxMlwiIHN0cm9rZS13aWR0aD1cIjFcIiAvPlxuICAgICAgICAgIDxjaXJjbGUgY3g9XCIyNjVcIiBjeT1cIjE2XCIgcj1cIjMuNFwiIGZpbGw9XCIjZjVkOThlXCIgc3Ryb2tlPVwiIzYzNDQxMlwiIHN0cm9rZS13aWR0aD1cIjFcIiAvPlxuICAgICAgICA8L2c+XG4gICAgICAgIDwhLS0gTGVmdCBQYW4gKENvbmRlbW5hdGlvbikgLS0+XG4gICAgICAgIDxsaW5lIHgxPVwiJHsobGVmdFggKyA1KS50b0ZpeGVkKDEpfVwiIHkxPVwiJHtsZWZ0WS50b0ZpeGVkKDEpfVwiIHgyPVwiJHsobGVmdFggLSA2KS50b0ZpeGVkKDEpfVwiIHkyPVwiJHsobGVmdFkgKyAxNSkudG9GaXhlZCgxKX1cIiBzdHJva2U9XCIjZDlhZTU4XCIgc3Ryb2tlLXdpZHRoPVwiMS40XCIgLz5cbiAgICAgICAgPGxpbmUgeDE9XCIkeyhsZWZ0WCArIDUpLnRvRml4ZWQoMSl9XCIgeTE9XCIke2xlZnRZLnRvRml4ZWQoMSl9XCIgeDI9XCIkeyhsZWZ0WCArIDE2KS50b0ZpeGVkKDEpfVwiIHkyPVwiJHsobGVmdFkgKyAxNSkudG9GaXhlZCgxKX1cIiBzdHJva2U9XCIjZDlhZTU4XCIgc3Ryb2tlLXdpZHRoPVwiMS40XCIgLz5cbiAgICAgICAgPHBhdGggZD1cIk0keyhsZWZ0WCAtIDExKS50b0ZpeGVkKDEpfSAkeyhsZWZ0WSArIDE1KS50b0ZpeGVkKDEpfSBRJHsobGVmdFggKyA1KS50b0ZpeGVkKDEpfSAkeyhsZWZ0WSArIDIzKS50b0ZpeGVkKDEpfSAkeyhsZWZ0WCArIDIxKS50b0ZpeGVkKDEpfSAkeyhsZWZ0WSArIDE1KS50b0ZpeGVkKDEpfSBaXCIgZmlsbD1cIiNhODNiM2JcIiBzdHJva2U9XCIjZjBjZTdjXCIgc3Ryb2tlLXdpZHRoPVwiMS4zXCIgLz5cbiAgICAgICAgPCEtLSBSaWdodCBQYW4gKFN5bXBhdGh5KSAtLT5cbiAgICAgICAgPGxpbmUgeDE9XCIkeyhyaWdodFggKyA1KS50b0ZpeGVkKDEpfVwiIHkxPVwiJHtyaWdodFkudG9GaXhlZCgxKX1cIiB4Mj1cIiR7KHJpZ2h0WCAtIDYpLnRvRml4ZWQoMSl9XCIgeTI9XCIkeyhyaWdodFkgKyAxNSkudG9GaXhlZCgxKX1cIiBzdHJva2U9XCIjZDlhZTU4XCIgc3Ryb2tlLXdpZHRoPVwiMS40XCIgLz5cbiAgICAgICAgPGxpbmUgeDE9XCIkeyhyaWdodFggKyA1KS50b0ZpeGVkKDEpfVwiIHkxPVwiJHtyaWdodFkudG9GaXhlZCgxKX1cIiB4Mj1cIiR7KHJpZ2h0WCArIDE2KS50b0ZpeGVkKDEpfVwiIHkyPVwiJHsocmlnaHRZICsgMTUpLnRvRml4ZWQoMSl9XCIgc3Ryb2tlPVwiI2Q5YWU1OFwiIHN0cm9rZS13aWR0aD1cIjEuNFwiIC8+XG4gICAgICAgIDxwYXRoIGQ9XCJNJHsocmlnaHRYIC0gMTEpLnRvRml4ZWQoMSl9ICR7KHJpZ2h0WSArIDE1KS50b0ZpeGVkKDEpfSBRJHsocmlnaHRYICsgNSkudG9GaXhlZCgxKX0gJHsocmlnaHRZICsgMjMpLnRvRml4ZWQoMSl9ICR7KHJpZ2h0WCArIDIxKS50b0ZpeGVkKDEpfSAkeyhyaWdodFkgKyAxNSkudG9GaXhlZCgxKX0gWlwiIGZpbGw9XCIjMmU4MjZhXCIgc3Ryb2tlPVwiI2YwY2U3Y1wiIHN0cm9rZS13aWR0aD1cIjEuM1wiIC8+XG4gICAgICA8L3N2Zz5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaXRsZSgpOiBzdHJpbmcge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGNvbnN0IGhpbnRUZXh0ID0gaXNDb2Fyc2VcbiAgICAgID8gJ1RhcCBCZWdpbiBFbnRyeSB0byBvcGVuIHRoZSB0d2luIGNvdXJ0cm9vbSBsZWRnZXJzJ1xuICAgICAgOiAnQ2xpY2sgQmVnaW4gRW50cnkgb3IgcHJlc3MgRW50ZXIgXHUwMEI3IFNob3J0Y3V0czogMVx1MjAxMzQgY2hvb3NlLCBXIGluc3BlY3Qgd2F0Y2gsIE0gbXV0ZSc7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPHNlY3Rpb24gY2xhc3M9XCJ0aXRsZS1vdmVybGF5XCIgYXJpYS1sYWJlbD1cIlRpdGxlIFNjcmVlblwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUta2lja2VyXCI+QXNzaXplIEhhbGwgSVYgXHUwMEI3IER1YWwtSm91cm5hbCBGaWN0aW9uIExhYjwvZGl2PlxuICAgICAgICA8aDEgY2xhc3M9XCJ0aXRsZS1oZWFkaW5nXCI+VGhlIE90aGVyIE1hcmdpbjwvaDE+XG4gICAgICAgIDxwIGNsYXNzPVwidGl0bGUtc3VidGl0bGVcIj5cbiAgICAgICAgICBBIGJyb2tlbiBicmFzcyBwb2NrZXQgd2F0Y2ggc2l0cyBhdCB0aGUgY2VudGVyIG9mIDxlbT5Dcm93biB2LiBDbGFyYSBNZXJjZXI8L2VtPi5cbiAgICAgICAgICBLZWVwIGV2ZXJ5IHBpbm5lZCBvYmplY3RpdmUgZmFjdCBpZGVudGljYWxcdTIwMTR0aGVuIHJlZnJhbWUgd2hhdCBDbGVyayBKdWxpYW4gVmFuY2Ugbm90aWNlcyBmcm9tIHRoZSBiYWNrIHJvdyB0byBzaGlmdCB0aGUgZ2FsbGVyeVx1MjAxOXMgc3ltcGF0aHkuXG4gICAgICAgIDwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXNob3djYXNlXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXBvcnRyYWl0LWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb3J0cmFpdC1mcmFtZSBwb3J0cmFpdC1wcm9zZWN1dG9yIG1vb2QtMCBsYXJnZVwiIHJvbGU9XCJpbWdcIiBhcmlhLWxhYmVsPVwiUHJvc2VjdXRvciBBcnRodXIgSGFsc3RlYWRcIj48L2Rpdj5cbiAgICAgICAgICAgIDxzcGFuPkFydGh1ciBIYWxzdGVhZDwvc3Bhbj5cbiAgICAgICAgICAgIDxzbWFsbD5PZmZpY2lhbCBSZWNvcmQ8L3NtYWxsPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJ0aXRsZS13YXRjaFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL3BvY2tldF93YXRjaC5wbmdcIiBhbHQ9XCJCcm9rZW4gQnJhc3MgUG9ja2V0IFdhdGNoIHN0b3BwZWQgYXQgMTE6NDIgUE1cIiAvPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1wb3J0cmFpdC1jYXJkXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicG9ydHJhaXQtZnJhbWUgcG9ydHJhaXQtY2xlcmsgbW9vZC0wIGxhcmdlXCIgcm9sZT1cImltZ1wiIGFyaWEtbGFiZWw9XCJDbGVyayBKdWxpYW4gVmFuY2VcIj48L2Rpdj5cbiAgICAgICAgICAgIDxzcGFuPkp1bGlhbiBWYW5jZTwvc3Bhbj5cbiAgICAgICAgICAgIDxzbWFsbD5NYXJnaW4gSm91cm5hbDwvc21hbGw+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtY3RhLXJvd1wiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tc3RhcnRcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkJlZ2luIEVudHJ5PC9idXR0b24+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWhpbnRcIj4ke2hpbnRUZXh0fTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvc2VjdGlvbj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQbGF5aW5nKCk6IHN0cmluZyB7XG4gICAgY29uc3QgYmVhdCA9IENPVVJUX0JFQVRTW3RoaXMuYmVhdEluZGV4XTtcbiAgICBjb25zdCBhY3RpdmVTbG90ID0gYmVhdC5zbG90c1t0aGlzLmFjdGl2ZVNsb3RJbmRleF0gPz8gYmVhdC5zbG90c1swXTtcbiAgICBjb25zdCBmaWxsZWRDb3VudCA9IGJlYXQuc2xvdHMuZmlsdGVyKChzKSA9PiB0aGlzLnNlbGVjdGlvbnMuaGFzKHMuaWQpKS5sZW5ndGg7XG4gICAgY29uc3QgYWxsRmlsbGVkID0gZmlsbGVkQ291bnQgPT09IGJlYXQuc2xvdHMubGVuZ3RoO1xuICAgIGNvbnN0IHByb3NlY3V0b3JNb29kID0gdGhpcy5nZXRQcm9zZWN1dG9yTW9vZCgpO1xuICAgIGNvbnN0IGNsZXJrTW9vZCA9IHRoaXMuZ2V0Q2xlcmtNb29kKCk7XG5cbiAgICBjb25zdCBwcm9zZWN1dG9yTW9vZExhYmVsID1cbiAgICAgIHByb3NlY3V0b3JNb29kID09PSAxXG4gICAgICAgID8gJ0NvbmZpZGVudCBcdTAwQjcgR2FsbGVyeSBzd2F5aW5nJ1xuICAgICAgICA6IHByb3NlY3V0b3JNb29kID09PSAyXG4gICAgICAgICAgPyAnVW5zZXR0bGVkIFx1MDBCNyBEb3VidCBzcHJlYWRpbmcnXG4gICAgICAgICAgOiAnTWVhc3VyZWQgXHUwMEI3IFJlYWRpbmcgZG9ja2V0JztcblxuICAgIGNvbnN0IGNsZXJrTW9vZExhYmVsID1cbiAgICAgIHRoaXMubGFzdENvbnRyYWRpY3Rpb25cbiAgICAgICAgPyAnRmFjdCBDaGVjayBcdTAwQjcgUmVjb3JkIGNvbnRyYWRpY3RlZCdcbiAgICAgICAgOiBjbGVya01vb2QgPT09IDFcbiAgICAgICAgICA/ICdFbXBhdGhldGljIFx1MDBCNyBOb3RpY2luZyB0aGUgdW5zZWVuJ1xuICAgICAgICAgIDogY2xlcmtNb29kID09PSAyXG4gICAgICAgICAgICA/ICdDb25mbGljdGVkIFx1MDBCNyBFY2hvaW5nIHRoZSBDcm93bidcbiAgICAgICAgICAgIDogJ09ic2VydmFudCBcdTAwQjcgQmFjay1yb3cgYmVuY2gnO1xuXG4gICAgLy8gQnVpbGQgcmlnaHQtcGFnZSBsaXZlIHByb3NlIHdpdGggaW50ZXJhY3RpdmUgaW5saW5lIHNsb3RzIChzZXBhcmF0ZSBsaW5lcyB0byBwcmV2ZW50IGlubGluZSByZWN0IG92ZXJsYXApXG4gICAgY29uc3Qgc2xvdHNQcm9zZUh0bWwgPSBiZWF0LnNsb3RzXG4gICAgICAubWFwKChzbG90LCBpZHgpID0+IHtcbiAgICAgICAgY29uc3Qgc2VsID0gdGhpcy5zZWxlY3Rpb25zLmdldChzbG90LmlkKTtcbiAgICAgICAgY29uc3QgaXNBY3RpdmUgPSBpZHggPT09IHRoaXMuYWN0aXZlU2xvdEluZGV4O1xuICAgICAgICBsZXQgc3BhbkNscyA9ICdpbmxpbmUtc2xvdCAnO1xuICAgICAgICBsZXQgZGlzcGxheVRleHQgPSBgW1NlbGVjdCAke3Nsb3QucHJvbXB0TGFiZWx9XWA7XG4gICAgICAgIGlmIChzZWwpIHtcbiAgICAgICAgICBkaXNwbGF5VGV4dCA9IHNlbC50ZXh0O1xuICAgICAgICAgIHNwYW5DbHMgKz1cbiAgICAgICAgICAgIHNlbC5zeW1wYXRoeURlbHRhID4gMlxuICAgICAgICAgICAgICA/ICdmaWxsZWQtc3ltcCdcbiAgICAgICAgICAgICAgOiBzZWwuc3ltcGF0aHlEZWx0YSA8IC0yXG4gICAgICAgICAgICAgICAgPyAnZmlsbGVkLWNvbmQnXG4gICAgICAgICAgICAgICAgOiAnZmlsbGVkLW5ldXQnO1xuICAgICAgICAgIGlmIChpc0FjdGl2ZSkgc3BhbkNscyArPSAnIGFjdGl2ZS1zbG90JztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzcGFuQ2xzICs9IGlzQWN0aXZlID8gJ2FjdGl2ZS1zbG90JyA6ICdlbXB0eSc7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIGA8cCBjbGFzcz1cInNsb3QtbGluZVwiPiR7ZXNjYXBlSHRtbChzbG90LnByZWZpeFRleHQpfTxzcGFuIGNsYXNzPVwiJHtzcGFuQ2xzfVwiIGRhdGEtZm9jdXMtc2xvdD1cIiR7aWR4fVwiIHJvbGU9XCJidXR0b25cIiB0YWJpbmRleD1cIjBcIj4ke2VzY2FwZUh0bWwoZGlzcGxheVRleHQpfTwvc3Bhbj4ke2VzY2FwZUh0bWwoc2xvdC5zdWZmaXhUZXh0KX08L3A+YDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBpc0xhc3RCZWF0ID0gdGhpcy5iZWF0SW5kZXggPT09IENPVVJUX0JFQVRTLmxlbmd0aCAtIDE7XG4gICAgY29uc3QgYWR2YW5jZUxhYmVsID0gaXNMYXN0QmVhdCA/ICdTZWFsIE1hcmdpbiAmIEhlYXIgVmVyZGljdCcgOiBgTmV4dCBFbnRyeSAoJHtDT1VSVF9CRUFUU1t0aGlzLmJlYXRJbmRleCArIDFdLnJvbWFuTnVtZXJhbH0pYDtcblxuICAgIGNvbnN0IG9wdGlvbnNIdG1sID0gYWN0aXZlU2xvdC5vcHRpb25zXG4gICAgICAubWFwKChvcHQ6IENob2ljZU9wdGlvbiwgaWR4OiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3QgY3VycmVudFNlbCA9IHRoaXMuc2VsZWN0aW9ucy5nZXQoYWN0aXZlU2xvdC5pZCk7XG4gICAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBjdXJyZW50U2VsPy5vcHRpb25JZCA9PT0gb3B0LmlkO1xuICAgICAgICBjb25zdCBpc0ZsYWdnZWQgPSB0aGlzLmxhc3RDb250cmFkaWN0aW9uPy5vcHRpb25JZCA9PT0gb3B0LmlkO1xuICAgICAgICBjb25zdCBjbHMgPSBbXG4gICAgICAgICAgJ2Nob2ljZS1idG4nLFxuICAgICAgICAgIGlzU2VsZWN0ZWQgPyAnc2VsZWN0ZWQnIDogJycsXG4gICAgICAgICAgaXNGbGFnZ2VkID8gJ2NvbnRyYS1mbGFnZ2VkJyA6ICcnLFxuICAgICAgICBdXG4gICAgICAgICAgLmZpbHRlcihCb29sZWFuKVxuICAgICAgICAgIC5qb2luKCcgJyk7XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCIke2Nsc31cIiBkYXRhLXNsb3QtaWQ9XCIke2FjdGl2ZVNsb3QuaWR9XCIgZGF0YS1vcHRpb24taWQ9XCIke29wdC5pZH1cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtbWV0YS1yb3dcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtdGFnXCI+JHtlc2NhcGVIdG1sKG9wdC5zaG9ydFRhZyl9PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNob2ljZS1rZXlcIj5PcHRpb24gJHtpZHggKyAxfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdj4ke2VzY2FwZUh0bWwob3B0LnRleHQpfTwvZGl2PlxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IGZhY3RDaGlwc0h0bWwgPSAoc2lkZTogJ2xlZnQnIHwgJ3JpZ2h0JykgPT5cbiAgICAgIGJlYXQuZmFjdFBpbnNcbiAgICAgICAgLm1hcCgocGluKSA9PiB7XG4gICAgICAgICAgY29uc3QgaGwgPSB0aGlzLmhpZ2hsaWdodGVkRmFjdElkID09PSBwaW4uaWQgPyAnaGlnaGxpZ2h0ZWQnIDogJyc7XG4gICAgICAgICAgY29uc3QgY3QgPSB0aGlzLmxhc3RDb250cmFkaWN0aW9uPy5mYWN0SWQgPT09IHBpbi5pZCA/ICdjb250cmFkaWN0ZWQnIDogJyc7XG4gICAgICAgICAgcmV0dXJuIGA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImZhY3QtcGluLWNoaXAgJHtobH0gJHtjdH1cIiBkYXRhLWZhY3QtY2hpcD1cIiR7cGluLmlkfVwiIGRhdGEtY2hpcC1zaWRlPVwiJHtzaWRlfVwiPiR7ZXNjYXBlSHRtbChwaW4ubGFiZWwpfTwvYnV0dG9uPmA7XG4gICAgICAgIH0pXG4gICAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IG11dGVMYWJlbCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ0F1ZGlvOiBPZmYnIDogJ0F1ZGlvOiBPbic7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGhlYWRlciBjbGFzcz1cInRvcC1odWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1sZWZ0XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJiZWF0LWJhZGdlXCI+RW50cnkgJHtiZWF0LnJvbWFuTnVtZXJhbH0gLyAke0NPVVJUX0JFQVRTLmxlbmd0aH08L3NwYW4+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJlYXQtdGl0bGUtd3JhcFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJlYXQtdGl0bGVcIj4ke2VzY2FwZUh0bWwoYmVhdC50aXRsZSl9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmVhdC1tZXRhXCI+JHtlc2NhcGVIdG1sKGJlYXQudGltZXN0YW1wKX08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNjYWxlLXdpZGdldFwiIGFyaWEtbGFiZWw9XCJHYWxsZXJ5IFB1YmxpYyBPcGluaW9uIFNjYWxlXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNjYWxlLWxhYmVsc1wiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzY2FsZS1sYWJlbC1sZWZ0XCI+Q29uZGVtbmF0aW9uPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzY2FsZS1sYWJlbC1jZW50ZXJcIj5HYWxsZXJ5OiAke2VzY2FwZUh0bWwodGhpcy5nZXRHYWxsZXJ5TW9vZExhYmVsKCkpfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2NhbGUtbGFiZWwtcmlnaHRcIj5TeW1wYXRoeSAvIERvdWJ0PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7dGhpcy5yZW5kZXJTY2FsZVN2ZygpfVxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXJpZ2h0XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1zdGF0LXBpbGxcIiB0aXRsZT1cIk9iamVjdGl2ZSBmYWN0cyByZW1haW4gaWRlbnRpY2FsIGFjcm9zcyBib3RoIGpvdXJuYWxzXCI+XG4gICAgICAgICAgICBGYWN0cyBQaW5uZWQ6IDxzdHJvbmc+JHtiZWF0LmZhY3RQaW5zLmxlbmd0aH0vJHtiZWF0LmZhY3RQaW5zLmxlbmd0aH08L3N0cm9uZz5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBpZD1cImJ0bi13YXRjaC10b3BcIiBjbGFzcz1cImljb24tYnRuXCIgdGl0bGU9XCJJbnNwZWN0IEV4aGliaXQgQTogQnJva2VuIFBvY2tldCBXYXRjaFwiPlxuICAgICAgICAgICAgV2F0Y2hcbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBpZD1cImJ0bi1tdXRlXCIgY2xhc3M9XCJpY29uLWJ0blwiIHRpdGxlPVwiVG9nZ2xlIEF1ZGlvIChNKVwiPlxuICAgICAgICAgICAgJHttdXRlTGFiZWx9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9oZWFkZXI+XG5cbiAgICAgIDxtYWluIGNsYXNzPVwiZGlhcnktc3RhZ2VcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRpYXJ5LWJvb2tcIiBpZD1cImRpYXJ5LWJvb2tcIj5cbiAgICAgICAgICA8c3ZnIGNsYXNzPVwicmliYm9uLW92ZXJsYXlcIiBpZD1cInJpYmJvbi1vdmVybGF5XCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+PC9zdmc+XG5cbiAgICAgICAgICA8IS0tIExFRlQgUEFHRTogT0ZGSUNJQUwgQ09VUlQgUkVDT1JEIC0tPlxuICAgICAgICAgIDxhcnRpY2xlIGNsYXNzPVwicGFnZSBwYWdlLW9mZmljaWFsXCIgYXJpYS1sYWJlbD1cIk9mZmljaWFsIENvdXJ0IFJlY29yZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhZ2UtaGVhZGVyXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb3J0cmFpdC1mcmFtZSBwb3J0cmFpdC1wcm9zZWN1dG9yIG1vb2QtJHtwcm9zZWN1dG9yTW9vZH1cIiByb2xlPVwiaW1nXCIgYXJpYS1sYWJlbD1cIlByb3NlY3V0b3IgQXJ0aHVyIEhhbHN0ZWFkXCI+PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYWdlLWhlYWRlci10ZXh0XCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhZ2Utcm9sZS10YWdcIj5PZmZpY2lhbCBDb3VydCBSZWNvcmQgXHUwMEI3IEZpeGVkPC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhZ2UtY2hhcmFjdGVyLW5hbWVcIj5Qcm9zZWN1dG9yIEFydGh1ciBIYWxzdGVhZDwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYWdlLW1vb2Qtbm90ZVwiPiR7ZXNjYXBlSHRtbChwcm9zZWN1dG9yTW9vZExhYmVsKX08L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImZhY3Qtc3RyaXBcIj4ke2ZhY3RDaGlwc0h0bWwoJ2xlZnQnKX08L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInByb3NlLWJvZHlcIj5cbiAgICAgICAgICAgICAgJHtiZWF0Lm9mZmljaWFsUGFyYWdyYXBoc1xuICAgICAgICAgICAgICAgIC5tYXAoKHApID0+IGA8cD4ke3RoaXMucmVuZGVyRmFjdFRleHQocCwgYmVhdCwgJ2xlZnQnKX08L3A+YClcbiAgICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm9mZmljaWFsLXNlYWwtbm90ZVwiPlxuICAgICAgICAgICAgICA8c3Bhbj48c3Ryb25nPlJ1bGUgb2YgUmVjb3JkOjwvc3Ryb25nPiBQaW5uZWQgZmFjdHMgY2Fubm90IGJlIGFsdGVyZWRcdTIwMTRvbmx5IHJlZnJhbWVkLjwvc3Bhbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgaWQ9XCJidG4taW5zcGVjdC13YXRjaC1pbmxpbmVcIj5JbnNwZWN0IEV4aGliaXQgQTwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9hcnRpY2xlPlxuXG4gICAgICAgICAgPCEtLSBDRU5URVIgU1BJTkUgV0lUSCBFWEhJQklUIEEgTUVEQUxMSU9OIC0tPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJib29rLXNwaW5lXCI+XG4gICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cIndhdGNoLW1lZGFsbGlvbi1idG5cIiBpZD1cImJ0bi13YXRjaC1zcGluZVwiIHRpdGxlPVwiSW5zcGVjdCBFeGhpYml0IEE6IEJyb2tlbiBQb2NrZXQgV2F0Y2hcIj5cbiAgICAgICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9wb2NrZXRfd2F0Y2gucG5nXCIgYWx0PVwiRXhoaWJpdCBBIFBvY2tldCBXYXRjaFwiIC8+XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDwhLS0gUklHSFQgUEFHRTogQ0xFUksgSlVMSUFOIFZBTkNFJ1MgTUFSR0lOIEpPVVJOQUwgLS0+XG4gICAgICAgICAgPGFydGljbGUgY2xhc3M9XCJwYWdlIHBhZ2UtbWFyZ2luXCIgYXJpYS1sYWJlbD1cIkNsZXJrIEp1bGlhbiBWYW5jZSBNYXJnaW4gSm91cm5hbFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhZ2UtaGVhZGVyXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb3J0cmFpdC1mcmFtZSBwb3J0cmFpdC1jbGVyayBtb29kLSR7Y2xlcmtNb29kfVwiIHJvbGU9XCJpbWdcIiBhcmlhLWxhYmVsPVwiQ2xlcmsgSnVsaWFuIFZhbmNlXCI+PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYWdlLWhlYWRlci10ZXh0XCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhZ2Utcm9sZS10YWdcIj5UaGUgT3RoZXIgTWFyZ2luIFx1MDBCNyBJbnRlcmFjdGl2ZTwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYWdlLWNoYXJhY3Rlci1uYW1lXCI+Q2xlcmsgSnVsaWFuIFZhbmNlPC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhZ2UtbW9vZC1ub3RlXCI+JHtlc2NhcGVIdG1sKGNsZXJrTW9vZExhYmVsKX08L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImZhY3Qtc3RyaXBcIj4ke2ZhY3RDaGlwc0h0bWwoJ3JpZ2h0Jyl9PC9kaXY+XG5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwcm9zZS1ib2R5XCI+XG4gICAgICAgICAgICAgIDxwPiR7dGhpcy5yZW5kZXJGYWN0VGV4dChiZWF0Lm1hcmdpbkxlYWRJbiwgYmVhdCwgJ3JpZ2h0Jyl9PC9wPlxuICAgICAgICAgICAgICAke3Nsb3RzUHJvc2VIdG1sfVxuICAgICAgICAgICAgICA8cD48ZW0+JHtlc2NhcGVIdG1sKGJlYXQubWFyZ2luT3V0cm8pfTwvZW0+PC9wPlxuICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgIDxzZWN0aW9uIGNsYXNzPVwiY2hvaWNlLWRlY2tcIiBhcmlhLWxhYmVsPVwiUGVyc3BlY3RpdmUgQ3JhZnQgQ2hvaWNlc1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWRlY2stdG9wXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS10YWJzXCI+XG4gICAgICAgICAgICAgICAgICAke2JlYXQuc2xvdHNcbiAgICAgICAgICAgICAgICAgICAgLm1hcCgocywgaSkgPT4ge1xuICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGRvbmUgPSB0aGlzLnNlbGVjdGlvbnMuaGFzKHMuaWQpID8gJ2RvbmUnIDogJyc7XG4gICAgICAgICAgICAgICAgICAgICAgY29uc3QgYWN0ID0gaSA9PT0gdGhpcy5hY3RpdmVTbG90SW5kZXggPyAnYWN0aXZlJyA6ICcnO1xuICAgICAgICAgICAgICAgICAgICAgIHJldHVybiBgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzbG90LXRhYiAke2FjdH0gJHtkb25lfVwiIGRhdGEtc2xvdC10YWI9XCIke2l9XCI+JHtlc2NhcGVIdG1sKHMucHJvbXB0TGFiZWwpfTwvYnV0dG9uPmA7XG4gICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBpZD1cImJ0bi1hZHZhbmNlXCIgY2xhc3M9XCJidG4tYWR2YW5jZVwiICR7YWxsRmlsbGVkID8gJycgOiAnZGlzYWJsZWQnfT5cbiAgICAgICAgICAgICAgICAgICR7ZXNjYXBlSHRtbChhZHZhbmNlTGFiZWwpfVxuICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgIHRoaXMubGFzdENvbnRyYWRpY3Rpb25cbiAgICAgICAgICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJjb250cmFkaWN0aW9uLWJhbm5lclwiIHJvbGU9XCJhbGVydFwiPlxuICAgICAgICAgICAgICAgICAgICAgIDxzdHJvbmc+RmFjdCBDb250cmFkaWN0aW9uIERldGVjdGVkPC9zdHJvbmc+XG4gICAgICAgICAgICAgICAgICAgICAgJHtlc2NhcGVIdG1sKHRoaXMubGFzdENvbnRyYWRpY3Rpb24ubWVzc2FnZSl9XG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICAgIXRoaXMubGFzdENvbnRyYWRpY3Rpb24gJiYgdGhpcy5sYXN0Q3JhZnROb3RlXG4gICAgICAgICAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwiY3JhZnQtZmVlZGJhY2sgJHt0aGlzLmxhc3RDcmFmdE5vdGUudG9uZSA9PT0gJ2NvbmQnID8gJ2NvbmRlbW4tbm90ZScgOiAnJ31cIj5cbiAgICAgICAgICAgICAgICAgICAgICA8c3Ryb25nPlBlcnNwZWN0aXZlIEVmZmVjdDo8L3N0cm9uZz4gJHtlc2NhcGVIdG1sKHRoaXMubGFzdENyYWZ0Tm90ZS50ZXh0KX1cbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+YFxuICAgICAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1saXN0XCI+JHtvcHRpb25zSHRtbH08L2Rpdj5cbiAgICAgICAgICAgIDwvc2VjdGlvbj5cbiAgICAgICAgICA8L2FydGljbGU+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9tYWluPlxuXG4gICAgICAke3RoaXMuaW5zcGVjdGluZ1dhdGNoID8gdGhpcy5yZW5kZXJXYXRjaE1vZGFsKCkgOiAnJ31cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJXYXRjaE1vZGFsKCk6IHN0cmluZyB7XG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiIGlkPVwid2F0Y2gtbW9kYWwtYmFja2Ryb3BcIiByb2xlPVwiZGlhbG9nXCIgYXJpYS1tb2RhbD1cInRydWVcIiBhcmlhLWxhYmVsPVwiRXhoaWJpdCBBIEluc3BlY3Rpb25cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImV2aWRlbmNlLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZXZpZGVuY2UtdG9wXCI+XG4gICAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL3BvY2tldF93YXRjaC5wbmdcIiBhbHQ9XCJCcm9rZW4gQnJhc3MgUG9ja2V0IFdhdGNoXCIgLz5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYWdlLXJvbGUtdGFnXCI+RXhoaWJpdCBBIFx1MDBCNyBQaHlzaWNhbCBFdmlkZW5jZTwvZGl2PlxuICAgICAgICAgICAgICA8aDIgc3R5bGU9XCJmb250LXNpemU6IDIycHg7IG1hcmdpbjogMnB4IDAgNnB4O1wiPkNsYXJhIE1lcmNlclx1MjAxOXMgQnJhc3MgUG9ja2V0IFdhdGNoPC9oMj5cbiAgICAgICAgICAgICAgPHAgc3R5bGU9XCJmb250LXNpemU6IDE0cHg7IGxpbmUtaGVpZ2h0OiAxLjQ1OyBjb2xvcjogdmFyKC0taW5rLW11dGVkKTtcIj5cbiAgICAgICAgICAgICAgICBSZWNvdmVyZWQgZnJvbSB0aGUgZ3VpbGQgdmF1bHQgdGhyZXNob2xkLiBFdmVyeSBwaW5uZWQgZmFjdCBiZWxvdyBpcyBzaGFyZWQgdmVyYmF0aW0gYnkgYm90aCBqb3VybmFsczsgb25seSB0aGUgbmFycmF0b3JcdTIwMTlzIGxlbnMgY2hhbmdlcyB3aGF0IHRoZSBnYWxsZXJ5IGJlbGlldmVzLlxuICAgICAgICAgICAgICA8L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8dWwgY2xhc3M9XCJldmlkZW5jZS1mYWN0cy1saXN0XCI+XG4gICAgICAgICAgICAke0FMTF9GQUNUX1BJTlMubWFwKChmKSA9PiBgPGxpPkVudHJ5ICR7Zi5iZWF0TnVtZXJhbH06ICR7ZXNjYXBlSHRtbChmLmxhYmVsKX08L2xpPmApLmpvaW4oJycpfVxuICAgICAgICAgIDwvdWw+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsganVzdGlmeS1jb250ZW50OmZsZXgtZW5kO1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgaWQ9XCJidG4tY2xvc2Utd2F0Y2hcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgc3R5bGU9XCJmb250LXNpemU6MTVweDsgcGFkZGluZzo4cHggMjBweDtcIj5SZXR1cm4gdG8gTGVkZ2VyPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3VtbWFyeSgpOiBzdHJpbmcge1xuICAgIGNvbnN0IHZlcmRpY3RUaXRsZSA9XG4gICAgICB0aGlzLnN5bXBhdGh5ID49IDM1XG4gICAgICAgID8gJ1RoZSBHYWxsZXJ5IFdhdmVycyBpbiBTeW1wYXRoeSdcbiAgICAgICAgOiB0aGlzLnN5bXBhdGh5IDw9IC0zNVxuICAgICAgICAgID8gJ1RoZSBHYWxsZXJ5IEhhcmRlbnMgaW4gQ29uZGVtbmF0aW9uJ1xuICAgICAgICAgIDogJ0EgRGl2aWRlZCBDb3VydHJvb20gSG9sZHMgSXRzIEJyZWF0aCc7XG5cbiAgICBjb25zdCB2ZXJkaWN0RGVzYyA9XG4gICAgICB0aGlzLnN5bXBhdGh5ID49IDM1XG4gICAgICAgID8gJ1dpdGhvdXQgYWx0ZXJpbmcgYSBzaW5nbGUgcGlubmVkIGZhY3QsIEp1bGlhbiBWYW5jZVx1MjAxOXMgd2F0Y2hmdWwgZGV0YWlscyBhbmQgaHVtYW5lIGRpY3Rpb24gdHVybmVkIGNvbGQgY2lyY3Vtc3RhbnRpYWwgZXZpZGVuY2UgaW50byBjb21wZWxsaW5nIHJlYXNvbmFibGUgZG91YnQuJ1xuICAgICAgICA6IHRoaXMuc3ltcGF0aHkgPD0gLTM1XG4gICAgICAgICAgPyAnRXZlbiBmcm9tIHRoZSBiYWNrIHJvdywgc2VsZWN0aW5nIHN1c3BpY2lvdXMgb2JzZXJ2YXRpb25zIGFuZCBwcm9zZWN1dG9yaWFsIGRpY3Rpb24gZWNob2VkIHRoZSBDcm93blx1MjAxOXMgZnJhbWluZ1x1MjAxNHNob3dpbmcgaG93IHBlcnNwZWN0aXZlIGNhbiBhbXBsaWZ5IGNvbmRlbW5hdGlvbi4nXG4gICAgICAgICAgOiAnQnkgYmFsYW5jaW5nIG9ic2VydmFudCBlbXBhdGh5IHdpdGggcHJvY2VkdXJhbCByZXN0cmFpbnQsIHlvdXIgbWFyZ2luIG5vdGVzIGxlZnQgdGhlIGdhbGxlcnkgc3VzcGVuZGVkIGJldHdlZW4gdGhlIENyb3duXHUyMDE5cyBjZXJ0YWludHkgYW5kIHF1aWV0IGh1bWFuIGRvdWJ0Lic7XG5cbiAgICBjb25zdCB0b3RhbEF0dGVtcHRzID0gdGhpcy5zZWxlY3Rpb25zLnNpemUgKyB0aGlzLmNvbnRyYWRpY3Rpb25XYXJuaW5ncztcbiAgICBjb25zdCBjb25zaXN0ZW5jeVBjdCA9XG4gICAgICB0b3RhbEF0dGVtcHRzID09PSAwID8gMTAwIDogTWF0aC5yb3VuZCgodGhpcy5zZWxlY3Rpb25zLnNpemUgLyB0b3RhbEF0dGVtcHRzKSAqIDEwMCk7XG5cbiAgICBjb25zdCBjaG9zZW5IaWdobGlnaHRzID0gQXJyYXkuZnJvbSh0aGlzLnNlbGVjdGlvbnMudmFsdWVzKCkpXG4gICAgICAuZmlsdGVyKChzKSA9PiBzLmNhdGVnb3J5ID09PSAncGVyY2VwdHVhbCcgfHwgcy5jYXRlZ29yeSA9PT0gJ2RpY3Rpb24nKVxuICAgICAgLnNsaWNlKDAsIDQpO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxzZWN0aW9uIGNsYXNzPVwic3VtbWFyeS1zaGVsbFwiIGFyaWEtbGFiZWw9XCJUcmlhbCBTdW1tYXJ5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWhlYWRlclwiPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUta2lja2VyXCI+VHJpYWwgQ29uY2x1ZGVkIFx1MDBCNyBQZXJzcGVjdGl2ZSBBbmFseXNpczwvZGl2PlxuICAgICAgICAgICAgPGgxIGNsYXNzPVwic3VtbWFyeS12ZXJkaWN0LXRpdGxlXCI+JHtlc2NhcGVIdG1sKHZlcmRpY3RUaXRsZSl9PC9oMT5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1tZXRyaWNzXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWJveFwiPlxuICAgICAgICAgICAgICA8c21hbGw+R2FsbGVyeSBTY2FsZTwvc21hbGw+XG4gICAgICAgICAgICAgIDxzdHJvbmc+JHt0aGlzLnN5bXBhdGh5ID49IDAgPyBgKyR7dGhpcy5zeW1wYXRoeX1gIDogdGhpcy5zeW1wYXRoeX08L3N0cm9uZz5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1ib3hcIj5cbiAgICAgICAgICAgICAgPHNtYWxsPkZhY3QgSW50ZWdyaXR5PC9zbWFsbD5cbiAgICAgICAgICAgICAgPHN0cm9uZz4ke2NvbnNpc3RlbmN5UGN0fSU8L3N0cm9uZz5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1ib3hcIj5cbiAgICAgICAgICAgICAgPHNtYWxsPlNoYXJlZCBGYWN0cyBLZXB0PC9zbWFsbD5cbiAgICAgICAgICAgICAgPHN0cm9uZz4ke0FMTF9GQUNUX1BJTlMubGVuZ3RofSAvICR7QUxMX0ZBQ1RfUElOUy5sZW5ndGh9PC9zdHJvbmc+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPHAgc3R5bGU9XCJmb250LXNpemU6MTZweDsgbGluZS1oZWlnaHQ6MS41MjsgY29sb3I6dmFyKC0taW5rLW11dGVkKTsgbWFyZ2luLWJvdHRvbToxNHB4O1wiPlxuICAgICAgICAgICR7ZXNjYXBlSHRtbCh2ZXJkaWN0RGVzYyl9XG4gICAgICAgIDwvcD5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1mYWN0cy1iYXJcIiBhcmlhLWxhYmVsPVwiVW5jaGFuZ2VkIFBpbm5lZCBGYWN0c1wiPlxuICAgICAgICAgICR7QUxMX0ZBQ1RfUElOUy5tYXAoKGYpID0+IGA8c3BhbiBjbGFzcz1cImZhY3QtcGluLWNoaXBcIj4ke2VzY2FwZUh0bWwoZi5sYWJlbCl9PC9zcGFuPmApLmpvaW4oJycpfVxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcGFyaXNvbi1ncmlkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvbXBhcmlzb24tY29sXCI+XG4gICAgICAgICAgICA8aDM+T2ZmaWNpYWwgQ291cnQgUmVjb3JkIChQcm9zZWN1dG9yIEhhbHN0ZWFkKTwvaDM+XG4gICAgICAgICAgICA8cD5GcmFtZWQgdGhlIDExOjQyIFBNIHN0b3BwZWQgd2F0Y2ggYW5kIGlud2FyZC1zaGF0dGVyZWQgY3J5c3RhbCBhcyBwcm9vZiBvZiBhIHZpb2xlbnQgdmF1bHQgYnJlYWstaW4uPC9wPlxuICAgICAgICAgICAgPHA+VHJlYXRlZCBDbGFyYVx1MjAxOXMgMTE6NDQgUE0gZXhpdCwgdHJlbWJsaW5nIGhhbmRzLCBhbmQgYnJva2VuIHZvaWNlIGFzIHVubWlzdGFrYWJsZSBzaWducyBvZiBhIGd1aWx0eSBjb25zY2llbmNlLjwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcGFyaXNvbi1jb2xcIj5cbiAgICAgICAgICAgIDxoMz5UaGUgT3RoZXIgTWFyZ2luIChDbGVyayBKdWxpYW4gVmFuY2UpPC9oMz5cbiAgICAgICAgICAgICR7Y2hvc2VuSGlnaGxpZ2h0c1xuICAgICAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgICAgIChyZWMpID0+XG4gICAgICAgICAgICAgICAgICBgPHA+PHN0cm9uZz4ke2VzY2FwZUh0bWwocmVjLnNob3J0VGFnKX06PC9zdHJvbmc+IFx1MjAxQ1x1MjAyNiR7ZXNjYXBlSHRtbChyZWMudGV4dCl9XHUyMDFEPC9wPmBcbiAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWFjdGlvbnNcIj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEzLjVweDsgY29sb3I6dmFyKC0taW5rLW11dGVkKTtcIj5cbiAgICAgICAgICAgIDxzdHJvbmc+VGFrZWF3YXk6PC9zdHJvbmc+IElkZW50aWNhbCBmYWN0cyB5aWVsZCBkaWZmZXJlbnQgZW1vdGlvbmFsIHRydXRocyBkZXBlbmRpbmcgb24gd2hhdCB0aGUgbmFycmF0b3Igbm90aWNlcyBhbmQgaG93IHRoZXkgbmFtZSBpdC5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4OyBnYXA6MTBweDsgZmxleC13cmFwOndyYXA7XCI+XG4gICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBpZD1cImJ0bi1yZXBsYXlcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCI+VHJ5IEFub3RoZXIgQW5nbGU8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L3NlY3Rpb24+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5yb290LmlubmVySFRNTCA9IHRoaXMucmVuZGVyVGl0bGUoKTtcbiAgICAgIHRoaXMuYmluZFRpdGxlRXZlbnRzKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gdGhpcy5yZW5kZXJQbGF5aW5nKCk7XG4gICAgICB0aGlzLmJpbmRQbGF5aW5nRXZlbnRzKCk7XG4gICAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy51cGRhdGVGYWN0UmliYm9ucygpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yb290LmlubmVySFRNTCA9IHRoaXMucmVuZGVyU3VtbWFyeSgpO1xuICAgICAgdGhpcy5iaW5kU3VtbWFyeUV2ZW50cygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZFRpdGxlRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3I8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcjYnRuLXN0YXJ0Jyk7XG4gICAgc3RhcnRCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydE5ld1RyaWFsKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kUGxheWluZ0V2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlQnRuID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3I8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcjYnRuLW11dGUnKTtcbiAgICBtdXRlQnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IG9wZW5XYXRjaCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGluJywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgICAgIHRoaXMuaW5zcGVjdGluZ1dhdGNoID0gdHJ1ZTtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfTtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi13YXRjaC10b3AnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBvcGVuV2F0Y2gpO1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXdhdGNoLXNwaW5lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgb3BlbldhdGNoKTtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1pbnNwZWN0LXdhdGNoLWlubGluZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIG9wZW5XYXRjaCk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1jbG9zZS13YXRjaCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaW5zcGVjdGluZ1dhdGNoID0gZmFsc2U7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH0pO1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjd2F0Y2gtbW9kYWwtYmFja2Ryb3AnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSBlLmN1cnJlbnRUYXJnZXQpIHtcbiAgICAgICAgdGhpcy5pbnNwZWN0aW5nV2F0Y2ggPSBmYWxzZTtcbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFNsb3QgdGFiIHN3aXRjaGluZ1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtc2xvdC10YWJdLCBbZGF0YS1mb2N1cy1zbG90XScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGVsLmRhdGFzZXQuc2xvdFRhYiA/PyBlbC5kYXRhc2V0LmZvY3VzU2xvdCA/PyAwKTtcbiAgICAgICAgaWYgKCFOdW1iZXIuaXNOYU4oaWR4KSkge1xuICAgICAgICAgIHRoaXMuYWN0aXZlU2xvdEluZGV4ID0gaWR4O1xuICAgICAgICAgIHRoaXMubGFzdENvbnRyYWRpY3Rpb24gPSBudWxsO1xuICAgICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gQ2hvaWNlIGJ1dHRvbnNcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jaG9pY2UtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHNsb3RJZCA9IGJ0bi5kYXRhc2V0LnNsb3RJZDtcbiAgICAgICAgY29uc3Qgb3B0aW9uSWQgPSBidG4uZGF0YXNldC5vcHRpb25JZDtcbiAgICAgICAgaWYgKHNsb3RJZCAmJiBvcHRpb25JZCkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0T3B0aW9uKHNsb3RJZCwgb3B0aW9uSWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFNoYXJlZCBGYWN0IFBpbiBoaWdobGlnaHRpbmcgKyBicmFzcyBwaW4gY2xpbmtcbiAgICBjb25zdCBiaW5kRmFjdEludGVyYWN0aW9uID0gKGVsOiBIVE1MRWxlbWVudCwgZmFjdElkOiBzdHJpbmcpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGluJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgICAgIHRoaXMuaGlnaGxpZ2h0ZWRGYWN0SWQgPSB0aGlzLmhpZ2hsaWdodGVkRmFjdElkID09PSBmYWN0SWQgPyBudWxsIDogZmFjdElkO1xuICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgfSk7XG4gICAgfTtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLWZhY3QtY2hpcF0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgY29uc3QgZmlkID0gZWwuZGF0YXNldC5mYWN0Q2hpcDtcbiAgICAgIGlmIChmaWQpIGJpbmRGYWN0SW50ZXJhY3Rpb24oZWwsIGZpZCk7XG4gICAgfSk7XG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1mYWN0LWlkXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBjb25zdCBmaWQgPSBlbC5kYXRhc2V0LmZhY3RJZDtcbiAgICAgIGlmIChmaWQpIGJpbmRGYWN0SW50ZXJhY3Rpb24oZWwsIGZpZCk7XG4gICAgfSk7XG5cbiAgICAvLyBBZHZhbmNlIGJlYXRcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1hZHZhbmNlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hZHZhbmNlQmVhdCgpKTtcblxuICAgIC8vIEtlZXAgcmliYm9ucyBhbGlnbmVkIHdoZW4gc2Nyb2xsaW5nIHBhZ2VzXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGwoJy5wYWdlJykuZm9yRWFjaCgocCkgPT4ge1xuICAgICAgcC5hZGRFdmVudExpc3RlbmVyKCdzY3JvbGwnLCB0aGlzLm9uUmVzaXplUmliYm9uc0JvdW5kLCB7IHBhc3NpdmU6IHRydWUgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTdW1tYXJ5RXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXJlcGxheScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnROZXdUcmlhbCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRmFjdFJpYmJvbnMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBib29rID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KCcjZGlhcnktYm9vaycpO1xuICAgIGNvbnN0IHN2ZyA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yPFNWR1NWR0VsZW1lbnQ+KCcjcmliYm9uLW92ZXJsYXknKTtcbiAgICBpZiAoIWJvb2sgfHwgIXN2ZykgcmV0dXJuO1xuXG4gICAgY29uc3QgYm9va1JlY3QgPSBib29rLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChib29rUmVjdC53aWR0aCA8PSAwIHx8IGJvb2tSZWN0LmhlaWdodCA8PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBiZWF0ID0gQ09VUlRfQkVBVFNbdGhpcy5iZWF0SW5kZXhdO1xuICAgIGlmICghYmVhdCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcGF0aHM6IHN0cmluZ1tdID0gW107XG4gICAgZm9yIChjb25zdCBwaW4gb2YgYmVhdC5mYWN0UGlucykge1xuICAgICAgY29uc3QgbGVmdEVsID0gYm9vay5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgW2RhdGEtZmFjdC1jaGlwPVwiJHtwaW4uaWR9XCJdW2RhdGEtY2hpcC1zaWRlPVwibGVmdFwiXWApO1xuICAgICAgY29uc3QgcmlnaHRFbCA9IGJvb2sucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oYFtkYXRhLWZhY3QtY2hpcD1cIiR7cGluLmlkfVwiXVtkYXRhLWNoaXAtc2lkZT1cInJpZ2h0XCJdYCk7XG4gICAgICBpZiAoIWxlZnRFbCB8fCAhcmlnaHRFbCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGxyID0gbGVmdEVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgcnIgPSByaWdodEVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgeDEgPSBsci5yaWdodCAtIGJvb2tSZWN0LmxlZnQ7XG4gICAgICBjb25zdCB5MSA9IGxyLnRvcCArIGxyLmhlaWdodCAqIDAuNSAtIGJvb2tSZWN0LnRvcDtcbiAgICAgIGNvbnN0IHgyID0gcnIubGVmdCAtIGJvb2tSZWN0LmxlZnQ7XG4gICAgICBjb25zdCB5MiA9IHJyLnRvcCArIHJyLmhlaWdodCAqIDAuNSAtIGJvb2tSZWN0LnRvcDtcblxuICAgICAgaWYgKHgyIDw9IHgxICsgMTApIGNvbnRpbnVlOyAvLyBzdGFja2VkIHBvcnRyYWl0IG1vZGVcblxuICAgICAgY29uc3QgbWlkWCA9ICh4MSArIHgyKSAqIDAuNTtcbiAgICAgIGNvbnN0IGFyY2ggPSBNYXRoLm1pbigyNiwgTWF0aC5hYnMoeDIgLSB4MSkgKiAwLjA4KTtcbiAgICAgIGNvbnN0IGlzQWN0aXZlID0gdGhpcy5oaWdobGlnaHRlZEZhY3RJZCA9PT0gcGluLmlkO1xuICAgICAgY29uc3QgaXNDb250cmEgPSB0aGlzLmxhc3RDb250cmFkaWN0aW9uPy5mYWN0SWQgPT09IHBpbi5pZDtcbiAgICAgIGNvbnN0IGNscyA9IFsncmliYm9uLXBhdGgnLCBpc0FjdGl2ZSA/ICdhY3RpdmUnIDogJycsIGlzQ29udHJhID8gJ2NvbnRyYWRpY3Rpb24nIDogJyddXG4gICAgICAgIC5maWx0ZXIoQm9vbGVhbilcbiAgICAgICAgLmpvaW4oJyAnKTtcblxuICAgICAgcGF0aHMucHVzaChcbiAgICAgICAgYDxwYXRoIGNsYXNzPVwiJHtjbHN9XCIgZD1cIk0gJHt4MS50b0ZpeGVkKDEpfSAke3kxLnRvRml4ZWQoMSl9IEMgJHttaWRYLnRvRml4ZWQoMSl9ICR7KHkxIC0gYXJjaCkudG9GaXhlZCgxKX0sICR7bWlkWC50b0ZpeGVkKDEpfSAkeyh5MiAtIGFyY2gpLnRvRml4ZWQoMSl9LCAke3gyLnRvRml4ZWQoMSl9ICR7eTIudG9GaXhlZCgxKX1cIiAvPmBcbiAgICAgICk7XG4gICAgICBwYXRocy5wdXNoKFxuICAgICAgICBgPGNpcmNsZSBjeD1cIiR7eDEudG9GaXhlZCgxKX1cIiBjeT1cIiR7eTEudG9GaXhlZCgxKX1cIiByPVwiJHtpc0FjdGl2ZSB8fCBpc0NvbnRyYSA/IDQgOiAzfVwiIGZpbGw9XCIke2lzQ29udHJhID8gJyNkOTQxMzYnIDogJyNlOGMzNzQnfVwiIC8+YFxuICAgICAgKTtcbiAgICAgIHBhdGhzLnB1c2goXG4gICAgICAgIGA8Y2lyY2xlIGN4PVwiJHt4Mi50b0ZpeGVkKDEpfVwiIGN5PVwiJHt5Mi50b0ZpeGVkKDEpfVwiIHI9XCIke2lzQWN0aXZlIHx8IGlzQ29udHJhID8gNCA6IDN9XCIgZmlsbD1cIiR7aXNDb250cmEgPyAnI2Q5NDEzNicgOiAnI2U4YzM3NCd9XCIgLz5gXG4gICAgICApO1xuICAgIH1cblxuICAgIHN2Zy5zZXRBdHRyaWJ1dGUoJ3ZpZXdCb3gnLCBgMCAwICR7Ym9va1JlY3Qud2lkdGgudG9GaXhlZCgwKX0gJHtib29rUmVjdC5oZWlnaHQudG9GaXhlZCgwKX1gKTtcbiAgICBzdmcuaW5uZXJIVE1MID0gcGF0aHMuam9pbignJyk7XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yYWZJZCAhPT0gbnVsbCkgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLm9uS2V5RG93bkJvdW5kKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5vblJlc2l6ZVJpYmJvbnNCb3VuZCk7XG4gICAgdGhpcy5hbWJpZW50LmRlc3Ryb3koKTtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IE90aGVyTWFyZ2luR2FtZSB9IGZyb20gJy4vZ2FtZUNvbnRyb2xsZXInO1xuXG5mdW5jdGlvbiBib290KCk6IHZvaWQge1xuICBjb25zdCByb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FwcCcpO1xuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW1iaWVudC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gIGlmICghcm9vdCB8fCAhY2FudmFzKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNhcHAgb3IgI2FtYmllbnQtY2FudmFzIG1vdW50IGVsZW1lbnRzJyk7XG4gIH1cblxuICBjb25zdCBnYW1lID0gbmV3IE90aGVyTWFyZ2luR2FtZShyb290LCBjYW52YXMpO1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBnYW1lLmdldFN0YXRlKCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBnYW1lLnNpbShzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZS5wYXVzZSgpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FtZS5yZXN1bWUoKTtcbiAgICB9LFxuICAgIHN0YXJ0TmV3VHJpYWwoKSB7XG4gICAgICBnYW1lLnN0YXJ0TmV3VHJpYWwoKTtcbiAgICB9LFxuICAgIHNlbGVjdE9wdGlvbihzbG90SWQ6IHN0cmluZywgb3B0aW9uSWQ6IHN0cmluZykge1xuICAgICAgZ2FtZS5zZWxlY3RPcHRpb24oc2xvdElkLCBvcHRpb25JZCk7XG4gICAgfSxcbiAgICBhZHZhbmNlQmVhdCgpIHtcbiAgICAgIGdhbWUuYWR2YW5jZUJlYXQoKTtcbiAgICB9LFxuICB9O1xufVxuXG5pZiAoZG9jdW1lbnQucmVhZHlTdGF0ZSA9PT0gJ2xvYWRpbmcnKSB7XG4gIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCBib290LCB7IG9uY2U6IHRydWUgfSk7XG59IGVsc2Uge1xuICBib290KCk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQXFCTyxNQUFNLG9CQUFOLE1BQXdCO0FBQUEsSUFDckI7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsV0FBVztBQUFBLElBQ1gsUUFBUTtBQUFBLElBQ1IsU0FBUztBQUFBLElBQ1QsT0FBTztBQUFBLElBQ1AsUUFBb0IsQ0FBQztBQUFBLElBQ3JCLFNBQXFCLENBQUM7QUFBQSxJQUN0QjtBQUFBLElBRVIsWUFBWSxRQUEyQjtBQUNyQyxXQUFLLFNBQVM7QUFDZCxZQUFNLFVBQVUsT0FBTyxXQUFXLElBQUk7QUFDdEMsVUFBSSxDQUFDLFNBQVM7QUFDWixjQUFNLElBQUksTUFBTSx3Q0FBd0M7QUFBQSxNQUMxRDtBQUNBLFdBQUssTUFBTTtBQUVYLFdBQUssUUFBUSxJQUFJLE1BQU07QUFDdkIsV0FBSyxNQUFNLFNBQVMsTUFBTTtBQUN4QixhQUFLLFdBQVc7QUFBQSxNQUNsQjtBQUNBLFdBQUssTUFBTSxNQUFNO0FBRWpCLFdBQUssVUFBVTtBQUNmLFdBQUssT0FBTztBQUNaLFdBQUssZ0JBQWdCLE1BQU0sS0FBSyxPQUFPO0FBQ3ZDLGFBQU8saUJBQWlCLFVBQVUsS0FBSyxhQUFhO0FBQUEsSUFDdEQ7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFdBQUssUUFBUSxDQUFDO0FBQ2QsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsYUFBSyxNQUFNLEtBQUs7QUFBQSxVQUNkLEdBQUcsS0FBSyxPQUFPO0FBQUEsVUFDZixHQUFHLEtBQUssT0FBTztBQUFBLFVBQ2YsR0FBRyxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDekIsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEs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
