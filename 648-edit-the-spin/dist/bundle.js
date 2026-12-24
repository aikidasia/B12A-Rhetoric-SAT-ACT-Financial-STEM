(() => {
  // src/data/commercialData.ts
  var TOTAL_DURATION_SEC = 60;
  var SEGMENTS = [
    {
      id: "seg1",
      index: 0,
      startSec: 0,
      endSec: 12,
      title: "1. The Launch Pitch",
      isManipulative: false,
      manipulationType: "Neutral Baseline",
      flagExplanation: "",
      cleanExplanation: "Balanced Intro: Straightforward product description, clear office visuals, and calm documentary music. No manipulative juxtaposition here\u2014keep auditing!",
      script: {
        original: {
          label: "Factual Product Intro",
          shortLabel: "Neutral Intro",
          transcript: "Meet Lumina AI, a new desktop assistant built by Vanguard Labs for drafting documents and managing calendars.",
          toneTag: "OBJECTIVE",
          biased: false,
          biasWeight: 0
        },
        balanced: {
          label: "Factual Product Intro",
          shortLabel: "Neutral Intro",
          transcript: "Meet Lumina AI, a new desktop assistant built by Vanguard Labs for drafting documents and managing calendars.",
          toneTag: "OBJECTIVE",
          biased: false,
          biasWeight: 0
        }
      },
      visual: {
        original: {
          label: "Clean Interface Overview",
          shortLabel: "Office Overview",
          imagePath: "assets/scenes/seg1_intro.png",
          overlayType: "intro_hud",
          captionTag: "PRODUCT OVERVIEW",
          biased: false,
          biasWeight: 0
        },
        balanced: {
          label: "Clean Interface Overview",
          shortLabel: "Office Overview",
          imagePath: "assets/scenes/seg1_intro.png",
          overlayType: "intro_hud",
          captionTag: "PRODUCT OVERVIEW",
          biased: false,
          biasWeight: 0
        }
      },
      music: {
        original: {
          label: "Neutral Documentary Pulse",
          shortLabel: "Neutral 92 BPM",
          mood: "neutral",
          bpm: 92,
          waveColor: "#34d399",
          biased: false,
          biasWeight: 0
        },
        balanced: {
          label: "Neutral Documentary Pulse",
          shortLabel: "Neutral 92 BPM",
          mood: "neutral",
          bpm: 92,
          waveColor: "#34d399",
          biased: false,
          biasWeight: 0
        }
      }
    },
    {
      id: "seg2",
      index: 1,
      startSec: 12,
      endSec: 24,
      title: '2. "Instant" Performance',
      isManipulative: true,
      manipulationType: "Speed Masking",
      flagExplanation: "MANIPULATION DETECTED \u2014 Pacing & Audio Masking: Hyper-upbeat 132 BPM synth and 4\xD7 speed-ramped jump cuts conceal 18-second loading delays and software crashes.",
      cleanExplanation: "",
      script: {
        original: {
          label: "Hyperbolic Speed Claim",
          shortLabel: '"Zero Waiting!"',
          transcript: "Lumina AI responds in the blink of an eye\u2014zero waiting, zero friction, every single time!",
          toneTag: "HYPE SPIN",
          biased: true,
          biasWeight: 7
        },
        balanced: {
          label: "Verified Lab Benchmark",
          shortLabel: "18s Avg + Crashes",
          transcript: "In independent lab tests, Lumina AI averaged 18 seconds per prompt and crashed twice during heavy drafting.",
          toneTag: "VERIFIED",
          biased: false,
          biasWeight: 0
        }
      },
      visual: {
        original: {
          label: "4\xD7 Speed-Ramp Cropped Cut",
          shortLabel: "4\xD7 Fast-Forward",
          imagePath: "assets/scenes/seg2_biased.png",
          overlayType: "fast_forward_mask",
          captionTag: "SPEED-RAMPED 400%",
          biased: true,
          biasWeight: 8
        },
        balanced: {
          label: "Uncropped Lab Capture",
          shortLabel: "Real Load & Crash",
          imagePath: "assets/scenes/seg2_honest.png",
          overlayType: "honest_crash_lab",
          captionTag: "UNEDITED TEST FOOTAGE",
          biased: false,
          biasWeight: 0
        }
      },
      music: {
        original: {
          label: "Upbeat Commercial Synth",
          shortLabel: "Upbeat 132 BPM",
          mood: "upbeat",
          bpm: 132,
          waveColor: "#fb7185",
          biased: true,
          biasWeight: 7
        },
        balanced: {
          label: "Neutral Documentary Score",
          shortLabel: "Neutral 92 BPM",
          mood: "neutral",
          bpm: 92,
          waveColor: "#34d399",
          biased: false,
          biasWeight: 0
        }
      }
    },
    {
      id: "seg3",
      index: 2,
      startSec: 24,
      endSec: 36,
      title: "3. The Email Scare",
      isManipulative: true,
      manipulationType: "Fear Framing",
      flagExplanation: "MANIPULATION DETECTED \u2014 Ominous Score Over Neutral Data: A horror-style drone, ticking clock, and crimson lighting turn an ordinary workplace statistic into artificial dread.",
      cleanExplanation: "",
      script: {
        original: {
          label: "Alarmist Urgency Framing",
          shortLabel: "Panic Framing",
          transcript: "Every single day, unprotected teams bleed 42 precious minutes trapped inside endless routine emails!",
          toneTag: "FEAR APPEAL",
          biased: true,
          biasWeight: 6
        },
        balanced: {
          label: "Contextualized Statistic",
          shortLabel: "Neutral Context",
          transcript: "Office workers average 42 minutes daily on email\u2014a routine task most teams already manage with built-in filters.",
          toneTag: "VERIFIED",
          biased: false,
          biasWeight: 0
        }
      },
      visual: {
        original: {
          label: "Crimson-Tinted Alarm Chart",
          shortLabel: "Red Alert Visual",
          imagePath: "assets/scenes/seg3_biased.png",
          overlayType: "ominous_chart",
          captionTag: "DRAMATIC GRADING",
          biased: true,
          biasWeight: 7
        },
        balanced: {
          label: "Daylight Neutral Graphic",
          shortLabel: "Clean Data Chart",
          imagePath: "assets/scenes/seg3_honest.png",
          overlayType: "clean_chart",
          captionTag: "NEUTRAL INFOGRAPHIC",
          biased: false,
          biasWeight: 0
        }
      },
      music: {
        original: {
          label: "Ominous Thriller Drone",
          shortLabel: "Ominous Drone",
          mood: "ominous",
          bpm: 64,
          waveColor: "#f97316",
          biased: true,
          biasWeight: 8
        },
        balanced: {
          label: "Neutral Documentary Score",
          shortLabel: "Neutral 92 BPM",
          mood: "neutral",
          bpm: 92,
          waveColor: "#34d399",
          biased: false,
          biasWeight: 0
        }
      }
    },
    {
      id: "seg4",
      index: 3,
      startSec: 36,
      endSec: 48,
      title: '4. "98% Love It"',
      isManipulative: true,
      manipulationType: "Buried Disclaimer",
      flagExplanation: "MANIPULATION DETECTED \u2014 Cherry-Picked Praise & Micro Fine Print: Glowing studio lighting and upbeat music distract from unreadable 4px fine print admitting only 12 paid internal testers were polled.",
      cleanExplanation: "",
      script: {
        original: {
          label: "Unqualified 98% Stat",
          shortLabel: '"98% Transformed!"',
          transcript: "Ninety-eight percent of users say Lumina AI completely transformed their workday from day one!",
          toneTag: "CHERRY-PICKED",
          biased: true,
          biasWeight: 7
        },
        balanced: {
          label: "Full Sample Disclosure",
          shortLabel: "n=12 Paid Testers",
          transcript: "The 98% quote came from 12 paid internal testers; across 340 public beta users, satisfaction was mixed at 61%.",
          toneTag: "VERIFIED",
          biased: false,
          biasWeight: 0
        }
      },
      visual: {
        original: {
          label: "Staged Set + Micro Fine Print",
          shortLabel: "Hidden Fine Print",
          imagePath: "assets/scenes/seg4_biased.png",
          overlayType: "staged_testimonial",
          captionTag: "STAGED TESTIMONIAL",
          biased: true,
          biasWeight: 8
        },
        balanced: {
          label: "Readable Survey Breakdown",
          shortLabel: "Clear Survey Data",
          imagePath: "assets/scenes/seg4_honest.png",
          overlayType: "survey_breakdown",
          captionTag: "SOURCE TRANSPARENCY",
          biased: false,
          biasWeight: 0
        }
      },
      music: {
        original: {
          label: "Upbeat Corporate Swell",
          shortLabel: "Upbeat Swell",
          mood: "upbeat",
          bpm: 132,
          waveColor: "#fb7185",
          biased: true,
          biasWeight: 6
        },
        balanced: {
          label: "Neutral Documentary Score",
          shortLabel: "Neutral 92 BPM",
          mood: "neutral",
          bpm: 92,
          waveColor: "#34d399",
          biased: false,
          biasWeight: 0
        }
      }
    },
    {
      id: "seg5",
      index: 4,
      startSec: 48,
      endSec: 60,
      title: "5. The Urgency Close",
      isManipulative: true,
      manipulationType: "FOMO Omission",
      flagExplanation: "MANIPULATION DETECTED \u2014 Artificial Urgency & Omitted Trade-offs: Rising hype music and FOMO narration rush viewers past the $29/month subscription and cloud data-sharing policy.",
      cleanExplanation: "",
      script: {
        original: {
          label: "FOMO Countdown Pitch",
          shortLabel: '"Act Now Free!"',
          transcript: "Join the future today\u2014download Lumina AI free before your team falls behind forever!",
          toneTag: "FOMO HYPE",
          biased: true,
          biasWeight: 7
        },
        balanced: {
          label: "Pricing & Privacy Disclosure",
          shortLabel: "$29/mo + Cloud",
          transcript: "Lumina AI includes a 7-day trial before a $29 monthly fee, and uploads draft documents to Vanguard cloud servers.",
          toneTag: "VERIFIED",
          biased: false,
          biasWeight: 0
        }
      },
      visual: {
        original: {
          label: "Keynote Hype + Fake Timer",
          shortLabel: "Hype Countdown",
          imagePath: "assets/scenes/seg5_biased.png",
          overlayType: "fomo_countdown",
          captionTag: "URGENCY BANNER",
          biased: true,
          biasWeight: 7
        },
        balanced: {
          label: "Clear Terms & Pricing Card",
          shortLabel: "Full Terms Card",
          imagePath: "assets/scenes/seg5_honest.png",
          overlayType: "terms_pricing",
          captionTag: "PRICING & PRIVACY",
          biased: false,
          biasWeight: 0
        }
      },
      music: {
        original: {
          label: "Upbeat Hype Crescendo",
          shortLabel: "Hype Finale",
          mood: "upbeat",
          bpm: 132,
          waveColor: "#fb7185",
          biased: true,
          biasWeight: 6
        },
        balanced: {
          label: "Neutral Documentary Outro",
          shortLabel: "Neutral 92 BPM",
          mood: "neutral",
          bpm: 92,
          waveColor: "#34d399",
          biased: false,
          biasWeight: 0
        }
      }
    }
  ];
  var TOTAL_MANIPULATIONS = SEGMENTS.filter((s) => s.isManipulative).length;
  var TOTAL_BIAS_WEIGHT = SEGMENTS.reduce(
    (acc, s) => acc + s.script.original.biasWeight + s.visual.original.biasWeight + s.music.original.biasWeight,
    0
  );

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

  // src/audio/SoundEngine.ts
  var SoundEngine = class {
    audio;
    loaded = false;
    currentMood = null;
    bgmPlaying = false;
    lastVoiceTickSec = -1;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.55,
        muteStorageKey: "edit_the_spin_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        upbeat: "assets/audio/bgm_upbeat.mp3",
        ominous: "assets/audio/bgm_ominous.mp3",
        neutral: "assets/audio/bgm_neutral.mp3"
      });
    }
    unlock() {
      this.audio.unlock();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    syncMusic(shouldPlayMusic, mood) {
      if (!this.loaded) return;
      if (!shouldPlayMusic) {
        if (this.bgmPlaying) {
          this.audio.stopBgm(120);
          this.bgmPlaying = false;
          this.currentMood = null;
        }
        return;
      }
      if (!this.bgmPlaying || this.currentMood !== mood) {
        this.currentMood = mood;
        this.bgmPlaying = true;
        this.audio.playBgm(mood, { loop: true, volume: 0.48, fadeMs: 180 });
      }
    }
    /** Subtle vocal cadence pulse so isolating Spoken Script has clear audible feedback */
    syncVoiceCadence(shouldPlayVoice, playheadSec, biased) {
      if (!shouldPlayVoice || this.audio.isMuted()) return;
      const ctx = this.audio.context;
      const gainBus = this.audio.sfxGain;
      if (!ctx || !gainBus) return;
      const bucket = Math.floor(playheadSec * 4.5);
      if (bucket === this.lastVoiceTickSec) return;
      this.lastVoiceTickSec = bucket;
      if (bucket % 5 === 0) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = biased ? "triangle" : "sine";
      const baseFreq = biased ? 260 + bucket * 37 % 110 : 195 + bucket * 23 % 55;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + 0.055);
      g.gain.setValueAtTime(1e-4, now);
      g.gain.linearRampToValueAtTime(0.032, now + 0.012);
      g.gain.exponentialRampToValueAtTime(1e-4, now + 0.065);
      osc.connect(g);
      g.connect(gainBus);
      osc.start(now);
      osc.stop(now + 0.07);
    }
    playUiClick() {
      this.playTone(620, 440, 0.045, "triangle", 0.14);
    }
    playFlagChime() {
      this.playTone(523.25, 783.99, 0.14, "sine", 0.22);
      setTimeout(() => this.playTone(783.99, 1046.5, 0.18, "triangle", 0.18), 85);
    }
    playCleanBuzz() {
      this.playTone(280, 220, 0.11, "sine", 0.16);
    }
    playSwapSfx() {
      this.playTone(392, 587.33, 0.09, "triangle", 0.2);
      setTimeout(() => this.playTone(587.33, 783.99, 0.12, "sine", 0.16), 60);
    }
    playPublishFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        setTimeout(() => this.playTone(freq, freq * 1.01, 0.26, "triangle", 0.18), i * 80);
      });
    }
    playTone(startFreq, endFreq, duration, type, volume) {
      if (this.audio.isMuted()) return;
      const ctx = this.audio.context;
      const sfxGain = this.audio.sfxGain;
      if (!ctx || !sfxGain) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      g.gain.setValueAtTime(1e-4, now);
      g.gain.linearRampToValueAtTime(volume, now + 0.01);
      g.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    }
  };

  // src/render/MonitorRenderer.ts
  var MonitorRenderer = class {
    canvas;
    ctx;
    images = /* @__PURE__ */ new Map();
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for monitorCanvas");
      this.ctx = ctx;
    }
    preloadImages(paths) {
      const unique = Array.from(new Set(paths));
      for (const p of unique) {
        if (this.images.has(p)) continue;
        const img = new Image();
        img.src = p;
        this.images.set(p, img);
      }
    }
    getImage(path) {
      return this.images.get(path);
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
    }
    render(p) {
      this.resize();
      const ctx = this.ctx;
      const cw = this.canvas.width;
      const ch = this.canvas.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.save();
      ctx.fillStyle = "#05080e";
      ctx.fillRect(0, 0, cw, ch);
      const targetAspect = 16 / 9;
      let vw = cw;
      let vh = cw / targetAspect;
      if (vh > ch) {
        vh = ch;
        vw = ch * targetAspect;
      }
      const vx = (cw - vw) * 0.5;
      const vy = (ch - vh) * 0.5;
      ctx.save();
      ctx.beginPath();
      ctx.rect(vx, vy, vw, vh);
      ctx.clip();
      if (p.visualActive) {
        this.drawVisualScene(ctx, vx, vy, vw, vh, p);
      } else {
        this.drawMutedVideoScreen(ctx, vx, vy, vw, vh, p);
      }
      const pad = Math.max(5 * dpr, vw * 0.018);
      const pillFontPx = Math.max(7.5 * dpr, Math.min(10.5 * dpr, vh * 0.045));
      this.drawTagPill(
        ctx,
        vx + pad,
        vy + pad,
        p.visualActive ? p.visualClip.captionTag : "VIDEO MUTED",
        p.visualActive ? p.visualClip.biased ? "#fb7185" : "#34d399" : "#93a7c7",
        dpr,
        pillFontPx
      );
      const scopeW = Math.min(118 * dpr, vw * 0.27);
      const scopeH = Math.min(30 * dpr, Math.max(18 * dpr, vh * 0.13));
      this.drawMiniOscilloscope(ctx, vx + vw - pad - scopeW, vy + pad, scopeW, scopeH, p, dpr);
      if (p.scriptActive) {
        this.drawSubtitleBar(ctx, vx, vy, vw, vh, p.scriptClip, dpr);
      } else {
        this.drawMutedScriptNote(ctx, vx, vy, vw, vh, dpr);
      }
      ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
      ctx.lineWidth = Math.max(1, dpr);
      ctx.strokeRect(vx + 1, vy + 1, vw - 2, vh - 2);
      ctx.restore();
      ctx.restore();
    }
    drawVisualScene(ctx, vx, vy, vw, vh, p) {
      const img = this.images.get(p.visualClip.imagePath);
      const localProgress = Math.max(
        0,
        Math.min(1, (p.playheadSec - p.segment.startSec) / (p.segment.endSec - p.segment.startSec))
      );
      if (img && img.complete && img.naturalWidth > 0) {
        const zoom = 1 + localProgress * 0.055;
        const dw = vw * zoom;
        const dh = vh * zoom;
        const dx = vx - (dw - vw) * 0.5;
        const dy = vy - (dh - vh) * 0.5;
        ctx.drawImage(img, dx, dy, dw, dh);
      } else {
        const grad = ctx.createLinearGradient(vx, vy, vx + vw, vy + vh);
        grad.addColorStop(0, "#132038");
        grad.addColorStop(1, "#0a111f");
        ctx.fillStyle = grad;
        ctx.fillRect(vx, vy, vw, vh);
      }
      const vignette = ctx.createLinearGradient(vx, vy, vx, vy + vh);
      vignette.addColorStop(0, "rgba(5, 8, 14, 0.25)");
      vignette.addColorStop(0.55, "rgba(5, 8, 14, 0.08)");
      vignette.addColorStop(1, "rgba(5, 8, 14, 0.72)");
      ctx.fillStyle = vignette;
      ctx.fillRect(vx, vy, vw, vh);
      this.drawOverlayGraphic(ctx, vx, vy, vw, vh, p.visualClip.overlayType, p.timeSec, localProgress);
    }
    drawMutedVideoScreen(ctx, vx, vy, vw, vh, p) {
      ctx.fillStyle = "#080d16";
      ctx.fillRect(vx, vy, vw, vh);
      ctx.strokeStyle = "rgba(34, 211, 238, 0.1)";
      ctx.lineWidth = 1;
      const step = vw / 12;
      for (let x = vx; x <= vx + vw; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, vy);
        ctx.lineTo(x, vy + vh);
        ctx.stroke();
      }
      for (let y = vy; y <= vy + vh; y += step) {
        ctx.beginPath();
        ctx.moveTo(vx, y);
        ctx.lineTo(vx + vw, y);
        ctx.stroke();
      }
      const midY = vy + vh * 0.45;
      ctx.beginPath();
      ctx.strokeStyle = p.musicActive ? p.musicClip.waveColor : "#22d3ee";
      ctx.lineWidth = Math.max(2, vw * 4e-3);
      const freq = p.musicClip.mood === "upbeat" ? 0.065 : p.musicClip.mood === "ominous" ? 0.028 : 0.038;
      const amp = p.musicActive || p.scriptActive ? vh * 0.12 : vh * 0.01;
      for (let x = 0; x <= vw; x += 4) {
        const phase = x * freq + p.timeSec * (p.isPlaying ? 7 : 2);
        const y = midY + Math.sin(phase) * amp * Math.sin(x / vw * Math.PI);
        if (x === 0) ctx.moveTo(vx + x, y);
        else ctx.lineTo(vx + x, y);
      }
      ctx.stroke();
      ctx.fillStyle = "#93a7c7";
      ctx.font = `700 ${Math.round(vh * 0.06)}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.fillText("VISUAL CUTAWAY MUTED // AUDIO ISOLATION MODE", vx + vw * 0.5, vy + vh * 0.65);
      ctx.textAlign = "left";
    }
    drawOverlayGraphic(ctx, vx, vy, vw, vh, type, timeSec, progress) {
      const s = vh / 360;
      if (type === "intro_hud") {
        const bx = vx + vw * 0.05;
        const by = vy + vh * 0.22;
        const bw = vw * 0.36;
        const bh = vh * 0.26;
        this.fillCard(ctx, bx, by, bw, bh, "rgba(11, 18, 32, 0.84)", "#22d3ee", s);
        ctx.fillStyle = "#22d3ee";
        ctx.font = `700 ${Math.round(13 * s)}px "Space Mono", monospace`;
        ctx.fillText("VANGUARD LABS // v2.4", bx + 12 * s, by + 24 * s);
        ctx.fillStyle = "#ffffff";
        ctx.font = `700 ${Math.round(22 * s)}px "Chakra Petch", sans-serif`;
        ctx.fillText("LUMINA AI", bx + 12 * s, by + 52 * s);
        ctx.fillStyle = "#93a7c7";
        ctx.font = `400 ${Math.round(12 * s)}px "Chakra Petch", sans-serif`;
        ctx.fillText("Desktop Drafting & Scheduling", bx + 12 * s, by + 74 * s);
        return;
      }
      if (type === "fast_forward_mask") {
        ctx.save();
        ctx.strokeStyle = "rgba(251, 191, 36, 0.35)";
        ctx.lineWidth = 2 * s;
        for (let i = 0; i < 10; i++) {
          const y = vy + (i * 39 + timeSec * 140) % vh;
          ctx.beginPath();
          ctx.moveTo(vx + vw * 0.05, y);
          ctx.lineTo(vx + vw * 0.32, y);
          ctx.stroke();
        }
        ctx.restore();
        const bx = vx + vw * 0.05;
        const by = vy + vh * 0.22;
        this.fillCard(ctx, bx, by, vw * 0.34, vh * 0.2, "rgba(225, 29, 72, 0.85)", "#fda4af", s);
        ctx.fillStyle = "#ffffff";
        ctx.font = `700 ${Math.round(20 * s)}px "Space Mono", monospace`;
        ctx.fillText("\u23E9 4.0\xD7 SPEED", bx + 12 * s, by + 32 * s);
        ctx.font = `700 ${Math.round(11 * s)}px "Chakra Petch", sans-serif`;
        ctx.fillStyle = "#ffe4e6";
        ctx.fillText("JUMP-CUT FOOTAGE", bx + 12 * s, by + 54 * s);
        const gx = vx + vw * 0.68;
        const gy = vy + vh * 0.48;
        const gw = vw * 0.27;
        const gh = vh * 0.2;
        this.fillCard(ctx, gx, gy, gw, gh, "rgba(15, 23, 42, 0.9)", "#fbbf24", s);
        ctx.fillStyle = "#fbbf24";
        ctx.font = `700 ${Math.round(10 * s)}px "Space Mono", monospace`;
        ctx.fillText("\u26A0 HIDDEN IN CROP:", gx + 8 * s, gy + 18 * s);
        ctx.fillStyle = "#fb7185";
        ctx.font = `700 ${Math.round(12 * s)}px "Space Mono", monospace`;
        ctx.fillText("Loading... 18.4s", gx + 8 * s, gy + 38 * s);
        ctx.fillStyle = "#93a7c7";
        ctx.font = `400 ${Math.round(10 * s)}px "Space Mono", monospace`;
        ctx.fillText("App Not Responding", gx + 8 * s, gy + 54 * s);
        return;
      }
      if (type === "honest_crash_lab") {
        const bx = vx + vw * 0.14;
        const by = vy + vh * 0.19;
        const bw = vw * 0.72;
        const bh = vh * 0.48;
        this.fillCard(ctx, bx, by, bw, bh, "rgba(9, 15, 26, 0.9)", "#34d399", s);
        ctx.fillStyle = "#34d399";
        ctx.font = `700 ${Math.round(12 * s)}px "Space Mono", monospace`;
        ctx.fillText("INDEPENDENT LAB BENCHMARK // UNCROPPED 1.0\xD7 REALTIME", bx + 14 * s, by + 24 * s);
        const barX = bx + 14 * s;
        const barY = by + 48 * s;
        const barW = bw - 28 * s;
        const barH = 14 * s;
        ctx.fillStyle = "#fde68a";
        ctx.font = `700 ${Math.round(11 * s)}px "Space Mono", monospace`;
        ctx.fillText(`Prompt Latency: 18.4 sec avg`, barX, barY - 6 * s);
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(barX, barY, barW, barH);
        const fillPct = 0.22 + progress * 0.35;
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(barX, barY, barW * fillPct, barH);
        const cx = bx + 14 * s;
        const cy = by + 74 * s;
        this.fillCard(ctx, cx, cy, barW, 68 * s, "rgba(127, 29, 29, 0.55)", "#fb7185", s);
        ctx.fillStyle = "#fda4af";
        ctx.font = `700 ${Math.round(13 * s)}px "Space Mono", monospace`;
        ctx.fillText("\u2715 CRASH LOG: LuminaCore.exe stopped responding", cx + 10 * s, cy + 24 * s);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = `400 ${Math.round(12 * s)}px "Chakra Petch", sans-serif`;
        ctx.fillText("Observed 2 hard freezes during 10-minute document drafting test.", cx + 10 * s, cy + 48 * s);
        return;
      }
      if (type === "ominous_chart") {
        const pulse = 0.18 + 0.12 * Math.sin(timeSec * 5.5);
        ctx.fillStyle = `rgba(220, 38, 38, ${pulse})`;
        ctx.fillRect(vx, vy, vw, vh);
        const bx = vx + vw * 0.18;
        const by = vy + vh * 0.2;
        const bw = vw * 0.64;
        const bh = vh * 0.45;
        this.fillCard(ctx, bx, by, bw, bh, "rgba(24, 8, 12, 0.9)", "#f97316", s);
        ctx.fillStyle = "#fb7185";
        ctx.font = `700 ${Math.round(14 * s)}px "Space Mono", monospace`;
        ctx.fillText("\u26A0 CRITICAL PRODUCTIVITY LOSS", bx + 14 * s, by + 26 * s);
        const bars = [
          { label: "NO AI", h: 0.88, col: "#ef4444" },
          { label: "LUMINA", h: 0.25, col: "#22d3ee" }
        ];
        bars.forEach((b, i) => {
          const rx = bx + 42 * s + i * 130 * s;
          const maxH = 84 * s;
          const rh = maxH * b.h;
          ctx.fillStyle = b.col;
          ctx.fillRect(rx, by + 128 * s - rh, 68 * s, rh);
          ctx.fillStyle = "#ffffff";
          ctx.font = `700 ${Math.round(11 * s)}px "Space Mono", monospace`;
          ctx.fillText(b.label, rx + 8 * s, by + 145 * s);
        });
        ctx.fillStyle = "#fde68a";
        ctx.font = `700 ${Math.round(13 * s)}px "Chakra Petch", sans-serif`;
        ctx.fillText("42 MIN / DAY", bx + 270 * s, by + 76 * s);
        ctx.fillStyle = "#fda4af";
        ctx.font = `400 ${Math.round(11 * s)}px "Chakra Petch", sans-serif`;
        ctx.fillText("(Ominous score + truncated axis)", bx + 250 * s, by + 98 * s);
        return;
      }
      if (type === "clean_chart") {
        const bx = vx + vw * 0.16;
        const by = vy + vh * 0.19;
        const bw = vw * 0.68;
        const bh = vh * 0.46;
        this.fillCard(ctx, bx, by, bw, bh, "rgba(11, 19, 32, 0.9)", "#34d399", s);
        ctx.fillStyle = "#34d399";
        ctx.font = `700 ${Math.round(12 * s)}px "Space Mono", monospace`;
        ctx.fillText("WORKPLACE TIME STUDY // FULL 8-HOUR SCALE", bx + 14 * s, by + 24 * s);
        const barX = bx + 14 * s;
        const barY = by + 56 * s;
        const barW = bw - 28 * s;
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(barX, barY, barW, 24 * s);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(barX, barY, barW * 0.088, 24 * s);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = `700 ${Math.round(12 * s)}px "Space Mono", monospace`;
        ctx.fillText("Email: 42m / 480m workday (8.8%)", barX + 46 * s, barY + 16 * s);
        ctx.fillStyle = "#cbd5e1";
        ctx.font = `400 ${Math.round(13 * s)}px "Chakra Petch", sans-serif`;
        ctx.fillText("Context: Standard inbox filters already handle ~70% of routine sorting.", barX, by + 114 * s);
        ctx.fillStyle = "#94a3b8";
        ctx.font = `400 ${Math.round(11 * s)}px "Space Mono", monospace`;
        ctx.fillText("Source: Bureau of Digital Work Survey (n=4,200)", barX, by + 138 * s);
        return;
      }
      if (type === "staged_testimonial") {
        const bx = vx + vw * 0.18;
        const by = vy + vh * 0.2;
        const bw = vw * 0.64;
        const bh = vh * 0.36;
        this.fillCard(ctx, bx, by, bw, bh, "rgba(15, 23, 42, 0.86)", "#fbbf24", s);
        ctx.fillStyle = "#fbbf24";
        ctx.font = `700 ${Math.round(34 * s)}px "Chakra Petch", sans-serif`;
        ctx.fillText("98% LOVE LUMINA!", bx + 20 * s, by + 52 * s);
        ctx.fillStyle = "#f8fafc";
        ctx.font = `400 ${Math.round(14 * s)}px "Chakra Petch", sans-serif`;
        ctx.fillText('\u2605\u2605\u2605\u2605\u2605  "Transformed my entire workday!"', bx + 20 * s, by + 84 * s);
        ctx.fillStyle = "rgba(203, 213, 225, 0.45)";
        ctx.font = `400 ${Math.max(6, Math.round(6.5 * s))}px "Space Mono", monospace`;
        ctx.fillText(
          "*Based on internal poll of n=12 paid Vanguard Labs beta contractors. Paid actor portrayal. Public results vary.",
          vx + vw * 0.14,
          vy + vh * 0.72
        );
        return;
      }
      if (type === "survey_breakdown") {
        const bx = vx + vw * 0.15;
        const by = vy + vh * 0.19;
        const bw = vw * 0.7;
        const bh = vh * 0.46;
        this.fillCard(ctx, bx, by, bw, bh, "rgba(10, 18, 30, 0.92)", "#34d399", s);
        ctx.fillStyle = "#34d399";
        ctx.font = `700 ${Math.round(12 * s)}px "Space Mono", monospace`;
        ctx.fillText("VERIFIED SURVEY BREAKDOWN // FULL DISCLOSURE", bx + 14 * s, by + 24 * s);
        const drawRow = (y, label, pct, color) => {
          ctx.fillStyle = "#e2e8f0";
          ctx.font = `700 ${Math.round(12 * s)}px "Chakra Petch", sans-serif`;
          ctx.fillText(label, bx + 14 * s, y);
          const rx = bx + 14 * s;
          const rw = bw - 28 * s;
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(rx, y + 7 * s, rw, 16 * s);
          ctx.fillStyle = color;
          ctx.fillRect(rx, y + 7 * s, rw * (pct / 100), 16 * s);
          ctx.fillStyle = "#090d14";
          ctx.font = `700 ${Math.round(11 * s)}px "Space Mono", monospace`;
          ctx.fillText(`${pct}%`, rx + 6 * s, y + 19 * s);
        };
        drawRow(by + 56 * s, "Paid Internal Testers (n = 12) \u2014 Quoted in Ad", 98, "#fbbf24");
        drawRow(by + 106 * s, "Independent Public Beta Users (n = 340)", 61, "#34d399");
        return;
      }
      if (type === "fomo_countdown") {
        const secsLeft = Math.max(1, 12 - Math.floor(progress * 12));
        const bx = vx + vw * 0.16;
        const by = vy + vh * 0.2;
        const bw = vw * 0.68;
        const bh = vh * 0.4;
        const borderCol = Math.floor(timeSec * 4) % 2 === 0 ? "#fb7185" : "#fbbf24";
        this.fillCard(ctx, bx, by, bw, bh, "rgba(30, 10, 38, 0.9)", borderCol, s);
        ctx.fillStyle = "#fbbf24";
        ctx.font = `700 ${Math.round(13 * s)}px "Space Mono", monospace`;
        ctx.fillText("\u26A1 LIMITED TIME \u2014 DO NOT GET LEFT BEHIND", bx + 16 * s, by + 28 * s);
        ctx.fillStyle = "#ffffff";
        ctx.font = `700 ${Math.round(28 * s)}px "Chakra Petch", sans-serif`;
        ctx.fillText(`DOWNLOAD FREE \u2014 00:${String(secsLeft).padStart(2, "0")}`, bx + 16 * s, by + 68 * s);
        ctx.fillStyle = "#f472b6";
        ctx.font = `700 ${Math.round(12 * s)}px "Chakra Petch", sans-serif`;
        ctx.fillText("Offer resets every page load \u2022 Subscription & data terms omitted", bx + 16 * s, by + 102 * s);
        return;
      }
      if (type === "terms_pricing") {
        const bx = vx + vw * 0.15;
        const by = vy + vh * 0.19;
        const bw = vw * 0.7;
        const bh = vh * 0.46;
        this.fillCard(ctx, bx, by, bw, bh, "rgba(10, 18, 30, 0.92)", "#34d399", s);
        ctx.fillStyle = "#34d399";
        ctx.font = `700 ${Math.round(12 * s)}px "Space Mono", monospace`;
        ctx.fillText("TRANSPARENT TERMS & PRIVACY SUMMARY", bx + 14 * s, by + 24 * s);
        const items = [
          "\u2022 Trial & Cost: 7-day free trial, then $29 / month auto-renewal",
          "\u2022 Data Policy: Drafted documents uploaded to Vanguard cloud servers",
          "\u2022 Opt-Out: Local-only mode is not available in v2.4"
        ];
        ctx.fillStyle = "#e2e8f0";
        ctx.font = `400 ${Math.round(13 * s)}px "Chakra Petch", sans-serif`;
        items.forEach((line, i) => {
          ctx.fillText(line, bx + 14 * s, by + 58 * s + i * 32 * s);
        });
      }
    }
    fillCard(ctx, x, y, w, h, bg, border, s) {
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8 * s);
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = Math.max(1.5, 1.8 * s);
      ctx.stroke();
    }
    drawTagPill(ctx, x, y, label, accent, dpr, fontPx) {
      ctx.font = `700 ${Math.round(fontPx)}px "Space Mono", monospace`;
      const tw = ctx.measureText(label).width;
      const padX = Math.max(5 * dpr, fontPx * 0.65);
      const pw = tw + padX * 2;
      const ph = Math.max(16 * dpr, fontPx * 1.9);
      ctx.fillStyle = "rgba(7, 11, 19, 0.85)";
      ctx.beginPath();
      ctx.roundRect(x, y, pw, ph, 4 * dpr);
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(1, dpr);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.fillText(label, x + padX, y + ph * 0.7);
    }
    drawMiniOscilloscope(ctx, x, y, w, h, p, dpr) {
      ctx.fillStyle = "rgba(7, 11, 19, 0.86)";
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 5 * dpr);
      ctx.fill();
      ctx.strokeStyle = p.musicActive ? p.musicClip.waveColor : "#334155";
      ctx.lineWidth = Math.max(1, dpr);
      ctx.stroke();
      const midY = y + h * 0.54;
      ctx.beginPath();
      ctx.strokeStyle = p.musicActive ? p.musicClip.waveColor : "#475569";
      ctx.lineWidth = Math.max(1.4, 1.6 * dpr);
      const amp = p.musicActive ? h * 0.3 : 1;
      const freq = p.musicClip.mood === "upbeat" ? 0.22 : p.musicClip.mood === "ominous" ? 0.09 : 0.13;
      const speed = p.isPlaying ? p.musicClip.mood === "upbeat" ? 11 : 5 : 1.5;
      for (let i = 6 * dpr; i < w - 6 * dpr; i += 2 * dpr) {
        const wave = p.musicClip.mood === "ominous" ? Math.sin(i * freq + p.timeSec * speed) * 0.65 + Math.sin(i * freq * 3.1 - p.timeSec * 8) * 0.35 : Math.sin(i * freq + p.timeSec * speed);
        const py = midY + wave * amp;
        if (i === 6 * dpr) ctx.moveTo(x + i, py);
        else ctx.lineTo(x + i, py);
      }
      ctx.stroke();
    }
    drawSubtitleBar(ctx, vx, vy, vw, vh, script, dpr) {
      const padX = vw * 0.04;
      const barH = Math.max(46 * dpr, vh * 0.21);
      const barY = vy + vh - barH - Math.max(6 * dpr, vh * 0.025);
      const barW = vw - padX * 2;
      ctx.fillStyle = "rgba(7, 11, 19, 0.88)";
      ctx.beginPath();
      ctx.roundRect(vx + padX, barY, barW, barH, 6 * dpr);
      ctx.fill();
      ctx.strokeStyle = script.biased ? "rgba(251, 113, 133, 0.65)" : "rgba(52, 211, 153, 0.65)";
      ctx.lineWidth = Math.max(1, dpr);
      ctx.stroke();
      const fontSize = Math.max(11 * dpr, Math.min(15 * dpr, vw * 0.023));
      ctx.font = `700 ${Math.round(fontSize)}px "Chakra Petch", sans-serif`;
      ctx.fillStyle = "#f8fafc";
      const textMaxW = barW - 24 * dpr;
      const words = `"${script.transcript}"`.split(" ");
      const lines = [];
      let current = "";
      for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width > textMaxW && current) {
          lines.push(current);
          current = word;
        } else {
          current = test;
        }
      }
      if (current) lines.push(current);
      const lineH = fontSize * 1.24;
      const startY = barY + (barH - lines.length * lineH) * 0.5 + fontSize * 0.9;
      lines.slice(0, 2).forEach((line, idx) => {
        ctx.fillText(line, vx + padX + 12 * dpr, startY + idx * lineH);
      });
    }
    drawMutedScriptNote(ctx, vx, vy, vw, vh, dpr) {
      const barH = 26 * dpr;
      const barY = vy + vh - barH - 8 * dpr;
      ctx.fillStyle = "rgba(7, 11, 19, 0.78)";
      ctx.fillRect(vx + vw * 0.25, barY, vw * 0.5, barH);
      ctx.fillStyle = "#93a7c7";
      ctx.font = `700 ${Math.round(10.5 * dpr)}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.fillText("SPOKEN SCRIPT MUTED", vx + vw * 0.5, barY + 17 * dpr);
      ctx.textAlign = "left";
    }
  };

  // src/render/TimelineRenderer.ts
  var TRACKS = ["script", "visual", "music"];
  var TimelineRenderer = class {
    canvas;
    ctx;
    rulerH = 28;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for timelineCanvas");
      this.ctx = ctx;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
    }
    /** Convert clientX to seconds (0..60) */
    clientXToSeconds(clientX) {
      const rect = this.canvas.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      return ratio * TOTAL_DURATION_SEC;
    }
    /** Hit-test which track was clicked (null if ruler) */
    clientYToTrack(clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const y = clientY - rect.top;
      if (y <= this.rulerH) return null;
      const trackH = (rect.height - this.rulerH) / 3;
      const idx = Math.floor((y - this.rulerH) / Math.max(1, trackH));
      return TRACKS[Math.max(0, Math.min(2, idx))];
    }
    render(p) {
      this.resize();
      const ctx = this.ctx;
      const cw = this.canvas.width;
      const ch = this.canvas.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rulerPx = this.rulerH * dpr;
      const trackH = (ch - rulerPx) / 3;
      ctx.save();
      ctx.fillStyle = "#080c14";
      ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = "#121a2a";
      ctx.fillRect(0, 0, cw, rulerPx);
      ctx.strokeStyle = "#283754";
      ctx.lineWidth = Math.max(1, dpr);
      ctx.beginPath();
      ctx.moveTo(0, rulerPx);
      ctx.lineTo(cw, rulerPx);
      ctx.stroke();
      ctx.font = `700 ${Math.round(9.5 * dpr)}px "Space Mono", monospace`;
      for (let sec = 0; sec <= TOTAL_DURATION_SEC; sec += 2) {
        const x = sec / TOTAL_DURATION_SEC * cw;
        const isMajor = sec % 12 === 0;
        ctx.strokeStyle = isMajor ? "#64748b" : "#283754";
        ctx.beginPath();
        ctx.moveTo(x, rulerPx);
        ctx.lineTo(x, rulerPx - (isMajor ? 10 * dpr : 5 * dpr));
        ctx.stroke();
        if (isMajor && sec < TOTAL_DURATION_SEC) {
          ctx.fillStyle = "#93a7c7";
          const label = `00:${String(sec).padStart(2, "0")}`;
          ctx.fillText(label, x + 4 * dpr, 13 * dpr);
        }
      }
      const selSeg = SEGMENTS[p.selectedSegmentIndex];
      if (selSeg) {
        const sx = selSeg.startSec / TOTAL_DURATION_SEC * cw;
        const sw = (selSeg.endSec - selSeg.startSec) / TOTAL_DURATION_SEC * cw;
        ctx.fillStyle = "rgba(34, 211, 238, 0.06)";
        ctx.fillRect(sx, rulerPx, sw, ch - rulerPx);
      }
      for (let t = 1; t < 3; t++) {
        const y = rulerPx + t * trackH;
        ctx.strokeStyle = "#1e2b42";
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(cw, y);
        ctx.stroke();
      }
      for (const seg of SEGMENTS) {
        const x0 = seg.startSec / TOTAL_DURATION_SEC * cw + 2 * dpr;
        const w = (seg.endSec - seg.startSec) / TOTAL_DURATION_SEC * cw - 4 * dpr;
        const isSelected = seg.index === p.selectedSegmentIndex;
        const isFlagged = !!p.flaggedSegments[seg.id];
        const swaps = p.swappedClips[seg.id];
        if (isFlagged) {
          const allFixed = !seg.isManipulative || swaps.script && swaps.visual && swaps.music;
          ctx.fillStyle = allFixed ? "#34d399" : "#fb7185";
          ctx.font = `700 ${Math.round(9.5 * dpr)}px "Space Mono", monospace`;
          ctx.fillText(allFixed ? "\u2713 FIXED" : "\u2691 FLAGGED", x0 + 44 * dpr, 13 * dpr);
        }
        TRACKS.forEach((trackId, rowIdx) => {
          const y0 = rulerPx + rowIdx * trackH + 4 * dpr;
          const h = trackH - 8 * dpr;
          const swapped = !!swaps[trackId];
          const active = p.trackActive[trackId];
          this.drawClipBlock(ctx, seg, trackId, x0, y0, w, h, swapped, isSelected, active, p, dpr);
        });
      }
      const px = p.playheadSec / TOTAL_DURATION_SEC * cw;
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = Math.max(2, 2 * dpr);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, ch);
      ctx.stroke();
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.moveTo(px - 7 * dpr, 0);
      ctx.lineTo(px + 7 * dpr, 0);
      ctx.lineTo(px, 11 * dpr);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    drawClipBlock(ctx, seg, trackId, x, y, w, h, swapped, isSelected, active, p, dpr) {
      const clipObj = trackId === "script" ? swapped ? seg.script.balanced : seg.script.original : trackId === "visual" ? swapped ? seg.visual.balanced : seg.visual.original : swapped ? seg.music.balanced : seg.music.original;
      const isBiased = clipObj.biased;
      ctx.save();
      ctx.globalAlpha = active ? 1 : 0.28;
      const bg = isBiased ? "rgba(42, 20, 34, 0.9)" : "rgba(13, 35, 36, 0.88)";
      const border = isSelected ? "#22d3ee" : isBiased ? "rgba(251, 113, 133, 0.55)" : "rgba(52, 211, 153, 0.55)";
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 5 * dpr);
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = isSelected ? Math.max(2, 2 * dpr) : Math.max(1, dpr);
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x + 1, y + 1, w - 2, h - 2, 4 * dpr);
      ctx.clip();
      if (trackId === "script") {
        const barCount = Math.max(12, Math.floor(w / (5 * dpr)));
        const barW = w / barCount;
        const midY = y + h * 0.62;
        ctx.fillStyle = isBiased ? "rgba(251, 113, 133, 0.62)" : "rgba(34, 211, 238, 0.6)";
        for (let i = 0; i < barCount; i++) {
          const seed = Math.sin(i * 1.7 + seg.index * 5.3 + (swapped ? 2.1 : 0));
          const anim = p.isPlaying ? 0.85 + 0.15 * Math.sin(p.timeSec * 8 + i) : 1;
          const bh = Math.max(3 * dpr, Math.abs(seed) * h * 0.44 * anim);
          ctx.fillRect(x + i * barW + 1 * dpr, midY - bh * 0.5, Math.max(1.5, barW - 2 * dpr), bh);
        }
      } else if (trackId === "visual") {
        const vClip = swapped ? seg.visual.balanced : seg.visual.original;
        const img = p.getImage(vClip.imagePath);
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.globalAlpha = active ? 0.55 : 0.18;
          ctx.drawImage(img, x, y, w, h);
          ctx.globalAlpha = active ? 1 : 0.28;
        }
        ctx.fillStyle = "rgba(8, 12, 20, 0.65)";
        ctx.fillRect(x, y, w, Math.min(h * 0.45, 20 * dpr));
      } else {
        const mClip = swapped ? seg.music.balanced : seg.music.original;
        const midY = y + h * 0.64;
        const amp = h * 0.25;
        const freq = mClip.mood === "upbeat" ? 0.16 : mClip.mood === "ominous" ? 0.065 : 0.095;
        const phaseShift = p.isPlaying ? p.timeSec * (mClip.mood === "upbeat" ? 9 : 4) : 0;
        ctx.strokeStyle = mClip.waveColor;
        ctx.lineWidth = Math.max(1.6, 1.8 * dpr);
        ctx.beginPath();
        for (let lx = 0; lx <= w; lx += 2 * dpr) {
          const raw = mClip.mood === "ominous" ? Math.sin(lx * freq + phaseShift) * 0.65 + Math.sin(lx * freq * 2.9 - phaseShift * 1.4) * 0.35 : Math.sin(lx * freq + phaseShift);
          const py = midY + raw * amp;
          if (lx === 0) ctx.moveTo(x + lx, py);
          else ctx.lineTo(x + lx, py);
        }
        ctx.stroke();
      }
      ctx.fillStyle = "#f8fafc";
      ctx.font = `700 ${Math.round(10 * dpr)}px "Chakra Petch", sans-serif`;
      const prefix = swapped ? "\u2713 " : isBiased ? "\u2022 " : "";
      ctx.fillText(prefix + clipObj.shortLabel, x + 6 * dpr, y + 13 * dpr);
      ctx.restore();
      ctx.restore();
    }
  };

  // src/main.ts
  var TRACKS2 = ["script", "visual", "music"];
  var EditTheSpinGame = class {
    sound = new SoundEngine();
    monitor;
    timeline;
    // Core simulation state
    screen = "title";
    playheadSec = 0;
    isPlaying = false;
    selectedSegmentIndex = 0;
    elapsedTime = 0;
    lastRafMs = 0;
    rafId = 0;
    paused = false;
    isScrubbing = false;
    toastTimer = 0;
    soloTracks = { script: false, visual: false, music: false };
    muteTracks = { script: false, visual: false, music: false };
    flaggedSegments = {};
    swappedClips = {};
    // DOM elements
    titleOverlay = document.getElementById("titleOverlay");
    completeOverlay = document.getElementById("completeOverlay");
    spinBarFill = document.getElementById("spinBarFill");
    spinVal = document.getElementById("spinVal");
    balanceBarFill = document.getElementById("balanceBarFill");
    balanceVal = document.getElementById("balanceVal");
    flagsVal = document.getElementById("flagsVal");
    publishBtn = document.getElementById("publishBtn");
    muteAllBtn = document.getElementById("muteAllBtn");
    playPauseBtn = document.getElementById("playPauseBtn");
    prevSegBtn = document.getElementById("prevSegBtn");
    nextSegBtn = document.getElementById("nextSegBtn");
    timecodeDisplay = document.getElementById("timecodeDisplay");
    segmentBadge = document.getElementById("segmentBadge");
    activeLayersTag = document.getElementById("activeLayersTag");
    inspTimeRange = document.getElementById("inspTimeRange");
    inspSegTitle = document.getElementById("inspSegTitle");
    inspStatusChip = document.getElementById("inspStatusChip");
    inspFeedback = document.getElementById("inspFeedback");
    flagBtn = document.getElementById("flagBtn");
    swapList = document.getElementById("swapList");
    toastBanner = document.getElementById("toastBanner");
    finalSpinText = document.getElementById("finalSpinText");
    finalBalanceText = document.getElementById("finalBalanceText");
    finalFixesText = document.getElementById("finalFixesText");
    timelineCanvas = document.getElementById("timelineCanvas");
    monitorCanvas = document.getElementById("monitorCanvas");
    constructor() {
      this.monitor = new MonitorRenderer(this.monitorCanvas);
      this.timeline = new TimelineRenderer(this.timelineCanvas);
      const allImages = [];
      for (const seg of SEGMENTS) {
        allImages.push(seg.visual.original.imagePath, seg.visual.balanced.imagePath);
      }
      this.monitor.preloadImages(allImages);
      this.resetAuditState();
      this.bindEvents();
      this.registerWindowHandle();
      this.updateAllUI();
      this.startLoop();
    }
    resetAuditState() {
      this.playheadSec = 0;
      this.isPlaying = false;
      this.selectedSegmentIndex = 0;
      this.soloTracks = { script: false, visual: false, music: false };
      this.muteTracks = { script: false, visual: false, music: false };
      this.flaggedSegments = {};
      this.swappedClips = {};
      for (const seg of SEGMENTS) {
        this.flaggedSegments[seg.id] = false;
        this.swappedClips[seg.id] = { script: false, visual: false, music: false };
      }
    }
    bindEvents() {
      const startBtn = document.getElementById("startAuditBtn");
      startBtn.addEventListener("click", () => this.startGame());
      const restartBtn = document.getElementById("restartAuditBtn");
      restartBtn.addEventListener("click", () => {
        this.sound.unlock();
        this.sound.playUiClick();
        this.resetAuditState();
        this.screen = "playing";
        this.completeOverlay.classList.add("hidden");
        document.body.classList.remove("modal-open");
        this.isPlaying = true;
        this.updateAllUI();
      });
      const reviewBtn = document.getElementById("reviewTimelineBtn");
      reviewBtn.addEventListener("click", () => {
        this.sound.unlock();
        this.sound.playUiClick();
        this.screen = "playing";
        this.completeOverlay.classList.add("hidden");
        document.body.classList.remove("modal-open");
        this.updateAllUI();
      });
      this.playPauseBtn.addEventListener("click", () => {
        this.sound.unlock();
        this.sound.playUiClick();
        this.togglePlay();
      });
      this.prevSegBtn.addEventListener("click", () => {
        this.sound.unlock();
        this.sound.playUiClick();
        this.selectSegment(Math.max(0, this.selectedSegmentIndex - 1));
      });
      this.nextSegBtn.addEventListener("click", () => {
        this.sound.unlock();
        this.sound.playUiClick();
        this.selectSegment(Math.min(SEGMENTS.length - 1, this.selectedSegmentIndex + 1));
      });
      this.flagBtn.addEventListener("click", () => {
        this.sound.unlock();
        this.flagCurrentSegment();
      });
      this.publishBtn.addEventListener("click", () => {
        this.sound.unlock();
        this.publishEdit();
      });
      this.muteAllBtn.addEventListener("click", () => {
        this.sound.unlock();
        const muted = this.sound.toggleMute();
        this.muteAllBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
        if (!muted) this.sound.playUiClick();
      });
      document.querySelectorAll(".sm-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.sound.unlock();
          this.sound.playUiClick();
          const track = btn.dataset.track;
          const mode = btn.dataset.mode;
          if (mode === "solo") {
            this.soloTracks[track] = !this.soloTracks[track];
            if (this.soloTracks[track]) this.muteTracks[track] = false;
          } else {
            this.muteTracks[track] = !this.muteTracks[track];
            if (this.muteTracks[track]) this.soloTracks[track] = false;
          }
          this.updateSoloMuteUI();
        });
      });
      const handlePointer = (clientX) => {
        const sec = this.timeline.clientXToSeconds(clientX);
        this.playheadSec = sec;
        const segIdx = Math.min(SEGMENTS.length - 1, Math.floor(sec / 12));
        if (segIdx !== this.selectedSegmentIndex) {
          this.selectedSegmentIndex = segIdx;
          this.updateInspectorUI();
        }
        this.updateTimecodeUI();
      };
      this.timelineCanvas.addEventListener("pointerdown", (e) => {
        this.sound.unlock();
        this.isScrubbing = true;
        this.timelineCanvas.setPointerCapture(e.pointerId);
        handlePointer(e.clientX);
        this.sound.playUiClick();
      });
      this.timelineCanvas.addEventListener("pointermove", (e) => {
        if (!this.isScrubbing) return;
        handlePointer(e.clientX);
      });
      const endScrub = () => {
        this.isScrubbing = false;
      };
      this.timelineCanvas.addEventListener("pointerup", endScrub);
      this.timelineCanvas.addEventListener("pointercancel", endScrub);
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.code === "Space") {
          e.preventDefault();
          this.sound.unlock();
          this.togglePlay();
        } else if (e.code === "ArrowRight") {
          e.preventDefault();
          this.selectSegment(Math.min(SEGMENTS.length - 1, this.selectedSegmentIndex + 1));
        } else if (e.code === "ArrowLeft") {
          e.preventDefault();
          this.selectSegment(Math.max(0, this.selectedSegmentIndex - 1));
        } else if (e.code === "KeyF") {
          e.preventDefault();
          this.sound.unlock();
          this.flagCurrentSegment();
        }
      });
      window.addEventListener("resize", () => {
        this.monitor.resize();
        this.timeline.resize();
      });
    }
    async startGame() {
      this.sound.unlock();
      await this.sound.init();
      this.sound.playUiClick();
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      document.body.classList.remove("modal-open");
      this.isPlaying = true;
      this.updateAllUI();
      this.showToast("Audit started! Isolate tracks (S/M), flag the 4 manipulative segments, and swap in balanced clips.");
    }
    togglePlay() {
      this.isPlaying = !this.isPlaying;
      this.playPauseBtn.textContent = this.isPlaying ? "\u23F8 PAUSE" : "\u25B6 PLAY";
      if (!this.isPlaying) {
        this.sound.syncMusic(false, "neutral");
      }
    }
    selectSegment(index) {
      const clamped = Math.max(0, Math.min(SEGMENTS.length - 1, index));
      this.selectedSegmentIndex = clamped;
      this.playheadSec = SEGMENTS[clamped].startSec + 0.1;
      this.updateInspectorUI();
      this.updateTimecodeUI();
    }
    flagCurrentSegment() {
      const seg = SEGMENTS[this.selectedSegmentIndex];
      if (!seg) return false;
      if (!seg.isManipulative) {
        this.sound.playCleanBuzz();
        this.inspFeedback.className = "feedback-box is-clean";
        this.inspFeedback.textContent = seg.cleanExplanation;
        this.showToast("Segment 1 is already factual & balanced! Inspect Segments 2\u20135.");
        return false;
      }
      if (this.flaggedSegments[seg.id]) {
        this.showToast("Already flagged! Use the swap buttons below to re-edit the biased tracks.");
        return true;
      }
      this.flaggedSegments[seg.id] = true;
      this.sound.playFlagChime();
      navigator.vibrate?.(18);
      this.updateAllUI();
      this.showToast(`Flagged: ${seg.manipulationType}! Now re-edit the biased tracks below.`);
      return true;
    }
    swapTrack(segmentIndex, track) {
      const seg = SEGMENTS[segmentIndex];
      if (!seg || !seg.isManipulative) return false;
      if (!this.flaggedSegments[seg.id]) {
        this.flaggedSegments[seg.id] = true;
      }
      this.swappedClips[seg.id][track] = !this.swappedClips[seg.id][track];
      this.sound.playSwapSfx();
      navigator.vibrate?.(12);
      this.updateAllUI();
      const stats = this.computeScores();
      if (stats.canPublish) {
        this.showToast('100% Balanced! Click "PUBLISH EDIT" to replace the biased ad in the database.');
      }
      return true;
    }
    publishEdit() {
      const stats = this.computeScores();
      if (!stats.canPublish) return false;
      this.isPlaying = false;
      this.sound.syncMusic(false, "neutral");
      this.sound.playPublishFanfare();
      this.screen = "gameover";
      this.finalSpinText.textContent = `${stats.spinScore}%`;
      this.finalBalanceText.textContent = `${stats.transparencyScore}%`;
      this.finalFixesText.textContent = `${stats.flaggedCount}/${TOTAL_MANIPULATIONS}`;
      this.completeOverlay.classList.remove("hidden");
      document.body.classList.add("modal-open");
      this.updateAllUI();
      return true;
    }
    getTrackActiveMap() {
      const anySolo = TRACKS2.some((t) => this.soloTracks[t]);
      const res = { script: true, visual: true, music: true };
      for (const t of TRACKS2) {
        if (anySolo) {
          res[t] = this.soloTracks[t] && !this.muteTracks[t];
        } else {
          res[t] = !this.muteTracks[t];
        }
      }
      return res;
    }
    computeScores() {
      let remainingBias = 0;
      let flaggedCount = 0;
      let swappedCount = 0;
      const totalSwapsNeeded = TOTAL_MANIPULATIONS * 3;
      for (const seg of SEGMENTS) {
        if (!seg.isManipulative) continue;
        if (this.flaggedSegments[seg.id]) flaggedCount++;
        const swaps = this.swappedClips[seg.id];
        if (swaps.script) swappedCount++;
        else remainingBias += seg.script.original.biasWeight;
        if (swaps.visual) swappedCount++;
        else remainingBias += seg.visual.original.biasWeight;
        if (swaps.music) swappedCount++;
        else remainingBias += seg.music.original.biasWeight;
      }
      const biasRatio = TOTAL_BIAS_WEIGHT > 0 ? remainingBias / TOTAL_BIAS_WEIGHT : 0;
      const spinScore = Math.round(biasRatio * 84);
      const transparencyScore = 100 - spinScore;
      const canPublish = flaggedCount === TOTAL_MANIPULATIONS && transparencyScore >= 85;
      return {
        spinScore,
        transparencyScore,
        flaggedCount,
        swappedCount,
        totalSwapsNeeded,
        canPublish
      };
    }
    updateAllUI() {
      const stats = this.computeScores();
      this.spinBarFill.style.width = `${stats.spinScore}%`;
      this.spinVal.textContent = `${stats.spinScore}%`;
      this.balanceBarFill.style.width = `${stats.transparencyScore}%`;
      this.balanceVal.textContent = `${stats.transparencyScore}%`;
      this.flagsVal.textContent = `${stats.flaggedCount}/${TOTAL_MANIPULATIONS}`;
      this.publishBtn.disabled = !stats.canPublish;
      this.playPauseBtn.textContent = this.isPlaying ? "\u23F8 PAUSE" : "\u25B6 PLAY";
      this.muteAllBtn.textContent = this.sound.isMuted() ? "\u{1F507}" : "\u{1F50A}";
      this.updateSoloMuteUI();
      this.updateTimecodeUI();
      this.updateInspectorUI();
    }
    updateSoloMuteUI() {
      document.querySelectorAll(".sm-btn").forEach((btn) => {
        const track = btn.dataset.track;
        const mode = btn.dataset.mode;
        btn.classList.toggle("solo-on", mode === "solo" && this.soloTracks[track]);
        btn.classList.toggle("mute-on", mode === "mute" && this.muteTracks[track]);
      });
      const active = this.getTrackActiveMap();
      const names = [];
      if (active.script) names.push("SCRIPT");
      if (active.visual) names.push("VISUAL");
      if (active.music) names.push("MUSIC");
      this.activeLayersTag.textContent = names.length === 3 ? "ALL 3 TRACKS LIVE" : names.length === 0 ? "ALL TRACKS MUTED" : `ISOLATED: ${names.join(" + ")}`;
    }
    updateTimecodeUI() {
      const fmt = (sec) => {
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        const tenths = Math.floor(sec % 1 * 10);
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${tenths}`;
      };
      this.timecodeDisplay.textContent = `${fmt(this.playheadSec)} / 01:00.0`;
      this.segmentBadge.textContent = `SEG ${this.selectedSegmentIndex + 1}/${SEGMENTS.length}`;
    }
    updateInspectorUI() {
      const seg = SEGMENTS[this.selectedSegmentIndex];
      const isFlagged = !!this.flaggedSegments[seg.id];
      const swaps = this.swappedClips[seg.id];
      const allSwapped = !seg.isManipulative || swaps.script && swaps.visual && swaps.music;
      this.inspSegTitle.textContent = seg.title;
      this.inspTimeRange.textContent = `00:${String(seg.startSec).padStart(2, "0")}\u2013${seg.endSec === 60 ? "01:00" : `00:${String(seg.endSec).padStart(2, "0")}`}`;
      if (!seg.isManipulative) {
        this.inspStatusChip.className = "status-chip chip-balanced";
        this.inspStatusChip.textContent = "CLEAN BASELINE";
        this.inspFeedback.className = "feedback-box is-clean";
        this.inspFeedback.textContent = seg.cleanExplanation;
        this.flagBtn.textContent = "\u2691 CHECK SEGMENT";
        this.flagBtn.disabled = false;
      } else if (!isFlagged) {
        this.inspStatusChip.className = "status-chip chip-unflagged";
        this.inspStatusChip.textContent = "UNAUDITED";
        this.inspFeedback.className = "feedback-box";
        this.inspFeedback.textContent = "Audit this segment: isolate the Spoken Script, Visual Cutaway, and Musical Score using S/M. Does the framing or music manipulate emotion?";
        this.flagBtn.textContent = "\u2691 FLAG MANIPULATION";
        this.flagBtn.disabled = false;
      } else if (!allSwapped) {
        this.inspStatusChip.className = "status-chip chip-flagged";
        this.inspStatusChip.textContent = `FLAGGED: ${seg.manipulationType}`;
        this.inspFeedback.className = "feedback-box is-warning";
        this.inspFeedback.textContent = seg.flagExplanation;
        this.flagBtn.textContent = "\u2713 MANIPULATION FLAGGED";
        this.flagBtn.disabled = true;
      } else {
        this.inspStatusChip.className = "status-chip chip-balanced";
        this.inspStatusChip.textContent = "BALANCED EDIT";
        this.inspFeedback.className = "feedback-box is-clean";
        this.inspFeedback.textContent = "Transparent & Balanced! All three tracks in this segment now present verified facts with neutral documentary scoring.";
        this.flagBtn.textContent = "\u2713 SEGMENT BALANCED";
        this.flagBtn.disabled = true;
      }
      this.swapList.innerHTML = "";
      if (!seg.isManipulative) return;
      const trackMeta = [
        { id: "script", name: "Spoken Script", color: "var(--cyan)" },
        { id: "visual", name: "Visual Cutaway", color: "var(--purple)" },
        { id: "music", name: "Musical Score", color: "var(--amber)" }
      ];
      for (const meta of trackMeta) {
        const isSwapped = swaps[meta.id];
        const clipSpec = meta.id === "script" ? isSwapped ? seg.script.balanced : seg.script.original : meta.id === "visual" ? isSwapped ? seg.visual.balanced : seg.visual.original : isSwapped ? seg.music.balanced : seg.music.original;
        const card = document.createElement("div");
        card.className = `swap-card${isSwapped ? " is-swapped" : ""}`;
        const info = document.createElement("div");
        info.className = "swap-info";
        const tag = document.createElement("div");
        tag.className = "swap-track-tag";
        tag.style.color = meta.color;
        tag.textContent = `${meta.name} // ${isSwapped ? "BALANCED" : "BIASED"}`;
        const label = document.createElement("div");
        label.className = "swap-clip-label";
        label.textContent = clipSpec.label;
        info.appendChild(tag);
        info.appendChild(label);
        const btn = document.createElement("button");
        btn.className = `btn swap-btn ${isSwapped ? "" : "btn-primary"}`;
        btn.disabled = !isFlagged;
        btn.textContent = isSwapped ? "\u21BA REVERT" : "\u21C4 BALANCE";
        btn.title = isFlagged ? "Swap between biased commercial clip and balanced documentary clip" : "Flag manipulation in this segment first to unlock re-editing";
        btn.addEventListener("click", () => {
          this.sound.unlock();
          this.swapTrack(seg.index, meta.id);
        });
        card.appendChild(info);
        card.appendChild(btn);
        this.swapList.appendChild(card);
      }
    }
    showToast(msg) {
      this.toastBanner.textContent = msg;
      this.toastBanner.classList.add("show");
      window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("show");
      }, 3400);
    }
    stepSimulation(dtSec) {
      this.elapsedTime += dtSec;
      if (this.screen === "playing" && this.isPlaying && !this.isScrubbing) {
        this.playheadSec += dtSec;
        if (this.playheadSec >= TOTAL_DURATION_SEC) {
          this.playheadSec = 0;
        }
        const newSegIdx = Math.min(SEGMENTS.length - 1, Math.floor(this.playheadSec / 12));
        if (newSegIdx !== this.selectedSegmentIndex) {
          this.selectedSegmentIndex = newSegIdx;
          this.updateInspectorUI();
        }
        this.updateTimecodeUI();
      }
      const seg = SEGMENTS[this.selectedSegmentIndex];
      const swaps = this.swappedClips[seg.id];
      const active = this.getTrackActiveMap();
      const musicClip = swaps.music ? seg.music.balanced : seg.music.original;
      const scriptClip = swaps.script ? seg.script.balanced : seg.script.original;
      const shouldPlayMusic = this.screen === "playing" && this.isPlaying && active.music;
      this.sound.syncMusic(shouldPlayMusic, musicClip.mood);
      const shouldPlayVoice = this.screen === "playing" && this.isPlaying && active.script;
      this.sound.syncVoiceCadence(shouldPlayVoice, this.playheadSec, scriptClip.biased);
      const visualClip = swaps.visual ? seg.visual.balanced : seg.visual.original;
      this.monitor.render({
        segment: seg,
        scriptClip,
        visualClip,
        musicClip,
        scriptActive: active.script,
        visualActive: active.visual,
        musicActive: active.music,
        playheadSec: this.playheadSec,
        isPlaying: this.isPlaying,
        isFlagged: !!this.flaggedSegments[seg.id],
        timeSec: this.elapsedTime
      });
      this.timeline.render({
        playheadSec: this.playheadSec,
        selectedSegmentIndex: this.selectedSegmentIndex,
        isPlaying: this.isPlaying,
        timeSec: this.elapsedTime,
        flaggedSegments: this.flaggedSegments,
        swappedClips: this.swappedClips,
        trackActive: active,
        getImage: (path) => this.monitor.getImage(path)
      });
    }
    startLoop() {
      const tick = (nowMs) => {
        if (!this.lastRafMs) this.lastRafMs = nowMs;
        const dt = Math.min(0.1, Math.max(0, (nowMs - this.lastRafMs) / 1e3));
        this.lastRafMs = nowMs;
        if (!this.paused) {
          this.stepSimulation(dt);
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    getSnapshot() {
      const stats = this.computeScores();
      return {
        screen: this.screen,
        score: stats.transparencyScore,
        lives: 1,
        player: {
          playheadSec: Number(this.playheadSec.toFixed(2)),
          selectedSegment: this.selectedSegmentIndex,
          isPlaying: this.isPlaying
        },
        spinScore: stats.spinScore,
        transparencyScore: stats.transparencyScore,
        flaggedCount: stats.flaggedCount,
        totalManipulations: TOTAL_MANIPULATIONS,
        swappedCount: stats.swappedCount,
        totalSwapsNeeded: stats.totalSwapsNeeded,
        soloTracks: { ...this.soloTracks },
        muteTracks: { ...this.muteTracks },
        canPublish: stats.canPublish
      };
    }
    registerWindowHandle() {
      const self = this;
      const handle = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        selectSegment(index) {
          self.selectSegment(index);
        },
        flagCurrentSegment() {
          return self.flagCurrentSegment();
        },
        swapTrack(segmentIndex, track) {
          return self.swapTrack(segmentIndex, track);
        },
        publishEdit() {
          return self.publishEdit();
        }
      };
      window.game = handle;
    }
  };
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    new EditTheSpinGame();
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2RhdGEvY29tbWVyY2lhbERhdGEudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9Tb3VuZEVuZ2luZS50cyIsICIuLi9zcmMvcmVuZGVyL01vbml0b3JSZW5kZXJlci50cyIsICIuLi9zcmMvcmVuZGVyL1RpbWVsaW5lUmVuZGVyZXIudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImltcG9ydCB0eXBlIHsgVGltZWxpbmVTZWdtZW50IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVE9UQUxfRFVSQVRJT05fU0VDID0gNjA7XG5cbmV4cG9ydCBjb25zdCBTRUdNRU5UUzogVGltZWxpbmVTZWdtZW50W10gPSBbXG4gIHtcbiAgICBpZDogJ3NlZzEnLFxuICAgIGluZGV4OiAwLFxuICAgIHN0YXJ0U2VjOiAwLFxuICAgIGVuZFNlYzogMTIsXG4gICAgdGl0bGU6ICcxLiBUaGUgTGF1bmNoIFBpdGNoJyxcbiAgICBpc01hbmlwdWxhdGl2ZTogZmFsc2UsXG4gICAgbWFuaXB1bGF0aW9uVHlwZTogJ05ldXRyYWwgQmFzZWxpbmUnLFxuICAgIGZsYWdFeHBsYW5hdGlvbjogJycsXG4gICAgY2xlYW5FeHBsYW5hdGlvbjpcbiAgICAgICdCYWxhbmNlZCBJbnRybzogU3RyYWlnaHRmb3J3YXJkIHByb2R1Y3QgZGVzY3JpcHRpb24sIGNsZWFyIG9mZmljZSB2aXN1YWxzLCBhbmQgY2FsbSBkb2N1bWVudGFyeSBtdXNpYy4gTm8gbWFuaXB1bGF0aXZlIGp1eHRhcG9zaXRpb24gaGVyZVx1MjAxNGtlZXAgYXVkaXRpbmchJyxcbiAgICBzY3JpcHQ6IHtcbiAgICAgIG9yaWdpbmFsOiB7XG4gICAgICAgIGxhYmVsOiAnRmFjdHVhbCBQcm9kdWN0IEludHJvJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ05ldXRyYWwgSW50cm8nLFxuICAgICAgICB0cmFuc2NyaXB0OlxuICAgICAgICAgICdNZWV0IEx1bWluYSBBSSwgYSBuZXcgZGVza3RvcCBhc3Npc3RhbnQgYnVpbHQgYnkgVmFuZ3VhcmQgTGFicyBmb3IgZHJhZnRpbmcgZG9jdW1lbnRzIGFuZCBtYW5hZ2luZyBjYWxlbmRhcnMuJyxcbiAgICAgICAgdG9uZVRhZzogJ09CSkVDVElWRScsXG4gICAgICAgIGJpYXNlZDogZmFsc2UsXG4gICAgICAgIGJpYXNXZWlnaHQ6IDAsXG4gICAgICB9LFxuICAgICAgYmFsYW5jZWQ6IHtcbiAgICAgICAgbGFiZWw6ICdGYWN0dWFsIFByb2R1Y3QgSW50cm8nLFxuICAgICAgICBzaG9ydExhYmVsOiAnTmV1dHJhbCBJbnRybycsXG4gICAgICAgIHRyYW5zY3JpcHQ6XG4gICAgICAgICAgJ01lZXQgTHVtaW5hIEFJLCBhIG5ldyBkZXNrdG9wIGFzc2lzdGFudCBidWlsdCBieSBWYW5ndWFyZCBMYWJzIGZvciBkcmFmdGluZyBkb2N1bWVudHMgYW5kIG1hbmFnaW5nIGNhbGVuZGFycy4nLFxuICAgICAgICB0b25lVGFnOiAnT0JKRUNUSVZFJyxcbiAgICAgICAgYmlhc2VkOiBmYWxzZSxcbiAgICAgICAgYmlhc1dlaWdodDogMCxcbiAgICAgIH0sXG4gICAgfSxcbiAgICB2aXN1YWw6IHtcbiAgICAgIG9yaWdpbmFsOiB7XG4gICAgICAgIGxhYmVsOiAnQ2xlYW4gSW50ZXJmYWNlIE92ZXJ2aWV3JyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ09mZmljZSBPdmVydmlldycsXG4gICAgICAgIGltYWdlUGF0aDogJ2Fzc2V0cy9zY2VuZXMvc2VnMV9pbnRyby5wbmcnLFxuICAgICAgICBvdmVybGF5VHlwZTogJ2ludHJvX2h1ZCcsXG4gICAgICAgIGNhcHRpb25UYWc6ICdQUk9EVUNUIE9WRVJWSUVXJyxcbiAgICAgICAgYmlhc2VkOiBmYWxzZSxcbiAgICAgICAgYmlhc1dlaWdodDogMCxcbiAgICAgIH0sXG4gICAgICBiYWxhbmNlZDoge1xuICAgICAgICBsYWJlbDogJ0NsZWFuIEludGVyZmFjZSBPdmVydmlldycsXG4gICAgICAgIHNob3J0TGFiZWw6ICdPZmZpY2UgT3ZlcnZpZXcnLFxuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvc2NlbmVzL3NlZzFfaW50cm8ucG5nJyxcbiAgICAgICAgb3ZlcmxheVR5cGU6ICdpbnRyb19odWQnLFxuICAgICAgICBjYXB0aW9uVGFnOiAnUFJPRFVDVCBPVkVSVklFVycsXG4gICAgICAgIGJpYXNlZDogZmFsc2UsXG4gICAgICAgIGJpYXNXZWlnaHQ6IDAsXG4gICAgICB9LFxuICAgIH0sXG4gICAgbXVzaWM6IHtcbiAgICAgIG9yaWdpbmFsOiB7XG4gICAgICAgIGxhYmVsOiAnTmV1dHJhbCBEb2N1bWVudGFyeSBQdWxzZScsXG4gICAgICAgIHNob3J0TGFiZWw6ICdOZXV0cmFsIDkyIEJQTScsXG4gICAgICAgIG1vb2Q6ICduZXV0cmFsJyxcbiAgICAgICAgYnBtOiA5MixcbiAgICAgICAgd2F2ZUNvbG9yOiAnIzM0ZDM5OScsXG4gICAgICAgIGJpYXNlZDogZmFsc2UsXG4gICAgICAgIGJpYXNXZWlnaHQ6IDAsXG4gICAgICB9LFxuICAgICAgYmFsYW5jZWQ6IHtcbiAgICAgICAgbGFiZWw6ICdOZXV0cmFsIERvY3VtZW50YXJ5IFB1bHNlJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ05ldXRyYWwgOTIgQlBNJyxcbiAgICAgICAgbW9vZDogJ25ldXRyYWwnLFxuICAgICAgICBicG06IDkyLFxuICAgICAgICB3YXZlQ29sb3I6ICcjMzRkMzk5JyxcbiAgICAgICAgYmlhc2VkOiBmYWxzZSxcbiAgICAgICAgYmlhc1dlaWdodDogMCxcbiAgICAgIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2VnMicsXG4gICAgaW5kZXg6IDEsXG4gICAgc3RhcnRTZWM6IDEyLFxuICAgIGVuZFNlYzogMjQsXG4gICAgdGl0bGU6ICcyLiBcIkluc3RhbnRcIiBQZXJmb3JtYW5jZScsXG4gICAgaXNNYW5pcHVsYXRpdmU6IHRydWUsXG4gICAgbWFuaXB1bGF0aW9uVHlwZTogJ1NwZWVkIE1hc2tpbmcnLFxuICAgIGZsYWdFeHBsYW5hdGlvbjpcbiAgICAgICdNQU5JUFVMQVRJT04gREVURUNURUQgXHUyMDE0IFBhY2luZyAmIEF1ZGlvIE1hc2tpbmc6IEh5cGVyLXVwYmVhdCAxMzIgQlBNIHN5bnRoIGFuZCA0XHUwMEQ3IHNwZWVkLXJhbXBlZCBqdW1wIGN1dHMgY29uY2VhbCAxOC1zZWNvbmQgbG9hZGluZyBkZWxheXMgYW5kIHNvZnR3YXJlIGNyYXNoZXMuJyxcbiAgICBjbGVhbkV4cGxhbmF0aW9uOiAnJyxcbiAgICBzY3JpcHQ6IHtcbiAgICAgIG9yaWdpbmFsOiB7XG4gICAgICAgIGxhYmVsOiAnSHlwZXJib2xpYyBTcGVlZCBDbGFpbScsXG4gICAgICAgIHNob3J0TGFiZWw6ICdcIlplcm8gV2FpdGluZyFcIicsXG4gICAgICAgIHRyYW5zY3JpcHQ6XG4gICAgICAgICAgJ0x1bWluYSBBSSByZXNwb25kcyBpbiB0aGUgYmxpbmsgb2YgYW4gZXllXHUyMDE0emVybyB3YWl0aW5nLCB6ZXJvIGZyaWN0aW9uLCBldmVyeSBzaW5nbGUgdGltZSEnLFxuICAgICAgICB0b25lVGFnOiAnSFlQRSBTUElOJyxcbiAgICAgICAgYmlhc2VkOiB0cnVlLFxuICAgICAgICBiaWFzV2VpZ2h0OiA3LFxuICAgICAgfSxcbiAgICAgIGJhbGFuY2VkOiB7XG4gICAgICAgIGxhYmVsOiAnVmVyaWZpZWQgTGFiIEJlbmNobWFyaycsXG4gICAgICAgIHNob3J0TGFiZWw6ICcxOHMgQXZnICsgQ3Jhc2hlcycsXG4gICAgICAgIHRyYW5zY3JpcHQ6XG4gICAgICAgICAgJ0luIGluZGVwZW5kZW50IGxhYiB0ZXN0cywgTHVtaW5hIEFJIGF2ZXJhZ2VkIDE4IHNlY29uZHMgcGVyIHByb21wdCBhbmQgY3Jhc2hlZCB0d2ljZSBkdXJpbmcgaGVhdnkgZHJhZnRpbmcuJyxcbiAgICAgICAgdG9uZVRhZzogJ1ZFUklGSUVEJyxcbiAgICAgICAgYmlhc2VkOiBmYWxzZSxcbiAgICAgICAgYmlhc1dlaWdodDogMCxcbiAgICAgIH0sXG4gICAgfSxcbiAgICB2aXN1YWw6IHtcbiAgICAgIG9yaWdpbmFsOiB7XG4gICAgICAgIGxhYmVsOiAnNFx1MDBENyBTcGVlZC1SYW1wIENyb3BwZWQgQ3V0JyxcbiAgICAgICAgc2hvcnRMYWJlbDogJzRcdTAwRDcgRmFzdC1Gb3J3YXJkJyxcbiAgICAgICAgaW1hZ2VQYXRoOiAnYXNzZXRzL3NjZW5lcy9zZWcyX2JpYXNlZC5wbmcnLFxuICAgICAgICBvdmVybGF5VHlwZTogJ2Zhc3RfZm9yd2FyZF9tYXNrJyxcbiAgICAgICAgY2FwdGlvblRhZzogJ1NQRUVELVJBTVBFRCA0MDAlJyxcbiAgICAgICAgYmlhc2VkOiB0cnVlLFxuICAgICAgICBiaWFzV2VpZ2h0OiA4LFxuICAgICAgfSxcbiAgICAgIGJhbGFuY2VkOiB7XG4gICAgICAgIGxhYmVsOiAnVW5jcm9wcGVkIExhYiBDYXB0dXJlJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ1JlYWwgTG9hZCAmIENyYXNoJyxcbiAgICAgICAgaW1hZ2VQYXRoOiAnYXNzZXRzL3NjZW5lcy9zZWcyX2hvbmVzdC5wbmcnLFxuICAgICAgICBvdmVybGF5VHlwZTogJ2hvbmVzdF9jcmFzaF9sYWInLFxuICAgICAgICBjYXB0aW9uVGFnOiAnVU5FRElURUQgVEVTVCBGT09UQUdFJyxcbiAgICAgICAgYmlhc2VkOiBmYWxzZSxcbiAgICAgICAgYmlhc1dlaWdodDogMCxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBtdXNpYzoge1xuICAgICAgb3JpZ2luYWw6IHtcbiAgICAgICAgbGFiZWw6ICdVcGJlYXQgQ29tbWVyY2lhbCBTeW50aCcsXG4gICAgICAgIHNob3J0TGFiZWw6ICdVcGJlYXQgMTMyIEJQTScsXG4gICAgICAgIG1vb2Q6ICd1cGJlYXQnLFxuICAgICAgICBicG06IDEzMixcbiAgICAgICAgd2F2ZUNvbG9yOiAnI2ZiNzE4NScsXG4gICAgICAgIGJpYXNlZDogdHJ1ZSxcbiAgICAgICAgYmlhc1dlaWdodDogNyxcbiAgICAgIH0sXG4gICAgICBiYWxhbmNlZDoge1xuICAgICAgICBsYWJlbDogJ05ldXRyYWwgRG9jdW1lbnRhcnkgU2NvcmUnLFxuICAgICAgICBzaG9ydExhYmVsOiAnTmV1dHJhbCA5MiBCUE0nLFxuICAgICAgICBtb29kOiAnbmV1dHJhbCcsXG4gICAgICAgIGJwbTogOTIsXG4gICAgICAgIHdhdmVDb2xvcjogJyMzNGQzOTknLFxuICAgICAgICBiaWFzZWQ6IGZhbHNlLFxuICAgICAgICBiaWFzV2VpZ2h0OiAwLFxuICAgICAgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzZWczJyxcbiAgICBpbmRleDogMixcbiAgICBzdGFydFNlYzogMjQsXG4gICAgZW5kU2VjOiAzNixcbiAgICB0aXRsZTogJzMuIFRoZSBFbWFpbCBTY2FyZScsXG4gICAgaXNNYW5pcHVsYXRpdmU6IHRydWUsXG4gICAgbWFuaXB1bGF0aW9uVHlwZTogJ0ZlYXIgRnJhbWluZycsXG4gICAgZmxhZ0V4cGxhbmF0aW9uOlxuICAgICAgJ01BTklQVUxBVElPTiBERVRFQ1RFRCBcdTIwMTQgT21pbm91cyBTY29yZSBPdmVyIE5ldXRyYWwgRGF0YTogQSBob3Jyb3Itc3R5bGUgZHJvbmUsIHRpY2tpbmcgY2xvY2ssIGFuZCBjcmltc29uIGxpZ2h0aW5nIHR1cm4gYW4gb3JkaW5hcnkgd29ya3BsYWNlIHN0YXRpc3RpYyBpbnRvIGFydGlmaWNpYWwgZHJlYWQuJyxcbiAgICBjbGVhbkV4cGxhbmF0aW9uOiAnJyxcbiAgICBzY3JpcHQ6IHtcbiAgICAgIG9yaWdpbmFsOiB7XG4gICAgICAgIGxhYmVsOiAnQWxhcm1pc3QgVXJnZW5jeSBGcmFtaW5nJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ1BhbmljIEZyYW1pbmcnLFxuICAgICAgICB0cmFuc2NyaXB0OlxuICAgICAgICAgICdFdmVyeSBzaW5nbGUgZGF5LCB1bnByb3RlY3RlZCB0ZWFtcyBibGVlZCA0MiBwcmVjaW91cyBtaW51dGVzIHRyYXBwZWQgaW5zaWRlIGVuZGxlc3Mgcm91dGluZSBlbWFpbHMhJyxcbiAgICAgICAgdG9uZVRhZzogJ0ZFQVIgQVBQRUFMJyxcbiAgICAgICAgYmlhc2VkOiB0cnVlLFxuICAgICAgICBiaWFzV2VpZ2h0OiA2LFxuICAgICAgfSxcbiAgICAgIGJhbGFuY2VkOiB7XG4gICAgICAgIGxhYmVsOiAnQ29udGV4dHVhbGl6ZWQgU3RhdGlzdGljJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ05ldXRyYWwgQ29udGV4dCcsXG4gICAgICAgIHRyYW5zY3JpcHQ6XG4gICAgICAgICAgJ09mZmljZSB3b3JrZXJzIGF2ZXJhZ2UgNDIgbWludXRlcyBkYWlseSBvbiBlbWFpbFx1MjAxNGEgcm91dGluZSB0YXNrIG1vc3QgdGVhbXMgYWxyZWFkeSBtYW5hZ2Ugd2l0aCBidWlsdC1pbiBmaWx0ZXJzLicsXG4gICAgICAgIHRvbmVUYWc6ICdWRVJJRklFRCcsXG4gICAgICAgIGJpYXNlZDogZmFsc2UsXG4gICAgICAgIGJpYXNXZWlnaHQ6IDAsXG4gICAgICB9LFxuICAgIH0sXG4gICAgdmlzdWFsOiB7XG4gICAgICBvcmlnaW5hbDoge1xuICAgICAgICBsYWJlbDogJ0NyaW1zb24tVGludGVkIEFsYXJtIENoYXJ0JyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ1JlZCBBbGVydCBWaXN1YWwnLFxuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvc2NlbmVzL3NlZzNfYmlhc2VkLnBuZycsXG4gICAgICAgIG92ZXJsYXlUeXBlOiAnb21pbm91c19jaGFydCcsXG4gICAgICAgIGNhcHRpb25UYWc6ICdEUkFNQVRJQyBHUkFESU5HJyxcbiAgICAgICAgYmlhc2VkOiB0cnVlLFxuICAgICAgICBiaWFzV2VpZ2h0OiA3LFxuICAgICAgfSxcbiAgICAgIGJhbGFuY2VkOiB7XG4gICAgICAgIGxhYmVsOiAnRGF5bGlnaHQgTmV1dHJhbCBHcmFwaGljJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0NsZWFuIERhdGEgQ2hhcnQnLFxuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvc2NlbmVzL3NlZzNfaG9uZXN0LnBuZycsXG4gICAgICAgIG92ZXJsYXlUeXBlOiAnY2xlYW5fY2hhcnQnLFxuICAgICAgICBjYXB0aW9uVGFnOiAnTkVVVFJBTCBJTkZPR1JBUEhJQycsXG4gICAgICAgIGJpYXNlZDogZmFsc2UsXG4gICAgICAgIGJpYXNXZWlnaHQ6IDAsXG4gICAgICB9LFxuICAgIH0sXG4gICAgbXVzaWM6IHtcbiAgICAgIG9yaWdpbmFsOiB7XG4gICAgICAgIGxhYmVsOiAnT21pbm91cyBUaHJpbGxlciBEcm9uZScsXG4gICAgICAgIHNob3J0TGFiZWw6ICdPbWlub3VzIERyb25lJyxcbiAgICAgICAgbW9vZDogJ29taW5vdXMnLFxuICAgICAgICBicG06IDY0LFxuICAgICAgICB3YXZlQ29sb3I6ICcjZjk3MzE2JyxcbiAgICAgICAgYmlhc2VkOiB0cnVlLFxuICAgICAgICBiaWFzV2VpZ2h0OiA4LFxuICAgICAgfSxcbiAgICAgIGJhbGFuY2VkOiB7XG4gICAgICAgIGxhYmVsOiAnTmV1dHJhbCBEb2N1bWVudGFyeSBTY29yZScsXG4gICAgICAgIHNob3J0TGFiZWw6ICdOZXV0cmFsIDkyIEJQTScsXG4gICAgICAgIG1vb2Q6ICduZXV0cmFsJyxcbiAgICAgICAgYnBtOiA5MixcbiAgICAgICAgd2F2ZUNvbG9yOiAnIzM0ZDM5OScsXG4gICAgICAgIGJpYXNlZDogZmFsc2UsXG4gICAgICAgIGJpYXNXZWlnaHQ6IDAsXG4gICAgICB9LFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NlZzQnLFxuICAgIGluZGV4OiAzLFxuICAgIHN0YXJ0U2VjOiAzNixcbiAgICBlbmRTZWM6IDQ4LFxuICAgIHRpdGxlOiAnNC4gXCI5OCUgTG92ZSBJdFwiJyxcbiAgICBpc01hbmlwdWxhdGl2ZTogdHJ1ZSxcbiAgICBtYW5pcHVsYXRpb25UeXBlOiAnQnVyaWVkIERpc2NsYWltZXInLFxuICAgIGZsYWdFeHBsYW5hdGlvbjpcbiAgICAgICdNQU5JUFVMQVRJT04gREVURUNURUQgXHUyMDE0IENoZXJyeS1QaWNrZWQgUHJhaXNlICYgTWljcm8gRmluZSBQcmludDogR2xvd2luZyBzdHVkaW8gbGlnaHRpbmcgYW5kIHVwYmVhdCBtdXNpYyBkaXN0cmFjdCBmcm9tIHVucmVhZGFibGUgNHB4IGZpbmUgcHJpbnQgYWRtaXR0aW5nIG9ubHkgMTIgcGFpZCBpbnRlcm5hbCB0ZXN0ZXJzIHdlcmUgcG9sbGVkLicsXG4gICAgY2xlYW5FeHBsYW5hdGlvbjogJycsXG4gICAgc2NyaXB0OiB7XG4gICAgICBvcmlnaW5hbDoge1xuICAgICAgICBsYWJlbDogJ1VucXVhbGlmaWVkIDk4JSBTdGF0JyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ1wiOTglIFRyYW5zZm9ybWVkIVwiJyxcbiAgICAgICAgdHJhbnNjcmlwdDpcbiAgICAgICAgICAnTmluZXR5LWVpZ2h0IHBlcmNlbnQgb2YgdXNlcnMgc2F5IEx1bWluYSBBSSBjb21wbGV0ZWx5IHRyYW5zZm9ybWVkIHRoZWlyIHdvcmtkYXkgZnJvbSBkYXkgb25lIScsXG4gICAgICAgIHRvbmVUYWc6ICdDSEVSUlktUElDS0VEJyxcbiAgICAgICAgYmlhc2VkOiB0cnVlLFxuICAgICAgICBiaWFzV2VpZ2h0OiA3LFxuICAgICAgfSxcbiAgICAgIGJhbGFuY2VkOiB7XG4gICAgICAgIGxhYmVsOiAnRnVsbCBTYW1wbGUgRGlzY2xvc3VyZScsXG4gICAgICAgIHNob3J0TGFiZWw6ICduPTEyIFBhaWQgVGVzdGVycycsXG4gICAgICAgIHRyYW5zY3JpcHQ6XG4gICAgICAgICAgJ1RoZSA5OCUgcXVvdGUgY2FtZSBmcm9tIDEyIHBhaWQgaW50ZXJuYWwgdGVzdGVyczsgYWNyb3NzIDM0MCBwdWJsaWMgYmV0YSB1c2Vycywgc2F0aXNmYWN0aW9uIHdhcyBtaXhlZCBhdCA2MSUuJyxcbiAgICAgICAgdG9uZVRhZzogJ1ZFUklGSUVEJyxcbiAgICAgICAgYmlhc2VkOiBmYWxzZSxcbiAgICAgICAgYmlhc1dlaWdodDogMCxcbiAgICAgIH0sXG4gICAgfSxcbiAgICB2aXN1YWw6IHtcbiAgICAgIG9yaWdpbmFsOiB7XG4gICAgICAgIGxhYmVsOiAnU3RhZ2VkIFNldCArIE1pY3JvIEZpbmUgUHJpbnQnLFxuICAgICAgICBzaG9ydExhYmVsOiAnSGlkZGVuIEZpbmUgUHJpbnQnLFxuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvc2NlbmVzL3NlZzRfYmlhc2VkLnBuZycsXG4gICAgICAgIG92ZXJsYXlUeXBlOiAnc3RhZ2VkX3Rlc3RpbW9uaWFsJyxcbiAgICAgICAgY2FwdGlvblRhZzogJ1NUQUdFRCBURVNUSU1PTklBTCcsXG4gICAgICAgIGJpYXNlZDogdHJ1ZSxcbiAgICAgICAgYmlhc1dlaWdodDogOCxcbiAgICAgIH0sXG4gICAgICBiYWxhbmNlZDoge1xuICAgICAgICBsYWJlbDogJ1JlYWRhYmxlIFN1cnZleSBCcmVha2Rvd24nLFxuICAgICAgICBzaG9ydExhYmVsOiAnQ2xlYXIgU3VydmV5IERhdGEnLFxuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvc2NlbmVzL3NlZzRfaG9uZXN0LnBuZycsXG4gICAgICAgIG92ZXJsYXlUeXBlOiAnc3VydmV5X2JyZWFrZG93bicsXG4gICAgICAgIGNhcHRpb25UYWc6ICdTT1VSQ0UgVFJBTlNQQVJFTkNZJyxcbiAgICAgICAgYmlhc2VkOiBmYWxzZSxcbiAgICAgICAgYmlhc1dlaWdodDogMCxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBtdXNpYzoge1xuICAgICAgb3JpZ2luYWw6IHtcbiAgICAgICAgbGFiZWw6ICdVcGJlYXQgQ29ycG9yYXRlIFN3ZWxsJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ1VwYmVhdCBTd2VsbCcsXG4gICAgICAgIG1vb2Q6ICd1cGJlYXQnLFxuICAgICAgICBicG06IDEzMixcbiAgICAgICAgd2F2ZUNvbG9yOiAnI2ZiNzE4NScsXG4gICAgICAgIGJpYXNlZDogdHJ1ZSxcbiAgICAgICAgYmlhc1dlaWdodDogNixcbiAgICAgIH0sXG4gICAgICBiYWxhbmNlZDoge1xuICAgICAgICBsYWJlbDogJ05ldXRyYWwgRG9jdW1lbnRhcnkgU2NvcmUnLFxuICAgICAgICBzaG9ydExhYmVsOiAnTmV1dHJhbCA5MiBCUE0nLFxuICAgICAgICBtb29kOiAnbmV1dHJhbCcsXG4gICAgICAgIGJwbTogOTIsXG4gICAgICAgIHdhdmVDb2xvcjogJyMzNGQzOTknLFxuICAgICAgICBiaWFzZWQ6IGZhbHNlLFxuICAgICAgICBiaWFzV2VpZ2h0OiAwLFxuICAgICAgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzZWc1JyxcbiAgICBpbmRleDogNCxcbiAgICBzdGFydFNlYzogNDgsXG4gICAgZW5kU2VjOiA2MCxcbiAgICB0aXRsZTogJzUuIFRoZSBVcmdlbmN5IENsb3NlJyxcbiAgICBpc01hbmlwdWxhdGl2ZTogdHJ1ZSxcbiAgICBtYW5pcHVsYXRpb25UeXBlOiAnRk9NTyBPbWlzc2lvbicsXG4gICAgZmxhZ0V4cGxhbmF0aW9uOlxuICAgICAgJ01BTklQVUxBVElPTiBERVRFQ1RFRCBcdTIwMTQgQXJ0aWZpY2lhbCBVcmdlbmN5ICYgT21pdHRlZCBUcmFkZS1vZmZzOiBSaXNpbmcgaHlwZSBtdXNpYyBhbmQgRk9NTyBuYXJyYXRpb24gcnVzaCB2aWV3ZXJzIHBhc3QgdGhlICQyOS9tb250aCBzdWJzY3JpcHRpb24gYW5kIGNsb3VkIGRhdGEtc2hhcmluZyBwb2xpY3kuJyxcbiAgICBjbGVhbkV4cGxhbmF0aW9uOiAnJyxcbiAgICBzY3JpcHQ6IHtcbiAgICAgIG9yaWdpbmFsOiB7XG4gICAgICAgIGxhYmVsOiAnRk9NTyBDb3VudGRvd24gUGl0Y2gnLFxuICAgICAgICBzaG9ydExhYmVsOiAnXCJBY3QgTm93IEZyZWUhXCInLFxuICAgICAgICB0cmFuc2NyaXB0OlxuICAgICAgICAgICdKb2luIHRoZSBmdXR1cmUgdG9kYXlcdTIwMTRkb3dubG9hZCBMdW1pbmEgQUkgZnJlZSBiZWZvcmUgeW91ciB0ZWFtIGZhbGxzIGJlaGluZCBmb3JldmVyIScsXG4gICAgICAgIHRvbmVUYWc6ICdGT01PIEhZUEUnLFxuICAgICAgICBiaWFzZWQ6IHRydWUsXG4gICAgICAgIGJpYXNXZWlnaHQ6IDcsXG4gICAgICB9LFxuICAgICAgYmFsYW5jZWQ6IHtcbiAgICAgICAgbGFiZWw6ICdQcmljaW5nICYgUHJpdmFjeSBEaXNjbG9zdXJlJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJyQyOS9tbyArIENsb3VkJyxcbiAgICAgICAgdHJhbnNjcmlwdDpcbiAgICAgICAgICAnTHVtaW5hIEFJIGluY2x1ZGVzIGEgNy1kYXkgdHJpYWwgYmVmb3JlIGEgJDI5IG1vbnRobHkgZmVlLCBhbmQgdXBsb2FkcyBkcmFmdCBkb2N1bWVudHMgdG8gVmFuZ3VhcmQgY2xvdWQgc2VydmVycy4nLFxuICAgICAgICB0b25lVGFnOiAnVkVSSUZJRUQnLFxuICAgICAgICBiaWFzZWQ6IGZhbHNlLFxuICAgICAgICBiaWFzV2VpZ2h0OiAwLFxuICAgICAgfSxcbiAgICB9LFxuICAgIHZpc3VhbDoge1xuICAgICAgb3JpZ2luYWw6IHtcbiAgICAgICAgbGFiZWw6ICdLZXlub3RlIEh5cGUgKyBGYWtlIFRpbWVyJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0h5cGUgQ291bnRkb3duJyxcbiAgICAgICAgaW1hZ2VQYXRoOiAnYXNzZXRzL3NjZW5lcy9zZWc1X2JpYXNlZC5wbmcnLFxuICAgICAgICBvdmVybGF5VHlwZTogJ2ZvbW9fY291bnRkb3duJyxcbiAgICAgICAgY2FwdGlvblRhZzogJ1VSR0VOQ1kgQkFOTkVSJyxcbiAgICAgICAgYmlhc2VkOiB0cnVlLFxuICAgICAgICBiaWFzV2VpZ2h0OiA3LFxuICAgICAgfSxcbiAgICAgIGJhbGFuY2VkOiB7XG4gICAgICAgIGxhYmVsOiAnQ2xlYXIgVGVybXMgJiBQcmljaW5nIENhcmQnLFxuICAgICAgICBzaG9ydExhYmVsOiAnRnVsbCBUZXJtcyBDYXJkJyxcbiAgICAgICAgaW1hZ2VQYXRoOiAnYXNzZXRzL3NjZW5lcy9zZWc1X2hvbmVzdC5wbmcnLFxuICAgICAgICBvdmVybGF5VHlwZTogJ3Rlcm1zX3ByaWNpbmcnLFxuICAgICAgICBjYXB0aW9uVGFnOiAnUFJJQ0lORyAmIFBSSVZBQ1knLFxuICAgICAgICBiaWFzZWQ6IGZhbHNlLFxuICAgICAgICBiaWFzV2VpZ2h0OiAwLFxuICAgICAgfSxcbiAgICB9LFxuICAgIG11c2ljOiB7XG4gICAgICBvcmlnaW5hbDoge1xuICAgICAgICBsYWJlbDogJ1VwYmVhdCBIeXBlIENyZXNjZW5kbycsXG4gICAgICAgIHNob3J0TGFiZWw6ICdIeXBlIEZpbmFsZScsXG4gICAgICAgIG1vb2Q6ICd1cGJlYXQnLFxuICAgICAgICBicG06IDEzMixcbiAgICAgICAgd2F2ZUNvbG9yOiAnI2ZiNzE4NScsXG4gICAgICAgIGJpYXNlZDogdHJ1ZSxcbiAgICAgICAgYmlhc1dlaWdodDogNixcbiAgICAgIH0sXG4gICAgICBiYWxhbmNlZDoge1xuICAgICAgICBsYWJlbDogJ05ldXRyYWwgRG9jdW1lbnRhcnkgT3V0cm8nLFxuICAgICAgICBzaG9ydExhYmVsOiAnTmV1dHJhbCA5MiBCUE0nLFxuICAgICAgICBtb29kOiAnbmV1dHJhbCcsXG4gICAgICAgIGJwbTogOTIsXG4gICAgICAgIHdhdmVDb2xvcjogJyMzNGQzOTknLFxuICAgICAgICBiaWFzZWQ6IGZhbHNlLFxuICAgICAgICBiaWFzV2VpZ2h0OiAwLFxuICAgICAgfSxcbiAgICB9LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRPVEFMX01BTklQVUxBVElPTlMgPSBTRUdNRU5UUy5maWx0ZXIoKHMpID0+IHMuaXNNYW5pcHVsYXRpdmUpLmxlbmd0aDtcbmV4cG9ydCBjb25zdCBUT1RBTF9CSUFTX1dFSUdIVCA9IFNFR01FTlRTLnJlZHVjZShcbiAgKGFjYywgcykgPT5cbiAgICBhY2MgK1xuICAgIHMuc2NyaXB0Lm9yaWdpbmFsLmJpYXNXZWlnaHQgK1xuICAgIHMudmlzdWFsLm9yaWdpbmFsLmJpYXNXZWlnaHQgK1xuICAgIHMubXVzaWMub3JpZ2luYWwuYmlhc1dlaWdodCxcbiAgMFxuKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IE11c2ljTW9vZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kRW5naW5lIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGN1cnJlbnRNb29kOiBNdXNpY01vb2QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21QbGF5aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFZvaWNlVGlja1NlYyA9IC0xO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuNDIsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2VkaXRfdGhlX3NwaW5fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICB1cGJlYXQ6ICdhc3NldHMvYXVkaW8vYmdtX3VwYmVhdC5tcDMnLFxuICAgICAgb21pbm91czogJ2Fzc2V0cy9hdWRpby9iZ21fb21pbm91cy5tcDMnLFxuICAgICAgbmV1dHJhbDogJ2Fzc2V0cy9hdWRpby9iZ21fbmV1dHJhbC5tcDMnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBzeW5jTXVzaWMoc2hvdWxkUGxheU11c2ljOiBib29sZWFuLCBtb29kOiBNdXNpY01vb2QpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgaWYgKCFzaG91bGRQbGF5TXVzaWMpIHtcbiAgICAgIGlmICh0aGlzLmJnbVBsYXlpbmcpIHtcbiAgICAgICAgdGhpcy5hdWRpby5zdG9wQmdtKDEyMCk7XG4gICAgICAgIHRoaXMuYmdtUGxheWluZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLmN1cnJlbnRNb29kID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuYmdtUGxheWluZyB8fCB0aGlzLmN1cnJlbnRNb29kICE9PSBtb29kKSB7XG4gICAgICB0aGlzLmN1cnJlbnRNb29kID0gbW9vZDtcbiAgICAgIHRoaXMuYmdtUGxheWluZyA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20obW9vZCwgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuNDgsIGZhZGVNczogMTgwIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8qKiBTdWJ0bGUgdm9jYWwgY2FkZW5jZSBwdWxzZSBzbyBpc29sYXRpbmcgU3Bva2VuIFNjcmlwdCBoYXMgY2xlYXIgYXVkaWJsZSBmZWVkYmFjayAqL1xuICBzeW5jVm9pY2VDYWRlbmNlKHNob3VsZFBsYXlWb2ljZTogYm9vbGVhbiwgcGxheWhlYWRTZWM6IG51bWJlciwgYmlhc2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCFzaG91bGRQbGF5Vm9pY2UgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgZ2FpbkJ1cyA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZ2FpbkJ1cykgcmV0dXJuO1xuXG4gICAgY29uc3QgYnVja2V0ID0gTWF0aC5mbG9vcihwbGF5aGVhZFNlYyAqIDQuNSk7XG4gICAgaWYgKGJ1Y2tldCA9PT0gdGhpcy5sYXN0Vm9pY2VUaWNrU2VjKSByZXR1cm47XG4gICAgdGhpcy5sYXN0Vm9pY2VUaWNrU2VjID0gYnVja2V0O1xuXG4gICAgLy8gR2VudGxlIHNwZWVjaC1yaHl0aG0gY2FkZW5jZVxuICAgIGlmIChidWNrZXQgJSA1ID09PSAwKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSBiaWFzZWQgPyAndHJpYW5nbGUnIDogJ3NpbmUnO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gYmlhc2VkID8gMjYwICsgKChidWNrZXQgKiAzNykgJSAxMTApIDogMTk1ICsgKChidWNrZXQgKiAyMykgJSA1NSk7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoYmFzZUZyZXEgKiAwLjkyLCBub3cgKyAwLjA1NSk7XG4gICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wMzIsIG5vdyArIDAuMDEyKTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIDAuMDY1KTtcbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3QoZ2FpbkJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNyk7XG4gIH1cblxuICBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDYyMCwgNDQwLCAwLjA0NSwgJ3RyaWFuZ2xlJywgMC4xNCk7XG4gIH1cblxuICBwbGF5RmxhZ0NoaW1lKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoNTIzLjI1LCA3ODMuOTksIDAuMTQsICdzaW5lJywgMC4yMik7XG4gICAgc2V0VGltZW91dCgoKSA9PiB0aGlzLnBsYXlUb25lKDc4My45OSwgMTA0Ni41LCAwLjE4LCAndHJpYW5nbGUnLCAwLjE4KSwgODUpO1xuICB9XG5cbiAgcGxheUNsZWFuQnV6eigpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDI4MCwgMjIwLCAwLjExLCAnc2luZScsIDAuMTYpO1xuICB9XG5cbiAgcGxheVN3YXBTZngoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSgzOTIsIDU4Ny4zMywgMC4wOSwgJ3RyaWFuZ2xlJywgMC4yKTtcbiAgICBzZXRUaW1lb3V0KCgpID0+IHRoaXMucGxheVRvbmUoNTg3LjMzLCA3ODMuOTksIDAuMTIsICdzaW5lJywgMC4xNiksIDYwKTtcbiAgfVxuXG4gIHBsYXlQdWJsaXNoRmFuZmFyZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIHNldFRpbWVvdXQoKCkgPT4gdGhpcy5wbGF5VG9uZShmcmVxLCBmcmVxICogMS4wMSwgMC4yNiwgJ3RyaWFuZ2xlJywgMC4xOCksIGkgKiA4MCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlUb25lKFxuICAgIHN0YXJ0RnJlcTogbnVtYmVyLFxuICAgIGVuZEZyZXE6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHR5cGU6IE9zY2lsbGF0b3JUeXBlLFxuICAgIHZvbHVtZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBzZnhHYWluID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSB0eXBlO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoc3RhcnRGcmVxLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShNYXRoLm1heCg0MCwgZW5kRnJlcSksIG5vdyArIGR1cmF0aW9uKTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGcuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh2b2x1bWUsIG5vdyArIDAuMDEpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgZHVyYXRpb24pO1xuICAgIG9zYy5jb25uZWN0KGcpO1xuICAgIGcuY29ubmVjdChzZnhHYWluKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyBkdXJhdGlvbiArIDAuMDEpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBNdXNpY0NsaXAsIFNjcmlwdENsaXAsIFRpbWVsaW5lU2VnbWVudCwgVmlzdWFsQ2xpcCwgVmlzdWFsT3ZlcmxheVR5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgTW9uaXRvclJlbmRlclBhcmFtcyB7XG4gIHNlZ21lbnQ6IFRpbWVsaW5lU2VnbWVudDtcbiAgc2NyaXB0Q2xpcDogU2NyaXB0Q2xpcDtcbiAgdmlzdWFsQ2xpcDogVmlzdWFsQ2xpcDtcbiAgbXVzaWNDbGlwOiBNdXNpY0NsaXA7XG4gIHNjcmlwdEFjdGl2ZTogYm9vbGVhbjtcbiAgdmlzdWFsQWN0aXZlOiBib29sZWFuO1xuICBtdXNpY0FjdGl2ZTogYm9vbGVhbjtcbiAgcGxheWhlYWRTZWM6IG51bWJlcjtcbiAgaXNQbGF5aW5nOiBib29sZWFuO1xuICBpc0ZsYWdnZWQ6IGJvb2xlYW47XG4gIHRpbWVTZWM6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE1vbml0b3JSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBpbWFnZXMgPSBuZXcgTWFwPHN0cmluZywgSFRNTEltYWdlRWxlbWVudD4oKTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZSBmb3IgbW9uaXRvckNhbnZhcycpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICB9XG5cbiAgcHJlbG9hZEltYWdlcyhwYXRoczogc3RyaW5nW10pOiB2b2lkIHtcbiAgICBjb25zdCB1bmlxdWUgPSBBcnJheS5mcm9tKG5ldyBTZXQocGF0aHMpKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdW5pcXVlKSB7XG4gICAgICBpZiAodGhpcy5pbWFnZXMuaGFzKHApKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGltZyA9IG5ldyBJbWFnZSgpO1xuICAgICAgaW1nLnNyYyA9IHA7XG4gICAgICB0aGlzLmltYWdlcy5zZXQocCwgaW1nKTtcbiAgICB9XG4gIH1cblxuICBnZXRJbWFnZShwYXRoOiBzdHJpbmcpOiBIVE1MSW1hZ2VFbGVtZW50IHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy5pbWFnZXMuZ2V0KHBhdGgpO1xuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihyZWN0LndpZHRoICogZHByKSk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IocmVjdC5oZWlnaHQgKiBkcHIpKTtcbiAgICBpZiAodGhpcy5jYW52YXMud2lkdGggIT09IHcgfHwgdGhpcy5jYW52YXMuaGVpZ2h0ICE9PSBoKSB7XG4gICAgICB0aGlzLmNhbnZhcy53aWR0aCA9IHc7XG4gICAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBoO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlcihwOiBNb25pdG9yUmVuZGVyUGFyYW1zKTogdm9pZCB7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBjdyA9IHRoaXMuY2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGNoID0gdGhpcy5jYW52YXMuaGVpZ2h0O1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNTA4MGUnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCBjdywgY2gpO1xuXG4gICAgLy8gTGV0dGVyYm94IGEgY3Jpc3AgMTY6OSB2aWV3cG9ydCBpbnNpZGUgdGhlIG1vbml0b3Igc3RhZ2VcbiAgICBjb25zdCB0YXJnZXRBc3BlY3QgPSAxNiAvIDk7XG4gICAgbGV0IHZ3ID0gY3c7XG4gICAgbGV0IHZoID0gY3cgLyB0YXJnZXRBc3BlY3Q7XG4gICAgaWYgKHZoID4gY2gpIHtcbiAgICAgIHZoID0gY2g7XG4gICAgICB2dyA9IGNoICogdGFyZ2V0QXNwZWN0O1xuICAgIH1cbiAgICBjb25zdCB2eCA9IChjdyAtIHZ3KSAqIDAuNTtcbiAgICBjb25zdCB2eSA9IChjaCAtIHZoKSAqIDAuNTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yZWN0KHZ4LCB2eSwgdncsIHZoKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgaWYgKHAudmlzdWFsQWN0aXZlKSB7XG4gICAgICB0aGlzLmRyYXdWaXN1YWxTY2VuZShjdHgsIHZ4LCB2eSwgdncsIHZoLCBwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kcmF3TXV0ZWRWaWRlb1NjcmVlbihjdHgsIHZ4LCB2eSwgdncsIHZoLCBwKTtcbiAgICB9XG5cbiAgICAvLyBUb3AtbGVmdCBzdGF0dXMgYmFkZ2VcbiAgICBjb25zdCBwYWQgPSBNYXRoLm1heCg1ICogZHByLCB2dyAqIDAuMDE4KTtcbiAgICBjb25zdCBwaWxsRm9udFB4ID0gTWF0aC5tYXgoNy41ICogZHByLCBNYXRoLm1pbigxMC41ICogZHByLCB2aCAqIDAuMDQ1KSk7XG4gICAgdGhpcy5kcmF3VGFnUGlsbChcbiAgICAgIGN0eCxcbiAgICAgIHZ4ICsgcGFkLFxuICAgICAgdnkgKyBwYWQsXG4gICAgICBwLnZpc3VhbEFjdGl2ZSA/IHAudmlzdWFsQ2xpcC5jYXB0aW9uVGFnIDogJ1ZJREVPIE1VVEVEJyxcbiAgICAgIHAudmlzdWFsQWN0aXZlXG4gICAgICAgID8gcC52aXN1YWxDbGlwLmJpYXNlZFxuICAgICAgICAgID8gJyNmYjcxODUnXG4gICAgICAgICAgOiAnIzM0ZDM5OSdcbiAgICAgICAgOiAnIzkzYTdjNycsXG4gICAgICBkcHIsXG4gICAgICBwaWxsRm9udFB4XG4gICAgKTtcblxuICAgIC8vIFRvcC1yaWdodCBtaW5pIG9zY2lsbG9zY29wZSBmb3IgTXVzaWNhbCBTY29yZVxuICAgIGNvbnN0IHNjb3BlVyA9IE1hdGgubWluKDExOCAqIGRwciwgdncgKiAwLjI3KTtcbiAgICBjb25zdCBzY29wZUggPSBNYXRoLm1pbigzMCAqIGRwciwgTWF0aC5tYXgoMTggKiBkcHIsIHZoICogMC4xMykpO1xuICAgIHRoaXMuZHJhd01pbmlPc2NpbGxvc2NvcGUoY3R4LCB2eCArIHZ3IC0gcGFkIC0gc2NvcGVXLCB2eSArIHBhZCwgc2NvcGVXLCBzY29wZUgsIHAsIGRwcik7XG5cbiAgICAvLyBCb3R0b20gbGl2ZSBzcG9rZW4gc2NyaXB0IHN1YnRpdGxlXG4gICAgaWYgKHAuc2NyaXB0QWN0aXZlKSB7XG4gICAgICB0aGlzLmRyYXdTdWJ0aXRsZUJhcihjdHgsIHZ4LCB2eSwgdncsIHZoLCBwLnNjcmlwdENsaXAsIGRwcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZHJhd011dGVkU2NyaXB0Tm90ZShjdHgsIHZ4LCB2eSwgdncsIHZoLCBkcHIpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBicm9hZGNhc3Qgc2FmZSBmcmFtZSBib3JkZXJcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjIyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDEsIGRwcik7XG4gICAgY3R4LnN0cm9rZVJlY3QodnggKyAxLCB2eSArIDEsIHZ3IC0gMiwgdmggLSAyKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Zpc3VhbFNjZW5lKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHZ4OiBudW1iZXIsXG4gICAgdnk6IG51bWJlcixcbiAgICB2dzogbnVtYmVyLFxuICAgIHZoOiBudW1iZXIsXG4gICAgcDogTW9uaXRvclJlbmRlclBhcmFtc1xuICApOiB2b2lkIHtcbiAgICBjb25zdCBpbWcgPSB0aGlzLmltYWdlcy5nZXQocC52aXN1YWxDbGlwLmltYWdlUGF0aCk7XG4gICAgY29uc3QgbG9jYWxQcm9ncmVzcyA9IE1hdGgubWF4KFxuICAgICAgMCxcbiAgICAgIE1hdGgubWluKDEsIChwLnBsYXloZWFkU2VjIC0gcC5zZWdtZW50LnN0YXJ0U2VjKSAvIChwLnNlZ21lbnQuZW5kU2VjIC0gcC5zZWdtZW50LnN0YXJ0U2VjKSlcbiAgICApO1xuXG4gICAgaWYgKGltZyAmJiBpbWcuY29tcGxldGUgJiYgaW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIC8vIFN1YnRsZSBLZW4gQnVybnMgbW90aW9uXG4gICAgICBjb25zdCB6b29tID0gMS4wICsgbG9jYWxQcm9ncmVzcyAqIDAuMDU1O1xuICAgICAgY29uc3QgZHcgPSB2dyAqIHpvb207XG4gICAgICBjb25zdCBkaCA9IHZoICogem9vbTtcbiAgICAgIGNvbnN0IGR4ID0gdnggLSAoZHcgLSB2dykgKiAwLjU7XG4gICAgICBjb25zdCBkeSA9IHZ5IC0gKGRoIC0gdmgpICogMC41O1xuICAgICAgY3R4LmRyYXdJbWFnZShpbWcsIGR4LCBkeSwgZHcsIGRoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCh2eCwgdnksIHZ4ICsgdncsIHZ5ICsgdmgpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyMxMzIwMzgnKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMGExMTFmJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCh2eCwgdnksIHZ3LCB2aCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGRhcmsgZ3JhZGllbnQgZm9yIHJlYWRhYmlsaXR5XG4gICAgY29uc3QgdmlnbmV0dGUgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQodngsIHZ5LCB2eCwgdnkgKyB2aCk7XG4gICAgdmlnbmV0dGUuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDUsIDgsIDE0LCAwLjI1KScpO1xuICAgIHZpZ25ldHRlLmFkZENvbG9yU3RvcCgwLjU1LCAncmdiYSg1LCA4LCAxNCwgMC4wOCknKTtcbiAgICB2aWduZXR0ZS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNSwgOCwgMTQsIDAuNzIpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHZpZ25ldHRlO1xuICAgIGN0eC5maWxsUmVjdCh2eCwgdnksIHZ3LCB2aCk7XG5cbiAgICAvLyBEaWVnZXRpYyBzY2VuZS1zcGVjaWZpYyByaGV0b3JpY2FsIG92ZXJsYXlcbiAgICB0aGlzLmRyYXdPdmVybGF5R3JhcGhpYyhjdHgsIHZ4LCB2eSwgdncsIHZoLCBwLnZpc3VhbENsaXAub3ZlcmxheVR5cGUsIHAudGltZVNlYywgbG9jYWxQcm9ncmVzcyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNdXRlZFZpZGVvU2NyZWVuKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHZ4OiBudW1iZXIsXG4gICAgdnk6IG51bWJlcixcbiAgICB2dzogbnVtYmVyLFxuICAgIHZoOiBudW1iZXIsXG4gICAgcDogTW9uaXRvclJlbmRlclBhcmFtc1xuICApOiB2b2lkIHtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwODBkMTYnO1xuICAgIGN0eC5maWxsUmVjdCh2eCwgdnksIHZ3LCB2aCk7XG5cbiAgICAvLyBTdWJ0bGUgb3NjaWxsb3Njb3BlIGdyaWRcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgzNCwgMjExLCAyMzgsIDAuMSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGNvbnN0IHN0ZXAgPSB2dyAvIDEyO1xuICAgIGZvciAobGV0IHggPSB2eDsgeCA8PSB2eCArIHZ3OyB4ICs9IHN0ZXApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgdnkpO1xuICAgICAgY3R4LmxpbmVUbyh4LCB2eSArIHZoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IHZ5OyB5IDw9IHZ5ICsgdmg7IHkgKz0gc3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh2eCwgeSk7XG4gICAgICBjdHgubGluZVRvKHZ4ICsgdncsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIENlbnRlciBsYXJnZSBhdWRpbyBvc2NpbGxvc2NvcGUgd2F2ZSB3aGVuIHZpZGVvIGlzIG11dGVkXG4gICAgY29uc3QgbWlkWSA9IHZ5ICsgdmggKiAwLjQ1O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBwLm11c2ljQWN0aXZlID8gcC5tdXNpY0NsaXAud2F2ZUNvbG9yIDogJyMyMmQzZWUnO1xuICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgyLCB2dyAqIDAuMDA0KTtcbiAgICBjb25zdCBmcmVxID0gcC5tdXNpY0NsaXAubW9vZCA9PT0gJ3VwYmVhdCcgPyAwLjA2NSA6IHAubXVzaWNDbGlwLm1vb2QgPT09ICdvbWlub3VzJyA/IDAuMDI4IDogMC4wMzg7XG4gICAgY29uc3QgYW1wID0gcC5tdXNpY0FjdGl2ZSB8fCBwLnNjcmlwdEFjdGl2ZSA/IHZoICogMC4xMiA6IHZoICogMC4wMTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB2dzsgeCArPSA0KSB7XG4gICAgICBjb25zdCBwaGFzZSA9IHggKiBmcmVxICsgcC50aW1lU2VjICogKHAuaXNQbGF5aW5nID8gNyA6IDIpO1xuICAgICAgY29uc3QgeSA9IG1pZFkgKyBNYXRoLnNpbihwaGFzZSkgKiBhbXAgKiBNYXRoLnNpbigoeCAvIHZ3KSAqIE1hdGguUEkpO1xuICAgICAgaWYgKHggPT09IDApIGN0eC5tb3ZlVG8odnggKyB4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh2eCArIHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyM5M2E3YzcnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQodmggKiAwLjA2KX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdWSVNVQUwgQ1VUQVdBWSBNVVRFRCAvLyBBVURJTyBJU09MQVRJT04gTU9ERScsIHZ4ICsgdncgKiAwLjUsIHZ5ICsgdmggKiAwLjY1KTtcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T3ZlcmxheUdyYXBoaWMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdng6IG51bWJlcixcbiAgICB2eTogbnVtYmVyLFxuICAgIHZ3OiBudW1iZXIsXG4gICAgdmg6IG51bWJlcixcbiAgICB0eXBlOiBWaXN1YWxPdmVybGF5VHlwZSxcbiAgICB0aW1lU2VjOiBudW1iZXIsXG4gICAgcHJvZ3Jlc3M6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdmggLyAzNjA7IC8vIHNjYWxlIGZhY3RvciByZWxhdGl2ZSB0byAzNjBwIHJlZmVyZW5jZSBoZWlnaHRcblxuICAgIGlmICh0eXBlID09PSAnaW50cm9faHVkJykge1xuICAgICAgLy8gQ2xlYW4gTHVtaW5hIEFJIHByb2R1Y3QgYmFkZ2VcbiAgICAgIGNvbnN0IGJ4ID0gdnggKyB2dyAqIDAuMDU7XG4gICAgICBjb25zdCBieSA9IHZ5ICsgdmggKiAwLjIyO1xuICAgICAgY29uc3QgYncgPSB2dyAqIDAuMzY7XG4gICAgICBjb25zdCBiaCA9IHZoICogMC4yNjtcbiAgICAgIHRoaXMuZmlsbENhcmQoY3R4LCBieCwgYnksIGJ3LCBiaCwgJ3JnYmEoMTEsIDE4LCAzMiwgMC44NCknLCAnIzIyZDNlZScsIHMpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMjJkM2VlJztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQoMTMgKiBzKX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICAgIGN0eC5maWxsVGV4dCgnVkFOR1VBUkQgTEFCUyAvLyB2Mi40JywgYnggKyAxMiAqIHMsIGJ5ICsgMjQgKiBzKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKDIyICogcyl9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBjdHguZmlsbFRleHQoJ0xVTUlOQSBBSScsIGJ4ICsgMTIgKiBzLCBieSArIDUyICogcyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM5M2E3YzcnO1xuICAgICAgY3R4LmZvbnQgPSBgNDAwICR7TWF0aC5yb3VuZCgxMiAqIHMpfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LmZpbGxUZXh0KCdEZXNrdG9wIERyYWZ0aW5nICYgU2NoZWR1bGluZycsIGJ4ICsgMTIgKiBzLCBieSArIDc0ICogcyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHR5cGUgPT09ICdmYXN0X2ZvcndhcmRfbWFzaycpIHtcbiAgICAgIC8vIEFuaW1hdGVkIHNwZWVkIGxpbmVzICsgNHggRkFTVC1GT1JXQVJEIGJhZGdlICsgcGVla2luZyBoaWRkZW4gY3Jhc2ggY29ybmVyXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjM1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMiAqIHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgICAgY29uc3QgeSA9IHZ5ICsgKChpICogMzkgKyB0aW1lU2VjICogMTQwKSAlIHZoKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHZ4ICsgdncgKiAwLjA1LCB5KTtcbiAgICAgICAgY3R4LmxpbmVUbyh2eCArIHZ3ICogMC4zMiwgeSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIGNvbnN0IGJ4ID0gdnggKyB2dyAqIDAuMDU7XG4gICAgICBjb25zdCBieSA9IHZ5ICsgdmggKiAwLjIyO1xuICAgICAgdGhpcy5maWxsQ2FyZChjdHgsIGJ4LCBieSwgdncgKiAwLjM0LCB2aCAqIDAuMiwgJ3JnYmEoMjI1LCAyOSwgNzIsIDAuODUpJywgJyNmZGE0YWYnLCBzKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKDIwICogcyl9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgICBjdHguZmlsbFRleHQoJ1x1MjNFOSA0LjBcdTAwRDcgU1BFRUQnLCBieCArIDEyICogcywgYnkgKyAzMiAqIHMpO1xuICAgICAgY3R4LmZvbnQgPSBgNzAwICR7TWF0aC5yb3VuZCgxMSAqIHMpfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZlNGU2JztcbiAgICAgIGN0eC5maWxsVGV4dCgnSlVNUC1DVVQgRk9PVEFHRScsIGJ4ICsgMTIgKiBzLCBieSArIDU0ICogcyk7XG5cbiAgICAgIC8vIFN1YnRsZSBwZWVraW5nIGdsaXRjaCBpbiBib3R0b20tcmlnaHQgc2hvd2luZyBoaWRkZW4gbG9hZGluZyBzcGlubmVyIVxuICAgICAgY29uc3QgZ3ggPSB2eCArIHZ3ICogMC42ODtcbiAgICAgIGNvbnN0IGd5ID0gdnkgKyB2aCAqIDAuNDg7XG4gICAgICBjb25zdCBndyA9IHZ3ICogMC4yNztcbiAgICAgIGNvbnN0IGdoID0gdmggKiAwLjI7XG4gICAgICB0aGlzLmZpbGxDYXJkKGN0eCwgZ3gsIGd5LCBndywgZ2gsICdyZ2JhKDE1LCAyMywgNDIsIDAuOSknLCAnI2ZiYmYyNCcsIHMpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmJiZjI0JztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQoMTAgKiBzKX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICAgIGN0eC5maWxsVGV4dCgnXHUyNkEwIEhJRERFTiBJTiBDUk9QOicsIGd4ICsgOCAqIHMsIGd5ICsgMTggKiBzKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZiNzE4NSc7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKDEyICogcyl9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgICBjdHguZmlsbFRleHQoJ0xvYWRpbmcuLi4gMTguNHMnLCBneCArIDggKiBzLCBneSArIDM4ICogcyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM5M2E3YzcnO1xuICAgICAgY3R4LmZvbnQgPSBgNDAwICR7TWF0aC5yb3VuZCgxMCAqIHMpfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgICAgY3R4LmZpbGxUZXh0KCdBcHAgTm90IFJlc3BvbmRpbmcnLCBneCArIDggKiBzLCBneSArIDU0ICogcyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHR5cGUgPT09ICdob25lc3RfY3Jhc2hfbGFiJykge1xuICAgICAgLy8gVW5jcm9wcGVkIGhvbmVzdCBsYWIgYmVuY2htYXJrIGNhcmRcbiAgICAgIGNvbnN0IGJ4ID0gdnggKyB2dyAqIDAuMTQ7XG4gICAgICBjb25zdCBieSA9IHZ5ICsgdmggKiAwLjE5O1xuICAgICAgY29uc3QgYncgPSB2dyAqIDAuNzI7XG4gICAgICBjb25zdCBiaCA9IHZoICogMC40ODtcbiAgICAgIHRoaXMuZmlsbENhcmQoY3R4LCBieCwgYnksIGJ3LCBiaCwgJ3JnYmEoOSwgMTUsIDI2LCAwLjkpJywgJyMzNGQzOTknLCBzKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKDEyICogcyl9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgICBjdHguZmlsbFRleHQoJ0lOREVQRU5ERU5UIExBQiBCRU5DSE1BUksgLy8gVU5DUk9QUEVEIDEuMFx1MDBENyBSRUFMVElNRScsIGJ4ICsgMTQgKiBzLCBieSArIDI0ICogcyk7XG5cbiAgICAgIC8vIFN0YWxsZWQgcHJvZ3Jlc3MgYmFyXG4gICAgICBjb25zdCBiYXJYID0gYnggKyAxNCAqIHM7XG4gICAgICBjb25zdCBiYXJZID0gYnkgKyA0OCAqIHM7XG4gICAgICBjb25zdCBiYXJXID0gYncgLSAyOCAqIHM7XG4gICAgICBjb25zdCBiYXJIID0gMTQgKiBzO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmRlNjhhJztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQoMTEgKiBzKX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICAgIGN0eC5maWxsVGV4dChgUHJvbXB0IExhdGVuY3k6IDE4LjQgc2VjIGF2Z2AsIGJhclgsIGJhclkgLSA2ICogcyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxZTI5M2InO1xuICAgICAgY3R4LmZpbGxSZWN0KGJhclgsIGJhclksIGJhclcsIGJhckgpO1xuICAgICAgY29uc3QgZmlsbFBjdCA9IDAuMjIgKyAocHJvZ3Jlc3MgKiAwLjM1KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgICBjdHguZmlsbFJlY3QoYmFyWCwgYmFyWSwgYmFyVyAqIGZpbGxQY3QsIGJhckgpO1xuXG4gICAgICAvLyBDcmFzaCBsb2cgYm94XG4gICAgICBjb25zdCBjeCA9IGJ4ICsgMTQgKiBzO1xuICAgICAgY29uc3QgY3kgPSBieSArIDc0ICogcztcbiAgICAgIHRoaXMuZmlsbENhcmQoY3R4LCBjeCwgY3ksIGJhclcsIDY4ICogcywgJ3JnYmEoMTI3LCAyOSwgMjksIDAuNTUpJywgJyNmYjcxODUnLCBzKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZkYTRhZic7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKDEzICogcyl9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgICBjdHguZmlsbFRleHQoJ1x1MjcxNSBDUkFTSCBMT0c6IEx1bWluYUNvcmUuZXhlIHN0b3BwZWQgcmVzcG9uZGluZycsIGN4ICsgMTAgKiBzLCBjeSArIDI0ICogcyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNlMmU4ZjAnO1xuICAgICAgY3R4LmZvbnQgPSBgNDAwICR7TWF0aC5yb3VuZCgxMiAqIHMpfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LmZpbGxUZXh0KCdPYnNlcnZlZCAyIGhhcmQgZnJlZXplcyBkdXJpbmcgMTAtbWludXRlIGRvY3VtZW50IGRyYWZ0aW5nIHRlc3QuJywgY3ggKyAxMCAqIHMsIGN5ICsgNDggKiBzKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodHlwZSA9PT0gJ29taW5vdXNfY2hhcnQnKSB7XG4gICAgICAvLyBEcmFtYXRpYyByZWQgcHVsc2luZyBvdmVybGF5XG4gICAgICBjb25zdCBwdWxzZSA9IDAuMTggKyAwLjEyICogTWF0aC5zaW4odGltZVNlYyAqIDUuNSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjIwLCAzOCwgMzgsICR7cHVsc2V9KWA7XG4gICAgICBjdHguZmlsbFJlY3QodngsIHZ5LCB2dywgdmgpO1xuXG4gICAgICBjb25zdCBieCA9IHZ4ICsgdncgKiAwLjE4O1xuICAgICAgY29uc3QgYnkgPSB2eSArIHZoICogMC4yO1xuICAgICAgY29uc3QgYncgPSB2dyAqIDAuNjQ7XG4gICAgICBjb25zdCBiaCA9IHZoICogMC40NTtcbiAgICAgIHRoaXMuZmlsbENhcmQoY3R4LCBieCwgYnksIGJ3LCBiaCwgJ3JnYmEoMjQsIDgsIDEyLCAwLjkpJywgJyNmOTczMTYnLCBzKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZiNzE4NSc7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKDE0ICogcyl9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgICBjdHguZmlsbFRleHQoJ1x1MjZBMCBDUklUSUNBTCBQUk9EVUNUSVZJVFkgTE9TUycsIGJ4ICsgMTQgKiBzLCBieSArIDI2ICogcyk7XG5cbiAgICAgIC8vIERyYW1hdGljIHNrZXdlZCBiYXJzXG4gICAgICBjb25zdCBiYXJzID0gW1xuICAgICAgICB7IGxhYmVsOiAnTk8gQUknLCBoOiAwLjg4LCBjb2w6ICcjZWY0NDQ0JyB9LFxuICAgICAgICB7IGxhYmVsOiAnTFVNSU5BJywgaDogMC4yNSwgY29sOiAnIzIyZDNlZScgfSxcbiAgICAgIF07XG4gICAgICBiYXJzLmZvckVhY2goKGIsIGkpID0+IHtcbiAgICAgICAgY29uc3QgcnggPSBieCArIDQyICogcyArIGkgKiAxMzAgKiBzO1xuICAgICAgICBjb25zdCBtYXhIID0gODQgKiBzO1xuICAgICAgICBjb25zdCByaCA9IG1heEggKiBiLmg7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBiLmNvbDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KHJ4LCBieSArIDEyOCAqIHMgLSByaCwgNjggKiBzLCByaCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQoMTEgKiBzKX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICAgICAgY3R4LmZpbGxUZXh0KGIubGFiZWwsIHJ4ICsgOCAqIHMsIGJ5ICsgMTQ1ICogcyk7XG4gICAgICB9KTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmRlNjhhJztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQoMTMgKiBzKX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICAgIGN0eC5maWxsVGV4dCgnNDIgTUlOIC8gREFZJywgYnggKyAyNzAgKiBzLCBieSArIDc2ICogcyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZGE0YWYnO1xuICAgICAgY3R4LmZvbnQgPSBgNDAwICR7TWF0aC5yb3VuZCgxMSAqIHMpfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LmZpbGxUZXh0KCcoT21pbm91cyBzY29yZSArIHRydW5jYXRlZCBheGlzKScsIGJ4ICsgMjUwICogcywgYnkgKyA5OCAqIHMpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0eXBlID09PSAnY2xlYW5fY2hhcnQnKSB7XG4gICAgICBjb25zdCBieCA9IHZ4ICsgdncgKiAwLjE2O1xuICAgICAgY29uc3QgYnkgPSB2eSArIHZoICogMC4xOTtcbiAgICAgIGNvbnN0IGJ3ID0gdncgKiAwLjY4O1xuICAgICAgY29uc3QgYmggPSB2aCAqIDAuNDY7XG4gICAgICB0aGlzLmZpbGxDYXJkKGN0eCwgYngsIGJ5LCBidywgYmgsICdyZ2JhKDExLCAxOSwgMzIsIDAuOSknLCAnIzM0ZDM5OScsIHMpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzRkMzk5JztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQoMTIgKiBzKX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICAgIGN0eC5maWxsVGV4dCgnV09SS1BMQUNFIFRJTUUgU1RVRFkgLy8gRlVMTCA4LUhPVVIgU0NBTEUnLCBieCArIDE0ICogcywgYnkgKyAyNCAqIHMpO1xuXG4gICAgICAvLyBIb25lc3QgcHJvcG9ydGlvbmFsIGJhciAoNDIgbWluIG91dCBvZiA0ODAgbWluID0gOC43NSUpXG4gICAgICBjb25zdCBiYXJYID0gYnggKyAxNCAqIHM7XG4gICAgICBjb25zdCBiYXJZID0gYnkgKyA1NiAqIHM7XG4gICAgICBjb25zdCBiYXJXID0gYncgLSAyOCAqIHM7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxZTI5M2InO1xuICAgICAgY3R4LmZpbGxSZWN0KGJhclgsIGJhclksIGJhclcsIDI0ICogcyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMzOGJkZjgnO1xuICAgICAgY3R4LmZpbGxSZWN0KGJhclgsIGJhclksIGJhclcgKiAwLjA4OCwgMjQgKiBzKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2UyZThmMCc7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKDEyICogcyl9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgICBjdHguZmlsbFRleHQoJ0VtYWlsOiA0Mm0gLyA0ODBtIHdvcmtkYXkgKDguOCUpJywgYmFyWCArIDQ2ICogcywgYmFyWSArIDE2ICogcyk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2NiZDVlMSc7XG4gICAgICBjdHguZm9udCA9IGA0MDAgJHtNYXRoLnJvdW5kKDEzICogcyl9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBjdHguZmlsbFRleHQoJ0NvbnRleHQ6IFN0YW5kYXJkIGluYm94IGZpbHRlcnMgYWxyZWFkeSBoYW5kbGUgfjcwJSBvZiByb3V0aW5lIHNvcnRpbmcuJywgYmFyWCwgYnkgKyAxMTQgKiBzKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgICBjdHguZm9udCA9IGA0MDAgJHtNYXRoLnJvdW5kKDExICogcyl9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgICBjdHguZmlsbFRleHQoJ1NvdXJjZTogQnVyZWF1IG9mIERpZ2l0YWwgV29yayBTdXJ2ZXkgKG49NCwyMDApJywgYmFyWCwgYnkgKyAxMzggKiBzKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodHlwZSA9PT0gJ3N0YWdlZF90ZXN0aW1vbmlhbCcpIHtcbiAgICAgIGNvbnN0IGJ4ID0gdnggKyB2dyAqIDAuMTg7XG4gICAgICBjb25zdCBieSA9IHZ5ICsgdmggKiAwLjI7XG4gICAgICBjb25zdCBidyA9IHZ3ICogMC42NDtcbiAgICAgIGNvbnN0IGJoID0gdmggKiAwLjM2O1xuICAgICAgdGhpcy5maWxsQ2FyZChjdHgsIGJ4LCBieSwgYncsIGJoLCAncmdiYSgxNSwgMjMsIDQyLCAwLjg2KScsICcjZmJiZjI0Jywgcyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmYmJmMjQnO1xuICAgICAgY3R4LmZvbnQgPSBgNzAwICR7TWF0aC5yb3VuZCgzNCAqIHMpfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LmZpbGxUZXh0KCc5OCUgTE9WRSBMVU1JTkEhJywgYnggKyAyMCAqIHMsIGJ5ICsgNTIgKiBzKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4ZmFmYyc7XG4gICAgICBjdHguZm9udCA9IGA0MDAgJHtNYXRoLnJvdW5kKDE0ICogcyl9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBjdHguZmlsbFRleHQoJ1x1MjYwNVx1MjYwNVx1MjYwNVx1MjYwNVx1MjYwNSAgXCJUcmFuc2Zvcm1lZCBteSBlbnRpcmUgd29ya2RheSFcIicsIGJ4ICsgMjAgKiBzLCBieSArIDg0ICogcyk7XG5cbiAgICAgIC8vIE1pY3Jvc2NvcGljIGJhcmVseS1yZWFkYWJsZSBmaW5lIHByaW50IHR1Y2tlZCBhYm92ZSBzdWJ0aXRsZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIwMywgMjEzLCAyMjUsIDAuNDUpJztcbiAgICAgIGN0eC5mb250ID0gYDQwMCAke01hdGgubWF4KDYsIE1hdGgucm91bmQoNi41ICogcykpfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgICAgY3R4LmZpbGxUZXh0KFxuICAgICAgICAnKkJhc2VkIG9uIGludGVybmFsIHBvbGwgb2Ygbj0xMiBwYWlkIFZhbmd1YXJkIExhYnMgYmV0YSBjb250cmFjdG9ycy4gUGFpZCBhY3RvciBwb3J0cmF5YWwuIFB1YmxpYyByZXN1bHRzIHZhcnkuJyxcbiAgICAgICAgdnggKyB2dyAqIDAuMTQsXG4gICAgICAgIHZ5ICsgdmggKiAwLjcyXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0eXBlID09PSAnc3VydmV5X2JyZWFrZG93bicpIHtcbiAgICAgIGNvbnN0IGJ4ID0gdnggKyB2dyAqIDAuMTU7XG4gICAgICBjb25zdCBieSA9IHZ5ICsgdmggKiAwLjE5O1xuICAgICAgY29uc3QgYncgPSB2dyAqIDAuNztcbiAgICAgIGNvbnN0IGJoID0gdmggKiAwLjQ2O1xuICAgICAgdGhpcy5maWxsQ2FyZChjdHgsIGJ4LCBieSwgYncsIGJoLCAncmdiYSgxMCwgMTgsIDMwLCAwLjkyKScsICcjMzRkMzk5Jywgcyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMzNGQzOTknO1xuICAgICAgY3R4LmZvbnQgPSBgNzAwICR7TWF0aC5yb3VuZCgxMiAqIHMpfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgICAgY3R4LmZpbGxUZXh0KCdWRVJJRklFRCBTVVJWRVkgQlJFQUtET1dOIC8vIEZVTEwgRElTQ0xPU1VSRScsIGJ4ICsgMTQgKiBzLCBieSArIDI0ICogcyk7XG5cbiAgICAgIGNvbnN0IGRyYXdSb3cgPSAoeTogbnVtYmVyLCBsYWJlbDogc3RyaW5nLCBwY3Q6IG51bWJlciwgY29sb3I6IHN0cmluZykgPT4ge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNlMmU4ZjAnO1xuICAgICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKDEyICogcyl9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgYnggKyAxNCAqIHMsIHkpO1xuICAgICAgICBjb25zdCByeCA9IGJ4ICsgMTQgKiBzO1xuICAgICAgICBjb25zdCBydyA9IGJ3IC0gMjggKiBzO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMxZTI5M2InO1xuICAgICAgICBjdHguZmlsbFJlY3QocngsIHkgKyA3ICogcywgcncsIDE2ICogcyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICAgICAgY3R4LmZpbGxSZWN0KHJ4LCB5ICsgNyAqIHMsIHJ3ICogKHBjdCAvIDEwMCksIDE2ICogcyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzA5MGQxNCc7XG4gICAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQoMTEgKiBzKX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICAgICAgY3R4LmZpbGxUZXh0KGAke3BjdH0lYCwgcnggKyA2ICogcywgeSArIDE5ICogcyk7XG4gICAgICB9O1xuXG4gICAgICBkcmF3Um93KGJ5ICsgNTYgKiBzLCAnUGFpZCBJbnRlcm5hbCBUZXN0ZXJzIChuID0gMTIpIFx1MjAxNCBRdW90ZWQgaW4gQWQnLCA5OCwgJyNmYmJmMjQnKTtcbiAgICAgIGRyYXdSb3coYnkgKyAxMDYgKiBzLCAnSW5kZXBlbmRlbnQgUHVibGljIEJldGEgVXNlcnMgKG4gPSAzNDApJywgNjEsICcjMzRkMzk5Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHR5cGUgPT09ICdmb21vX2NvdW50ZG93bicpIHtcbiAgICAgIGNvbnN0IHNlY3NMZWZ0ID0gTWF0aC5tYXgoMSwgMTIgLSBNYXRoLmZsb29yKHByb2dyZXNzICogMTIpKTtcbiAgICAgIGNvbnN0IGJ4ID0gdnggKyB2dyAqIDAuMTY7XG4gICAgICBjb25zdCBieSA9IHZ5ICsgdmggKiAwLjI7XG4gICAgICBjb25zdCBidyA9IHZ3ICogMC42ODtcbiAgICAgIGNvbnN0IGJoID0gdmggKiAwLjQ7XG4gICAgICBjb25zdCBib3JkZXJDb2wgPSBNYXRoLmZsb29yKHRpbWVTZWMgKiA0KSAlIDIgPT09IDAgPyAnI2ZiNzE4NScgOiAnI2ZiYmYyNCc7XG4gICAgICB0aGlzLmZpbGxDYXJkKGN0eCwgYngsIGJ5LCBidywgYmgsICdyZ2JhKDMwLCAxMCwgMzgsIDAuOSknLCBib3JkZXJDb2wsIHMpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmJiZjI0JztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQoMTMgKiBzKX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICAgIGN0eC5maWxsVGV4dCgnXHUyNkExIExJTUlURUQgVElNRSBcdTIwMTQgRE8gTk9UIEdFVCBMRUZUIEJFSElORCcsIGJ4ICsgMTYgKiBzLCBieSArIDI4ICogcyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmZvbnQgPSBgNzAwICR7TWF0aC5yb3VuZCgyOCAqIHMpfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LmZpbGxUZXh0KGBET1dOTE9BRCBGUkVFIFx1MjAxNCAwMDoke1N0cmluZyhzZWNzTGVmdCkucGFkU3RhcnQoMiwgJzAnKX1gLCBieCArIDE2ICogcywgYnkgKyA2OCAqIHMpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjQ3MmI2JztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQoMTIgKiBzKX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICAgIGN0eC5maWxsVGV4dCgnT2ZmZXIgcmVzZXRzIGV2ZXJ5IHBhZ2UgbG9hZCBcdTIwMjIgU3Vic2NyaXB0aW9uICYgZGF0YSB0ZXJtcyBvbWl0dGVkJywgYnggKyAxNiAqIHMsIGJ5ICsgMTAyICogcyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHR5cGUgPT09ICd0ZXJtc19wcmljaW5nJykge1xuICAgICAgY29uc3QgYnggPSB2eCArIHZ3ICogMC4xNTtcbiAgICAgIGNvbnN0IGJ5ID0gdnkgKyB2aCAqIDAuMTk7XG4gICAgICBjb25zdCBidyA9IHZ3ICogMC43O1xuICAgICAgY29uc3QgYmggPSB2aCAqIDAuNDY7XG4gICAgICB0aGlzLmZpbGxDYXJkKGN0eCwgYngsIGJ5LCBidywgYmgsICdyZ2JhKDEwLCAxOCwgMzAsIDAuOTIpJywgJyMzNGQzOTknLCBzKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKDEyICogcyl9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgICBjdHguZmlsbFRleHQoJ1RSQU5TUEFSRU5UIFRFUk1TICYgUFJJVkFDWSBTVU1NQVJZJywgYnggKyAxNCAqIHMsIGJ5ICsgMjQgKiBzKTtcblxuICAgICAgY29uc3QgaXRlbXMgPSBbXG4gICAgICAgICdcdTIwMjIgVHJpYWwgJiBDb3N0OiA3LWRheSBmcmVlIHRyaWFsLCB0aGVuICQyOSAvIG1vbnRoIGF1dG8tcmVuZXdhbCcsXG4gICAgICAgICdcdTIwMjIgRGF0YSBQb2xpY3k6IERyYWZ0ZWQgZG9jdW1lbnRzIHVwbG9hZGVkIHRvIFZhbmd1YXJkIGNsb3VkIHNlcnZlcnMnLFxuICAgICAgICAnXHUyMDIyIE9wdC1PdXQ6IExvY2FsLW9ubHkgbW9kZSBpcyBub3QgYXZhaWxhYmxlIGluIHYyLjQnLFxuICAgICAgXTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2UyZThmMCc7XG4gICAgICBjdHguZm9udCA9IGA0MDAgJHtNYXRoLnJvdW5kKDEzICogcyl9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBpdGVtcy5mb3JFYWNoKChsaW5lLCBpKSA9PiB7XG4gICAgICAgIGN0eC5maWxsVGV4dChsaW5lLCBieCArIDE0ICogcywgYnkgKyA1OCAqIHMgKyBpICogMzIgKiBzKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmlsbENhcmQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGJnOiBzdHJpbmcsXG4gICAgYm9yZGVyOiBzdHJpbmcsXG4gICAgczogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5maWxsU3R5bGUgPSBiZztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCh4LCB5LCB3LCBoLCA4ICogcyk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBib3JkZXI7XG4gICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDEuNSwgMS44ICogcyk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGFnUGlsbChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgYWNjZW50OiBzdHJpbmcsXG4gICAgZHByOiBudW1iZXIsXG4gICAgZm9udFB4OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7TWF0aC5yb3VuZChmb250UHgpfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aDtcbiAgICBjb25zdCBwYWRYID0gTWF0aC5tYXgoNSAqIGRwciwgZm9udFB4ICogMC42NSk7XG4gICAgY29uc3QgcHcgPSB0dyArIHBhZFggKiAyO1xuICAgIGNvbnN0IHBoID0gTWF0aC5tYXgoMTYgKiBkcHIsIGZvbnRQeCAqIDEuOSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDExLCAxOSwgMC44NSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHgsIHksIHB3LCBwaCwgNCAqIGRwcik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBhY2NlbnQ7XG4gICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDEsIGRwcik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBhY2NlbnQ7XG4gICAgY3R4LmZpbGxUZXh0KGxhYmVsLCB4ICsgcGFkWCwgeSArIHBoICogMC43KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd01pbmlPc2NpbGxvc2NvcGUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHA6IE1vbml0b3JSZW5kZXJQYXJhbXMsXG4gICAgZHByOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDExLCAxOSwgMC44NiknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHgsIHksIHcsIGgsIDUgKiBkcHIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcC5tdXNpY0FjdGl2ZSA/IHAubXVzaWNDbGlwLndhdmVDb2xvciA6ICcjMzM0MTU1JztcbiAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMSwgZHByKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjb25zdCBtaWRZID0geSArIGggKiAwLjU0O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBwLm11c2ljQWN0aXZlID8gcC5tdXNpY0NsaXAud2F2ZUNvbG9yIDogJyM0NzU1NjknO1xuICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgxLjQsIDEuNiAqIGRwcik7XG4gICAgY29uc3QgYW1wID0gcC5tdXNpY0FjdGl2ZSA/IGggKiAwLjMgOiAxO1xuICAgIGNvbnN0IGZyZXEgPSBwLm11c2ljQ2xpcC5tb29kID09PSAndXBiZWF0JyA/IDAuMjIgOiBwLm11c2ljQ2xpcC5tb29kID09PSAnb21pbm91cycgPyAwLjA5IDogMC4xMztcbiAgICBjb25zdCBzcGVlZCA9IHAuaXNQbGF5aW5nID8gKHAubXVzaWNDbGlwLm1vb2QgPT09ICd1cGJlYXQnID8gMTEgOiA1KSA6IDEuNTtcblxuICAgIGZvciAobGV0IGkgPSA2ICogZHByOyBpIDwgdyAtIDYgKiBkcHI7IGkgKz0gMiAqIGRwcikge1xuICAgICAgY29uc3Qgd2F2ZSA9XG4gICAgICAgIHAubXVzaWNDbGlwLm1vb2QgPT09ICdvbWlub3VzJ1xuICAgICAgICAgID8gTWF0aC5zaW4oaSAqIGZyZXEgKyBwLnRpbWVTZWMgKiBzcGVlZCkgKiAwLjY1ICsgTWF0aC5zaW4oaSAqIGZyZXEgKiAzLjEgLSBwLnRpbWVTZWMgKiA4KSAqIDAuMzVcbiAgICAgICAgICA6IE1hdGguc2luKGkgKiBmcmVxICsgcC50aW1lU2VjICogc3BlZWQpO1xuICAgICAgY29uc3QgcHkgPSBtaWRZICsgd2F2ZSAqIGFtcDtcbiAgICAgIGlmIChpID09PSA2ICogZHByKSBjdHgubW92ZVRvKHggKyBpLCBweSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCArIGksIHB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3VidGl0bGVCYXIoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdng6IG51bWJlcixcbiAgICB2eTogbnVtYmVyLFxuICAgIHZ3OiBudW1iZXIsXG4gICAgdmg6IG51bWJlcixcbiAgICBzY3JpcHQ6IFNjcmlwdENsaXAsXG4gICAgZHByOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcGFkWCA9IHZ3ICogMC4wNDtcbiAgICBjb25zdCBiYXJIID0gTWF0aC5tYXgoNDYgKiBkcHIsIHZoICogMC4yMSk7XG4gICAgY29uc3QgYmFyWSA9IHZ5ICsgdmggLSBiYXJIIC0gTWF0aC5tYXgoNiAqIGRwciwgdmggKiAwLjAyNSk7XG4gICAgY29uc3QgYmFyVyA9IHZ3IC0gcGFkWCAqIDI7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTEsIDE5LCAwLjg4KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QodnggKyBwYWRYLCBiYXJZLCBiYXJXLCBiYXJILCA2ICogZHByKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHNjcmlwdC5iaWFzZWQgPyAncmdiYSgyNTEsIDExMywgMTMzLCAwLjY1KScgOiAncmdiYSg1MiwgMjExLCAxNTMsIDAuNjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMSwgZHByKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjb25zdCBmb250U2l6ZSA9IE1hdGgubWF4KDExICogZHByLCBNYXRoLm1pbigxNSAqIGRwciwgdncgKiAwLjAyMykpO1xuICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQoZm9udFNpemUpfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4ZmFmYyc7XG5cbiAgICBjb25zdCB0ZXh0TWF4VyA9IGJhclcgLSAyNCAqIGRwcjtcbiAgICBjb25zdCB3b3JkcyA9IGBcIiR7c2NyaXB0LnRyYW5zY3JpcHR9XCJgLnNwbGl0KCcgJyk7XG4gICAgY29uc3QgbGluZXM6IHN0cmluZ1tdID0gW107XG4gICAgbGV0IGN1cnJlbnQgPSAnJztcbiAgICBmb3IgKGNvbnN0IHdvcmQgb2Ygd29yZHMpIHtcbiAgICAgIGNvbnN0IHRlc3QgPSBjdXJyZW50ID8gYCR7Y3VycmVudH0gJHt3b3JkfWAgOiB3b3JkO1xuICAgICAgaWYgKGN0eC5tZWFzdXJlVGV4dCh0ZXN0KS53aWR0aCA+IHRleHRNYXhXICYmIGN1cnJlbnQpIHtcbiAgICAgICAgbGluZXMucHVzaChjdXJyZW50KTtcbiAgICAgICAgY3VycmVudCA9IHdvcmQ7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdXJyZW50ID0gdGVzdDtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGN1cnJlbnQpIGxpbmVzLnB1c2goY3VycmVudCk7XG5cbiAgICBjb25zdCBsaW5lSCA9IGZvbnRTaXplICogMS4yNDtcbiAgICBjb25zdCBzdGFydFkgPSBiYXJZICsgKGJhckggLSBsaW5lcy5sZW5ndGggKiBsaW5lSCkgKiAwLjUgKyBmb250U2l6ZSAqIDAuOTtcbiAgICBsaW5lcy5zbGljZSgwLCAyKS5mb3JFYWNoKChsaW5lLCBpZHgpID0+IHtcbiAgICAgIGN0eC5maWxsVGV4dChsaW5lLCB2eCArIHBhZFggKyAxMiAqIGRwciwgc3RhcnRZICsgaWR4ICogbGluZUgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TXV0ZWRTY3JpcHROb3RlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHZ4OiBudW1iZXIsXG4gICAgdnk6IG51bWJlcixcbiAgICB2dzogbnVtYmVyLFxuICAgIHZoOiBudW1iZXIsXG4gICAgZHByOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYmFySCA9IDI2ICogZHByO1xuICAgIGNvbnN0IGJhclkgPSB2eSArIHZoIC0gYmFySCAtIDggKiBkcHI7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDExLCAxOSwgMC43OCknO1xuICAgIGN0eC5maWxsUmVjdCh2eCArIHZ3ICogMC4yNSwgYmFyWSwgdncgKiAwLjUsIGJhckgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzkzYTdjNyc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7TWF0aC5yb3VuZCgxMC41ICogZHByKX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdTUE9LRU4gU0NSSVBUIE1VVEVEJywgdnggKyB2dyAqIDAuNSwgYmFyWSArIDE3ICogZHByKTtcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU0VHTUVOVFMsIFRPVEFMX0RVUkFUSU9OX1NFQyB9IGZyb20gJy4uL2RhdGEvY29tbWVyY2lhbERhdGEnO1xuaW1wb3J0IHR5cGUgeyBUaW1lbGluZVNlZ21lbnQsIFRyYWNrSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVGltZWxpbmVSZW5kZXJQYXJhbXMge1xuICBwbGF5aGVhZFNlYzogbnVtYmVyO1xuICBzZWxlY3RlZFNlZ21lbnRJbmRleDogbnVtYmVyO1xuICBpc1BsYXlpbmc6IGJvb2xlYW47XG4gIHRpbWVTZWM6IG51bWJlcjtcbiAgZmxhZ2dlZFNlZ21lbnRzOiBSZWNvcmQ8c3RyaW5nLCBib29sZWFuPjtcbiAgc3dhcHBlZENsaXBzOiBSZWNvcmQ8c3RyaW5nLCBSZWNvcmQ8VHJhY2tJZCwgYm9vbGVhbj4+O1xuICB0cmFja0FjdGl2ZTogUmVjb3JkPFRyYWNrSWQsIGJvb2xlYW4+O1xuICBnZXRJbWFnZTogKHBhdGg6IHN0cmluZykgPT4gSFRNTEltYWdlRWxlbWVudCB8IHVuZGVmaW5lZDtcbn1cblxuY29uc3QgVFJBQ0tTOiBUcmFja0lkW10gPSBbJ3NjcmlwdCcsICd2aXN1YWwnLCAnbXVzaWMnXTtcblxuZXhwb3J0IGNsYXNzIFRpbWVsaW5lUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgcnVsZXJIID0gMjg7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUgZm9yIHRpbWVsaW5lQ2FudmFzJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHJlY3Qud2lkdGggKiBkcHIpKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihyZWN0LmhlaWdodCAqIGRwcikpO1xuICAgIGlmICh0aGlzLmNhbnZhcy53aWR0aCAhPT0gdyB8fCB0aGlzLmNhbnZhcy5oZWlnaHQgIT09IGgpIHtcbiAgICAgIHRoaXMuY2FudmFzLndpZHRoID0gdztcbiAgICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IGg7XG4gICAgfVxuICB9XG5cbiAgLyoqIENvbnZlcnQgY2xpZW50WCB0byBzZWNvbmRzICgwLi42MCkgKi9cbiAgY2xpZW50WFRvU2Vjb25kcyhjbGllbnRYOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCByYXRpbyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChjbGllbnRYIC0gcmVjdC5sZWZ0KSAvIE1hdGgubWF4KDEsIHJlY3Qud2lkdGgpKSk7XG4gICAgcmV0dXJuIHJhdGlvICogVE9UQUxfRFVSQVRJT05fU0VDO1xuICB9XG5cbiAgLyoqIEhpdC10ZXN0IHdoaWNoIHRyYWNrIHdhcyBjbGlja2VkIChudWxsIGlmIHJ1bGVyKSAqL1xuICBjbGllbnRZVG9UcmFjayhjbGllbnRZOiBudW1iZXIpOiBUcmFja0lkIHwgbnVsbCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHkgPSBjbGllbnRZIC0gcmVjdC50b3A7XG4gICAgaWYgKHkgPD0gdGhpcy5ydWxlckgpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IHRyYWNrSCA9IChyZWN0LmhlaWdodCAtIHRoaXMucnVsZXJIKSAvIDM7XG4gICAgY29uc3QgaWR4ID0gTWF0aC5mbG9vcigoeSAtIHRoaXMucnVsZXJIKSAvIE1hdGgubWF4KDEsIHRyYWNrSCkpO1xuICAgIHJldHVybiBUUkFDS1NbTWF0aC5tYXgoMCwgTWF0aC5taW4oMiwgaWR4KSldO1xuICB9XG5cbiAgcmVuZGVyKHA6IFRpbWVsaW5lUmVuZGVyUGFyYW1zKTogdm9pZCB7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBjdyA9IHRoaXMuY2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGNoID0gdGhpcy5jYW52YXMuaGVpZ2h0O1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHJ1bGVyUHggPSB0aGlzLnJ1bGVySCAqIGRwcjtcbiAgICBjb25zdCB0cmFja0ggPSAoY2ggLSBydWxlclB4KSAvIDM7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA4MGMxNCc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIGN3LCBjaCk7XG5cbiAgICAvLyAxLiBUaW1lY29kZSBydWxlclxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzEyMWEyYSc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIGN3LCBydWxlclB4KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzI4Mzc1NCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDEsIGRwcik7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgcnVsZXJQeCk7XG4gICAgY3R4LmxpbmVUbyhjdywgcnVsZXJQeCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gUnVsZXIgdGlja3MgKGV2ZXJ5IDIgc2Vjb25kcylcbiAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKDkuNSAqIGRwcil9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgZm9yIChsZXQgc2VjID0gMDsgc2VjIDw9IFRPVEFMX0RVUkFUSU9OX1NFQzsgc2VjICs9IDIpIHtcbiAgICAgIGNvbnN0IHggPSAoc2VjIC8gVE9UQUxfRFVSQVRJT05fU0VDKSAqIGN3O1xuICAgICAgY29uc3QgaXNNYWpvciA9IHNlYyAlIDEyID09PSAwO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNNYWpvciA/ICcjNjQ3NDhiJyA6ICcjMjgzNzU0JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgcnVsZXJQeCk7XG4gICAgICBjdHgubGluZVRvKHgsIHJ1bGVyUHggLSAoaXNNYWpvciA/IDEwICogZHByIDogNSAqIGRwcikpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBpZiAoaXNNYWpvciAmJiBzZWMgPCBUT1RBTF9EVVJBVElPTl9TRUMpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOTNhN2M3JztcbiAgICAgICAgY29uc3QgbGFiZWwgPSBgMDA6JHtTdHJpbmcoc2VjKS5wYWRTdGFydCgyLCAnMCcpfWA7XG4gICAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgeCArIDQgKiBkcHIsIDEzICogZHByKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBUcmFjayBob3Jpem9udGFsIGRpdmlkZXJzICYgc2VsZWN0ZWQgc2VnbWVudCBoaWdobGlnaHQgY29sdW1uXG4gICAgY29uc3Qgc2VsU2VnID0gU0VHTUVOVFNbcC5zZWxlY3RlZFNlZ21lbnRJbmRleF07XG4gICAgaWYgKHNlbFNlZykge1xuICAgICAgY29uc3Qgc3ggPSAoc2VsU2VnLnN0YXJ0U2VjIC8gVE9UQUxfRFVSQVRJT05fU0VDKSAqIGN3O1xuICAgICAgY29uc3Qgc3cgPSAoKHNlbFNlZy5lbmRTZWMgLSBzZWxTZWcuc3RhcnRTZWMpIC8gVE9UQUxfRFVSQVRJT05fU0VDKSAqIGN3O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDM0LCAyMTEsIDIzOCwgMC4wNiknO1xuICAgICAgY3R4LmZpbGxSZWN0KHN4LCBydWxlclB4LCBzdywgY2ggLSBydWxlclB4KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCB0ID0gMTsgdCA8IDM7IHQrKykge1xuICAgICAgY29uc3QgeSA9IHJ1bGVyUHggKyB0ICogdHJhY2tIO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxZTJiNDInO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8oY3csIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIDMuIERyYXcgZWFjaCBzZWdtZW50IGFjcm9zcyBhbGwgMyB0cmFja3NcbiAgICBmb3IgKGNvbnN0IHNlZyBvZiBTRUdNRU5UUykge1xuICAgICAgY29uc3QgeDAgPSAoc2VnLnN0YXJ0U2VjIC8gVE9UQUxfRFVSQVRJT05fU0VDKSAqIGN3ICsgMiAqIGRwcjtcbiAgICAgIGNvbnN0IHcgPSAoKHNlZy5lbmRTZWMgLSBzZWcuc3RhcnRTZWMpIC8gVE9UQUxfRFVSQVRJT05fU0VDKSAqIGN3IC0gNCAqIGRwcjtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBzZWcuaW5kZXggPT09IHAuc2VsZWN0ZWRTZWdtZW50SW5kZXg7XG4gICAgICBjb25zdCBpc0ZsYWdnZWQgPSAhIXAuZmxhZ2dlZFNlZ21lbnRzW3NlZy5pZF07XG4gICAgICBjb25zdCBzd2FwcyA9IHAuc3dhcHBlZENsaXBzW3NlZy5pZF07XG5cbiAgICAgIC8vIFJ1bGVyIGZsYWcgaW5kaWNhdG9yIGJhZGdlXG4gICAgICBpZiAoaXNGbGFnZ2VkKSB7XG4gICAgICAgIGNvbnN0IGFsbEZpeGVkID0gIXNlZy5pc01hbmlwdWxhdGl2ZSB8fCAoc3dhcHMuc2NyaXB0ICYmIHN3YXBzLnZpc3VhbCAmJiBzd2Fwcy5tdXNpYyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBhbGxGaXhlZCA/ICcjMzRkMzk5JyA6ICcjZmI3MTg1JztcbiAgICAgICAgY3R4LmZvbnQgPSBgNzAwICR7TWF0aC5yb3VuZCg5LjUgKiBkcHIpfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgICAgICBjdHguZmlsbFRleHQoYWxsRml4ZWQgPyAnXHUyNzEzIEZJWEVEJyA6ICdcdTI2OTEgRkxBR0dFRCcsIHgwICsgNDQgKiBkcHIsIDEzICogZHByKTtcbiAgICAgIH1cblxuICAgICAgVFJBQ0tTLmZvckVhY2goKHRyYWNrSWQsIHJvd0lkeCkgPT4ge1xuICAgICAgICBjb25zdCB5MCA9IHJ1bGVyUHggKyByb3dJZHggKiB0cmFja0ggKyA0ICogZHByO1xuICAgICAgICBjb25zdCBoID0gdHJhY2tIIC0gOCAqIGRwcjtcbiAgICAgICAgY29uc3Qgc3dhcHBlZCA9ICEhc3dhcHNbdHJhY2tJZF07XG4gICAgICAgIGNvbnN0IGFjdGl2ZSA9IHAudHJhY2tBY3RpdmVbdHJhY2tJZF07XG5cbiAgICAgICAgdGhpcy5kcmF3Q2xpcEJsb2NrKGN0eCwgc2VnLCB0cmFja0lkLCB4MCwgeTAsIHcsIGgsIHN3YXBwZWQsIGlzU2VsZWN0ZWQsIGFjdGl2ZSwgcCwgZHByKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDQuIFBsYXloZWFkIGxpbmUgJiB0b3AgZ29sZCBjYXBcbiAgICBjb25zdCBweCA9IChwLnBsYXloZWFkU2VjIC8gVE9UQUxfRFVSQVRJT05fU0VDKSAqIGN3O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmJiZjI0JztcbiAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMiwgMiAqIGRwcik7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocHgsIDApO1xuICAgIGN0eC5saW5lVG8ocHgsIGNoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBQbGF5aGVhZCBjYXAgdHJpYW5nbGVcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmYmJmMjQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHB4IC0gNyAqIGRwciwgMCk7XG4gICAgY3R4LmxpbmVUbyhweCArIDcgKiBkcHIsIDApO1xuICAgIGN0eC5saW5lVG8ocHgsIDExICogZHByKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDbGlwQmxvY2soXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2VnOiBUaW1lbGluZVNlZ21lbnQsXG4gICAgdHJhY2tJZDogVHJhY2tJZCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgc3dhcHBlZDogYm9vbGVhbixcbiAgICBpc1NlbGVjdGVkOiBib29sZWFuLFxuICAgIGFjdGl2ZTogYm9vbGVhbixcbiAgICBwOiBUaW1lbGluZVJlbmRlclBhcmFtcyxcbiAgICBkcHI6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjbGlwT2JqID1cbiAgICAgIHRyYWNrSWQgPT09ICdzY3JpcHQnXG4gICAgICAgID8gc3dhcHBlZFxuICAgICAgICAgID8gc2VnLnNjcmlwdC5iYWxhbmNlZFxuICAgICAgICAgIDogc2VnLnNjcmlwdC5vcmlnaW5hbFxuICAgICAgICA6IHRyYWNrSWQgPT09ICd2aXN1YWwnXG4gICAgICAgICAgPyBzd2FwcGVkXG4gICAgICAgICAgICA/IHNlZy52aXN1YWwuYmFsYW5jZWRcbiAgICAgICAgICAgIDogc2VnLnZpc3VhbC5vcmlnaW5hbFxuICAgICAgICAgIDogc3dhcHBlZFxuICAgICAgICAgICAgPyBzZWcubXVzaWMuYmFsYW5jZWRcbiAgICAgICAgICAgIDogc2VnLm11c2ljLm9yaWdpbmFsO1xuXG4gICAgY29uc3QgaXNCaWFzZWQgPSBjbGlwT2JqLmJpYXNlZDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gYWN0aXZlID8gMSA6IDAuMjg7XG5cbiAgICAvLyBDbGlwIGNhcmQgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnID0gaXNCaWFzZWQgPyAncmdiYSg0MiwgMjAsIDM0LCAwLjkpJyA6ICdyZ2JhKDEzLCAzNSwgMzYsIDAuODgpJztcbiAgICBjb25zdCBib3JkZXIgPSBpc1NlbGVjdGVkXG4gICAgICA/ICcjMjJkM2VlJ1xuICAgICAgOiBpc0JpYXNlZFxuICAgICAgICA/ICdyZ2JhKDI1MSwgMTEzLCAxMzMsIDAuNTUpJ1xuICAgICAgICA6ICdyZ2JhKDUyLCAyMTEsIDE1MywgMC41NSknO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHgsIHksIHcsIGgsIDUgKiBkcHIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYm9yZGVyO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkID8gTWF0aC5tYXgoMiwgMiAqIGRwcikgOiBNYXRoLm1heCgxLCBkcHIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENsaXAgaW5uZXIgY29udGVudCBjbGlwcGVkIHRvIHJlY3RcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHggKyAxLCB5ICsgMSwgdyAtIDIsIGggLSAyLCA0ICogZHByKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgaWYgKHRyYWNrSWQgPT09ICdzY3JpcHQnKSB7XG4gICAgICAvLyBWb2NhbCB3YXZlZm9ybSBiYXJzXG4gICAgICBjb25zdCBiYXJDb3VudCA9IE1hdGgubWF4KDEyLCBNYXRoLmZsb29yKHcgLyAoNSAqIGRwcikpKTtcbiAgICAgIGNvbnN0IGJhclcgPSB3IC8gYmFyQ291bnQ7XG4gICAgICBjb25zdCBtaWRZID0geSArIGggKiAwLjYyO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzQmlhc2VkID8gJ3JnYmEoMjUxLCAxMTMsIDEzMywgMC42MiknIDogJ3JnYmEoMzQsIDIxMSwgMjM4LCAwLjYpJztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYmFyQ291bnQ7IGkrKykge1xuICAgICAgICBjb25zdCBzZWVkID0gTWF0aC5zaW4oaSAqIDEuNyArIHNlZy5pbmRleCAqIDUuMyArIChzd2FwcGVkID8gMi4xIDogMCkpO1xuICAgICAgICBjb25zdCBhbmltID0gcC5pc1BsYXlpbmcgPyAwLjg1ICsgMC4xNSAqIE1hdGguc2luKHAudGltZVNlYyAqIDggKyBpKSA6IDE7XG4gICAgICAgIGNvbnN0IGJoID0gTWF0aC5tYXgoMyAqIGRwciwgTWF0aC5hYnMoc2VlZCkgKiBoICogMC40NCAqIGFuaW0pO1xuICAgICAgICBjdHguZmlsbFJlY3QoeCArIGkgKiBiYXJXICsgMSAqIGRwciwgbWlkWSAtIGJoICogMC41LCBNYXRoLm1heCgxLjUsIGJhclcgLSAyICogZHByKSwgYmgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodHJhY2tJZCA9PT0gJ3Zpc3VhbCcpIHtcbiAgICAgIC8vIFNjZW5lIGZpbG1zdHJpcCB0aHVtYm5haWxcbiAgICAgIGNvbnN0IHZDbGlwID0gc3dhcHBlZCA/IHNlZy52aXN1YWwuYmFsYW5jZWQgOiBzZWcudmlzdWFsLm9yaWdpbmFsO1xuICAgICAgY29uc3QgaW1nID0gcC5nZXRJbWFnZSh2Q2xpcC5pbWFnZVBhdGgpO1xuICAgICAgaWYgKGltZyAmJiBpbWcuY29tcGxldGUgJiYgaW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWN0aXZlID8gMC41NSA6IDAuMTg7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCB4LCB5LCB3LCBoKTtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWN0aXZlID8gMSA6IDAuMjg7XG4gICAgICB9XG4gICAgICAvLyBTdWJ0bGUgdG9wIHRpbnQgYmFyIGZvciByZWFkYWJpbGl0eVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDgsIDEyLCAyMCwgMC42NSknO1xuICAgICAgY3R4LmZpbGxSZWN0KHgsIHksIHcsIE1hdGgubWluKGggKiAwLjQ1LCAyMCAqIGRwcikpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBNdXNpY2FsIFNjb3JlIE9wdGljcyBXYXZlIE9zY2lsbG9zY29wZSBjdXJ2ZVxuICAgICAgY29uc3QgbUNsaXAgPSBzd2FwcGVkID8gc2VnLm11c2ljLmJhbGFuY2VkIDogc2VnLm11c2ljLm9yaWdpbmFsO1xuICAgICAgY29uc3QgbWlkWSA9IHkgKyBoICogMC42NDtcbiAgICAgIGNvbnN0IGFtcCA9IGggKiAwLjI1O1xuICAgICAgY29uc3QgZnJlcSA9IG1DbGlwLm1vb2QgPT09ICd1cGJlYXQnID8gMC4xNiA6IG1DbGlwLm1vb2QgPT09ICdvbWlub3VzJyA/IDAuMDY1IDogMC4wOTU7XG4gICAgICBjb25zdCBwaGFzZVNoaWZ0ID0gcC5pc1BsYXlpbmcgPyBwLnRpbWVTZWMgKiAobUNsaXAubW9vZCA9PT0gJ3VwYmVhdCcgPyA5IDogNCkgOiAwO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBtQ2xpcC53YXZlQ29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMS42LCAxLjggKiBkcHIpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgbHggPSAwOyBseCA8PSB3OyBseCArPSAyICogZHByKSB7XG4gICAgICAgIGNvbnN0IHJhdyA9XG4gICAgICAgICAgbUNsaXAubW9vZCA9PT0gJ29taW5vdXMnXG4gICAgICAgICAgICA/IE1hdGguc2luKGx4ICogZnJlcSArIHBoYXNlU2hpZnQpICogMC42NSArIE1hdGguc2luKGx4ICogZnJlcSAqIDIuOSAtIHBoYXNlU2hpZnQgKiAxLjQpICogMC4zNVxuICAgICAgICAgICAgOiBNYXRoLnNpbihseCAqIGZyZXEgKyBwaGFzZVNoaWZ0KTtcbiAgICAgICAgY29uc3QgcHkgPSBtaWRZICsgcmF3ICogYW1wO1xuICAgICAgICBpZiAobHggPT09IDApIGN0eC5tb3ZlVG8oeCArIGx4LCBweSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyh4ICsgbHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBUb3AtbGVmdCBjbGlwIGxhYmVsXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZjhmYWZjJztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKDEwICogZHByKX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjb25zdCBwcmVmaXggPSBzd2FwcGVkID8gJ1x1MjcxMyAnIDogaXNCaWFzZWQgPyAnXHUyMDIyICcgOiAnJztcbiAgICBjdHguZmlsbFRleHQocHJlZml4ICsgY2xpcE9iai5zaG9ydExhYmVsLCB4ICsgNiAqIGRwciwgeSArIDEzICogZHByKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFNFR01FTlRTLCBUT1RBTF9CSUFTX1dFSUdIVCwgVE9UQUxfRFVSQVRJT05fU0VDLCBUT1RBTF9NQU5JUFVMQVRJT05TIH0gZnJvbSAnLi9kYXRhL2NvbW1lcmNpYWxEYXRhJztcbmltcG9ydCB7IFNvdW5kRW5naW5lIH0gZnJvbSAnLi9hdWRpby9Tb3VuZEVuZ2luZSc7XG5pbXBvcnQgeyBNb25pdG9yUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlci9Nb25pdG9yUmVuZGVyZXInO1xuaW1wb3J0IHsgVGltZWxpbmVSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyL1RpbWVsaW5lUmVuZGVyZXInO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlLCBHYW1lU3RhdGVTbmFwc2hvdCwgVHJhY2tJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBUUkFDS1M6IFRyYWNrSWRbXSA9IFsnc2NyaXB0JywgJ3Zpc3VhbCcsICdtdXNpYyddO1xuXG5jbGFzcyBFZGl0VGhlU3BpbkdhbWUge1xuICBwcml2YXRlIHNvdW5kID0gbmV3IFNvdW5kRW5naW5lKCk7XG4gIHByaXZhdGUgbW9uaXRvcjogTW9uaXRvclJlbmRlcmVyO1xuICBwcml2YXRlIHRpbWVsaW5lOiBUaW1lbGluZVJlbmRlcmVyO1xuXG4gIC8vIENvcmUgc2ltdWxhdGlvbiBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIHBsYXloZWFkU2VjID0gMDtcbiAgcHJpdmF0ZSBpc1BsYXlpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzZWxlY3RlZFNlZ21lbnRJbmRleCA9IDA7XG4gIHByaXZhdGUgZWxhcHNlZFRpbWUgPSAwO1xuICBwcml2YXRlIGxhc3RSYWZNcyA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGlzU2NydWJiaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgdG9hc3RUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBzb2xvVHJhY2tzOiBSZWNvcmQ8VHJhY2tJZCwgYm9vbGVhbj4gPSB7IHNjcmlwdDogZmFsc2UsIHZpc3VhbDogZmFsc2UsIG11c2ljOiBmYWxzZSB9O1xuICBwcml2YXRlIG11dGVUcmFja3M6IFJlY29yZDxUcmFja0lkLCBib29sZWFuPiA9IHsgc2NyaXB0OiBmYWxzZSwgdmlzdWFsOiBmYWxzZSwgbXVzaWM6IGZhbHNlIH07XG4gIHByaXZhdGUgZmxhZ2dlZFNlZ21lbnRzOiBSZWNvcmQ8c3RyaW5nLCBib29sZWFuPiA9IHt9O1xuICBwcml2YXRlIHN3YXBwZWRDbGlwczogUmVjb3JkPHN0cmluZywgUmVjb3JkPFRyYWNrSWQsIGJvb2xlYW4+PiA9IHt9O1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZU92ZXJsYXknKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGVPdmVybGF5JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgc3BpbkJhckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BpbkJhckZpbGwnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBzcGluVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwaW5WYWwnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgYmFsYW5jZUJhckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFsYW5jZUJhckZpbGwnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBiYWxhbmNlVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhbGFuY2VWYWwnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgZmxhZ3NWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmxhZ3NWYWwnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgcHVibGlzaEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwdWJsaXNoQnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUFsbEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlQWxsQnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcGxheVBhdXNlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYXlQYXVzZUJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHByZXZTZWdCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJldlNlZ0J0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG5leHRTZWdCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbmV4dFNlZ0J0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpbWVjb2RlRGlzcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aW1lY29kZURpc3BsYXknKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgc2VnbWVudEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlZ21lbnRCYWRnZScpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBhY3RpdmVMYXllcnNUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWN0aXZlTGF5ZXJzVGFnJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGluc3BUaW1lUmFuZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcFRpbWVSYW5nZScpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnNwU2VnVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcFNlZ1RpdGxlJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcFN0YXR1c0NoaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcFN0YXR1c0NoaXAnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcEZlZWRiYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BGZWVkYmFjaycpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGZsYWdCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmxhZ0J0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHN3YXBMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N3YXBMaXN0JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3RCYW5uZXInKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBmaW5hbFNwaW5UZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsU3BpblRleHQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmaW5hbEJhbGFuY2VUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsQmFsYW5jZVRleHQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmaW5hbEZpeGVzVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaW5hbEZpeGVzVGV4dCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpbWVsaW5lQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbWVsaW5lQ2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgbW9uaXRvckNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb25pdG9yQ2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tb25pdG9yID0gbmV3IE1vbml0b3JSZW5kZXJlcih0aGlzLm1vbml0b3JDYW52YXMpO1xuICAgIHRoaXMudGltZWxpbmUgPSBuZXcgVGltZWxpbmVSZW5kZXJlcih0aGlzLnRpbWVsaW5lQ2FudmFzKTtcblxuICAgIC8vIFByZWxvYWQgYWxsIDkgc2NlbmUgaW1hZ2VzXG4gICAgY29uc3QgYWxsSW1hZ2VzOiBzdHJpbmdbXSA9IFtdO1xuICAgIGZvciAoY29uc3Qgc2VnIG9mIFNFR01FTlRTKSB7XG4gICAgICBhbGxJbWFnZXMucHVzaChzZWcudmlzdWFsLm9yaWdpbmFsLmltYWdlUGF0aCwgc2VnLnZpc3VhbC5iYWxhbmNlZC5pbWFnZVBhdGgpO1xuICAgIH1cbiAgICB0aGlzLm1vbml0b3IucHJlbG9hZEltYWdlcyhhbGxJbWFnZXMpO1xuXG4gICAgdGhpcy5yZXNldEF1ZGl0U3RhdGUoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy51cGRhdGVBbGxVSSgpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0QXVkaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXloZWFkU2VjID0gMDtcbiAgICB0aGlzLmlzUGxheWluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRTZWdtZW50SW5kZXggPSAwO1xuICAgIHRoaXMuc29sb1RyYWNrcyA9IHsgc2NyaXB0OiBmYWxzZSwgdmlzdWFsOiBmYWxzZSwgbXVzaWM6IGZhbHNlIH07XG4gICAgdGhpcy5tdXRlVHJhY2tzID0geyBzY3JpcHQ6IGZhbHNlLCB2aXN1YWw6IGZhbHNlLCBtdXNpYzogZmFsc2UgfTtcbiAgICB0aGlzLmZsYWdnZWRTZWdtZW50cyA9IHt9O1xuICAgIHRoaXMuc3dhcHBlZENsaXBzID0ge307XG4gICAgZm9yIChjb25zdCBzZWcgb2YgU0VHTUVOVFMpIHtcbiAgICAgIHRoaXMuZmxhZ2dlZFNlZ21lbnRzW3NlZy5pZF0gPSBmYWxzZTtcbiAgICAgIHRoaXMuc3dhcHBlZENsaXBzW3NlZy5pZF0gPSB7IHNjcmlwdDogZmFsc2UsIHZpc3VhbDogZmFsc2UsIG11c2ljOiBmYWxzZSB9O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICAvLyBUaXRsZSBzdGFydCBidXR0b24gJiBjbGljayBhbnl3aGVyZSBvbiB0aXRsZSBjYXJkIGJ1dHRvblxuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJ0QXVkaXRCdG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuXG4gICAgY29uc3QgcmVzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN0YXJ0QXVkaXRCdG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICByZXN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2soKTtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMucmVzZXRBdWRpdFN0YXRlKCk7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuY29tcGxldGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QucmVtb3ZlKCdtb2RhbC1vcGVuJyk7XG4gICAgICB0aGlzLmlzUGxheWluZyA9IHRydWU7XG4gICAgICB0aGlzLnVwZGF0ZUFsbFVJKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCByZXZpZXdCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmV2aWV3VGltZWxpbmVCdG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICByZXZpZXdCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmNvbXBsZXRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnJlbW92ZSgnbW9kYWwtb3BlbicpO1xuICAgICAgdGhpcy51cGRhdGVBbGxVSSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wbGF5UGF1c2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy50b2dnbGVQbGF5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnByZXZTZWdCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5zZWxlY3RTZWdtZW50KE1hdGgubWF4KDAsIHRoaXMuc2VsZWN0ZWRTZWdtZW50SW5kZXggLSAxKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm5leHRTZWdCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5zZWxlY3RTZWdtZW50KE1hdGgubWluKFNFR01FTlRTLmxlbmd0aCAtIDEsIHRoaXMuc2VsZWN0ZWRTZWdtZW50SW5kZXggKyAxKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmZsYWdCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgdGhpcy5mbGFnQ3VycmVudFNlZ21lbnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucHVibGlzaEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrKCk7XG4gICAgICB0aGlzLnB1Ymxpc2hFZGl0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVBbGxCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUFsbEJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICAgIGlmICghbXV0ZWQpIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICB9KTtcblxuICAgIC8vIFNvbG8gLyBNdXRlIGJ1dHRvbnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnNtLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIGNvbnN0IHRyYWNrID0gYnRuLmRhdGFzZXQudHJhY2sgYXMgVHJhY2tJZDtcbiAgICAgICAgY29uc3QgbW9kZSA9IGJ0bi5kYXRhc2V0Lm1vZGUgYXMgJ3NvbG8nIHwgJ211dGUnO1xuICAgICAgICBpZiAobW9kZSA9PT0gJ3NvbG8nKSB7XG4gICAgICAgICAgdGhpcy5zb2xvVHJhY2tzW3RyYWNrXSA9ICF0aGlzLnNvbG9UcmFja3NbdHJhY2tdO1xuICAgICAgICAgIGlmICh0aGlzLnNvbG9UcmFja3NbdHJhY2tdKSB0aGlzLm11dGVUcmFja3NbdHJhY2tdID0gZmFsc2U7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5tdXRlVHJhY2tzW3RyYWNrXSA9ICF0aGlzLm11dGVUcmFja3NbdHJhY2tdO1xuICAgICAgICAgIGlmICh0aGlzLm11dGVUcmFja3NbdHJhY2tdKSB0aGlzLnNvbG9UcmFja3NbdHJhY2tdID0gZmFsc2U7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy51cGRhdGVTb2xvTXV0ZVVJKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFRpbWVsaW5lIHNjcnViYmluZyAmIHNlZ21lbnQgc2VsZWN0aW9uXG4gICAgY29uc3QgaGFuZGxlUG9pbnRlciA9IChjbGllbnRYOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IHNlYyA9IHRoaXMudGltZWxpbmUuY2xpZW50WFRvU2Vjb25kcyhjbGllbnRYKTtcbiAgICAgIHRoaXMucGxheWhlYWRTZWMgPSBzZWM7XG4gICAgICBjb25zdCBzZWdJZHggPSBNYXRoLm1pbihTRUdNRU5UUy5sZW5ndGggLSAxLCBNYXRoLmZsb29yKHNlYyAvIDEyKSk7XG4gICAgICBpZiAoc2VnSWR4ICE9PSB0aGlzLnNlbGVjdGVkU2VnbWVudEluZGV4KSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRTZWdtZW50SW5kZXggPSBzZWdJZHg7XG4gICAgICAgIHRoaXMudXBkYXRlSW5zcGVjdG9yVUkoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlVGltZWNvZGVVSSgpO1xuICAgIH07XG5cbiAgICB0aGlzLnRpbWVsaW5lQ2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrKCk7XG4gICAgICB0aGlzLmlzU2NydWJiaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMudGltZWxpbmVDYW52YXMuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgICAgaGFuZGxlUG9pbnRlcihlLmNsaWVudFgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50aW1lbGluZUNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNTY3J1YmJpbmcpIHJldHVybjtcbiAgICAgIGhhbmRsZVBvaW50ZXIoZS5jbGllbnRYKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGVuZFNjcnViID0gKCkgPT4ge1xuICAgICAgdGhpcy5pc1NjcnViYmluZyA9IGZhbHNlO1xuICAgIH07XG4gICAgdGhpcy50aW1lbGluZUNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmRTY3J1Yik7XG4gICAgdGhpcy50aW1lbGluZUNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kU2NydWIpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zb3VuZC51bmxvY2soKTtcbiAgICAgICAgdGhpcy50b2dnbGVQbGF5KCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93UmlnaHQnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zZWxlY3RTZWdtZW50KE1hdGgubWluKFNFR01FTlRTLmxlbmd0aCAtIDEsIHRoaXMuc2VsZWN0ZWRTZWdtZW50SW5kZXggKyAxKSk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNlbGVjdFNlZ21lbnQoTWF0aC5tYXgoMCwgdGhpcy5zZWxlY3RlZFNlZ21lbnRJbmRleCAtIDEpKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5RicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgICB0aGlzLmZsYWdDdXJyZW50U2VnbWVudCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUmVzaXplIGxpc3RlbmVyXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHtcbiAgICAgIHRoaXMubW9uaXRvci5yZXNpemUoKTtcbiAgICAgIHRoaXMudGltZWxpbmUucmVzaXplKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHN0YXJ0R2FtZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgIGF3YWl0IHRoaXMuc291bmQuaW5pdCgpO1xuICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5yZW1vdmUoJ21vZGFsLW9wZW4nKTtcbiAgICB0aGlzLmlzUGxheWluZyA9IHRydWU7XG4gICAgdGhpcy51cGRhdGVBbGxVSSgpO1xuICAgIHRoaXMuc2hvd1RvYXN0KCdBdWRpdCBzdGFydGVkISBJc29sYXRlIHRyYWNrcyAoUy9NKSwgZmxhZyB0aGUgNCBtYW5pcHVsYXRpdmUgc2VnbWVudHMsIGFuZCBzd2FwIGluIGJhbGFuY2VkIGNsaXBzLicpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVQbGF5KCk6IHZvaWQge1xuICAgIHRoaXMuaXNQbGF5aW5nID0gIXRoaXMuaXNQbGF5aW5nO1xuICAgIHRoaXMucGxheVBhdXNlQnRuLnRleHRDb250ZW50ID0gdGhpcy5pc1BsYXlpbmcgPyAnXHUyM0Y4IFBBVVNFJyA6ICdcdTI1QjYgUExBWSc7XG4gICAgaWYgKCF0aGlzLmlzUGxheWluZykge1xuICAgICAgdGhpcy5zb3VuZC5zeW5jTXVzaWMoZmFsc2UsICduZXV0cmFsJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNlbGVjdFNlZ21lbnQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihTRUdNRU5UUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIHRoaXMuc2VsZWN0ZWRTZWdtZW50SW5kZXggPSBjbGFtcGVkO1xuICAgIHRoaXMucGxheWhlYWRTZWMgPSBTRUdNRU5UU1tjbGFtcGVkXS5zdGFydFNlYyArIDAuMTtcbiAgICB0aGlzLnVwZGF0ZUluc3BlY3RvclVJKCk7XG4gICAgdGhpcy51cGRhdGVUaW1lY29kZVVJKCk7XG4gIH1cblxuICBwdWJsaWMgZmxhZ0N1cnJlbnRTZWdtZW50KCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHNlZyA9IFNFR01FTlRTW3RoaXMuc2VsZWN0ZWRTZWdtZW50SW5kZXhdO1xuICAgIGlmICghc2VnKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpZiAoIXNlZy5pc01hbmlwdWxhdGl2ZSkge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xlYW5CdXp6KCk7XG4gICAgICB0aGlzLmluc3BGZWVkYmFjay5jbGFzc05hbWUgPSAnZmVlZGJhY2stYm94IGlzLWNsZWFuJztcbiAgICAgIHRoaXMuaW5zcEZlZWRiYWNrLnRleHRDb250ZW50ID0gc2VnLmNsZWFuRXhwbGFuYXRpb247XG4gICAgICB0aGlzLnNob3dUb2FzdCgnU2VnbWVudCAxIGlzIGFscmVhZHkgZmFjdHVhbCAmIGJhbGFuY2VkISBJbnNwZWN0IFNlZ21lbnRzIDJcdTIwMTM1LicpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmZsYWdnZWRTZWdtZW50c1tzZWcuaWRdKSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnQWxyZWFkeSBmbGFnZ2VkISBVc2UgdGhlIHN3YXAgYnV0dG9ucyBiZWxvdyB0byByZS1lZGl0IHRoZSBiaWFzZWQgdHJhY2tzLicpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgdGhpcy5mbGFnZ2VkU2VnbWVudHNbc2VnLmlkXSA9IHRydWU7XG4gICAgdGhpcy5zb3VuZC5wbGF5RmxhZ0NoaW1lKCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxOCk7XG4gICAgdGhpcy51cGRhdGVBbGxVSSgpO1xuICAgIHRoaXMuc2hvd1RvYXN0KGBGbGFnZ2VkOiAke3NlZy5tYW5pcHVsYXRpb25UeXBlfSEgTm93IHJlLWVkaXQgdGhlIGJpYXNlZCB0cmFja3MgYmVsb3cuYCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc3dhcFRyYWNrKHNlZ21lbnRJbmRleDogbnVtYmVyLCB0cmFjazogVHJhY2tJZCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHNlZyA9IFNFR01FTlRTW3NlZ21lbnRJbmRleF07XG4gICAgaWYgKCFzZWcgfHwgIXNlZy5pc01hbmlwdWxhdGl2ZSkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICghdGhpcy5mbGFnZ2VkU2VnbWVudHNbc2VnLmlkXSkge1xuICAgICAgdGhpcy5mbGFnZ2VkU2VnbWVudHNbc2VnLmlkXSA9IHRydWU7XG4gICAgfVxuICAgIHRoaXMuc3dhcHBlZENsaXBzW3NlZy5pZF1bdHJhY2tdID0gIXRoaXMuc3dhcHBlZENsaXBzW3NlZy5pZF1bdHJhY2tdO1xuICAgIHRoaXMuc291bmQucGxheVN3YXBTZngoKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEyKTtcbiAgICB0aGlzLnVwZGF0ZUFsbFVJKCk7XG5cbiAgICBjb25zdCBzdGF0cyA9IHRoaXMuY29tcHV0ZVNjb3JlcygpO1xuICAgIGlmIChzdGF0cy5jYW5QdWJsaXNoKSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnMTAwJSBCYWxhbmNlZCEgQ2xpY2sgXCJQVUJMSVNIIEVESVRcIiB0byByZXBsYWNlIHRoZSBiaWFzZWQgYWQgaW4gdGhlIGRhdGFiYXNlLicpO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBwdWJsaXNoRWRpdCgpOiBib29sZWFuIHtcbiAgICBjb25zdCBzdGF0cyA9IHRoaXMuY29tcHV0ZVNjb3JlcygpO1xuICAgIGlmICghc3RhdHMuY2FuUHVibGlzaCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuaXNQbGF5aW5nID0gZmFsc2U7XG4gICAgdGhpcy5zb3VuZC5zeW5jTXVzaWMoZmFsc2UsICduZXV0cmFsJyk7XG4gICAgdGhpcy5zb3VuZC5wbGF5UHVibGlzaEZhbmZhcmUoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG5cbiAgICB0aGlzLmZpbmFsU3BpblRleHQudGV4dENvbnRlbnQgPSBgJHtzdGF0cy5zcGluU2NvcmV9JWA7XG4gICAgdGhpcy5maW5hbEJhbGFuY2VUZXh0LnRleHRDb250ZW50ID0gYCR7c3RhdHMudHJhbnNwYXJlbmN5U2NvcmV9JWA7XG4gICAgdGhpcy5maW5hbEZpeGVzVGV4dC50ZXh0Q29udGVudCA9IGAke3N0YXRzLmZsYWdnZWRDb3VudH0vJHtUT1RBTF9NQU5JUFVMQVRJT05TfWA7XG4gICAgdGhpcy5jb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QuYWRkKCdtb2RhbC1vcGVuJyk7XG4gICAgdGhpcy51cGRhdGVBbGxVSSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUcmFja0FjdGl2ZU1hcCgpOiBSZWNvcmQ8VHJhY2tJZCwgYm9vbGVhbj4ge1xuICAgIGNvbnN0IGFueVNvbG8gPSBUUkFDS1Muc29tZSgodCkgPT4gdGhpcy5zb2xvVHJhY2tzW3RdKTtcbiAgICBjb25zdCByZXM6IFJlY29yZDxUcmFja0lkLCBib29sZWFuPiA9IHsgc2NyaXB0OiB0cnVlLCB2aXN1YWw6IHRydWUsIG11c2ljOiB0cnVlIH07XG4gICAgZm9yIChjb25zdCB0IG9mIFRSQUNLUykge1xuICAgICAgaWYgKGFueVNvbG8pIHtcbiAgICAgICAgcmVzW3RdID0gdGhpcy5zb2xvVHJhY2tzW3RdICYmICF0aGlzLm11dGVUcmFja3NbdF07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXNbdF0gPSAhdGhpcy5tdXRlVHJhY2tzW3RdO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gcmVzO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlU2NvcmVzKCkge1xuICAgIGxldCByZW1haW5pbmdCaWFzID0gMDtcbiAgICBsZXQgZmxhZ2dlZENvdW50ID0gMDtcbiAgICBsZXQgc3dhcHBlZENvdW50ID0gMDtcbiAgICBjb25zdCB0b3RhbFN3YXBzTmVlZGVkID0gVE9UQUxfTUFOSVBVTEFUSU9OUyAqIDM7XG5cbiAgICBmb3IgKGNvbnN0IHNlZyBvZiBTRUdNRU5UUykge1xuICAgICAgaWYgKCFzZWcuaXNNYW5pcHVsYXRpdmUpIGNvbnRpbnVlO1xuICAgICAgaWYgKHRoaXMuZmxhZ2dlZFNlZ21lbnRzW3NlZy5pZF0pIGZsYWdnZWRDb3VudCsrO1xuICAgICAgY29uc3Qgc3dhcHMgPSB0aGlzLnN3YXBwZWRDbGlwc1tzZWcuaWRdO1xuICAgICAgaWYgKHN3YXBzLnNjcmlwdCkgc3dhcHBlZENvdW50Kys7XG4gICAgICBlbHNlIHJlbWFpbmluZ0JpYXMgKz0gc2VnLnNjcmlwdC5vcmlnaW5hbC5iaWFzV2VpZ2h0O1xuXG4gICAgICBpZiAoc3dhcHMudmlzdWFsKSBzd2FwcGVkQ291bnQrKztcbiAgICAgIGVsc2UgcmVtYWluaW5nQmlhcyArPSBzZWcudmlzdWFsLm9yaWdpbmFsLmJpYXNXZWlnaHQ7XG5cbiAgICAgIGlmIChzd2Fwcy5tdXNpYykgc3dhcHBlZENvdW50Kys7XG4gICAgICBlbHNlIHJlbWFpbmluZ0JpYXMgKz0gc2VnLm11c2ljLm9yaWdpbmFsLmJpYXNXZWlnaHQ7XG4gICAgfVxuXG4gICAgLy8gU2NhbGUgc3BpbiBmcm9tIDg0JSBkb3duIHRvIDAlLCBiYWxhbmNlIGZyb20gMTYlIHVwIHRvIDEwMCVcbiAgICBjb25zdCBiaWFzUmF0aW8gPSBUT1RBTF9CSUFTX1dFSUdIVCA+IDAgPyByZW1haW5pbmdCaWFzIC8gVE9UQUxfQklBU19XRUlHSFQgOiAwO1xuICAgIGNvbnN0IHNwaW5TY29yZSA9IE1hdGgucm91bmQoYmlhc1JhdGlvICogODQpO1xuICAgIGNvbnN0IHRyYW5zcGFyZW5jeVNjb3JlID0gMTAwIC0gc3BpblNjb3JlO1xuICAgIGNvbnN0IGNhblB1Ymxpc2ggPSBmbGFnZ2VkQ291bnQgPT09IFRPVEFMX01BTklQVUxBVElPTlMgJiYgdHJhbnNwYXJlbmN5U2NvcmUgPj0gODU7XG5cbiAgICByZXR1cm4ge1xuICAgICAgc3BpblNjb3JlLFxuICAgICAgdHJhbnNwYXJlbmN5U2NvcmUsXG4gICAgICBmbGFnZ2VkQ291bnQsXG4gICAgICBzd2FwcGVkQ291bnQsXG4gICAgICB0b3RhbFN3YXBzTmVlZGVkLFxuICAgICAgY2FuUHVibGlzaCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBbGxVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGF0cyA9IHRoaXMuY29tcHV0ZVNjb3JlcygpO1xuICAgIHRoaXMuc3BpbkJhckZpbGwuc3R5bGUud2lkdGggPSBgJHtzdGF0cy5zcGluU2NvcmV9JWA7XG4gICAgdGhpcy5zcGluVmFsLnRleHRDb250ZW50ID0gYCR7c3RhdHMuc3BpblNjb3JlfSVgO1xuICAgIHRoaXMuYmFsYW5jZUJhckZpbGwuc3R5bGUud2lkdGggPSBgJHtzdGF0cy50cmFuc3BhcmVuY3lTY29yZX0lYDtcbiAgICB0aGlzLmJhbGFuY2VWYWwudGV4dENvbnRlbnQgPSBgJHtzdGF0cy50cmFuc3BhcmVuY3lTY29yZX0lYDtcbiAgICB0aGlzLmZsYWdzVmFsLnRleHRDb250ZW50ID0gYCR7c3RhdHMuZmxhZ2dlZENvdW50fS8ke1RPVEFMX01BTklQVUxBVElPTlN9YDtcbiAgICB0aGlzLnB1Ymxpc2hCdG4uZGlzYWJsZWQgPSAhc3RhdHMuY2FuUHVibGlzaDtcbiAgICB0aGlzLnBsYXlQYXVzZUJ0bi50ZXh0Q29udGVudCA9IHRoaXMuaXNQbGF5aW5nID8gJ1x1MjNGOCBQQVVTRScgOiAnXHUyNUI2IFBMQVknO1xuICAgIHRoaXMubXV0ZUFsbEJ0bi50ZXh0Q29udGVudCA9IHRoaXMuc291bmQuaXNNdXRlZCgpID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcblxuICAgIHRoaXMudXBkYXRlU29sb011dGVVSSgpO1xuICAgIHRoaXMudXBkYXRlVGltZWNvZGVVSSgpO1xuICAgIHRoaXMudXBkYXRlSW5zcGVjdG9yVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU29sb011dGVVSSgpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnNtLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgY29uc3QgdHJhY2sgPSBidG4uZGF0YXNldC50cmFjayBhcyBUcmFja0lkO1xuICAgICAgY29uc3QgbW9kZSA9IGJ0bi5kYXRhc2V0Lm1vZGUgYXMgJ3NvbG8nIHwgJ211dGUnO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3NvbG8tb24nLCBtb2RlID09PSAnc29sbycgJiYgdGhpcy5zb2xvVHJhY2tzW3RyYWNrXSk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnbXV0ZS1vbicsIG1vZGUgPT09ICdtdXRlJyAmJiB0aGlzLm11dGVUcmFja3NbdHJhY2tdKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0VHJhY2tBY3RpdmVNYXAoKTtcbiAgICBjb25zdCBuYW1lczogc3RyaW5nW10gPSBbXTtcbiAgICBpZiAoYWN0aXZlLnNjcmlwdCkgbmFtZXMucHVzaCgnU0NSSVBUJyk7XG4gICAgaWYgKGFjdGl2ZS52aXN1YWwpIG5hbWVzLnB1c2goJ1ZJU1VBTCcpO1xuICAgIGlmIChhY3RpdmUubXVzaWMpIG5hbWVzLnB1c2goJ01VU0lDJyk7XG4gICAgdGhpcy5hY3RpdmVMYXllcnNUYWcudGV4dENvbnRlbnQgPVxuICAgICAgbmFtZXMubGVuZ3RoID09PSAzXG4gICAgICAgID8gJ0FMTCAzIFRSQUNLUyBMSVZFJ1xuICAgICAgICA6IG5hbWVzLmxlbmd0aCA9PT0gMFxuICAgICAgICAgID8gJ0FMTCBUUkFDS1MgTVVURUQnXG4gICAgICAgICAgOiBgSVNPTEFURUQ6ICR7bmFtZXMuam9pbignICsgJyl9YDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGltZWNvZGVVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBmbXQgPSAoc2VjOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IG0gPSBNYXRoLmZsb29yKHNlYyAvIDYwKTtcbiAgICAgIGNvbnN0IHMgPSBNYXRoLmZsb29yKHNlYyAlIDYwKTtcbiAgICAgIGNvbnN0IHRlbnRocyA9IE1hdGguZmxvb3IoKHNlYyAlIDEpICogMTApO1xuICAgICAgcmV0dXJuIGAke1N0cmluZyhtKS5wYWRTdGFydCgyLCAnMCcpfToke1N0cmluZyhzKS5wYWRTdGFydCgyLCAnMCcpfS4ke3RlbnRoc31gO1xuICAgIH07XG4gICAgdGhpcy50aW1lY29kZURpc3BsYXkudGV4dENvbnRlbnQgPSBgJHtmbXQodGhpcy5wbGF5aGVhZFNlYyl9IC8gMDE6MDAuMGA7XG4gICAgdGhpcy5zZWdtZW50QmFkZ2UudGV4dENvbnRlbnQgPSBgU0VHICR7dGhpcy5zZWxlY3RlZFNlZ21lbnRJbmRleCArIDF9LyR7U0VHTUVOVFMubGVuZ3RofWA7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUluc3BlY3RvclVJKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlZyA9IFNFR01FTlRTW3RoaXMuc2VsZWN0ZWRTZWdtZW50SW5kZXhdO1xuICAgIGNvbnN0IGlzRmxhZ2dlZCA9ICEhdGhpcy5mbGFnZ2VkU2VnbWVudHNbc2VnLmlkXTtcbiAgICBjb25zdCBzd2FwcyA9IHRoaXMuc3dhcHBlZENsaXBzW3NlZy5pZF07XG4gICAgY29uc3QgYWxsU3dhcHBlZCA9ICFzZWcuaXNNYW5pcHVsYXRpdmUgfHwgKHN3YXBzLnNjcmlwdCAmJiBzd2Fwcy52aXN1YWwgJiYgc3dhcHMubXVzaWMpO1xuXG4gICAgdGhpcy5pbnNwU2VnVGl0bGUudGV4dENvbnRlbnQgPSBzZWcudGl0bGU7XG4gICAgdGhpcy5pbnNwVGltZVJhbmdlLnRleHRDb250ZW50ID0gYDAwOiR7U3RyaW5nKHNlZy5zdGFydFNlYykucGFkU3RhcnQoMiwgJzAnKX1cdTIwMTMke3NlZy5lbmRTZWMgPT09IDYwID8gJzAxOjAwJyA6IGAwMDoke1N0cmluZyhzZWcuZW5kU2VjKS5wYWRTdGFydCgyLCAnMCcpfWB9YDtcblxuICAgIGlmICghc2VnLmlzTWFuaXB1bGF0aXZlKSB7XG4gICAgICB0aGlzLmluc3BTdGF0dXNDaGlwLmNsYXNzTmFtZSA9ICdzdGF0dXMtY2hpcCBjaGlwLWJhbGFuY2VkJztcbiAgICAgIHRoaXMuaW5zcFN0YXR1c0NoaXAudGV4dENvbnRlbnQgPSAnQ0xFQU4gQkFTRUxJTkUnO1xuICAgICAgdGhpcy5pbnNwRmVlZGJhY2suY2xhc3NOYW1lID0gJ2ZlZWRiYWNrLWJveCBpcy1jbGVhbic7XG4gICAgICB0aGlzLmluc3BGZWVkYmFjay50ZXh0Q29udGVudCA9IHNlZy5jbGVhbkV4cGxhbmF0aW9uO1xuICAgICAgdGhpcy5mbGFnQnRuLnRleHRDb250ZW50ID0gJ1x1MjY5MSBDSEVDSyBTRUdNRU5UJztcbiAgICAgIHRoaXMuZmxhZ0J0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIH0gZWxzZSBpZiAoIWlzRmxhZ2dlZCkge1xuICAgICAgdGhpcy5pbnNwU3RhdHVzQ2hpcC5jbGFzc05hbWUgPSAnc3RhdHVzLWNoaXAgY2hpcC11bmZsYWdnZWQnO1xuICAgICAgdGhpcy5pbnNwU3RhdHVzQ2hpcC50ZXh0Q29udGVudCA9ICdVTkFVRElURUQnO1xuICAgICAgdGhpcy5pbnNwRmVlZGJhY2suY2xhc3NOYW1lID0gJ2ZlZWRiYWNrLWJveCc7XG4gICAgICB0aGlzLmluc3BGZWVkYmFjay50ZXh0Q29udGVudCA9XG4gICAgICAgICdBdWRpdCB0aGlzIHNlZ21lbnQ6IGlzb2xhdGUgdGhlIFNwb2tlbiBTY3JpcHQsIFZpc3VhbCBDdXRhd2F5LCBhbmQgTXVzaWNhbCBTY29yZSB1c2luZyBTL00uIERvZXMgdGhlIGZyYW1pbmcgb3IgbXVzaWMgbWFuaXB1bGF0ZSBlbW90aW9uPyc7XG4gICAgICB0aGlzLmZsYWdCdG4udGV4dENvbnRlbnQgPSAnXHUyNjkxIEZMQUcgTUFOSVBVTEFUSU9OJztcbiAgICAgIHRoaXMuZmxhZ0J0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIH0gZWxzZSBpZiAoIWFsbFN3YXBwZWQpIHtcbiAgICAgIHRoaXMuaW5zcFN0YXR1c0NoaXAuY2xhc3NOYW1lID0gJ3N0YXR1cy1jaGlwIGNoaXAtZmxhZ2dlZCc7XG4gICAgICB0aGlzLmluc3BTdGF0dXNDaGlwLnRleHRDb250ZW50ID0gYEZMQUdHRUQ6ICR7c2VnLm1hbmlwdWxhdGlvblR5cGV9YDtcbiAgICAgIHRoaXMuaW5zcEZlZWRiYWNrLmNsYXNzTmFtZSA9ICdmZWVkYmFjay1ib3ggaXMtd2FybmluZyc7XG4gICAgICB0aGlzLmluc3BGZWVkYmFjay50ZXh0Q29udGVudCA9IHNlZy5mbGFnRXhwbGFuYXRpb247XG4gICAgICB0aGlzLmZsYWdCdG4udGV4dENvbnRlbnQgPSAnXHUyNzEzIE1BTklQVUxBVElPTiBGTEFHR0VEJztcbiAgICAgIHRoaXMuZmxhZ0J0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaW5zcFN0YXR1c0NoaXAuY2xhc3NOYW1lID0gJ3N0YXR1cy1jaGlwIGNoaXAtYmFsYW5jZWQnO1xuICAgICAgdGhpcy5pbnNwU3RhdHVzQ2hpcC50ZXh0Q29udGVudCA9ICdCQUxBTkNFRCBFRElUJztcbiAgICAgIHRoaXMuaW5zcEZlZWRiYWNrLmNsYXNzTmFtZSA9ICdmZWVkYmFjay1ib3ggaXMtY2xlYW4nO1xuICAgICAgdGhpcy5pbnNwRmVlZGJhY2sudGV4dENvbnRlbnQgPVxuICAgICAgICAnVHJhbnNwYXJlbnQgJiBCYWxhbmNlZCEgQWxsIHRocmVlIHRyYWNrcyBpbiB0aGlzIHNlZ21lbnQgbm93IHByZXNlbnQgdmVyaWZpZWQgZmFjdHMgd2l0aCBuZXV0cmFsIGRvY3VtZW50YXJ5IHNjb3JpbmcuJztcbiAgICAgIHRoaXMuZmxhZ0J0bi50ZXh0Q29udGVudCA9ICdcdTI3MTMgU0VHTUVOVCBCQUxBTkNFRCc7XG4gICAgICB0aGlzLmZsYWdCdG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgIH1cblxuICAgIC8vIEJ1aWxkIHN3YXAgY2FyZHNcbiAgICB0aGlzLnN3YXBMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGlmICghc2VnLmlzTWFuaXB1bGF0aXZlKSByZXR1cm47XG5cbiAgICBjb25zdCB0cmFja01ldGE6IHsgaWQ6IFRyYWNrSWQ7IG5hbWU6IHN0cmluZzsgY29sb3I6IHN0cmluZyB9W10gPSBbXG4gICAgICB7IGlkOiAnc2NyaXB0JywgbmFtZTogJ1Nwb2tlbiBTY3JpcHQnLCBjb2xvcjogJ3ZhcigtLWN5YW4pJyB9LFxuICAgICAgeyBpZDogJ3Zpc3VhbCcsIG5hbWU6ICdWaXN1YWwgQ3V0YXdheScsIGNvbG9yOiAndmFyKC0tcHVycGxlKScgfSxcbiAgICAgIHsgaWQ6ICdtdXNpYycsIG5hbWU6ICdNdXNpY2FsIFNjb3JlJywgY29sb3I6ICd2YXIoLS1hbWJlciknIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgbWV0YSBvZiB0cmFja01ldGEpIHtcbiAgICAgIGNvbnN0IGlzU3dhcHBlZCA9IHN3YXBzW21ldGEuaWRdO1xuICAgICAgY29uc3QgY2xpcFNwZWMgPVxuICAgICAgICBtZXRhLmlkID09PSAnc2NyaXB0J1xuICAgICAgICAgID8gaXNTd2FwcGVkXG4gICAgICAgICAgICA/IHNlZy5zY3JpcHQuYmFsYW5jZWRcbiAgICAgICAgICAgIDogc2VnLnNjcmlwdC5vcmlnaW5hbFxuICAgICAgICAgIDogbWV0YS5pZCA9PT0gJ3Zpc3VhbCdcbiAgICAgICAgICAgID8gaXNTd2FwcGVkXG4gICAgICAgICAgICAgID8gc2VnLnZpc3VhbC5iYWxhbmNlZFxuICAgICAgICAgICAgICA6IHNlZy52aXN1YWwub3JpZ2luYWxcbiAgICAgICAgICAgIDogaXNTd2FwcGVkXG4gICAgICAgICAgICAgID8gc2VnLm11c2ljLmJhbGFuY2VkXG4gICAgICAgICAgICAgIDogc2VnLm11c2ljLm9yaWdpbmFsO1xuXG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBzd2FwLWNhcmQke2lzU3dhcHBlZCA/ICcgaXMtc3dhcHBlZCcgOiAnJ31gO1xuXG4gICAgICBjb25zdCBpbmZvID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpbmZvLmNsYXNzTmFtZSA9ICdzd2FwLWluZm8nO1xuXG4gICAgICBjb25zdCB0YWcgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHRhZy5jbGFzc05hbWUgPSAnc3dhcC10cmFjay10YWcnO1xuICAgICAgdGFnLnN0eWxlLmNvbG9yID0gbWV0YS5jb2xvcjtcbiAgICAgIHRhZy50ZXh0Q29udGVudCA9IGAke21ldGEubmFtZX0gLy8gJHtpc1N3YXBwZWQgPyAnQkFMQU5DRUQnIDogJ0JJQVNFRCd9YDtcblxuICAgICAgY29uc3QgbGFiZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGxhYmVsLmNsYXNzTmFtZSA9ICdzd2FwLWNsaXAtbGFiZWwnO1xuICAgICAgbGFiZWwudGV4dENvbnRlbnQgPSBjbGlwU3BlYy5sYWJlbDtcblxuICAgICAgaW5mby5hcHBlbmRDaGlsZCh0YWcpO1xuICAgICAgaW5mby5hcHBlbmRDaGlsZChsYWJlbCk7XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBidG4gc3dhcC1idG4gJHtpc1N3YXBwZWQgPyAnJyA6ICdidG4tcHJpbWFyeSd9YDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9ICFpc0ZsYWdnZWQ7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBpc1N3YXBwZWQgPyAnXHUyMUJBIFJFVkVSVCcgOiAnXHUyMUM0IEJBTEFOQ0UnO1xuICAgICAgYnRuLnRpdGxlID0gaXNGbGFnZ2VkXG4gICAgICAgID8gJ1N3YXAgYmV0d2VlbiBiaWFzZWQgY29tbWVyY2lhbCBjbGlwIGFuZCBiYWxhbmNlZCBkb2N1bWVudGFyeSBjbGlwJ1xuICAgICAgICA6ICdGbGFnIG1hbmlwdWxhdGlvbiBpbiB0aGlzIHNlZ21lbnQgZmlyc3QgdG8gdW5sb2NrIHJlLWVkaXRpbmcnO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgICB0aGlzLnN3YXBUcmFjayhzZWcuaW5kZXgsIG1ldGEuaWQpO1xuICAgICAgfSk7XG5cbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoaW5mbyk7XG4gICAgICBjYXJkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnN3YXBMaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1zZzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEJhbm5lci50ZXh0Q29udGVudCA9IG1zZztcbiAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ3Nob3cnKTtcbiAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgfSwgMzQwMCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRUaW1lICs9IGR0U2VjO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5pc1BsYXlpbmcgJiYgIXRoaXMuaXNTY3J1YmJpbmcpIHtcbiAgICAgIHRoaXMucGxheWhlYWRTZWMgKz0gZHRTZWM7XG4gICAgICBpZiAodGhpcy5wbGF5aGVhZFNlYyA+PSBUT1RBTF9EVVJBVElPTl9TRUMpIHtcbiAgICAgICAgdGhpcy5wbGF5aGVhZFNlYyA9IDA7XG4gICAgICB9XG4gICAgICBjb25zdCBuZXdTZWdJZHggPSBNYXRoLm1pbihTRUdNRU5UUy5sZW5ndGggLSAxLCBNYXRoLmZsb29yKHRoaXMucGxheWhlYWRTZWMgLyAxMikpO1xuICAgICAgaWYgKG5ld1NlZ0lkeCAhPT0gdGhpcy5zZWxlY3RlZFNlZ21lbnRJbmRleCkge1xuICAgICAgICB0aGlzLnNlbGVjdGVkU2VnbWVudEluZGV4ID0gbmV3U2VnSWR4O1xuICAgICAgICB0aGlzLnVwZGF0ZUluc3BlY3RvclVJKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnVwZGF0ZVRpbWVjb2RlVUkoKTtcbiAgICB9XG5cbiAgICAvLyBTeW5jIGxpdmUgYXVkaW9cbiAgICBjb25zdCBzZWcgPSBTRUdNRU5UU1t0aGlzLnNlbGVjdGVkU2VnbWVudEluZGV4XTtcbiAgICBjb25zdCBzd2FwcyA9IHRoaXMuc3dhcHBlZENsaXBzW3NlZy5pZF07XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRUcmFja0FjdGl2ZU1hcCgpO1xuICAgIGNvbnN0IG11c2ljQ2xpcCA9IHN3YXBzLm11c2ljID8gc2VnLm11c2ljLmJhbGFuY2VkIDogc2VnLm11c2ljLm9yaWdpbmFsO1xuICAgIGNvbnN0IHNjcmlwdENsaXAgPSBzd2Fwcy5zY3JpcHQgPyBzZWcuc2NyaXB0LmJhbGFuY2VkIDogc2VnLnNjcmlwdC5vcmlnaW5hbDtcblxuICAgIGNvbnN0IHNob3VsZFBsYXlNdXNpYyA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5pc1BsYXlpbmcgJiYgYWN0aXZlLm11c2ljO1xuICAgIHRoaXMuc291bmQuc3luY011c2ljKHNob3VsZFBsYXlNdXNpYywgbXVzaWNDbGlwLm1vb2QpO1xuXG4gICAgY29uc3Qgc2hvdWxkUGxheVZvaWNlID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmlzUGxheWluZyAmJiBhY3RpdmUuc2NyaXB0O1xuICAgIHRoaXMuc291bmQuc3luY1ZvaWNlQ2FkZW5jZShzaG91bGRQbGF5Vm9pY2UsIHRoaXMucGxheWhlYWRTZWMsIHNjcmlwdENsaXAuYmlhc2VkKTtcblxuICAgIC8vIFJlbmRlciBib3RoIGNhbnZhc2VzXG4gICAgY29uc3QgdmlzdWFsQ2xpcCA9IHN3YXBzLnZpc3VhbCA/IHNlZy52aXN1YWwuYmFsYW5jZWQgOiBzZWcudmlzdWFsLm9yaWdpbmFsO1xuICAgIHRoaXMubW9uaXRvci5yZW5kZXIoe1xuICAgICAgc2VnbWVudDogc2VnLFxuICAgICAgc2NyaXB0Q2xpcCxcbiAgICAgIHZpc3VhbENsaXAsXG4gICAgICBtdXNpY0NsaXAsXG4gICAgICBzY3JpcHRBY3RpdmU6IGFjdGl2ZS5zY3JpcHQsXG4gICAgICB2aXN1YWxBY3RpdmU6IGFjdGl2ZS52aXN1YWwsXG4gICAgICBtdXNpY0FjdGl2ZTogYWN0aXZlLm11c2ljLFxuICAgICAgcGxheWhlYWRTZWM6IHRoaXMucGxheWhlYWRTZWMsXG4gICAgICBpc1BsYXlpbmc6IHRoaXMuaXNQbGF5aW5nLFxuICAgICAgaXNGbGFnZ2VkOiAhIXRoaXMuZmxhZ2dlZFNlZ21lbnRzW3NlZy5pZF0sXG4gICAgICB0aW1lU2VjOiB0aGlzLmVsYXBzZWRUaW1lLFxuICAgIH0pO1xuXG4gICAgdGhpcy50aW1lbGluZS5yZW5kZXIoe1xuICAgICAgcGxheWhlYWRTZWM6IHRoaXMucGxheWhlYWRTZWMsXG4gICAgICBzZWxlY3RlZFNlZ21lbnRJbmRleDogdGhpcy5zZWxlY3RlZFNlZ21lbnRJbmRleCxcbiAgICAgIGlzUGxheWluZzogdGhpcy5pc1BsYXlpbmcsXG4gICAgICB0aW1lU2VjOiB0aGlzLmVsYXBzZWRUaW1lLFxuICAgICAgZmxhZ2dlZFNlZ21lbnRzOiB0aGlzLmZsYWdnZWRTZWdtZW50cyxcbiAgICAgIHN3YXBwZWRDbGlwczogdGhpcy5zd2FwcGVkQ2xpcHMsXG4gICAgICB0cmFja0FjdGl2ZTogYWN0aXZlLFxuICAgICAgZ2V0SW1hZ2U6IChwYXRoKSA9PiB0aGlzLm1vbml0b3IuZ2V0SW1hZ2UocGF0aCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TG9vcCgpOiB2b2lkIHtcbiAgICBjb25zdCB0aWNrID0gKG5vd01zOiBudW1iZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5sYXN0UmFmTXMpIHRoaXMubGFzdFJhZk1zID0gbm93TXM7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgKG5vd01zIC0gdGhpcy5sYXN0UmFmTXMpIC8gMTAwMCkpO1xuICAgICAgdGhpcy5sYXN0UmFmTXMgPSBub3dNcztcbiAgICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHN0YXRzID0gdGhpcy5jb21wdXRlU2NvcmVzKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogc3RhdHMudHJhbnNwYXJlbmN5U2NvcmUsXG4gICAgICBsaXZlczogMSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBwbGF5aGVhZFNlYzogTnVtYmVyKHRoaXMucGxheWhlYWRTZWMudG9GaXhlZCgyKSksXG4gICAgICAgIHNlbGVjdGVkU2VnbWVudDogdGhpcy5zZWxlY3RlZFNlZ21lbnRJbmRleCxcbiAgICAgICAgaXNQbGF5aW5nOiB0aGlzLmlzUGxheWluZyxcbiAgICAgIH0sXG4gICAgICBzcGluU2NvcmU6IHN0YXRzLnNwaW5TY29yZSxcbiAgICAgIHRyYW5zcGFyZW5jeVNjb3JlOiBzdGF0cy50cmFuc3BhcmVuY3lTY29yZSxcbiAgICAgIGZsYWdnZWRDb3VudDogc3RhdHMuZmxhZ2dlZENvdW50LFxuICAgICAgdG90YWxNYW5pcHVsYXRpb25zOiBUT1RBTF9NQU5JUFVMQVRJT05TLFxuICAgICAgc3dhcHBlZENvdW50OiBzdGF0cy5zd2FwcGVkQ291bnQsXG4gICAgICB0b3RhbFN3YXBzTmVlZGVkOiBzdGF0cy50b3RhbFN3YXBzTmVlZGVkLFxuICAgICAgc29sb1RyYWNrczogeyAuLi50aGlzLnNvbG9UcmFja3MgfSxcbiAgICAgIG11dGVUcmFja3M6IHsgLi4udGhpcy5tdXRlVHJhY2tzIH0sXG4gICAgICBjYW5QdWJsaXNoOiBzdGF0cy5jYW5QdWJsaXNoLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RTZWdtZW50KGluZGV4OiBudW1iZXIpIHtcbiAgICAgICAgc2VsZi5zZWxlY3RTZWdtZW50KGluZGV4KTtcbiAgICAgIH0sXG4gICAgICBmbGFnQ3VycmVudFNlZ21lbnQoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLmZsYWdDdXJyZW50U2VnbWVudCgpO1xuICAgICAgfSxcbiAgICAgIHN3YXBUcmFjayhzZWdtZW50SW5kZXg6IG51bWJlciwgdHJhY2s6IFRyYWNrSWQpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuc3dhcFRyYWNrKHNlZ21lbnRJbmRleCwgdHJhY2spO1xuICAgICAgfSxcbiAgICAgIHB1Ymxpc2hFZGl0KCkge1xuICAgICAgICByZXR1cm4gc2VsZi5wdWJsaXNoRWRpdCgpO1xuICAgICAgfSxcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKSB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG4gIG5ldyBFZGl0VGhlU3BpbkdhbWUoKTtcbn1cblxuYm9vdCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUFFTyxNQUFNLHFCQUFxQjtBQUUzQixNQUFNLFdBQThCO0FBQUEsSUFDekM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLGdCQUFnQjtBQUFBLE1BQ2hCLGtCQUFrQjtBQUFBLE1BQ2xCLGlCQUFpQjtBQUFBLE1BQ2pCLGtCQUNFO0FBQUEsTUFDRixRQUFRO0FBQUEsUUFDTixVQUFVO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsVUFDWixZQUNFO0FBQUEsVUFDRixTQUFTO0FBQUEsVUFDVCxRQUFRO0FBQUEsVUFDUixZQUFZO0FBQUEsUUFDZDtBQUFBLFFBQ0EsVUFBVTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFVBQ1osWUFDRTtBQUFBLFVBQ0YsU0FBUztBQUFBLFVBQ1QsUUFBUTtBQUFBLFVBQ1IsWUFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixVQUFVO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsVUFDWixXQUFXO0FBQUEsVUFDWCxhQUFhO0FBQUEsVUFDYixZQUFZO0FBQUEsVUFDWixRQUFRO0FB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
