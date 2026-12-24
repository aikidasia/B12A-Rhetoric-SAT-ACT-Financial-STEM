(() => {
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
    bgm: "assets/audio/bgm_seminar.mp3",
    tab: "assets/audio/sfx_tab_select.wav",
    rustle: "assets/audio/sfx_paper_rustle.wav",
    tagGood: "assets/audio/sfx_tag_good.wav",
    tagBad: "assets/audio/sfx_tag_bad.wav",
    slotLink: "assets/audio/sfx_slot_link.wav",
    goldenSeal: "assets/audio/sfx_golden_seal.wav"
  };
  var ManuscriptAudio = class {
    audio;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "signal_margin_muted",
        defaultSfxMinGapMs: 35
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load(TRACKS).then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
          }
        }).catch(() => {
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playTab() {
      if (!this.loaded) return;
      this.audio.playSfx("tab", { volume: 0.55, jitter: 0.04 });
    }
    playRustle() {
      if (!this.loaded) return;
      this.audio.playSfx("rustle", { volume: 0.5, jitter: 0.05 });
    }
    playTagGood() {
      if (!this.loaded) return;
      this.audio.playSfx("tagGood", { volume: 0.72, jitter: 0.03 });
    }
    playTagBad() {
      if (!this.loaded) return;
      this.audio.playSfx("tagBad", { volume: 0.75, jitter: 0.02 });
    }
    playSlotLink() {
      if (!this.loaded) return;
      this.audio.playSfx("slotLink", { volume: 0.72, jitter: 0.03 });
    }
    playGoldenSeal() {
      if (!this.loaded) return;
      this.audio.playSfx("goldenSeal", { volume: 0.88, minGapMs: 200 });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/manuscripts.ts
  var CATEGORY_ORDER = ["claim", "shift", "diction", "question"];
  var CATEGORIES = {
    claim: {
      id: "claim",
      label: "Central Claims",
      shortLabel: "Claim",
      hotkey: "1",
      color: "#f6b93b",
      glow: "rgba(245, 183, 59, 0.65)",
      guide: "Tag core thesis assertions that define the author\u2019s overarching argument."
    },
    shift: {
      id: "shift",
      label: "Structural Shifts",
      shortLabel: "Shift",
      hotkey: "2",
      color: "#2dd4bf",
      glow: "rgba(45, 212, 191, 0.65)",
      guide: 'Tag pivots, concessions, or tonal turns ("Yet...", "However...", "Still...") that redirect the logic.'
    },
    diction: {
      id: "diction",
      label: "Loaded Diction",
      shortLabel: "Diction",
      hotkey: "3",
      color: "#fb7185",
      glow: "rgba(244, 63, 94, 0.65)",
      guide: "Tag emotionally charged metaphors or vivid word choices that tilt the reader\u2019s judgment."
    },
    question: {
      id: "question",
      label: "Unanswered Questions",
      shortLabel: "Question",
      hotkey: "4",
      color: "#a78bfa",
      glow: "rgba(167, 139, 250, 0.65)",
      guide: "Tag probing inquiries or unresolved tensions left open for the reader to reckon with."
    }
  };
  var MANUSCRIPTS = [
    {
      id: "architecture-of-silence",
      roman: "Manuscript I",
      title: "The Architecture of Silence",
      subtitle: "Expository Essay \u2014 Urban Acoustic Design",
      authorNote: "252 words \u2022 8 High-Signal Targets",
      wordCount: 252,
      paragraphs: [
        [
          { text: "Walk through " },
          {
            id: "m1_f1",
            text: "any newly renovated transit hall at noon",
            expected: null,
            fillerNote: "Setting detail \u2014 descriptive scene-setting rather than an analytical anchor."
          },
          { text: " and you will notice an eerie paradox: though the floors are acoustic tile and the glass is triple-paned, the room is never truly quiet. " },
          {
            id: "m1_c1",
            text: "Contemporary civic architecture no longer treats silence as a public commons, but as a defect to be masked by curated noise.",
            expected: "claim",
            snippet: "civic architecture treats silence as a defect to be masked",
            signalNote: "Central Claim \u2014 establishes the essay\u2019s controlling thesis."
          },
          { text: " Overhead speakers mist the concourse with " },
          {
            id: "m1_d1",
            text: "anesthetizing ambient loops engineered to keep commuters docile",
            expected: "diction",
            snippet: "\u201Canesthetizing ambient loops\u201D that keep commuters \u201Cdocile\u201D",
            signalNote: "Loaded Diction \u2014 clinical imagery frames background music as quiet control."
          },
          { text: " while they wait for regional trains." }
        ],
        [
          {
            id: "m1_s1",
            text: "Yet this acoustic smoothing did not begin with malicious intent;",
            expected: "shift",
            snippet: "concedes the smoothing did not begin with malicious intent",
            signalNote: "Structural Shift \u2014 pivots from critique to historical concession."
          },
          { text: " early planners genuinely feared the hollow echo of concrete vaults. " },
          {
            id: "m1_f2",
            text: "During the late twentieth century, municipal boards hired sound consultants",
            expected: null,
            fillerNote: "Historical context \u2014 neutral background fact without argumentative weight."
          },
          { text: " to soften harsh reverberation in libraries and waiting rooms. " },
          {
            id: "m1_s2",
            text: "However, what started as mercy for tired ears gradually hardened into a commercial reflex,",
            expected: "shift",
            snippet: "pivots from \u201Cmercy for tired ears\u201D to a \u201Ccommercial reflex\u201D",
            signalNote: "Structural Shift \u2014 sharp reversal turning concession back into indictment."
          },
          { text: " turning every unscripted pause into an opportunity to nudge attention. " },
          {
            id: "m1_d2",
            text: "We have paved over the last acoustic sanctuaries with velvet-lined static",
            expected: "diction",
            snippet: "\u201Cpaved over\u201D sanctuaries with \u201Cvelvet-lined static\u201D",
            signalNote: "Loaded Diction \u2014 vivid metaphor casts comfort as erasure of refuge."
          },
          { text: " so thorough that unmediated stillness now feels like a malfunction." }
        ],
        [
          {
            id: "m1_f3",
            text: "A handful of civic designers in northern Europe",
            expected: null,
            fillerNote: "Minor attribution \u2014 peripheral detail rather than core tension."
          },
          { text: " have begun restoring unamplified courtyards where footsteps and rain remain audible. " },
          {
            id: "m1_c2",
            text: "Reclaiming shared quiet is therefore not nostalgic minimalism, but an essential defense of unhurried public thought.",
            expected: "claim",
            snippet: "reclaiming shared quiet defends unhurried public thought",
            signalNote: "Central Claim \u2014 sharpens and elevates the thesis to a civic imperative."
          },
          { text: " Still, " },
          {
            id: "m1_q1",
            text: "can a generation raised on constant audio buffers even tolerate the sudden weight of an uncurated room?",
            expected: "question",
            snippet: "whether a generation raised on audio buffers can tolerate an uncurated room",
            signalNote: "Unanswered Question \u2014 challenges the feasibility of the proposed remedy."
          },
          { text: " " },
          {
            id: "m1_f4",
            text: "Architectural journals debate the budget for stone courtyards each spring,",
            expected: null,
            fillerNote: "Procedural filler \u2014 minor institutional detail."
          },
          { text: " " },
          {
            id: "m1_q2",
            text: "and if public quiet returns, who gets to decide whose voices count as disturbance?",
            expected: "question",
            snippet: "who decides whose voices count as disturbance when quiet returns",
            signalNote: "Unanswered Question \u2014 leaves an unresolved ethical dilemma at the close."
          }
        ]
      ],
      claimTemplate: [
        { type: "text", text: "In \u201CThe Architecture of Silence,\u201D the essay argues that " },
        { type: "slot", category: "claim", placeholder: "[ Link Central Claim ]" },
        { type: "text", text: ". Rather than flattening the history into villainy, the writer complicates the case when the passage " },
        { type: "slot", category: "shift", placeholder: "[ Link Structural Shift ]" },
        { type: "text", text: ". This critique gains urgency through charged imagery like " },
        { type: "slot", category: "diction", placeholder: "[ Link Loaded Diction ]" },
        { type: "text", text: ", casting engineered comfort as quiet loss. Ultimately, the essay resists easy closure by asking " },
        { type: "slot", category: "question", placeholder: "[ Link Unanswered Question ]" },
        { type: "text", text: "." }
      ]
    },
    {
      id: "mapmakers-debt",
      roman: "Manuscript II",
      title: "The Mapmakers\u2019 Debt",
      subtitle: "Cultural Criticism \u2014 Navigation & Memory",
      authorNote: "250 words \u2022 8 High-Signal Targets",
      wordCount: 250,
      paragraphs: [
        [
          {
            id: "m2_f1",
            text: "Before pocket screens glowed on every dashboard,",
            expected: null,
            fillerNote: "Temporal framing \u2014 establishes era without advancing the claim."
          },
          { text: " travelers folded paper atlases along creases worn soft by repeated hesitation. " },
          {
            id: "m2_c1",
            text: "Automated turn-by-turn routing does not merely simplify travel; it quietly severs our spatial memory from the neighborhoods we cross.",
            expected: "claim",
            snippet: "automated routing severs spatial memory from lived neighborhoods",
            signalNote: "Central Claim \u2014 states the core argument about navigation and memory."
          },
          { text: " Guided by a glowing blue filament, drivers glide past corners through " },
          {
            id: "m2_d1",
            text: "a sterile corridor of obedience that reduces living streets to frictionless math",
            expected: "diction",
            snippet: "a \u201Csterile corridor of obedience\u201D turning streets into \u201Cfrictionless math\u201D",
            signalNote: "Loaded Diction \u2014 stark contrast between sterile compliance and living places."
          },
          { text: "." }
        ],
        [
          {
            id: "m2_s1",
            text: "To be fair, digital cartography has rescued countless newcomers from genuine peril",
            expected: "shift",
            snippet: "acknowledges digital cartography rescues newcomers from real peril",
            signalNote: "Structural Shift \u2014 fair-minded concession recognizing real utility."
          },
          { text: " on unfamiliar mountain roads and sprawling ring highways. " },
          {
            id: "m2_f2",
            text: "Satellite networks update traffic overlays every few seconds",
            expected: null,
            fillerNote: "Technical description \u2014 neutral mechanism rather than rhetorical shift."
          },
          { text: " to shave minutes off morning commutes. " },
          {
            id: "m2_s2",
            text: "Yet every minute saved by algorithmic detours exacts an invisible cognitive tariff,",
            expected: "shift",
            snippet: "reverses course to expose an \u201Cinvisible cognitive tariff\u201D",
            signalNote: "Structural Shift \u2014 decisive pivot back to the hidden human cost."
          },
          { text: " replacing mental landmarks with blind trust in a disembodied chime. " },
          {
            id: "m2_d2",
            text: "Our neighborhoods are being hollowed into interchangeable shortcuts",
            expected: "diction",
            snippet: "neighborhoods \u201Chollowed into interchangeable shortcuts\u201D",
            signalNote: "Loaded Diction \u2014 evokes depletion and loss of local identity."
          },
          { text: " whenever an app diverts rush-hour fleets down quiet residential lanes." }
        ],
        [
          {
            id: "m2_f3",
            text: "Cognitive geographers at several public universities",
            expected: null,
            fillerNote: "Background attribution \u2014 neutral source mention."
          },
          { text: " now study how sketching routes by hand restores a sense of scale. " },
          {
            id: "m2_c2",
            text: "True orientation requires the right to get slightly lost, because civic belonging is built from remembered detours.",
            expected: "claim",
            snippet: "civic belonging requires the right to get slightly lost",
            signalNote: "Central Claim \u2014 distills the essay\u2019s philosophical conclusion."
          },
          { text: " Even so, " },
          {
            id: "m2_q1",
            text: "what happens to democratic stewardship when citizens can no longer picture how their own city fits together?",
            expected: "question",
            snippet: "what happens to civic stewardship when citizens cannot picture their city",
            signalNote: "Unanswered Question \u2014 ties personal navigation to broader civic stakes."
          },
          { text: " " },
          {
            id: "m2_f4",
            text: "Paper map sales rose modestly last autumn,",
            expected: null,
            fillerNote: "Trivia detail \u2014 minor market statistic."
          },
          { text: " " },
          {
            id: "m2_q2",
            text: "and how do we honor local stillness without locking outsiders out of unfamiliar terrain?",
            expected: "question",
            snippet: "how to protect local stillness without excluding outsiders",
            signalNote: "Unanswered Question \u2014 leaves an ethical tension unresolved."
          }
        ]
      ],
      claimTemplate: [
        { type: "text", text: "In \u201CThe Mapmakers\u2019 Debt,\u201D the author contends that " },
        { type: "slot", category: "claim", placeholder: "[ Link Central Claim ]" },
        { type: "text", text: ". The argument avoids one-sided nostalgia when it " },
        { type: "slot", category: "shift", placeholder: "[ Link Structural Shift ]" },
        { type: "text", text: ", sharpening the stakes of convenience. Through evocative phrasing such as " },
        { type: "slot", category: "diction", placeholder: "[ Link Loaded Diction ]" },
        { type: "text", text: ", the prose dramatizes how efficiency erodes place. Finally, the essay lingers on " },
        { type: "slot", category: "question", placeholder: "[ Link Unanswered Question ]" },
        { type: "text", text: "." }
      ]
    },
    {
      id: "frictionless-memory",
      roman: "Manuscript III",
      title: "Against Frictionless Memory",
      subtitle: "Philosophical Essay \u2014 Digital Archives & Forgiveness",
      authorNote: "254 words \u2022 8 High-Signal Targets",
      wordCount: 254,
      paragraphs: [
        [
          {
            id: "m3_f1",
            text: "In earlier centuries, paper letters yellowed in attic trunks",
            expected: null,
            fillerNote: "Historical scene-setting \u2014 sets mood without stating the thesis."
          },
          { text: " until distance softened their sharpest edges. " },
          {
            id: "m3_c1",
            text: "When every impulsive remark is preserved in searchable permanence, society loses the quiet mercy of natural forgetting.",
            expected: "claim",
            snippet: "searchable permanence strips society of the mercy of natural forgetting",
            signalNote: "Central Claim \u2014 defines the essay\u2019s central thesis on digital memory."
          },
          { text: " Cloud servers now act as " },
          {
            id: "m3_d1",
            text: "an unforgiving amber that traps adolescent missteps in eternal high definition",
            expected: "diction",
            snippet: "\u201Cunforgiving amber\u201D trapping missteps in \u201Ceternal high definition\u201D",
            signalNote: "Loaded Diction \u2014 fossilization metaphor conveys permanent entrapment."
          },
          { text: ", ready to be summoned years later without context." }
        ],
        [
          {
            id: "m3_s1",
            text: "Undoubtedly, durable public records have served justice well",
            expected: "shift",
            snippet: "concedes durable records have served justice well",
            signalNote: "Structural Shift \u2014 opens a crucial counter-perspective."
          },
          { text: " by preventing powerful institutions from rewriting their own misconduct. " },
          {
            id: "m3_f2",
            text: "Archivists routinely back up municipal ledgers across regional data centers",
            expected: null,
            fillerNote: "Operational detail \u2014 neutral description of archival practice."
          },
          { text: " so civic history survives storms and fire. " },
          {
            id: "m3_s2",
            text: "Still, accountability for institutions is a far cry from perpetual surveillance of ordinary growth,",
            expected: "shift",
            snippet: "distinguishes institutional accountability from surveillance of personal growth",
            signalNote: "Structural Shift \u2014 draws a sharp boundary that redirects the essay."
          },
          { text: " where trial and error are how character actually matures. " },
          {
            id: "m3_d2",
            text: "A culture obsessed with receipts turns human revision into a punishable crime",
            expected: "diction",
            snippet: "obsessing over \u201Creceipts\u201D turns human revision into a \u201Cpunishable crime\u201D",
            signalNote: "Loaded Diction \u2014 judicial phrasing exposes cultural harshness."
          },
          { text: " rather than a sign of wisdom." }
        ],
        [
          {
            id: "m3_f3",
            text: "Several legal scholars across Europe and North America",
            expected: null,
            fillerNote: "General reference \u2014 broad attribution without analytical weight."
          },
          { text: " have proposed digital sunset clauses that let minor personal posts fade after a decade. " },
          {
            id: "m3_c2",
            text: "Preserving room to outgrow our former selves is not historical erasure, but the foundation of moral courage.",
            expected: "claim",
            snippet: "room to outgrow former selves is the foundation of moral courage",
            signalNote: "Central Claim \u2014 reframes forgetting as an active moral necessity."
          },
          { text: " Nevertheless, " },
          {
            id: "m3_q1",
            text: "where should a community draw the line between a private mistake worth forgiving and a public harm worth remembering?",
            expected: "question",
            snippet: "where to draw the line between forgivable mistake and public harm",
            signalNote: "Unanswered Question \u2014 exposes the core ethical boundary problem."
          },
          { text: " " },
          {
            id: "m3_f4",
            text: "Server farms continue to expand their storage capacity every quarter,",
            expected: null,
            fillerNote: "Industry fact \u2014 tangential infrastructure note."
          },
          { text: " " },
          {
            id: "m3_q2",
            text: "and can people who never experience grace learn to extend it to anyone else?",
            expected: "question",
            snippet: "whether people denied grace can learn to extend it to others",
            signalNote: "Unanswered Question \u2014 closes with a haunting psychological inquiry."
          }
        ]
      ],
      claimTemplate: [
        { type: "text", text: "In \u201CAgainst Frictionless Memory,\u201D the writer argues that " },
        { type: "slot", category: "claim", placeholder: "[ Link Central Claim ]" },
        { type: "text", text: ". Rather than dismissing archives wholesale, the essay deepens its reasoning when it " },
        { type: "slot", category: "shift", placeholder: "[ Link Structural Shift ]" },
        { type: "text", text: ". Vivid diction such as " },
        { type: "slot", category: "diction", placeholder: "[ Link Loaded Diction ]" },
        { type: "text", text: " underscores how total recall chills personal growth. The piece concludes by confronting readers with " },
        { type: "slot", category: "question", placeholder: "[ Link Unanswered Question ]" },
        { type: "text", text: "." }
      ]
    }
  ];

  // src/fxCanvas.ts
  var ManuscriptFxCanvas = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    motes = [];
    particles = [];
    time = 0;
    goldenGlowIntensity = 0;
    targetGoldenGlow = 0;
    activeLinks = [];
    resizeHandler;
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D FX canvas");
      }
      this.ctx = context;
      this.resize();
      this.initMotes();
      this.resizeHandler = () => this.resize();
      window.addEventListener("resize", this.resizeHandler);
    }
    dispose() {
      window.removeEventListener("resize", this.resizeHandler);
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, window.innerWidth);
      this.height = Math.max(1, window.innerHeight);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    initMotes() {
      this.motes = [];
      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 9,
          vy: -4 - Math.random() * 7,
          r: 1 + Math.random() * 2.1,
          alpha: 0.14 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    setLinks(links) {
      this.activeLinks = links;
    }
    setGoldenGlow(active) {
      this.targetGoldenGlow = active ? 1 : 0;
    }
    spawnTagBurst(x, y, color, isGood) {
      const count = isGood ? 16 : 10;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const speed = isGood ? 45 + Math.random() * 95 : 30 + Math.random() * 55;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (isGood ? 18 : 0),
          life: 0,
          maxLife: isGood ? 0.55 + Math.random() * 0.3 : 0.35 + Math.random() * 0.2,
          size: isGood ? 2.4 + Math.random() * 2.6 : 2 + Math.random() * 1.8,
          color
        });
      }
    }
    spawnGoldenSealCelebration(x, y) {
      this.targetGoldenGlow = 1;
      for (let i = 0; i < 48; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 55 + Math.random() * 195;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 30,
          life: 0,
          maxLife: 1 + Math.random() * 0.85,
          size: 2.5 + Math.random() * 4,
          color: i % 3 === 0 ? "#fff6d1" : "#f5c84c",
          goldSpark: true
        });
      }
    }
    step(dt) {
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      this.time += clampedDt;
      this.goldenGlowIntensity += (this.targetGoldenGlow - this.goldenGlowIntensity) * Math.min(1, clampedDt * 3.5);
      for (const m of this.motes) {
        m.x += (m.vx + Math.sin(this.time * 0.7 + m.phase) * 5) * clampedDt;
        m.y += m.vy * clampedDt;
        if (m.y < -12) {
          m.y = this.height + 12;
          m.x = Math.random() * this.width;
        }
        if (m.x < -12) m.x = this.width + 12;
        if (m.x > this.width + 12) m.x = -12;
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += clampedDt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.vx *= Math.pow(0.28, clampedDt);
        p.vy += (p.goldSpark ? 38 : 65) * clampedDt;
      }
    }
    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      if (this.goldenGlowIntensity > 0.01) {
        const grad = ctx.createRadialGradient(
          this.width * 0.72,
          this.height * 0.45,
          24,
          this.width * 0.72,
          this.height * 0.45,
          Math.max(this.width, this.height) * 0.65
        );
        grad.addColorStop(0, `rgba(245, 200, 76, ${0.18 * this.goldenGlowIntensity})`);
        grad.addColorStop(0.55, `rgba(245, 200, 76, ${0.06 * this.goldenGlowIntensity})`);
        grad.addColorStop(1, "rgba(245, 200, 76, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      for (const m of this.motes) {
        const twinkle = 0.65 + 0.35 * Math.sin(this.time * 1.9 + m.phase);
        const boost = this.goldenGlowIntensity > 0.1 ? 1.45 : 1;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 224, 150, ${Math.min(0.75, m.alpha * twinkle * boost)})`;
        ctx.fill();
      }
      if (this.activeLinks.length > 0) {
        for (const link of this.activeLinks) {
          const srcEl = document.querySelector(`[data-phrase-id="${link.phraseId}"]`);
          const dstEl = document.querySelector(`[data-slot-cat="${link.category}"]`);
          if (!srcEl || !dstEl) continue;
          const sRect = srcEl.getBoundingClientRect();
          const dRect = dstEl.getBoundingClientRect();
          if (sRect.width === 0 || dRect.width === 0) continue;
          const x1 = sRect.right - 4;
          const y1 = sRect.top + sRect.height * 0.5;
          const x2 = dRect.left + 4;
          const y2 = dRect.top + dRect.height * 0.5;
          const cx = (x1 + x2) * 0.5;
          const meta = CATEGORIES[link.category];
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.bezierCurveTo(cx, y1, cx, y2, x2, y2);
          ctx.strokeStyle = this.goldenGlowIntensity > 0.4 ? "rgba(245, 200, 76, 0.72)" : meta.glow;
          ctx.lineWidth = 2.2;
          ctx.shadowColor = this.goldenGlowIntensity > 0.4 ? "#f5c84c" : meta.color;
          ctx.shadowBlur = 10;
          ctx.setLineDash([6, 5]);
          ctx.lineDashOffset = -this.time * 24;
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = this.goldenGlowIntensity > 0.4 ? "#fff4cc" : meta.color;
          ctx.beginPath();
          ctx.arc(x1, y1, 3.2, 0, Math.PI * 2);
          ctx.arc(x2, y2, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      for (const p of this.particles) {
        const t = p.life / p.maxLife;
        const alpha = (1 - t) * (1 - t * 0.35);
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        if (p.goldSpark) {
          ctx.shadowColor = "#f5c84c";
          ctx.shadowBlur = 10;
          ctx.translate(p.x, p.y);
          ctx.rotate(this.time * 3 + p.size);
          const s = p.size * (1 - t * 0.35);
          ctx.beginPath();
          ctx.moveTo(0, -s * 1.4);
          ctx.lineTo(s * 0.4, -s * 0.4);
          ctx.lineTo(s * 1.4, 0);
          ctx.lineTo(s * 0.4, s * 0.4);
          ctx.lineTo(0, s * 1.4);
          ctx.lineTo(-s * 0.4, s * 0.4);
          ctx.lineTo(-s * 1.4, 0);
          ctx.lineTo(-s * 0.4, -s * 0.4);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 - t * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  };

  // src/main.ts
  var TAG_BUDGET = 8;
  var WRONG_CATEGORY_PENALTY = 12;
  var FILLER_PENALTY = 15;
  var MIN_PUBLISH_STRENGTH = 55;
  var STORAGE_KEY = "signal_in_the_margin_save_v1";
  var SignalInTheMarginGame = class {
    root;
    fx;
    audio;
    screen = "title";
    phase = "annotate";
    manuscriptIndex = 0;
    activeCategory = "claim";
    activeSlotCategory = "claim";
    placedTags = /* @__PURE__ */ new Map();
    tagHistory = [];
    linkedSlots = {};
    claimStrength = 100;
    score = 0;
    publishedIds = /* @__PURE__ */ new Set();
    bestScore = 0;
    feedbackText = "Select a luminous margin tab above, then click or tap high-signal phrases in the text.";
    feedbackTone = "info";
    shakingPhraseId = null;
    paused = false;
    rafId = 0;
    lastTs = 0;
    constructor(root, canvas) {
      this.root = root;
      this.fx = new ManuscriptFxCanvas(canvas);
      this.audio = new ManuscriptAudio();
      this.loadSavedProgress();
      this.bindGlobalEvents();
      this.registerWindowHandle();
      this.render();
      this.startLoop();
    }
    async loadSavedProgress() {
      try {
        const saved = await loadState(STORAGE_KEY, {
          publishedIds: [],
          bestScore: 0
        });
        if (saved && Array.isArray(saved.publishedIds)) {
          saved.publishedIds.forEach((id) => this.publishedIds.add(id));
        }
        if (saved && typeof saved.bestScore === "number") {
          this.bestScore = saved.bestScore;
        }
      } catch {
      }
    }
    persistProgress() {
      saveState(STORAGE_KEY, {
        publishedIds: Array.from(this.publishedIds),
        bestScore: this.bestScore
      }).catch(() => {
      });
    }
    get manuscript() {
      return MANUSCRIPTS[this.manuscriptIndex];
    }
    get tagsUsed() {
      return this.tagHistory.length;
    }
    get tagsRemaining() {
      return Math.max(0, TAG_BUDGET - this.tagsUsed);
    }
    getValidTagsByCategory(cat) {
      const list = [];
      for (const tag of this.placedTags.values()) {
        if (tag.isCorrect && tag.chosenCategory === cat) {
          list.push(tag);
        }
      }
      return list;
    }
    get validTagsCount() {
      let n = 0;
      for (const tag of this.placedTags.values()) {
        if (tag.isCorrect) n++;
      }
      return n;
    }
    get misappliedCount() {
      let n = 0;
      for (const tag of this.placedTags.values()) {
        if (!tag.isCorrect) n++;
      }
      return n;
    }
    get hasAllFourCategories() {
      return CATEGORY_ORDER.every((cat) => this.getValidTagsByCategory(cat).length > 0);
    }
    get linkedSlotsCount() {
      return CATEGORY_ORDER.filter((cat) => Boolean(this.linkedSlots[cat])).length;
    }
    findPhraseById(phraseId) {
      for (const para of this.manuscript.paragraphs) {
        for (const seg of para) {
          if (seg.id === phraseId) return seg;
        }
      }
      return null;
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playRustle();
      this.screen = "playing";
      this.phase = "annotate";
      this.render();
    }
    selectCategory(cat) {
      this.audio.unlockAndStartBgm();
      if (this.activeCategory !== cat) {
        this.activeCategory = cat;
        this.audio.playTab();
        this.render();
      }
    }
    tagPhrase(phraseId) {
      this.audio.unlockAndStartBgm();
      if (this.screen !== "playing" || this.phase !== "annotate") return false;
      if (this.tagsRemaining <= 0) return false;
      if (this.placedTags.has(phraseId)) return false;
      const seg = this.findPhraseById(phraseId);
      if (!seg || !seg.id) return false;
      const chosen = this.activeCategory;
      const expected = seg.expected ?? null;
      const isCorrect = expected !== null && expected === chosen;
      const penalty = isCorrect ? 0 : expected === null ? FILLER_PENALTY : WRONG_CATEGORY_PENALTY;
      if (penalty > 0) {
        this.claimStrength = Math.max(15, this.claimStrength - penalty);
      }
      const placed = {
        phraseId,
        chosenCategory: chosen,
        expectedCategory: expected,
        isCorrect,
        penalty,
        snippet: seg.snippet || seg.text
      };
      this.placedTags.set(phraseId, placed);
      this.tagHistory.push({ isCorrect });
      const el = document.querySelector(`[data-phrase-id="${phraseId}"]`);
      if (el) {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        this.fx.spawnTagBurst(cx, cy, isCorrect ? CATEGORIES[chosen].color : "#e04f5f", isCorrect);
      }
      if (isCorrect) {
        this.score += 125;
        this.audio.playTagGood();
        this.feedbackTone = "good";
        this.feedbackText = seg.signalNote || `Strong signal tagged under ${CATEGORIES[chosen].label}.`;
        this.shakingPhraseId = null;
        if (this.getValidTagsByCategory(chosen).length >= 2) {
          const nextMissing = CATEGORY_ORDER.find((c) => this.getValidTagsByCategory(c).length === 0);
          if (nextMissing) {
            this.activeCategory = nextMissing;
          }
        }
      } else {
        this.audio.playTagBad();
        this.feedbackTone = "bad";
        this.shakingPhraseId = phraseId;
        if (expected === null) {
          this.feedbackText = `${seg.fillerNote || "Low-signal filler."} (-${penalty}% Claim Strength)`;
        } else {
          this.feedbackText = `Misapplied tag: this is ${CATEGORIES[expected].label}, not ${CATEGORIES[chosen].label}. (-${penalty}% Claim Strength)`;
        }
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(18);
        }
      }
      if (this.tagsRemaining === 0) {
        if (this.hasAllFourCategories && this.claimStrength >= MIN_PUBLISH_STRENGTH) {
          this.phase = "link";
          this.activeSlotCategory = CATEGORY_ORDER.find((c) => !this.linkedSlots[c]) || "claim";
          this.feedbackTone = "info";
          this.feedbackText = "Tag budget complete! Link your 4 evidence categories into the Analytical Claim.";
          this.audio.playRustle();
        } else {
          this.phase = "weakened";
          this.feedbackTone = "bad";
          this.feedbackText = this.claimStrength < MIN_PUBLISH_STRENGTH ? "Too many misapplied tags weakened your analytical claim below publication standard." : "Tag budget exhausted without capturing all 4 close-reading signals.";
        }
      } else if (this.hasAllFourCategories && this.phase === "annotate") {
        if (isCorrect) {
          this.feedbackText = `${seg.signalNote || "Strong signal!"} All 4 lenses ready \u2014 draft your claim anytime or tag remaining signals.`;
        }
      }
      this.syncFxLinks();
      this.render();
      return isCorrect;
    }
    openLinker() {
      this.audio.unlockAndStartBgm();
      if (this.screen !== "playing") return;
      if (!this.hasAllFourCategories) return;
      this.phase = "link";
      this.activeSlotCategory = CATEGORY_ORDER.find((c) => !this.linkedSlots[c]) || "claim";
      this.audio.playRustle();
      this.feedbackTone = "info";
      this.feedbackText = "Click or tap your tagged evidence below to link each clause into the Analytical Claim.";
      this.syncFxLinks();
      this.render();
    }
    openAnnotate() {
      this.audio.unlockAndStartBgm();
      if (this.screen !== "playing" || this.phase === "published") return;
      if (this.tagsRemaining === 0 && !this.hasAllFourCategories) return;
      this.phase = "annotate";
      this.audio.playTab();
      this.syncFxLinks();
      this.render();
    }
    linkEvidence(phraseId) {
      this.audio.unlockAndStartBgm();
      if (this.screen !== "playing" || this.phase !== "link") return false;
      const tag = this.placedTags.get(phraseId);
      if (!tag || !tag.isCorrect) return false;
      const cat = tag.chosenCategory;
      this.linkedSlots[cat] = phraseId;
      this.audio.playSlotLink();
      const nextEmpty = CATEGORY_ORDER.find((c) => !this.linkedSlots[c]);
      if (nextEmpty) {
        this.activeSlotCategory = nextEmpty;
      } else {
        this.feedbackTone = "good";
        this.feedbackText = "All 4 evidence threads linked! Submit your analytical paragraph for publication.";
      }
      this.syncFxLinks();
      this.render();
      return true;
    }
    submitClaim() {
      this.audio.unlockAndStartBgm();
      if (this.screen !== "playing" || this.phase !== "link") return false;
      if (this.linkedSlotsCount < 4) return false;
      if (this.claimStrength < MIN_PUBLISH_STRENGTH) {
        this.phase = "weakened";
        this.audio.playTagBad();
        this.render();
        return false;
      }
      this.phase = "published";
      const bonus = Math.round(this.claimStrength * 5) + this.validTagsCount * 50;
      this.score += bonus;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
      }
      this.publishedIds.add(this.manuscript.id);
      this.persistProgress();
      this.audio.playGoldenSeal();
      this.feedbackTone = "good";
      this.feedbackText = "Publication-Ready! Your analytical claim has been stamped with the Golden Seal.";
      this.syncFxLinks();
      this.render();
      requestAnimationFrame(() => {
        const sealEl = document.querySelector(".seal-medallion-wrap") || document.querySelector(".margin-panel");
        if (sealEl) {
          const rect = sealEl.getBoundingClientRect();
          this.fx.spawnGoldenSealCelebration(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
        } else {
          this.fx.spawnGoldenSealCelebration(window.innerWidth * 0.72, window.innerHeight * 0.42);
        }
      });
      return true;
    }
    resetManuscript() {
      this.audio.unlockAndStartBgm();
      this.audio.playRustle();
      this.placedTags.clear();
      this.tagHistory = [];
      this.linkedSlots = {};
      this.claimStrength = 100;
      this.phase = "annotate";
      this.activeCategory = "claim";
      this.activeSlotCategory = "claim";
      this.shakingPhraseId = null;
      this.feedbackTone = "info";
      this.feedbackText = "Fresh margin ready. Tag high-signal phrases carefully within your 8-tag budget.";
      this.fx.setGoldenGlow(false);
      this.syncFxLinks();
      this.render();
    }
    nextManuscript() {
      this.manuscriptIndex = (this.manuscriptIndex + 1) % MANUSCRIPTS.length;
      this.resetManuscript();
    }
    syncFxLinks() {
      const links = [];
      if (this.phase === "link" || this.phase === "published") {
        for (const cat of CATEGORY_ORDER) {
          const pid = this.linkedSlots[cat];
          if (pid) {
            links.push({ phraseId: pid, category: cat });
          }
        }
      }
      this.fx.setLinks(links);
      this.fx.setGoldenGlow(this.phase === "published");
    }
    bindGlobalEvents() {
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        if (this.screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.startGame();
          }
          return;
        }
        if (e.key === "1") this.selectCategory("claim");
        else if (e.key === "2") this.selectCategory("shift");
        else if (e.key === "3") this.selectCategory("diction");
        else if (e.key === "4") this.selectCategory("question");
        else if (e.key.toLowerCase() === "m") {
          this.audio.toggleMute();
          this.render();
        } else if (e.key.toLowerCase() === "r") {
          this.resetManuscript();
        } else if (e.key === "Enter" && this.phase === "link" && this.linkedSlotsCount === 4) {
          this.submitClaim();
        }
      });
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        phase: this.phase,
        manuscriptIndex: this.manuscriptIndex,
        manuscriptId: this.manuscript.id,
        activeCategory: this.activeCategory,
        tagsRemaining: this.tagsRemaining,
        tagsUsed: this.tagsUsed,
        validTagsCount: this.validTagsCount,
        misappliedCount: this.misappliedCount,
        claimStrength: this.claimStrength,
        linkedSlotsCount: this.linkedSlotsCount,
        score: this.score,
        lives: this.tagsRemaining,
        publishedCount: this.publishedIds.size,
        player: {
          activeCategory: this.activeCategory,
          tagsRemaining: this.tagsRemaining,
          claimStrength: this.claimStrength
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      const handle = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.016));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.fx.step(dt);
          }
          self.fx.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startGame: () => self.startGame(),
        selectCategory: (cat) => self.selectCategory(cat),
        tagPhrase: (id) => self.tagPhrase(id),
        openLinker: () => self.openLinker(),
        linkEvidence: (id) => self.linkEvidence(id),
        submitClaim: () => self.submitClaim(),
        resetManuscript: () => self.resetManuscript(),
        nextManuscript: () => self.nextManuscript()
      };
      window.game = handle;
    }
    startLoop() {
      const tick = (ts) => {
        if (!this.lastTs) this.lastTs = ts;
        const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1e3));
        this.lastTs = ts;
        if (!this.paused) {
          this.fx.step(dt);
          this.fx.render();
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    renderBudgetPips() {
      let html = "";
      for (let i = 0; i < TAG_BUDGET; i++) {
        const entry = this.tagHistory[i];
        const cls = entry ? entry.isCorrect ? "budget-pip used-good" : "budget-pip used-bad" : "budget-pip";
        html += `<span class="${cls}" aria-hidden="true"></span>`;
      }
      return html;
    }
    wrapPhraseWords(text) {
      return text.split(/(\s+)/).map((part) => {
        if (!part) return "";
        if (/^\s+$/.test(part)) return part;
        return `<span class="pw">${this.escapeHtml(part)}</span>`;
      }).join("");
    }
    renderParagraphs() {
      return this.manuscript.paragraphs.map((para) => {
        const inner = para.map((seg) => {
          if (!seg.id) {
            return this.escapeHtml(seg.text);
          }
          const placed = this.placedTags.get(seg.id);
          const classes = ["phrase-span"];
          if (placed) {
            classes.push("tagged");
            if (placed.isCorrect) {
              classes.push(`tagged-${placed.chosenCategory}`);
            } else {
              classes.push("tagged-bad");
            }
          }
          if (this.shakingPhraseId === seg.id) {
            classes.push("shake-bad");
          }
          const isLinked = Object.values(this.linkedSlots).includes(seg.id);
          if (isLinked) {
            classes.push("linked-pulse");
          }
          return `<span class="${classes.join(" ")}" data-phrase-id="${seg.id}">${this.wrapPhraseWords(seg.text)}</span>`;
        }).join("");
        return `<p class="manuscript-p">${inner}</p>`;
      }).join("");
    }
    renderMarginBody() {
      if (this.phase === "published") {
        const grade = this.claimStrength >= 95 ? "Summa Cum Laude" : this.claimStrength >= 80 ? "Magna Cum Laude" : "Editorial Approval";
        const assembled = this.manuscript.claimTemplate.map((part) => {
          if (part.type === "text") return this.escapeHtml(part.text || "");
          const cat = part.category;
          const pid = this.linkedSlots[cat];
          const tag = pid ? this.placedTags.get(pid) : null;
          return `<span class="claim-slot filled" data-cat="${cat}" data-slot-cat="${cat}">${this.escapeHtml(tag?.snippet || "")}</span>`;
        }).join("");
        return `
        <div class="seal-card">
          <div class="seal-medallion-wrap">
            <img class="seal-medallion" src="assets/golden_seal.png" alt="Publication-Ready Golden Seal">
          </div>
          <span class="seal-ribbon">Publication-Ready</span>
          <h3 class="seal-headline">${grade}</h3>
          <div class="seal-stats">
            <div class="seal-stat">
              <div class="seal-stat-val">${this.claimStrength}%</div>
              <div class="seal-stat-lbl">Strength</div>
            </div>
            <div class="seal-stat">
              <div class="seal-stat-val">${this.validTagsCount}/${this.tagsUsed}</div>
              <div class="seal-stat-lbl">Signal</div>
            </div>
            <div class="seal-stat">
              <div class="seal-stat-val">${this.score}</div>
              <div class="seal-stat-lbl">Score</div>
            </div>
          </div>
        </div>
        <div class="claim-draft-box">${assembled}</div>
      `;
      }
      if (this.phase === "weakened") {
        return `
        <div class="seal-card">
          <span class="seal-ribbon" style="background: linear-gradient(90deg,#991b1b,#e04f5f,#991b1b); color: #fff;">Draft Weakened</span>
          <h3 class="seal-headline" style="color: #fda4af;">Not Yet Publication-Ready</h3>
          <p class="lens-card-desc" style="text-align:center;">
            ${this.claimStrength < MIN_PUBLISH_STRENGTH ? `Misapplied tags dropped Claim Strength to ${this.claimStrength}% (minimum ${MIN_PUBLISH_STRENGTH}% required).` : `You ran out of your 8-tag budget before capturing at least one signal in all 4 lenses.`}
          </p>
          <div class="seal-stats">
            <div class="seal-stat">
              <div class="seal-stat-val">${this.claimStrength}%</div>
              <div class="seal-stat-lbl">Strength</div>
            </div>
            <div class="seal-stat">
              <div class="seal-stat-val">${this.validTagsCount}</div>
              <div class="seal-stat-lbl">Valid</div>
            </div>
            <div class="seal-stat">
              <div class="seal-stat-val">${this.misappliedCount}</div>
              <div class="seal-stat-lbl">Misapplied</div>
            </div>
          </div>
        </div>
      `;
      }
      if (this.phase === "link") {
        const templateHtml = this.manuscript.claimTemplate.map((part) => {
          if (part.type === "text") return this.escapeHtml(part.text || "");
          const cat = part.category;
          const pid = this.linkedSlots[cat];
          const tag = pid ? this.placedTags.get(pid) : null;
          const isActive = this.activeSlotCategory === cat;
          const cls = ["claim-slot"];
          if (tag) cls.push("filled");
          if (isActive) cls.push("active-slot");
          return `<button type="button" class="${cls.join(" ")}" data-cat="${cat}" data-slot-cat="${cat}" data-select-slot="${cat}">${this.escapeHtml(tag ? tag.snippet : part.placeholder || `[ ${CATEGORIES[cat].shortLabel} ]`)}</button>`;
        }).join("");
        const activeCat = this.activeSlotCategory;
        const matchingTags = this.getValidTagsByCategory(activeCat);
        const allValid = CATEGORY_ORDER.flatMap((c) => this.getValidTagsByCategory(c));
        const trayHtml = (matchingTags.length > 0 ? matchingTags : allValid).map((t) => {
          const isLinked = this.linkedSlots[t.chosenCategory] === t.phraseId;
          const meta = CATEGORIES[t.chosenCategory];
          const formattedSnippet = t.snippet.startsWith("\u201C") ? t.snippet : `\u201C${t.snippet}\u201D`;
          return `
            <button type="button" class="ev-chip selectable ${isLinked ? "linked" : ""}" data-link-phrase="${t.phraseId}">
              <span>${this.escapeHtml(formattedSnippet)}</span>
              <span class="ev-chip-badge" style="background:${meta.color}; color:#1d1510;">${isLinked ? "Linked" : `Link ${meta.shortLabel}`}</span>
            </button>
          `;
        }).join("");
        return `
        <div class="claim-draft-box">${templateHtml}</div>
        <div class="linker-tray-title">Tagged Evidence \u2014 ${CATEGORIES[activeCat].label} (tap to link)</div>
        <div class="linker-tray">${trayHtml}</div>
      `;
      }
      const activeMeta = CATEGORIES[this.activeCategory];
      const groupsHtml = CATEGORY_ORDER.map((cat) => {
        const meta = CATEGORIES[cat];
        const items = this.getValidTagsByCategory(cat);
        const chips = items.length === 0 ? `<div class="ev-empty">No ${meta.shortLabel.toLowerCase()} tagged yet</div>` : items.map((t) => {
          const formattedSnippet = t.snippet.startsWith("\u201C") ? t.snippet : `\u201C${t.snippet}\u201D`;
          return `
              <div class="ev-chip">
                <span>${this.escapeHtml(formattedSnippet)}</span>
              </div>
            `;
        }).join("");
        return `
        <div class="ev-group" data-cat="${cat}">
          <div class="ev-group-head">
            <span>${meta.label}</span>
            <span>${items.length} / 2</span>
          </div>
          <div class="ev-chip-list">${chips}</div>
        </div>
      `;
      }).join("");
      return `
      <div class="lens-card" data-cat="${activeMeta.id}">
        <div class="lens-card-title">Active Lens [${activeMeta.hotkey}]: ${activeMeta.label}</div>
        <p class="lens-card-desc">${activeMeta.guide}</p>
      </div>
      <div class="evidence-groups">${groupsHtml}</div>
    `;
    }
    renderMarginFooter() {
      if (this.phase === "published") {
        return `
        <button type="button" class="secondary-cta" data-action="reset">Replay</button>
        <button type="button" class="primary-cta" data-action="next">Next Manuscript \u2192</button>
      `;
      }
      if (this.phase === "weakened") {
        return `
        <button type="button" class="primary-cta" data-action="reset">Revise Manuscript</button>
      `;
      }
      if (this.phase === "link") {
        const ready = this.linkedSlotsCount === 4;
        return `
        <button type="button" class="primary-cta" data-action="submit" ${ready ? "" : "disabled"}>
          ${ready ? "Stamp & Submit Claim" : `Link Evidence (${this.linkedSlotsCount} / 4)`}
        </button>
      `;
      }
      const canLink = this.hasAllFourCategories;
      return `
      <button type="button" class="primary-cta" data-action="open-linker" ${canLink ? "" : "disabled"}>
        ${canLink ? "Draft Analytical Claim \u2192" : "Tag 1+ Signal in All 4 Lenses"}
      </button>
    `;
    }
    renderTitleOverlay() {
      if (this.screen !== "title") return "";
      const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      const swatches = CATEGORY_ORDER.map((cat) => {
        const meta = CATEGORIES[cat];
        return `
        <div class="swatch-pill">
          <span class="swatch-dot" style="background:${meta.color}; box-shadow: 0 0 8px ${meta.glow};"></span>
          <span>${meta.label}</span>
        </div>
      `;
      }).join("");
      return `
      <div class="title-overlay" id="title-overlay">
        <div class="title-folio">
          <img class="title-emblem" src="assets/quill_emblem.png" alt="Fountain Pen Nib">
          <div class="title-kicker">Digital Seminar Close-Reading</div>
          <h1 class="title-heading">Signal in the Margin</h1>
          <p class="title-subtitle">
            Curate 8 high-signal annotations across a dense 250-word manuscript, avoid low-signal filler, and link your evidence into a publication-ready claim.
          </p>
          <div class="title-swatches">${swatches}</div>
          <button type="button" class="primary-cta title-start-btn" data-action="start">Open Manuscript</button>
          <p class="title-hint">${isCoarse ? "Tap a color tab, then tap phrases in the manuscript" : "Click tabs (or press 1\u20134) to switch lenses \u2022 8-tag budget"}</p>
        </div>
      </div>
    `;
    }
    render() {
      if (this.screen === "title") {
        this.root.innerHTML = this.renderTitleOverlay();
        this.attachDomListeners();
        return;
      }
      const strengthCls = this.claimStrength < MIN_PUBLISH_STRENGTH ? "strength-bar-fill danger" : this.claimStrength < 80 ? "strength-bar-fill warn" : "strength-bar-fill";
      const tabsHtml = CATEGORY_ORDER.map((cat) => {
        const meta = CATEGORIES[cat];
        const count = this.getValidTagsByCategory(cat).length;
        const active = this.activeCategory === cat ? "active" : "";
        return `
        <button type="button" class="cat-tab ${active}" data-cat="${cat}" data-select-cat="${cat}">
          <span class="tab-dot"></span>
          <span class="tab-label">${meta.label}</span>
          <span class="tab-count">${count}/2</span>
        </button>
      `;
      }).join("");
      const publishedCls = this.phase === "published" ? "published-glow" : "";
      this.root.innerHTML = `
      <header class="hud-bar">
        <div class="hud-brand">
          <img class="hud-pen-icon" src="assets/quill_emblem.png" alt="">
          <div class="hud-title-group">
            <span class="hud-game-title">Signal in the Margin</span>
            <span class="hud-manuscript-name">${this.manuscript.roman}: ${this.escapeHtml(this.manuscript.title)}</span>
          </div>
        </div>
        <div class="hud-meters">
          <div class="meter-block" title="Remaining annotation tags out of 8">
            <span class="meter-label">Budget</span>
            <div class="budget-pips">${this.renderBudgetPips()}</div>
            <span class="budget-count">${this.tagsRemaining}/${TAG_BUDGET}</span>
          </div>
          <div class="meter-block" title="Claim Strength permanently drops on misapplied tags">
            <span class="meter-label">Strength</span>
            <div class="strength-bar-wrap">
              <div class="${strengthCls}" style="width: ${this.claimStrength}%;"></div>
            </div>
            <span class="strength-val">${this.claimStrength}%</span>
          </div>
        </div>
        <div class="hud-actions">
          <button type="button" class="hud-btn" data-action="cycle-ms" title="Switch Manuscript">${this.manuscriptIndex + 1}/${MANUSCRIPTS.length}</button>
          <button type="button" class="hud-btn" data-action="reset" title="Reset Manuscript">Reset</button>
          <button type="button" class="hud-btn" data-action="mute" title="Toggle Audio">${this.audio.isMuted() ? "Muted" : "Sound"}</button>
        </div>
      </header>

      <main class="desk-workspace">
        <section class="manuscript-column">
          <div class="category-tabs" role="tablist" aria-label="Close-Reading Lenses">
            ${tabsHtml}
          </div>
          <article class="parchment-sheet ${publishedCls}">
            <div class="parchment-header">
              <h2 class="parchment-title">${this.escapeHtml(this.manuscript.title)}</h2>
              <span class="parchment-meta">${this.escapeHtml(this.manuscript.authorNote)}</span>
            </div>
            <div class="parchment-body">
              ${this.renderParagraphs()}
            </div>
            <div class="parchment-footer">
              <span class="feedback-toast ${this.feedbackTone}">${this.escapeHtml(this.feedbackText)}</span>
            </div>
          </article>
        </section>

        <aside class="margin-panel ${publishedCls}">
          <div class="margin-header">
            <div class="margin-mode-tabs">
              <button type="button" class="mode-pill ${this.phase === "annotate" ? "active" : ""}" data-action="open-annotate" ${this.phase === "published" ? "disabled" : ""}>Margin Notes</button>
              <button type="button" class="mode-pill ${this.phase === "link" || this.phase === "published" ? "active" : ""} ${this.phase === "annotate" && this.hasAllFourCategories ? "ready-pulse" : ""}" data-action="open-linker" ${this.hasAllFourCategories ? "" : "disabled"}>Claim Linker</button>
            </div>
          </div>
          <div class="margin-body">
            ${this.renderMarginBody()}
          </div>
          <div class="margin-footer">
            ${this.renderMarginFooter()}
          </div>
        </aside>
      </main>

      ${this.renderTitleOverlay()}
    `;
      this.attachDomListeners();
    }
    attachDomListeners() {
      this.root.querySelectorAll("[data-select-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cat = btn.dataset.selectCat;
          if (cat) this.selectCategory(cat);
        });
      });
      this.root.querySelectorAll("[data-phrase-id]").forEach((span) => {
        span.addEventListener("click", () => {
          const pid = span.dataset.phraseId;
          if (pid) this.tagPhrase(pid);
        });
        span.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            const pid = span.dataset.phraseId;
            if (pid) this.tagPhrase(pid);
          }
        });
      });
      this.root.querySelectorAll("[data-select-slot]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cat = btn.dataset.selectSlot;
          if (cat && this.phase === "link") {
            this.activeSlotCategory = cat;
            this.audio.playTab();
            this.render();
          }
        });
      });
      this.root.querySelectorAll("[data-link-phrase]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const pid = btn.dataset.linkPhrase;
          if (pid) this.linkEvidence(pid);
        });
      });
      this.root.querySelectorAll("[data-action]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const action = btn.dataset.action;
          if (action === "start") this.startGame();
          else if (action === "open-linker") this.openLinker();
          else if (action === "open-annotate") this.openAnnotate();
          else if (action === "submit") this.submitClaim();
          else if (action === "reset") this.resetManuscript();
          else if (action === "next" || action === "cycle-ms") this.nextManuscript();
          else if (action === "mute") {
            this.audio.unlockAndStartBgm();
            this.audio.toggleMute();
            this.render();
          }
        });
      });
    }
  };
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    const root = document.getElementById("app");
    const canvas = document.getElementById("fx-canvas");
    if (!root || !canvas) return;
    new SignalInTheMarginGame(root, canvas);
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbWFudXNjcmlwdHMudHMiLCAiLi4vc3JjL2Z4Q2FudmFzLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9zZW1pbmFyLm1wMycsXG4gIHRhYjogJ2Fzc2V0cy9hdWRpby9zZnhfdGFiX3NlbGVjdC53YXYnLFxuICBydXN0bGU6ICdhc3NldHMvYXVkaW8vc2Z4X3BhcGVyX3J1c3RsZS53YXYnLFxuICB0YWdHb29kOiAnYXNzZXRzL2F1ZGlvL3NmeF90YWdfZ29vZC53YXYnLFxuICB0YWdCYWQ6ICdhc3NldHMvYXVkaW8vc2Z4X3RhZ19iYWQud2F2JyxcbiAgc2xvdExpbms6ICdhc3NldHMvYXVkaW8vc2Z4X3Nsb3RfbGluay53YXYnLFxuICBnb2xkZW5TZWFsOiAnYXNzZXRzL2F1ZGlvL3NmeF9nb2xkZW5fc2VhbC53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIE1hbnVzY3JpcHRBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkaW5nUHJvbWlzZTogUHJvbWlzZTx2b2lkPiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzaWduYWxfbWFyZ2luX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGluZ1Byb21pc2UpIHtcbiAgICAgIHRoaXMubG9hZGluZ1Byb21pc2UgPSB0aGlzLmF1ZGlvXG4gICAgICAgIC5sb2FkKFRSQUNLUylcbiAgICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHtcbiAgICAgICAgICAvLyBHcmFjZWZ1bCBmYWxsYmFjayBpZiBhdWRpbyBkZWNvZGUgZmFpbHMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5sb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5VGFiKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RhYicsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVJ1c3RsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdydXN0bGUnLCB7IHZvbHVtZTogMC41LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVRhZ0dvb2QoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndGFnR29vZCcsIHsgdm9sdW1lOiAwLjcyLCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVRhZ0JhZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0YWdCYWQnLCB7IHZvbHVtZTogMC43NSwgaml0dGVyOiAwLjAyIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlTbG90TGluaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzbG90TGluaycsIHsgdm9sdW1lOiAwLjcyLCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUdvbGRlblNlYWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZ29sZGVuU2VhbCcsIHsgdm9sdW1lOiAwLjg4LCBtaW5HYXBNczogMjAwIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDYXRlZ29yeU1ldGEsIE1hbnVzY3JpcHREZWYsIFRhZ0NhdGVnb3J5IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDQVRFR09SWV9PUkRFUjogVGFnQ2F0ZWdvcnlbXSA9IFsnY2xhaW0nLCAnc2hpZnQnLCAnZGljdGlvbicsICdxdWVzdGlvbiddO1xuXG5leHBvcnQgY29uc3QgQ0FURUdPUklFUzogUmVjb3JkPFRhZ0NhdGVnb3J5LCBDYXRlZ29yeU1ldGE+ID0ge1xuICBjbGFpbToge1xuICAgIGlkOiAnY2xhaW0nLFxuICAgIGxhYmVsOiAnQ2VudHJhbCBDbGFpbXMnLFxuICAgIHNob3J0TGFiZWw6ICdDbGFpbScsXG4gICAgaG90a2V5OiAnMScsXG4gICAgY29sb3I6ICcjZjZiOTNiJyxcbiAgICBnbG93OiAncmdiYSgyNDUsIDE4MywgNTksIDAuNjUpJyxcbiAgICBndWlkZTogJ1RhZyBjb3JlIHRoZXNpcyBhc3NlcnRpb25zIHRoYXQgZGVmaW5lIHRoZSBhdXRob3JcdTIwMTlzIG92ZXJhcmNoaW5nIGFyZ3VtZW50LicsXG4gIH0sXG4gIHNoaWZ0OiB7XG4gICAgaWQ6ICdzaGlmdCcsXG4gICAgbGFiZWw6ICdTdHJ1Y3R1cmFsIFNoaWZ0cycsXG4gICAgc2hvcnRMYWJlbDogJ1NoaWZ0JyxcbiAgICBob3RrZXk6ICcyJyxcbiAgICBjb2xvcjogJyMyZGQ0YmYnLFxuICAgIGdsb3c6ICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMC42NSknLFxuICAgIGd1aWRlOiAnVGFnIHBpdm90cywgY29uY2Vzc2lvbnMsIG9yIHRvbmFsIHR1cm5zIChcIllldC4uLlwiLCBcIkhvd2V2ZXIuLi5cIiwgXCJTdGlsbC4uLlwiKSB0aGF0IHJlZGlyZWN0IHRoZSBsb2dpYy4nLFxuICB9LFxuICBkaWN0aW9uOiB7XG4gICAgaWQ6ICdkaWN0aW9uJyxcbiAgICBsYWJlbDogJ0xvYWRlZCBEaWN0aW9uJyxcbiAgICBzaG9ydExhYmVsOiAnRGljdGlvbicsXG4gICAgaG90a2V5OiAnMycsXG4gICAgY29sb3I6ICcjZmI3MTg1JyxcbiAgICBnbG93OiAncmdiYSgyNDQsIDYzLCA5NCwgMC42NSknLFxuICAgIGd1aWRlOiAnVGFnIGVtb3Rpb25hbGx5IGNoYXJnZWQgbWV0YXBob3JzIG9yIHZpdmlkIHdvcmQgY2hvaWNlcyB0aGF0IHRpbHQgdGhlIHJlYWRlclx1MjAxOXMganVkZ21lbnQuJyxcbiAgfSxcbiAgcXVlc3Rpb246IHtcbiAgICBpZDogJ3F1ZXN0aW9uJyxcbiAgICBsYWJlbDogJ1VuYW5zd2VyZWQgUXVlc3Rpb25zJyxcbiAgICBzaG9ydExhYmVsOiAnUXVlc3Rpb24nLFxuICAgIGhvdGtleTogJzQnLFxuICAgIGNvbG9yOiAnI2E3OGJmYScsXG4gICAgZ2xvdzogJ3JnYmEoMTY3LCAxMzksIDI1MCwgMC42NSknLFxuICAgIGd1aWRlOiAnVGFnIHByb2JpbmcgaW5xdWlyaWVzIG9yIHVucmVzb2x2ZWQgdGVuc2lvbnMgbGVmdCBvcGVuIGZvciB0aGUgcmVhZGVyIHRvIHJlY2tvbiB3aXRoLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgTUFOVVNDUklQVFM6IE1hbnVzY3JpcHREZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnYXJjaGl0ZWN0dXJlLW9mLXNpbGVuY2UnLFxuICAgIHJvbWFuOiAnTWFudXNjcmlwdCBJJyxcbiAgICB0aXRsZTogJ1RoZSBBcmNoaXRlY3R1cmUgb2YgU2lsZW5jZScsXG4gICAgc3VidGl0bGU6ICdFeHBvc2l0b3J5IEVzc2F5IFx1MjAxNCBVcmJhbiBBY291c3RpYyBEZXNpZ24nLFxuICAgIGF1dGhvck5vdGU6ICcyNTIgd29yZHMgXHUyMDIyIDggSGlnaC1TaWduYWwgVGFyZ2V0cycsXG4gICAgd29yZENvdW50OiAyNTIsXG4gICAgcGFyYWdyYXBoczogW1xuICAgICAgW1xuICAgICAgICB7IHRleHQ6ICdXYWxrIHRocm91Z2ggJyB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtMV9mMScsXG4gICAgICAgICAgdGV4dDogJ2FueSBuZXdseSByZW5vdmF0ZWQgdHJhbnNpdCBoYWxsIGF0IG5vb24nLFxuICAgICAgICAgIGV4cGVjdGVkOiBudWxsLFxuICAgICAgICAgIGZpbGxlck5vdGU6ICdTZXR0aW5nIGRldGFpbCBcdTIwMTQgZGVzY3JpcHRpdmUgc2NlbmUtc2V0dGluZyByYXRoZXIgdGhhbiBhbiBhbmFseXRpY2FsIGFuY2hvci4nLFxuICAgICAgICB9LFxuICAgICAgICB7IHRleHQ6ICcgYW5kIHlvdSB3aWxsIG5vdGljZSBhbiBlZXJpZSBwYXJhZG94OiB0aG91Z2ggdGhlIGZsb29ycyBhcmUgYWNvdXN0aWMgdGlsZSBhbmQgdGhlIGdsYXNzIGlzIHRyaXBsZS1wYW5lZCwgdGhlIHJvb20gaXMgbmV2ZXIgdHJ1bHkgcXVpZXQuICcgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnbTFfYzEnLFxuICAgICAgICAgIHRleHQ6ICdDb250ZW1wb3JhcnkgY2l2aWMgYXJjaGl0ZWN0dXJlIG5vIGxvbmdlciB0cmVhdHMgc2lsZW5jZSBhcyBhIHB1YmxpYyBjb21tb25zLCBidXQgYXMgYSBkZWZlY3QgdG8gYmUgbWFza2VkIGJ5IGN1cmF0ZWQgbm9pc2UuJyxcbiAgICAgICAgICBleHBlY3RlZDogJ2NsYWltJyxcbiAgICAgICAgICBzbmlwcGV0OiAnY2l2aWMgYXJjaGl0ZWN0dXJlIHRyZWF0cyBzaWxlbmNlIGFzIGEgZGVmZWN0IHRvIGJlIG1hc2tlZCcsXG4gICAgICAgICAgc2lnbmFsTm90ZTogJ0NlbnRyYWwgQ2xhaW0gXHUyMDE0IGVzdGFibGlzaGVzIHRoZSBlc3NheVx1MjAxOXMgY29udHJvbGxpbmcgdGhlc2lzLicsXG4gICAgICAgIH0sXG4gICAgICAgIHsgdGV4dDogJyBPdmVyaGVhZCBzcGVha2VycyBtaXN0IHRoZSBjb25jb3Vyc2Ugd2l0aCAnIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ20xX2QxJyxcbiAgICAgICAgICB0ZXh0OiAnYW5lc3RoZXRpemluZyBhbWJpZW50IGxvb3BzIGVuZ2luZWVyZWQgdG8ga2VlcCBjb21tdXRlcnMgZG9jaWxlJyxcbiAgICAgICAgICBleHBlY3RlZDogJ2RpY3Rpb24nLFxuICAgICAgICAgIHNuaXBwZXQ6ICdcdTIwMUNhbmVzdGhldGl6aW5nIGFtYmllbnQgbG9vcHNcdTIwMUQgdGhhdCBrZWVwIGNvbW11dGVycyBcdTIwMUNkb2NpbGVcdTIwMUQnLFxuICAgICAgICAgIHNpZ25hbE5vdGU6ICdMb2FkZWQgRGljdGlvbiBcdTIwMTQgY2xpbmljYWwgaW1hZ2VyeSBmcmFtZXMgYmFja2dyb3VuZCBtdXNpYyBhcyBxdWlldCBjb250cm9sLicsXG4gICAgICAgIH0sXG4gICAgICAgIHsgdGV4dDogJyB3aGlsZSB0aGV5IHdhaXQgZm9yIHJlZ2lvbmFsIHRyYWlucy4nIH0sXG4gICAgICBdLFxuICAgICAgW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtMV9zMScsXG4gICAgICAgICAgdGV4dDogJ1lldCB0aGlzIGFjb3VzdGljIHNtb290aGluZyBkaWQgbm90IGJlZ2luIHdpdGggbWFsaWNpb3VzIGludGVudDsnLFxuICAgICAgICAgIGV4cGVjdGVkOiAnc2hpZnQnLFxuICAgICAgICAgIHNuaXBwZXQ6ICdjb25jZWRlcyB0aGUgc21vb3RoaW5nIGRpZCBub3QgYmVnaW4gd2l0aCBtYWxpY2lvdXMgaW50ZW50JyxcbiAgICAgICAgICBzaWduYWxOb3RlOiAnU3RydWN0dXJhbCBTaGlmdCBcdTIwMTQgcGl2b3RzIGZyb20gY3JpdGlxdWUgdG8gaGlzdG9yaWNhbCBjb25jZXNzaW9uLicsXG4gICAgICAgIH0sXG4gICAgICAgIHsgdGV4dDogJyBlYXJseSBwbGFubmVycyBnZW51aW5lbHkgZmVhcmVkIHRoZSBob2xsb3cgZWNobyBvZiBjb25jcmV0ZSB2YXVsdHMuICcgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnbTFfZjInLFxuICAgICAgICAgIHRleHQ6ICdEdXJpbmcgdGhlIGxhdGUgdHdlbnRpZXRoIGNlbnR1cnksIG11bmljaXBhbCBib2FyZHMgaGlyZWQgc291bmQgY29uc3VsdGFudHMnLFxuICAgICAgICAgIGV4cGVjdGVkOiBudWxsLFxuICAgICAgICAgIGZpbGxlck5vdGU6ICdIaXN0b3JpY2FsIGNvbnRleHQgXHUyMDE0IG5ldXRyYWwgYmFja2dyb3VuZCBmYWN0IHdpdGhvdXQgYXJndW1lbnRhdGl2ZSB3ZWlnaHQuJyxcbiAgICAgICAgfSxcbiAgICAgICAgeyB0ZXh0OiAnIHRvIHNvZnRlbiBoYXJzaCByZXZlcmJlcmF0aW9uIGluIGxpYnJhcmllcyBhbmQgd2FpdGluZyByb29tcy4gJyB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtMV9zMicsXG4gICAgICAgICAgdGV4dDogJ0hvd2V2ZXIsIHdoYXQgc3RhcnRlZCBhcyBtZXJjeSBmb3IgdGlyZWQgZWFycyBncmFkdWFsbHkgaGFyZGVuZWQgaW50byBhIGNvbW1lcmNpYWwgcmVmbGV4LCcsXG4gICAgICAgICAgZXhwZWN0ZWQ6ICdzaGlmdCcsXG4gICAgICAgICAgc25pcHBldDogJ3Bpdm90cyBmcm9tIFx1MjAxQ21lcmN5IGZvciB0aXJlZCBlYXJzXHUyMDFEIHRvIGEgXHUyMDFDY29tbWVyY2lhbCByZWZsZXhcdTIwMUQnLFxuICAgICAgICAgIHNpZ25hbE5vdGU6ICdTdHJ1Y3R1cmFsIFNoaWZ0IFx1MjAxNCBzaGFycCByZXZlcnNhbCB0dXJuaW5nIGNvbmNlc3Npb24gYmFjayBpbnRvIGluZGljdG1lbnQuJyxcbiAgICAgICAgfSxcbiAgICAgICAgeyB0ZXh0OiAnIHR1cm5pbmcgZXZlcnkgdW5zY3JpcHRlZCBwYXVzZSBpbnRvIGFuIG9wcG9ydHVuaXR5IHRvIG51ZGdlIGF0dGVudGlvbi4gJyB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtMV9kMicsXG4gICAgICAgICAgdGV4dDogJ1dlIGhhdmUgcGF2ZWQgb3ZlciB0aGUgbGFzdCBhY291c3RpYyBzYW5jdHVhcmllcyB3aXRoIHZlbHZldC1saW5lZCBzdGF0aWMnLFxuICAgICAgICAgIGV4cGVjdGVkOiAnZGljdGlvbicsXG4gICAgICAgICAgc25pcHBldDogJ1x1MjAxQ3BhdmVkIG92ZXJcdTIwMUQgc2FuY3R1YXJpZXMgd2l0aCBcdTIwMUN2ZWx2ZXQtbGluZWQgc3RhdGljXHUyMDFEJyxcbiAgICAgICAgICBzaWduYWxOb3RlOiAnTG9hZGVkIERpY3Rpb24gXHUyMDE0IHZpdmlkIG1ldGFwaG9yIGNhc3RzIGNvbWZvcnQgYXMgZXJhc3VyZSBvZiByZWZ1Z2UuJyxcbiAgICAgICAgfSxcbiAgICAgICAgeyB0ZXh0OiAnIHNvIHRob3JvdWdoIHRoYXQgdW5tZWRpYXRlZCBzdGlsbG5lc3Mgbm93IGZlZWxzIGxpa2UgYSBtYWxmdW5jdGlvbi4nIH0sXG4gICAgICBdLFxuICAgICAgW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtMV9mMycsXG4gICAgICAgICAgdGV4dDogJ0EgaGFuZGZ1bCBvZiBjaXZpYyBkZXNpZ25lcnMgaW4gbm9ydGhlcm4gRXVyb3BlJyxcbiAgICAgICAgICBleHBlY3RlZDogbnVsbCxcbiAgICAgICAgICBmaWxsZXJOb3RlOiAnTWlub3IgYXR0cmlidXRpb24gXHUyMDE0IHBlcmlwaGVyYWwgZGV0YWlsIHJhdGhlciB0aGFuIGNvcmUgdGVuc2lvbi4nLFxuICAgICAgICB9LFxuICAgICAgICB7IHRleHQ6ICcgaGF2ZSBiZWd1biByZXN0b3JpbmcgdW5hbXBsaWZpZWQgY291cnR5YXJkcyB3aGVyZSBmb290c3RlcHMgYW5kIHJhaW4gcmVtYWluIGF1ZGlibGUuICcgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnbTFfYzInLFxuICAgICAgICAgIHRleHQ6ICdSZWNsYWltaW5nIHNoYXJlZCBxdWlldCBpcyB0aGVyZWZvcmUgbm90IG5vc3RhbGdpYyBtaW5pbWFsaXNtLCBidXQgYW4gZXNzZW50aWFsIGRlZmVuc2Ugb2YgdW5odXJyaWVkIHB1YmxpYyB0aG91Z2h0LicsXG4gICAgICAgICAgZXhwZWN0ZWQ6ICdjbGFpbScsXG4gICAgICAgICAgc25pcHBldDogJ3JlY2xhaW1pbmcgc2hhcmVkIHF1aWV0IGRlZmVuZHMgdW5odXJyaWVkIHB1YmxpYyB0aG91Z2h0JyxcbiAgICAgICAgICBzaWduYWxOb3RlOiAnQ2VudHJhbCBDbGFpbSBcdTIwMTQgc2hhcnBlbnMgYW5kIGVsZXZhdGVzIHRoZSB0aGVzaXMgdG8gYSBjaXZpYyBpbXBlcmF0aXZlLicsXG4gICAgICAgIH0sXG4gICAgICAgIHsgdGV4dDogJyBTdGlsbCwgJyB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtMV9xMScsXG4gICAgICAgICAgdGV4dDogJ2NhbiBhIGdlbmVyYXRpb24gcmFpc2VkIG9uIGNvbnN0YW50IGF1ZGlvIGJ1ZmZlcnMgZXZlbiB0b2xlcmF0ZSB0aGUgc3VkZGVuIHdlaWdodCBvZiBhbiB1bmN1cmF0ZWQgcm9vbT8nLFxuICAgICAgICAgIGV4cGVjdGVkOiAncXVlc3Rpb24nLFxuICAgICAgICAgIHNuaXBwZXQ6ICd3aGV0aGVyIGEgZ2VuZXJhdGlvbiByYWlzZWQgb24gYXVkaW8gYnVmZmVycyBjYW4gdG9sZXJhdGUgYW4gdW5jdXJhdGVkIHJvb20nLFxuICAgICAgICAgIHNpZ25hbE5vdGU6ICdVbmFuc3dlcmVkIFF1ZXN0aW9uIFx1MjAxNCBjaGFsbGVuZ2VzIHRoZSBmZWFzaWJpbGl0eSBvZiB0aGUgcHJvcG9zZWQgcmVtZWR5LicsXG4gICAgICAgIH0sXG4gICAgICAgIHsgdGV4dDogJyAnIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ20xX2Y0JyxcbiAgICAgICAgICB0ZXh0OiAnQXJjaGl0ZWN0dXJhbCBqb3VybmFscyBkZWJhdGUgdGhlIGJ1ZGdldCBmb3Igc3RvbmUgY291cnR5YXJkcyBlYWNoIHNwcmluZywnLFxuICAgICAgICAgIGV4cGVjdGVkOiBudWxsLFxuICAgICAgICAgIGZpbGxlck5vdGU6ICdQcm9jZWR1cmFsIGZpbGxlciBcdTIwMTQgbWlub3IgaW5zdGl0dXRpb25hbCBkZXRhaWwuJyxcbiAgICAgICAgfSxcbiAgICAgICAgeyB0ZXh0OiAnICcgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnbTFfcTInLFxuICAgICAgICAgIHRleHQ6ICdhbmQgaWYgcHVibGljIHF1aWV0IHJldHVybnMsIHdobyBnZXRzIHRvIGRlY2lkZSB3aG9zZSB2b2ljZXMgY291bnQgYXMgZGlzdHVyYmFuY2U/JyxcbiAgICAgICAgICBleHBlY3RlZDogJ3F1ZXN0aW9uJyxcbiAgICAgICAgICBzbmlwcGV0OiAnd2hvIGRlY2lkZXMgd2hvc2Ugdm9pY2VzIGNvdW50IGFzIGRpc3R1cmJhbmNlIHdoZW4gcXVpZXQgcmV0dXJucycsXG4gICAgICAgICAgc2lnbmFsTm90ZTogJ1VuYW5zd2VyZWQgUXVlc3Rpb24gXHUyMDE0IGxlYXZlcyBhbiB1bnJlc29sdmVkIGV0aGljYWwgZGlsZW1tYSBhdCB0aGUgY2xvc2UuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgXSxcbiAgICBjbGFpbVRlbXBsYXRlOiBbXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ0luIFx1MjAxQ1RoZSBBcmNoaXRlY3R1cmUgb2YgU2lsZW5jZSxcdTIwMUQgdGhlIGVzc2F5IGFyZ3VlcyB0aGF0ICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBjYXRlZ29yeTogJ2NsYWltJywgcGxhY2Vob2xkZXI6ICdbIExpbmsgQ2VudHJhbCBDbGFpbSBdJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcuIFJhdGhlciB0aGFuIGZsYXR0ZW5pbmcgdGhlIGhpc3RvcnkgaW50byB2aWxsYWlueSwgdGhlIHdyaXRlciBjb21wbGljYXRlcyB0aGUgY2FzZSB3aGVuIHRoZSBwYXNzYWdlICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBjYXRlZ29yeTogJ3NoaWZ0JywgcGxhY2Vob2xkZXI6ICdbIExpbmsgU3RydWN0dXJhbCBTaGlmdCBdJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcuIFRoaXMgY3JpdGlxdWUgZ2FpbnMgdXJnZW5jeSB0aHJvdWdoIGNoYXJnZWQgaW1hZ2VyeSBsaWtlICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBjYXRlZ29yeTogJ2RpY3Rpb24nLCBwbGFjZWhvbGRlcjogJ1sgTGluayBMb2FkZWQgRGljdGlvbiBdJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcsIGNhc3RpbmcgZW5naW5lZXJlZCBjb21mb3J0IGFzIHF1aWV0IGxvc3MuIFVsdGltYXRlbHksIHRoZSBlc3NheSByZXNpc3RzIGVhc3kgY2xvc3VyZSBieSBhc2tpbmcgJyB9LFxuICAgICAgeyB0eXBlOiAnc2xvdCcsIGNhdGVnb3J5OiAncXVlc3Rpb24nLCBwbGFjZWhvbGRlcjogJ1sgTGluayBVbmFuc3dlcmVkIFF1ZXN0aW9uIF0nIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJy4nIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFwbWFrZXJzLWRlYnQnLFxuICAgIHJvbWFuOiAnTWFudXNjcmlwdCBJSScsXG4gICAgdGl0bGU6ICdUaGUgTWFwbWFrZXJzXHUyMDE5IERlYnQnLFxuICAgIHN1YnRpdGxlOiAnQ3VsdHVyYWwgQ3JpdGljaXNtIFx1MjAxNCBOYXZpZ2F0aW9uICYgTWVtb3J5JyxcbiAgICBhdXRob3JOb3RlOiAnMjUwIHdvcmRzIFx1MjAyMiA4IEhpZ2gtU2lnbmFsIFRhcmdldHMnLFxuICAgIHdvcmRDb3VudDogMjUwLFxuICAgIHBhcmFncmFwaHM6IFtcbiAgICAgIFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnbTJfZjEnLFxuICAgICAgICAgIHRleHQ6ICdCZWZvcmUgcG9ja2V0IHNjcmVlbnMgZ2xvd2VkIG9uIGV2ZXJ5IGRhc2hib2FyZCwnLFxuICAgICAgICAgIGV4cGVjdGVkOiBudWxsLFxuICAgICAgICAgIGZpbGxlck5vdGU6ICdUZW1wb3JhbCBmcmFtaW5nIFx1MjAxNCBlc3RhYmxpc2hlcyBlcmEgd2l0aG91dCBhZHZhbmNpbmcgdGhlIGNsYWltLicsXG4gICAgICAgIH0sXG4gICAgICAgIHsgdGV4dDogJyB0cmF2ZWxlcnMgZm9sZGVkIHBhcGVyIGF0bGFzZXMgYWxvbmcgY3JlYXNlcyB3b3JuIHNvZnQgYnkgcmVwZWF0ZWQgaGVzaXRhdGlvbi4gJyB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtMl9jMScsXG4gICAgICAgICAgdGV4dDogJ0F1dG9tYXRlZCB0dXJuLWJ5LXR1cm4gcm91dGluZyBkb2VzIG5vdCBtZXJlbHkgc2ltcGxpZnkgdHJhdmVsOyBpdCBxdWlldGx5IHNldmVycyBvdXIgc3BhdGlhbCBtZW1vcnkgZnJvbSB0aGUgbmVpZ2hib3Job29kcyB3ZSBjcm9zcy4nLFxuICAgICAgICAgIGV4cGVjdGVkOiAnY2xhaW0nLFxuICAgICAgICAgIHNuaXBwZXQ6ICdhdXRvbWF0ZWQgcm91dGluZyBzZXZlcnMgc3BhdGlhbCBtZW1vcnkgZnJvbSBsaXZlZCBuZWlnaGJvcmhvb2RzJyxcbiAgICAgICAgICBzaWduYWxOb3RlOiAnQ2VudHJhbCBDbGFpbSBcdTIwMTQgc3RhdGVzIHRoZSBjb3JlIGFyZ3VtZW50IGFib3V0IG5hdmlnYXRpb24gYW5kIG1lbW9yeS4nLFxuICAgICAgICB9LFxuICAgICAgICB7IHRleHQ6ICcgR3VpZGVkIGJ5IGEgZ2xvd2luZyBibHVlIGZpbGFtZW50LCBkcml2ZXJzIGdsaWRlIHBhc3QgY29ybmVycyB0aHJvdWdoICcgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnbTJfZDEnLFxuICAgICAgICAgIHRleHQ6ICdhIHN0ZXJpbGUgY29ycmlkb3Igb2Ygb2JlZGllbmNlIHRoYXQgcmVkdWNlcyBsaXZpbmcgc3RyZWV0cyB0byBmcmljdGlvbmxlc3MgbWF0aCcsXG4gICAgICAgICAgZXhwZWN0ZWQ6ICdkaWN0aW9uJyxcbiAgICAgICAgICBzbmlwcGV0OiAnYSBcdTIwMUNzdGVyaWxlIGNvcnJpZG9yIG9mIG9iZWRpZW5jZVx1MjAxRCB0dXJuaW5nIHN0cmVldHMgaW50byBcdTIwMUNmcmljdGlvbmxlc3MgbWF0aFx1MjAxRCcsXG4gICAgICAgICAgc2lnbmFsTm90ZTogJ0xvYWRlZCBEaWN0aW9uIFx1MjAxNCBzdGFyayBjb250cmFzdCBiZXR3ZWVuIHN0ZXJpbGUgY29tcGxpYW5jZSBhbmQgbGl2aW5nIHBsYWNlcy4nLFxuICAgICAgICB9LFxuICAgICAgICB7IHRleHQ6ICcuJyB9LFxuICAgICAgXSxcbiAgICAgIFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnbTJfczEnLFxuICAgICAgICAgIHRleHQ6ICdUbyBiZSBmYWlyLCBkaWdpdGFsIGNhcnRvZ3JhcGh5IGhhcyByZXNjdWVkIGNvdW50bGVzcyBuZXdjb21lcnMgZnJvbSBnZW51aW5lIHBlcmlsJyxcbiAgICAgICAgICBleHBlY3RlZDogJ3NoaWZ0JyxcbiAgICAgICAgICBzbmlwcGV0OiAnYWNrbm93bGVkZ2VzIGRpZ2l0YWwgY2FydG9ncmFwaHkgcmVzY3VlcyBuZXdjb21lcnMgZnJvbSByZWFsIHBlcmlsJyxcbiAgICAgICAgICBzaWduYWxOb3RlOiAnU3RydWN0dXJhbCBTaGlmdCBcdTIwMTQgZmFpci1taW5kZWQgY29uY2Vzc2lvbiByZWNvZ25pemluZyByZWFsIHV0aWxpdHkuJyxcbiAgICAgICAgfSxcbiAgICAgICAgeyB0ZXh0OiAnIG9uIHVuZmFtaWxpYXIgbW91bnRhaW4gcm9hZHMgYW5kIHNwcmF3bGluZyByaW5nIGhpZ2h3YXlzLiAnIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ20yX2YyJyxcbiAgICAgICAgICB0ZXh0OiAnU2F0ZWxsaXRlIG5ldHdvcmtzIHVwZGF0ZSB0cmFmZmljIG92ZXJsYXlzIGV2ZXJ5IGZldyBzZWNvbmRzJyxcbiAgICAgICAgICBleHBlY3RlZDogbnVsbCxcbiAgICAgICAgICBmaWxsZXJOb3RlOiAnVGVjaG5pY2FsIGRlc2NyaXB0aW9uIFx1MjAxNCBuZXV0cmFsIG1lY2hhbmlzbSByYXRoZXIgdGhhbiByaGV0b3JpY2FsIHNoaWZ0LicsXG4gICAgICAgIH0sXG4gICAgICAgIHsgdGV4dDogJyB0byBzaGF2ZSBtaW51dGVzIG9mZiBtb3JuaW5nIGNvbW11dGVzLiAnIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ20yX3MyJyxcbiAgICAgICAgICB0ZXh0OiAnWWV0IGV2ZXJ5IG1pbnV0ZSBzYXZlZCBieSBhbGdvcml0aG1pYyBkZXRvdXJzIGV4YWN0cyBhbiBpbnZpc2libGUgY29nbml0aXZlIHRhcmlmZiwnLFxuICAgICAgICAgIGV4cGVjdGVkOiAnc2hpZnQnLFxuICAgICAgICAgIHNuaXBwZXQ6ICdyZXZlcnNlcyBjb3Vyc2UgdG8gZXhwb3NlIGFuIFx1MjAxQ2ludmlzaWJsZSBjb2duaXRpdmUgdGFyaWZmXHUyMDFEJyxcbiAgICAgICAgICBzaWduYWxOb3RlOiAnU3RydWN0dXJhbCBTaGlmdCBcdTIwMTQgZGVjaXNpdmUgcGl2b3QgYmFjayB0byB0aGUgaGlkZGVuIGh1bWFuIGNvc3QuJyxcbiAgICAgICAgfSxcbiAgICAgICAgeyB0ZXh0OiAnIHJlcGxhY2luZyBtZW50YWwgbGFuZG1hcmtzIHdpdGggYmxpbmQgdHJ1c3QgaW4gYSBkaXNlbWJvZGllZCBjaGltZS4gJyB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtMl9kMicsXG4gICAgICAgICAgdGV4dDogJ091ciBuZWlnaGJvcmhvb2RzIGFyZSBiZWluZyBob2xsb3dlZCBpbnRvIGludGVyY2hhbmdlYWJsZSBzaG9ydGN1dHMnLFxuICAgICAgICAgIGV4cGVjdGVkOiAnZGljdGlvbicsXG4gICAgICAgICAgc25pcHBldDogJ25laWdoYm9yaG9vZHMgXHUyMDFDaG9sbG93ZWQgaW50byBpbnRlcmNoYW5nZWFibGUgc2hvcnRjdXRzXHUyMDFEJyxcbiAgICAgICAgICBzaWduYWxOb3RlOiAnTG9hZGVkIERpY3Rpb24gXHUyMDE0IGV2b2tlcyBkZXBsZXRpb24gYW5kIGxvc3Mgb2YgbG9jYWwgaWRlbnRpdHkuJyxcbiAgICAgICAgfSxcbiAgICAgICAgeyB0ZXh0OiAnIHdoZW5ldmVyIGFuIGFwcCBkaXZlcnRzIHJ1c2gtaG91ciBmbGVldHMgZG93biBxdWlldCByZXNpZGVudGlhbCBsYW5lcy4nIH0sXG4gICAgICBdLFxuICAgICAgW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtMl9mMycsXG4gICAgICAgICAgdGV4dDogJ0NvZ25pdGl2ZSBnZW9ncmFwaGVycyBhdCBzZXZlcmFsIHB1YmxpYyB1bml2ZXJzaXRpZXMnLFxuICAgICAgICAgIGV4cGVjdGVkOiBudWxsLFxuICAgICAgICAgIGZpbGxlck5vdGU6ICdCYWNrZ3JvdW5kIGF0dHJpYnV0aW9uIFx1MjAxNCBuZXV0cmFsIHNvdXJjZSBtZW50aW9uLicsXG4gICAgICAgIH0sXG4gICAgICAgIHsgdGV4dDogJyBub3cgc3R1ZHkgaG93IHNrZXRjaGluZyByb3V0ZXMgYnkgaGFuZCByZXN0b3JlcyBhIHNlbnNlIG9mIHNjYWxlLiAnIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ20yX2MyJyxcbiAgICAgICAgICB0ZXh0OiAnVHJ1ZSBvcmllbnRhdGlvbiByZXF1aXJlcyB0aGUgcmlnaHQgdG8gZ2V0IHNsaWdodGx5IGxvc3QsIGJlY2F1c2UgY2l2aWMgYmVsb25naW5nIGlzIGJ1aWx0IGZyb20gcmVtZW1iZXJlZCBkZXRvdXJzLicsXG4gICAgICAgICAgZXhwZWN0ZWQ6ICdjbGFpbScsXG4gICAgICAgICAgc25pcHBldDogJ2NpdmljIGJlbG9uZ2luZyByZXF1aXJlcyB0aGUgcmlnaHQgdG8gZ2V0IHNsaWdodGx5IGxvc3QnLFxuICAgICAgICAgIHNpZ25hbE5vdGU6ICdDZW50cmFsIENsYWltIFx1MjAxNCBkaXN0aWxscyB0aGUgZXNzYXlcdTIwMTlzIHBoaWxvc29waGljYWwgY29uY2x1c2lvbi4nLFxuICAgICAgICB9LFxuICAgICAgICB7IHRleHQ6ICcgRXZlbiBzbywgJyB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtMl9xMScsXG4gICAgICAgICAgdGV4dDogJ3doYXQgaGFwcGVucyB0byBkZW1vY3JhdGljIHN0ZXdhcmRzaGlwIHdoZW4gY2l0aXplbnMgY2FuIG5vIGxvbmdlciBwaWN0dXJlIGhvdyB0aGVpciBvd24gY2l0eSBmaXRzIHRvZ2V0aGVyPycsXG4gICAgICAgICAgZXhwZWN0ZWQ6ICdxdWVzdGlvbicsXG4gICAgICAgICAgc25pcHBldDogJ3doYXQgaGFwcGVucyB0byBjaXZpYyBzdGV3YXJkc2hpcCB3aGVuIGNpdGl6ZW5zIGNhbm5vdCBwaWN0dXJlIHRoZWlyIGNpdHknLFxuICAgICAgICAgIHNpZ25hbE5vdGU6ICdVbmFuc3dlcmVkIFF1ZXN0aW9uIFx1MjAxNCB0aWVzIHBlcnNvbmFsIG5hdmlnYXRpb24gdG8gYnJvYWRlciBjaXZpYyBzdGFrZXMuJyxcbiAgICAgICAgfSxcbiAgICAgICAgeyB0ZXh0OiAnICcgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnbTJfZjQnLFxuICAgICAgICAgIHRleHQ6ICdQYXBlciBtYXAgc2FsZXMgcm9zZSBtb2Rlc3RseSBsYXN0IGF1dHVtbiwnLFxuICAgICAgICAgIGV4cGVjdGVkOiBudWxsLFxuICAgICAgICAgIGZpbGxlck5vdGU6ICdUcml2aWEgZGV0YWlsIFx1MjAxNCBtaW5vciBtYXJrZXQgc3RhdGlzdGljLicsXG4gICAgICAgIH0sXG4gICAgICAgIHsgdGV4dDogJyAnIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ20yX3EyJyxcbiAgICAgICAgICB0ZXh0OiAnYW5kIGhvdyBkbyB3ZSBob25vciBsb2NhbCBzdGlsbG5lc3Mgd2l0aG91dCBsb2NraW5nIG91dHNpZGVycyBvdXQgb2YgdW5mYW1pbGlhciB0ZXJyYWluPycsXG4gICAgICAgICAgZXhwZWN0ZWQ6ICdxdWVzdGlvbicsXG4gICAgICAgICAgc25pcHBldDogJ2hvdyB0byBwcm90ZWN0IGxvY2FsIHN0aWxsbmVzcyB3aXRob3V0IGV4Y2x1ZGluZyBvdXRzaWRlcnMnLFxuICAgICAgICAgIHNpZ25hbE5vdGU6ICdVbmFuc3dlcmVkIFF1ZXN0aW9uIFx1MjAxNCBsZWF2ZXMgYW4gZXRoaWNhbCB0ZW5zaW9uIHVucmVzb2x2ZWQuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgXSxcbiAgICBjbGFpbVRlbXBsYXRlOiBbXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ0luIFx1MjAxQ1RoZSBNYXBtYWtlcnNcdTIwMTkgRGVidCxcdTIwMUQgdGhlIGF1dGhvciBjb250ZW5kcyB0aGF0ICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBjYXRlZ29yeTogJ2NsYWltJywgcGxhY2Vob2xkZXI6ICdbIExpbmsgQ2VudHJhbCBDbGFpbSBdJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcuIFRoZSBhcmd1bWVudCBhdm9pZHMgb25lLXNpZGVkIG5vc3RhbGdpYSB3aGVuIGl0ICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBjYXRlZ29yeTogJ3NoaWZ0JywgcGxhY2Vob2xkZXI6ICdbIExpbmsgU3RydWN0dXJhbCBTaGlmdCBdJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcsIHNoYXJwZW5pbmcgdGhlIHN0YWtlcyBvZiBjb252ZW5pZW5jZS4gVGhyb3VnaCBldm9jYXRpdmUgcGhyYXNpbmcgc3VjaCBhcyAnIH0sXG4gICAgICB7IHR5cGU6ICdzbG90JywgY2F0ZWdvcnk6ICdkaWN0aW9uJywgcGxhY2Vob2xkZXI6ICdbIExpbmsgTG9hZGVkIERpY3Rpb24gXScgfSxcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnLCB0aGUgcHJvc2UgZHJhbWF0aXplcyBob3cgZWZmaWNpZW5jeSBlcm9kZXMgcGxhY2UuIEZpbmFsbHksIHRoZSBlc3NheSBsaW5nZXJzIG9uICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBjYXRlZ29yeTogJ3F1ZXN0aW9uJywgcGxhY2Vob2xkZXI6ICdbIExpbmsgVW5hbnN3ZXJlZCBRdWVzdGlvbiBdJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcuJyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZyaWN0aW9ubGVzcy1tZW1vcnknLFxuICAgIHJvbWFuOiAnTWFudXNjcmlwdCBJSUknLFxuICAgIHRpdGxlOiAnQWdhaW5zdCBGcmljdGlvbmxlc3MgTWVtb3J5JyxcbiAgICBzdWJ0aXRsZTogJ1BoaWxvc29waGljYWwgRXNzYXkgXHUyMDE0IERpZ2l0YWwgQXJjaGl2ZXMgJiBGb3JnaXZlbmVzcycsXG4gICAgYXV0aG9yTm90ZTogJzI1NCB3b3JkcyBcdTIwMjIgOCBIaWdoLVNpZ25hbCBUYXJnZXRzJyxcbiAgICB3b3JkQ291bnQ6IDI1NCxcbiAgICBwYXJhZ3JhcGhzOiBbXG4gICAgICBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ20zX2YxJyxcbiAgICAgICAgICB0ZXh0OiAnSW4gZWFybGllciBjZW50dXJpZXMsIHBhcGVyIGxldHRlcnMgeWVsbG93ZWQgaW4gYXR0aWMgdHJ1bmtzJyxcbiAgICAgICAgICBleHBlY3RlZDogbnVsbCxcbiAgICAgICAgICBmaWxsZXJOb3RlOiAnSGlzdG9yaWNhbCBzY2VuZS1zZXR0aW5nIFx1MjAxNCBzZXRzIG1vb2Qgd2l0aG91dCBzdGF0aW5nIHRoZSB0aGVzaXMuJyxcbiAgICAgICAgfSxcbiAgICAgICAgeyB0ZXh0OiAnIHVudGlsIGRpc3RhbmNlIHNvZnRlbmVkIHRoZWlyIHNoYXJwZXN0IGVkZ2VzLiAnIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ20zX2MxJyxcbiAgICAgICAgICB0ZXh0OiAnV2hlbiBldmVyeSBpbXB1bHNpdmUgcmVtYXJrIGlzIHByZXNlcnZlZCBpbiBzZWFyY2hhYmxlIHBlcm1hbmVuY2UsIHNvY2lldHkgbG9zZXMgdGhlIHF1aWV0IG1lcmN5IG9mIG5hdHVyYWwgZm9yZ2V0dGluZy4nLFxuICAgICAgICAgIGV4cGVjdGVkOiAnY2xhaW0nLFxuICAgICAgICAgIHNuaXBwZXQ6ICdzZWFyY2hhYmxlIHBlcm1hbmVuY2Ugc3RyaXBzIHNvY2lldHkgb2YgdGhlIG1lcmN5IG9mIG5hdHVyYWwgZm9yZ2V0dGluZycsXG4gICAgICAgICAgc2lnbmFsTm90ZTogJ0NlbnRyYWwgQ2xhaW0gXHUyMDE0IGRlZmluZXMgdGhlIGVzc2F5XHUyMDE5cyBjZW50cmFsIHRoZXNpcyBvbiBkaWdpdGFsIG1lbW9yeS4nLFxuICAgICAgICB9LFxuICAgICAgICB7IHRleHQ6ICcgQ2xvdWQgc2VydmVycyBub3cgYWN0IGFzICcgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnbTNfZDEnLFxuICAgICAgICAgIHRleHQ6ICdhbiB1bmZvcmdpdmluZyBhbWJlciB0aGF0IHRyYXBzIGFkb2xlc2NlbnQgbWlzc3RlcHMgaW4gZXRlcm5hbCBoaWdoIGRlZmluaXRpb24nLFxuICAgICAgICAgIGV4cGVjdGVkOiAnZGljdGlvbicsXG4gICAgICAgICAgc25pcHBldDogJ1x1MjAxQ3VuZm9yZ2l2aW5nIGFtYmVyXHUyMDFEIHRyYXBwaW5nIG1pc3N0ZXBzIGluIFx1MjAxQ2V0ZXJuYWwgaGlnaCBkZWZpbml0aW9uXHUyMDFEJyxcbiAgICAgICAgICBzaWduYWxOb3RlOiAnTG9hZGVkIERpY3Rpb24gXHUyMDE0IGZvc3NpbGl6YXRpb24gbWV0YXBob3IgY29udmV5cyBwZXJtYW5lbnQgZW50cmFwbWVudC4nLFxuICAgICAgICB9LFxuICAgICAgICB7IHRleHQ6ICcsIHJlYWR5IHRvIGJlIHN1bW1vbmVkIHllYXJzIGxhdGVyIHdpdGhvdXQgY29udGV4dC4nIH0sXG4gICAgICBdLFxuICAgICAgW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtM19zMScsXG4gICAgICAgICAgdGV4dDogJ1VuZG91YnRlZGx5LCBkdXJhYmxlIHB1YmxpYyByZWNvcmRzIGhhdmUgc2VydmVkIGp1c3RpY2Ugd2VsbCcsXG4gICAgICAgICAgZXhwZWN0ZWQ6ICdzaGlmdCcsXG4gICAgICAgICAgc25pcHBldDogJ2NvbmNlZGVzIGR1cmFibGUgcmVjb3JkcyBoYXZlIHNlcnZlZCBqdXN0aWNlIHdlbGwnLFxuICAgICAgICAgIHNpZ25hbE5vdGU6ICdTdHJ1Y3R1cmFsIFNoaWZ0IFx1MjAxNCBvcGVucyBhIGNydWNpYWwgY291bnRlci1wZXJzcGVjdGl2ZS4nLFxuICAgICAgICB9LFxuICAgICAgICB7IHRleHQ6ICcgYnkgcHJldmVudGluZyBwb3dlcmZ1bCBpbnN0aXR1dGlvbnMgZnJvbSByZXdyaXRpbmcgdGhlaXIgb3duIG1pc2NvbmR1Y3QuICcgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnbTNfZjInLFxuICAgICAgICAgIHRleHQ6ICdBcmNoaXZpc3RzIHJvdXRpbmVseSBiYWNrIHVwIG11bmljaXBhbCBsZWRnZXJzIGFjcm9zcyByZWdpb25hbCBkYXRhIGNlbnRlcnMnLFxuICAgICAgICAgIGV4cGVjdGVkOiBudWxsLFxuICAgICAgICAgIGZpbGxlck5vdGU6ICdPcGVyYXRpb25hbCBkZXRhaWwgXHUyMDE0IG5ldXRyYWwgZGVzY3JpcHRpb24gb2YgYXJjaGl2YWwgcHJhY3RpY2UuJyxcbiAgICAgICAgfSxcbiAgICAgICAgeyB0ZXh0OiAnIHNvIGNpdmljIGhpc3Rvcnkgc3Vydml2ZXMgc3Rvcm1zIGFuZCBmaXJlLiAnIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ20zX3MyJyxcbiAgICAgICAgICB0ZXh0OiAnU3RpbGwsIGFjY291bnRhYmlsaXR5IGZvciBpbnN0aXR1dGlvbnMgaXMgYSBmYXIgY3J5IGZyb20gcGVycGV0dWFsIHN1cnZlaWxsYW5jZSBvZiBvcmRpbmFyeSBncm93dGgsJyxcbiAgICAgICAgICBleHBlY3RlZDogJ3NoaWZ0JyxcbiAgICAgICAgICBzbmlwcGV0OiAnZGlzdGluZ3Vpc2hlcyBpbnN0aXR1dGlvbmFsIGFjY291bnRhYmlsaXR5IGZyb20gc3VydmVpbGxhbmNlIG9mIHBlcnNvbmFsIGdyb3d0aCcsXG4gICAgICAgICAgc2lnbmFsTm90ZTogJ1N0cnVjdHVyYWwgU2hpZnQgXHUyMDE0IGRyYXdzIGEgc2hhcnAgYm91bmRhcnkgdGhhdCByZWRpcmVjdHMgdGhlIGVzc2F5LicsXG4gICAgICAgIH0sXG4gICAgICAgIHsgdGV4dDogJyB3aGVyZSB0cmlhbCBhbmQgZXJyb3IgYXJlIGhvdyBjaGFyYWN0ZXIgYWN0dWFsbHkgbWF0dXJlcy4gJyB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtM19kMicsXG4gICAgICAgICAgdGV4dDogJ0EgY3VsdHVyZSBvYnNlc3NlZCB3aXRoIHJlY2VpcHRzIHR1cm5zIGh1bWFuIHJldmlzaW9uIGludG8gYSBwdW5pc2hhYmxlIGNyaW1lJyxcbiAgICAgICAgICBleHBlY3RlZDogJ2RpY3Rpb24nLFxuICAgICAgICAgIHNuaXBwZXQ6ICdvYnNlc3Npbmcgb3ZlciBcdTIwMUNyZWNlaXB0c1x1MjAxRCB0dXJucyBodW1hbiByZXZpc2lvbiBpbnRvIGEgXHUyMDFDcHVuaXNoYWJsZSBjcmltZVx1MjAxRCcsXG4gICAgICAgICAgc2lnbmFsTm90ZTogJ0xvYWRlZCBEaWN0aW9uIFx1MjAxNCBqdWRpY2lhbCBwaHJhc2luZyBleHBvc2VzIGN1bHR1cmFsIGhhcnNobmVzcy4nLFxuICAgICAgICB9LFxuICAgICAgICB7IHRleHQ6ICcgcmF0aGVyIHRoYW4gYSBzaWduIG9mIHdpc2RvbS4nIH0sXG4gICAgICBdLFxuICAgICAgW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtM19mMycsXG4gICAgICAgICAgdGV4dDogJ1NldmVyYWwgbGVnYWwgc2Nob2xhcnMgYWNyb3NzIEV1cm9wZSBhbmQgTm9ydGggQW1lcmljYScsXG4gICAgICAgICAgZXhwZWN0ZWQ6IG51bGwsXG4gICAgICAgICAgZmlsbGVyTm90ZTogJ0dlbmVyYWwgcmVmZXJlbmNlIFx1MjAxNCBicm9hZCBhdHRyaWJ1dGlvbiB3aXRob3V0IGFuYWx5dGljYWwgd2VpZ2h0LicsXG4gICAgICAgIH0sXG4gICAgICAgIHsgdGV4dDogJyBoYXZlIHByb3Bvc2VkIGRpZ2l0YWwgc3Vuc2V0IGNsYXVzZXMgdGhhdCBsZXQgbWlub3IgcGVyc29uYWwgcG9zdHMgZmFkZSBhZnRlciBhIGRlY2FkZS4gJyB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtM19jMicsXG4gICAgICAgICAgdGV4dDogJ1ByZXNlcnZpbmcgcm9vbSB0byBvdXRncm93IG91ciBmb3JtZXIgc2VsdmVzIGlzIG5vdCBoaXN0b3JpY2FsIGVyYXN1cmUsIGJ1dCB0aGUgZm91bmRhdGlvbiBvZiBtb3JhbCBjb3VyYWdlLicsXG4gICAgICAgICAgZXhwZWN0ZWQ6ICdjbGFpbScsXG4gICAgICAgICAgc25pcHBldDogJ3Jvb20gdG8gb3V0Z3JvdyBmb3JtZXIgc2VsdmVzIGlzIHRoZSBmb3VuZGF0aW9uIG9mIG1vcmFsIGNvdXJhZ2UnLFxuICAgICAgICAgIHNpZ25hbE5vdGU6ICdDZW50cmFsIENsYWltIFx1MjAxNCByZWZyYW1lcyBmb3JnZXR0aW5nIGFzIGFuIGFjdGl2ZSBtb3JhbCBuZWNlc3NpdHkuJyxcbiAgICAgICAgfSxcbiAgICAgICAgeyB0ZXh0OiAnIE5ldmVydGhlbGVzcywgJyB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdtM19xMScsXG4gICAgICAgICAgdGV4dDogJ3doZXJlIHNob3VsZCBhIGNvbW11bml0eSBkcmF3IHRoZSBsaW5lIGJldHdlZW4gYSBwcml2YXRlIG1pc3Rha2Ugd29ydGggZm9yZ2l2aW5nIGFuZCBhIHB1YmxpYyBoYXJtIHdvcnRoIHJlbWVtYmVyaW5nPycsXG4gICAgICAgICAgZXhwZWN0ZWQ6ICdxdWVzdGlvbicsXG4gICAgICAgICAgc25pcHBldDogJ3doZXJlIHRvIGRyYXcgdGhlIGxpbmUgYmV0d2VlbiBmb3JnaXZhYmxlIG1pc3Rha2UgYW5kIHB1YmxpYyBoYXJtJyxcbiAgICAgICAgICBzaWduYWxOb3RlOiAnVW5hbnN3ZXJlZCBRdWVzdGlvbiBcdTIwMTQgZXhwb3NlcyB0aGUgY29yZSBldGhpY2FsIGJvdW5kYXJ5IHByb2JsZW0uJyxcbiAgICAgICAgfSxcbiAgICAgICAgeyB0ZXh0OiAnICcgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnbTNfZjQnLFxuICAgICAgICAgIHRleHQ6ICdTZXJ2ZXIgZmFybXMgY29udGludWUgdG8gZXhwYW5kIHRoZWlyIHN0b3JhZ2UgY2FwYWNpdHkgZXZlcnkgcXVhcnRlciwnLFxuICAgICAgICAgIGV4cGVjdGVkOiBudWxsLFxuICAgICAgICAgIGZpbGxlck5vdGU6ICdJbmR1c3RyeSBmYWN0IFx1MjAxNCB0YW5nZW50aWFsIGluZnJhc3RydWN0dXJlIG5vdGUuJyxcbiAgICAgICAgfSxcbiAgICAgICAgeyB0ZXh0OiAnICcgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnbTNfcTInLFxuICAgICAgICAgIHRleHQ6ICdhbmQgY2FuIHBlb3BsZSB3aG8gbmV2ZXIgZXhwZXJpZW5jZSBncmFjZSBsZWFybiB0byBleHRlbmQgaXQgdG8gYW55b25lIGVsc2U/JyxcbiAgICAgICAgICBleHBlY3RlZDogJ3F1ZXN0aW9uJyxcbiAgICAgICAgICBzbmlwcGV0OiAnd2hldGhlciBwZW9wbGUgZGVuaWVkIGdyYWNlIGNhbiBsZWFybiB0byBleHRlbmQgaXQgdG8gb3RoZXJzJyxcbiAgICAgICAgICBzaWduYWxOb3RlOiAnVW5hbnN3ZXJlZCBRdWVzdGlvbiBcdTIwMTQgY2xvc2VzIHdpdGggYSBoYXVudGluZyBwc3ljaG9sb2dpY2FsIGlucXVpcnkuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgXSxcbiAgICBjbGFpbVRlbXBsYXRlOiBbXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ0luIFx1MjAxQ0FnYWluc3QgRnJpY3Rpb25sZXNzIE1lbW9yeSxcdTIwMUQgdGhlIHdyaXRlciBhcmd1ZXMgdGhhdCAnIH0sXG4gICAgICB7IHR5cGU6ICdzbG90JywgY2F0ZWdvcnk6ICdjbGFpbScsIHBsYWNlaG9sZGVyOiAnWyBMaW5rIENlbnRyYWwgQ2xhaW0gXScgfSxcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnLiBSYXRoZXIgdGhhbiBkaXNtaXNzaW5nIGFyY2hpdmVzIHdob2xlc2FsZSwgdGhlIGVzc2F5IGRlZXBlbnMgaXRzIHJlYXNvbmluZyB3aGVuIGl0ICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBjYXRlZ29yeTogJ3NoaWZ0JywgcGxhY2Vob2xkZXI6ICdbIExpbmsgU3RydWN0dXJhbCBTaGlmdCBdJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcuIFZpdmlkIGRpY3Rpb24gc3VjaCBhcyAnIH0sXG4gICAgICB7IHR5cGU6ICdzbG90JywgY2F0ZWdvcnk6ICdkaWN0aW9uJywgcGxhY2Vob2xkZXI6ICdbIExpbmsgTG9hZGVkIERpY3Rpb24gXScgfSxcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnIHVuZGVyc2NvcmVzIGhvdyB0b3RhbCByZWNhbGwgY2hpbGxzIHBlcnNvbmFsIGdyb3d0aC4gVGhlIHBpZWNlIGNvbmNsdWRlcyBieSBjb25mcm9udGluZyByZWFkZXJzIHdpdGggJyB9LFxuICAgICAgeyB0eXBlOiAnc2xvdCcsIGNhdGVnb3J5OiAncXVlc3Rpb24nLCBwbGFjZWhvbGRlcjogJ1sgTGluayBVbmFuc3dlcmVkIFF1ZXN0aW9uIF0nIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJy4nIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHR5cGUgeyBUYWdDYXRlZ29yeSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgQ0FURUdPUklFUyB9IGZyb20gJy4vbWFudXNjcmlwdHMnO1xuXG5pbnRlcmZhY2UgRHVzdE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQnVyc3RQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBnb2xkU3Bhcms/OiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIExpbmtBbmNob3Ige1xuICBwaHJhc2VJZDogc3RyaW5nO1xuICBjYXRlZ29yeTogVGFnQ2F0ZWdvcnk7XG59XG5cbmV4cG9ydCBjbGFzcyBNYW51c2NyaXB0RnhDYW52YXMge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIG1vdGVzOiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBCdXJzdFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBnb2xkZW5HbG93SW50ZW5zaXR5ID0gMDtcbiAgcHJpdmF0ZSB0YXJnZXRHb2xkZW5HbG93ID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVMaW5rczogTGlua0FuY2hvcltdID0gW107XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcjogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY29udGV4dCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY29udGV4dCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBGWCBjYW52YXMnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjb250ZXh0O1xuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5pbml0TW90ZXMoKTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLnJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdE1vdGVzKCk6IHZvaWQge1xuICAgIHRoaXMubW90ZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB0aGlzLndpZHRoLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogdGhpcy5oZWlnaHQsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5LFxuICAgICAgICB2eTogLTQgLSBNYXRoLnJhbmRvbSgpICogNyxcbiAgICAgICAgcjogMSArIE1hdGgucmFuZG9tKCkgKiAyLjEsXG4gICAgICAgIGFscGhhOiAwLjE0ICsgTWF0aC5yYW5kb20oKSAqIDAuMjgsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TGlua3MobGlua3M6IExpbmtBbmNob3JbXSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTGlua3MgPSBsaW5rcztcbiAgfVxuXG4gIHB1YmxpYyBzZXRHb2xkZW5HbG93KGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudGFyZ2V0R29sZGVuR2xvdyA9IGFjdGl2ZSA/IDEgOiAwO1xuICB9XG5cbiAgcHVibGljIHNwYXduVGFnQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcsIGlzR29vZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50ID0gaXNHb29kID8gMTYgOiAxMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZWVkID0gaXNHb29kID8gNDUgKyBNYXRoLnJhbmRvbSgpICogOTUgOiAzMCArIE1hdGgucmFuZG9tKCkgKiA1NTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIChpc0dvb2QgPyAxOCA6IDApLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiBpc0dvb2QgPyAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuMyA6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4yLFxuICAgICAgICBzaXplOiBpc0dvb2QgPyAyLjQgKyBNYXRoLnJhbmRvbSgpICogMi42IDogMiArIE1hdGgucmFuZG9tKCkgKiAxLjgsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNwYXduR29sZGVuU2VhbENlbGVicmF0aW9uKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50YXJnZXRHb2xkZW5HbG93ID0gMTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ4OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BlZWQgPSA1NSArIE1hdGgucmFuZG9tKCkgKiAxOTU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAzMCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMS4wICsgTWF0aC5yYW5kb20oKSAqIDAuODUsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiA0LjAsXG4gICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/ICcjZmZmNmQxJyA6ICcjZjVjODRjJyxcbiAgICAgICAgZ29sZFNwYXJrOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKE1hdGgubWF4KGR0LCAwKSwgMC4xKTtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZER0O1xuICAgIHRoaXMuZ29sZGVuR2xvd0ludGVuc2l0eSArPSAodGhpcy50YXJnZXRHb2xkZW5HbG93IC0gdGhpcy5nb2xkZW5HbG93SW50ZW5zaXR5KSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDMuNSk7XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgbS54ICs9IChtLnZ4ICsgTWF0aC5zaW4odGhpcy50aW1lICogMC43ICsgbS5waGFzZSkgKiA1KSAqIGNsYW1wZWREdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogY2xhbXBlZER0O1xuICAgICAgaWYgKG0ueSA8IC0xMikge1xuICAgICAgICBtLnkgPSB0aGlzLmhlaWdodCArIDEyO1xuICAgICAgICBtLnggPSBNYXRoLnJhbmRvbSgpICogdGhpcy53aWR0aDtcbiAgICAgIH1cbiAgICAgIGlmIChtLnggPCAtMTIpIG0ueCA9IHRoaXMud2lkdGggKyAxMjtcbiAgICAgIGlmIChtLnggPiB0aGlzLndpZHRoICsgMTIpIG0ueCA9IC0xMjtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBjbGFtcGVkRHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWREdDtcbiAgICAgIHAudnggKj0gTWF0aC5wb3coMC4yOCwgY2xhbXBlZER0KTtcbiAgICAgIHAudnkgKz0gKHAuZ29sZFNwYXJrID8gMzggOiA2NSkgKiBjbGFtcGVkRHQ7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIDEuIFN1YnRsZSB3YXJtIGdvbGRlbiB3YXNoIHdoZW4gUHVibGljYXRpb24tUmVhZHlcbiAgICBpZiAodGhpcy5nb2xkZW5HbG93SW50ZW5zaXR5ID4gMC4wMSkge1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgdGhpcy53aWR0aCAqIDAuNzIsXG4gICAgICAgIHRoaXMuaGVpZ2h0ICogMC40NSxcbiAgICAgICAgMjQsXG4gICAgICAgIHRoaXMud2lkdGggKiAwLjcyLFxuICAgICAgICB0aGlzLmhlaWdodCAqIDAuNDUsXG4gICAgICAgIE1hdGgubWF4KHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KSAqIDAuNjVcbiAgICAgICk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNDUsIDIwMCwgNzYsICR7MC4xOCAqIHRoaXMuZ29sZGVuR2xvd0ludGVuc2l0eX0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjU1LCBgcmdiYSgyNDUsIDIwMCwgNzYsICR7MC4wNiAqIHRoaXMuZ29sZGVuR2xvd0ludGVuc2l0eX0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDUsIDIwMCwgNzYsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgfVxuXG4gICAgLy8gMi4gQW1iaWVudCB3YXJtIGxhbXBsaWdodCBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMudGltZSAqIDEuOSArIG0ucGhhc2UpO1xuICAgICAgY29uc3QgYm9vc3QgPSB0aGlzLmdvbGRlbkdsb3dJbnRlbnNpdHkgPiAwLjEgPyAxLjQ1IDogMTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobS54LCBtLnksIG0uciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMjI0LCAxNTAsICR7TWF0aC5taW4oMC43NSwgbS5hbHBoYSAqIHR3aW5rbGUgKiBib29zdCl9KWA7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIDMuIEx1bWlub3VzIEJlemllciBJbmsgVGhyZWFkcyBjb25uZWN0aW5nIGxpbmtlZCBtYW51c2NyaXB0IHBocmFzZXMgdG8gQ2xhaW0gU2xvdHNcbiAgICBpZiAodGhpcy5hY3RpdmVMaW5rcy5sZW5ndGggPiAwKSB7XG4gICAgICBmb3IgKGNvbnN0IGxpbmsgb2YgdGhpcy5hY3RpdmVMaW5rcykge1xuICAgICAgICBjb25zdCBzcmNFbCA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLXBocmFzZS1pZD1cIiR7bGluay5waHJhc2VJZH1cIl1gKTtcbiAgICAgICAgY29uc3QgZHN0RWwgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGBbZGF0YS1zbG90LWNhdD1cIiR7bGluay5jYXRlZ29yeX1cIl1gKTtcbiAgICAgICAgaWYgKCFzcmNFbCB8fCAhZHN0RWwpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IHNSZWN0ID0gc3JjRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIGNvbnN0IGRSZWN0ID0gZHN0RWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIGlmIChzUmVjdC53aWR0aCA9PT0gMCB8fCBkUmVjdC53aWR0aCA9PT0gMCkgY29udGludWU7XG5cbiAgICAgICAgY29uc3QgeDEgPSBzUmVjdC5yaWdodCAtIDQ7XG4gICAgICAgIGNvbnN0IHkxID0gc1JlY3QudG9wICsgc1JlY3QuaGVpZ2h0ICogMC41O1xuICAgICAgICBjb25zdCB4MiA9IGRSZWN0LmxlZnQgKyA0O1xuICAgICAgICBjb25zdCB5MiA9IGRSZWN0LnRvcCArIGRSZWN0LmhlaWdodCAqIDAuNTtcbiAgICAgICAgY29uc3QgY3ggPSAoeDEgKyB4MikgKiAwLjU7XG5cbiAgICAgICAgY29uc3QgbWV0YSA9IENBVEVHT1JJRVNbbGluay5jYXRlZ29yeV07XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyh4MSwgeTEpO1xuICAgICAgICBjdHguYmV6aWVyQ3VydmVUbyhjeCwgeTEsIGN4LCB5MiwgeDIsIHkyKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdGhpcy5nb2xkZW5HbG93SW50ZW5zaXR5ID4gMC40ID8gJ3JnYmEoMjQ1LCAyMDAsIDc2LCAwLjcyKScgOiBtZXRhLmdsb3c7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9IHRoaXMuZ29sZGVuR2xvd0ludGVuc2l0eSA+IDAuNCA/ICcjZjVjODRjJyA6IG1ldGEuY29sb3I7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNV0pO1xuICAgICAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtdGhpcy50aW1lICogMjQ7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBTbWFsbCBnbG93aW5nIGVuZHBvaW50IG5vZGVzXG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSB0aGlzLmdvbGRlbkdsb3dJbnRlbnNpdHkgPiAwLjQgPyAnI2ZmZjRjYycgOiBtZXRhLmNvbG9yO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoeDEsIHkxLCAzLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmFyYyh4MiwgeTIsIDMuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFRhZyAmIFNlYWwgQ2VsZWJyYXRpb24gUGFydGljbGVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCB0ID0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHQpICogKDEgLSB0ICogMC4zNSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgYWxwaGEpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBpZiAocC5nb2xkU3BhcmspIHtcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJyNmNWM4NGMnO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgICAgICAvLyA0LXBvaW50IHN0YXIgc3BhcmtcbiAgICAgICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICAgIGN0eC5yb3RhdGUodGhpcy50aW1lICogMyArIHAuc2l6ZSk7XG4gICAgICAgIGNvbnN0IHMgPSBwLnNpemUgKiAoMSAtIHQgKiAwLjM1KTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDAsIC1zICogMS40KTtcbiAgICAgICAgY3R4LmxpbmVUbyhzICogMC40LCAtcyAqIDAuNCk7XG4gICAgICAgIGN0eC5saW5lVG8ocyAqIDEuNCwgMCk7XG4gICAgICAgIGN0eC5saW5lVG8ocyAqIDAuNCwgcyAqIDAuNCk7XG4gICAgICAgIGN0eC5saW5lVG8oMCwgcyAqIDEuNCk7XG4gICAgICAgIGN0eC5saW5lVG8oLXMgKiAwLjQsIHMgKiAwLjQpO1xuICAgICAgICBjdHgubGluZVRvKC1zICogMS40LCAwKTtcbiAgICAgICAgY3R4LmxpbmVUbygtcyAqIDAuNCwgLXMgKiAwLjQpO1xuICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocC54LCBwLnksIHAuc2l6ZSAqICgxIC0gdCAqIDAuNCksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IE1hbnVzY3JpcHRBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgTWFudXNjcmlwdEZ4Q2FudmFzLCB0eXBlIExpbmtBbmNob3IgfSBmcm9tICcuL2Z4Q2FudmFzJztcbmltcG9ydCB7IENBVEVHT1JJRVMsIENBVEVHT1JZX09SREVSLCBNQU5VU0NSSVBUUyB9IGZyb20gJy4vbWFudXNjcmlwdHMnO1xuaW1wb3J0IHR5cGUge1xuICBHYW1lSGFuZGxlLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTWFudXNjcmlwdERlZixcbiAgUGhyYXNlU2VnbWVudCxcbiAgUGxhY2VkVGFnLFxuICBQbGF5U3ViUGhhc2UsXG4gIFRhZ0NhdGVnb3J5LFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgVEFHX0JVREdFVCA9IDg7XG5jb25zdCBXUk9OR19DQVRFR09SWV9QRU5BTFRZID0gMTI7XG5jb25zdCBGSUxMRVJfUEVOQUxUWSA9IDE1O1xuY29uc3QgTUlOX1BVQkxJU0hfU1RSRU5HVEggPSA1NTtcbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3NpZ25hbF9pbl90aGVfbWFyZ2luX3NhdmVfdjEnO1xuXG5pbnRlcmZhY2UgU2F2ZWRQcm9ncmVzcyB7XG4gIHB1Ymxpc2hlZElkczogc3RyaW5nW107XG4gIGJlc3RTY29yZTogbnVtYmVyO1xufVxuXG5jbGFzcyBTaWduYWxJblRoZU1hcmdpbkdhbWUge1xuICBwcml2YXRlIHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZ4OiBNYW51c2NyaXB0RnhDYW52YXM7XG4gIHByaXZhdGUgYXVkaW86IE1hbnVzY3JpcHRBdWRpbztcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGhhc2U6IFBsYXlTdWJQaGFzZSA9ICdhbm5vdGF0ZSc7XG4gIHByaXZhdGUgbWFudXNjcmlwdEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVDYXRlZ29yeTogVGFnQ2F0ZWdvcnkgPSAnY2xhaW0nO1xuICBwcml2YXRlIGFjdGl2ZVNsb3RDYXRlZ29yeTogVGFnQ2F0ZWdvcnkgPSAnY2xhaW0nO1xuICBwcml2YXRlIHBsYWNlZFRhZ3MgPSBuZXcgTWFwPHN0cmluZywgUGxhY2VkVGFnPigpO1xuICBwcml2YXRlIHRhZ0hpc3Rvcnk6IEFycmF5PHsgaXNDb3JyZWN0OiBib29sZWFuIH0+ID0gW107XG4gIHByaXZhdGUgbGlua2VkU2xvdHM6IFBhcnRpYWw8UmVjb3JkPFRhZ0NhdGVnb3J5LCBzdHJpbmc+PiA9IHt9O1xuICBwcml2YXRlIGNsYWltU3RyZW5ndGggPSAxMDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHB1Ymxpc2hlZElkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIGJlc3RTY29yZSA9IDA7XG5cbiAgcHJpdmF0ZSBmZWVkYmFja1RleHQgPSAnU2VsZWN0IGEgbHVtaW5vdXMgbWFyZ2luIHRhYiBhYm92ZSwgdGhlbiBjbGljayBvciB0YXAgaGlnaC1zaWduYWwgcGhyYXNlcyBpbiB0aGUgdGV4dC4nO1xuICBwcml2YXRlIGZlZWRiYWNrVG9uZTogJ2luZm8nIHwgJ2dvb2QnIHwgJ2JhZCcgPSAnaW5mbyc7XG4gIHByaXZhdGUgc2hha2luZ1BocmFzZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRzID0gMDtcblxuICBjb25zdHJ1Y3Rvcihyb290OiBIVE1MRWxlbWVudCwgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMucm9vdCA9IHJvb3Q7XG4gICAgdGhpcy5meCA9IG5ldyBNYW51c2NyaXB0RnhDYW52YXMoY2FudmFzKTtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IE1hbnVzY3JpcHRBdWRpbygpO1xuXG4gICAgdGhpcy5sb2FkU2F2ZWRQcm9ncmVzcygpO1xuICAgIHRoaXMuYmluZEdsb2JhbEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGxvYWRTYXZlZFByb2dyZXNzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFByb2dyZXNzPihTVE9SQUdFX0tFWSwge1xuICAgICAgICBwdWJsaXNoZWRJZHM6IFtdLFxuICAgICAgICBiZXN0U2NvcmU6IDAsXG4gICAgICB9KTtcbiAgICAgIGlmIChzYXZlZCAmJiBBcnJheS5pc0FycmF5KHNhdmVkLnB1Ymxpc2hlZElkcykpIHtcbiAgICAgICAgc2F2ZWQucHVibGlzaGVkSWRzLmZvckVhY2goKGlkKSA9PiB0aGlzLnB1Ymxpc2hlZElkcy5hZGQoaWQpKTtcbiAgICAgIH1cbiAgICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQuYmVzdFNjb3JlID09PSAnbnVtYmVyJykge1xuICAgICAgICB0aGlzLmJlc3RTY29yZSA9IHNhdmVkLmJlc3RTY29yZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNhZmUgZmFsbGJhY2tcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RQcm9ncmVzcygpOiB2b2lkIHtcbiAgICBzYXZlU3RhdGU8U2F2ZWRQcm9ncmVzcz4oU1RPUkFHRV9LRVksIHtcbiAgICAgIHB1Ymxpc2hlZElkczogQXJyYXkuZnJvbSh0aGlzLnB1Ymxpc2hlZElkcyksXG4gICAgICBiZXN0U2NvcmU6IHRoaXMuYmVzdFNjb3JlLFxuICAgIH0pLmNhdGNoKCgpID0+IHtcbiAgICAgIC8vIElnbm9yZSBzdG9yYWdlIGZhaWx1cmVzXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldCBtYW51c2NyaXB0KCk6IE1hbnVzY3JpcHREZWYge1xuICAgIHJldHVybiBNQU5VU0NSSVBUU1t0aGlzLm1hbnVzY3JpcHRJbmRleF07XG4gIH1cblxuICBwcml2YXRlIGdldCB0YWdzVXNlZCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnRhZ0hpc3RvcnkubGVuZ3RoO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXQgdGFnc1JlbWFpbmluZygpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLm1heCgwLCBUQUdfQlVER0VUIC0gdGhpcy50YWdzVXNlZCk7XG4gIH1cblxuICBwcml2YXRlIGdldFZhbGlkVGFnc0J5Q2F0ZWdvcnkoY2F0OiBUYWdDYXRlZ29yeSk6IFBsYWNlZFRhZ1tdIHtcbiAgICBjb25zdCBsaXN0OiBQbGFjZWRUYWdbXSA9IFtdO1xuICAgIGZvciAoY29uc3QgdGFnIG9mIHRoaXMucGxhY2VkVGFncy52YWx1ZXMoKSkge1xuICAgICAgaWYgKHRhZy5pc0NvcnJlY3QgJiYgdGFnLmNob3NlbkNhdGVnb3J5ID09PSBjYXQpIHtcbiAgICAgICAgbGlzdC5wdXNoKHRhZyk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBsaXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXQgdmFsaWRUYWdzQ291bnQoKTogbnVtYmVyIHtcbiAgICBsZXQgbiA9IDA7XG4gICAgZm9yIChjb25zdCB0YWcgb2YgdGhpcy5wbGFjZWRUYWdzLnZhbHVlcygpKSB7XG4gICAgICBpZiAodGFnLmlzQ29ycmVjdCkgbisrO1xuICAgIH1cbiAgICByZXR1cm4gbjtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0IG1pc2FwcGxpZWRDb3VudCgpOiBudW1iZXIge1xuICAgIGxldCBuID0gMDtcbiAgICBmb3IgKGNvbnN0IHRhZyBvZiB0aGlzLnBsYWNlZFRhZ3MudmFsdWVzKCkpIHtcbiAgICAgIGlmICghdGFnLmlzQ29ycmVjdCkgbisrO1xuICAgIH1cbiAgICByZXR1cm4gbjtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0IGhhc0FsbEZvdXJDYXRlZ29yaWVzKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiBDQVRFR09SWV9PUkRFUi5ldmVyeSgoY2F0KSA9PiB0aGlzLmdldFZhbGlkVGFnc0J5Q2F0ZWdvcnkoY2F0KS5sZW5ndGggPiAwKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0IGxpbmtlZFNsb3RzQ291bnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gQ0FURUdPUllfT1JERVIuZmlsdGVyKChjYXQpID0+IEJvb2xlYW4odGhpcy5saW5rZWRTbG90c1tjYXRdKSkubGVuZ3RoO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kUGhyYXNlQnlJZChwaHJhc2VJZDogc3RyaW5nKTogUGhyYXNlU2VnbWVudCB8IG51bGwge1xuICAgIGZvciAoY29uc3QgcGFyYSBvZiB0aGlzLm1hbnVzY3JpcHQucGFyYWdyYXBocykge1xuICAgICAgZm9yIChjb25zdCBzZWcgb2YgcGFyYSkge1xuICAgICAgICBpZiAoc2VnLmlkID09PSBwaHJhc2VJZCkgcmV0dXJuIHNlZztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlSdXN0bGUoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBoYXNlID0gJ2Fubm90YXRlJztcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdENhdGVnb3J5KGNhdDogVGFnQ2F0ZWdvcnkpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuYWN0aXZlQ2F0ZWdvcnkgIT09IGNhdCkge1xuICAgICAgdGhpcy5hY3RpdmVDYXRlZ29yeSA9IGNhdDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVRhYigpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdGFnUGhyYXNlKHBocmFzZUlkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2Fubm90YXRlJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnRhZ3NSZW1haW5pbmcgPD0gMCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnBsYWNlZFRhZ3MuaGFzKHBocmFzZUlkKSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3Qgc2VnID0gdGhpcy5maW5kUGhyYXNlQnlJZChwaHJhc2VJZCk7XG4gICAgaWYgKCFzZWcgfHwgIXNlZy5pZCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgY2hvc2VuID0gdGhpcy5hY3RpdmVDYXRlZ29yeTtcbiAgICBjb25zdCBleHBlY3RlZCA9IHNlZy5leHBlY3RlZCA/PyBudWxsO1xuICAgIGNvbnN0IGlzQ29ycmVjdCA9IGV4cGVjdGVkICE9PSBudWxsICYmIGV4cGVjdGVkID09PSBjaG9zZW47XG4gICAgY29uc3QgcGVuYWx0eSA9IGlzQ29ycmVjdCA/IDAgOiBleHBlY3RlZCA9PT0gbnVsbCA/IEZJTExFUl9QRU5BTFRZIDogV1JPTkdfQ0FURUdPUllfUEVOQUxUWTtcblxuICAgIGlmIChwZW5hbHR5ID4gMCkge1xuICAgICAgdGhpcy5jbGFpbVN0cmVuZ3RoID0gTWF0aC5tYXgoMTUsIHRoaXMuY2xhaW1TdHJlbmd0aCAtIHBlbmFsdHkpO1xuICAgIH1cblxuICAgIGNvbnN0IHBsYWNlZDogUGxhY2VkVGFnID0ge1xuICAgICAgcGhyYXNlSWQsXG4gICAgICBjaG9zZW5DYXRlZ29yeTogY2hvc2VuLFxuICAgICAgZXhwZWN0ZWRDYXRlZ29yeTogZXhwZWN0ZWQsXG4gICAgICBpc0NvcnJlY3QsXG4gICAgICBwZW5hbHR5LFxuICAgICAgc25pcHBldDogc2VnLnNuaXBwZXQgfHwgc2VnLnRleHQsXG4gICAgfTtcblxuICAgIHRoaXMucGxhY2VkVGFncy5zZXQocGhyYXNlSWQsIHBsYWNlZCk7XG4gICAgdGhpcy50YWdIaXN0b3J5LnB1c2goeyBpc0NvcnJlY3QgfSk7XG5cbiAgICAvLyBTcGF3biBwYXJ0aWNsZSBidXJzdCBhdCBwaHJhc2UgY29vcmRpbmF0ZXNcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLXBocmFzZS1pZD1cIiR7cGhyYXNlSWR9XCJdYCk7XG4gICAgaWYgKGVsKSB7XG4gICAgICBjb25zdCByZWN0ID0gZWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBjeCA9IHJlY3QubGVmdCArIHJlY3Qud2lkdGggKiAwLjU7XG4gICAgICBjb25zdCBjeSA9IHJlY3QudG9wICsgcmVjdC5oZWlnaHQgKiAwLjU7XG4gICAgICB0aGlzLmZ4LnNwYXduVGFnQnVyc3QoY3gsIGN5LCBpc0NvcnJlY3QgPyBDQVRFR09SSUVTW2Nob3Nlbl0uY29sb3IgOiAnI2UwNGY1ZicsIGlzQ29ycmVjdCk7XG4gICAgfVxuXG4gICAgaWYgKGlzQ29ycmVjdCkge1xuICAgICAgdGhpcy5zY29yZSArPSAxMjU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlUYWdHb29kKCk7XG4gICAgICB0aGlzLmZlZWRiYWNrVG9uZSA9ICdnb29kJztcbiAgICAgIHRoaXMuZmVlZGJhY2tUZXh0ID0gc2VnLnNpZ25hbE5vdGUgfHwgYFN0cm9uZyBzaWduYWwgdGFnZ2VkIHVuZGVyICR7Q0FURUdPUklFU1tjaG9zZW5dLmxhYmVsfS5gO1xuICAgICAgdGhpcy5zaGFraW5nUGhyYXNlSWQgPSBudWxsO1xuXG4gICAgICAvLyBBdXRvLXNlbGVjdCBuZXh0IHVuY29sbGVjdGVkIGNhdGVnb3J5IGZvciBzbW9vdGggZmxvdyBpZiB0aGlzIGNhdGVnb3J5IG5vdyBoYXMgMiB0YWdzXG4gICAgICBpZiAodGhpcy5nZXRWYWxpZFRhZ3NCeUNhdGVnb3J5KGNob3NlbikubGVuZ3RoID49IDIpIHtcbiAgICAgICAgY29uc3QgbmV4dE1pc3NpbmcgPSBDQVRFR09SWV9PUkRFUi5maW5kKChjKSA9PiB0aGlzLmdldFZhbGlkVGFnc0J5Q2F0ZWdvcnkoYykubGVuZ3RoID09PSAwKTtcbiAgICAgICAgaWYgKG5leHRNaXNzaW5nKSB7XG4gICAgICAgICAgdGhpcy5hY3RpdmVDYXRlZ29yeSA9IG5leHRNaXNzaW5nO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVRhZ0JhZCgpO1xuICAgICAgdGhpcy5mZWVkYmFja1RvbmUgPSAnYmFkJztcbiAgICAgIHRoaXMuc2hha2luZ1BocmFzZUlkID0gcGhyYXNlSWQ7XG4gICAgICBpZiAoZXhwZWN0ZWQgPT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5mZWVkYmFja1RleHQgPSBgJHtzZWcuZmlsbGVyTm90ZSB8fCAnTG93LXNpZ25hbCBmaWxsZXIuJ30gKC0ke3BlbmFsdHl9JSBDbGFpbSBTdHJlbmd0aClgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5mZWVkYmFja1RleHQgPSBgTWlzYXBwbGllZCB0YWc6IHRoaXMgaXMgJHtDQVRFR09SSUVTW2V4cGVjdGVkXS5sYWJlbH0sIG5vdCAke0NBVEVHT1JJRVNbY2hvc2VuXS5sYWJlbH0uICgtJHtwZW5hbHR5fSUgQ2xhaW0gU3RyZW5ndGgpYDtcbiAgICAgIH1cbiAgICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZSgxOCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgYnVkZ2V0IGV4aGF1c3Rpb25cbiAgICBpZiAodGhpcy50YWdzUmVtYWluaW5nID09PSAwKSB7XG4gICAgICBpZiAodGhpcy5oYXNBbGxGb3VyQ2F0ZWdvcmllcyAmJiB0aGlzLmNsYWltU3RyZW5ndGggPj0gTUlOX1BVQkxJU0hfU1RSRU5HVEgpIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdsaW5rJztcbiAgICAgICAgdGhpcy5hY3RpdmVTbG90Q2F0ZWdvcnkgPSBDQVRFR09SWV9PUkRFUi5maW5kKChjKSA9PiAhdGhpcy5saW5rZWRTbG90c1tjXSkgfHwgJ2NsYWltJztcbiAgICAgICAgdGhpcy5mZWVkYmFja1RvbmUgPSAnaW5mbyc7XG4gICAgICAgIHRoaXMuZmVlZGJhY2tUZXh0ID0gJ1RhZyBidWRnZXQgY29tcGxldGUhIExpbmsgeW91ciA0IGV2aWRlbmNlIGNhdGVnb3JpZXMgaW50byB0aGUgQW5hbHl0aWNhbCBDbGFpbS4nO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlSdXN0bGUoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnd2Vha2VuZWQnO1xuICAgICAgICB0aGlzLmZlZWRiYWNrVG9uZSA9ICdiYWQnO1xuICAgICAgICB0aGlzLmZlZWRiYWNrVGV4dCA9XG4gICAgICAgICAgdGhpcy5jbGFpbVN0cmVuZ3RoIDwgTUlOX1BVQkxJU0hfU1RSRU5HVEhcbiAgICAgICAgICAgID8gJ1RvbyBtYW55IG1pc2FwcGxpZWQgdGFncyB3ZWFrZW5lZCB5b3VyIGFuYWx5dGljYWwgY2xhaW0gYmVsb3cgcHVibGljYXRpb24gc3RhbmRhcmQuJ1xuICAgICAgICAgICAgOiAnVGFnIGJ1ZGdldCBleGhhdXN0ZWQgd2l0aG91dCBjYXB0dXJpbmcgYWxsIDQgY2xvc2UtcmVhZGluZyBzaWduYWxzLic7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmhhc0FsbEZvdXJDYXRlZ29yaWVzICYmIHRoaXMucGhhc2UgPT09ICdhbm5vdGF0ZScpIHtcbiAgICAgIC8vIEhpbnQgdGhhdCB0aGUgbGlua2VyIGlzIHVubG9ja2VkXG4gICAgICBpZiAoaXNDb3JyZWN0KSB7XG4gICAgICAgIHRoaXMuZmVlZGJhY2tUZXh0ID0gYCR7c2VnLnNpZ25hbE5vdGUgfHwgJ1N0cm9uZyBzaWduYWwhJ30gQWxsIDQgbGVuc2VzIHJlYWR5IFx1MjAxNCBkcmFmdCB5b3VyIGNsYWltIGFueXRpbWUgb3IgdGFnIHJlbWFpbmluZyBzaWduYWxzLmA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jRnhMaW5rcygpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gICAgcmV0dXJuIGlzQ29ycmVjdDtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuTGlua2VyKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICghdGhpcy5oYXNBbGxGb3VyQ2F0ZWdvcmllcykgcmV0dXJuO1xuICAgIHRoaXMucGhhc2UgPSAnbGluayc7XG4gICAgdGhpcy5hY3RpdmVTbG90Q2F0ZWdvcnkgPSBDQVRFR09SWV9PUkRFUi5maW5kKChjKSA9PiAhdGhpcy5saW5rZWRTbG90c1tjXSkgfHwgJ2NsYWltJztcbiAgICB0aGlzLmF1ZGlvLnBsYXlSdXN0bGUoKTtcbiAgICB0aGlzLmZlZWRiYWNrVG9uZSA9ICdpbmZvJztcbiAgICB0aGlzLmZlZWRiYWNrVGV4dCA9ICdDbGljayBvciB0YXAgeW91ciB0YWdnZWQgZXZpZGVuY2UgYmVsb3cgdG8gbGluayBlYWNoIGNsYXVzZSBpbnRvIHRoZSBBbmFseXRpY2FsIENsYWltLic7XG4gICAgdGhpcy5zeW5jRnhMaW5rcygpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwdWJsaWMgb3BlbkFubm90YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlID09PSAncHVibGlzaGVkJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnRhZ3NSZW1haW5pbmcgPT09IDAgJiYgIXRoaXMuaGFzQWxsRm91ckNhdGVnb3JpZXMpIHJldHVybjtcbiAgICB0aGlzLnBoYXNlID0gJ2Fubm90YXRlJztcbiAgICB0aGlzLmF1ZGlvLnBsYXlUYWIoKTtcbiAgICB0aGlzLnN5bmNGeExpbmtzKCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBsaW5rRXZpZGVuY2UocGhyYXNlSWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnbGluaycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCB0YWcgPSB0aGlzLnBsYWNlZFRhZ3MuZ2V0KHBocmFzZUlkKTtcbiAgICBpZiAoIXRhZyB8fCAhdGFnLmlzQ29ycmVjdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgY2F0ID0gdGFnLmNob3NlbkNhdGVnb3J5O1xuICAgIHRoaXMubGlua2VkU2xvdHNbY2F0XSA9IHBocmFzZUlkO1xuICAgIHRoaXMuYXVkaW8ucGxheVNsb3RMaW5rKCk7XG5cbiAgICAvLyBBZHZhbmNlIGFjdGl2ZSBzbG90IGhpZ2hsaWdodCB0byBuZXh0IGVtcHR5IHNsb3RcbiAgICBjb25zdCBuZXh0RW1wdHkgPSBDQVRFR09SWV9PUkRFUi5maW5kKChjKSA9PiAhdGhpcy5saW5rZWRTbG90c1tjXSk7XG4gICAgaWYgKG5leHRFbXB0eSkge1xuICAgICAgdGhpcy5hY3RpdmVTbG90Q2F0ZWdvcnkgPSBuZXh0RW1wdHk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZmVlZGJhY2tUb25lID0gJ2dvb2QnO1xuICAgICAgdGhpcy5mZWVkYmFja1RleHQgPSAnQWxsIDQgZXZpZGVuY2UgdGhyZWFkcyBsaW5rZWQhIFN1Ym1pdCB5b3VyIGFuYWx5dGljYWwgcGFyYWdyYXBoIGZvciBwdWJsaWNhdGlvbi4nO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0Z4TGlua3MoKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHN1Ym1pdENsYWltKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnbGluaycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5saW5rZWRTbG90c0NvdW50IDwgNCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgaWYgKHRoaXMuY2xhaW1TdHJlbmd0aCA8IE1JTl9QVUJMSVNIX1NUUkVOR1RIKSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ3dlYWtlbmVkJztcbiAgICAgIHRoaXMuYXVkaW8ucGxheVRhZ0JhZCgpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLnBoYXNlID0gJ3B1Ymxpc2hlZCc7XG4gICAgY29uc3QgYm9udXMgPSBNYXRoLnJvdW5kKHRoaXMuY2xhaW1TdHJlbmd0aCAqIDUpICsgdGhpcy52YWxpZFRhZ3NDb3VudCAqIDUwO1xuICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIH1cbiAgICB0aGlzLnB1Ymxpc2hlZElkcy5hZGQodGhpcy5tYW51c2NyaXB0LmlkKTtcbiAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5R29sZGVuU2VhbCgpO1xuICAgIHRoaXMuZmVlZGJhY2tUb25lID0gJ2dvb2QnO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0ID0gJ1B1YmxpY2F0aW9uLVJlYWR5ISBZb3VyIGFuYWx5dGljYWwgY2xhaW0gaGFzIGJlZW4gc3RhbXBlZCB3aXRoIHRoZSBHb2xkZW4gU2VhbC4nO1xuICAgIHRoaXMuc3luY0Z4TGlua3MoKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuXG4gICAgLy8gVHJpZ2dlciBnb2xkZW4gc2VhbCBwYXJ0aWNsZSBidXJzdCBvdmVyIHRoZSBtYXJnaW4gcGFuZWxcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4ge1xuICAgICAgY29uc3Qgc2VhbEVsID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcignLnNlYWwtbWVkYWxsaW9uLXdyYXAnKSB8fCBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKCcubWFyZ2luLXBhbmVsJyk7XG4gICAgICBpZiAoc2VhbEVsKSB7XG4gICAgICAgIGNvbnN0IHJlY3QgPSBzZWFsRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIHRoaXMuZnguc3Bhd25Hb2xkZW5TZWFsQ2VsZWJyYXRpb24ocmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNSwgcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZ4LnNwYXduR29sZGVuU2VhbENlbGVicmF0aW9uKHdpbmRvdy5pbm5lcldpZHRoICogMC43Miwgd2luZG93LmlubmVySGVpZ2h0ICogMC40Mik7XG4gICAgICB9XG4gICAgfSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVzZXRNYW51c2NyaXB0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlSdXN0bGUoKTtcbiAgICB0aGlzLnBsYWNlZFRhZ3MuY2xlYXIoKTtcbiAgICB0aGlzLnRhZ0hpc3RvcnkgPSBbXTtcbiAgICB0aGlzLmxpbmtlZFNsb3RzID0ge307XG4gICAgdGhpcy5jbGFpbVN0cmVuZ3RoID0gMTAwO1xuICAgIHRoaXMucGhhc2UgPSAnYW5ub3RhdGUnO1xuICAgIHRoaXMuYWN0aXZlQ2F0ZWdvcnkgPSAnY2xhaW0nO1xuICAgIHRoaXMuYWN0aXZlU2xvdENhdGVnb3J5ID0gJ2NsYWltJztcbiAgICB0aGlzLnNoYWtpbmdQaHJhc2VJZCA9IG51bGw7XG4gICAgdGhpcy5mZWVkYmFja1RvbmUgPSAnaW5mbyc7XG4gICAgdGhpcy5mZWVkYmFja1RleHQgPSAnRnJlc2ggbWFyZ2luIHJlYWR5LiBUYWcgaGlnaC1zaWduYWwgcGhyYXNlcyBjYXJlZnVsbHkgd2l0aGluIHlvdXIgOC10YWcgYnVkZ2V0Lic7XG4gICAgdGhpcy5meC5zZXRHb2xkZW5HbG93KGZhbHNlKTtcbiAgICB0aGlzLnN5bmNGeExpbmtzKCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBuZXh0TWFudXNjcmlwdCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbnVzY3JpcHRJbmRleCA9ICh0aGlzLm1hbnVzY3JpcHRJbmRleCArIDEpICUgTUFOVVNDUklQVFMubGVuZ3RoO1xuICAgIHRoaXMucmVzZXRNYW51c2NyaXB0KCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNGeExpbmtzKCk6IHZvaWQge1xuICAgIGNvbnN0IGxpbmtzOiBMaW5rQW5jaG9yW10gPSBbXTtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2xpbmsnIHx8IHRoaXMucGhhc2UgPT09ICdwdWJsaXNoZWQnKSB7XG4gICAgICBmb3IgKGNvbnN0IGNhdCBvZiBDQVRFR09SWV9PUkRFUikge1xuICAgICAgICBjb25zdCBwaWQgPSB0aGlzLmxpbmtlZFNsb3RzW2NhdF07XG4gICAgICAgIGlmIChwaWQpIHtcbiAgICAgICAgICBsaW5rcy5wdXNoKHsgcGhyYXNlSWQ6IHBpZCwgY2F0ZWdvcnk6IGNhdCB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmZ4LnNldExpbmtzKGxpbmtzKTtcbiAgICB0aGlzLmZ4LnNldEdvbGRlbkdsb3codGhpcy5waGFzZSA9PT0gJ3B1Ymxpc2hlZCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kR2xvYmFsRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnJlcGVhdCkgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoZS5rZXkgPT09ICcxJykgdGhpcy5zZWxlY3RDYXRlZ29yeSgnY2xhaW0nKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHRoaXMuc2VsZWN0Q2F0ZWdvcnkoJ3NoaWZ0Jyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzMnKSB0aGlzLnNlbGVjdENhdGVnb3J5KCdkaWN0aW9uJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzQnKSB0aGlzLnNlbGVjdENhdGVnb3J5KCdxdWVzdGlvbicpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ20nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAncicpIHtcbiAgICAgICAgdGhpcy5yZXNldE1hbnVzY3JpcHQoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFbnRlcicgJiYgdGhpcy5waGFzZSA9PT0gJ2xpbmsnICYmIHRoaXMubGlua2VkU2xvdHNDb3VudCA9PT0gNCkge1xuICAgICAgICB0aGlzLnN1Ym1pdENsYWltKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBtYW51c2NyaXB0SW5kZXg6IHRoaXMubWFudXNjcmlwdEluZGV4LFxuICAgICAgbWFudXNjcmlwdElkOiB0aGlzLm1hbnVzY3JpcHQuaWQsXG4gICAgICBhY3RpdmVDYXRlZ29yeTogdGhpcy5hY3RpdmVDYXRlZ29yeSxcbiAgICAgIHRhZ3NSZW1haW5pbmc6IHRoaXMudGFnc1JlbWFpbmluZyxcbiAgICAgIHRhZ3NVc2VkOiB0aGlzLnRhZ3NVc2VkLFxuICAgICAgdmFsaWRUYWdzQ291bnQ6IHRoaXMudmFsaWRUYWdzQ291bnQsXG4gICAgICBtaXNhcHBsaWVkQ291bnQ6IHRoaXMubWlzYXBwbGllZENvdW50LFxuICAgICAgY2xhaW1TdHJlbmd0aDogdGhpcy5jbGFpbVN0cmVuZ3RoLFxuICAgICAgbGlua2VkU2xvdHNDb3VudDogdGhpcy5saW5rZWRTbG90c0NvdW50LFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy50YWdzUmVtYWluaW5nLFxuICAgICAgcHVibGlzaGVkQ291bnQ6IHRoaXMucHVibGlzaGVkSWRzLnNpemUsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgYWN0aXZlQ2F0ZWdvcnk6IHRoaXMuYWN0aXZlQ2F0ZWdvcnksXG4gICAgICAgIHRhZ3NSZW1haW5pbmc6IHRoaXMudGFnc1JlbWFpbmluZyxcbiAgICAgICAgY2xhaW1TdHJlbmd0aDogdGhpcy5jbGFpbVN0cmVuZ3RoLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjAxNikpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5meC5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLmZ4LnJlbmRlcigpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZTogKCkgPT4gc2VsZi5zdGFydEdhbWUoKSxcbiAgICAgIHNlbGVjdENhdGVnb3J5OiAoY2F0KSA9PiBzZWxmLnNlbGVjdENhdGVnb3J5KGNhdCksXG4gICAgICB0YWdQaHJhc2U6IChpZCkgPT4gc2VsZi50YWdQaHJhc2UoaWQpLFxuICAgICAgb3BlbkxpbmtlcjogKCkgPT4gc2VsZi5vcGVuTGlua2VyKCksXG4gICAgICBsaW5rRXZpZGVuY2U6IChpZCkgPT4gc2VsZi5saW5rRXZpZGVuY2UoaWQpLFxuICAgICAgc3VibWl0Q2xhaW06ICgpID0+IHNlbGYuc3VibWl0Q2xhaW0oKSxcbiAgICAgIHJlc2V0TWFudXNjcmlwdDogKCkgPT4gc2VsZi5yZXNldE1hbnVzY3JpcHQoKSxcbiAgICAgIG5leHRNYW51c2NyaXB0OiAoKSA9PiBzZWxmLm5leHRNYW51c2NyaXB0KCksXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRMb29wKCk6IHZvaWQge1xuICAgIGNvbnN0IHRpY2sgPSAodHM6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmxhc3RUcykgdGhpcy5sYXN0VHMgPSB0cztcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKHRzIC0gdGhpcy5sYXN0VHMpIC8gMTAwMCkpO1xuICAgICAgdGhpcy5sYXN0VHMgPSB0cztcbiAgICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5meC5zdGVwKGR0KTtcbiAgICAgICAgdGhpcy5meC5yZW5kZXIoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHJpdmF0ZSBlc2NhcGVIdG1sKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgICByZXR1cm4gc3RyXG4gICAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgICAgLnJlcGxhY2UoLzwvZywgJyZsdDsnKVxuICAgICAgLnJlcGxhY2UoLz4vZywgJyZndDsnKVxuICAgICAgLnJlcGxhY2UoL1wiL2csICcmcXVvdDsnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQnVkZ2V0UGlwcygpOiBzdHJpbmcge1xuICAgIGxldCBodG1sID0gJyc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBUQUdfQlVER0VUOyBpKyspIHtcbiAgICAgIGNvbnN0IGVudHJ5ID0gdGhpcy50YWdIaXN0b3J5W2ldO1xuICAgICAgY29uc3QgY2xzID0gZW50cnkgPyAoZW50cnkuaXNDb3JyZWN0ID8gJ2J1ZGdldC1waXAgdXNlZC1nb29kJyA6ICdidWRnZXQtcGlwIHVzZWQtYmFkJykgOiAnYnVkZ2V0LXBpcCc7XG4gICAgICBodG1sICs9IGA8c3BhbiBjbGFzcz1cIiR7Y2xzfVwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjwvc3Bhbj5gO1xuICAgIH1cbiAgICByZXR1cm4gaHRtbDtcbiAgfVxuXG4gIHByaXZhdGUgd3JhcFBocmFzZVdvcmRzKHRleHQ6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHRleHRcbiAgICAgIC5zcGxpdCgvKFxccyspLylcbiAgICAgIC5tYXAoKHBhcnQpID0+IHtcbiAgICAgICAgaWYgKCFwYXJ0KSByZXR1cm4gJyc7XG4gICAgICAgIGlmICgvXlxccyskLy50ZXN0KHBhcnQpKSByZXR1cm4gcGFydDtcbiAgICAgICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cInB3XCI+JHt0aGlzLmVzY2FwZUh0bWwocGFydCl9PC9zcGFuPmA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQYXJhZ3JhcGhzKCk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHRoaXMubWFudXNjcmlwdC5wYXJhZ3JhcGhzXG4gICAgICAubWFwKChwYXJhKSA9PiB7XG4gICAgICAgIGNvbnN0IGlubmVyID0gcGFyYVxuICAgICAgICAgIC5tYXAoKHNlZykgPT4ge1xuICAgICAgICAgICAgaWYgKCFzZWcuaWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHRoaXMuZXNjYXBlSHRtbChzZWcudGV4dCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBjb25zdCBwbGFjZWQgPSB0aGlzLnBsYWNlZFRhZ3MuZ2V0KHNlZy5pZCk7XG4gICAgICAgICAgICBjb25zdCBjbGFzc2VzID0gWydwaHJhc2Utc3BhbiddO1xuICAgICAgICAgICAgaWYgKHBsYWNlZCkge1xuICAgICAgICAgICAgICBjbGFzc2VzLnB1c2goJ3RhZ2dlZCcpO1xuICAgICAgICAgICAgICBpZiAocGxhY2VkLmlzQ29ycmVjdCkge1xuICAgICAgICAgICAgICAgIGNsYXNzZXMucHVzaChgdGFnZ2VkLSR7cGxhY2VkLmNob3NlbkNhdGVnb3J5fWApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIGNsYXNzZXMucHVzaCgndGFnZ2VkLWJhZCcpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAodGhpcy5zaGFraW5nUGhyYXNlSWQgPT09IHNlZy5pZCkge1xuICAgICAgICAgICAgICBjbGFzc2VzLnB1c2goJ3NoYWtlLWJhZCcpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgY29uc3QgaXNMaW5rZWQgPSBPYmplY3QudmFsdWVzKHRoaXMubGlua2VkU2xvdHMpLmluY2x1ZGVzKHNlZy5pZCk7XG4gICAgICAgICAgICBpZiAoaXNMaW5rZWQpIHtcbiAgICAgICAgICAgICAgY2xhc3Nlcy5wdXNoKCdsaW5rZWQtcHVsc2UnKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJldHVybiBgPHNwYW4gY2xhc3M9XCIke2NsYXNzZXMuam9pbignICcpfVwiIGRhdGEtcGhyYXNlLWlkPVwiJHtzZWcuaWR9XCI+JHt0aGlzLndyYXBQaHJhc2VXb3JkcyhzZWcudGV4dCl9PC9zcGFuPmA7XG4gICAgICAgICAgfSlcbiAgICAgICAgICAuam9pbignJyk7XG4gICAgICAgIHJldHVybiBgPHAgY2xhc3M9XCJtYW51c2NyaXB0LXBcIj4ke2lubmVyfTwvcD5gO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTWFyZ2luQm9keSgpOiBzdHJpbmcge1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAncHVibGlzaGVkJykge1xuICAgICAgY29uc3QgZ3JhZGUgPVxuICAgICAgICB0aGlzLmNsYWltU3RyZW5ndGggPj0gOTVcbiAgICAgICAgICA/ICdTdW1tYSBDdW0gTGF1ZGUnXG4gICAgICAgICAgOiB0aGlzLmNsYWltU3RyZW5ndGggPj0gODBcbiAgICAgICAgICAgID8gJ01hZ25hIEN1bSBMYXVkZSdcbiAgICAgICAgICAgIDogJ0VkaXRvcmlhbCBBcHByb3ZhbCc7XG5cbiAgICAgIGNvbnN0IGFzc2VtYmxlZCA9IHRoaXMubWFudXNjcmlwdC5jbGFpbVRlbXBsYXRlXG4gICAgICAgIC5tYXAoKHBhcnQpID0+IHtcbiAgICAgICAgICBpZiAocGFydC50eXBlID09PSAndGV4dCcpIHJldHVybiB0aGlzLmVzY2FwZUh0bWwocGFydC50ZXh0IHx8ICcnKTtcbiAgICAgICAgICBjb25zdCBjYXQgPSBwYXJ0LmNhdGVnb3J5ITtcbiAgICAgICAgICBjb25zdCBwaWQgPSB0aGlzLmxpbmtlZFNsb3RzW2NhdF07XG4gICAgICAgICAgY29uc3QgdGFnID0gcGlkID8gdGhpcy5wbGFjZWRUYWdzLmdldChwaWQpIDogbnVsbDtcbiAgICAgICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwiY2xhaW0tc2xvdCBmaWxsZWRcIiBkYXRhLWNhdD1cIiR7Y2F0fVwiIGRhdGEtc2xvdC1jYXQ9XCIke2NhdH1cIj4ke3RoaXMuZXNjYXBlSHRtbCh0YWc/LnNuaXBwZXQgfHwgJycpfTwvc3Bhbj5gO1xuICAgICAgICB9KVxuICAgICAgICAuam9pbignJyk7XG5cbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzZWFsLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VhbC1tZWRhbGxpb24td3JhcFwiPlxuICAgICAgICAgICAgPGltZyBjbGFzcz1cInNlYWwtbWVkYWxsaW9uXCIgc3JjPVwiYXNzZXRzL2dvbGRlbl9zZWFsLnBuZ1wiIGFsdD1cIlB1YmxpY2F0aW9uLVJlYWR5IEdvbGRlbiBTZWFsXCI+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzZWFsLXJpYmJvblwiPlB1YmxpY2F0aW9uLVJlYWR5PC9zcGFuPlxuICAgICAgICAgIDxoMyBjbGFzcz1cInNlYWwtaGVhZGxpbmVcIj4ke2dyYWRlfTwvaDM+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNlYWwtc3RhdHNcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzZWFsLXN0YXRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNlYWwtc3RhdC12YWxcIj4ke3RoaXMuY2xhaW1TdHJlbmd0aH0lPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzZWFsLXN0YXQtbGJsXCI+U3RyZW5ndGg8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNlYWwtc3RhdFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VhbC1zdGF0LXZhbFwiPiR7dGhpcy52YWxpZFRhZ3NDb3VudH0vJHt0aGlzLnRhZ3NVc2VkfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VhbC1zdGF0LWxibFwiPlNpZ25hbDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VhbC1zdGF0XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzZWFsLXN0YXQtdmFsXCI+JHt0aGlzLnNjb3JlfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VhbC1zdGF0LWxibFwiPlNjb3JlPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjbGFpbS1kcmFmdC1ib3hcIj4ke2Fzc2VtYmxlZH08L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd3ZWFrZW5lZCcpIHtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzZWFsLWNhcmRcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNlYWwtcmliYm9uXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoOTBkZWcsIzk5MWIxYiwjZTA0ZjVmLCM5OTFiMWIpOyBjb2xvcjogI2ZmZjtcIj5EcmFmdCBXZWFrZW5lZDwvc3Bhbj5cbiAgICAgICAgICA8aDMgY2xhc3M9XCJzZWFsLWhlYWRsaW5lXCIgc3R5bGU9XCJjb2xvcjogI2ZkYTRhZjtcIj5Ob3QgWWV0IFB1YmxpY2F0aW9uLVJlYWR5PC9oMz5cbiAgICAgICAgICA8cCBjbGFzcz1cImxlbnMtY2FyZC1kZXNjXCIgc3R5bGU9XCJ0ZXh0LWFsaWduOmNlbnRlcjtcIj5cbiAgICAgICAgICAgICR7dGhpcy5jbGFpbVN0cmVuZ3RoIDwgTUlOX1BVQkxJU0hfU1RSRU5HVEhcbiAgICAgICAgICAgICAgPyBgTWlzYXBwbGllZCB0YWdzIGRyb3BwZWQgQ2xhaW0gU3RyZW5ndGggdG8gJHt0aGlzLmNsYWltU3RyZW5ndGh9JSAobWluaW11bSAke01JTl9QVUJMSVNIX1NUUkVOR1RIfSUgcmVxdWlyZWQpLmBcbiAgICAgICAgICAgICAgOiBgWW91IHJhbiBvdXQgb2YgeW91ciA4LXRhZyBidWRnZXQgYmVmb3JlIGNhcHR1cmluZyBhdCBsZWFzdCBvbmUgc2lnbmFsIGluIGFsbCA0IGxlbnNlcy5gfVxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VhbC1zdGF0c1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNlYWwtc3RhdFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VhbC1zdGF0LXZhbFwiPiR7dGhpcy5jbGFpbVN0cmVuZ3RofSU8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNlYWwtc3RhdC1sYmxcIj5TdHJlbmd0aDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VhbC1zdGF0XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzZWFsLXN0YXQtdmFsXCI+JHt0aGlzLnZhbGlkVGFnc0NvdW50fTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VhbC1zdGF0LWxibFwiPlZhbGlkPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzZWFsLXN0YXRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNlYWwtc3RhdC12YWxcIj4ke3RoaXMubWlzYXBwbGllZENvdW50fTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VhbC1zdGF0LWxibFwiPk1pc2FwcGxpZWQ8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdsaW5rJykge1xuICAgICAgY29uc3QgdGVtcGxhdGVIdG1sID0gdGhpcy5tYW51c2NyaXB0LmNsYWltVGVtcGxhdGVcbiAgICAgICAgLm1hcCgocGFydCkgPT4ge1xuICAgICAgICAgIGlmIChwYXJ0LnR5cGUgPT09ICd0ZXh0JykgcmV0dXJuIHRoaXMuZXNjYXBlSHRtbChwYXJ0LnRleHQgfHwgJycpO1xuICAgICAgICAgIGNvbnN0IGNhdCA9IHBhcnQuY2F0ZWdvcnkhO1xuICAgICAgICAgIGNvbnN0IHBpZCA9IHRoaXMubGlua2VkU2xvdHNbY2F0XTtcbiAgICAgICAgICBjb25zdCB0YWcgPSBwaWQgPyB0aGlzLnBsYWNlZFRhZ3MuZ2V0KHBpZCkgOiBudWxsO1xuICAgICAgICAgIGNvbnN0IGlzQWN0aXZlID0gdGhpcy5hY3RpdmVTbG90Q2F0ZWdvcnkgPT09IGNhdDtcbiAgICAgICAgICBjb25zdCBjbHMgPSBbJ2NsYWltLXNsb3QnXTtcbiAgICAgICAgICBpZiAodGFnKSBjbHMucHVzaCgnZmlsbGVkJyk7XG4gICAgICAgICAgaWYgKGlzQWN0aXZlKSBjbHMucHVzaCgnYWN0aXZlLXNsb3QnKTtcbiAgICAgICAgICByZXR1cm4gYDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiJHtjbHMuam9pbignICcpfVwiIGRhdGEtY2F0PVwiJHtjYXR9XCIgZGF0YS1zbG90LWNhdD1cIiR7Y2F0fVwiIGRhdGEtc2VsZWN0LXNsb3Q9XCIke2NhdH1cIj4ke3RoaXMuZXNjYXBlSHRtbCh0YWcgPyB0YWcuc25pcHBldCA6IHBhcnQucGxhY2Vob2xkZXIgfHwgYFsgJHtDQVRFR09SSUVTW2NhdF0uc2hvcnRMYWJlbH0gXWApfTwvYnV0dG9uPmA7XG4gICAgICAgIH0pXG4gICAgICAgIC5qb2luKCcnKTtcblxuICAgICAgY29uc3QgYWN0aXZlQ2F0ID0gdGhpcy5hY3RpdmVTbG90Q2F0ZWdvcnk7XG4gICAgICBjb25zdCBtYXRjaGluZ1RhZ3MgPSB0aGlzLmdldFZhbGlkVGFnc0J5Q2F0ZWdvcnkoYWN0aXZlQ2F0KTtcbiAgICAgIGNvbnN0IGFsbFZhbGlkID0gQ0FURUdPUllfT1JERVIuZmxhdE1hcCgoYykgPT4gdGhpcy5nZXRWYWxpZFRhZ3NCeUNhdGVnb3J5KGMpKTtcblxuICAgICAgY29uc3QgdHJheUh0bWwgPSAobWF0Y2hpbmdUYWdzLmxlbmd0aCA+IDAgPyBtYXRjaGluZ1RhZ3MgOiBhbGxWYWxpZClcbiAgICAgICAgLm1hcCgodCkgPT4ge1xuICAgICAgICAgIGNvbnN0IGlzTGlua2VkID0gdGhpcy5saW5rZWRTbG90c1t0LmNob3NlbkNhdGVnb3J5XSA9PT0gdC5waHJhc2VJZDtcbiAgICAgICAgICBjb25zdCBtZXRhID0gQ0FURUdPUklFU1t0LmNob3NlbkNhdGVnb3J5XTtcbiAgICAgICAgICBjb25zdCBmb3JtYXR0ZWRTbmlwcGV0ID0gdC5zbmlwcGV0LnN0YXJ0c1dpdGgoJ1x1MjAxQycpID8gdC5zbmlwcGV0IDogYFx1MjAxQyR7dC5zbmlwcGV0fVx1MjAxRGA7XG4gICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiZXYtY2hpcCBzZWxlY3RhYmxlICR7aXNMaW5rZWQgPyAnbGlua2VkJyA6ICcnfVwiIGRhdGEtbGluay1waHJhc2U9XCIke3QucGhyYXNlSWR9XCI+XG4gICAgICAgICAgICAgIDxzcGFuPiR7dGhpcy5lc2NhcGVIdG1sKGZvcm1hdHRlZFNuaXBwZXQpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJldi1jaGlwLWJhZGdlXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7bWV0YS5jb2xvcn07IGNvbG9yOiMxZDE1MTA7XCI+JHtpc0xpbmtlZCA/ICdMaW5rZWQnIDogYExpbmsgJHttZXRhLnNob3J0TGFiZWx9YH08L3NwYW4+XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICBgO1xuICAgICAgICB9KVxuICAgICAgICAuam9pbignJyk7XG5cbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjbGFpbS1kcmFmdC1ib3hcIj4ke3RlbXBsYXRlSHRtbH08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxpbmtlci10cmF5LXRpdGxlXCI+VGFnZ2VkIEV2aWRlbmNlIFx1MjAxNCAke0NBVEVHT1JJRVNbYWN0aXZlQ2F0XS5sYWJlbH0gKHRhcCB0byBsaW5rKTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibGlua2VyLXRyYXlcIj4ke3RyYXlIdG1sfTwvZGl2PlxuICAgICAgYDtcbiAgICB9XG5cbiAgICAvLyBEZWZhdWx0OiBBbm5vdGF0ZSBtb2RlXG4gICAgY29uc3QgYWN0aXZlTWV0YSA9IENBVEVHT1JJRVNbdGhpcy5hY3RpdmVDYXRlZ29yeV07XG4gICAgY29uc3QgZ3JvdXBzSHRtbCA9IENBVEVHT1JZX09SREVSLm1hcCgoY2F0KSA9PiB7XG4gICAgICBjb25zdCBtZXRhID0gQ0FURUdPUklFU1tjYXRdO1xuICAgICAgY29uc3QgaXRlbXMgPSB0aGlzLmdldFZhbGlkVGFnc0J5Q2F0ZWdvcnkoY2F0KTtcbiAgICAgIGNvbnN0IGNoaXBzID1cbiAgICAgICAgaXRlbXMubGVuZ3RoID09PSAwXG4gICAgICAgICAgPyBgPGRpdiBjbGFzcz1cImV2LWVtcHR5XCI+Tm8gJHttZXRhLnNob3J0TGFiZWwudG9Mb3dlckNhc2UoKX0gdGFnZ2VkIHlldDwvZGl2PmBcbiAgICAgICAgICA6IGl0ZW1zXG4gICAgICAgICAgICAgIC5tYXAoKHQpID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCBmb3JtYXR0ZWRTbmlwcGV0ID0gdC5zbmlwcGV0LnN0YXJ0c1dpdGgoJ1x1MjAxQycpID8gdC5zbmlwcGV0IDogYFx1MjAxQyR7dC5zbmlwcGV0fVx1MjAxRGA7XG4gICAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImV2LWNoaXBcIj5cbiAgICAgICAgICAgICAgICA8c3Bhbj4ke3RoaXMuZXNjYXBlSHRtbChmb3JtYXR0ZWRTbmlwcGV0KX08L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgYDtcbiAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgLmpvaW4oJycpO1xuXG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZXYtZ3JvdXBcIiBkYXRhLWNhdD1cIiR7Y2F0fVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJldi1ncm91cC1oZWFkXCI+XG4gICAgICAgICAgICA8c3Bhbj4ke21ldGEubGFiZWx9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+JHtpdGVtcy5sZW5ndGh9IC8gMjwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZXYtY2hpcC1saXN0XCI+JHtjaGlwc308L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJsZW5zLWNhcmRcIiBkYXRhLWNhdD1cIiR7YWN0aXZlTWV0YS5pZH1cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxlbnMtY2FyZC10aXRsZVwiPkFjdGl2ZSBMZW5zIFske2FjdGl2ZU1ldGEuaG90a2V5fV06ICR7YWN0aXZlTWV0YS5sYWJlbH08L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJsZW5zLWNhcmQtZGVzY1wiPiR7YWN0aXZlTWV0YS5ndWlkZX08L3A+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJldmlkZW5jZS1ncm91cHNcIj4ke2dyb3Vwc0h0bWx9PC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTWFyZ2luRm9vdGVyKCk6IHN0cmluZyB7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdwdWJsaXNoZWQnKSB7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInNlY29uZGFyeS1jdGFcIiBkYXRhLWFjdGlvbj1cInJlc2V0XCI+UmVwbGF5PC9idXR0b24+XG4gICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwicHJpbWFyeS1jdGFcIiBkYXRhLWFjdGlvbj1cIm5leHRcIj5OZXh0IE1hbnVzY3JpcHQgXHUyMTkyPC9idXR0b24+XG4gICAgICBgO1xuICAgIH1cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3dlYWtlbmVkJykge1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGRhdGEtYWN0aW9uPVwicmVzZXRcIj5SZXZpc2UgTWFudXNjcmlwdDwvYnV0dG9uPlxuICAgICAgYDtcbiAgICB9XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdsaW5rJykge1xuICAgICAgY29uc3QgcmVhZHkgPSB0aGlzLmxpbmtlZFNsb3RzQ291bnQgPT09IDQ7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInByaW1hcnktY3RhXCIgZGF0YS1hY3Rpb249XCJzdWJtaXRcIiAke3JlYWR5ID8gJycgOiAnZGlzYWJsZWQnfT5cbiAgICAgICAgICAke3JlYWR5ID8gJ1N0YW1wICYgU3VibWl0IENsYWltJyA6IGBMaW5rIEV2aWRlbmNlICgke3RoaXMubGlua2VkU2xvdHNDb3VudH0gLyA0KWB9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgYDtcbiAgICB9XG4gICAgY29uc3QgY2FuTGluayA9IHRoaXMuaGFzQWxsRm91ckNhdGVnb3JpZXM7XG4gICAgcmV0dXJuIGBcbiAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwicHJpbWFyeS1jdGFcIiBkYXRhLWFjdGlvbj1cIm9wZW4tbGlua2VyXCIgJHtjYW5MaW5rID8gJycgOiAnZGlzYWJsZWQnfT5cbiAgICAgICAgJHtjYW5MaW5rID8gJ0RyYWZ0IEFuYWx5dGljYWwgQ2xhaW0gXHUyMTkyJyA6ICdUYWcgMSsgU2lnbmFsIGluIEFsbCA0IExlbnNlcyd9XG4gICAgICA8L2J1dHRvbj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaXRsZU92ZXJsYXkoKTogc3RyaW5nIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICd0aXRsZScpIHJldHVybiAnJztcbiAgICBjb25zdCBpc0NvYXJzZSA9IHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBjb25zdCBzd2F0Y2hlcyA9IENBVEVHT1JZX09SREVSLm1hcCgoY2F0KSA9PiB7XG4gICAgICBjb25zdCBtZXRhID0gQ0FURUdPUklFU1tjYXRdO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInN3YXRjaC1waWxsXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzd2F0Y2gtZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7bWV0YS5jb2xvcn07IGJveC1zaGFkb3c6IDAgMCA4cHggJHttZXRhLmdsb3d9O1wiPjwvc3Bhbj5cbiAgICAgICAgICA8c3Bhbj4ke21ldGEubGFiZWx9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLW92ZXJsYXlcIiBpZD1cInRpdGxlLW92ZXJsYXlcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWZvbGlvXCI+XG4gICAgICAgICAgPGltZyBjbGFzcz1cInRpdGxlLWVtYmxlbVwiIHNyYz1cImFzc2V0cy9xdWlsbF9lbWJsZW0ucG5nXCIgYWx0PVwiRm91bnRhaW4gUGVuIE5pYlwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1raWNrZXJcIj5EaWdpdGFsIFNlbWluYXIgQ2xvc2UtUmVhZGluZzwvZGl2PlxuICAgICAgICAgIDxoMSBjbGFzcz1cInRpdGxlLWhlYWRpbmdcIj5TaWduYWwgaW4gdGhlIE1hcmdpbjwvaDE+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ0aXRsZS1zdWJ0aXRsZVwiPlxuICAgICAgICAgICAgQ3VyYXRlIDggaGlnaC1zaWduYWwgYW5ub3RhdGlvbnMgYWNyb3NzIGEgZGVuc2UgMjUwLXdvcmQgbWFudXNjcmlwdCwgYXZvaWQgbG93LXNpZ25hbCBmaWxsZXIsIGFuZCBsaW5rIHlvdXIgZXZpZGVuY2UgaW50byBhIHB1YmxpY2F0aW9uLXJlYWR5IGNsYWltLlxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtc3dhdGNoZXNcIj4ke3N3YXRjaGVzfTwvZGl2PlxuICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwicHJpbWFyeS1jdGEgdGl0bGUtc3RhcnQtYnRuXCIgZGF0YS1hY3Rpb249XCJzdGFydFwiPk9wZW4gTWFudXNjcmlwdDwvYnV0dG9uPlxuICAgICAgICAgIDxwIGNsYXNzPVwidGl0bGUtaGludFwiPiR7aXNDb2Fyc2UgPyAnVGFwIGEgY29sb3IgdGFiLCB0aGVuIHRhcCBwaHJhc2VzIGluIHRoZSBtYW51c2NyaXB0JyA6ICdDbGljayB0YWJzIChvciBwcmVzcyAxXHUyMDEzNCkgdG8gc3dpdGNoIGxlbnNlcyBcdTIwMjIgOC10YWcgYnVkZ2V0J308L3A+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5yb290LmlubmVySFRNTCA9IHRoaXMucmVuZGVyVGl0bGVPdmVybGF5KCk7XG4gICAgICB0aGlzLmF0dGFjaERvbUxpc3RlbmVycygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHN0cmVuZ3RoQ2xzID1cbiAgICAgIHRoaXMuY2xhaW1TdHJlbmd0aCA8IE1JTl9QVUJMSVNIX1NUUkVOR1RIXG4gICAgICAgID8gJ3N0cmVuZ3RoLWJhci1maWxsIGRhbmdlcidcbiAgICAgICAgOiB0aGlzLmNsYWltU3RyZW5ndGggPCA4MFxuICAgICAgICAgID8gJ3N0cmVuZ3RoLWJhci1maWxsIHdhcm4nXG4gICAgICAgICAgOiAnc3RyZW5ndGgtYmFyLWZpbGwnO1xuXG4gICAgY29uc3QgdGFic0h0bWwgPSBDQVRFR09SWV9PUkRFUi5tYXAoKGNhdCkgPT4ge1xuICAgICAgY29uc3QgbWV0YSA9IENBVEVHT1JJRVNbY2F0XTtcbiAgICAgIGNvbnN0IGNvdW50ID0gdGhpcy5nZXRWYWxpZFRhZ3NCeUNhdGVnb3J5KGNhdCkubGVuZ3RoO1xuICAgICAgY29uc3QgYWN0aXZlID0gdGhpcy5hY3RpdmVDYXRlZ29yeSA9PT0gY2F0ID8gJ2FjdGl2ZScgOiAnJztcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiY2F0LXRhYiAke2FjdGl2ZX1cIiBkYXRhLWNhdD1cIiR7Y2F0fVwiIGRhdGEtc2VsZWN0LWNhdD1cIiR7Y2F0fVwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGFiLWRvdFwiPjwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInRhYi1sYWJlbFwiPiR7bWV0YS5sYWJlbH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0YWItY291bnRcIj4ke2NvdW50fS8yPC9zcGFuPlxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICBjb25zdCBwdWJsaXNoZWRDbHMgPSB0aGlzLnBoYXNlID09PSAncHVibGlzaGVkJyA/ICdwdWJsaXNoZWQtZ2xvdycgOiAnJztcblxuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8aGVhZGVyIGNsYXNzPVwiaHVkLWJhclwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWJyYW5kXCI+XG4gICAgICAgICAgPGltZyBjbGFzcz1cImh1ZC1wZW4taWNvblwiIHNyYz1cImFzc2V0cy9xdWlsbF9lbWJsZW0ucG5nXCIgYWx0PVwiXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC10aXRsZS1ncm91cFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtZ2FtZS10aXRsZVwiPlNpZ25hbCBpbiB0aGUgTWFyZ2luPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtbWFudXNjcmlwdC1uYW1lXCI+JHt0aGlzLm1hbnVzY3JpcHQucm9tYW59OiAke3RoaXMuZXNjYXBlSHRtbCh0aGlzLm1hbnVzY3JpcHQudGl0bGUpfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtbWV0ZXJzXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLWJsb2NrXCIgdGl0bGU9XCJSZW1haW5pbmcgYW5ub3RhdGlvbiB0YWdzIG91dCBvZiA4XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldGVyLWxhYmVsXCI+QnVkZ2V0PC9zcGFuPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJ1ZGdldC1waXBzXCI+JHt0aGlzLnJlbmRlckJ1ZGdldFBpcHMoKX08L2Rpdj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYnVkZ2V0LWNvdW50XCI+JHt0aGlzLnRhZ3NSZW1haW5pbmd9LyR7VEFHX0JVREdFVH08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLWJsb2NrXCIgdGl0bGU9XCJDbGFpbSBTdHJlbmd0aCBwZXJtYW5lbnRseSBkcm9wcyBvbiBtaXNhcHBsaWVkIHRhZ3NcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWV0ZXItbGFiZWxcIj5TdHJlbmd0aDwvc3Bhbj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdHJlbmd0aC1iYXItd3JhcFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiJHtzdHJlbmd0aENsc31cIiBzdHlsZT1cIndpZHRoOiAke3RoaXMuY2xhaW1TdHJlbmd0aH0lO1wiPjwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0cmVuZ3RoLXZhbFwiPiR7dGhpcy5jbGFpbVN0cmVuZ3RofSU8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWFjdGlvbnNcIj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImh1ZC1idG5cIiBkYXRhLWFjdGlvbj1cImN5Y2xlLW1zXCIgdGl0bGU9XCJTd2l0Y2ggTWFudXNjcmlwdFwiPiR7dGhpcy5tYW51c2NyaXB0SW5kZXggKyAxfS8ke01BTlVTQ1JJUFRTLmxlbmd0aH08L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImh1ZC1idG5cIiBkYXRhLWFjdGlvbj1cInJlc2V0XCIgdGl0bGU9XCJSZXNldCBNYW51c2NyaXB0XCI+UmVzZXQ8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImh1ZC1idG5cIiBkYXRhLWFjdGlvbj1cIm11dGVcIiB0aXRsZT1cIlRvZ2dsZSBBdWRpb1wiPiR7dGhpcy5hdWRpby5pc011dGVkKCkgPyAnTXV0ZWQnIDogJ1NvdW5kJ308L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2hlYWRlcj5cblxuICAgICAgPG1haW4gY2xhc3M9XCJkZXNrLXdvcmtzcGFjZVwiPlxuICAgICAgICA8c2VjdGlvbiBjbGFzcz1cIm1hbnVzY3JpcHQtY29sdW1uXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNhdGVnb3J5LXRhYnNcIiByb2xlPVwidGFibGlzdFwiIGFyaWEtbGFiZWw9XCJDbG9zZS1SZWFkaW5nIExlbnNlc1wiPlxuICAgICAgICAgICAgJHt0YWJzSHRtbH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YXJ0aWNsZSBjbGFzcz1cInBhcmNobWVudC1zaGVldCAke3B1Ymxpc2hlZENsc31cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYXJjaG1lbnQtaGVhZGVyXCI+XG4gICAgICAgICAgICAgIDxoMiBjbGFzcz1cInBhcmNobWVudC10aXRsZVwiPiR7dGhpcy5lc2NhcGVIdG1sKHRoaXMubWFudXNjcmlwdC50aXRsZSl9PC9oMj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwYXJjaG1lbnQtbWV0YVwiPiR7dGhpcy5lc2NhcGVIdG1sKHRoaXMubWFudXNjcmlwdC5hdXRob3JOb3RlKX08L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYXJjaG1lbnQtYm9keVwiPlxuICAgICAgICAgICAgICAke3RoaXMucmVuZGVyUGFyYWdyYXBocygpfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFyY2htZW50LWZvb3RlclwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImZlZWRiYWNrLXRvYXN0ICR7dGhpcy5mZWVkYmFja1RvbmV9XCI+JHt0aGlzLmVzY2FwZUh0bWwodGhpcy5mZWVkYmFja1RleHQpfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvYXJ0aWNsZT5cbiAgICAgICAgPC9zZWN0aW9uPlxuXG4gICAgICAgIDxhc2lkZSBjbGFzcz1cIm1hcmdpbi1wYW5lbCAke3B1Ymxpc2hlZENsc31cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWFyZ2luLWhlYWRlclwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1hcmdpbi1tb2RlLXRhYnNcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJtb2RlLXBpbGwgJHt0aGlzLnBoYXNlID09PSAnYW5ub3RhdGUnID8gJ2FjdGl2ZScgOiAnJ31cIiBkYXRhLWFjdGlvbj1cIm9wZW4tYW5ub3RhdGVcIiAke3RoaXMucGhhc2UgPT09ICdwdWJsaXNoZWQnID8gJ2Rpc2FibGVkJyA6ICcnfT5NYXJnaW4gTm90ZXM8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJtb2RlLXBpbGwgJHt0aGlzLnBoYXNlID09PSAnbGluaycgfHwgdGhpcy5waGFzZSA9PT0gJ3B1Ymxpc2hlZCcgPyAnYWN0aXZlJyA6ICcnfSAke3RoaXMucGhhc2UgPT09ICdhbm5vdGF0ZScgJiYgdGhpcy5oYXNBbGxGb3VyQ2F0ZWdvcmllcyA/ICdyZWFkeS1wdWxzZScgOiAnJ31cIiBkYXRhLWFjdGlvbj1cIm9wZW4tbGlua2VyXCIgJHt0aGlzLmhhc0FsbEZvdXJDYXRlZ29yaWVzID8gJycgOiAnZGlzYWJsZWQnfT5DbGFpbSBMaW5rZXI8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtYXJnaW4tYm9keVwiPlxuICAgICAgICAgICAgJHt0aGlzLnJlbmRlck1hcmdpbkJvZHkoKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWFyZ2luLWZvb3RlclwiPlxuICAgICAgICAgICAgJHt0aGlzLnJlbmRlck1hcmdpbkZvb3RlcigpfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2FzaWRlPlxuICAgICAgPC9tYWluPlxuXG4gICAgICAke3RoaXMucmVuZGVyVGl0bGVPdmVybGF5KCl9XG4gICAgYDtcblxuICAgIHRoaXMuYXR0YWNoRG9tTGlzdGVuZXJzKCk7XG4gIH1cblxuICBwcml2YXRlIGF0dGFjaERvbUxpc3RlbmVycygpOiB2b2lkIHtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLXNlbGVjdC1jYXRdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGNhdCA9IGJ0bi5kYXRhc2V0LnNlbGVjdENhdCBhcyBUYWdDYXRlZ29yeTtcbiAgICAgICAgaWYgKGNhdCkgdGhpcy5zZWxlY3RDYXRlZ29yeShjYXQpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLXBocmFzZS1pZF0nKS5mb3JFYWNoKChzcGFuKSA9PiB7XG4gICAgICBzcGFuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBwaWQgPSBzcGFuLmRhdGFzZXQucGhyYXNlSWQ7XG4gICAgICAgIGlmIChwaWQpIHRoaXMudGFnUGhyYXNlKHBpZCk7XG4gICAgICB9KTtcbiAgICAgIHNwYW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIGNvbnN0IHBpZCA9IHNwYW4uZGF0YXNldC5waHJhc2VJZDtcbiAgICAgICAgICBpZiAocGlkKSB0aGlzLnRhZ1BocmFzZShwaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtc2VsZWN0LXNsb3RdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGNhdCA9IGJ0bi5kYXRhc2V0LnNlbGVjdFNsb3QgYXMgVGFnQ2F0ZWdvcnk7XG4gICAgICAgIGlmIChjYXQgJiYgdGhpcy5waGFzZSA9PT0gJ2xpbmsnKSB7XG4gICAgICAgICAgdGhpcy5hY3RpdmVTbG90Q2F0ZWdvcnkgPSBjYXQ7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5VGFiKCk7XG4gICAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLWxpbmstcGhyYXNlXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBwaWQgPSBidG4uZGF0YXNldC5saW5rUGhyYXNlO1xuICAgICAgICBpZiAocGlkKSB0aGlzLmxpbmtFdmlkZW5jZShwaWQpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLWFjdGlvbl0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgYWN0aW9uID0gYnRuLmRhdGFzZXQuYWN0aW9uO1xuICAgICAgICBpZiAoYWN0aW9uID09PSAnc3RhcnQnKSB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICBlbHNlIGlmIChhY3Rpb24gPT09ICdvcGVuLWxpbmtlcicpIHRoaXMub3BlbkxpbmtlcigpO1xuICAgICAgICBlbHNlIGlmIChhY3Rpb24gPT09ICdvcGVuLWFubm90YXRlJykgdGhpcy5vcGVuQW5ub3RhdGUoKTtcbiAgICAgICAgZWxzZSBpZiAoYWN0aW9uID09PSAnc3VibWl0JykgdGhpcy5zdWJtaXRDbGFpbSgpO1xuICAgICAgICBlbHNlIGlmIChhY3Rpb24gPT09ICdyZXNldCcpIHRoaXMucmVzZXRNYW51c2NyaXB0KCk7XG4gICAgICAgIGVsc2UgaWYgKGFjdGlvbiA9PT0gJ25leHQnIHx8IGFjdGlvbiA9PT0gJ2N5Y2xlLW1zJykgdGhpcy5uZXh0TWFudXNjcmlwdCgpO1xuICAgICAgICBlbHNlIGlmIChhY3Rpb24gPT09ICdtdXRlJykge1xuICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeS5jYXRjaCgoKSA9PiB7fSk7XG4gIH1cbiAgY29uc3Qgcm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcHAnKTtcbiAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z4LWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgaWYgKCFyb290IHx8ICFjYW52YXMpIHJldHVybjtcbiAgbmV3IFNpZ25hbEluVGhlTWFyZ2luR2FtZShyb290LCBjYW52YXMpO1xufVxuXG5ib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFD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
