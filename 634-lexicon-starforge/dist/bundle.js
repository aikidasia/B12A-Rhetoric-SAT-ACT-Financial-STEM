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
  var StarforgeAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor(initialMuted = false) {
      this.mgr = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muted: initialMuted,
        muteStorageKey: "lexicon_starforge_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/starforge_bgm.mp3",
        pickup: "assets/audio/pickup.wav",
        slot: "assets/audio/slot.wav",
        forge_success: "assets/audio/forge_success.wav",
        shadow_hint: "assets/audio/shadow_hint.wav",
        excavate_unlock: "assets/audio/excavate_unlock.wav",
        ui_click: "assets/audio/ui_click.wav"
      });
    }
    unlockAndStartBgm() {
      void this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 900 });
      }
    }
    play(name, opts) {
      this.mgr.playSfx(name, {
        volume: opts?.volume ?? 0.65,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.03
      });
    }
    toggleMute() {
      const next = !this.mgr.isMuted();
      this.mgr.setMuted(next);
      return next;
    }
    setMuted(muted) {
      this.mgr.setMuted(muted);
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/data/lexicon.ts
  var CHAPTERS = [
    {
      id: "light_belief",
      roman: "I",
      title: "Light & Belief",
      subtitle: "luc \xB7 cred",
      rootIds: ["luc", "cred"],
      affixIds: ["aff_id", "aff_e_ate", "aff_trans_ent", "aff_pel_id", "aff_in_ulous", "aff_ence"]
    },
    {
      id: "virtue_shadow",
      roman: "II",
      title: "Virtue & Shadow",
      subtitle: "bene \xB7 mal",
      rootIds: ["bene", "mal"],
      affixIds: ["aff_volent", "aff_factor", "aff_diction", "aff_ady"]
    },
    {
      id: "totality_feeling",
      roman: "III",
      title: "Totality & Feeling",
      subtitle: "omni \xB7 path",
      rootIds: ["omni", "path"],
      affixIds: ["aff_scient", "aff_potent", "aff_present", "aff_a_y", "aff_sym_y", "aff_em_y"]
    },
    {
      id: "form_wisdom",
      roman: "IV",
      title: "Form & Wisdom",
      subtitle: "morph \xB7 phil \xB7 soph",
      rootIds: ["morph", "phil", "soph"],
      affixIds: ["aff_meta_osis", "aff_a_ous", "aff_anthropo_ic", "aff_anthropy", "aff_soph_y", "aff_isticated"]
    }
  ];
  var ROOTS = [
    // Chapter I: Upper-left cluster
    {
      id: "luc",
      label: "luc",
      origin: "Latin lux / lucis",
      meaning: "light, shine, clarity",
      chapterId: "light_belief",
      ax: 0.21,
      ay: 0.27,
      accentColor: "#F3C969"
    },
    {
      id: "cred",
      label: "cred",
      origin: "Latin credere",
      meaning: "believe, trust",
      chapterId: "light_belief",
      ax: 0.37,
      ay: 0.21,
      accentColor: "#E5B84B"
    },
    // Chapter II: Upper-right cluster
    {
      id: "bene",
      label: "bene",
      origin: "Latin bene",
      meaning: "good, well",
      chapterId: "virtue_shadow",
      ax: 0.65,
      ay: 0.23,
      accentColor: "#E8C56E"
    },
    {
      id: "mal",
      label: "mal",
      origin: "Latin malus",
      meaning: "bad, ill, evil",
      chapterId: "virtue_shadow",
      ax: 0.81,
      ay: 0.31,
      accentColor: "#D99B52"
    },
    // Chapter III: Lower-left cluster
    {
      id: "omni",
      label: "omni",
      origin: "Latin omnis",
      meaning: "all, every",
      chapterId: "totality_feeling",
      ax: 0.22,
      ay: 0.72,
      accentColor: "#F0CA70"
    },
    {
      id: "path",
      label: "path",
      origin: "Greek pathos",
      meaning: "feeling, suffering",
      chapterId: "totality_feeling",
      ax: 0.41,
      ay: 0.77,
      accentColor: "#E2B45C"
    },
    // Chapter IV: Lower-right cluster
    {
      id: "morph",
      label: "morph",
      origin: "Greek morphe",
      meaning: "form, shape",
      chapterId: "form_wisdom",
      ax: 0.63,
      ay: 0.76,
      accentColor: "#EDBE5B"
    },
    {
      id: "phil",
      label: "phil",
      origin: "Greek philos",
      meaning: "love, affinity",
      chapterId: "form_wisdom",
      ax: 0.78,
      ay: 0.66,
      accentColor: "#F4CE74"
    },
    {
      id: "soph",
      label: "soph",
      origin: "Greek sophia",
      meaning: "wisdom, skill",
      chapterId: "form_wisdom",
      ax: 0.84,
      ay: 0.81,
      accentColor: "#DFB04C"
    }
  ];
  var AFFIXES = [
    // Chapter I
    { id: "aff_id", label: "-id", shortTag: "-id", meaning: "marked by quality", chapterId: "light_belief" },
    { id: "aff_e_ate", label: "e- ... -ate", shortTag: "e- / -ate", meaning: "out + to make", chapterId: "light_belief" },
    { id: "aff_trans_ent", label: "trans- ... -ent", shortTag: "trans- / -ent", meaning: "across / through", chapterId: "light_belief" },
    { id: "aff_pel_id", label: "pel- ... -id", shortTag: "pel- / -id", meaning: "thoroughly / crystal", chapterId: "light_belief" },
    { id: "aff_in_ulous", label: "in- ... -ulous", shortTag: "in- / -ulous", meaning: "not + inclined to", chapterId: "light_belief" },
    { id: "aff_ence", label: "-ence", shortTag: "-ence", meaning: "state or quality of", chapterId: "light_belief" },
    // Chapter II
    { id: "aff_volent", label: "-volent", shortTag: "-volent", meaning: "wishing, willing", chapterId: "virtue_shadow" },
    { id: "aff_factor", label: "-factor", shortTag: "-factor", meaning: "one who makes/does", chapterId: "virtue_shadow" },
    { id: "aff_diction", label: "-diction", shortTag: "-diction", meaning: "speaking, utterance", chapterId: "virtue_shadow" },
    { id: "aff_ady", label: "-ady", shortTag: "-ady", meaning: "condition / habit", chapterId: "virtue_shadow" },
    // Chapter III
    { id: "aff_scient", label: "-scient", shortTag: "-scient", meaning: "knowing, aware", chapterId: "totality_feeling" },
    { id: "aff_potent", label: "-potent", shortTag: "-potent", meaning: "powerful, able", chapterId: "totality_feeling" },
    { id: "aff_present", label: "-present", shortTag: "-present", meaning: "being in a place", chapterId: "totality_feeling" },
    { id: "aff_a_y", label: "a- ... -y", shortTag: "a- / -y", meaning: "without + state", chapterId: "totality_feeling" },
    { id: "aff_sym_y", label: "sym- ... -y", shortTag: "sym- / -y", meaning: "together with", chapterId: "totality_feeling" },
    { id: "aff_em_y", label: "em- ... -y", shortTag: "em- / -y", meaning: "into / within", chapterId: "totality_feeling" },
    // Chapter IV
    { id: "aff_meta_osis", label: "meta- ... -osis", shortTag: "meta- / -osis", meaning: "change + process", chapterId: "form_wisdom" },
    { id: "aff_a_ous", label: "a- ... -ous", shortTag: "a- / -ous", meaning: "without + full of", chapterId: "form_wisdom" },
    { id: "aff_anthropo_ic", label: "anthropo- ... -ic", shortTag: "anthropo- / -ic", meaning: "human + pertaining to", chapterId: "form_wisdom" },
    { id: "aff_anthropy", label: "-anthropy", shortTag: "-anthropy", meaning: "humanity, humankind", chapterId: "form_wisdom" },
    { id: "aff_soph_y", label: "-sophy", shortTag: "-sophy", meaning: "wisdom + pursuit", chapterId: "form_wisdom" },
    { id: "aff_isticated", label: "-isticated", shortTag: "-isticated", meaning: "refined, worldly", chapterId: "form_wisdom" }
  ];
  var WORDS = [
    // Chapter I: Light & Belief
    {
      id: "lucid",
      word: "lucid",
      pos: "ADJECTIVE",
      definition: "Clear and easy to understand; shining with luminous mental clarity.",
      rootId: "luc",
      affixId: "aff_id",
      chapterId: "light_belief",
      formula: "luc (light) + -id (characterized by)",
      etymologyNote: 'From Latin lucidus ("bright, clear"). A lucid argument shines light straight through confusion.',
      exampleSentence: "Her lucid explanation turned a tangled theorem into an effortless proof.",
      atlasAngle: -145,
      atlasDist: 0.11
    },
    {
      id: "elucidate",
      word: "elucidate",
      pos: "VERB",
      definition: "To make an obscure subject clear or explain it thoroughly; to bring out into the light.",
      rootId: "luc",
      affixId: "aff_e_ate",
      chapterId: "light_belief",
      formula: "e- (out) + luc (light) + -ate (to make)",
      etymologyNote: 'Combines ex-/e- ("out") with luc ("light")\u2014literally to draw truth out into illumination.',
      exampleSentence: "The footnotes elucidate the historical allusions woven through the poem.",
      atlasAngle: -78,
      atlasDist: 0.115
    },
    {
      id: "translucent",
      word: "translucent",
      pos: "ADJECTIVE",
      definition: "Allowing light to pass across or through diffusely without full transparency.",
      rootId: "luc",
      affixId: "aff_trans_ent",
      chapterId: "light_belief",
      formula: "trans- (across/through) + luc (light) + -ent (state)",
      etymologyNote: 'Unlike transparent ("seen through"), translucent describes alabaster or frosted glass that lets light glow through.',
      exampleSentence: "Morning sun softened behind the translucent panes of the observatory dome.",
      atlasAngle: 155,
      atlasDist: 0.115
    },
    {
      id: "pellucid",
      word: "pellucid",
      pos: "ADJECTIVE",
      definition: "Translucently clear; gleaming with crystal purity in water, air, or prose.",
      rootId: "luc",
      affixId: "aff_pel_id",
      chapterId: "light_belief",
      formula: "pel-/per- (thoroughly) + luc (light) + -id (quality)",
      etymologyNote: 'Latin per- ("thoroughly") assimilates to pel- before l, signifying light passing cleanly all the way through.',
      exampleSentence: "Every pebble rested visible beneath the pellucid mountain stream.",
      atlasAngle: 88,
      atlasDist: 0.115
    },
    {
      id: "incredulous",
      word: "incredulous",
      pos: "ADJECTIVE",
      definition: "Unwilling or unable to believe something; deeply skeptical.",
      rootId: "cred",
      affixId: "aff_in_ulous",
      chapterId: "light_belief",
      formula: "in- (not) + cred (believe) + -ulous (inclined to)",
      etymologyNote: "Whereas incredible describes an unbelievable event, incredulous describes a disbelieving person.",
      exampleSentence: "The council grew incredulous when the navigator claimed the sea curved endlessly.",
      atlasAngle: -32,
      atlasDist: 0.11
    },
    {
      id: "credence",
      word: "credence",
      pos: "NOUN",
      definition: "Mental acceptance of a claim as true or trustworthy; belief or plausibility.",
      rootId: "cred",
      affixId: "aff_ence",
      chapterId: "light_belief",
      formula: "cred (believe/trust) + -ence (state of)",
      etymologyNote: 'Directly from Medieval Latin credentia ("belief"). To "lend credence" is to grant trust to an idea.',
      exampleSentence: "Newly excavated star tables lent credence to the astronomer\u2019s hypothesis.",
      atlasAngle: 42,
      atlasDist: 0.11
    },
    // Chapter II: Virtue & Shadow
    {
      id: "benevolent",
      word: "benevolent",
      pos: "ADJECTIVE",
      definition: "Well-meaning, charitable, and genuinely disposed to wish good for others.",
      rootId: "bene",
      affixId: "aff_volent",
      chapterId: "virtue_shadow",
      formula: "bene (good/well) + -volent (wishing)",
      etymologyNote: 'Pairs bene ("well") with Latin velle ("to wish")\u2014literally "wishing well."',
      exampleSentence: "A benevolent patron endowed the library with rare astronomical folios.",
      atlasAngle: -135,
      atlasDist: 0.11
    },
    {
      id: "benefactor",
      word: "benefactor",
      pos: "NOUN",
      definition: "A person who provides patronage, funding, or generous aid to a scholar or cause.",
      rootId: "bene",
      affixId: "aff_factor",
      chapterId: "virtue_shadow",
      formula: "bene (good) + -factor (doer/maker)",
      etymologyNote: 'From Latin facere ("to do/make"). A benefactor actively performs good deeds.',
      exampleSentence: "The anonymous benefactor funded three fellowships in classical philology.",
      atlasAngle: -55,
      atlasDist: 0.11
    },
    {
      id: "benediction",
      word: "benediction",
      pos: "NOUN",
      definition: "The formal utterance of a blessing or expression of good wishes.",
      rootId: "bene",
      affixId: "aff_diction",
      chapterId: "virtue_shadow",
      formula: "bene (good) + -diction (speaking)",
      etymologyNote: 'Combines bene ("well") with dicere ("to speak")\u2014the exact twin of malediction.',
      exampleSentence: "The dean offered a brief benediction before the graduates departed.",
      atlasAngle: 125,
      atlasDist: 0.11
    },
    {
      id: "malevolent",
      word: "malevolent",
      pos: "ADJECTIVE",
      definition: "Having or displaying a deliberate wish to inflict harm or evil upon others.",
      rootId: "mal",
      affixId: "aff_volent",
      chapterId: "virtue_shadow",
      formula: "mal (bad/evil) + -volent (wishing)",
      etymologyNote: 'Antonym of benevolent: Latin male ("ill") + volens ("wishing").',
      exampleSentence: "A malevolent rumor swiftly eroded trust among the rival guilds.",
      atlasAngle: -35,
      atlasDist: 0.11
    },
    {
      id: "malediction",
      word: "malediction",
      pos: "NOUN",
      definition: "A spoken curse or vehement utterance invoking misfortune.",
      rootId: "mal",
      affixId: "aff_diction",
      chapterId: "virtue_shadow",
      formula: "mal (bad/ill) + -diction (speaking)",
      etymologyNote: 'Literally "ill-speaking" (Latin maledictio), contrasting directly with benediction.',
      exampleSentence: "In the tragedy, the exiled prophet\u2019s malediction haunts three generations.",
      atlasAngle: 45,
      atlasDist: 0.11
    },
    {
      id: "malady",
      word: "malady",
      pos: "NOUN",
      definition: "A serious disease, chronic ailment, or deep-seated institutional disorder.",
      rootId: "mal",
      affixId: "aff_ady",
      chapterId: "virtue_shadow",
      formula: "mal (bad/ill) + -ady (habit/condition)",
      etymologyNote: 'Descends from Latin male habitus ("in ill condition") via Old French maladie.',
      exampleSentence: "Historians diagnosed civic complacency as the empire\u2019s quietest malady.",
      atlasAngle: 120,
      atlasDist: 0.11
    },
    // Chapter III: Totality & Feeling
    {
      id: "omniscient",
      word: "omniscient",
      pos: "ADJECTIVE",
      definition: "Knowing everything; possessing complete, all-encompassing awareness.",
      rootId: "omni",
      affixId: "aff_scient",
      chapterId: "totality_feeling",
      formula: "omni (all) + -scient (knowing)",
      etymologyNote: 'Pairs omnis ("all") with scire ("to know", the root of science). Common in narrative theory.',
      exampleSentence: "An omniscient narrator can glide effortlessly between every character\u2019s secret thoughts.",
      atlasAngle: -140,
      atlasDist: 0.11
    },
    {
      id: "omnipotent",
      word: "omnipotent",
      pos: "ADJECTIVE",
      definition: "Wielding unlimited, absolute, or all-encompassing power.",
      rootId: "omni",
      affixId: "aff_potent",
      chapterId: "totality_feeling",
      formula: "omni (all) + -potent (powerful)",
      etymologyNote: 'From Latin potens ("able, mighty"). Describes supreme sovereign or mythic authority.',
      exampleSentence: "No single monarch proved truly omnipotent against shifting tides of trade.",
      atlasAngle: -58,
      atlasDist: 0.11
    },
    {
      id: "omnipresent",
      word: "omnipresent",
      pos: "ADJECTIVE",
      definition: "Present everywhere at once; seemingly inescapable and constant.",
      rootId: "omni",
      affixId: "aff_present",
      chapterId: "totality_feeling",
      formula: "omni (all) + -present (being near)",
      etymologyNote: 'Literally "all-present." Often paired with ubiquitous in SAT/GRE rhetoric.',
      exampleSentence: "The ticking of brass chronometers was omnipresent throughout the archive.",
      atlasAngle: 140,
      atlasDist: 0.11
    },
    {
      id: "apathy",
      word: "apathy",
      pos: "NOUN",
      definition: "A striking lack of interest, enthusiasm, or emotional responsiveness.",
      rootId: "path",
      affixId: "aff_a_y",
      chapterId: "totality_feeling",
      formula: "a- (without) + path (feeling) + -y (state)",
      etymologyNote: "Greek apatheia originally meant Stoic freedom from passion; today it denotes indifference.",
      exampleSentence: "Voter apathy dimmed what had once been a fiercely debated assembly.",
      atlasAngle: -92,
      atlasDist: 0.11
    },
    {
      id: "sympathy",
      word: "sympathy",
      pos: "NOUN",
      definition: "Feelings of sorrow, compassion, or harmonious affinity alongside another\u2019s suffering.",
      rootId: "path",
      affixId: "aff_sym_y",
      chapterId: "totality_feeling",
      formula: "sym- (together with) + path (feeling) + -y (state)",
      etymologyNote: 'Greek syn-/sym- ("with") + pathos ("feeling"): feeling alongside someone from a respectful distance.',
      exampleSentence: "Her letters conveyed deep sympathy for the displaced coastal villagers.",
      atlasAngle: -18,
      atlasDist: 0.11
    },
    {
      id: "empathy",
      word: "empathy",
      pos: "NOUN",
      definition: "The capacity to step inside and vicariously share another person\u2019s lived feelings.",
      rootId: "path",
      affixId: "aff_em_y",
      chapterId: "totality_feeling",
      formula: "em- (into/within) + path (feeling) + -y (state)",
      etymologyNote: 'Coined from Greek empatheia ("passion, feeling-into") to translate German Einf\xFChlung.',
      exampleSentence: "Reading memoirs from distant eras cultivates historical empathy.",
      atlasAngle: 112,
      atlasDist: 0.11
    },
    // Chapter IV: Form, Love & Wisdom
    {
      id: "metamorphosis",
      word: "metamorphosis",
      pos: "NOUN",
      definition: "A profound transformation of physical form, structure, or inner character.",
      rootId: "morph",
      affixId: "aff_meta_osis",
      chapterId: "form_wisdom",
      formula: "meta- (change/across) + morph (form) + -osis (process)",
      etymologyNote: 'Greek metamorphosis ("transforming"). Used in both entomology and literary criticism.',
      exampleSentence: "The caterpillar\u2019s metamorphosis inspired centuries of natural philosophy.",
      atlasAngle: -125,
      atlasDist: 0.11
    },
    {
      id: "amorphous",
      word: "amorphous",
      pos: "ADJECTIVE",
      definition: "Lacking a clearly defined shape, boundary, or crystalline structure.",
      rootId: "morph",
      affixId: "aff_a_ous",
      chapterId: "form_wisdom",
      formula: "a- (without) + morph (form) + -ous (full of)",
      etymologyNote: 'Greek amorphos ("shapeless"). Describes glass, nebulae, or vague political proposals.',
      exampleSentence: "An amorphous drift of fog erased the harbor\u2019s stone jetties.",
      atlasAngle: 145,
      atlasDist: 0.11
    },
    {
      id: "anthropomorphic",
      word: "anthropomorphic",
      pos: "ADJECTIVE",
      definition: "Attributing human shape, traits, or intentions to non-human beings or forces.",
      rootId: "morph",
      affixId: "aff_anthropo_ic",
      chapterId: "form_wisdom",
      formula: "anthropo- (human) + morph (form) + -ic (pertaining to)",
      etymologyNote: 'Combines Greek anthropos ("human") with morphe ("shape").',
      exampleSentence: "Ancient star charts cast constellations into anthropomorphic figures.",
      atlasAngle: 68,
      atlasDist: 0.11
    },
    {
      id: "philanthropy",
      word: "philanthropy",
      pos: "NOUN",
      definition: "Active love of humankind expressed through generous charitable patronage.",
      rootId: "phil",
      affixId: "aff_anthropy",
      chapterId: "form_wisdom",
      formula: "phil (love) + -anthropy (humankind)",
      etymologyNote: 'Greek philanthropia ("love of humanity"). Contrast with misanthropy (hatred of humanity).',
      exampleSentence: "Civic philanthropy built free public observatories across the province.",
      atlasAngle: -72,
      atlasDist: 0.11
    },
    {
      id: "philosophy",
      word: "philosophy",
      pos: "NOUN",
      definition: "The disciplined love and rational pursuit of wisdom and fundamental truth.",
      rootId: "phil",
      secondaryRootId: "soph",
      affixId: "aff_soph_y",
      chapterId: "form_wisdom",
      formula: "phil (love) + soph (wisdom) + -y (pursuit)",
      etymologyNote: 'Greek philosophia \u2014 literally "love of wisdom." Bridges the phil and soph constellations.',
      exampleSentence: "Natural philosophy gradually branched into modern physics, chemistry, and astronomy.",
      atlasAngle: 52,
      atlasDist: 0.09
    },
    {
      id: "sophisticated",
      word: "sophisticated",
      pos: "ADJECTIVE",
      definition: "Developed to a high degree of worldly wisdom, complexity, or subtle refinement.",
      rootId: "soph",
      affixId: "aff_isticated",
      chapterId: "form_wisdom",
      formula: "soph (wisdom/cleverness) + -isticated (refined)",
      etymologyNote: 'Originally meant "adulterated by clever rhetoric" (from the Sophists), later elevating to mean refined.',
      exampleSentence: "The astrolabe\u2019s sophisticated brass gearing predicted eclipses decades ahead.",
      atlasAngle: 14,
      atlasDist: 0.105
    }
  ];
  var EXCERPTS = [
    {
      id: "ex_optics",
      chapterId: "light_belief",
      title: "On Prisms & Refracted Light",
      discipline: "Natural Philosophy",
      sourceLabel: "Opticks Archive \xB7 Folio IV",
      text: "When a narrow beam enters the [[translucent]] alabaster plate, its harsh glare softens into an even amber halo. By measuring each refracted angle, the experimenter may [[elucidate]] the hidden laws governing color and clarity.",
      targets: [
        {
          id: "ex_optics_translucent",
          word: "translucent",
          rootId: "luc",
          rootChoices: ["luc", "cred", "morph"],
          meaningChoices: [
            "Allowing light to pass through diffusely",
            "Completely blocking all rays of light",
            "Generating intense heat through friction"
          ],
          correctMeaningIndex: 0,
          breakdown: "trans- (across/through) + luc (light) + -ent \u2192 letting light pass through softly."
        },
        {
          id: "ex_optics_elucidate",
          word: "elucidate",
          rootId: "luc",
          rootChoices: ["luc", "path", "bene"],
          meaningChoices: [
            "To conceal behind complex jargon",
            "To make clear or explain thoroughly",
            "To measure with a brass compass"
          ],
          correctMeaningIndex: 1,
          breakdown: "e- (out) + luc (light) + -ate (make) \u2192 to bring an idea out into the light."
        }
      ]
    },
    {
      id: "ex_rhetoric",
      chapterId: "light_belief",
      title: "Letters from the Observatory",
      discipline: "Classical Rhetoric",
      sourceLabel: "Royal Society Correspondence",
      text: "At first the academy remained [[incredulous]] toward his tidal calculations, doubting any lunar pull upon distant oceans. Yet his prose was so [[pellucid]] that even rival scholars could trace every deduction without effort.",
      targets: [
        {
          id: "ex_rhetoric_incredulous",
          word: "incredulous",
          rootId: "cred",
          rootChoices: ["cred", "luc", "mal"],
          meaningChoices: [
            "Eager to accept every rumor",
            "Unwilling or unable to believe; skeptical",
            "Indifferent to mathematical proof"
          ],
          correctMeaningIndex: 1,
          breakdown: "in- (not) + cred (believe) + -ulous \u2192 inclined not to believe."
        },
        {
          id: "ex_rhetoric_pellucid",
          word: "pellucid",
          rootId: "luc",
          rootChoices: ["luc", "soph", "omni"],
          meaningChoices: [
            "Overly ornate and difficult to follow",
            "Crystal-clear and effortlessly luminous",
            "Bitterly sarcastic in tone"
          ],
          correctMeaningIndex: 1,
          breakdown: "pel- (thoroughly) + luc (light) + -id \u2192 shining cleanly all the way through."
        }
      ]
    },
    {
      id: "ex_patronage",
      chapterId: "virtue_shadow",
      title: "The Winter Endowment",
      discipline: "Victorian Literature",
      sourceLabel: "Chronicles of Alder Hall",
      text: "Though she shunned public acclaim, Lady Vance acted as a quiet [[benefactor]] to apprentice mapmakers across the city. Her [[benevolent]] temperament turned a austere archive into a sanctuary of shared learning.",
      targets: [
        {
          id: "ex_patronage_benefactor",
          word: "benefactor",
          rootId: "bene",
          rootChoices: ["bene", "mal", "phil"],
          meaningChoices: [
            "A strict critic of new inventions",
            "One who gives generous aid or patronage",
            "A merchant selling antique globes"
          ],
          correctMeaningIndex: 1,
          breakdown: "bene (good) + -factor (doer) \u2192 one who actively does good for others."
        },
        {
          id: "ex_patronage_benevolent",
          word: "benevolent",
          rootId: "bene",
          rootChoices: ["bene", "cred", "omni"],
          meaningChoices: [
            "Well-meaning and kindly disposed",
            "Secretive and fiercely competitive",
            "Exhausted by scholarly labor"
          ],
          correctMeaningIndex: 0,
          breakdown: "bene (good/well) + -volent (wishing) \u2192 wishing well toward others."
        }
      ]
    },
    {
      id: "ex_chronicle",
      chapterId: "virtue_shadow",
      title: "Annals of the Divided Court",
      discipline: "Historical Humanities",
      sourceLabel: "Venetian State Papers",
      text: "Driven by [[malevolent]] ambition, the envoy whispered doubts into every senator\u2019s ear. When banished from the chamber, he hurled a bitter [[malediction]] that echoed off the marble colonnade.",
      targets: [
        {
          id: "ex_chronicle_malevolent",
          word: "malevolent",
          rootId: "mal",
          rootChoices: ["mal", "bene", "path"],
          meaningChoices: [
            "Wishing to inflict harm or evil",
            "Guided by impartial wisdom",
            "Hesitant and easily persuaded"
          ],
          correctMeaningIndex: 0,
          breakdown: "mal (bad/evil) + -volent (wishing) \u2192 wishing ill upon others."
        },
        {
          id: "ex_chronicle_malediction",
          word: "malediction",
          rootId: "mal",
          rootChoices: ["mal", "luc", "morph"],
          meaningChoices: [
            "A formal peace treaty",
            "A spoken curse or utterance of ill will",
            "A carefully reasoned apology"
          ],
          correctMeaningIndex: 1,
          breakdown: "mal (bad/ill) + -diction (speaking) \u2192 ill-speaking; a curse."
        }
      ]
    },
    {
      id: "ex_narrative",
      chapterId: "totality_feeling",
      title: "On Narrative Perspective",
      discipline: "Literary Criticism",
      sourceLabel: "Poetics of the Novel",
      text: "An [[omniscient]] narrator surveys the entire town from above, knowing both spoken vows and unspoken regrets. Yet panoramic sight alone is sterile unless the author writes with genuine [[empathy]] for each character\u2019s inner struggle.",
      targets: [
        {
          id: "ex_narrative_omniscient",
          word: "omniscient",
          rootId: "omni",
          rootChoices: ["omni", "luc", "soph"],
          meaningChoices: [
            "Limited to a single character\u2019s diary",
            "All-knowing and completely aware",
            "Unreliable and prone to exaggeration"
          ],
          correctMeaningIndex: 1,
          breakdown: "omni (all) + -scient (knowing) \u2192 knowing everything."
        },
        {
          id: "ex_narrative_empathy",
          word: "empathy",
          rootId: "path",
          rootChoices: ["path", "phil", "cred"],
          meaningChoices: [
            "Stepping into and sharing another\u2019s feelings",
            "Detached statistical observation",
            "Harsh moral judgment from afar"
          ],
          correctMeaningIndex: 0,
          breakdown: "em- (into) + path (feeling) + -y \u2192 feeling into another\u2019s experience."
        }
      ]
    },
    {
      id: "ex_civic",
      chapterId: "totality_feeling",
      title: "Reflections on the Republic",
      discipline: "Civic Philosophy",
      sourceLabel: "Essays on Public Life",
      text: "Printed broadsides had become [[omnipresent]] in every coffeehouse and square, yet citizens greeted urgent reforms with weary [[apathy]], scarcely lifting their gaze from the morning ledger.",
      targets: [
        {
          id: "ex_civic_omnipresent",
          word: "omnipresent",
          rootId: "omni",
          rootChoices: ["omni", "bene", "morph"],
          meaningChoices: [
            "Rare and tightly censored",
            "Present everywhere at once",
            "Written in ancient Latin"
          ],
          correctMeaningIndex: 1,
          breakdown: "omni (all) + -present (being near) \u2192 present in every place."
        },
        {
          id: "ex_civic_apathy",
          word: "apathy",
          rootId: "path",
          rootChoices: ["path", "mal", "cred"],
          meaningChoices: [
            "Fierce revolutionary enthusiasm",
            "Lack of interest or emotional feeling",
            "Deep scholarly curiosity"
          ],
          correctMeaningIndex: 1,
          breakdown: "a- (without) + path (feeling) + -y \u2192 absence of feeling or concern."
        }
      ]
    },
    {
      id: "ex_biology",
      chapterId: "form_wisdom",
      title: "Field Notes on Chrysalides",
      discipline: "Natural History",
      sourceLabel: "Journal of Morphology",
      text: "Inside the silken casing, tissues dissolve into an almost [[amorphous]] suspension before reorganizing into veined wings. Few spectacles in nature rival this astonishing [[metamorphosis]] of form.",
      targets: [
        {
          id: "ex_biology_amorphous",
          word: "amorphous",
          rootId: "morph",
          rootChoices: ["morph", "luc", "omni"],
          meaningChoices: [
            "Without a clearly defined shape or form",
            "Rigidly geometric and hexagonal",
            "Luminous in complete darkness"
          ],
          correctMeaningIndex: 0,
          breakdown: "a- (without) + morph (form) + -ous \u2192 shapeless, lacking set form."
        },
        {
          id: "ex_biology_metamorphosis",
          word: "metamorphosis",
          rootId: "morph",
          rootChoices: ["morph", "path", "soph"],
          meaningChoices: [
            "A gradual decline in visibility",
            "A profound transformation of form or structure",
            "A seasonal migration across oceans"
          ],
          correctMeaningIndex: 1,
          breakdown: "meta- (change) + morph (form) + -osis (process) \u2192 transformation of shape."
        }
      ]
    },
    {
      id: "ex_ethics",
      chapterId: "form_wisdom",
      title: "Dialogue in the Stoa",
      discipline: "Classical Ethics",
      sourceLabel: "Athenian Fragments",
      text: "True [[philosophy]], the elder argued, is never an idle contest of clever riddles; rather, the love of wisdom must blossom into active [[philanthropy]], lifting the common welfare of the city.",
      targets: [
        {
          id: "ex_ethics_philosophy",
          word: "philosophy",
          rootId: "phil",
          rootChoices: ["phil", "cred", "bene"],
          meaningChoices: [
            "The love and disciplined pursuit of wisdom",
            "The art of carving marble statues",
            "The study of ancient coin inscriptions"
          ],
          correctMeaningIndex: 0,
          breakdown: "phil (love) + soph (wisdom) + -y \u2192 the love of wisdom."
        },
        {
          id: "ex_ethics_philanthropy",
          word: "philanthropy",
          rootId: "phil",
          rootChoices: ["phil", "mal", "omni"],
          meaningChoices: [
            "Distrust of public institutions",
            "Love of humankind shown through generous aid",
            "Strict adherence to formal grammar"
          ],
          correctMeaningIndex: 1,
          breakdown: "phil (love) + -anthropy (humankind) \u2192 active goodwill toward humanity."
        }
      ]
    }
  ];
  var ROOT_MAP = new Map(ROOTS.map((r) => [r.id, r]));
  var AFFIX_MAP = new Map(AFFIXES.map((a) => [a.id, a]));
  var WORD_MAP = new Map(WORDS.map((w) => [w.id, w]));
  var CHAPTER_MAP = new Map(CHAPTERS.map((c) => [c.id, c]));
  function getWordsForChapter(chapterId) {
    return WORDS.filter((w) => w.chapterId === chapterId);
  }

  // src/canvas/StarfieldRenderer.ts
  var StarfieldRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    stars = [];
    particles = [];
    rings = [];
    beamAnims = [];
    bgImg = null;
    ringImg = null;
    sealImg = null;
    // Render state driven by main controller
    screen = "title";
    mode = "forge";
    chapterId = "light_belief";
    forgedIds = /* @__PURE__ */ new Set();
    selectedAtlasNodeId = null;
    hoveredAtlasNodeId = null;
    atlasFilterChapter = "all";
    // Drag tether state
    dragTether = null;
    // Cached crucible screen center for forge visual ring
    crucibleCenter = { x: 640, y: 340, radius: 96 };
    // Hit targets updated each atlas frame
    atlasTargets = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Failed to acquire 2D context");
      this.ctx = ctx;
      this.initStars();
      this.loadAssets();
      this.resize();
    }
    initStars() {
      const tints = ["#F4EFE6", "#F4EFE6", "#E5B84B", "#C9A86A", "#9DB2CE"];
      this.stars = [];
      for (let i = 0; i < 110; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.6 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.6,
          tint: tints[i % tints.length]
        });
      }
    }
    loadAssets() {
      const load = (src, onLoad) => {
        const img = new Image();
        img.onload = () => onLoad(img);
        img.src = src;
      };
      load("assets/backgrounds/atlas_bg.png", (img) => {
        this.bgImg = img;
      });
      load("assets/sprites/crucible_ring.png", (img) => {
        this.ringImg = img;
      });
      load("assets/sprites/star_seal.png", (img) => {
        this.sealImg = img;
      });
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    triggerGoldBurst(x, y, count = 34) {
      const colors = ["#F7D57E", "#E5B84B", "#F4EFE6", "#FFF3C4", "#D99B52"];
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.25;
        const speed = 55 + Math.random() * 190;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.6,
          size: 1.8 + Math.random() * 3.4,
          color: colors[i % colors.length],
          sparkle: i % 3 === 0
        });
      }
      this.rings.push({
        x,
        y,
        radius: 22,
        maxRadius: Math.min(this.width, this.height) * 0.26,
        life: 0,
        maxLife: 0.72,
        color: "#E5B84B",
        lineWidth: 2.5
      });
      this.rings.push({
        x,
        y,
        radius: 14,
        maxRadius: Math.min(this.width, this.height) * 0.16,
        life: 0,
        maxLife: 0.55,
        color: "#F4EFE6",
        lineWidth: 1.5
      });
    }
    triggerShadowPulse(x, y) {
      this.rings.push({
        x,
        y,
        radius: 28,
        maxRadius: 135,
        life: 0,
        maxLife: 0.55,
        color: "#7D6FA3",
        lineWidth: 2
      });
      for (let i = 0; i < 14; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 25 + Math.random() * 65;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25,
          size: 1.5 + Math.random() * 2,
          color: "#8D80B8",
          sparkle: false
        });
      }
    }
    triggerConstellationSnap(wordId) {
      const pos = this.getWordPositionForForge(wordId);
      if (!pos) return;
      this.beamAnims.push({
        fromX: pos.rootX,
        fromY: pos.rootY,
        toX: pos.wordX,
        toY: pos.wordY,
        progress: 0,
        color: "#F7D57E",
        wordId
      });
      this.triggerGoldBurst(pos.wordX, pos.wordY, 22);
    }
    update(dt) {
      const clamped = Math.min(Math.max(dt, 0), 0.1);
      this.time += clamped;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += clamped;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * clamped;
        p.y += p.vy * clamped;
        p.vx *= 0.96;
        p.vy *= 0.96;
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life += clamped;
        if (r.life >= r.maxLife) {
          this.rings.splice(i, 1);
          continue;
        }
        const t = r.life / r.maxLife;
        const ease = 1 - Math.pow(1 - t, 3);
        r.radius = 18 + (r.maxRadius - 18) * ease;
      }
      for (let i = this.beamAnims.length - 1; i >= 0; i--) {
        const b = this.beamAnims[i];
        b.progress = Math.min(1, b.progress + clamped * 2.2);
        if (b.progress >= 1) {
          this.beamAnims.splice(i, 1);
        }
      }
    }
    hitTestAtlas(clientX, clientY) {
      if (this.mode !== "atlas" || this.screen !== "playing") return null;
      for (let i = this.atlasTargets.length - 1; i >= 0; i--) {
        const t = this.atlasTargets[i];
        const dx = clientX - t.x;
        const dy = clientY - t.y;
        if (dx * dx + dy * dy <= (t.radius + 12) * (t.radius + 12)) {
          return t;
        }
      }
      return null;
    }
    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.fillStyle = "#0B0D14";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgImg) {
        const scale = Math.max(this.width / this.bgImg.width, this.height / this.bgImg.height);
        const dw = this.bgImg.width * scale;
        const dh = this.bgImg.height * scale;
        const dx = (this.width - dw) * 0.5;
        const dy = (this.height - dh) * 0.5;
        ctx.save();
        ctx.globalAlpha = this.mode === "atlas" ? 0.52 : 0.38;
        ctx.drawImage(this.bgImg, dx, dy, dw, dh);
        ctx.restore();
      }
      const vig = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.48,
        Math.min(this.width, this.height) * 0.14,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.72
      );
      vig.addColorStop(0, "rgba(18, 21, 32, 0.12)");
      vig.addColorStop(1, "rgba(7, 9, 14, 0.78)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, this.width, this.height);
      this.drawStars(ctx);
      this.drawAstrolabeGrid(ctx);
      if (this.screen === "title") {
        this.drawTitleConstellation(ctx);
      } else if (this.mode === "forge") {
        this.drawForgeBackdropConstellation(ctx);
        this.drawCrucibleAstrolabe(ctx);
        this.drawDragTether(ctx);
      } else if (this.mode === "atlas") {
        this.drawFullConstellationAtlas(ctx);
      } else if (this.mode === "excavate") {
        this.drawExcavateAmbientRings(ctx);
      }
      this.drawBeamAnims(ctx);
      this.drawRings(ctx);
      this.drawParticles(ctx);
      ctx.restore();
    }
    drawStars(ctx) {
      for (const s of this.stars) {
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase));
        ctx.globalAlpha = twinkle * 0.75;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    drawAstrolabeGrid(ctx) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.5;
      const baseR = Math.min(this.width, this.height) * 0.42;
      ctx.save();
      ctx.strokeStyle = "rgba(229, 184, 75, 0.08)";
      ctx.lineWidth = 1;
      for (const mult of [0.55, 0.85, 1.15]) {
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * mult, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(this.width, cy);
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, this.height);
      ctx.stroke();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.time * 0.035);
      ctx.setLineDash([4, 14]);
      ctx.strokeStyle = "rgba(229, 184, 75, 0.14)";
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 0.96, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    }
    drawTitleConstellation(ctx) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.48;
      const radius = Math.min(this.width, this.height) * 0.34;
      if (this.ringImg) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(this.time * 0.08);
        ctx.globalAlpha = 0.24;
        const size = radius * 1.9;
        ctx.drawImage(this.ringImg, -size * 0.5, -size * 0.5, size, size);
        ctx.restore();
      }
      const pts = ROOTS.map((root, i) => {
        const ang = i / ROOTS.length * Math.PI * 2 - Math.PI * 0.5 + Math.sin(this.time * 0.25 + i) * 0.04;
        return {
          root,
          x: cx + Math.cos(ang) * radius * 1.15,
          y: cy + Math.sin(ang) * radius * 0.78
        };
      });
      ctx.save();
      ctx.strokeStyle = "rgba(229, 184, 75, 0.22)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      for (const p of pts) {
        this.drawStarNode(ctx, p.x, p.y, 5, "#E5B84B", true);
        ctx.font = '600 12px "Space Mono", monospace';
        ctx.fillStyle = "rgba(244, 239, 230, 0.45)";
        ctx.textAlign = "center";
        ctx.fillText(p.root.label.toUpperCase(), p.x, p.y + 18);
      }
      ctx.restore();
    }
    getWordPositionForForge(wordId) {
      const chWords = WORDS.filter((w) => w.chapterId === this.chapterId);
      const idx = chWords.findIndex((w) => w.id === wordId);
      if (idx < 0) return null;
      const cx = this.crucibleCenter.x;
      const cy = this.crucibleCenter.y;
      const rx = Math.min(this.width * 0.38, 360);
      const ry = Math.min(this.height * 0.3, 195);
      const chRoots = ROOTS.filter((r) => r.chapterId === this.chapterId);
      const word = chWords[idx];
      const rIdx = Math.max(0, chRoots.findIndex((r) => r.id === word.rootId));
      const side = rIdx % 2 === 0 ? -1 : 1;
      const rootX = cx + side * rx * 0.88;
      const rootY = cy - ry * 0.22 + (rIdx >= 2 ? ry * 0.55 : 0);
      const rootWords = chWords.filter((w) => w.rootId === word.rootId);
      const localIdx = rootWords.findIndex((w) => w.id === wordId);
      const spread = (localIdx - (rootWords.length - 1) * 0.5) * 0.44;
      const baseAngle = side < 0 ? Math.PI : 0;
      const ang = baseAngle + spread;
      const dist = Math.min(this.width * 0.12, 105);
      const wordX = Math.max(66, Math.min(this.width - 66, rootX + Math.cos(ang) * dist * 0.72));
      const wordY = Math.max(96, Math.min(this.height - 135, rootY + Math.sin(ang) * dist * 1.15));
      return { rootX, rootY, wordX, wordY };
    }
    drawForgeBackdropConstellation(ctx) {
      const chWords = WORDS.filter((w) => w.chapterId === this.chapterId);
      const chRoots = ROOTS.filter((r) => r.chapterId === this.chapterId);
      if (this.width < 760) return;
      ctx.save();
      for (const w of chWords) {
        const pos = this.getWordPositionForForge(w.id);
        if (!pos) continue;
        const forged = this.forgedIds.has(w.id);
        ctx.beginPath();
        ctx.moveTo(pos.rootX, pos.rootY);
        ctx.lineTo(pos.wordX, pos.wordY);
        if (forged) {
          ctx.strokeStyle = "rgba(229, 184, 75, 0.55)";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = "rgba(229, 184, 75, 0.14)";
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 6]);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        if (forged) {
          this.drawStarNode(ctx, pos.wordX, pos.wordY, 4.2, "#F7D57E", true);
          ctx.font = '600 11px "Spectral", serif';
          ctx.fillStyle = "rgba(244, 239, 230, 0.82)";
          ctx.textAlign = "center";
          ctx.fillText(w.word, pos.wordX, pos.wordY + 15);
        } else {
          ctx.fillStyle = "rgba(244, 239, 230, 0.22)";
          ctx.beginPath();
          ctx.arc(pos.wordX, pos.wordY, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      for (const r of chRoots) {
        const sampleWord = chWords.find((w) => w.rootId === r.id);
        if (!sampleWord) continue;
        const pos = this.getWordPositionForForge(sampleWord.id);
        if (!pos) continue;
        this.drawStarNode(ctx, pos.rootX, pos.rootY, 7.5, r.accentColor, true);
        ctx.font = '700 12px "Space Mono", monospace';
        ctx.fillStyle = "#E5B84B";
        ctx.textAlign = "center";
        ctx.fillText(r.label.toUpperCase(), pos.rootX, pos.rootY - 13);
      }
      ctx.restore();
    }
    drawCrucibleAstrolabe(ctx) {
      const { x, y, radius } = this.crucibleCenter;
      if (this.ringImg) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(this.time * 0.14);
        ctx.globalAlpha = 0.42;
        const size = radius * 2.45;
        ctx.drawImage(this.ringImg, -size * 0.5, -size * 0.5, size, size);
        ctx.restore();
      }
      const grad = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius * 1.35);
      grad.addColorStop(0, "rgba(229, 184, 75, 0.14)");
      grad.addColorStop(1, "rgba(229, 184, 75, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, radius * 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
    drawDragTether(ctx) {
      if (!this.dragTether) return;
      const { fromX, fromY, toX, toY, color } = this.dragTether;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -this.time * 42;
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();
      ctx.setLineDash([]);
      this.drawStarNode(ctx, toX, toY, 6, color, true);
      ctx.restore();
    }
    drawFullConstellationAtlas(ctx) {
      this.atlasTargets = [];
      const padTop = 98;
      const padBottom = 42;
      const padLeft = 44;
      const padRight = this.width >= 900 ? 310 : 44;
      const mapW = Math.max(260, this.width - padLeft - padRight);
      const mapH = Math.max(240, this.height - padTop - padBottom);
      const visibleRoots = this.atlasFilterChapter === "all" ? ROOTS : ROOTS.filter((r) => r.chapterId === this.atlasFilterChapter);
      const rootPos = /* @__PURE__ */ new Map();
      if (this.atlasFilterChapter === "all") {
        for (const r of visibleRoots) {
          rootPos.set(r.id, {
            x: padLeft + r.ax * mapW,
            y: padTop + r.ay * mapH,
            root: r
          });
        }
      } else {
        const count = visibleRoots.length;
        visibleRoots.forEach((r, idx) => {
          const frac = count === 1 ? 0.5 : (idx + 0.5) / count;
          const x = padLeft + mapW * (0.24 + frac * 0.52);
          const y = padTop + mapH * (count === 3 && idx === 1 ? 0.38 : 0.54);
          rootPos.set(r.id, { x, y, root: r });
        });
      }
      const scaleR = this.atlasFilterChapter === "all" ? Math.min(mapW, mapH) * 1.24 : Math.min(mapW, mapH) * 1.5;
      const visibleWords = WORDS.filter((w) => rootPos.has(w.rootId));
      ctx.save();
      for (const w of visibleWords) {
        const rp = rootPos.get(w.rootId);
        const rad = w.atlasAngle * Math.PI / 180;
        const dist = w.atlasDist * scaleR;
        const wx = Math.max(padLeft + 26, Math.min(padLeft + mapW - 26, rp.x + Math.cos(rad) * dist));
        const wy = Math.max(padTop + 26, Math.min(padTop + mapH - 26, rp.y + Math.sin(rad) * dist));
        const forged = this.forgedIds.has(w.id);
        ctx.beginPath();
        ctx.moveTo(rp.x, rp.y);
        ctx.lineTo(wx, wy);
        if (forged) {
          ctx.strokeStyle = "rgba(229, 184, 75, 0.72)";
          ctx.lineWidth = 2;
          ctx.shadowColor = "rgba(229, 184, 75, 0.5)";
          ctx.shadowBlur = 8;
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = "rgba(244, 239, 230, 0.14)";
          ctx.lineWidth = 1;
          ctx.shadowBlur = 0;
          ctx.setLineDash([4, 6]);
        }
        ctx.stroke();
        if (w.secondaryRootId && rootPos.has(w.secondaryRootId)) {
          const rp2 = rootPos.get(w.secondaryRootId);
          ctx.beginPath();
          ctx.moveTo(rp2.x, rp2.y);
          ctx.lineTo(wx, wy);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;
        const isSelected = this.selectedAtlasNodeId === w.id;
        const isHovered = this.hoveredAtlasNodeId === w.id;
        if (forged) {
          this.drawStarNode(ctx, wx, wy, isSelected ? 7.5 : isHovered ? 6.5 : 5.2, "#F7D57E", true);
        } else {
          ctx.fillStyle = isHovered ? "rgba(229, 184, 75, 0.4)" : "rgba(244, 239, 230, 0.18)";
          ctx.beginPath();
          ctx.arc(wx, wy, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(229, 184, 75, 0.25)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        if (isSelected) {
          ctx.strokeStyle = "#F4EFE6";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(wx, wy, 13, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.font = forged ? '700 12px "Spectral", serif' : '400 11px "Space Mono", monospace';
        ctx.fillStyle = forged ? "#F4EFE6" : "rgba(244, 239, 230, 0.34)";
        ctx.textAlign = "center";
        ctx.fillText(forged ? w.word : "???", wx, wy + 18);
        this.atlasTargets.push({ type: "word", id: w.id, x: wx, y: wy, radius: 14 });
      }
      for (const [id, rp] of rootPos) {
        const isSelected = this.selectedAtlasNodeId === id;
        const isHovered = this.hoveredAtlasNodeId === id;
        const forgedUnderRoot = WORDS.filter((w) => w.rootId === id && this.forgedIds.has(w.id)).length;
        const totalUnderRoot = WORDS.filter((w) => w.rootId === id).length;
        if (forgedUnderRoot === totalUnderRoot && this.sealImg) {
          ctx.save();
          ctx.globalAlpha = 0.25;
          ctx.drawImage(this.sealImg, rp.x - 24, rp.y - 24, 48, 48);
          ctx.restore();
        }
        this.drawStarNode(ctx, rp.x, rp.y, isSelected ? 11 : isHovered ? 10 : 8.5, rp.root.accentColor, true);
        if (isSelected) {
          ctx.strokeStyle = "#F4EFE6";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, 17, 0, Math.PI * 2);
          ctx.stroke();
        }
        const label = `${rp.root.label.toUpperCase()} (${forgedUnderRoot}/${totalUnderRoot})`;
        ctx.font = '700 11px "Space Mono", monospace';
        const tw = ctx.measureText(label).width;
        const bx = rp.x - tw * 0.5 - 7;
        const by = rp.y - 29;
        ctx.fillStyle = "rgba(11, 13, 20, 0.86)";
        ctx.strokeStyle = "rgba(229, 184, 75, 0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw + 14, 18, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#F7D57E";
        ctx.textAlign = "center";
        ctx.fillText(label, rp.x, by + 13);
        this.atlasTargets.push({ type: "root", id, x: rp.x, y: rp.y, radius: 18 });
      }
      ctx.restore();
    }
    drawExcavateAmbientRings(ctx) {
      if (!this.ringImg) return;
      ctx.save();
      ctx.translate(this.width * 0.5, this.height * 0.52);
      ctx.rotate(-this.time * 0.04);
      ctx.globalAlpha = 0.12;
      const size = Math.min(this.width, this.height) * 0.82;
      ctx.drawImage(this.ringImg, -size * 0.5, -size * 0.5, size, size);
      ctx.restore();
    }
    drawStarNode(ctx, x, y, radius, color, glow) {
      ctx.save();
      if (glow) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, radius * 3.2);
        g.addColorStop(0, color);
        g.addColorStop(0.35, "rgba(229, 184, 75, 0.35)");
        g.addColorStop(1, "rgba(229, 184, 75, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, radius * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#F4EFE6";
      ctx.beginPath();
      ctx.moveTo(x, y - radius * 1.35);
      ctx.lineTo(x + radius * 0.42, y - radius * 0.42);
      ctx.lineTo(x + radius * 1.35, y);
      ctx.lineTo(x + radius * 0.42, y + radius * 0.42);
      ctx.lineTo(x, y + radius * 1.35);
      ctx.lineTo(x - radius * 0.42, y + radius * 0.42);
      ctx.lineTo(x - radius * 1.35, y);
      ctx.lineTo(x - radius * 0.42, y - radius * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawBeamAnims(ctx) {
      for (const b of this.beamAnims) {
        const ease = 1 - Math.pow(1 - b.progress, 3);
        const curX = b.fromX + (b.toX - b.fromX) * ease;
        const curY = b.fromY + (b.toY - b.fromY) * ease;
        ctx.save();
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 3;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(b.fromX, b.fromY);
        ctx.lineTo(curX, curY);
        ctx.stroke();
        this.drawStarNode(ctx, curX, curY, 6, "#FFF3C4", true);
        ctx.restore();
      }
    }
    drawRings(ctx) {
      for (const r of this.rings) {
        const alpha = 1 - r.life / r.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = r.lineWidth;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    drawParticles(ctx) {
      for (const p of this.particles) {
        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        if (p.sparkle) {
          ctx.translate(p.x, p.y);
          ctx.rotate(this.time * 4 + p.size);
          ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  };

  // src/storage.ts
  var SAVE_KEY = "lexicon_starforge_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    score: 0,
    streak: 0,
    bestStreak: 0,
    forgedIds: [],
    excavatedIds: [],
    currentChapterId: "light_belief",
    muted: false
  };
  var VALID_EXCAVATION_IDS = new Set(EXCERPTS.flatMap((ex) => ex.targets.map((t) => t.id)));
  async function loadProgress() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, forgedIds: [], excavatedIds: [] };
    }
    const forgedIds = Array.isArray(raw.forgedIds) ? raw.forgedIds.filter((id) => typeof id === "string" && WORD_MAP.has(id)) : [];
    const excavatedIds = Array.isArray(raw.excavatedIds) ? raw.excavatedIds.filter((id) => typeof id === "string" && VALID_EXCAVATION_IDS.has(id)) : [];
    const currentChapterId = typeof raw.currentChapterId === "string" && CHAPTER_MAP.has(raw.currentChapterId) ? raw.currentChapterId : DEFAULT_SAVE.currentChapterId;
    return {
      schemaVersion: 1,
      score: Number.isFinite(raw.score) ? Math.max(0, Math.floor(raw.score)) : 0,
      streak: Number.isFinite(raw.streak) ? Math.max(0, Math.floor(raw.streak)) : 0,
      bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, Math.floor(raw.bestStreak)) : 0,
      forgedIds: Array.from(new Set(forgedIds)),
      excavatedIds: Array.from(new Set(excavatedIds)),
      currentChapterId,
      muted: Boolean(raw.muted)
    };
  }
  async function persistProgress(data) {
    await saveState(SAVE_KEY, data);
  }
  function attachAutoSave(getSnapshot) {
    return registerAutoSave(
      () => ({
        [SAVE_KEY]: getSnapshot()
      }),
      { intervalMs: 12e3 }
    );
  }

  // src/main.ts
  var LexiconStarforgeApp = class {
    canvas;
    renderer;
    audio;
    screen = "title";
    mode = "forge";
    paused = false;
    lastTs = 0;
    rafId = 0;
    // Progression state
    score = 0;
    streak = 0;
    bestStreak = 0;
    forgedIds = /* @__PURE__ */ new Set();
    excavatedIds = /* @__PURE__ */ new Set();
    currentChapterId = "light_belief";
    // Forge active state
    currentWordId = null;
    slottedRootId = null;
    slottedAffixId = null;
    showingDiscovery = false;
    fuseTimer = null;
    // Excerpt active state
    currentExcerptId = EXCERPTS[0].id;
    activeTargetId = null;
    rootStepSolved = false;
    // Dragging state
    dragState = null;
    // DOM references
    titleOverlay = document.getElementById("title-overlay");
    hudRoot = document.getElementById("hud-root");
    hudScore = document.getElementById("hud-score");
    hudProgress = document.getElementById("hud-progress");
    btnMute = document.getElementById("btn-mute");
    btnStart = document.getElementById("btn-start");
    viewForge = document.getElementById("view-forge");
    viewAtlas = document.getElementById("view-atlas");
    viewExcavate = document.getElementById("view-excavate");
    forgeChaptersEl = document.getElementById("forge-chapters");
    defPosEl = document.getElementById("def-pos");
    defCounterEl = document.getElementById("def-counter");
    defTextEl = document.getElementById("def-text");
    cruciblePanelEl = document.getElementById("crucible-panel");
    slotRootEl = document.getElementById("slot-root");
    slotRootValEl = document.getElementById("slot-root-val");
    slotRootGlossEl = document.getElementById("slot-root-gloss");
    slotAffixEl = document.getElementById("slot-affix");
    slotAffixValEl = document.getElementById("slot-affix-val");
    slotAffixGlossEl = document.getElementById("slot-affix-gloss");
    shadowHintEl = document.getElementById("shadow-hint");
    discoveryCardEl = document.getElementById("discovery-card");
    discoveryWordEl = document.getElementById("discovery-word");
    discoveryFormulaEl = document.getElementById("discovery-formula");
    discoveryNoteEl = document.getElementById("discovery-note");
    chapterCompleteCardEl = document.getElementById("chapter-complete-card");
    chapterCompleteTitleEl = document.getElementById("chapter-complete-title");
    trayRootsEl = document.getElementById("tray-roots");
    trayAffixesEl = document.getElementById("tray-affixes");
    atlasFiltersEl = document.getElementById("atlas-filters");
    folioTitleEl = document.getElementById("folio-title");
    folioMetaEl = document.getElementById("folio-meta");
    folioBodyEl = document.getElementById("folio-body");
    folioCognatesEl = document.getElementById("folio-cognates");
    folioActionsEl = document.getElementById("folio-actions");
    excerptTabsEl = document.getElementById("excerpt-tabs");
    passageDisciplineEl = document.getElementById("passage-discipline");
    passageSourceEl = document.getElementById("passage-source");
    passageTitleEl = document.getElementById("passage-title");
    passageTextEl = document.getElementById("passage-text");
    analyzerWordEl = document.getElementById("analyzer-word");
    analyzerPromptEl = document.getElementById("analyzer-prompt");
    analyzerStepRootEl = document.getElementById("analyzer-step-root");
    analyzerRootChoicesEl = document.getElementById("analyzer-root-choices");
    analyzerStepMeaningEl = document.getElementById("analyzer-step-meaning");
    analyzerMeaningChoicesEl = document.getElementById("analyzer-meaning-choices");
    analyzerHintEl = document.getElementById("analyzer-hint");
    analyzerResultEl = document.getElementById("analyzer-result");
    dragGhostEl = document.getElementById("drag-ghost");
    totalExcavationTargets = EXCERPTS.reduce((sum, e) => sum + e.targets.length, 0);
    constructor() {
      this.canvas = document.getElementById("starfield-canvas");
      this.renderer = new StarfieldRenderer(this.canvas);
      this.audio = new StarforgeAudio(false);
      this.bindEvents();
      this.registerWindowHandle();
      void this.bootstrap();
    }
    async bootstrap() {
      try {
        await document.fonts.ready;
      } catch {
      }
      const saved = await loadProgress();
      this.score = saved.score;
      this.streak = saved.streak;
      this.bestStreak = saved.bestStreak;
      this.forgedIds = new Set(saved.forgedIds);
      this.excavatedIds = new Set(saved.excavatedIds);
      this.currentChapterId = saved.currentChapterId;
      this.audio.setMuted(saved.muted);
      this.updateMuteButton();
      void this.audio.init();
      attachAutoSave(() => this.buildSaveSnapshot());
      this.selectChapter(this.currentChapterId, false);
      this.renderAtlasFilters();
      this.renderExcerptTabs();
      this.syncRendererState();
      this.updateHudStats();
      this.startLoop();
    }
    buildSaveSnapshot() {
      return {
        schemaVersion: 1,
        score: this.score,
        streak: this.streak,
        bestStreak: this.bestStreak,
        forgedIds: Array.from(this.forgedIds),
        excavatedIds: Array.from(this.excavatedIds),
        currentChapterId: this.currentChapterId,
        muted: this.audio.isMuted()
      };
    }
    saveNow() {
      void persistProgress(this.buildSaveSnapshot());
    }
    bindEvents() {
      window.addEventListener("resize", () => {
        this.renderer.resize();
        this.syncCrucibleCenter();
      });
      this.canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
      this.btnStart.addEventListener("click", () => this.startGame());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) this.startGame();
      });
      document.querySelectorAll(".mode-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          const mode = btn.dataset.mode;
          if (mode) {
            this.audio.unlockAndStartBgm();
            this.audio.play("ui_click");
            this.setMode(mode);
          }
        });
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteButton();
        this.saveNow();
      });
      document.getElementById("btn-clear-slots").addEventListener("click", () => {
        this.audio.play("ui_click");
        this.clearSlots();
      });
      document.getElementById("btn-skip-term").addEventListener("click", () => {
        this.audio.play("ui_click");
        this.advanceToNextWord(true);
      });
      this.slotRootEl.addEventListener("click", () => {
        if (this.slottedRootId) {
          this.slottedRootId = null;
          this.audio.play("ui_click");
          this.renderCrucibleSlots();
          this.renderMorphemeTrays();
        }
      });
      this.slotAffixEl.addEventListener("click", () => {
        if (this.slottedAffixId) {
          this.slottedAffixId = null;
          this.audio.play("ui_click");
          this.renderCrucibleSlots();
          this.renderMorphemeTrays();
        }
      });
      document.getElementById("btn-next-term").addEventListener("click", () => {
        this.audio.play("ui_click");
        this.advanceToNextWord(false);
      });
      document.getElementById("btn-view-atlas-from-forge").addEventListener("click", () => {
        this.audio.play("ui_click");
        this.renderer.atlasFilterChapter = this.currentChapterId;
        if (this.currentWordId) {
          this.renderer.selectedAtlasNodeId = this.currentWordId;
        }
        this.setMode("atlas");
      });
      document.getElementById("btn-go-excavate").addEventListener("click", () => {
        this.audio.play("ui_click");
        const chEx = EXCERPTS.find((e) => e.chapterId === this.currentChapterId);
        if (chEx) this.currentExcerptId = chEx.id;
        this.setMode("excavate");
      });
      document.getElementById("btn-next-chapter").addEventListener("click", () => {
        this.audio.play("ui_click");
        const idx = CHAPTERS.findIndex((c) => c.id === this.currentChapterId);
        const next = CHAPTERS[(idx + 1) % CHAPTERS.length];
        this.selectChapter(next.id, true);
      });
      window.addEventListener("pointermove", (e) => this.onPointerMove(e));
      window.addEventListener("pointerup", (e) => this.onPointerUp(e));
      window.addEventListener("pointercancel", () => this.cancelDrag());
      this.canvas.addEventListener("pointermove", (e) => {
        if (this.mode !== "atlas" || this.screen !== "playing") return;
        const hit = this.renderer.hitTestAtlas(e.clientX, e.clientY);
        this.renderer.hoveredAtlasNodeId = hit ? hit.id : null;
        this.canvas.style.cursor = hit ? "pointer" : "default";
      });
      this.canvas.addEventListener("click", (e) => {
        if (this.mode !== "atlas" || this.screen !== "playing") return;
        const hit = this.renderer.hitTestAtlas(e.clientX, e.clientY);
        if (hit) {
          this.audio.unlockAndStartBgm();
          this.audio.play("ui_click");
          this.renderer.selectedAtlasNodeId = hit.id;
          this.renderAtlasFolio(hit.type, hit.id);
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "1") this.setMode("forge");
        else if (e.key === "2") this.setMode("atlas");
        else if (e.key === "3") this.setMode("excavate");
        else if (e.key === "Escape" && this.mode === "forge") this.clearSlots();
        else if ((e.key === "Enter" || e.key === " ") && this.mode === "forge" && this.showingDiscovery) {
          e.preventDefault();
          this.advanceToNextWord(false);
        } else if (e.key.toLowerCase() === "m") {
          this.audio.toggleMute();
          this.updateMuteButton();
          this.saveNow();
        }
      });
    }
    startGame() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.audio.unlockAndStartBgm();
      this.audio.play("ui_click");
      this.titleOverlay.classList.add("hidden");
      this.hudRoot.classList.remove("hidden");
      this.setMode("forge");
      this.syncRendererState();
      requestAnimationFrame(() => this.syncCrucibleCenter());
    }
    setMode(mode) {
      this.mode = mode;
      document.querySelectorAll(".mode-tab").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mode === mode);
      });
      this.viewForge.classList.toggle("hidden", mode !== "forge");
      this.viewAtlas.classList.toggle("hidden", mode !== "atlas");
      this.viewExcavate.classList.toggle("hidden", mode !== "excavate");
      if (mode === "forge") {
        this.renderForgeView();
        requestAnimationFrame(() => this.syncCrucibleCenter());
      } else if (mode === "atlas") {
        this.renderAtlasFilters();
        if (this.renderer.selectedAtlasNodeId) {
          const isRoot = ROOT_MAP.has(this.renderer.selectedAtlasNodeId);
          this.renderAtlasFolio(isRoot ? "root" : "word", this.renderer.selectedAtlasNodeId);
        } else {
          this.renderAtlasFolio("root", ROOTS[0].id);
        }
      } else if (mode === "excavate") {
        this.renderExcerptTabs();
        this.renderCurrentExcerpt();
      }
      this.syncRendererState();
    }
    selectChapter(chapterId, playFx = true) {
      if (!CHAPTER_MAP.has(chapterId)) return;
      this.currentChapterId = chapterId;
      this.showingDiscovery = false;
      this.clearSlots(false);
      const chWords = getWordsForChapter(chapterId);
      const nextUnforged = chWords.find((w) => !this.forgedIds.has(w.id));
      this.currentWordId = nextUnforged ? nextUnforged.id : chWords[0]?.id ?? null;
      if (playFx) {
        this.audio.play("ui_click");
        this.saveNow();
      }
      this.renderForgeView();
      this.syncRendererState();
    }
    renderForgeView() {
      this.renderChapterStrip();
      const chWords = getWordsForChapter(this.currentChapterId);
      const allChapterForged = chWords.every((w) => this.forgedIds.has(w.id));
      if (!this.currentWordId || !chWords.some((w) => w.id === this.currentWordId)) {
        const next = chWords.find((w) => !this.forgedIds.has(w.id)) ?? chWords[0];
        this.currentWordId = next?.id ?? null;
      }
      const target = this.currentWordId ? WORD_MAP.get(this.currentWordId) : null;
      const ch = CHAPTER_MAP.get(this.currentChapterId);
      if (allChapterForged && !this.showingDiscovery) {
        this.defPosEl.textContent = `CHAPTER ${ch.roman}`;
        this.defCounterEl.textContent = `${chWords.length}/${chWords.length} FORGED`;
        this.defTextEl.textContent = `All ${chWords.length} terms in ${ch.title} have been forged into your constellation.`;
        this.cruciblePanelEl.classList.add("hidden");
        this.discoveryCardEl.classList.add("hidden");
        this.chapterCompleteCardEl.classList.remove("hidden");
        this.chapterCompleteTitleEl.textContent = ch.title;
      } else if (target) {
        const idx = chWords.findIndex((w) => w.id === target.id);
        this.defPosEl.textContent = target.pos;
        this.defCounterEl.textContent = `TERM ${idx + 1} OF ${chWords.length}`;
        this.defTextEl.textContent = target.definition;
        this.chapterCompleteCardEl.classList.add("hidden");
        this.cruciblePanelEl.classList.toggle("hidden", this.showingDiscovery);
        this.discoveryCardEl.classList.toggle("hidden", !this.showingDiscovery);
      }
      this.renderCrucibleSlots();
      this.renderMorphemeTrays();
      requestAnimationFrame(() => this.syncCrucibleCenter());
    }
    renderChapterStrip() {
      this.forgeChaptersEl.innerHTML = "";
      for (const ch of CHAPTERS) {
        const chWords = getWordsForChapter(ch.id);
        const done = chWords.filter((w) => this.forgedIds.has(w.id)).length;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `chapter-pill${ch.id === this.currentChapterId ? " active" : ""}`;
        btn.innerHTML = `<span>${ch.roman}. ${ch.title}</span><span class="ch-count">${done}/${chWords.length}</span>`;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.selectChapter(ch.id, true);
        });
        this.forgeChaptersEl.appendChild(btn);
      }
    }
    renderCrucibleSlots() {
      const root = this.slottedRootId ? ROOT_MAP.get(this.slottedRootId) : null;
      const affix = this.slottedAffixId ? AFFIX_MAP.get(this.slottedAffixId) : null;
      this.slotRootEl.classList.toggle("filled", Boolean(root));
      this.slotRootValEl.textContent = root ? root.label : "Drag or Tap Root";
      this.slotRootGlossEl.textContent = root ? root.meaning : "Latin / Greek core";
      this.slotAffixEl.classList.toggle("filled", Boolean(affix));
      this.slotAffixValEl.textContent = affix ? affix.shortTag : "Drag or Tap Affix";
      this.slotAffixGlossEl.textContent = affix ? affix.meaning : "Nuance modifier";
    }
    renderMorphemeTrays() {
      const ch = CHAPTER_MAP.get(this.currentChapterId);
      if (!ch) return;
      this.trayRootsEl.innerHTML = "";
      for (const rootId of ch.rootIds) {
        const root = ROOT_MAP.get(rootId);
        if (!root) continue;
        const el = document.createElement("button");
        el.type = "button";
        el.className = `morpheme-node root-node${this.slottedRootId === root.id ? " selected" : ""}`;
        el.innerHTML = `<span class="node-token">${root.label}</span><span class="node-meaning">${root.meaning}</span>`;
        el.addEventListener("pointerdown", (e) => this.beginDrag(e, "root", root.id, root.label));
        this.trayRootsEl.appendChild(el);
      }
      this.trayAffixesEl.innerHTML = "";
      for (const affixId of ch.affixIds) {
        const affix = AFFIX_MAP.get(affixId);
        if (!affix) continue;
        const el = document.createElement("button");
        el.type = "button";
        el.className = `morpheme-node affix-node${this.slottedAffixId === affix.id ? " selected" : ""}`;
        el.innerHTML = `<span class="node-token">${affix.shortTag}</span><span class="node-meaning">${affix.meaning}</span>`;
        el.addEventListener("pointerdown", (e) => this.beginDrag(e, "affix", affix.id, affix.shortTag));
        this.trayAffixesEl.appendChild(el);
      }
    }
    beginDrag(e, kind, id, label) {
      if (this.showingDiscovery) return;
      this.audio.unlockAndStartBgm();
      this.audio.play("pickup");
      this.dragState = {
        kind,
        id,
        label,
        startX: e.clientX,
        startY: e.clientY,
        curX: e.clientX,
        curY: e.clientY,
        moved: false
      };
    }
    onPointerMove(e) {
      if (!this.dragState) return;
      const dx = e.clientX - this.dragState.startX;
      const dy = e.clientY - this.dragState.startY;
      if (!this.dragState.moved && dx * dx + dy * dy > 36) {
        this.dragState.moved = true;
        this.dragGhostEl.textContent = this.dragState.label;
        this.dragGhostEl.classList.remove("hidden");
      }
      this.dragState.curX = e.clientX;
      this.dragState.curY = e.clientY;
      if (this.dragState.moved) {
        this.dragGhostEl.style.left = `${e.clientX}px`;
        this.dragGhostEl.style.top = `${e.clientY}px`;
        this.renderer.dragTether = {
          fromX: this.dragState.startX,
          fromY: this.dragState.startY,
          toX: e.clientX,
          toY: e.clientY,
          color: this.dragState.kind === "root" ? "#F7D57E" : "#D99B52"
        };
        const targetSlot = this.dragState.kind === "root" ? this.slotRootEl : this.slotAffixEl;
        const isOver = this.isPointInsideElement(e.clientX, e.clientY, this.cruciblePanelEl);
        targetSlot.classList.toggle("drag-over", isOver);
      }
    }
    onPointerUp(e) {
      if (!this.dragState) return;
      const state = this.dragState;
      this.cancelDrag();
      const droppedOnCrucible = !state.moved || this.isPointInsideElement(e.clientX, e.clientY, this.cruciblePanelEl);
      if (droppedOnCrucible) {
        this.slotMorpheme(state.kind, state.id);
      }
    }
    cancelDrag() {
      this.dragState = null;
      this.dragGhostEl.classList.add("hidden");
      this.renderer.dragTether = null;
      this.slotRootEl.classList.remove("drag-over");
      this.slotAffixEl.classList.remove("drag-over");
    }
    isPointInsideElement(x, y, el) {
      const r = el.getBoundingClientRect();
      return x >= r.left - 18 && x <= r.right + 18 && y >= r.top - 18 && y <= r.bottom + 18;
    }
    slotMorpheme(kind, id) {
      if (this.showingDiscovery) return;
      this.hideShadowHint();
      if (kind === "root") {
        this.slottedRootId = id;
      } else {
        this.slottedAffixId = id;
      }
      this.audio.play("slot");
      this.renderCrucibleSlots();
      this.renderMorphemeTrays();
      if (this.slottedRootId && this.slottedAffixId) {
        if (this.fuseTimer !== null) window.clearTimeout(this.fuseTimer);
        const rId = this.slottedRootId;
        const aId = this.slottedAffixId;
        this.fuseTimer = window.setTimeout(() => {
          this.fuseTimer = null;
          this.attemptFuse(rId, aId);
        }, 170);
      }
    }
    attemptFuse(rootId, affixId) {
      const target = this.currentWordId ? WORD_MAP.get(this.currentWordId) : null;
      if (!target) return { success: false, hint: "No active target term." };
      if (rootId === target.rootId && affixId === target.affixId) {
        const alreadyForged = this.forgedIds.has(target.id);
        this.forgedIds.add(target.id);
        this.streak += 1;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        if (!alreadyForged) {
          this.score += 100 + Math.min(50, (this.streak - 1) * 10);
        }
        this.showingDiscovery = true;
        this.audio.play("forge_success");
        this.syncCrucibleCenter();
        this.renderer.triggerGoldBurst(this.renderer.crucibleCenter.x, this.renderer.crucibleCenter.y, 40);
        this.renderer.triggerConstellationSnap(target.id);
        this.discoveryWordEl.textContent = target.word;
        this.discoveryFormulaEl.textContent = target.formula;
        this.discoveryNoteEl.textContent = `${target.etymologyNote} \u201C${target.exampleSentence}\u201D`;
        this.clearSlots(false);
        this.updateHudStats();
        this.syncRendererState();
        this.renderForgeView();
        this.saveNow();
        navigator.vibrate?.(18);
        return { success: true };
      }
      this.streak = 0;
      this.audio.play("shadow_hint");
      this.syncCrucibleCenter();
      this.renderer.triggerShadowPulse(this.renderer.crucibleCenter.x, this.renderer.crucibleCenter.y);
      const chosenRoot = ROOT_MAP.get(rootId);
      const targetRoot = ROOT_MAP.get(target.rootId);
      const chosenAffix = AFFIX_MAP.get(affixId);
      const targetAffix = AFFIX_MAP.get(target.affixId);
      let hint = "";
      if (rootId !== target.rootId && chosenRoot && targetRoot) {
        hint = `Shadow Hint: \u201C${chosenRoot.label}\u201D means "${chosenRoot.meaning}", whereas this definition centers on "${targetRoot.meaning}".`;
        this.shakeSlot(this.slotRootEl);
        this.slottedRootId = null;
      } else if (chosenAffix && targetAffix) {
        hint = `Shadow Hint: Your root \u201C${targetRoot?.label}\u201D is right! However, \u201C${chosenAffix.shortTag}\u201D signals "${chosenAffix.meaning}"\u2014look for an affix expressing "${targetAffix.meaning}".`;
        this.shakeSlot(this.slotAffixEl);
        this.slottedAffixId = null;
      }
      this.showShadowHint(hint);
      this.renderCrucibleSlots();
      this.renderMorphemeTrays();
      return { success: false, hint };
    }
    shakeSlot(el) {
      el.classList.remove("shake");
      void el.offsetWidth;
      el.classList.add("shake");
    }
    showShadowHint(text) {
      this.shadowHintEl.textContent = text;
      this.shadowHintEl.classList.remove("hidden");
    }
    hideShadowHint() {
      this.shadowHintEl.classList.add("hidden");
    }
    clearSlots(hideHint = true) {
      if (this.fuseTimer !== null) {
        window.clearTimeout(this.fuseTimer);
        this.fuseTimer = null;
      }
      this.slottedRootId = null;
      this.slottedAffixId = null;
      if (hideHint) this.hideShadowHint();
      this.renderCrucibleSlots();
      this.renderMorphemeTrays();
    }
    advanceToNextWord(allowWrapToForged) {
      this.showingDiscovery = false;
      this.clearSlots(true);
      const chWords = getWordsForChapter(this.currentChapterId);
      const curIdx = chWords.findIndex((w) => w.id === this.currentWordId);
      for (let offset = 1; offset <= chWords.length; offset++) {
        const candidate = chWords[(curIdx + offset) % chWords.length];
        if (!this.forgedIds.has(candidate.id)) {
          this.currentWordId = candidate.id;
          this.renderForgeView();
          return;
        }
      }
      if (allowWrapToForged && chWords.length > 0) {
        this.currentWordId = chWords[(curIdx + 1) % chWords.length].id;
      }
      this.renderForgeView();
    }
    /* ==================== CONSTELLATION ATLAS ==================== */
    renderAtlasFilters() {
      this.atlasFiltersEl.innerHTML = "";
      const items = [
        { id: "all", label: "All Constellations" },
        ...CHAPTERS.map((c) => ({ id: c.id, label: `${c.roman}. ${c.title}` }))
      ];
      for (const item of items) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `chapter-pill${this.renderer.atlasFilterChapter === item.id ? " active" : ""}`;
        btn.textContent = item.label;
        btn.addEventListener("click", () => {
          this.audio.play("ui_click");
          this.renderer.atlasFilterChapter = item.id;
          this.renderAtlasFilters();
        });
        this.atlasFiltersEl.appendChild(btn);
      }
    }
    renderAtlasFolio(type, id) {
      this.folioCognatesEl.innerHTML = "";
      this.folioActionsEl.innerHTML = "";
      if (type === "root") {
        const root = ROOT_MAP.get(id);
        if (!root) return;
        const related = WORDS.filter((w) => w.rootId === root.id || w.secondaryRootId === root.id);
        this.folioTitleEl.textContent = `Root: ${root.label.toUpperCase()}`;
        this.folioMetaEl.textContent = `${root.origin} \xB7 "${root.meaning}"`;
        this.folioBodyEl.textContent = `This stellar root anchors ${related.length} academic cognates. Select a word star below or on the chart to examine its formation.`;
        for (const w of related) {
          const forged = this.forgedIds.has(w.id);
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = `cognate-chip${forged ? "" : " locked"}`;
          chip.textContent = forged ? `\u2726 ${w.word}` : "???";
          chip.addEventListener("click", () => {
            this.audio.play("ui_click");
            this.renderer.selectedAtlasNodeId = w.id;
            this.renderAtlasFolio("word", w.id);
          });
          this.folioCognatesEl.appendChild(chip);
        }
        const jumpBtn = document.createElement("button");
        jumpBtn.type = "button";
        jumpBtn.className = "btn-gold-sm";
        jumpBtn.textContent = "Forge This Family \u2192";
        jumpBtn.addEventListener("click", () => {
          this.selectChapter(root.chapterId, true);
          this.setMode("forge");
        });
        this.folioActionsEl.appendChild(jumpBtn);
      } else {
        const word = WORD_MAP.get(id);
        if (!word) return;
        const forged = this.forgedIds.has(word.id);
        const ch = CHAPTER_MAP.get(word.chapterId);
        if (forged) {
          this.folioTitleEl.textContent = word.word;
          this.folioMetaEl.textContent = `${word.pos} \xB7 ${word.formula}`;
          this.folioBodyEl.textContent = `${word.definition} ${word.etymologyNote} \u201C${word.exampleSentence}\u201D`;
        } else {
          this.folioTitleEl.textContent = "Unforged Star";
          this.folioMetaEl.textContent = `${word.pos} \xB7 Chapter ${ch?.roman ?? ""}`;
          this.folioBodyEl.textContent = `Definition clue: "${word.definition}" Forge this term in ${ch?.title ?? "the Word Forge"} to illuminate its constellation beam.`;
          const jumpBtn = document.createElement("button");
          jumpBtn.type = "button";
          jumpBtn.className = "btn-gold-sm";
          jumpBtn.textContent = "Forge Now \u2192";
          jumpBtn.addEventListener("click", () => {
            this.selectChapter(word.chapterId, true);
            this.currentWordId = word.id;
            this.setMode("forge");
          });
          this.folioActionsEl.appendChild(jumpBtn);
        }
      }
    }
    /* ==================== EXCERPT EXCAVATION ==================== */
    renderExcerptTabs() {
      this.excerptTabsEl.innerHTML = "";
      for (const ex of EXCERPTS) {
        const solvedCount = ex.targets.filter((t) => this.excavatedIds.has(t.id)).length;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `chapter-pill${ex.id === this.currentExcerptId ? " active" : ""}`;
        btn.innerHTML = `<span>${ex.title}</span><span class="ch-count">${solvedCount}/${ex.targets.length}</span>`;
        btn.addEventListener("click", () => {
          this.audio.play("ui_click");
          this.currentExcerptId = ex.id;
          this.activeTargetId = null;
          this.rootStepSolved = false;
          this.renderExcerptTabs();
          this.renderCurrentExcerpt();
        });
        this.excerptTabsEl.appendChild(btn);
      }
    }
    renderCurrentExcerpt() {
      const excerpt = EXCERPTS.find((e) => e.id === this.currentExcerptId) ?? EXCERPTS[0];
      this.passageDisciplineEl.textContent = excerpt.discipline.toUpperCase();
      this.passageSourceEl.textContent = excerpt.sourceLabel;
      this.passageTitleEl.textContent = excerpt.title;
      this.passageTextEl.innerHTML = "";
      const parts = excerpt.text.split(/(\[\[[^\]]+\]\])/g);
      for (const part of parts) {
        const match = part.match(/^\[\[(.+)\]\]$/);
        if (match) {
          const wordText = match[1];
          const target = excerpt.targets.find((t) => t.word.toLowerCase() === wordText.toLowerCase());
          if (target) {
            const solved = this.excavatedIds.has(target.id);
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `excerpt-word-btn${solved ? " solved" : ""}${this.activeTargetId === target.id ? " active" : ""}`;
            btn.textContent = solved ? `${wordText} \u2726` : wordText;
            btn.addEventListener("click", () => {
              this.audio.unlockAndStartBgm();
              this.audio.play("ui_click");
              this.selectExcerptTarget(target);
            });
            this.passageTextEl.appendChild(btn);
            continue;
          }
        }
        this.passageTextEl.appendChild(document.createTextNode(part));
      }
      if (!this.activeTargetId || !excerpt.targets.some((t) => t.id === this.activeTargetId)) {
        const firstUnsolved = excerpt.targets.find((t) => !this.excavatedIds.has(t.id)) ?? excerpt.targets[0];
        if (firstUnsolved) {
          this.selectExcerptTarget(firstUnsolved);
        }
      } else {
        const cur = excerpt.targets.find((t) => t.id === this.activeTargetId);
        if (cur) this.renderAnalyzer(cur);
      }
    }
    selectExcerptTarget(target) {
      this.activeTargetId = target.id;
      this.rootStepSolved = this.excavatedIds.has(target.id);
      this.analyzerHintEl.classList.add("hidden");
      this.renderCurrentExcerptHighlight();
      this.renderAnalyzer(target);
    }
    renderCurrentExcerptHighlight() {
      const excerpt = EXCERPTS.find((e) => e.id === this.currentExcerptId);
      if (!excerpt) return;
      this.passageTextEl.querySelectorAll(".excerpt-word-btn").forEach((btn) => {
        const clean = btn.textContent?.replace(/\s*✦$/, "").trim().toLowerCase();
        const t = excerpt.targets.find((item) => item.word.toLowerCase() === clean);
        if (t) {
          btn.classList.toggle("active", t.id === this.activeTargetId);
          btn.classList.toggle("solved", this.excavatedIds.has(t.id));
          btn.textContent = this.excavatedIds.has(t.id) ? `${t.word} \u2726` : t.word;
        }
      });
    }
    renderAnalyzer(target) {
      const solved = this.excavatedIds.has(target.id);
      this.analyzerWordEl.textContent = target.word;
      if (solved) {
        this.analyzerPromptEl.textContent = "Excavation complete! This academic term is illuminated in your scholarly archive.";
        this.analyzerStepRootEl.classList.add("hidden");
        this.analyzerStepMeaningEl.classList.add("hidden");
        this.analyzerHintEl.classList.add("hidden");
        this.analyzerResultEl.textContent = `\u2726 ${target.breakdown}`;
        this.analyzerResultEl.classList.remove("hidden");
        return;
      }
      this.analyzerResultEl.classList.add("hidden");
      this.analyzerPromptEl.textContent = "Dissect the highlighted word by identifying its classical root, then choose its contextual meaning.";
      this.analyzerStepRootEl.classList.remove("hidden");
      this.analyzerRootChoicesEl.innerHTML = "";
      for (const rId of target.rootChoices) {
        const root = ROOT_MAP.get(rId);
        if (!root) continue;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `choice-btn${this.rootStepSolved && rId === target.rootId ? " correct" : ""}`;
        btn.textContent = `${root.label} \u2014 "${root.meaning}"`;
        btn.disabled = this.rootStepSolved;
        btn.addEventListener("click", () => {
          if (rId === target.rootId) {
            this.rootStepSolved = true;
            this.audio.play("slot");
            this.analyzerHintEl.classList.add("hidden");
            this.renderAnalyzer(target);
          } else {
            this.audio.play("shadow_hint");
            this.analyzerHintEl.textContent = `Shadow Hint: Look closely inside \u201C${target.word}\u201D \u2014 "${root.label}" (${root.meaning}) is not the core root here.`;
            this.analyzerHintEl.classList.remove("hidden");
          }
        });
        this.analyzerRootChoicesEl.appendChild(btn);
      }
      this.analyzerStepMeaningEl.classList.toggle("hidden", !this.rootStepSolved);
      if (this.rootStepSolved) {
        this.analyzerMeaningChoicesEl.innerHTML = "";
        target.meaningChoices.forEach((choice, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "choice-btn";
          btn.textContent = choice;
          btn.addEventListener("click", () => {
            if (idx === target.correctMeaningIndex) {
              this.excavatedIds.add(target.id);
              this.score += 150;
              this.audio.play("excavate_unlock");
              this.renderer.triggerGoldBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, 36);
              this.updateHudStats();
              this.renderExcerptTabs();
              this.renderCurrentExcerptHighlight();
              this.renderAnalyzer(target);
              this.saveNow();
            } else {
              this.audio.play("shadow_hint");
              const root = ROOT_MAP.get(target.rootId);
              this.analyzerHintEl.textContent = `Shadow Hint: Remember that "${root?.label}" means "${root?.meaning}". Re-read the surrounding sentence for context clues.`;
              this.analyzerHintEl.classList.remove("hidden");
            }
          });
          this.analyzerMeaningChoicesEl.appendChild(btn);
        });
      }
    }
    /* ==================== HUD & LOOP ==================== */
    updateHudStats() {
      this.hudScore.textContent = String(this.score);
      this.hudProgress.textContent = `${this.forgedIds.size}/${WORDS.length}`;
    }
    updateMuteButton() {
      const muted = this.audio.isMuted();
      this.btnMute.classList.toggle("muted", muted);
      this.btnMute.setAttribute("aria-pressed", String(muted));
    }
    syncCrucibleCenter() {
      const rect = this.cruciblePanelEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        this.renderer.crucibleCenter = {
          x: rect.left + rect.width * 0.5,
          y: rect.top + rect.height * 0.5,
          radius: Math.min(rect.width * 0.28, 108)
        };
      } else {
        this.renderer.crucibleCenter = {
          x: window.innerWidth * 0.5,
          y: window.innerHeight * 0.48,
          radius: 96
        };
      }
    }
    syncRendererState() {
      this.renderer.screen = this.screen;
      this.renderer.mode = this.mode;
      this.renderer.chapterId = this.currentChapterId;
      this.renderer.forgedIds = this.forgedIds;
    }
    startLoop() {
      const tick = (ts) => {
        if (!this.lastTs) this.lastTs = ts;
        const dt = (ts - this.lastTs) / 1e3;
        this.lastTs = ts;
        if (!this.paused) {
          this.renderer.update(dt);
          this.renderer.render();
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return {
            screen: self.screen,
            mode: self.mode,
            score: self.score,
            lives: 3,
            streak: self.streak,
            forgedCount: self.forgedIds.size,
            totalWords: WORDS.length,
            excavatedCount: self.excavatedIds.size,
            totalExcavations: self.totalExcavationTargets,
            chapterId: self.currentChapterId,
            currentTargetWord: self.currentWordId,
            player: {
              x: Math.round(self.renderer.crucibleCenter.x),
              y: Math.round(self.renderer.crucibleCenter.y),
              slottedRoot: self.slottedRootId,
              slottedAffix: self.slottedAffixId
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.renderer.update(dt);
          }
          self.renderer.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startGame() {
          self.startGame();
        },
        setMode(mode) {
          self.setMode(mode);
        },
        selectChapter(chapterId) {
          self.selectChapter(chapterId, false);
        },
        attemptFuse(rootId, affixId) {
          return self.attemptFuse(rootId, affixId);
        }
      };
    }
  };
  new LexiconStarforgeApp();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9sZXhpY29uLnRzIiwgIi4uL3NyYy9jYW52YXMvU3RhcmZpZWxkUmVuZGVyZXIudHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ3BpY2t1cCdcbiAgfCAnc2xvdCdcbiAgfCAnZm9yZ2Vfc3VjY2VzcydcbiAgfCAnc2hhZG93X2hpbnQnXG4gIHwgJ2V4Y2F2YXRlX3VubG9jaydcbiAgfCAndWlfY2xpY2snO1xuXG5leHBvcnQgY2xhc3MgU3RhcmZvcmdlQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZWQ6IGluaXRpYWxNdXRlZCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnbGV4aWNvbl9zdGFyZm9yZ2VfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL3N0YXJmb3JnZV9iZ20ubXAzJyxcbiAgICAgIHBpY2t1cDogJ2Fzc2V0cy9hdWRpby9waWNrdXAud2F2JyxcbiAgICAgIHNsb3Q6ICdhc3NldHMvYXVkaW8vc2xvdC53YXYnLFxuICAgICAgZm9yZ2Vfc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9mb3JnZV9zdWNjZXNzLndhdicsXG4gICAgICBzaGFkb3dfaGludDogJ2Fzc2V0cy9hdWRpby9zaGFkb3dfaGludC53YXYnLFxuICAgICAgZXhjYXZhdGVfdW5sb2NrOiAnYXNzZXRzL2F1ZGlvL2V4Y2F2YXRlX3VubG9jay53YXYnLFxuICAgICAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShuYW1lOiBTZnhOYW1lLCBvcHRzPzogeyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXI7IHZvbHVtZT86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeChuYW1lLCB7XG4gICAgICB2b2x1bWU6IG9wdHM/LnZvbHVtZSA/PyAwLjY1LFxuICAgICAgcmF0ZTogb3B0cz8ucmF0ZSA/PyAxLFxuICAgICAgaml0dGVyOiBvcHRzPy5qaXR0ZXIgPz8gMC4wMyxcbiAgICB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9ICF0aGlzLm1nci5pc011dGVkKCk7XG4gICAgdGhpcy5tZ3Iuc2V0TXV0ZWQobmV4dCk7XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubWdyLnNldE11dGVkKG11dGVkKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDaGFwdGVyRGVmLCBFeGNlcnB0RW50cnksIE1vcnBoZW1lQWZmaXgsIE1vcnBoZW1lUm9vdCwgV29yZEVudHJ5IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ0hBUFRFUlM6IENoYXB0ZXJEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnbGlnaHRfYmVsaWVmJyxcbiAgICByb21hbjogJ0knLFxuICAgIHRpdGxlOiAnTGlnaHQgJiBCZWxpZWYnLFxuICAgIHN1YnRpdGxlOiAnbHVjIFx1MDBCNyBjcmVkJyxcbiAgICByb290SWRzOiBbJ2x1YycsICdjcmVkJ10sXG4gICAgYWZmaXhJZHM6IFsnYWZmX2lkJywgJ2FmZl9lX2F0ZScsICdhZmZfdHJhbnNfZW50JywgJ2FmZl9wZWxfaWQnLCAnYWZmX2luX3Vsb3VzJywgJ2FmZl9lbmNlJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZpcnR1ZV9zaGFkb3cnLFxuICAgIHJvbWFuOiAnSUknLFxuICAgIHRpdGxlOiAnVmlydHVlICYgU2hhZG93JyxcbiAgICBzdWJ0aXRsZTogJ2JlbmUgXHUwMEI3IG1hbCcsXG4gICAgcm9vdElkczogWydiZW5lJywgJ21hbCddLFxuICAgIGFmZml4SWRzOiBbJ2FmZl92b2xlbnQnLCAnYWZmX2ZhY3RvcicsICdhZmZfZGljdGlvbicsICdhZmZfYWR5J10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RvdGFsaXR5X2ZlZWxpbmcnLFxuICAgIHJvbWFuOiAnSUlJJyxcbiAgICB0aXRsZTogJ1RvdGFsaXR5ICYgRmVlbGluZycsXG4gICAgc3VidGl0bGU6ICdvbW5pIFx1MDBCNyBwYXRoJyxcbiAgICByb290SWRzOiBbJ29tbmknLCAncGF0aCddLFxuICAgIGFmZml4SWRzOiBbJ2FmZl9zY2llbnQnLCAnYWZmX3BvdGVudCcsICdhZmZfcHJlc2VudCcsICdhZmZfYV95JywgJ2FmZl9zeW1feScsICdhZmZfZW1feSddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmb3JtX3dpc2RvbScsXG4gICAgcm9tYW46ICdJVicsXG4gICAgdGl0bGU6ICdGb3JtICYgV2lzZG9tJyxcbiAgICBzdWJ0aXRsZTogJ21vcnBoIFx1MDBCNyBwaGlsIFx1MDBCNyBzb3BoJyxcbiAgICByb290SWRzOiBbJ21vcnBoJywgJ3BoaWwnLCAnc29waCddLFxuICAgIGFmZml4SWRzOiBbJ2FmZl9tZXRhX29zaXMnLCAnYWZmX2Ffb3VzJywgJ2FmZl9hbnRocm9wb19pYycsICdhZmZfYW50aHJvcHknLCAnYWZmX3NvcGhfeScsICdhZmZfaXN0aWNhdGVkJ10sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUk9PVFM6IE1vcnBoZW1lUm9vdFtdID0gW1xuICAvLyBDaGFwdGVyIEk6IFVwcGVyLWxlZnQgY2x1c3RlclxuICB7XG4gICAgaWQ6ICdsdWMnLFxuICAgIGxhYmVsOiAnbHVjJyxcbiAgICBvcmlnaW46ICdMYXRpbiBsdXggLyBsdWNpcycsXG4gICAgbWVhbmluZzogJ2xpZ2h0LCBzaGluZSwgY2xhcml0eScsXG4gICAgY2hhcHRlcklkOiAnbGlnaHRfYmVsaWVmJyxcbiAgICBheDogMC4yMSxcbiAgICBheTogMC4yNyxcbiAgICBhY2NlbnRDb2xvcjogJyNGM0M5NjknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjcmVkJyxcbiAgICBsYWJlbDogJ2NyZWQnLFxuICAgIG9yaWdpbjogJ0xhdGluIGNyZWRlcmUnLFxuICAgIG1lYW5pbmc6ICdiZWxpZXZlLCB0cnVzdCcsXG4gICAgY2hhcHRlcklkOiAnbGlnaHRfYmVsaWVmJyxcbiAgICBheDogMC4zNyxcbiAgICBheTogMC4yMSxcbiAgICBhY2NlbnRDb2xvcjogJyNFNUI4NEInLFxuICB9LFxuICAvLyBDaGFwdGVyIElJOiBVcHBlci1yaWdodCBjbHVzdGVyXG4gIHtcbiAgICBpZDogJ2JlbmUnLFxuICAgIGxhYmVsOiAnYmVuZScsXG4gICAgb3JpZ2luOiAnTGF0aW4gYmVuZScsXG4gICAgbWVhbmluZzogJ2dvb2QsIHdlbGwnLFxuICAgIGNoYXB0ZXJJZDogJ3ZpcnR1ZV9zaGFkb3cnLFxuICAgIGF4OiAwLjY1LFxuICAgIGF5OiAwLjIzLFxuICAgIGFjY2VudENvbG9yOiAnI0U4QzU2RScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21hbCcsXG4gICAgbGFiZWw6ICdtYWwnLFxuICAgIG9yaWdpbjogJ0xhdGluIG1hbHVzJyxcbiAgICBtZWFuaW5nOiAnYmFkLCBpbGwsIGV2aWwnLFxuICAgIGNoYXB0ZXJJZDogJ3ZpcnR1ZV9zaGFkb3cnLFxuICAgIGF4OiAwLjgxLFxuICAgIGF5OiAwLjMxLFxuICAgIGFjY2VudENvbG9yOiAnI0Q5OUI1MicsXG4gIH0sXG4gIC8vIENoYXB0ZXIgSUlJOiBMb3dlci1sZWZ0IGNsdXN0ZXJcbiAge1xuICAgIGlkOiAnb21uaScsXG4gICAgbGFiZWw6ICdvbW5pJyxcbiAgICBvcmlnaW46ICdMYXRpbiBvbW5pcycsXG4gICAgbWVhbmluZzogJ2FsbCwgZXZlcnknLFxuICAgIGNoYXB0ZXJJZDogJ3RvdGFsaXR5X2ZlZWxpbmcnLFxuICAgIGF4OiAwLjIyLFxuICAgIGF5OiAwLjcyLFxuICAgIGFjY2VudENvbG9yOiAnI0YwQ0E3MCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BhdGgnLFxuICAgIGxhYmVsOiAncGF0aCcsXG4gICAgb3JpZ2luOiAnR3JlZWsgcGF0aG9zJyxcbiAgICBtZWFuaW5nOiAnZmVlbGluZywgc3VmZmVyaW5nJyxcbiAgICBjaGFwdGVySWQ6ICd0b3RhbGl0eV9mZWVsaW5nJyxcbiAgICBheDogMC40MSxcbiAgICBheTogMC43NyxcbiAgICBhY2NlbnRDb2xvcjogJyNFMkI0NUMnLFxuICB9LFxuICAvLyBDaGFwdGVyIElWOiBMb3dlci1yaWdodCBjbHVzdGVyXG4gIHtcbiAgICBpZDogJ21vcnBoJyxcbiAgICBsYWJlbDogJ21vcnBoJyxcbiAgICBvcmlnaW46ICdHcmVlayBtb3JwaGUnLFxuICAgIG1lYW5pbmc6ICdmb3JtLCBzaGFwZScsXG4gICAgY2hhcHRlcklkOiAnZm9ybV93aXNkb20nLFxuICAgIGF4OiAwLjYzLFxuICAgIGF5OiAwLjc2LFxuICAgIGFjY2VudENvbG9yOiAnI0VEQkU1QicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BoaWwnLFxuICAgIGxhYmVsOiAncGhpbCcsXG4gICAgb3JpZ2luOiAnR3JlZWsgcGhpbG9zJyxcbiAgICBtZWFuaW5nOiAnbG92ZSwgYWZmaW5pdHknLFxuICAgIGNoYXB0ZXJJZDogJ2Zvcm1fd2lzZG9tJyxcbiAgICBheDogMC43OCxcbiAgICBheTogMC42NixcbiAgICBhY2NlbnRDb2xvcjogJyNGNENFNzQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzb3BoJyxcbiAgICBsYWJlbDogJ3NvcGgnLFxuICAgIG9yaWdpbjogJ0dyZWVrIHNvcGhpYScsXG4gICAgbWVhbmluZzogJ3dpc2RvbSwgc2tpbGwnLFxuICAgIGNoYXB0ZXJJZDogJ2Zvcm1fd2lzZG9tJyxcbiAgICBheDogMC44NCxcbiAgICBheTogMC44MSxcbiAgICBhY2NlbnRDb2xvcjogJyNERkIwNEMnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEFGRklYRVM6IE1vcnBoZW1lQWZmaXhbXSA9IFtcbiAgLy8gQ2hhcHRlciBJXG4gIHsgaWQ6ICdhZmZfaWQnLCBsYWJlbDogJy1pZCcsIHNob3J0VGFnOiAnLWlkJywgbWVhbmluZzogJ21hcmtlZCBieSBxdWFsaXR5JywgY2hhcHRlcklkOiAnbGlnaHRfYmVsaWVmJyB9LFxuICB7IGlkOiAnYWZmX2VfYXRlJywgbGFiZWw6ICdlLSAuLi4gLWF0ZScsIHNob3J0VGFnOiAnZS0gLyAtYXRlJywgbWVhbmluZzogJ291dCArIHRvIG1ha2UnLCBjaGFwdGVySWQ6ICdsaWdodF9iZWxpZWYnIH0sXG4gIHsgaWQ6ICdhZmZfdHJhbnNfZW50JywgbGFiZWw6ICd0cmFucy0gLi4uIC1lbnQnLCBzaG9ydFRhZzogJ3RyYW5zLSAvIC1lbnQnLCBtZWFuaW5nOiAnYWNyb3NzIC8gdGhyb3VnaCcsIGNoYXB0ZXJJZDogJ2xpZ2h0X2JlbGllZicgfSxcbiAgeyBpZDogJ2FmZl9wZWxfaWQnLCBsYWJlbDogJ3BlbC0gLi4uIC1pZCcsIHNob3J0VGFnOiAncGVsLSAvIC1pZCcsIG1lYW5pbmc6ICd0aG9yb3VnaGx5IC8gY3J5c3RhbCcsIGNoYXB0ZXJJZDogJ2xpZ2h0X2JlbGllZicgfSxcbiAgeyBpZDogJ2FmZl9pbl91bG91cycsIGxhYmVsOiAnaW4tIC4uLiAtdWxvdXMnLCBzaG9ydFRhZzogJ2luLSAvIC11bG91cycsIG1lYW5pbmc6ICdub3QgKyBpbmNsaW5lZCB0bycsIGNoYXB0ZXJJZDogJ2xpZ2h0X2JlbGllZicgfSxcbiAgeyBpZDogJ2FmZl9lbmNlJywgbGFiZWw6ICctZW5jZScsIHNob3J0VGFnOiAnLWVuY2UnLCBtZWFuaW5nOiAnc3RhdGUgb3IgcXVhbGl0eSBvZicsIGNoYXB0ZXJJZDogJ2xpZ2h0X2JlbGllZicgfSxcblxuICAvLyBDaGFwdGVyIElJXG4gIHsgaWQ6ICdhZmZfdm9sZW50JywgbGFiZWw6ICctdm9sZW50Jywgc2hvcnRUYWc6ICctdm9sZW50JywgbWVhbmluZzogJ3dpc2hpbmcsIHdpbGxpbmcnLCBjaGFwdGVySWQ6ICd2aXJ0dWVfc2hhZG93JyB9LFxuICB7IGlkOiAnYWZmX2ZhY3RvcicsIGxhYmVsOiAnLWZhY3RvcicsIHNob3J0VGFnOiAnLWZhY3RvcicsIG1lYW5pbmc6ICdvbmUgd2hvIG1ha2VzL2RvZXMnLCBjaGFwdGVySWQ6ICd2aXJ0dWVfc2hhZG93JyB9LFxuICB7IGlkOiAnYWZmX2RpY3Rpb24nLCBsYWJlbDogJy1kaWN0aW9uJywgc2hvcnRUYWc6ICctZGljdGlvbicsIG1lYW5pbmc6ICdzcGVha2luZywgdXR0ZXJhbmNlJywgY2hhcHRlcklkOiAndmlydHVlX3NoYWRvdycgfSxcbiAgeyBpZDogJ2FmZl9hZHknLCBsYWJlbDogJy1hZHknLCBzaG9ydFRhZzogJy1hZHknLCBtZWFuaW5nOiAnY29uZGl0aW9uIC8gaGFiaXQnLCBjaGFwdGVySWQ6ICd2aXJ0dWVfc2hhZG93JyB9LFxuXG4gIC8vIENoYXB0ZXIgSUlJXG4gIHsgaWQ6ICdhZmZfc2NpZW50JywgbGFiZWw6ICctc2NpZW50Jywgc2hvcnRUYWc6ICctc2NpZW50JywgbWVhbmluZzogJ2tub3dpbmcsIGF3YXJlJywgY2hhcHRlcklkOiAndG90YWxpdHlfZmVlbGluZycgfSxcbiAgeyBpZDogJ2FmZl9wb3RlbnQnLCBsYWJlbDogJy1wb3RlbnQnLCBzaG9ydFRhZzogJy1wb3RlbnQnLCBtZWFuaW5nOiAncG93ZXJmdWwsIGFibGUnLCBjaGFwdGVySWQ6ICd0b3RhbGl0eV9mZWVsaW5nJyB9LFxuICB7IGlkOiAnYWZmX3ByZXNlbnQnLCBsYWJlbDogJy1wcmVzZW50Jywgc2hvcnRUYWc6ICctcHJlc2VudCcsIG1lYW5pbmc6ICdiZWluZyBpbiBhIHBsYWNlJywgY2hhcHRlcklkOiAndG90YWxpdHlfZmVlbGluZycgfSxcbiAgeyBpZDogJ2FmZl9hX3knLCBsYWJlbDogJ2EtIC4uLiAteScsIHNob3J0VGFnOiAnYS0gLyAteScsIG1lYW5pbmc6ICd3aXRob3V0ICsgc3RhdGUnLCBjaGFwdGVySWQ6ICd0b3RhbGl0eV9mZWVsaW5nJyB9LFxuICB7IGlkOiAnYWZmX3N5bV95JywgbGFiZWw6ICdzeW0tIC4uLiAteScsIHNob3J0VGFnOiAnc3ltLSAvIC15JywgbWVhbmluZzogJ3RvZ2V0aGVyIHdpdGgnLCBjaGFwdGVySWQ6ICd0b3RhbGl0eV9mZWVsaW5nJyB9LFxuICB7IGlkOiAnYWZmX2VtX3knLCBsYWJlbDogJ2VtLSAuLi4gLXknLCBzaG9ydFRhZzogJ2VtLSAvIC15JywgbWVhbmluZzogJ2ludG8gLyB3aXRoaW4nLCBjaGFwdGVySWQ6ICd0b3RhbGl0eV9mZWVsaW5nJyB9LFxuXG4gIC8vIENoYXB0ZXIgSVZcbiAgeyBpZDogJ2FmZl9tZXRhX29zaXMnLCBsYWJlbDogJ21ldGEtIC4uLiAtb3NpcycsIHNob3J0VGFnOiAnbWV0YS0gLyAtb3NpcycsIG1lYW5pbmc6ICdjaGFuZ2UgKyBwcm9jZXNzJywgY2hhcHRlcklkOiAnZm9ybV93aXNkb20nIH0sXG4gIHsgaWQ6ICdhZmZfYV9vdXMnLCBsYWJlbDogJ2EtIC4uLiAtb3VzJywgc2hvcnRUYWc6ICdhLSAvIC1vdXMnLCBtZWFuaW5nOiAnd2l0aG91dCArIGZ1bGwgb2YnLCBjaGFwdGVySWQ6ICdmb3JtX3dpc2RvbScgfSxcbiAgeyBpZDogJ2FmZl9hbnRocm9wb19pYycsIGxhYmVsOiAnYW50aHJvcG8tIC4uLiAtaWMnLCBzaG9ydFRhZzogJ2FudGhyb3BvLSAvIC1pYycsIG1lYW5pbmc6ICdodW1hbiArIHBlcnRhaW5pbmcgdG8nLCBjaGFwdGVySWQ6ICdmb3JtX3dpc2RvbScgfSxcbiAgeyBpZDogJ2FmZl9hbnRocm9weScsIGxhYmVsOiAnLWFudGhyb3B5Jywgc2hvcnRUYWc6ICctYW50aHJvcHknLCBtZWFuaW5nOiAnaHVtYW5pdHksIGh1bWFua2luZCcsIGNoYXB0ZXJJZDogJ2Zvcm1fd2lzZG9tJyB9LFxuICB7IGlkOiAnYWZmX3NvcGhfeScsIGxhYmVsOiAnLXNvcGh5Jywgc2hvcnRUYWc6ICctc29waHknLCBtZWFuaW5nOiAnd2lzZG9tICsgcHVyc3VpdCcsIGNoYXB0ZXJJZDogJ2Zvcm1fd2lzZG9tJyB9LFxuICB7IGlkOiAnYWZmX2lzdGljYXRlZCcsIGxhYmVsOiAnLWlzdGljYXRlZCcsIHNob3J0VGFnOiAnLWlzdGljYXRlZCcsIG1lYW5pbmc6ICdyZWZpbmVkLCB3b3JsZGx5JywgY2hhcHRlcklkOiAnZm9ybV93aXNkb20nIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgV09SRFM6IFdvcmRFbnRyeVtdID0gW1xuICAvLyBDaGFwdGVyIEk6IExpZ2h0ICYgQmVsaWVmXG4gIHtcbiAgICBpZDogJ2x1Y2lkJyxcbiAgICB3b3JkOiAnbHVjaWQnLFxuICAgIHBvczogJ0FESkVDVElWRScsXG4gICAgZGVmaW5pdGlvbjogJ0NsZWFyIGFuZCBlYXN5IHRvIHVuZGVyc3RhbmQ7IHNoaW5pbmcgd2l0aCBsdW1pbm91cyBtZW50YWwgY2xhcml0eS4nLFxuICAgIHJvb3RJZDogJ2x1YycsXG4gICAgYWZmaXhJZDogJ2FmZl9pZCcsXG4gICAgY2hhcHRlcklkOiAnbGlnaHRfYmVsaWVmJyxcbiAgICBmb3JtdWxhOiAnbHVjIChsaWdodCkgKyAtaWQgKGNoYXJhY3Rlcml6ZWQgYnkpJyxcbiAgICBldHltb2xvZ3lOb3RlOiAnRnJvbSBMYXRpbiBsdWNpZHVzIChcImJyaWdodCwgY2xlYXJcIikuIEEgbHVjaWQgYXJndW1lbnQgc2hpbmVzIGxpZ2h0IHN0cmFpZ2h0IHRocm91Z2ggY29uZnVzaW9uLicsXG4gICAgZXhhbXBsZVNlbnRlbmNlOiAnSGVyIGx1Y2lkIGV4cGxhbmF0aW9uIHR1cm5lZCBhIHRhbmdsZWQgdGhlb3JlbSBpbnRvIGFuIGVmZm9ydGxlc3MgcHJvb2YuJyxcbiAgICBhdGxhc0FuZ2xlOiAtMTQ1LFxuICAgIGF0bGFzRGlzdDogMC4xMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZWx1Y2lkYXRlJyxcbiAgICB3b3JkOiAnZWx1Y2lkYXRlJyxcbiAgICBwb3M6ICdWRVJCJyxcbiAgICBkZWZpbml0aW9uOiAnVG8gbWFrZSBhbiBvYnNjdXJlIHN1YmplY3QgY2xlYXIgb3IgZXhwbGFpbiBpdCB0aG9yb3VnaGx5OyB0byBicmluZyBvdXQgaW50byB0aGUgbGlnaHQuJyxcbiAgICByb290SWQ6ICdsdWMnLFxuICAgIGFmZml4SWQ6ICdhZmZfZV9hdGUnLFxuICAgIGNoYXB0ZXJJZDogJ2xpZ2h0X2JlbGllZicsXG4gICAgZm9ybXVsYTogJ2UtIChvdXQpICsgbHVjIChsaWdodCkgKyAtYXRlICh0byBtYWtlKScsXG4gICAgZXR5bW9sb2d5Tm90ZTogJ0NvbWJpbmVzIGV4LS9lLSAoXCJvdXRcIikgd2l0aCBsdWMgKFwibGlnaHRcIilcdTIwMTRsaXRlcmFsbHkgdG8gZHJhdyB0cnV0aCBvdXQgaW50byBpbGx1bWluYXRpb24uJyxcbiAgICBleGFtcGxlU2VudGVuY2U6ICdUaGUgZm9vdG5vdGVzIGVsdWNpZGF0ZSB0aGUgaGlzdG9yaWNhbCBhbGx1c2lvbnMgd292ZW4gdGhyb3VnaCB0aGUgcG9lbS4nLFxuICAgIGF0bGFzQW5nbGU6IC03OCxcbiAgICBhdGxhc0Rpc3Q6IDAuMTE1LFxuICB9LFxuICB7XG4gICAgaWQ6ICd0cmFuc2x1Y2VudCcsXG4gICAgd29yZDogJ3RyYW5zbHVjZW50JyxcbiAgICBwb3M6ICdBREpFQ1RJVkUnLFxuICAgIGRlZmluaXRpb246ICdBbGxvd2luZyBsaWdodCB0byBwYXNzIGFjcm9zcyBvciB0aHJvdWdoIGRpZmZ1c2VseSB3aXRob3V0IGZ1bGwgdHJhbnNwYXJlbmN5LicsXG4gICAgcm9vdElkOiAnbHVjJyxcbiAgICBhZmZpeElkOiAnYWZmX3RyYW5zX2VudCcsXG4gICAgY2hhcHRlcklkOiAnbGlnaHRfYmVsaWVmJyxcbiAgICBmb3JtdWxhOiAndHJhbnMtIChhY3Jvc3MvdGhyb3VnaCkgKyBsdWMgKGxpZ2h0KSArIC1lbnQgKHN0YXRlKScsXG4gICAgZXR5bW9sb2d5Tm90ZTogJ1VubGlrZSB0cmFuc3BhcmVudCAoXCJzZWVuIHRocm91Z2hcIiksIHRyYW5zbHVjZW50IGRlc2NyaWJlcyBhbGFiYXN0ZXIgb3IgZnJvc3RlZCBnbGFzcyB0aGF0IGxldHMgbGlnaHQgZ2xvdyB0aHJvdWdoLicsXG4gICAgZXhhbXBsZVNlbnRlbmNlOiAnTW9ybmluZyBzdW4gc29mdGVuZWQgYmVoaW5kIHRoZSB0cmFuc2x1Y2VudCBwYW5lcyBvZiB0aGUgb2JzZXJ2YXRvcnkgZG9tZS4nLFxuICAgIGF0bGFzQW5nbGU6IDE1NSxcbiAgICBhdGxhc0Rpc3Q6IDAuMTE1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdwZWxsdWNpZCcsXG4gICAgd29yZDogJ3BlbGx1Y2lkJyxcbiAgICBwb3M6ICdBREpFQ1RJVkUnLFxuICAgIGRlZmluaXRpb246ICdUcmFuc2x1Y2VudGx5IGNsZWFyOyBnbGVhbWluZyB3aXRoIGNyeXN0YWwgcHVyaXR5IGluIHdhdGVyLCBhaXIsIG9yIHByb3NlLicsXG4gICAgcm9vdElkOiAnbHVjJyxcbiAgICBhZmZpeElkOiAnYWZmX3BlbF9pZCcsXG4gICAgY2hhcHRlcklkOiAnbGlnaHRfYmVsaWVmJyxcbiAgICBmb3JtdWxhOiAncGVsLS9wZXItICh0aG9yb3VnaGx5KSArIGx1YyAobGlnaHQpICsgLWlkIChxdWFsaXR5KScsXG4gICAgZXR5bW9sb2d5Tm90ZTogJ0xhdGluIHBlci0gKFwidGhvcm91Z2hseVwiKSBhc3NpbWlsYXRlcyB0byBwZWwtIGJlZm9yZSBsLCBzaWduaWZ5aW5nIGxpZ2h0IHBhc3NpbmcgY2xlYW5seSBhbGwgdGhlIHdheSB0aHJvdWdoLicsXG4gICAgZXhhbXBsZVNlbnRlbmNlOiAnRXZlcnkgcGViYmxlIHJlc3RlZCB2aXNpYmxlIGJlbmVhdGggdGhlIHBlbGx1Y2lkIG1vdW50YWluIHN0cmVhbS4nLFxuICAgIGF0bGFzQW5nbGU6IDg4LFxuICAgIGF0bGFzRGlzdDogMC4xMTUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2luY3JlZHVsb3VzJyxcbiAgICB3b3JkOiAnaW5jcmVkdWxvdXMnLFxuICAgIHBvczogJ0FESkVDVElWRScsXG4gICAgZGVmaW5pdGlvbjogJ1Vud2lsbGluZyBvciB1bmFibGUgdG8gYmVsaWV2ZSBzb21ldGhpbmc7IGRlZXBseSBza2VwdGljYWwuJyxcbiAgICByb290SWQ6ICdjcmVkJyxcbiAgICBhZmZpeElkOiAnYWZmX2luX3Vsb3VzJyxcbiAgICBjaGFwdGVySWQ6ICdsaWdodF9iZWxpZWYnLFxuICAgIGZvcm11bGE6ICdpbi0gKG5vdCkgKyBjcmVkIChiZWxpZXZlKSArIC11bG91cyAoaW5jbGluZWQgdG8pJyxcbiAgICBldHltb2xvZ3lOb3RlOiAnV2hlcmVhcyBpbmNyZWRpYmxlIGRlc2NyaWJlcyBhbiB1bmJlbGlldmFibGUgZXZlbnQsIGluY3JlZHVsb3VzIGRlc2NyaWJlcyBhIGRpc2JlbGlldmluZyBwZXJzb24uJyxcbiAgICBleGFtcGxlU2VudGVuY2U6ICdUaGUgY291bmNpbCBncmV3IGluY3JlZHVsb3VzIHdoZW4gdGhlIG5hdmlnYXRvciBjbGFpbWVkIHRoZSBzZWEgY3VydmVkIGVuZGxlc3NseS4nLFxuICAgIGF0bGFzQW5nbGU6IC0zMixcbiAgICBhdGxhc0Rpc3Q6IDAuMTEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NyZWRlbmNlJyxcbiAgICB3b3JkOiAnY3JlZGVuY2UnLFxuICAgIHBvczogJ05PVU4nLFxuICAgIGRlZmluaXRpb246ICdNZW50YWwgYWNjZXB0YW5jZSBvZiBhIGNsYWltIGFzIHRydWUgb3IgdHJ1c3R3b3J0aHk7IGJlbGllZiBvciBwbGF1c2liaWxpdHkuJyxcbiAgICByb290SWQ6ICdjcmVkJyxcbiAgICBhZmZpeElkOiAnYWZmX2VuY2UnLFxuICAgIGNoYXB0ZXJJZDogJ2xpZ2h0X2JlbGllZicsXG4gICAgZm9ybXVsYTogJ2NyZWQgKGJlbGlldmUvdHJ1c3QpICsgLWVuY2UgKHN0YXRlIG9mKScsXG4gICAgZXR5bW9sb2d5Tm90ZTogJ0RpcmVjdGx5IGZyb20gTWVkaWV2YWwgTGF0aW4gY3JlZGVudGlhIChcImJlbGllZlwiKS4gVG8gXCJsZW5kIGNyZWRlbmNlXCIgaXMgdG8gZ3JhbnQgdHJ1c3QgdG8gYW4gaWRlYS4nLFxuICAgIGV4YW1wbGVTZW50ZW5jZTogJ05ld2x5IGV4Y2F2YXRlZCBzdGFyIHRhYmxlcyBsZW50IGNyZWRlbmNlIHRvIHRoZSBhc3Ryb25vbWVyXHUyMDE5cyBoeXBvdGhlc2lzLicsXG4gICAgYXRsYXNBbmdsZTogNDIsXG4gICAgYXRsYXNEaXN0OiAwLjExLFxuICB9LFxuXG4gIC8vIENoYXB0ZXIgSUk6IFZpcnR1ZSAmIFNoYWRvd1xuICB7XG4gICAgaWQ6ICdiZW5ldm9sZW50JyxcbiAgICB3b3JkOiAnYmVuZXZvbGVudCcsXG4gICAgcG9zOiAnQURKRUNUSVZFJyxcbiAgICBkZWZpbml0aW9uOiAnV2VsbC1tZWFuaW5nLCBjaGFyaXRhYmxlLCBhbmQgZ2VudWluZWx5IGRpc3Bvc2VkIHRvIHdpc2ggZ29vZCBmb3Igb3RoZXJzLicsXG4gICAgcm9vdElkOiAnYmVuZScsXG4gICAgYWZmaXhJZDogJ2FmZl92b2xlbnQnLFxuICAgIGNoYXB0ZXJJZDogJ3ZpcnR1ZV9zaGFkb3cnLFxuICAgIGZvcm11bGE6ICdiZW5lIChnb29kL3dlbGwpICsgLXZvbGVudCAod2lzaGluZyknLFxuICAgIGV0eW1vbG9neU5vdGU6ICdQYWlycyBiZW5lIChcIndlbGxcIikgd2l0aCBMYXRpbiB2ZWxsZSAoXCJ0byB3aXNoXCIpXHUyMDE0bGl0ZXJhbGx5IFwid2lzaGluZyB3ZWxsLlwiJyxcbiAgICBleGFtcGxlU2VudGVuY2U6ICdBIGJlbmV2b2xlbnQgcGF0cm9uIGVuZG93ZWQgdGhlIGxpYnJhcnkgd2l0aCByYXJlIGFzdHJvbm9taWNhbCBmb2xpb3MuJyxcbiAgICBhdGxhc0FuZ2xlOiAtMTM1LFxuICAgIGF0bGFzRGlzdDogMC4xMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYmVuZWZhY3RvcicsXG4gICAgd29yZDogJ2JlbmVmYWN0b3InLFxuICAgIHBvczogJ05PVU4nLFxuICAgIGRlZmluaXRpb246ICdBIHBlcnNvbiB3aG8gcHJvdmlkZXMgcGF0cm9uYWdlLCBmdW5kaW5nLCBvciBnZW5lcm91cyBhaWQgdG8gYSBzY2hvbGFyIG9yIGNhdXNlLicsXG4gICAgcm9vdElkOiAnYmVuZScsXG4gICAgYWZmaXhJZDogJ2FmZl9mYWN0b3InLFxuICAgIGNoYXB0ZXJJZDogJ3ZpcnR1ZV9zaGFkb3cnLFxuICAgIGZvcm11bGE6ICdiZW5lIChnb29kKSArIC1mYWN0b3IgKGRvZXIvbWFrZXIpJyxcbiAgICBldHltb2xvZ3lOb3RlOiAnRnJvbSBMYXRpbiBmYWNlcmUgKFwidG8gZG8vbWFrZVwiKS4gQSBiZW5lZmFjdG9yIGFjdGl2ZWx5IHBlcmZvcm1zIGdvb2QgZGVlZHMuJyxcbiAgICBleGFtcGxlU2VudGVuY2U6ICdUaGUgYW5vbnltb3VzIGJlbmVmYWN0b3IgZnVuZGVkIHRocmVlIGZlbGxvd3NoaXBzIGluIGNsYXNzaWNhbCBwaGlsb2xvZ3kuJyxcbiAgICBhdGxhc0FuZ2xlOiAtNTUsXG4gICAgYXRsYXNEaXN0OiAwLjExLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiZW5lZGljdGlvbicsXG4gICAgd29yZDogJ2JlbmVkaWN0aW9uJyxcbiAgICBwb3M6ICdOT1VOJyxcbiAgICBkZWZpbml0aW9uOiAnVGhlIGZvcm1hbCB1dHRlcmFuY2Ugb2YgYSBibGVzc2luZyBvciBleHByZXNzaW9uIG9mIGdvb2Qgd2lzaGVzLicsXG4gICAgcm9vdElkOiAnYmVuZScsXG4gICAgYWZmaXhJZDogJ2FmZl9kaWN0aW9uJyxcbiAgICBjaGFwdGVySWQ6ICd2aXJ0dWVfc2hhZG93JyxcbiAgICBmb3JtdWxhOiAnYmVuZSAoZ29vZCkgKyAtZGljdGlvbiAoc3BlYWtpbmcpJyxcbiAgICBldHltb2xvZ3lOb3RlOiAnQ29tYmluZXMgYmVuZSAoXCJ3ZWxsXCIpIHdpdGggZGljZXJlIChcInRvIHNwZWFrXCIpXHUyMDE0dGhlIGV4YWN0IHR3aW4gb2YgbWFsZWRpY3Rpb24uJyxcbiAgICBleGFtcGxlU2VudGVuY2U6ICdUaGUgZGVhbiBvZmZlcmVkIGEgYnJpZWYgYmVuZWRpY3Rpb24gYmVmb3JlIHRoZSBncmFkdWF0ZXMgZGVwYXJ0ZWQuJyxcbiAgICBhdGxhc0FuZ2xlOiAxMjUsXG4gICAgYXRsYXNEaXN0OiAwLjExLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYWxldm9sZW50JyxcbiAgICB3b3JkOiAnbWFsZXZvbGVudCcsXG4gICAgcG9zOiAnQURKRUNUSVZFJyxcbiAgICBkZWZpbml0aW9uOiAnSGF2aW5nIG9yIGRpc3BsYXlpbmcgYSBkZWxpYmVyYXRlIHdpc2ggdG8gaW5mbGljdCBoYXJtIG9yIGV2aWwgdXBvbiBvdGhlcnMuJyxcbiAgICByb290SWQ6ICdtYWwnLFxuICAgIGFmZml4SWQ6ICdhZmZfdm9sZW50JyxcbiAgICBjaGFwdGVySWQ6ICd2aXJ0dWVfc2hhZG93JyxcbiAgICBmb3JtdWxhOiAnbWFsIChiYWQvZXZpbCkgKyAtdm9sZW50ICh3aXNoaW5nKScsXG4gICAgZXR5bW9sb2d5Tm90ZTogJ0FudG9ueW0gb2YgYmVuZXZvbGVudDogTGF0aW4gbWFsZSAoXCJpbGxcIikgKyB2b2xlbnMgKFwid2lzaGluZ1wiKS4nLFxuICAgIGV4YW1wbGVTZW50ZW5jZTogJ0EgbWFsZXZvbGVudCBydW1vciBzd2lmdGx5IGVyb2RlZCB0cnVzdCBhbW9uZyB0aGUgcml2YWwgZ3VpbGRzLicsXG4gICAgYXRsYXNBbmdsZTogLTM1LFxuICAgIGF0bGFzRGlzdDogMC4xMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFsZWRpY3Rpb24nLFxuICAgIHdvcmQ6ICdtYWxlZGljdGlvbicsXG4gICAgcG9zOiAnTk9VTicsXG4gICAgZGVmaW5pdGlvbjogJ0Egc3Bva2VuIGN1cnNlIG9yIHZlaGVtZW50IHV0dGVyYW5jZSBpbnZva2luZyBtaXNmb3J0dW5lLicsXG4gICAgcm9vdElkOiAnbWFsJyxcbiAgICBhZmZpeElkOiAnYWZmX2RpY3Rpb24nLFxuICAgIGNoYXB0ZXJJZDogJ3ZpcnR1ZV9zaGFkb3cnLFxuICAgIGZvcm11bGE6ICdtYWwgKGJhZC9pbGwpICsgLWRpY3Rpb24gKHNwZWFraW5nKScsXG4gICAgZXR5bW9sb2d5Tm90ZTogJ0xpdGVyYWxseSBcImlsbC1zcGVha2luZ1wiIChMYXRpbiBtYWxlZGljdGlvKSwgY29udHJhc3RpbmcgZGlyZWN0bHkgd2l0aCBiZW5lZGljdGlvbi4nLFxuICAgIGV4YW1wbGVTZW50ZW5jZTogJ0luIHRoZSB0cmFnZWR5LCB0aGUgZXhpbGVkIHByb3BoZXRcdTIwMTlzIG1hbGVkaWN0aW9uIGhhdW50cyB0aHJlZSBnZW5lcmF0aW9ucy4nLFxuICAgIGF0bGFzQW5nbGU6IDQ1LFxuICAgIGF0bGFzRGlzdDogMC4xMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFsYWR5JyxcbiAgICB3b3JkOiAnbWFsYWR5JyxcbiAgICBwb3M6ICdOT1VOJyxcbiAgICBkZWZpbml0aW9uOiAnQSBzZXJpb3VzIGRpc2Vhc2UsIGNocm9uaWMgYWlsbWVudCwgb3IgZGVlcC1zZWF0ZWQgaW5zdGl0dXRpb25hbCBkaXNvcmRlci4nLFxuICAgIHJvb3RJZDogJ21hbCcsXG4gICAgYWZmaXhJZDogJ2FmZl9hZHknLFxuICAgIGNoYXB0ZXJJZDogJ3ZpcnR1ZV9zaGFkb3cnLFxuICAgIGZvcm11bGE6ICdtYWwgKGJhZC9pbGwpICsgLWFkeSAoaGFiaXQvY29uZGl0aW9uKScsXG4gICAgZXR5bW9sb2d5Tm90ZTogJ0Rlc2NlbmRzIGZyb20gTGF0aW4gbWFsZSBoYWJpdHVzIChcImluIGlsbCBjb25kaXRpb25cIikgdmlhIE9sZCBGcmVuY2ggbWFsYWRpZS4nLFxuICAgIGV4YW1wbGVTZW50ZW5jZTogJ0hpc3RvcmlhbnMgZGlhZ25vc2VkIGNpdmljIGNvbXBsYWNlbmN5IGFzIHRoZSBlbXBpcmVcdTIwMTlzIHF1aWV0ZXN0IG1hbGFkeS4nLFxuICAgIGF0bGFzQW5nbGU6IDEyMCxcbiAgICBhdGxhc0Rpc3Q6IDAuMTEsXG4gIH0sXG5cbiAgLy8gQ2hhcHRlciBJSUk6IFRvdGFsaXR5ICYgRmVlbGluZ1xuICB7XG4gICAgaWQ6ICdvbW5pc2NpZW50JyxcbiAgICB3b3JkOiAnb21uaXNjaWVudCcsXG4gICAgcG9zOiAnQURKRUNUSVZFJyxcbiAgICBkZWZpbml0aW9uOiAnS25vd2luZyBldmVyeXRoaW5nOyBwb3NzZXNzaW5nIGNvbXBsZXRlLCBhbGwtZW5jb21wYXNzaW5nIGF3YXJlbmVzcy4nLFxuICAgIHJvb3RJZDogJ29tbmknLFxuICAgIGFmZml4SWQ6ICdhZmZfc2NpZW50JyxcbiAgICBjaGFwdGVySWQ6ICd0b3RhbGl0eV9mZWVsaW5nJyxcbiAgICBmb3JtdWxhOiAnb21uaSAoYWxsKSArIC1zY2llbnQgKGtub3dpbmcpJyxcbiAgICBldHltb2xvZ3lOb3RlOiAnUGFpcnMgb21uaXMgKFwiYWxsXCIpIHdpdGggc2NpcmUgKFwidG8ga25vd1wiLCB0aGUgcm9vdCBvZiBzY2llbmNlKS4gQ29tbW9uIGluIG5hcnJhdGl2ZSB0aGVvcnkuJyxcbiAgICBleGFtcGxlU2VudGVuY2U6ICdBbiBvbW5pc2NpZW50IG5hcnJhdG9yIGNhbiBnbGlkZSBlZmZvcnRsZXNzbHkgYmV0d2VlbiBldmVyeSBjaGFyYWN0ZXJcdTIwMTlzIHNlY3JldCB0aG91Z2h0cy4nLFxuICAgIGF0bGFzQW5nbGU6IC0xNDAsXG4gICAgYXRsYXNEaXN0OiAwLjExLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvbW5pcG90ZW50JyxcbiAgICB3b3JkOiAnb21uaXBvdGVudCcsXG4gICAgcG9zOiAnQURKRUNUSVZFJyxcbiAgICBkZWZpbml0aW9uOiAnV2llbGRpbmcgdW5saW1pdGVkLCBhYnNvbHV0ZSwgb3IgYWxsLWVuY29tcGFzc2luZyBwb3dlci4nLFxuICAgIHJvb3RJZDogJ29tbmknLFxuICAgIGFmZml4SWQ6ICdhZmZfcG90ZW50JyxcbiAgICBjaGFwdGVySWQ6ICd0b3RhbGl0eV9mZWVsaW5nJyxcbiAgICBmb3JtdWxhOiAnb21uaSAoYWxsKSArIC1wb3RlbnQgKHBvd2VyZnVsKScsXG4gICAgZXR5bW9sb2d5Tm90ZTogJ0Zyb20gTGF0aW4gcG90ZW5zIChcImFibGUsIG1pZ2h0eVwiKS4gRGVzY3JpYmVzIHN1cHJlbWUgc292ZXJlaWduIG9yIG15dGhpYyBhdXRob3JpdHkuJyxcbiAgICBleGFtcGxlU2VudGVuY2U6ICdObyBzaW5nbGUgbW9uYXJjaCBwcm92ZWQgdHJ1bHkgb21uaXBvdGVudCBhZ2FpbnN0IHNoaWZ0aW5nIHRpZGVzIG9mIHRyYWRlLicsXG4gICAgYXRsYXNBbmdsZTogLTU4LFxuICAgIGF0bGFzRGlzdDogMC4xMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnb21uaXByZXNlbnQnLFxuICAgIHdvcmQ6ICdvbW5pcHJlc2VudCcsXG4gICAgcG9zOiAnQURKRUNUSVZFJyxcbiAgICBkZWZpbml0aW9uOiAnUHJlc2VudCBldmVyeXdoZXJlIGF0IG9uY2U7IHNlZW1pbmdseSBpbmVzY2FwYWJsZSBhbmQgY29uc3RhbnQuJyxcbiAgICByb290SWQ6ICdvbW5pJyxcbiAgICBhZmZpeElkOiAnYWZmX3ByZXNlbnQnLFxuICAgIGNoYXB0ZXJJZDogJ3RvdGFsaXR5X2ZlZWxpbmcnLFxuICAgIGZvcm11bGE6ICdvbW5pIChhbGwpICsgLXByZXNlbnQgKGJlaW5nIG5lYXIpJyxcbiAgICBldHltb2xvZ3lOb3RlOiAnTGl0ZXJhbGx5IFwiYWxsLXByZXNlbnQuXCIgT2Z0ZW4gcGFpcmVkIHdpdGggdWJpcXVpdG91cyBpbiBTQVQvR1JFIHJoZXRvcmljLicsXG4gICAgZXhhbXBsZVNlbnRlbmNlOiAnVGhlIHRpY2tpbmcgb2YgYnJhc3MgY2hyb25vbWV0ZXJzIHdhcyBvbW5pcHJlc2VudCB0aHJvdWdob3V0IHRoZSBhcmNoaXZlLicsXG4gICAgYXRsYXNBbmdsZTogMTQwLFxuICAgIGF0bGFzRGlzdDogMC4xMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXBhdGh5JyxcbiAgICB3b3JkOiAnYXBhdGh5JyxcbiAgICBwb3M6ICdOT1VOJyxcbiAgICBkZWZpbml0aW9uOiAnQSBzdHJpa2luZyBsYWNrIG9mIGludGVyZXN0LCBlbnRodXNpYXNtLCBvciBlbW90aW9uYWwgcmVzcG9uc2l2ZW5lc3MuJyxcbiAgICByb290SWQ6ICdwYXRoJyxcbiAgICBhZmZpeElkOiAnYWZmX2FfeScsXG4gICAgY2hhcHRlcklkOiAndG90YWxpdHlfZmVlbGluZycsXG4gICAgZm9ybXVsYTogJ2EtICh3aXRob3V0KSArIHBhdGggKGZlZWxpbmcpICsgLXkgKHN0YXRlKScsXG4gICAgZXR5bW9sb2d5Tm90ZTogJ0dyZWVrIGFwYXRoZWlhIG9yaWdpbmFsbHkgbWVhbnQgU3RvaWMgZnJlZWRvbSBmcm9tIHBhc3Npb247IHRvZGF5IGl0IGRlbm90ZXMgaW5kaWZmZXJlbmNlLicsXG4gICAgZXhhbXBsZVNlbnRlbmNlOiAnVm90ZXIgYXBhdGh5IGRpbW1lZCB3aGF0IGhhZCBvbmNlIGJlZW4gYSBmaWVyY2VseSBkZWJhdGVkIGFzc2VtYmx5LicsXG4gICAgYXRsYXNBbmdsZTogLTkyLFxuICAgIGF0bGFzRGlzdDogMC4xMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3ltcGF0aHknLFxuICAgIHdvcmQ6ICdzeW1wYXRoeScsXG4gICAgcG9zOiAnTk9VTicsXG4gICAgZGVmaW5pdGlvbjogJ0ZlZWxpbmdzIG9mIHNvcnJvdywgY29tcGFzc2lvbiwgb3IgaGFybW9uaW91cyBhZmZpbml0eSBhbG9uZ3NpZGUgYW5vdGhlclx1MjAxOXMgc3VmZmVyaW5nLicsXG4gICAgcm9vdElkOiAncGF0aCcsXG4gICAgYWZmaXhJZDogJ2FmZl9zeW1feScsXG4gICAgY2hhcHRlcklkOiAndG90YWxpdHlfZmVlbGluZycsXG4gICAgZm9ybXVsYTogJ3N5bS0gKHRvZ2V0aGVyIHdpdGgpICsgcGF0aCAoZmVlbGluZykgKyAteSAoc3RhdGUpJyxcbiAgICBldHltb2xvZ3lOb3RlOiAnR3JlZWsgc3luLS9zeW0tIChcIndpdGhcIikgKyBwYXRob3MgKFwiZmVlbGluZ1wiKTogZmVlbGluZyBhbG9uZ3NpZGUgc29tZW9uZSBmcm9tIGEgcmVzcGVjdGZ1bCBkaXN0YW5jZS4nLFxuICAgIGV4YW1wbGVTZW50ZW5jZTogJ0hlciBsZXR0ZXJzIGNvbnZleWVkIGRlZXAgc3ltcGF0aHkgZm9yIHRoZSBkaXNwbGFjZWQgY29hc3RhbCB2aWxsYWdlcnMuJyxcbiAgICBhdGxhc0FuZ2xlOiAtMTgsXG4gICAgYXRsYXNEaXN0OiAwLjExLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlbXBhdGh5JyxcbiAgICB3b3JkOiAnZW1wYXRoeScsXG4gICAgcG9zOiAnTk9VTicsXG4gICAgZGVmaW5pdGlvbjogJ1RoZSBjYXBhY2l0eSB0byBzdGVwIGluc2lkZSBhbmQgdmljYXJpb3VzbHkgc2hhcmUgYW5vdGhlciBwZXJzb25cdTIwMTlzIGxpdmVkIGZlZWxpbmdzLicsXG4gICAgcm9vdElkOiAncGF0aCcsXG4gICAgYWZmaXhJZDogJ2FmZl9lbV95JyxcbiAgICBjaGFwdGVySWQ6ICd0b3RhbGl0eV9mZWVsaW5nJyxcbiAgICBmb3JtdWxhOiAnZW0tIChpbnRvL3dpdGhpbikgKyBwYXRoIChmZWVsaW5nKSArIC15IChzdGF0ZSknLFxuICAgIGV0eW1vbG9neU5vdGU6ICdDb2luZWQgZnJvbSBHcmVlayBlbXBhdGhlaWEgKFwicGFzc2lvbiwgZmVlbGluZy1pbnRvXCIpIHRvIHRyYW5zbGF0ZSBHZXJtYW4gRWluZlx1MDBGQ2hsdW5nLicsXG4gICAgZXhhbXBsZVNlbnRlbmNlOiAnUmVhZGluZyBtZW1vaXJzIGZyb20gZGlzdGFudCBlcmFzIGN1bHRpdmF0ZXMgaGlzdG9yaWNhbCBlbXBhdGh5LicsXG4gICAgYXRsYXNBbmdsZTogMTEyLFxuICAgIGF0bGFzRGlzdDogMC4xMSxcbiAgfSxcblxuICAvLyBDaGFwdGVyIElWOiBGb3JtLCBMb3ZlICYgV2lzZG9tXG4gIHtcbiAgICBpZDogJ21ldGFtb3JwaG9zaXMnLFxuICAgIHdvcmQ6ICdtZXRhbW9ycGhvc2lzJyxcbiAgICBwb3M6ICdOT1VOJyxcbiAgICBkZWZpbml0aW9uOiAnQSBwcm9mb3VuZCB0cmFuc2Zvcm1hdGlvbiBvZiBwaHlzaWNhbCBmb3JtLCBzdHJ1Y3R1cmUsIG9yIGlubmVyIGNoYXJhY3Rlci4nLFxuICAgIHJvb3RJZDogJ21vcnBoJyxcbiAgICBhZmZpeElkOiAnYWZmX21ldGFfb3NpcycsXG4gICAgY2hhcHRlcklkOiAnZm9ybV93aXNkb20nLFxuICAgIGZvcm11bGE6ICdtZXRhLSAoY2hhbmdlL2Fjcm9zcykgKyBtb3JwaCAoZm9ybSkgKyAtb3NpcyAocHJvY2VzcyknLFxuICAgIGV0eW1vbG9neU5vdGU6ICdHcmVlayBtZXRhbW9ycGhvc2lzIChcInRyYW5zZm9ybWluZ1wiKS4gVXNlZCBpbiBib3RoIGVudG9tb2xvZ3kgYW5kIGxpdGVyYXJ5IGNyaXRpY2lzbS4nLFxuICAgIGV4YW1wbGVTZW50ZW5jZTogJ1RoZSBjYXRlcnBpbGxhclx1MjAxOXMgbWV0YW1vcnBob3NpcyBpbnNwaXJlZCBjZW50dXJpZXMgb2YgbmF0dXJhbCBwaGlsb3NvcGh5LicsXG4gICAgYXRsYXNBbmdsZTogLTEyNSxcbiAgICBhdGxhc0Rpc3Q6IDAuMTEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Ftb3JwaG91cycsXG4gICAgd29yZDogJ2Ftb3JwaG91cycsXG4gICAgcG9zOiAnQURKRUNUSVZFJyxcbiAgICBkZWZpbml0aW9uOiAnTGFja2luZyBhIGNsZWFybHkgZGVmaW5lZCBzaGFwZSwgYm91bmRhcnksIG9yIGNyeXN0YWxsaW5lIHN0cnVjdHVyZS4nLFxuICAgIHJvb3RJZDogJ21vcnBoJyxcbiAgICBhZmZpeElkOiAnYWZmX2Ffb3VzJyxcbiAgICBjaGFwdGVySWQ6ICdmb3JtX3dpc2RvbScsXG4gICAgZm9ybXVsYTogJ2EtICh3aXRob3V0KSArIG1vcnBoIChmb3JtKSArIC1vdXMgKGZ1bGwgb2YpJyxcbiAgICBldHltb2xvZ3lOb3RlOiAnR3JlZWsgYW1vcnBob3MgKFwic2hhcGVsZXNzXCIpLiBEZXNjcmliZXMgZ2xhc3MsIG5lYnVsYWUsIG9yIHZhZ3VlIHBvbGl0aWNhbCBwcm9wb3NhbHMuJyxcbiAgICBleGFtcGxlU2VudGVuY2U6ICdBbiBhbW9ycGhvdXMgZHJpZnQgb2YgZm9nIGVyYXNlZCB0aGUgaGFyYm9yXHUyMDE5cyBzdG9uZSBqZXR0aWVzLicsXG4gICAgYXRsYXNBbmdsZTogMTQ1LFxuICAgIGF0bGFzRGlzdDogMC4xMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYW50aHJvcG9tb3JwaGljJyxcbiAgICB3b3JkOiAnYW50aHJvcG9tb3JwaGljJyxcbiAgICBwb3M6ICdBREpFQ1RJVkUnLFxuICAgIGRlZmluaXRpb246ICdBdHRyaWJ1dGluZyBodW1hbiBzaGFwZSwgdHJhaXRzLCBvciBpbnRlbnRpb25zIHRvIG5vbi1odW1hbiBiZWluZ3Mgb3IgZm9yY2VzLicsXG4gICAgcm9vdElkOiAnbW9ycGgnLFxuICAgIGFmZml4SWQ6ICdhZmZfYW50aHJvcG9faWMnLFxuICAgIGNoYXB0ZXJJZDogJ2Zvcm1fd2lzZG9tJyxcbiAgICBmb3JtdWxhOiAnYW50aHJvcG8tIChodW1hbikgKyBtb3JwaCAoZm9ybSkgKyAtaWMgKHBlcnRhaW5pbmcgdG8pJyxcbiAgICBldHltb2xvZ3lOb3RlOiAnQ29tYmluZXMgR3JlZWsgYW50aHJvcG9zIChcImh1bWFuXCIpIHdpdGggbW9ycGhlIChcInNoYXBlXCIpLicsXG4gICAgZXhhbXBsZVNlbnRlbmNlOiAnQW5jaWVudCBzdGFyIGNoYXJ0cyBjYXN0IGNvbnN0ZWxsYXRpb25zIGludG8gYW50aHJvcG9tb3JwaGljIGZpZ3VyZXMuJyxcbiAgICBhdGxhc0FuZ2xlOiA2OCxcbiAgICBhdGxhc0Rpc3Q6IDAuMTEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BoaWxhbnRocm9weScsXG4gICAgd29yZDogJ3BoaWxhbnRocm9weScsXG4gICAgcG9zOiAnTk9VTicsXG4gICAgZGVmaW5pdGlvbjogJ0FjdGl2ZSBsb3ZlIG9mIGh1bWFua2luZCBleHByZXNzZWQgdGhyb3VnaCBnZW5lcm91cyBjaGFyaXRhYmxlIHBhdHJvbmFnZS4nLFxuICAgIHJvb3RJZDogJ3BoaWwnLFxuICAgIGFmZml4SWQ6ICdhZmZfYW50aHJvcHknLFxuICAgIGNoYXB0ZXJJZDogJ2Zvcm1fd2lzZG9tJyxcbiAgICBmb3JtdWxhOiAncGhpbCAobG92ZSkgKyAtYW50aHJvcHkgKGh1bWFua2luZCknLFxuICAgIGV0eW1vbG9neU5vdGU6ICdHcmVlayBwaGlsYW50aHJvcGlhIChcImxvdmUgb2YgaHVtYW5pdHlcIikuIENvbnRyYXN0IHdpdGggbWlzYW50aHJvcHkgKGhhdHJlZCBvZiBodW1hbml0eSkuJyxcbiAgICBleGFtcGxlU2VudGVuY2U6ICdDaXZpYyBwaGlsYW50aHJvcHkgYnVpbHQgZnJlZSBwdWJsaWMgb2JzZXJ2YXRvcmllcyBhY3Jvc3MgdGhlIHByb3ZpbmNlLicsXG4gICAgYXRsYXNBbmdsZTogLTcyLFxuICAgIGF0bGFzRGlzdDogMC4xMSxcbiAgfSxcbiAge1xuICAgIGlkOiAncGhpbG9zb3BoeScsXG4gICAgd29yZDogJ3BoaWxvc29waHknLFxuICAgIHBvczogJ05PVU4nLFxuICAgIGRlZmluaXRpb246ICdUaGUgZGlzY2lwbGluZWQgbG92ZSBhbmQgcmF0aW9uYWwgcHVyc3VpdCBvZiB3aXNkb20gYW5kIGZ1bmRhbWVudGFsIHRydXRoLicsXG4gICAgcm9vdElkOiAncGhpbCcsXG4gICAgc2Vjb25kYXJ5Um9vdElkOiAnc29waCcsXG4gICAgYWZmaXhJZDogJ2FmZl9zb3BoX3knLFxuICAgIGNoYXB0ZXJJZDogJ2Zvcm1fd2lzZG9tJyxcbiAgICBmb3JtdWxhOiAncGhpbCAobG92ZSkgKyBzb3BoICh3aXNkb20pICsgLXkgKHB1cnN1aXQpJyxcbiAgICBldHltb2xvZ3lOb3RlOiAnR3JlZWsgcGhpbG9zb3BoaWEgXHUyMDE0IGxpdGVyYWxseSBcImxvdmUgb2Ygd2lzZG9tLlwiIEJyaWRnZXMgdGhlIHBoaWwgYW5kIHNvcGggY29uc3RlbGxhdGlvbnMuJyxcbiAgICBleGFtcGxlU2VudGVuY2U6ICdOYXR1cmFsIHBoaWxvc29waHkgZ3JhZHVhbGx5IGJyYW5jaGVkIGludG8gbW9kZXJuIHBoeXNpY3MsIGNoZW1pc3RyeSwgYW5kIGFzdHJvbm9teS4nLFxuICAgIGF0bGFzQW5nbGU6IDUyLFxuICAgIGF0bGFzRGlzdDogMC4wOSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc29waGlzdGljYXRlZCcsXG4gICAgd29yZDogJ3NvcGhpc3RpY2F0ZWQnLFxuICAgIHBvczogJ0FESkVDVElWRScsXG4gICAgZGVmaW5pdGlvbjogJ0RldmVsb3BlZCB0byBhIGhpZ2ggZGVncmVlIG9mIHdvcmxkbHkgd2lzZG9tLCBjb21wbGV4aXR5LCBvciBzdWJ0bGUgcmVmaW5lbWVudC4nLFxuICAgIHJvb3RJZDogJ3NvcGgnLFxuICAgIGFmZml4SWQ6ICdhZmZfaXN0aWNhdGVkJyxcbiAgICBjaGFwdGVySWQ6ICdmb3JtX3dpc2RvbScsXG4gICAgZm9ybXVsYTogJ3NvcGggKHdpc2RvbS9jbGV2ZXJuZXNzKSArIC1pc3RpY2F0ZWQgKHJlZmluZWQpJyxcbiAgICBldHltb2xvZ3lOb3RlOiAnT3JpZ2luYWxseSBtZWFudCBcImFkdWx0ZXJhdGVkIGJ5IGNsZXZlciByaGV0b3JpY1wiIChmcm9tIHRoZSBTb3BoaXN0cyksIGxhdGVyIGVsZXZhdGluZyB0byBtZWFuIHJlZmluZWQuJyxcbiAgICBleGFtcGxlU2VudGVuY2U6ICdUaGUgYXN0cm9sYWJlXHUyMDE5cyBzb3BoaXN0aWNhdGVkIGJyYXNzIGdlYXJpbmcgcHJlZGljdGVkIGVjbGlwc2VzIGRlY2FkZXMgYWhlYWQuJyxcbiAgICBhdGxhc0FuZ2xlOiAxNCxcbiAgICBhdGxhc0Rpc3Q6IDAuMTA1LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEVYQ0VSUFRTOiBFeGNlcnB0RW50cnlbXSA9IFtcbiAge1xuICAgIGlkOiAnZXhfb3B0aWNzJyxcbiAgICBjaGFwdGVySWQ6ICdsaWdodF9iZWxpZWYnLFxuICAgIHRpdGxlOiAnT24gUHJpc21zICYgUmVmcmFjdGVkIExpZ2h0JyxcbiAgICBkaXNjaXBsaW5lOiAnTmF0dXJhbCBQaGlsb3NvcGh5JyxcbiAgICBzb3VyY2VMYWJlbDogJ09wdGlja3MgQXJjaGl2ZSBcdTAwQjcgRm9saW8gSVYnLFxuICAgIHRleHQ6ICdXaGVuIGEgbmFycm93IGJlYW0gZW50ZXJzIHRoZSBbW3RyYW5zbHVjZW50XV0gYWxhYmFzdGVyIHBsYXRlLCBpdHMgaGFyc2ggZ2xhcmUgc29mdGVucyBpbnRvIGFuIGV2ZW4gYW1iZXIgaGFsby4gQnkgbWVhc3VyaW5nIGVhY2ggcmVmcmFjdGVkIGFuZ2xlLCB0aGUgZXhwZXJpbWVudGVyIG1heSBbW2VsdWNpZGF0ZV1dIHRoZSBoaWRkZW4gbGF3cyBnb3Zlcm5pbmcgY29sb3IgYW5kIGNsYXJpdHkuJyxcbiAgICB0YXJnZXRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXhfb3B0aWNzX3RyYW5zbHVjZW50JyxcbiAgICAgICAgd29yZDogJ3RyYW5zbHVjZW50JyxcbiAgICAgICAgcm9vdElkOiAnbHVjJyxcbiAgICAgICAgcm9vdENob2ljZXM6IFsnbHVjJywgJ2NyZWQnLCAnbW9ycGgnXSxcbiAgICAgICAgbWVhbmluZ0Nob2ljZXM6IFtcbiAgICAgICAgICAnQWxsb3dpbmcgbGlnaHQgdG8gcGFzcyB0aHJvdWdoIGRpZmZ1c2VseScsXG4gICAgICAgICAgJ0NvbXBsZXRlbHkgYmxvY2tpbmcgYWxsIHJheXMgb2YgbGlnaHQnLFxuICAgICAgICAgICdHZW5lcmF0aW5nIGludGVuc2UgaGVhdCB0aHJvdWdoIGZyaWN0aW9uJyxcbiAgICAgICAgXSxcbiAgICAgICAgY29ycmVjdE1lYW5pbmdJbmRleDogMCxcbiAgICAgICAgYnJlYWtkb3duOiAndHJhbnMtIChhY3Jvc3MvdGhyb3VnaCkgKyBsdWMgKGxpZ2h0KSArIC1lbnQgXHUyMTkyIGxldHRpbmcgbGlnaHQgcGFzcyB0aHJvdWdoIHNvZnRseS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdleF9vcHRpY3NfZWx1Y2lkYXRlJyxcbiAgICAgICAgd29yZDogJ2VsdWNpZGF0ZScsXG4gICAgICAgIHJvb3RJZDogJ2x1YycsXG4gICAgICAgIHJvb3RDaG9pY2VzOiBbJ2x1YycsICdwYXRoJywgJ2JlbmUnXSxcbiAgICAgICAgbWVhbmluZ0Nob2ljZXM6IFtcbiAgICAgICAgICAnVG8gY29uY2VhbCBiZWhpbmQgY29tcGxleCBqYXJnb24nLFxuICAgICAgICAgICdUbyBtYWtlIGNsZWFyIG9yIGV4cGxhaW4gdGhvcm91Z2hseScsXG4gICAgICAgICAgJ1RvIG1lYXN1cmUgd2l0aCBhIGJyYXNzIGNvbXBhc3MnLFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0TWVhbmluZ0luZGV4OiAxLFxuICAgICAgICBicmVha2Rvd246ICdlLSAob3V0KSArIGx1YyAobGlnaHQpICsgLWF0ZSAobWFrZSkgXHUyMTkyIHRvIGJyaW5nIGFuIGlkZWEgb3V0IGludG8gdGhlIGxpZ2h0LicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V4X3JoZXRvcmljJyxcbiAgICBjaGFwdGVySWQ6ICdsaWdodF9iZWxpZWYnLFxuICAgIHRpdGxlOiAnTGV0dGVycyBmcm9tIHRoZSBPYnNlcnZhdG9yeScsXG4gICAgZGlzY2lwbGluZTogJ0NsYXNzaWNhbCBSaGV0b3JpYycsXG4gICAgc291cmNlTGFiZWw6ICdSb3lhbCBTb2NpZXR5IENvcnJlc3BvbmRlbmNlJyxcbiAgICB0ZXh0OiAnQXQgZmlyc3QgdGhlIGFjYWRlbXkgcmVtYWluZWQgW1tpbmNyZWR1bG91c11dIHRvd2FyZCBoaXMgdGlkYWwgY2FsY3VsYXRpb25zLCBkb3VidGluZyBhbnkgbHVuYXIgcHVsbCB1cG9uIGRpc3RhbnQgb2NlYW5zLiBZZXQgaGlzIHByb3NlIHdhcyBzbyBbW3BlbGx1Y2lkXV0gdGhhdCBldmVuIHJpdmFsIHNjaG9sYXJzIGNvdWxkIHRyYWNlIGV2ZXJ5IGRlZHVjdGlvbiB3aXRob3V0IGVmZm9ydC4nLFxuICAgIHRhcmdldHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdleF9yaGV0b3JpY19pbmNyZWR1bG91cycsXG4gICAgICAgIHdvcmQ6ICdpbmNyZWR1bG91cycsXG4gICAgICAgIHJvb3RJZDogJ2NyZWQnLFxuICAgICAgICByb290Q2hvaWNlczogWydjcmVkJywgJ2x1YycsICdtYWwnXSxcbiAgICAgICAgbWVhbmluZ0Nob2ljZXM6IFtcbiAgICAgICAgICAnRWFnZXIgdG8gYWNjZXB0IGV2ZXJ5IHJ1bW9yJyxcbiAgICAgICAgICAnVW53aWxsaW5nIG9yIHVuYWJsZSB0byBiZWxpZXZlOyBza2VwdGljYWwnLFxuICAgICAgICAgICdJbmRpZmZlcmVudCB0byBtYXRoZW1hdGljYWwgcHJvb2YnLFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0TWVhbmluZ0luZGV4OiAxLFxuICAgICAgICBicmVha2Rvd246ICdpbi0gKG5vdCkgKyBjcmVkIChiZWxpZXZlKSArIC11bG91cyBcdTIxOTIgaW5jbGluZWQgbm90IHRvIGJlbGlldmUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXhfcmhldG9yaWNfcGVsbHVjaWQnLFxuICAgICAgICB3b3JkOiAncGVsbHVjaWQnLFxuICAgICAgICByb290SWQ6ICdsdWMnLFxuICAgICAgICByb290Q2hvaWNlczogWydsdWMnLCAnc29waCcsICdvbW5pJ10sXG4gICAgICAgIG1lYW5pbmdDaG9pY2VzOiBbXG4gICAgICAgICAgJ092ZXJseSBvcm5hdGUgYW5kIGRpZmZpY3VsdCB0byBmb2xsb3cnLFxuICAgICAgICAgICdDcnlzdGFsLWNsZWFyIGFuZCBlZmZvcnRsZXNzbHkgbHVtaW5vdXMnLFxuICAgICAgICAgICdCaXR0ZXJseSBzYXJjYXN0aWMgaW4gdG9uZScsXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RNZWFuaW5nSW5kZXg6IDEsXG4gICAgICAgIGJyZWFrZG93bjogJ3BlbC0gKHRob3JvdWdobHkpICsgbHVjIChsaWdodCkgKyAtaWQgXHUyMTkyIHNoaW5pbmcgY2xlYW5seSBhbGwgdGhlIHdheSB0aHJvdWdoLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V4X3BhdHJvbmFnZScsXG4gICAgY2hhcHRlcklkOiAndmlydHVlX3NoYWRvdycsXG4gICAgdGl0bGU6ICdUaGUgV2ludGVyIEVuZG93bWVudCcsXG4gICAgZGlzY2lwbGluZTogJ1ZpY3RvcmlhbiBMaXRlcmF0dXJlJyxcbiAgICBzb3VyY2VMYWJlbDogJ0Nocm9uaWNsZXMgb2YgQWxkZXIgSGFsbCcsXG4gICAgdGV4dDogJ1Rob3VnaCBzaGUgc2h1bm5lZCBwdWJsaWMgYWNjbGFpbSwgTGFkeSBWYW5jZSBhY3RlZCBhcyBhIHF1aWV0IFtbYmVuZWZhY3Rvcl1dIHRvIGFwcHJlbnRpY2UgbWFwbWFrZXJzIGFjcm9zcyB0aGUgY2l0eS4gSGVyIFtbYmVuZXZvbGVudF1dIHRlbXBlcmFtZW50IHR1cm5lZCBhIGF1c3RlcmUgYXJjaGl2ZSBpbnRvIGEgc2FuY3R1YXJ5IG9mIHNoYXJlZCBsZWFybmluZy4nLFxuICAgIHRhcmdldHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdleF9wYXRyb25hZ2VfYmVuZWZhY3RvcicsXG4gICAgICAgIHdvcmQ6ICdiZW5lZmFjdG9yJyxcbiAgICAgICAgcm9vdElkOiAnYmVuZScsXG4gICAgICAgIHJvb3RDaG9pY2VzOiBbJ2JlbmUnLCAnbWFsJywgJ3BoaWwnXSxcbiAgICAgICAgbWVhbmluZ0Nob2ljZXM6IFtcbiAgICAgICAgICAnQSBzdHJpY3QgY3JpdGljIG9mIG5ldyBpbnZlbnRpb25zJyxcbiAgICAgICAgICAnT25lIHdobyBnaXZlcyBnZW5lcm91cyBhaWQgb3IgcGF0cm9uYWdlJyxcbiAgICAgICAgICAnQSBtZXJjaGFudCBzZWxsaW5nIGFudGlxdWUgZ2xvYmVzJyxcbiAgICAgICAgXSxcbiAgICAgICAgY29ycmVjdE1lYW5pbmdJbmRleDogMSxcbiAgICAgICAgYnJlYWtkb3duOiAnYmVuZSAoZ29vZCkgKyAtZmFjdG9yIChkb2VyKSBcdTIxOTIgb25lIHdobyBhY3RpdmVseSBkb2VzIGdvb2QgZm9yIG90aGVycy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdleF9wYXRyb25hZ2VfYmVuZXZvbGVudCcsXG4gICAgICAgIHdvcmQ6ICdiZW5ldm9sZW50JyxcbiAgICAgICAgcm9vdElkOiAnYmVuZScsXG4gICAgICAgIHJvb3RDaG9pY2VzOiBbJ2JlbmUnLCAnY3JlZCcsICdvbW5pJ10sXG4gICAgICAgIG1lYW5pbmdDaG9pY2VzOiBbXG4gICAgICAgICAgJ1dlbGwtbWVhbmluZyBhbmQga2luZGx5IGRpc3Bvc2VkJyxcbiAgICAgICAgICAnU2VjcmV0aXZlIGFuZCBmaWVyY2VseSBjb21wZXRpdGl2ZScsXG4gICAgICAgICAgJ0V4aGF1c3RlZCBieSBzY2hvbGFybHkgbGFib3InLFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0TWVhbmluZ0luZGV4OiAwLFxuICAgICAgICBicmVha2Rvd246ICdiZW5lIChnb29kL3dlbGwpICsgLXZvbGVudCAod2lzaGluZykgXHUyMTkyIHdpc2hpbmcgd2VsbCB0b3dhcmQgb3RoZXJzLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V4X2Nocm9uaWNsZScsXG4gICAgY2hhcHRlcklkOiAndmlydHVlX3NoYWRvdycsXG4gICAgdGl0bGU6ICdBbm5hbHMgb2YgdGhlIERpdmlkZWQgQ291cnQnLFxuICAgIGRpc2NpcGxpbmU6ICdIaXN0b3JpY2FsIEh1bWFuaXRpZXMnLFxuICAgIHNvdXJjZUxhYmVsOiAnVmVuZXRpYW4gU3RhdGUgUGFwZXJzJyxcbiAgICB0ZXh0OiAnRHJpdmVuIGJ5IFtbbWFsZXZvbGVudF1dIGFtYml0aW9uLCB0aGUgZW52b3kgd2hpc3BlcmVkIGRvdWJ0cyBpbnRvIGV2ZXJ5IHNlbmF0b3JcdTIwMTlzIGVhci4gV2hlbiBiYW5pc2hlZCBmcm9tIHRoZSBjaGFtYmVyLCBoZSBodXJsZWQgYSBiaXR0ZXIgW1ttYWxlZGljdGlvbl1dIHRoYXQgZWNob2VkIG9mZiB0aGUgbWFyYmxlIGNvbG9ubmFkZS4nLFxuICAgIHRhcmdldHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdleF9jaHJvbmljbGVfbWFsZXZvbGVudCcsXG4gICAgICAgIHdvcmQ6ICdtYWxldm9sZW50JyxcbiAgICAgICAgcm9vdElkOiAnbWFsJyxcbiAgICAgICAgcm9vdENob2ljZXM6IFsnbWFsJywgJ2JlbmUnLCAncGF0aCddLFxuICAgICAgICBtZWFuaW5nQ2hvaWNlczogW1xuICAgICAgICAgICdXaXNoaW5nIHRvIGluZmxpY3QgaGFybSBvciBldmlsJyxcbiAgICAgICAgICAnR3VpZGVkIGJ5IGltcGFydGlhbCB3aXNkb20nLFxuICAgICAgICAgICdIZXNpdGFudCBhbmQgZWFzaWx5IHBlcnN1YWRlZCcsXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RNZWFuaW5nSW5kZXg6IDAsXG4gICAgICAgIGJyZWFrZG93bjogJ21hbCAoYmFkL2V2aWwpICsgLXZvbGVudCAod2lzaGluZykgXHUyMTkyIHdpc2hpbmcgaWxsIHVwb24gb3RoZXJzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2V4X2Nocm9uaWNsZV9tYWxlZGljdGlvbicsXG4gICAgICAgIHdvcmQ6ICdtYWxlZGljdGlvbicsXG4gICAgICAgIHJvb3RJZDogJ21hbCcsXG4gICAgICAgIHJvb3RDaG9pY2VzOiBbJ21hbCcsICdsdWMnLCAnbW9ycGgnXSxcbiAgICAgICAgbWVhbmluZ0Nob2ljZXM6IFtcbiAgICAgICAgICAnQSBmb3JtYWwgcGVhY2UgdHJlYXR5JyxcbiAgICAgICAgICAnQSBzcG9rZW4gY3Vyc2Ugb3IgdXR0ZXJhbmNlIG9mIGlsbCB3aWxsJyxcbiAgICAgICAgICAnQSBjYXJlZnVsbHkgcmVhc29uZWQgYXBvbG9neScsXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RNZWFuaW5nSW5kZXg6IDEsXG4gICAgICAgIGJyZWFrZG93bjogJ21hbCAoYmFkL2lsbCkgKyAtZGljdGlvbiAoc3BlYWtpbmcpIFx1MjE5MiBpbGwtc3BlYWtpbmc7IGEgY3Vyc2UuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXhfbmFycmF0aXZlJyxcbiAgICBjaGFwdGVySWQ6ICd0b3RhbGl0eV9mZWVsaW5nJyxcbiAgICB0aXRsZTogJ09uIE5hcnJhdGl2ZSBQZXJzcGVjdGl2ZScsXG4gICAgZGlzY2lwbGluZTogJ0xpdGVyYXJ5IENyaXRpY2lzbScsXG4gICAgc291cmNlTGFiZWw6ICdQb2V0aWNzIG9mIHRoZSBOb3ZlbCcsXG4gICAgdGV4dDogJ0FuIFtbb21uaXNjaWVudF1dIG5hcnJhdG9yIHN1cnZleXMgdGhlIGVudGlyZSB0b3duIGZyb20gYWJvdmUsIGtub3dpbmcgYm90aCBzcG9rZW4gdm93cyBhbmQgdW5zcG9rZW4gcmVncmV0cy4gWWV0IHBhbm9yYW1pYyBzaWdodCBhbG9uZSBpcyBzdGVyaWxlIHVubGVzcyB0aGUgYXV0aG9yIHdyaXRlcyB3aXRoIGdlbnVpbmUgW1tlbXBhdGh5XV0gZm9yIGVhY2ggY2hhcmFjdGVyXHUyMDE5cyBpbm5lciBzdHJ1Z2dsZS4nLFxuICAgIHRhcmdldHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdleF9uYXJyYXRpdmVfb21uaXNjaWVudCcsXG4gICAgICAgIHdvcmQ6ICdvbW5pc2NpZW50JyxcbiAgICAgICAgcm9vdElkOiAnb21uaScsXG4gICAgICAgIHJvb3RDaG9pY2VzOiBbJ29tbmknLCAnbHVjJywgJ3NvcGgnXSxcbiAgICAgICAgbWVhbmluZ0Nob2ljZXM6IFtcbiAgICAgICAgICAnTGltaXRlZCB0byBhIHNpbmdsZSBjaGFyYWN0ZXJcdTIwMTlzIGRpYXJ5JyxcbiAgICAgICAgICAnQWxsLWtub3dpbmcgYW5kIGNvbXBsZXRlbHkgYXdhcmUnLFxuICAgICAgICAgICdVbnJlbGlhYmxlIGFuZCBwcm9uZSB0byBleGFnZ2VyYXRpb24nLFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0TWVhbmluZ0luZGV4OiAxLFxuICAgICAgICBicmVha2Rvd246ICdvbW5pIChhbGwpICsgLXNjaWVudCAoa25vd2luZykgXHUyMTkyIGtub3dpbmcgZXZlcnl0aGluZy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdleF9uYXJyYXRpdmVfZW1wYXRoeScsXG4gICAgICAgIHdvcmQ6ICdlbXBhdGh5JyxcbiAgICAgICAgcm9vdElkOiAncGF0aCcsXG4gICAgICAgIHJvb3RDaG9pY2VzOiBbJ3BhdGgnLCAncGhpbCcsICdjcmVkJ10sXG4gICAgICAgIG1lYW5pbmdDaG9pY2VzOiBbXG4gICAgICAgICAgJ1N0ZXBwaW5nIGludG8gYW5kIHNoYXJpbmcgYW5vdGhlclx1MjAxOXMgZmVlbGluZ3MnLFxuICAgICAgICAgICdEZXRhY2hlZCBzdGF0aXN0aWNhbCBvYnNlcnZhdGlvbicsXG4gICAgICAgICAgJ0hhcnNoIG1vcmFsIGp1ZGdtZW50IGZyb20gYWZhcicsXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RNZWFuaW5nSW5kZXg6IDAsXG4gICAgICAgIGJyZWFrZG93bjogJ2VtLSAoaW50bykgKyBwYXRoIChmZWVsaW5nKSArIC15IFx1MjE5MiBmZWVsaW5nIGludG8gYW5vdGhlclx1MjAxOXMgZXhwZXJpZW5jZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdleF9jaXZpYycsXG4gICAgY2hhcHRlcklkOiAndG90YWxpdHlfZmVlbGluZycsXG4gICAgdGl0bGU6ICdSZWZsZWN0aW9ucyBvbiB0aGUgUmVwdWJsaWMnLFxuICAgIGRpc2NpcGxpbmU6ICdDaXZpYyBQaGlsb3NvcGh5JyxcbiAgICBzb3VyY2VMYWJlbDogJ0Vzc2F5cyBvbiBQdWJsaWMgTGlmZScsXG4gICAgdGV4dDogJ1ByaW50ZWQgYnJvYWRzaWRlcyBoYWQgYmVjb21lIFtbb21uaXByZXNlbnRdXSBpbiBldmVyeSBjb2ZmZWVob3VzZSBhbmQgc3F1YXJlLCB5ZXQgY2l0aXplbnMgZ3JlZXRlZCB1cmdlbnQgcmVmb3JtcyB3aXRoIHdlYXJ5IFtbYXBhdGh5XV0sIHNjYXJjZWx5IGxpZnRpbmcgdGhlaXIgZ2F6ZSBmcm9tIHRoZSBtb3JuaW5nIGxlZGdlci4nLFxuICAgIHRhcmdldHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdleF9jaXZpY19vbW5pcHJlc2VudCcsXG4gICAgICAgIHdvcmQ6ICdvbW5pcHJlc2VudCcsXG4gICAgICAgIHJvb3RJZDogJ29tbmknLFxuICAgICAgICByb290Q2hvaWNlczogWydvbW5pJywgJ2JlbmUnLCAnbW9ycGgnXSxcbiAgICAgICAgbWVhbmluZ0Nob2ljZXM6IFtcbiAgICAgICAgICAnUmFyZSBhbmQgdGlnaHRseSBjZW5zb3JlZCcsXG4gICAgICAgICAgJ1ByZXNlbnQgZXZlcnl3aGVyZSBhdCBvbmNlJyxcbiAgICAgICAgICAnV3JpdHRlbiBpbiBhbmNpZW50IExhdGluJyxcbiAgICAgICAgXSxcbiAgICAgICAgY29ycmVjdE1lYW5pbmdJbmRleDogMSxcbiAgICAgICAgYnJlYWtkb3duOiAnb21uaSAoYWxsKSArIC1wcmVzZW50IChiZWluZyBuZWFyKSBcdTIxOTIgcHJlc2VudCBpbiBldmVyeSBwbGFjZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdleF9jaXZpY19hcGF0aHknLFxuICAgICAgICB3b3JkOiAnYXBhdGh5JyxcbiAgICAgICAgcm9vdElkOiAncGF0aCcsXG4gICAgICAgIHJvb3RDaG9pY2VzOiBbJ3BhdGgnLCAnbWFsJywgJ2NyZWQnXSxcbiAgICAgICAgbWVhbmluZ0Nob2ljZXM6IFtcbiAgICAgICAgICAnRmllcmNlIHJldm9sdXRpb25hcnkgZW50aHVzaWFzbScsXG4gICAgICAgICAgJ0xhY2sgb2YgaW50ZXJlc3Qgb3IgZW1vdGlvbmFsIGZlZWxpbmcnLFxuICAgICAgICAgICdEZWVwIHNjaG9sYXJseSBjdXJpb3NpdHknLFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0TWVhbmluZ0luZGV4OiAxLFxuICAgICAgICBicmVha2Rvd246ICdhLSAod2l0aG91dCkgKyBwYXRoIChmZWVsaW5nKSArIC15IFx1MjE5MiBhYnNlbmNlIG9mIGZlZWxpbmcgb3IgY29uY2Vybi4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdleF9iaW9sb2d5JyxcbiAgICBjaGFwdGVySWQ6ICdmb3JtX3dpc2RvbScsXG4gICAgdGl0bGU6ICdGaWVsZCBOb3RlcyBvbiBDaHJ5c2FsaWRlcycsXG4gICAgZGlzY2lwbGluZTogJ05hdHVyYWwgSGlzdG9yeScsXG4gICAgc291cmNlTGFiZWw6ICdKb3VybmFsIG9mIE1vcnBob2xvZ3knLFxuICAgIHRleHQ6ICdJbnNpZGUgdGhlIHNpbGtlbiBjYXNpbmcsIHRpc3N1ZXMgZGlzc29sdmUgaW50byBhbiBhbG1vc3QgW1thbW9ycGhvdXNdXSBzdXNwZW5zaW9uIGJlZm9yZSByZW9yZ2FuaXppbmcgaW50byB2ZWluZWQgd2luZ3MuIEZldyBzcGVjdGFjbGVzIGluIG5hdHVyZSByaXZhbCB0aGlzIGFzdG9uaXNoaW5nIFtbbWV0YW1vcnBob3Npc11dIG9mIGZvcm0uJyxcbiAgICB0YXJnZXRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXhfYmlvbG9neV9hbW9ycGhvdXMnLFxuICAgICAgICB3b3JkOiAnYW1vcnBob3VzJyxcbiAgICAgICAgcm9vdElkOiAnbW9ycGgnLFxuICAgICAgICByb290Q2hvaWNlczogWydtb3JwaCcsICdsdWMnLCAnb21uaSddLFxuICAgICAgICBtZWFuaW5nQ2hvaWNlczogW1xuICAgICAgICAgICdXaXRob3V0IGEgY2xlYXJseSBkZWZpbmVkIHNoYXBlIG9yIGZvcm0nLFxuICAgICAgICAgICdSaWdpZGx5IGdlb21ldHJpYyBhbmQgaGV4YWdvbmFsJyxcbiAgICAgICAgICAnTHVtaW5vdXMgaW4gY29tcGxldGUgZGFya25lc3MnLFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0TWVhbmluZ0luZGV4OiAwLFxuICAgICAgICBicmVha2Rvd246ICdhLSAod2l0aG91dCkgKyBtb3JwaCAoZm9ybSkgKyAtb3VzIFx1MjE5MiBzaGFwZWxlc3MsIGxhY2tpbmcgc2V0IGZvcm0uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXhfYmlvbG9neV9tZXRhbW9ycGhvc2lzJyxcbiAgICAgICAgd29yZDogJ21ldGFtb3JwaG9zaXMnLFxuICAgICAgICByb290SWQ6ICdtb3JwaCcsXG4gICAgICAgIHJvb3RDaG9pY2VzOiBbJ21vcnBoJywgJ3BhdGgnLCAnc29waCddLFxuICAgICAgICBtZWFuaW5nQ2hvaWNlczogW1xuICAgICAgICAgICdBIGdyYWR1YWwgZGVjbGluZSBpbiB2aXNpYmlsaXR5JyxcbiAgICAgICAgICAnQSBwcm9mb3VuZCB0cmFuc2Zvcm1hdGlvbiBvZiBmb3JtIG9yIHN0cnVjdHVyZScsXG4gICAgICAgICAgJ0Egc2Vhc29uYWwgbWlncmF0aW9uIGFjcm9zcyBvY2VhbnMnLFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0TWVhbmluZ0luZGV4OiAxLFxuICAgICAgICBicmVha2Rvd246ICdtZXRhLSAoY2hhbmdlKSArIG1vcnBoIChmb3JtKSArIC1vc2lzIChwcm9jZXNzKSBcdTIxOTIgdHJhbnNmb3JtYXRpb24gb2Ygc2hhcGUuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXhfZXRoaWNzJyxcbiAgICBjaGFwdGVySWQ6ICdmb3JtX3dpc2RvbScsXG4gICAgdGl0bGU6ICdEaWFsb2d1ZSBpbiB0aGUgU3RvYScsXG4gICAgZGlzY2lwbGluZTogJ0NsYXNzaWNhbCBFdGhpY3MnLFxuICAgIHNvdXJjZUxhYmVsOiAnQXRoZW5pYW4gRnJhZ21lbnRzJyxcbiAgICB0ZXh0OiAnVHJ1ZSBbW3BoaWxvc29waHldXSwgdGhlIGVsZGVyIGFyZ3VlZCwgaXMgbmV2ZXIgYW4gaWRsZSBjb250ZXN0IG9mIGNsZXZlciByaWRkbGVzOyByYXRoZXIsIHRoZSBsb3ZlIG9mIHdpc2RvbSBtdXN0IGJsb3Nzb20gaW50byBhY3RpdmUgW1twaGlsYW50aHJvcHldXSwgbGlmdGluZyB0aGUgY29tbW9uIHdlbGZhcmUgb2YgdGhlIGNpdHkuJyxcbiAgICB0YXJnZXRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXhfZXRoaWNzX3BoaWxvc29waHknLFxuICAgICAgICB3b3JkOiAncGhpbG9zb3BoeScsXG4gICAgICAgIHJvb3RJZDogJ3BoaWwnLFxuICAgICAgICByb290Q2hvaWNlczogWydwaGlsJywgJ2NyZWQnLCAnYmVuZSddLFxuICAgICAgICBtZWFuaW5nQ2hvaWNlczogW1xuICAgICAgICAgICdUaGUgbG92ZSBhbmQgZGlzY2lwbGluZWQgcHVyc3VpdCBvZiB3aXNkb20nLFxuICAgICAgICAgICdUaGUgYXJ0IG9mIGNhcnZpbmcgbWFyYmxlIHN0YXR1ZXMnLFxuICAgICAgICAgICdUaGUgc3R1ZHkgb2YgYW5jaWVudCBjb2luIGluc2NyaXB0aW9ucycsXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RNZWFuaW5nSW5kZXg6IDAsXG4gICAgICAgIGJyZWFrZG93bjogJ3BoaWwgKGxvdmUpICsgc29waCAod2lzZG9tKSArIC15IFx1MjE5MiB0aGUgbG92ZSBvZiB3aXNkb20uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXhfZXRoaWNzX3BoaWxhbnRocm9weScsXG4gICAgICAgIHdvcmQ6ICdwaGlsYW50aHJvcHknLFxuICAgICAgICByb290SWQ6ICdwaGlsJyxcbiAgICAgICAgcm9vdENob2ljZXM6IFsncGhpbCcsICdtYWwnLCAnb21uaSddLFxuICAgICAgICBtZWFuaW5nQ2hvaWNlczogW1xuICAgICAgICAgICdEaXN0cnVzdCBvZiBwdWJsaWMgaW5zdGl0dXRpb25zJyxcbiAgICAgICAgICAnTG92ZSBvZiBodW1hbmtpbmQgc2hvd24gdGhyb3VnaCBnZW5lcm91cyBhaWQnLFxuICAgICAgICAgICdTdHJpY3QgYWRoZXJlbmNlIHRvIGZvcm1hbCBncmFtbWFyJyxcbiAgICAgICAgXSxcbiAgICAgICAgY29ycmVjdE1lYW5pbmdJbmRleDogMSxcbiAgICAgICAgYnJlYWtkb3duOiAncGhpbCAobG92ZSkgKyAtYW50aHJvcHkgKGh1bWFua2luZCkgXHUyMTkyIGFjdGl2ZSBnb29kd2lsbCB0b3dhcmQgaHVtYW5pdHkuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBST09UX01BUCA9IG5ldyBNYXAoUk9PVFMubWFwKChyKSA9PiBbci5pZCwgcl0pKTtcbmV4cG9ydCBjb25zdCBBRkZJWF9NQVAgPSBuZXcgTWFwKEFGRklYRVMubWFwKChhKSA9PiBbYS5pZCwgYV0pKTtcbmV4cG9ydCBjb25zdCBXT1JEX01BUCA9IG5ldyBNYXAoV09SRFMubWFwKCh3KSA9PiBbdy5pZCwgd10pKTtcbmV4cG9ydCBjb25zdCBDSEFQVEVSX01BUCA9IG5ldyBNYXAoQ0hBUFRFUlMubWFwKChjKSA9PiBbYy5pZCwgY10pKTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFdvcmRzRm9yQ2hhcHRlcihjaGFwdGVySWQ6IHN0cmluZyk6IFdvcmRFbnRyeVtdIHtcbiAgcmV0dXJuIFdPUkRTLmZpbHRlcigodykgPT4gdy5jaGFwdGVySWQgPT09IGNoYXB0ZXJJZCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRFeGNlcnB0c0ZvckNoYXB0ZXIoY2hhcHRlcklkOiBzdHJpbmcpOiBFeGNlcnB0RW50cnlbXSB7XG4gIHJldHVybiBFWENFUlBUUy5maWx0ZXIoKGUpID0+IGUuY2hhcHRlcklkID09PSBjaGFwdGVySWQpO1xufVxuIiwgImltcG9ydCB7IFJPT1RTLCBXT1JEUyB9IGZyb20gJy4uL2RhdGEvbGV4aWNvbic7XG5pbXBvcnQgdHlwZSB7IEdhbWVNb2RlLCBHYW1lU2NyZWVuLCBNb3JwaGVtZVJvb3QsIFdvcmRFbnRyeSB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFN0YXIge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICB0aW50OiBzdHJpbmc7XG59XG5cbmludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBzcGFya2xlOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgU2hvY2tSaW5nIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIGxpbmVXaWR0aDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQmVhbUFuaW0ge1xuICBmcm9tWDogbnVtYmVyO1xuICBmcm9tWTogbnVtYmVyO1xuICB0b1g6IG51bWJlcjtcbiAgdG9ZOiBudW1iZXI7XG4gIHByb2dyZXNzOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIHdvcmRJZDogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEF0bGFzSGl0VGFyZ2V0IHtcbiAgdHlwZTogJ3Jvb3QnIHwgJ3dvcmQnO1xuICBpZDogc3RyaW5nO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBTdGFyZmllbGRSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgdGltZSA9IDA7XG5cbiAgcHJpdmF0ZSBzdGFyczogU3RhcltdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgcmluZ3M6IFNob2NrUmluZ1tdID0gW107XG4gIHByaXZhdGUgYmVhbUFuaW1zOiBCZWFtQW5pbVtdID0gW107XG5cbiAgcHJpdmF0ZSBiZ0ltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJpbmdJbWc6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWFsSW1nOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gUmVuZGVyIHN0YXRlIGRyaXZlbiBieSBtYWluIGNvbnRyb2xsZXJcbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBtb2RlOiBHYW1lTW9kZSA9ICdmb3JnZSc7XG4gIHB1YmxpYyBjaGFwdGVySWQgPSAnbGlnaHRfYmVsaWVmJztcbiAgcHVibGljIGZvcmdlZElkczogU2V0PHN0cmluZz4gPSBuZXcgU2V0KCk7XG4gIHB1YmxpYyBzZWxlY3RlZEF0bGFzTm9kZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGhvdmVyZWRBdGxhc05vZGVJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBhdGxhc0ZpbHRlckNoYXB0ZXI6IHN0cmluZyB8ICdhbGwnID0gJ2FsbCc7XG5cbiAgLy8gRHJhZyB0ZXRoZXIgc3RhdGVcbiAgcHVibGljIGRyYWdUZXRoZXI6IHsgZnJvbVg6IG51bWJlcjsgZnJvbVk6IG51bWJlcjsgdG9YOiBudW1iZXI7IHRvWTogbnVtYmVyOyBjb2xvcjogc3RyaW5nIH0gfCBudWxsID0gbnVsbDtcblxuICAvLyBDYWNoZWQgY3J1Y2libGUgc2NyZWVuIGNlbnRlciBmb3IgZm9yZ2UgdmlzdWFsIHJpbmdcbiAgcHVibGljIGNydWNpYmxlQ2VudGVyID0geyB4OiA2NDAsIHk6IDM0MCwgcmFkaXVzOiA5NiB9O1xuXG4gIC8vIEhpdCB0YXJnZXRzIHVwZGF0ZWQgZWFjaCBhdGxhcyBmcmFtZVxuICBwcml2YXRlIGF0bGFzVGFyZ2V0czogQXRsYXNIaXRUYXJnZXRbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCdGYWlsZWQgdG8gYWNxdWlyZSAyRCBjb250ZXh0Jyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmluaXRTdGFycygpO1xuICAgIHRoaXMubG9hZEFzc2V0cygpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRTdGFycygpOiB2b2lkIHtcbiAgICBjb25zdCB0aW50cyA9IFsnI0Y0RUZFNicsICcjRjRFRkU2JywgJyNFNUI4NEInLCAnI0M5QTg2QScsICcjOURCMkNFJ107XG4gICAgdGhpcy5zdGFycyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTEwOyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHI6IDAuNiArIE1hdGgucmFuZG9tKCkgKiAxLjYsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNwZWVkOiAwLjYgKyBNYXRoLnJhbmRvbSgpICogMS42LFxuICAgICAgICB0aW50OiB0aW50c1tpICUgdGludHMubGVuZ3RoXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9hZEFzc2V0cygpOiB2b2lkIHtcbiAgICBjb25zdCBsb2FkID0gKHNyYzogc3RyaW5nLCBvbkxvYWQ6IChpbWc6IEhUTUxJbWFnZUVsZW1lbnQpID0+IHZvaWQpID0+IHtcbiAgICAgIGNvbnN0IGltZyA9IG5ldyBJbWFnZSgpO1xuICAgICAgaW1nLm9ubG9hZCA9ICgpID0+IG9uTG9hZChpbWcpO1xuICAgICAgaW1nLnNyYyA9IHNyYztcbiAgICB9O1xuICAgIGxvYWQoJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9hdGxhc19iZy5wbmcnLCAoaW1nKSA9PiB7XG4gICAgICB0aGlzLmJnSW1nID0gaW1nO1xuICAgIH0pO1xuICAgIGxvYWQoJ2Fzc2V0cy9zcHJpdGVzL2NydWNpYmxlX3JpbmcucG5nJywgKGltZykgPT4ge1xuICAgICAgdGhpcy5yaW5nSW1nID0gaW1nO1xuICAgIH0pO1xuICAgIGxvYWQoJ2Fzc2V0cy9zcHJpdGVzL3N0YXJfc2VhbC5wbmcnLCAoaW1nKSA9PiB7XG4gICAgICB0aGlzLnNlYWxJbWcgPSBpbWc7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyR29sZEJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudCA9IDM0KTogdm9pZCB7XG4gICAgY29uc3QgY29sb3JzID0gWycjRjdENTdFJywgJyNFNUI4NEInLCAnI0Y0RUZFNicsICcjRkZGM0M0JywgJyNEOTlCNTInXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMjU7XG4gICAgICBjb25zdCBzcGVlZCA9IDU1ICsgTWF0aC5yYW5kb20oKSAqIDE5MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjYsXG4gICAgICAgIHNpemU6IDEuOCArIE1hdGgucmFuZG9tKCkgKiAzLjQsXG4gICAgICAgIGNvbG9yOiBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdLFxuICAgICAgICBzcGFya2xlOiBpICUgMyA9PT0gMCxcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnJpbmdzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICByYWRpdXM6IDIyLFxuICAgICAgbWF4UmFkaXVzOiBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjI2LFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmU6IDAuNzIsXG4gICAgICBjb2xvcjogJyNFNUI4NEInLFxuICAgICAgbGluZVdpZHRoOiAyLjUsXG4gICAgfSk7XG4gICAgdGhpcy5yaW5ncy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgcmFkaXVzOiAxNCxcbiAgICAgIG1heFJhZGl1czogTWF0aC5taW4odGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC4xNixcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlOiAwLjU1LFxuICAgICAgY29sb3I6ICcjRjRFRkU2JyxcbiAgICAgIGxpbmVXaWR0aDogMS41LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTaGFkb3dQdWxzZSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmluZ3MucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHJhZGl1czogMjgsXG4gICAgICBtYXhSYWRpdXM6IDEzNSxcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlOiAwLjU1LFxuICAgICAgY29sb3I6ICcjN0Q2RkEzJyxcbiAgICAgIGxpbmVXaWR0aDogMixcbiAgICB9KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BlZWQgPSAyNSArIE1hdGgucmFuZG9tKCkgKiA2NTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICBzaXplOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMixcbiAgICAgICAgY29sb3I6ICcjOEQ4MEI4JyxcbiAgICAgICAgc3BhcmtsZTogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckNvbnN0ZWxsYXRpb25TbmFwKHdvcmRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgcG9zID0gdGhpcy5nZXRXb3JkUG9zaXRpb25Gb3JGb3JnZSh3b3JkSWQpO1xuICAgIGlmICghcG9zKSByZXR1cm47XG4gICAgdGhpcy5iZWFtQW5pbXMucHVzaCh7XG4gICAgICBmcm9tWDogcG9zLnJvb3RYLFxuICAgICAgZnJvbVk6IHBvcy5yb290WSxcbiAgICAgIHRvWDogcG9zLndvcmRYLFxuICAgICAgdG9ZOiBwb3Mud29yZFksXG4gICAgICBwcm9ncmVzczogMCxcbiAgICAgIGNvbG9yOiAnI0Y3RDU3RScsXG4gICAgICB3b3JkSWQsXG4gICAgfSk7XG4gICAgdGhpcy50cmlnZ2VyR29sZEJ1cnN0KHBvcy53b3JkWCwgcG9zLndvcmRZLCAyMik7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjEpO1xuICAgIHRoaXMudGltZSArPSBjbGFtcGVkO1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gY2xhbXBlZDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGNsYW1wZWQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWQ7XG4gICAgICBwLnZ4ICo9IDAuOTY7XG4gICAgICBwLnZ5ICo9IDAuOTY7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJpbmdzW2ldO1xuICAgICAgci5saWZlICs9IGNsYW1wZWQ7XG4gICAgICBpZiAoci5saWZlID49IHIubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnJpbmdzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCB0ID0gci5saWZlIC8gci5tYXhMaWZlO1xuICAgICAgY29uc3QgZWFzZSA9IDEgLSBNYXRoLnBvdygxIC0gdCwgMyk7XG4gICAgICByLnJhZGl1cyA9IDE4ICsgKHIubWF4UmFkaXVzIC0gMTgpICogZWFzZTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5iZWFtQW5pbXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmJlYW1Bbmltc1tpXTtcbiAgICAgIGIucHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCBiLnByb2dyZXNzICsgY2xhbXBlZCAqIDIuMik7XG4gICAgICBpZiAoYi5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMuYmVhbUFuaW1zLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaGl0VGVzdEF0bGFzKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogQXRsYXNIaXRUYXJnZXQgfCBudWxsIHtcbiAgICBpZiAodGhpcy5tb2RlICE9PSAnYXRsYXMnIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBudWxsO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmF0bGFzVGFyZ2V0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgdCA9IHRoaXMuYXRsYXNUYXJnZXRzW2ldO1xuICAgICAgY29uc3QgZHggPSBjbGllbnRYIC0gdC54O1xuICAgICAgY29uc3QgZHkgPSBjbGllbnRZIC0gdC55O1xuICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDw9ICh0LnJhZGl1cyArIDEyKSAqICh0LnJhZGl1cyArIDEyKSkge1xuICAgICAgICByZXR1cm4gdDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICAvLyAxLiBEZWVwIE9ic2lkaWFuIEJhc2UgKyBSYXN0ZXIgQXRsYXMgQmFja2Ryb3BcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwQjBEMTQnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICBpZiAodGhpcy5iZ0ltZykge1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh0aGlzLndpZHRoIC8gdGhpcy5iZ0ltZy53aWR0aCwgdGhpcy5oZWlnaHQgLyB0aGlzLmJnSW1nLmhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IHRoaXMuYmdJbWcud2lkdGggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRoID0gdGhpcy5iZ0ltZy5oZWlnaHQgKiBzY2FsZTtcbiAgICAgIGNvbnN0IGR4ID0gKHRoaXMud2lkdGggLSBkdykgKiAwLjU7XG4gICAgICBjb25zdCBkeSA9ICh0aGlzLmhlaWdodCAtIGRoKSAqIDAuNTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSB0aGlzLm1vZGUgPT09ICdhdGxhcycgPyAwLjUyIDogMC4zODtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltZywgZHgsIGR5LCBkdywgZGgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgcmFkaWFsIHZpZ25ldHRlIHNvIGdvbGQgZ2xvd3MgY3Jpc3BseVxuICAgIGNvbnN0IHZpZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMud2lkdGggKiAwLjUsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuNDgsXG4gICAgICBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjE0LFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC43MixcbiAgICApO1xuICAgIHZpZy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTgsIDIxLCAzMiwgMC4xMiknKTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDcsIDksIDE0LCAwLjc4KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSB2aWc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIDIuIFR3aW5rbGluZyBTdGFyc1xuICAgIHRoaXMuZHJhd1N0YXJzKGN0eCk7XG5cbiAgICAvLyAzLiBTdWJ0bGUgQ2VsZXN0aWFsIEFzdHJvbGFiZSBHcmlkXG4gICAgdGhpcy5kcmF3QXN0cm9sYWJlR3JpZChjdHgpO1xuXG4gICAgLy8gNC4gTW9kZS1zcGVjaWZpYyBDYW52YXMgTGF5ZXJcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuZHJhd1RpdGxlQ29uc3RlbGxhdGlvbihjdHgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5tb2RlID09PSAnZm9yZ2UnKSB7XG4gICAgICB0aGlzLmRyYXdGb3JnZUJhY2tkcm9wQ29uc3RlbGxhdGlvbihjdHgpO1xuICAgICAgdGhpcy5kcmF3Q3J1Y2libGVBc3Ryb2xhYmUoY3R4KTtcbiAgICAgIHRoaXMuZHJhd0RyYWdUZXRoZXIoY3R4KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ2F0bGFzJykge1xuICAgICAgdGhpcy5kcmF3RnVsbENvbnN0ZWxsYXRpb25BdGxhcyhjdHgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5tb2RlID09PSAnZXhjYXZhdGUnKSB7XG4gICAgICB0aGlzLmRyYXdFeGNhdmF0ZUFtYmllbnRSaW5ncyhjdHgpO1xuICAgIH1cblxuICAgIC8vIDUuIEJlYW0gQW5pbWF0aW9ucywgU2hvY2sgUmluZ3MsIGFuZCBTaGltbWVyIFBhcnRpY2xlc1xuICAgIHRoaXMuZHJhd0JlYW1BbmltcyhjdHgpO1xuICAgIHRoaXMuZHJhd1JpbmdzKGN0eCk7XG4gICAgdGhpcy5kcmF3UGFydGljbGVzKGN0eCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhcnMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuMzUgKyAwLjY1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMudGltZSAqIHMuc3BlZWQgKyBzLnBoYXNlKSk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSB0d2lua2xlICogMC43NTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzLnRpbnQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCAqIHRoaXMud2lkdGgsIHMueSAqIHRoaXMuaGVpZ2h0LCBzLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBc3Ryb2xhYmVHcmlkKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjU7XG4gICAgY29uc3QgYmFzZVIgPSBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjQyO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMjksIDE4NCwgNzUsIDAuMDgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcblxuICAgIC8vIENvbmNlbnRyaWMgY2VsZXN0aWFsIHJpbmdzXG4gICAgZm9yIChjb25zdCBtdWx0IG9mIFswLjU1LCAwLjg1LCAxLjE1XSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIGJhc2VSICogbXVsdCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBjYXJkaW5hbCBtZXJpZGlhbnNcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCBjeSk7XG4gICAgY3R4LmxpbmVUbyh0aGlzLndpZHRoLCBjeSk7XG4gICAgY3R4Lm1vdmVUbyhjeCwgMCk7XG4gICAgY3R4LmxpbmVUbyhjeCwgdGhpcy5oZWlnaHQpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNsb3dseSByb3RhdGluZyBkYXNoZWQgY2VsZXN0aWFsIHJpbmdcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICBjdHgucm90YXRlKHRoaXMudGltZSAqIDAuMDM1KTtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDE0XSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjI5LCAxODQsIDc1LCAwLjE0KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgYmFzZVIgKiAwLjk2LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGl0bGVDb25zdGVsbGF0aW9uKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjQ4O1xuICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWluKHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KSAqIDAuMzQ7XG5cbiAgICAvLyBSb3RhdGluZyBvcm5hdGUgY3J1Y2libGUgcmluZyBiZWhpbmQgdGl0bGVcbiAgICBpZiAodGhpcy5yaW5nSW1nKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgICAgY3R4LnJvdGF0ZSh0aGlzLnRpbWUgKiAwLjA4KTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuMjQ7XG4gICAgICBjb25zdCBzaXplID0gcmFkaXVzICogMS45O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLnJpbmdJbWcsIC1zaXplICogMC41LCAtc2l6ZSAqIDAuNSwgc2l6ZSwgc2l6ZSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGVkIGdvbGRlbiBkZW1vIGNvbnN0ZWxsYXRpb24gYXJvdW5kIHBlcmltZXRlclxuICAgIGNvbnN0IHB0cyA9IFJPT1RTLm1hcCgocm9vdCwgaSkgPT4ge1xuICAgICAgY29uc3QgYW5nID0gKGkgLyBST09UUy5sZW5ndGgpICogTWF0aC5QSSAqIDIgLSBNYXRoLlBJICogMC41ICsgTWF0aC5zaW4odGhpcy50aW1lICogMC4yNSArIGkpICogMC4wNDtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHJvb3QsXG4gICAgICAgIHg6IGN4ICsgTWF0aC5jb3MoYW5nKSAqIHJhZGl1cyAqIDEuMTUsXG4gICAgICAgIHk6IGN5ICsgTWF0aC5zaW4oYW5nKSAqIHJhZGl1cyAqIDAuNzgsXG4gICAgICB9O1xuICAgIH0pO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMjksIDE4NCwgNzUsIDAuMjIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gcHRzW2ldO1xuICAgICAgY29uc3QgYiA9IHB0c1soaSArIDEpICUgcHRzLmxlbmd0aF07XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGEueCwgYS55KTtcbiAgICAgIGN0eC5saW5lVG8oYi54LCBiLnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgcCBvZiBwdHMpIHtcbiAgICAgIHRoaXMuZHJhd1N0YXJOb2RlKGN0eCwgcC54LCBwLnksIDUsICcjRTVCODRCJywgdHJ1ZSk7XG4gICAgICBjdHguZm9udCA9ICc2MDAgMTJweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDQsIDIzOSwgMjMwLCAwLjQ1KSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQocC5yb290LmxhYmVsLnRvVXBwZXJDYXNlKCksIHAueCwgcC55ICsgMTgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRXb3JkUG9zaXRpb25Gb3JGb3JnZSh3b3JkSWQ6IHN0cmluZyk6IHtcbiAgICByb290WDogbnVtYmVyO1xuICAgIHJvb3RZOiBudW1iZXI7XG4gICAgd29yZFg6IG51bWJlcjtcbiAgICB3b3JkWTogbnVtYmVyO1xuICB9IHwgbnVsbCB7XG4gICAgY29uc3QgY2hXb3JkcyA9IFdPUkRTLmZpbHRlcigodykgPT4gdy5jaGFwdGVySWQgPT09IHRoaXMuY2hhcHRlcklkKTtcbiAgICBjb25zdCBpZHggPSBjaFdvcmRzLmZpbmRJbmRleCgodykgPT4gdy5pZCA9PT0gd29yZElkKTtcbiAgICBpZiAoaWR4IDwgMCkgcmV0dXJuIG51bGw7XG5cbiAgICBjb25zdCBjeCA9IHRoaXMuY3J1Y2libGVDZW50ZXIueDtcbiAgICBjb25zdCBjeSA9IHRoaXMuY3J1Y2libGVDZW50ZXIueTtcbiAgICBjb25zdCByeCA9IE1hdGgubWluKHRoaXMud2lkdGggKiAwLjM4LCAzNjApO1xuICAgIGNvbnN0IHJ5ID0gTWF0aC5taW4odGhpcy5oZWlnaHQgKiAwLjMsIDE5NSk7XG5cbiAgICBjb25zdCBjaFJvb3RzID0gUk9PVFMuZmlsdGVyKChyKSA9PiByLmNoYXB0ZXJJZCA9PT0gdGhpcy5jaGFwdGVySWQpO1xuICAgIGNvbnN0IHdvcmQgPSBjaFdvcmRzW2lkeF07XG4gICAgY29uc3QgcklkeCA9IE1hdGgubWF4KDAsIGNoUm9vdHMuZmluZEluZGV4KChyKSA9PiByLmlkID09PSB3b3JkLnJvb3RJZCkpO1xuICAgIGNvbnN0IHNpZGUgPSBySWR4ICUgMiA9PT0gMCA/IC0xIDogMTtcblxuICAgIGNvbnN0IHJvb3RYID0gY3ggKyBzaWRlICogcnggKiAwLjg4O1xuICAgIGNvbnN0IHJvb3RZID0gY3kgLSByeSAqIDAuMjIgKyAocklkeCA+PSAyID8gcnkgKiAwLjU1IDogMCk7XG5cbiAgICBjb25zdCByb290V29yZHMgPSBjaFdvcmRzLmZpbHRlcigodykgPT4gdy5yb290SWQgPT09IHdvcmQucm9vdElkKTtcbiAgICBjb25zdCBsb2NhbElkeCA9IHJvb3RXb3Jkcy5maW5kSW5kZXgoKHcpID0+IHcuaWQgPT09IHdvcmRJZCk7XG4gICAgY29uc3Qgc3ByZWFkID0gKGxvY2FsSWR4IC0gKHJvb3RXb3Jkcy5sZW5ndGggLSAxKSAqIDAuNSkgKiAwLjQ0O1xuICAgIGNvbnN0IGJhc2VBbmdsZSA9IHNpZGUgPCAwID8gTWF0aC5QSSA6IDA7XG4gICAgY29uc3QgYW5nID0gYmFzZUFuZ2xlICsgc3ByZWFkO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLm1pbih0aGlzLndpZHRoICogMC4xMiwgMTA1KTtcblxuICAgIGNvbnN0IHdvcmRYID0gTWF0aC5tYXgoNjYsIE1hdGgubWluKHRoaXMud2lkdGggLSA2Niwgcm9vdFggKyBNYXRoLmNvcyhhbmcpICogZGlzdCAqIDAuNzIpKTtcbiAgICBjb25zdCB3b3JkWSA9IE1hdGgubWF4KDk2LCBNYXRoLm1pbih0aGlzLmhlaWdodCAtIDEzNSwgcm9vdFkgKyBNYXRoLnNpbihhbmcpICogZGlzdCAqIDEuMTUpKTtcbiAgICByZXR1cm4geyByb290WCwgcm9vdFksIHdvcmRYLCB3b3JkWSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Rm9yZ2VCYWNrZHJvcENvbnN0ZWxsYXRpb24oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCBjaFdvcmRzID0gV09SRFMuZmlsdGVyKCh3KSA9PiB3LmNoYXB0ZXJJZCA9PT0gdGhpcy5jaGFwdGVySWQpO1xuICAgIGNvbnN0IGNoUm9vdHMgPSBST09UUy5maWx0ZXIoKHIpID0+IHIuY2hhcHRlcklkID09PSB0aGlzLmNoYXB0ZXJJZCk7XG5cbiAgICAvLyBPbmx5IGRyYXcgc2lkZSBtaW5pLWNvbnN0ZWxsYXRpb25zIHdoZW4gc2NyZWVuIGhhcyByZWFzb25hYmxlIHdpZHRoICg+IDc2MHB4KVxuICAgIGlmICh0aGlzLndpZHRoIDwgNzYwKSByZXR1cm47XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIERyYXcgZWRnZXMgKyBmb3JnZWQgd29yZCBzdGFyc1xuICAgIGZvciAoY29uc3QgdyBvZiBjaFdvcmRzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldFdvcmRQb3NpdGlvbkZvckZvcmdlKHcuaWQpO1xuICAgICAgaWYgKCFwb3MpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZm9yZ2VkID0gdGhpcy5mb3JnZWRJZHMuaGFzKHcuaWQpO1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBvcy5yb290WCwgcG9zLnJvb3RZKTtcbiAgICAgIGN0eC5saW5lVG8ocG9zLndvcmRYLCBwb3Mud29yZFkpO1xuICAgICAgaWYgKGZvcmdlZCkge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMjksIDE4NCwgNzUsIDAuNTUpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIyOSwgMTg0LCA3NSwgMC4xNCknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFszLCA2XSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICBpZiAoZm9yZ2VkKSB7XG4gICAgICAgIHRoaXMuZHJhd1N0YXJOb2RlKGN0eCwgcG9zLndvcmRYLCBwb3Mud29yZFksIDQuMiwgJyNGN0Q1N0UnLCB0cnVlKTtcbiAgICAgICAgY3R4LmZvbnQgPSAnNjAwIDExcHggXCJTcGVjdHJhbFwiLCBzZXJpZic7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDQsIDIzOSwgMjMwLCAwLjgyKSc7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KHcud29yZCwgcG9zLndvcmRYLCBwb3Mud29yZFkgKyAxNSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjQ0LCAyMzksIDIzMCwgMC4yMiknO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocG9zLndvcmRYLCBwb3Mud29yZFksIDIuNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgY2hhcHRlciByb290IHN0YXJzXG4gICAgZm9yIChjb25zdCByIG9mIGNoUm9vdHMpIHtcbiAgICAgIGNvbnN0IHNhbXBsZVdvcmQgPSBjaFdvcmRzLmZpbmQoKHcpID0+IHcucm9vdElkID09PSByLmlkKTtcbiAgICAgIGlmICghc2FtcGxlV29yZCkgY29udGludWU7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldFdvcmRQb3NpdGlvbkZvckZvcmdlKHNhbXBsZVdvcmQuaWQpO1xuICAgICAgaWYgKCFwb3MpIGNvbnRpbnVlO1xuICAgICAgdGhpcy5kcmF3U3Rhck5vZGUoY3R4LCBwb3Mucm9vdFgsIHBvcy5yb290WSwgNy41LCByLmFjY2VudENvbG9yLCB0cnVlKTtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRTVCODRCJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dChyLmxhYmVsLnRvVXBwZXJDYXNlKCksIHBvcy5yb290WCwgcG9zLnJvb3RZIC0gMTMpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q3J1Y2libGVBc3Ryb2xhYmUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHksIHJhZGl1cyB9ID0gdGhpcy5jcnVjaWJsZUNlbnRlcjtcbiAgICBpZiAodGhpcy5yaW5nSW1nKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZSh4LCB5KTtcbiAgICAgIGN0eC5yb3RhdGUodGhpcy50aW1lICogMC4xNCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjQyO1xuICAgICAgY29uc3Qgc2l6ZSA9IHJhZGl1cyAqIDIuNDU7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMucmluZ0ltZywgLXNpemUgKiAwLjUsIC1zaXplICogMC41LCBzaXplLCBzaXplKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gU29mdCBhbWJpZW50IGdvbGQgYXVyYSBiZWhpbmQgY3J1Y2libGVcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHgsIHksIHJhZGl1cyAqIDAuMiwgeCwgeSwgcmFkaXVzICogMS4zNSk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjI5LCAxODQsIDc1LCAwLjE0KScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIyOSwgMTg0LCA3NSwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCByYWRpdXMgKiAxLjM1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RyYWdUZXRoZXIoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZHJhZ1RldGhlcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgZnJvbVgsIGZyb21ZLCB0b1gsIHRvWSwgY29sb3IgfSA9IHRoaXMuZHJhZ1RldGhlcjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gY29sb3I7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMjtcbiAgICBjdHguc2V0TGluZURhc2goWzYsIDZdKTtcbiAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtdGhpcy50aW1lICogNDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oZnJvbVgsIGZyb21ZKTtcbiAgICBjdHgubGluZVRvKHRvWCwgdG9ZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIHRoaXMuZHJhd1N0YXJOb2RlKGN0eCwgdG9YLCB0b1ksIDYsIGNvbG9yLCB0cnVlKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RnVsbENvbnN0ZWxsYXRpb25BdGxhcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIHRoaXMuYXRsYXNUYXJnZXRzID0gW107XG5cbiAgICAvLyBTYWZlIGRyYXdpbmcgYXJlYSBpbnNpZGUgdmlld3BvcnQgKGJlbG93IHRvcCBIVUQsIGxlYXZpbmcgc3BhY2UgZm9yIHNpZGUgZm9saW8gb24gZGVza3RvcClcbiAgICBjb25zdCBwYWRUb3AgPSA5ODtcbiAgICBjb25zdCBwYWRCb3R0b20gPSA0MjtcbiAgICBjb25zdCBwYWRMZWZ0ID0gNDQ7XG4gICAgY29uc3QgcGFkUmlnaHQgPSB0aGlzLndpZHRoID49IDkwMCA/IDMxMCA6IDQ0O1xuICAgIGNvbnN0IG1hcFcgPSBNYXRoLm1heCgyNjAsIHRoaXMud2lkdGggLSBwYWRMZWZ0IC0gcGFkUmlnaHQpO1xuICAgIGNvbnN0IG1hcEggPSBNYXRoLm1heCgyNDAsIHRoaXMuaGVpZ2h0IC0gcGFkVG9wIC0gcGFkQm90dG9tKTtcblxuICAgIGNvbnN0IHZpc2libGVSb290cyA9XG4gICAgICB0aGlzLmF0bGFzRmlsdGVyQ2hhcHRlciA9PT0gJ2FsbCdcbiAgICAgICAgPyBST09UU1xuICAgICAgICA6IFJPT1RTLmZpbHRlcigocikgPT4gci5jaGFwdGVySWQgPT09IHRoaXMuYXRsYXNGaWx0ZXJDaGFwdGVyKTtcblxuICAgIC8vIENvbXB1dGUgcm9vdCBwb3NpdGlvbnMgKGlmIGZpbHRlcmVkIHRvIDEgY2hhcHRlciwgY2VudGVyICYgem9vbSB0aG9zZSByb290cyBuaWNlbHkhKVxuICAgIGNvbnN0IHJvb3RQb3MgPSBuZXcgTWFwPHN0cmluZywgeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcm9vdDogTW9ycGhlbWVSb290IH0+KCk7XG4gICAgaWYgKHRoaXMuYXRsYXNGaWx0ZXJDaGFwdGVyID09PSAnYWxsJykge1xuICAgICAgZm9yIChjb25zdCByIG9mIHZpc2libGVSb290cykge1xuICAgICAgICByb290UG9zLnNldChyLmlkLCB7XG4gICAgICAgICAgeDogcGFkTGVmdCArIHIuYXggKiBtYXBXLFxuICAgICAgICAgIHk6IHBhZFRvcCArIHIuYXkgKiBtYXBILFxuICAgICAgICAgIHJvb3Q6IHIsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBjb3VudCA9IHZpc2libGVSb290cy5sZW5ndGg7XG4gICAgICB2aXNpYmxlUm9vdHMuZm9yRWFjaCgociwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IGZyYWMgPSBjb3VudCA9PT0gMSA/IDAuNSA6IChpZHggKyAwLjUpIC8gY291bnQ7XG4gICAgICAgIGNvbnN0IHggPSBwYWRMZWZ0ICsgbWFwVyAqICgwLjI0ICsgZnJhYyAqIDAuNTIpO1xuICAgICAgICBjb25zdCB5ID0gcGFkVG9wICsgbWFwSCAqIChjb3VudCA9PT0gMyAmJiBpZHggPT09IDEgPyAwLjM4IDogMC41NCk7XG4gICAgICAgIHJvb3RQb3Muc2V0KHIuaWQsIHsgeCwgeSwgcm9vdDogciB9KTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IHNjYWxlUiA9IHRoaXMuYXRsYXNGaWx0ZXJDaGFwdGVyID09PSAnYWxsJyA/IE1hdGgubWluKG1hcFcsIG1hcEgpICogMS4yNCA6IE1hdGgubWluKG1hcFcsIG1hcEgpICogMS41O1xuICAgIGNvbnN0IHZpc2libGVXb3JkcyA9IFdPUkRTLmZpbHRlcigodykgPT4gcm9vdFBvcy5oYXMody5yb290SWQpKTtcblxuICAgIC8vIDEuIERyYXcgY29uc3RlbGxhdGlvbiBlZGdlc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCB3IG9mIHZpc2libGVXb3Jkcykge1xuICAgICAgY29uc3QgcnAgPSByb290UG9zLmdldCh3LnJvb3RJZCkhO1xuICAgICAgY29uc3QgcmFkID0gKHcuYXRsYXNBbmdsZSAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY29uc3QgZGlzdCA9IHcuYXRsYXNEaXN0ICogc2NhbGVSO1xuICAgICAgY29uc3Qgd3ggPSBNYXRoLm1heChwYWRMZWZ0ICsgMjYsIE1hdGgubWluKHBhZExlZnQgKyBtYXBXIC0gMjYsIHJwLnggKyBNYXRoLmNvcyhyYWQpICogZGlzdCkpO1xuICAgICAgY29uc3Qgd3kgPSBNYXRoLm1heChwYWRUb3AgKyAyNiwgTWF0aC5taW4ocGFkVG9wICsgbWFwSCAtIDI2LCBycC55ICsgTWF0aC5zaW4ocmFkKSAqIGRpc3QpKTtcbiAgICAgIGNvbnN0IGZvcmdlZCA9IHRoaXMuZm9yZ2VkSWRzLmhhcyh3LmlkKTtcblxuICAgICAgLy8gRWRnZSBmcm9tIHByaW1hcnkgcm9vdFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhycC54LCBycC55KTtcbiAgICAgIGN0eC5saW5lVG8od3gsIHd5KTtcbiAgICAgIGlmIChmb3JnZWQpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjI5LCAxODQsIDc1LCAwLjcyKSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgyMjksIDE4NCwgNzUsIDAuNSknO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDQsIDIzOSwgMjMwLCAwLjE0KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNl0pO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBTZWNvbmRhcnkgcm9vdCBicmlkZ2UgKGUuZy4gcGhpbG9zb3BoeSBicmlkZ2luZyBwaGlsICsgc29waClcbiAgICAgIGlmICh3LnNlY29uZGFyeVJvb3RJZCAmJiByb290UG9zLmhhcyh3LnNlY29uZGFyeVJvb3RJZCkpIHtcbiAgICAgICAgY29uc3QgcnAyID0gcm9vdFBvcy5nZXQody5zZWNvbmRhcnlSb290SWQpITtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHJwMi54LCBycDIueSk7XG4gICAgICAgIGN0eC5saW5lVG8od3gsIHd5KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgICAgLy8gV29yZCBub2RlXG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZEF0bGFzTm9kZUlkID09PSB3LmlkO1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID0gdGhpcy5ob3ZlcmVkQXRsYXNOb2RlSWQgPT09IHcuaWQ7XG4gICAgICBpZiAoZm9yZ2VkKSB7XG4gICAgICAgIHRoaXMuZHJhd1N0YXJOb2RlKGN0eCwgd3gsIHd5LCBpc1NlbGVjdGVkID8gNy41IDogaXNIb3ZlcmVkID8gNi41IDogNS4yLCAnI0Y3RDU3RScsIHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzSG92ZXJlZCA/ICdyZ2JhKDIyOSwgMTg0LCA3NSwgMC40KScgOiAncmdiYSgyNDQsIDIzOSwgMjMwLCAwLjE4KSc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyh3eCwgd3ksIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjI5LCAxODQsIDc1LCAwLjI1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRjRFRkU2JztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHd4LCB3eSwgMTMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBXb3JkIGxhYmVsXG4gICAgICBjdHguZm9udCA9IGZvcmdlZCA/ICc3MDAgMTJweCBcIlNwZWN0cmFsXCIsIHNlcmlmJyA6ICc0MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBmb3JnZWQgPyAnI0Y0RUZFNicgOiAncmdiYSgyNDQsIDIzOSwgMjMwLCAwLjM0KSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoZm9yZ2VkID8gdy53b3JkIDogJz8/PycsIHd4LCB3eSArIDE4KTtcblxuICAgICAgdGhpcy5hdGxhc1RhcmdldHMucHVzaCh7IHR5cGU6ICd3b3JkJywgaWQ6IHcuaWQsIHg6IHd4LCB5OiB3eSwgcmFkaXVzOiAxNCB9KTtcbiAgICB9XG5cbiAgICAvLyAyLiBEcmF3IHJvb3Qgc3RhcnMgb24gdG9wXG4gICAgZm9yIChjb25zdCBbaWQsIHJwXSBvZiByb290UG9zKSB7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZEF0bGFzTm9kZUlkID09PSBpZDtcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IHRoaXMuaG92ZXJlZEF0bGFzTm9kZUlkID09PSBpZDtcbiAgICAgIGNvbnN0IGZvcmdlZFVuZGVyUm9vdCA9IFdPUkRTLmZpbHRlcigodykgPT4gdy5yb290SWQgPT09IGlkICYmIHRoaXMuZm9yZ2VkSWRzLmhhcyh3LmlkKSkubGVuZ3RoO1xuICAgICAgY29uc3QgdG90YWxVbmRlclJvb3QgPSBXT1JEUy5maWx0ZXIoKHcpID0+IHcucm9vdElkID09PSBpZCkubGVuZ3RoO1xuXG4gICAgICAvLyBTdWJ0bGUgc2VhbCBnbG93IGlmIGFsbCB3b3JkcyB1bmRlciByb290IGZvcmdlZFxuICAgICAgaWYgKGZvcmdlZFVuZGVyUm9vdCA9PT0gdG90YWxVbmRlclJvb3QgJiYgdGhpcy5zZWFsSW1nKSB7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuMjU7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5zZWFsSW1nLCBycC54IC0gMjQsIHJwLnkgLSAyNCwgNDgsIDQ4KTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5kcmF3U3Rhck5vZGUoY3R4LCBycC54LCBycC55LCBpc1NlbGVjdGVkID8gMTEgOiBpc0hvdmVyZWQgPyAxMCA6IDguNSwgcnAucm9vdC5hY2NlbnRDb2xvciwgdHJ1ZSk7XG5cbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRjRFRkU2JztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHJwLngsIHJwLnksIDE3LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cblxuICAgICAgLy8gUGlsbCBiYWRnZSBsYWJlbFxuICAgICAgY29uc3QgbGFiZWwgPSBgJHtycC5yb290LmxhYmVsLnRvVXBwZXJDYXNlKCl9ICgke2ZvcmdlZFVuZGVyUm9vdH0vJHt0b3RhbFVuZGVyUm9vdH0pYDtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQobGFiZWwpLndpZHRoO1xuICAgICAgY29uc3QgYnggPSBycC54IC0gdHcgKiAwLjUgLSA3O1xuICAgICAgY29uc3QgYnkgPSBycC55IC0gMjk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTEsIDEzLCAyMCwgMC44NiknO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjI5LCAxODQsIDc1LCAwLjQ1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5yb3VuZFJlY3QoYngsIGJ5LCB0dyArIDE0LCAxOCwgOSk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGN0Q1N0UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsLCBycC54LCBieSArIDEzKTtcblxuICAgICAgdGhpcy5hdGxhc1RhcmdldHMucHVzaCh7IHR5cGU6ICdyb290JywgaWQsIHg6IHJwLngsIHk6IHJwLnksIHJhZGl1czogMTggfSk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdFeGNhdmF0ZUFtYmllbnRSaW5ncyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5yaW5nSW1nKSByZXR1cm47XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHRoaXMud2lkdGggKiAwLjUsIHRoaXMuaGVpZ2h0ICogMC41Mik7XG4gICAgY3R4LnJvdGF0ZSgtdGhpcy50aW1lICogMC4wNCk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMC4xMjtcbiAgICBjb25zdCBzaXplID0gTWF0aC5taW4odGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC44MjtcbiAgICBjdHguZHJhd0ltYWdlKHRoaXMucmluZ0ltZywgLXNpemUgKiAwLjUsIC1zaXplICogMC41LCBzaXplLCBzaXplKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3Rhck5vZGUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgICBjb2xvcjogc3RyaW5nLFxuICAgIGdsb3c6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgaWYgKGdsb3cpIHtcbiAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoeCwgeSwgMCwgeCwgeSwgcmFkaXVzICogMy4yKTtcbiAgICAgIGcuYWRkQ29sb3JTdG9wKDAsIGNvbG9yKTtcbiAgICAgIGcuYWRkQ29sb3JTdG9wKDAuMzUsICdyZ2JhKDIyOSwgMTg0LCA3NSwgMC4zNSknKTtcbiAgICAgIGcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIyOSwgMTg0LCA3NSwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4LCB5LCByYWRpdXMgKiAzLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gNC1wb2ludCBjcmlzcCBzdGFyIGRpYW1vbmRcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGNEVGRTYnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHgsIHkgLSByYWRpdXMgKiAxLjM1KTtcbiAgICBjdHgubGluZVRvKHggKyByYWRpdXMgKiAwLjQyLCB5IC0gcmFkaXVzICogMC40Mik7XG4gICAgY3R4LmxpbmVUbyh4ICsgcmFkaXVzICogMS4zNSwgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgcmFkaXVzICogMC40MiwgeSArIHJhZGl1cyAqIDAuNDIpO1xuICAgIGN0eC5saW5lVG8oeCwgeSArIHJhZGl1cyAqIDEuMzUpO1xuICAgIGN0eC5saW5lVG8oeCAtIHJhZGl1cyAqIDAuNDIsIHkgKyByYWRpdXMgKiAwLjQyKTtcbiAgICBjdHgubGluZVRvKHggLSByYWRpdXMgKiAxLjM1LCB5KTtcbiAgICBjdHgubGluZVRvKHggLSByYWRpdXMgKiAwLjQyLCB5IC0gcmFkaXVzICogMC40Mik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoeCwgeSwgcmFkaXVzICogMC41NSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JlYW1BbmltcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJlYW1Bbmltcykge1xuICAgICAgY29uc3QgZWFzZSA9IDEgLSBNYXRoLnBvdygxIC0gYi5wcm9ncmVzcywgMyk7XG4gICAgICBjb25zdCBjdXJYID0gYi5mcm9tWCArIChiLnRvWCAtIGIuZnJvbVgpICogZWFzZTtcbiAgICAgIGNvbnN0IGN1clkgPSBiLmZyb21ZICsgKGIudG9ZIC0gYi5mcm9tWSkgKiBlYXNlO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGIuY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IGIuY29sb3I7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDE2O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhiLmZyb21YLCBiLmZyb21ZKTtcbiAgICAgIGN0eC5saW5lVG8oY3VyWCwgY3VyWSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB0aGlzLmRyYXdTdGFyTm9kZShjdHgsIGN1clgsIGN1clksIDYsICcjRkZGM0M0JywgdHJ1ZSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JpbmdzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucmluZ3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gMSAtIHIubGlmZSAvIHIubWF4TGlmZTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYSAqIDAuODU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSByLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHIubGluZVdpZHRoO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhyLngsIHIueSwgci5yYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGFydGljbGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICAgIGlmIChwLnNwYXJrbGUpIHtcbiAgICAgICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICAgIGN0eC5yb3RhdGUodGhpcy50aW1lICogNCArIHAuc2l6ZSk7XG4gICAgICAgIGN0eC5maWxsUmVjdCgtcC5zaXplICogMC41LCAtcC5zaXplICogMC41LCBwLnNpemUsIHAuc2l6ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocC54LCBwLnksIHAuc2l6ZSAqIGFscGhhLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IGRlbGV0ZVN0YXRlLCBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgQ0hBUFRFUl9NQVAsIEVYQ0VSUFRTLCBXT1JEX01BUCB9IGZyb20gJy4vZGF0YS9sZXhpY29uJztcbmltcG9ydCB0eXBlIHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNBVkVfS0VZID0gJ2xleGljb25fc3RhcmZvcmdlX3NhdmVfdjEnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgc2NvcmU6IDAsXG4gIHN0cmVhazogMCxcbiAgYmVzdFN0cmVhazogMCxcbiAgZm9yZ2VkSWRzOiBbXSxcbiAgZXhjYXZhdGVkSWRzOiBbXSxcbiAgY3VycmVudENoYXB0ZXJJZDogJ2xpZ2h0X2JlbGllZicsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IFZBTElEX0VYQ0FWQVRJT05fSURTID0gbmV3IFNldChFWENFUlBUUy5mbGF0TWFwKChleCkgPT4gZXgudGFyZ2V0cy5tYXAoKHQpID0+IHQuaWQpKSk7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4gfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCBmb3JnZWRJZHM6IFtdLCBleGNhdmF0ZWRJZHM6IFtdIH07XG4gIH1cblxuICBjb25zdCBmb3JnZWRJZHMgPSBBcnJheS5pc0FycmF5KHJhdy5mb3JnZWRJZHMpXG4gICAgPyByYXcuZm9yZ2VkSWRzLmZpbHRlcigoaWQpOiBpZCBpcyBzdHJpbmcgPT4gdHlwZW9mIGlkID09PSAnc3RyaW5nJyAmJiBXT1JEX01BUC5oYXMoaWQpKVxuICAgIDogW107XG4gIGNvbnN0IGV4Y2F2YXRlZElkcyA9IEFycmF5LmlzQXJyYXkocmF3LmV4Y2F2YXRlZElkcylcbiAgICA/IHJhdy5leGNhdmF0ZWRJZHMuZmlsdGVyKChpZCk6IGlkIGlzIHN0cmluZyA9PiB0eXBlb2YgaWQgPT09ICdzdHJpbmcnICYmIFZBTElEX0VYQ0FWQVRJT05fSURTLmhhcyhpZCkpXG4gICAgOiBbXTtcbiAgY29uc3QgY3VycmVudENoYXB0ZXJJZCA9XG4gICAgdHlwZW9mIHJhdy5jdXJyZW50Q2hhcHRlcklkID09PSAnc3RyaW5nJyAmJiBDSEFQVEVSX01BUC5oYXMocmF3LmN1cnJlbnRDaGFwdGVySWQpXG4gICAgICA/IHJhdy5jdXJyZW50Q2hhcHRlcklkXG4gICAgICA6IERFRkFVTFRfU0FWRS5jdXJyZW50Q2hhcHRlcklkO1xuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBzY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5zY29yZSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhdy5zY29yZSEpKSA6IDAsXG4gICAgc3RyZWFrOiBOdW1iZXIuaXNGaW5pdGUocmF3LnN0cmVhaykgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhdy5zdHJlYWshKSkgOiAwLFxuICAgIGJlc3RTdHJlYWs6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFN0cmVhaykgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhdy5iZXN0U3RyZWFrISkpIDogMCxcbiAgICBmb3JnZWRJZHM6IEFycmF5LmZyb20obmV3IFNldChmb3JnZWRJZHMpKSxcbiAgICBleGNhdmF0ZWRJZHM6IEFycmF5LmZyb20obmV3IFNldChleGNhdmF0ZWRJZHMpKSxcbiAgICBjdXJyZW50Q2hhcHRlcklkLFxuICAgIG11dGVkOiBCb29sZWFuKHJhdy5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0UHJvZ3Jlc3MoZGF0YTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgc2F2ZVN0YXRlKFNBVkVfS0VZLCBkYXRhKTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHJlc2V0UHJvZ3Jlc3MoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IGRlbGV0ZVN0YXRlKFNBVkVfS0VZKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGF0dGFjaEF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiAoe1xuICAgICAgW1NBVkVfS0VZXTogZ2V0U25hcHNob3QoKSxcbiAgICB9KSxcbiAgICB7IGludGVydmFsTXM6IDEyMDAwIH0sXG4gICk7XG59XG4iLCAiaW1wb3J0ICcuL3N0eWxlcy5jc3MnO1xuaW1wb3J0IHsgU3RhcmZvcmdlQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFN0YXJmaWVsZFJlbmRlcmVyIH0gZnJvbSAnLi9jYW52YXMvU3RhcmZpZWxkUmVuZGVyZXInO1xuaW1wb3J0IHtcbiAgQUZGSVhfTUFQLFxuICBDSEFQVEVSX01BUCxcbiAgQ0hBUFRFUlMsXG4gIEVYQ0VSUFRTLFxuICBnZXRXb3Jkc0ZvckNoYXB0ZXIsXG4gIFJPT1RfTUFQLFxuICBST09UUyxcbiAgV09SRF9NQVAsXG4gIFdPUkRTLFxufSBmcm9tICcuL2RhdGEvbGV4aWNvbic7XG5pbXBvcnQgeyBhdHRhY2hBdXRvU2F2ZSwgbG9hZFByb2dyZXNzLCBwZXJzaXN0UHJvZ3Jlc3MgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUgeyBFeGNlcnB0RW50cnksIEV4Y2VycHRXb3JkVGFyZ2V0LCBHYW1lTW9kZSwgR2FtZVNjcmVlbiwgU2F2ZURhdGEsIFdvcmRFbnRyeSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jbGFzcyBMZXhpY29uU3RhcmZvcmdlQXBwIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHJlbmRlcmVyOiBTdGFyZmllbGRSZW5kZXJlcjtcbiAgcHJpdmF0ZSBhdWRpbzogU3RhcmZvcmdlQXVkaW87XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIG1vZGU6IEdhbWVNb2RlID0gJ2ZvcmdlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0VHMgPSAwO1xuICBwcml2YXRlIHJhZklkID0gMDtcblxuICAvLyBQcm9ncmVzc2lvbiBzdGF0ZVxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIGZvcmdlZElkczogU2V0PHN0cmluZz4gPSBuZXcgU2V0KCk7XG4gIHByaXZhdGUgZXhjYXZhdGVkSWRzOiBTZXQ8c3RyaW5nPiA9IG5ldyBTZXQoKTtcbiAgcHJpdmF0ZSBjdXJyZW50Q2hhcHRlcklkID0gJ2xpZ2h0X2JlbGllZic7XG5cbiAgLy8gRm9yZ2UgYWN0aXZlIHN0YXRlXG4gIHByaXZhdGUgY3VycmVudFdvcmRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2xvdHRlZFJvb3RJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2xvdHRlZEFmZml4SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNob3dpbmdEaXNjb3ZlcnkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmdXNlVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIEV4Y2VycHQgYWN0aXZlIHN0YXRlXG4gIHByaXZhdGUgY3VycmVudEV4Y2VycHRJZDogc3RyaW5nID0gRVhDRVJQVFNbMF0uaWQ7XG4gIHByaXZhdGUgYWN0aXZlVGFyZ2V0SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJvb3RTdGVwU29sdmVkID0gZmFsc2U7XG5cbiAgLy8gRHJhZ2dpbmcgc3RhdGVcbiAgcHJpdmF0ZSBkcmFnU3RhdGU6IHtcbiAgICBraW5kOiAncm9vdCcgfCAnYWZmaXgnO1xuICAgIGlkOiBzdHJpbmc7XG4gICAgbGFiZWw6IHN0cmluZztcbiAgICBzdGFydFg6IG51bWJlcjtcbiAgICBzdGFydFk6IG51bWJlcjtcbiAgICBjdXJYOiBudW1iZXI7XG4gICAgY3VyWTogbnVtYmVyO1xuICAgIG1vdmVkOiBib29sZWFuO1xuICB9IHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBodWRSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb290JykhO1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBodWRQcm9ncmVzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcHJvZ3Jlc3MnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdmlld0ZvcmdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpZXctZm9yZ2UnKSE7XG4gIHByaXZhdGUgdmlld0F0bGFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpZXctYXRsYXMnKSE7XG4gIHByaXZhdGUgdmlld0V4Y2F2YXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpZXctZXhjYXZhdGUnKSE7XG5cbiAgcHJpdmF0ZSBmb3JnZUNoYXB0ZXJzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm9yZ2UtY2hhcHRlcnMnKSE7XG4gIHByaXZhdGUgZGVmUG9zRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVmLXBvcycpITtcbiAgcHJpdmF0ZSBkZWZDb3VudGVyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVmLWNvdW50ZXInKSE7XG4gIHByaXZhdGUgZGVmVGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlZi10ZXh0JykhO1xuICBwcml2YXRlIGNydWNpYmxlUGFuZWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcnVjaWJsZS1wYW5lbCcpITtcbiAgcHJpdmF0ZSBzbG90Um9vdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nsb3Qtcm9vdCcpITtcbiAgcHJpdmF0ZSBzbG90Um9vdFZhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nsb3Qtcm9vdC12YWwnKSE7XG4gIHByaXZhdGUgc2xvdFJvb3RHbG9zc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nsb3Qtcm9vdC1nbG9zcycpITtcbiAgcHJpdmF0ZSBzbG90QWZmaXhFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbG90LWFmZml4JykhO1xuICBwcml2YXRlIHNsb3RBZmZpeFZhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nsb3QtYWZmaXgtdmFsJykhO1xuICBwcml2YXRlIHNsb3RBZmZpeEdsb3NzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xvdC1hZmZpeC1nbG9zcycpITtcbiAgcHJpdmF0ZSBzaGFkb3dIaW50RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hhZG93LWhpbnQnKSE7XG4gIHByaXZhdGUgZGlzY292ZXJ5Q2FyZEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rpc2NvdmVyeS1jYXJkJykhO1xuICBwcml2YXRlIGRpc2NvdmVyeVdvcmRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjb3Zlcnktd29yZCcpITtcbiAgcHJpdmF0ZSBkaXNjb3ZlcnlGb3JtdWxhRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlzY292ZXJ5LWZvcm11bGEnKSE7XG4gIHByaXZhdGUgZGlzY292ZXJ5Tm90ZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rpc2NvdmVyeS1ub3RlJykhO1xuICBwcml2YXRlIGNoYXB0ZXJDb21wbGV0ZUNhcmRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFwdGVyLWNvbXBsZXRlLWNhcmQnKSE7XG4gIHByaXZhdGUgY2hhcHRlckNvbXBsZXRlVGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFwdGVyLWNvbXBsZXRlLXRpdGxlJykhO1xuICBwcml2YXRlIHRyYXlSb290c0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyYXktcm9vdHMnKSE7XG4gIHByaXZhdGUgdHJheUFmZml4ZXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmF5LWFmZml4ZXMnKSE7XG5cbiAgcHJpdmF0ZSBhdGxhc0ZpbHRlcnNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhdGxhcy1maWx0ZXJzJykhO1xuICBwcml2YXRlIGZvbGlvVGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb2xpby10aXRsZScpITtcbiAgcHJpdmF0ZSBmb2xpb01ldGFFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb2xpby1tZXRhJykhO1xuICBwcml2YXRlIGZvbGlvQm9keUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZvbGlvLWJvZHknKSE7XG4gIHByaXZhdGUgZm9saW9Db2duYXRlc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZvbGlvLWNvZ25hdGVzJykhO1xuICBwcml2YXRlIGZvbGlvQWN0aW9uc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZvbGlvLWFjdGlvbnMnKSE7XG5cbiAgcHJpdmF0ZSBleGNlcnB0VGFic0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V4Y2VycHQtdGFicycpITtcbiAgcHJpdmF0ZSBwYXNzYWdlRGlzY2lwbGluZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Bhc3NhZ2UtZGlzY2lwbGluZScpITtcbiAgcHJpdmF0ZSBwYXNzYWdlU291cmNlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFzc2FnZS1zb3VyY2UnKSE7XG4gIHByaXZhdGUgcGFzc2FnZVRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFzc2FnZS10aXRsZScpITtcbiAgcHJpdmF0ZSBwYXNzYWdlVGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Bhc3NhZ2UtdGV4dCcpITtcbiAgcHJpdmF0ZSBhbmFseXplcldvcmRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbmFseXplci13b3JkJykhO1xuICBwcml2YXRlIGFuYWx5emVyUHJvbXB0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5hbHl6ZXItcHJvbXB0JykhO1xuICBwcml2YXRlIGFuYWx5emVyU3RlcFJvb3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbmFseXplci1zdGVwLXJvb3QnKSE7XG4gIHByaXZhdGUgYW5hbHl6ZXJSb290Q2hvaWNlc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FuYWx5emVyLXJvb3QtY2hvaWNlcycpITtcbiAgcHJpdmF0ZSBhbmFseXplclN0ZXBNZWFuaW5nRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5hbHl6ZXItc3RlcC1tZWFuaW5nJykhO1xuICBwcml2YXRlIGFuYWx5emVyTWVhbmluZ0Nob2ljZXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbmFseXplci1tZWFuaW5nLWNob2ljZXMnKSE7XG4gIHByaXZhdGUgYW5hbHl6ZXJIaW50RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5hbHl6ZXItaGludCcpITtcbiAgcHJpdmF0ZSBhbmFseXplclJlc3VsdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FuYWx5emVyLXJlc3VsdCcpITtcblxuICBwcml2YXRlIGRyYWdHaG9zdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYWctZ2hvc3QnKSE7XG5cbiAgcHJpdmF0ZSB0b3RhbEV4Y2F2YXRpb25UYXJnZXRzID0gRVhDRVJQVFMucmVkdWNlKChzdW0sIGUpID0+IHN1bSArIGUudGFyZ2V0cy5sZW5ndGgsIDApO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJmaWVsZC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IFN0YXJmaWVsZFJlbmRlcmVyKHRoaXMuY2FudmFzKTtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IFN0YXJmb3JnZUF1ZGlvKGZhbHNlKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB2b2lkIHRoaXMuYm9vdHN0cmFwKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGb250cyBmYWxsYmFjayBzYWZlbHlcbiAgICB9XG5cbiAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRQcm9ncmVzcygpO1xuICAgIHRoaXMuc2NvcmUgPSBzYXZlZC5zY29yZTtcbiAgICB0aGlzLnN0cmVhayA9IHNhdmVkLnN0cmVhaztcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSBzYXZlZC5iZXN0U3RyZWFrO1xuICAgIHRoaXMuZm9yZ2VkSWRzID0gbmV3IFNldChzYXZlZC5mb3JnZWRJZHMpO1xuICAgIHRoaXMuZXhjYXZhdGVkSWRzID0gbmV3IFNldChzYXZlZC5leGNhdmF0ZWRJZHMpO1xuICAgIHRoaXMuY3VycmVudENoYXB0ZXJJZCA9IHNhdmVkLmN1cnJlbnRDaGFwdGVySWQ7XG4gICAgdGhpcy5hdWRpby5zZXRNdXRlZChzYXZlZC5tdXRlZCk7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG5cbiAgICB2b2lkIHRoaXMuYXVkaW8uaW5pdCgpO1xuXG4gICAgYXR0YWNoQXV0b1NhdmUoKCkgPT4gdGhpcy5idWlsZFNhdmVTbmFwc2hvdCgpKTtcblxuICAgIHRoaXMuc2VsZWN0Q2hhcHRlcih0aGlzLmN1cnJlbnRDaGFwdGVySWQsIGZhbHNlKTtcbiAgICB0aGlzLnJlbmRlckF0bGFzRmlsdGVycygpO1xuICAgIHRoaXMucmVuZGVyRXhjZXJwdFRhYnMoKTtcbiAgICB0aGlzLnN5bmNSZW5kZXJlclN0YXRlKCk7XG4gICAgdGhpcy51cGRhdGVIdWRTdGF0cygpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2F2ZVNuYXBzaG90KCk6IFNhdmVEYXRhIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIGZvcmdlZElkczogQXJyYXkuZnJvbSh0aGlzLmZvcmdlZElkcyksXG4gICAgICBleGNhdmF0ZWRJZHM6IEFycmF5LmZyb20odGhpcy5leGNhdmF0ZWRJZHMpLFxuICAgICAgY3VycmVudENoYXB0ZXJJZDogdGhpcy5jdXJyZW50Q2hhcHRlcklkLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHNhdmVOb3coKTogdm9pZCB7XG4gICAgdm9pZCBwZXJzaXN0UHJvZ3Jlc3ModGhpcy5idWlsZFNhdmVTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJlci5yZXNpemUoKTtcbiAgICAgIHRoaXMuc3luY0NydWNpYmxlQ2VudGVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IGUucHJldmVudERlZmF1bHQoKSk7XG5cbiAgICAvLyBTdGFydCBDVEFcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydEdhbWUoKSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIC8vIE1vZGUgdGFic1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcubW9kZS10YWInKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgbW9kZSA9IGJ0bi5kYXRhc2V0Lm1vZGUgYXMgR2FtZU1vZGUgfCB1bmRlZmluZWQ7XG4gICAgICAgIGlmIChtb2RlKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgICB0aGlzLnNldE1vZGUobW9kZSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gTXV0ZSBidXR0b25cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgICAgdGhpcy5zYXZlTm93KCk7XG4gICAgfSk7XG5cbiAgICAvLyBDcnVjaWJsZSBidXR0b25zICYgc2xvdCBjbGljay10by1jbGVhclxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xlYXItc2xvdHMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmNsZWFyU2xvdHMoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNraXAtdGVybScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuYWR2YW5jZVRvTmV4dFdvcmQodHJ1ZSk7XG4gICAgfSk7XG4gICAgdGhpcy5zbG90Um9vdEVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2xvdHRlZFJvb3RJZCkge1xuICAgICAgICB0aGlzLnNsb3R0ZWRSb290SWQgPSBudWxsO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMucmVuZGVyQ3J1Y2libGVTbG90cygpO1xuICAgICAgICB0aGlzLnJlbmRlck1vcnBoZW1lVHJheXMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLnNsb3RBZmZpeEVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2xvdHRlZEFmZml4SWQpIHtcbiAgICAgICAgdGhpcy5zbG90dGVkQWZmaXhJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgdGhpcy5yZW5kZXJDcnVjaWJsZVNsb3RzKCk7XG4gICAgICAgIHRoaXMucmVuZGVyTW9ycGhlbWVUcmF5cygpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gRGlzY292ZXJ5IGFjdGlvbnNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtdGVybScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuYWR2YW5jZVRvTmV4dFdvcmQoZmFsc2UpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmlldy1hdGxhcy1mcm9tLWZvcmdlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5yZW5kZXJlci5hdGxhc0ZpbHRlckNoYXB0ZXIgPSB0aGlzLmN1cnJlbnRDaGFwdGVySWQ7XG4gICAgICBpZiAodGhpcy5jdXJyZW50V29yZElkKSB7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuc2VsZWN0ZWRBdGxhc05vZGVJZCA9IHRoaXMuY3VycmVudFdvcmRJZDtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2V0TW9kZSgnYXRsYXMnKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdvLWV4Y2F2YXRlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgY29uc3QgY2hFeCA9IEVYQ0VSUFRTLmZpbmQoKGUpID0+IGUuY2hhcHRlcklkID09PSB0aGlzLmN1cnJlbnRDaGFwdGVySWQpO1xuICAgICAgaWYgKGNoRXgpIHRoaXMuY3VycmVudEV4Y2VycHRJZCA9IGNoRXguaWQ7XG4gICAgICB0aGlzLnNldE1vZGUoJ2V4Y2F2YXRlJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWNoYXB0ZXInKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICBjb25zdCBpZHggPSBDSEFQVEVSUy5maW5kSW5kZXgoKGMpID0+IGMuaWQgPT09IHRoaXMuY3VycmVudENoYXB0ZXJJZCk7XG4gICAgICBjb25zdCBuZXh0ID0gQ0hBUFRFUlNbKGlkeCArIDEpICUgQ0hBUFRFUlMubGVuZ3RoXTtcbiAgICAgIHRoaXMuc2VsZWN0Q2hhcHRlcihuZXh0LmlkLCB0cnVlKTtcbiAgICB9KTtcblxuICAgIC8vIEdsb2JhbCBwb2ludGVyIGhhbmRsZXJzIGZvciBkcmFnLWFuZC1kcm9wXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHRoaXMub25Qb2ludGVyTW92ZShlKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB0aGlzLm9uUG9pbnRlclVwKGUpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsICgpID0+IHRoaXMuY2FuY2VsRHJhZygpKTtcblxuICAgIC8vIEF0bGFzIGNhbnZhcyBpbnRlcmFjdGlvblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLm1vZGUgIT09ICdhdGxhcycgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3QgaGl0ID0gdGhpcy5yZW5kZXJlci5oaXRUZXN0QXRsYXMoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgdGhpcy5yZW5kZXJlci5ob3ZlcmVkQXRsYXNOb2RlSWQgPSBoaXQgPyBoaXQuaWQgOiBudWxsO1xuICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gaGl0ID8gJ3BvaW50ZXInIDogJ2RlZmF1bHQnO1xuICAgIH0pO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLm1vZGUgIT09ICdhdGxhcycgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3QgaGl0ID0gdGhpcy5yZW5kZXJlci5oaXRUZXN0QXRsYXMoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgaWYgKGhpdCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5zZWxlY3RlZEF0bGFzTm9kZUlkID0gaGl0LmlkO1xuICAgICAgICB0aGlzLnJlbmRlckF0bGFzRm9saW8oaGl0LnR5cGUsIGhpdC5pZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmIChlLmtleSA9PT0gJzEnKSB0aGlzLnNldE1vZGUoJ2ZvcmdlJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB0aGlzLnNldE1vZGUoJ2F0bGFzJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzMnKSB0aGlzLnNldE1vZGUoJ2V4Y2F2YXRlJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJ0VzY2FwZScgJiYgdGhpcy5tb2RlID09PSAnZm9yZ2UnKSB0aGlzLmNsZWFyU2xvdHMoKTtcbiAgICAgIGVsc2UgaWYgKChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSAmJiB0aGlzLm1vZGUgPT09ICdmb3JnZScgJiYgdGhpcy5zaG93aW5nRGlzY292ZXJ5KSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hZHZhbmNlVG9OZXh0V29yZChmYWxzZSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgICAgIHRoaXMuc2F2ZU5vdygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2V0TW9kZSgnZm9yZ2UnKTtcbiAgICB0aGlzLnN5bmNSZW5kZXJlclN0YXRlKCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHRoaXMuc3luY0NydWNpYmxlQ2VudGVyKCkpO1xuICB9XG5cbiAgcHVibGljIHNldE1vZGUobW9kZTogR2FtZU1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGUgPSBtb2RlO1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcubW9kZS10YWInKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBidG4uZGF0YXNldC5tb2RlID09PSBtb2RlKTtcbiAgICB9KTtcblxuICAgIHRoaXMudmlld0ZvcmdlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIG1vZGUgIT09ICdmb3JnZScpO1xuICAgIHRoaXMudmlld0F0bGFzLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIG1vZGUgIT09ICdhdGxhcycpO1xuICAgIHRoaXMudmlld0V4Y2F2YXRlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIG1vZGUgIT09ICdleGNhdmF0ZScpO1xuXG4gICAgaWYgKG1vZGUgPT09ICdmb3JnZScpIHtcbiAgICAgIHRoaXMucmVuZGVyRm9yZ2VWaWV3KCk7XG4gICAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy5zeW5jQ3J1Y2libGVDZW50ZXIoKSk7XG4gICAgfSBlbHNlIGlmIChtb2RlID09PSAnYXRsYXMnKSB7XG4gICAgICB0aGlzLnJlbmRlckF0bGFzRmlsdGVycygpO1xuICAgICAgaWYgKHRoaXMucmVuZGVyZXIuc2VsZWN0ZWRBdGxhc05vZGVJZCkge1xuICAgICAgICBjb25zdCBpc1Jvb3QgPSBST09UX01BUC5oYXModGhpcy5yZW5kZXJlci5zZWxlY3RlZEF0bGFzTm9kZUlkKTtcbiAgICAgICAgdGhpcy5yZW5kZXJBdGxhc0ZvbGlvKGlzUm9vdCA/ICdyb290JyA6ICd3b3JkJywgdGhpcy5yZW5kZXJlci5zZWxlY3RlZEF0bGFzTm9kZUlkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmVuZGVyQXRsYXNGb2xpbygncm9vdCcsIFJPT1RTWzBdLmlkKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICdleGNhdmF0ZScpIHtcbiAgICAgIHRoaXMucmVuZGVyRXhjZXJwdFRhYnMoKTtcbiAgICAgIHRoaXMucmVuZGVyQ3VycmVudEV4Y2VycHQoKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNSZW5kZXJlclN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0Q2hhcHRlcihjaGFwdGVySWQ6IHN0cmluZywgcGxheUZ4ID0gdHJ1ZSk6IHZvaWQge1xuICAgIGlmICghQ0hBUFRFUl9NQVAuaGFzKGNoYXB0ZXJJZCkpIHJldHVybjtcbiAgICB0aGlzLmN1cnJlbnRDaGFwdGVySWQgPSBjaGFwdGVySWQ7XG4gICAgdGhpcy5zaG93aW5nRGlzY292ZXJ5ID0gZmFsc2U7XG4gICAgdGhpcy5jbGVhclNsb3RzKGZhbHNlKTtcblxuICAgIGNvbnN0IGNoV29yZHMgPSBnZXRXb3Jkc0ZvckNoYXB0ZXIoY2hhcHRlcklkKTtcbiAgICBjb25zdCBuZXh0VW5mb3JnZWQgPSBjaFdvcmRzLmZpbmQoKHcpID0+ICF0aGlzLmZvcmdlZElkcy5oYXMody5pZCkpO1xuICAgIHRoaXMuY3VycmVudFdvcmRJZCA9IG5leHRVbmZvcmdlZCA/IG5leHRVbmZvcmdlZC5pZCA6IGNoV29yZHNbMF0/LmlkID8/IG51bGw7XG5cbiAgICBpZiAocGxheUZ4KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnNhdmVOb3coKTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJGb3JnZVZpZXcoKTtcbiAgICB0aGlzLnN5bmNSZW5kZXJlclN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZvcmdlVmlldygpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlckNoYXB0ZXJTdHJpcCgpO1xuICAgIGNvbnN0IGNoV29yZHMgPSBnZXRXb3Jkc0ZvckNoYXB0ZXIodGhpcy5jdXJyZW50Q2hhcHRlcklkKTtcbiAgICBjb25zdCBhbGxDaGFwdGVyRm9yZ2VkID0gY2hXb3Jkcy5ldmVyeSgodykgPT4gdGhpcy5mb3JnZWRJZHMuaGFzKHcuaWQpKTtcblxuICAgIGlmICghdGhpcy5jdXJyZW50V29yZElkIHx8ICFjaFdvcmRzLnNvbWUoKHcpID0+IHcuaWQgPT09IHRoaXMuY3VycmVudFdvcmRJZCkpIHtcbiAgICAgIGNvbnN0IG5leHQgPSBjaFdvcmRzLmZpbmQoKHcpID0+ICF0aGlzLmZvcmdlZElkcy5oYXMody5pZCkpID8/IGNoV29yZHNbMF07XG4gICAgICB0aGlzLmN1cnJlbnRXb3JkSWQgPSBuZXh0Py5pZCA/PyBudWxsO1xuICAgIH1cblxuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuY3VycmVudFdvcmRJZCA/IFdPUkRfTUFQLmdldCh0aGlzLmN1cnJlbnRXb3JkSWQpIDogbnVsbDtcbiAgICBjb25zdCBjaCA9IENIQVBURVJfTUFQLmdldCh0aGlzLmN1cnJlbnRDaGFwdGVySWQpITtcblxuICAgIGlmIChhbGxDaGFwdGVyRm9yZ2VkICYmICF0aGlzLnNob3dpbmdEaXNjb3ZlcnkpIHtcbiAgICAgIHRoaXMuZGVmUG9zRWwudGV4dENvbnRlbnQgPSBgQ0hBUFRFUiAke2NoLnJvbWFufWA7XG4gICAgICB0aGlzLmRlZkNvdW50ZXJFbC50ZXh0Q29udGVudCA9IGAke2NoV29yZHMubGVuZ3RofS8ke2NoV29yZHMubGVuZ3RofSBGT1JHRURgO1xuICAgICAgdGhpcy5kZWZUZXh0RWwudGV4dENvbnRlbnQgPSBgQWxsICR7Y2hXb3Jkcy5sZW5ndGh9IHRlcm1zIGluICR7Y2gudGl0bGV9IGhhdmUgYmVlbiBmb3JnZWQgaW50byB5b3VyIGNvbnN0ZWxsYXRpb24uYDtcbiAgICAgIHRoaXMuY3J1Y2libGVQYW5lbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5kaXNjb3ZlcnlDYXJkRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNoYXB0ZXJDb21wbGV0ZUNhcmRFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2hhcHRlckNvbXBsZXRlVGl0bGVFbC50ZXh0Q29udGVudCA9IGNoLnRpdGxlO1xuICAgIH0gZWxzZSBpZiAodGFyZ2V0KSB7XG4gICAgICBjb25zdCBpZHggPSBjaFdvcmRzLmZpbmRJbmRleCgodykgPT4gdy5pZCA9PT0gdGFyZ2V0LmlkKTtcbiAgICAgIHRoaXMuZGVmUG9zRWwudGV4dENvbnRlbnQgPSB0YXJnZXQucG9zO1xuICAgICAgdGhpcy5kZWZDb3VudGVyRWwudGV4dENvbnRlbnQgPSBgVEVSTSAke2lkeCArIDF9IE9GICR7Y2hXb3Jkcy5sZW5ndGh9YDtcbiAgICAgIHRoaXMuZGVmVGV4dEVsLnRleHRDb250ZW50ID0gdGFyZ2V0LmRlZmluaXRpb247XG5cbiAgICAgIHRoaXMuY2hhcHRlckNvbXBsZXRlQ2FyZEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jcnVjaWJsZVBhbmVsRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zaG93aW5nRGlzY292ZXJ5KTtcbiAgICAgIHRoaXMuZGlzY292ZXJ5Q2FyZEVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF0aGlzLnNob3dpbmdEaXNjb3ZlcnkpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyQ3J1Y2libGVTbG90cygpO1xuICAgIHRoaXMucmVuZGVyTW9ycGhlbWVUcmF5cygpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLnN5bmNDcnVjaWJsZUNlbnRlcigpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ2hhcHRlclN0cmlwKCk6IHZvaWQge1xuICAgIHRoaXMuZm9yZ2VDaGFwdGVyc0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgY2ggb2YgQ0hBUFRFUlMpIHtcbiAgICAgIGNvbnN0IGNoV29yZHMgPSBnZXRXb3Jkc0ZvckNoYXB0ZXIoY2guaWQpO1xuICAgICAgY29uc3QgZG9uZSA9IGNoV29yZHMuZmlsdGVyKCh3KSA9PiB0aGlzLmZvcmdlZElkcy5oYXMody5pZCkpLmxlbmd0aDtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgY2hhcHRlci1waWxsJHtjaC5pZCA9PT0gdGhpcy5jdXJyZW50Q2hhcHRlcklkID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPHNwYW4+JHtjaC5yb21hbn0uICR7Y2gudGl0bGV9PC9zcGFuPjxzcGFuIGNsYXNzPVwiY2gtY291bnRcIj4ke2RvbmV9LyR7Y2hXb3Jkcy5sZW5ndGh9PC9zcGFuPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zZWxlY3RDaGFwdGVyKGNoLmlkLCB0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5mb3JnZUNoYXB0ZXJzRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNydWNpYmxlU2xvdHMoKTogdm9pZCB7XG4gICAgY29uc3Qgcm9vdCA9IHRoaXMuc2xvdHRlZFJvb3RJZCA/IFJPT1RfTUFQLmdldCh0aGlzLnNsb3R0ZWRSb290SWQpIDogbnVsbDtcbiAgICBjb25zdCBhZmZpeCA9IHRoaXMuc2xvdHRlZEFmZml4SWQgPyBBRkZJWF9NQVAuZ2V0KHRoaXMuc2xvdHRlZEFmZml4SWQpIDogbnVsbDtcblxuICAgIHRoaXMuc2xvdFJvb3RFbC5jbGFzc0xpc3QudG9nZ2xlKCdmaWxsZWQnLCBCb29sZWFuKHJvb3QpKTtcbiAgICB0aGlzLnNsb3RSb290VmFsRWwudGV4dENvbnRlbnQgPSByb290ID8gcm9vdC5sYWJlbCA6ICdEcmFnIG9yIFRhcCBSb290JztcbiAgICB0aGlzLnNsb3RSb290R2xvc3NFbC50ZXh0Q29udGVudCA9IHJvb3QgPyByb290Lm1lYW5pbmcgOiAnTGF0aW4gLyBHcmVlayBjb3JlJztcblxuICAgIHRoaXMuc2xvdEFmZml4RWwuY2xhc3NMaXN0LnRvZ2dsZSgnZmlsbGVkJywgQm9vbGVhbihhZmZpeCkpO1xuICAgIHRoaXMuc2xvdEFmZml4VmFsRWwudGV4dENvbnRlbnQgPSBhZmZpeCA/IGFmZml4LnNob3J0VGFnIDogJ0RyYWcgb3IgVGFwIEFmZml4JztcbiAgICB0aGlzLnNsb3RBZmZpeEdsb3NzRWwudGV4dENvbnRlbnQgPSBhZmZpeCA/IGFmZml4Lm1lYW5pbmcgOiAnTnVhbmNlIG1vZGlmaWVyJztcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTW9ycGhlbWVUcmF5cygpOiB2b2lkIHtcbiAgICBjb25zdCBjaCA9IENIQVBURVJfTUFQLmdldCh0aGlzLmN1cnJlbnRDaGFwdGVySWQpO1xuICAgIGlmICghY2gpIHJldHVybjtcblxuICAgIHRoaXMudHJheVJvb3RzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCByb290SWQgb2YgY2gucm9vdElkcykge1xuICAgICAgY29uc3Qgcm9vdCA9IFJPT1RfTUFQLmdldChyb290SWQpO1xuICAgICAgaWYgKCFyb290KSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBlbC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBlbC5jbGFzc05hbWUgPSBgbW9ycGhlbWUtbm9kZSByb290LW5vZGUke3RoaXMuc2xvdHRlZFJvb3RJZCA9PT0gcm9vdC5pZCA/ICcgc2VsZWN0ZWQnIDogJyd9YDtcbiAgICAgIGVsLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cIm5vZGUtdG9rZW5cIj4ke3Jvb3QubGFiZWx9PC9zcGFuPjxzcGFuIGNsYXNzPVwibm9kZS1tZWFuaW5nXCI+JHtyb290Lm1lYW5pbmd9PC9zcGFuPmA7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB0aGlzLmJlZ2luRHJhZyhlLCAncm9vdCcsIHJvb3QuaWQsIHJvb3QubGFiZWwpKTtcbiAgICAgIHRoaXMudHJheVJvb3RzRWwuYXBwZW5kQ2hpbGQoZWwpO1xuICAgIH1cblxuICAgIHRoaXMudHJheUFmZml4ZXNFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGFmZml4SWQgb2YgY2guYWZmaXhJZHMpIHtcbiAgICAgIGNvbnN0IGFmZml4ID0gQUZGSVhfTUFQLmdldChhZmZpeElkKTtcbiAgICAgIGlmICghYWZmaXgpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGVsLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGVsLmNsYXNzTmFtZSA9IGBtb3JwaGVtZS1ub2RlIGFmZml4LW5vZGUke3RoaXMuc2xvdHRlZEFmZml4SWQgPT09IGFmZml4LmlkID8gJyBzZWxlY3RlZCcgOiAnJ31gO1xuICAgICAgZWwuaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwibm9kZS10b2tlblwiPiR7YWZmaXguc2hvcnRUYWd9PC9zcGFuPjxzcGFuIGNsYXNzPVwibm9kZS1tZWFuaW5nXCI+JHthZmZpeC5tZWFuaW5nfTwvc3Bhbj5gO1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4gdGhpcy5iZWdpbkRyYWcoZSwgJ2FmZml4JywgYWZmaXguaWQsIGFmZml4LnNob3J0VGFnKSk7XG4gICAgICB0aGlzLnRyYXlBZmZpeGVzRWwuYXBwZW5kQ2hpbGQoZWwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmVnaW5EcmFnKGU6IFBvaW50ZXJFdmVudCwga2luZDogJ3Jvb3QnIHwgJ2FmZml4JywgaWQ6IHN0cmluZywgbGFiZWw6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNob3dpbmdEaXNjb3ZlcnkpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdwaWNrdXAnKTtcbiAgICB0aGlzLmRyYWdTdGF0ZSA9IHtcbiAgICAgIGtpbmQsXG4gICAgICBpZCxcbiAgICAgIGxhYmVsLFxuICAgICAgc3RhcnRYOiBlLmNsaWVudFgsXG4gICAgICBzdGFydFk6IGUuY2xpZW50WSxcbiAgICAgIGN1clg6IGUuY2xpZW50WCxcbiAgICAgIGN1clk6IGUuY2xpZW50WSxcbiAgICAgIG1vdmVkOiBmYWxzZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJNb3ZlKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnU3RhdGUpIHJldHVybjtcbiAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMuZHJhZ1N0YXRlLnN0YXJ0WDtcbiAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMuZHJhZ1N0YXRlLnN0YXJ0WTtcbiAgICBpZiAoIXRoaXMuZHJhZ1N0YXRlLm1vdmVkICYmIGR4ICogZHggKyBkeSAqIGR5ID4gMzYpIHtcbiAgICAgIHRoaXMuZHJhZ1N0YXRlLm1vdmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ0dob3N0RWwudGV4dENvbnRlbnQgPSB0aGlzLmRyYWdTdGF0ZS5sYWJlbDtcbiAgICAgIHRoaXMuZHJhZ0dob3N0RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuICAgIHRoaXMuZHJhZ1N0YXRlLmN1clggPSBlLmNsaWVudFg7XG4gICAgdGhpcy5kcmFnU3RhdGUuY3VyWSA9IGUuY2xpZW50WTtcblxuICAgIGlmICh0aGlzLmRyYWdTdGF0ZS5tb3ZlZCkge1xuICAgICAgdGhpcy5kcmFnR2hvc3RFbC5zdHlsZS5sZWZ0ID0gYCR7ZS5jbGllbnRYfXB4YDtcbiAgICAgIHRoaXMuZHJhZ0dob3N0RWwuc3R5bGUudG9wID0gYCR7ZS5jbGllbnRZfXB4YDtcbiAgICAgIHRoaXMucmVuZGVyZXIuZHJhZ1RldGhlciA9IHtcbiAgICAgICAgZnJvbVg6IHRoaXMuZHJhZ1N0YXRlLnN0YXJ0WCxcbiAgICAgICAgZnJvbVk6IHRoaXMuZHJhZ1N0YXRlLnN0YXJ0WSxcbiAgICAgICAgdG9YOiBlLmNsaWVudFgsXG4gICAgICAgIHRvWTogZS5jbGllbnRZLFxuICAgICAgICBjb2xvcjogdGhpcy5kcmFnU3RhdGUua2luZCA9PT0gJ3Jvb3QnID8gJyNGN0Q1N0UnIDogJyNEOTlCNTInLFxuICAgICAgfTtcblxuICAgICAgY29uc3QgdGFyZ2V0U2xvdCA9IHRoaXMuZHJhZ1N0YXRlLmtpbmQgPT09ICdyb290JyA/IHRoaXMuc2xvdFJvb3RFbCA6IHRoaXMuc2xvdEFmZml4RWw7XG4gICAgICBjb25zdCBpc092ZXIgPSB0aGlzLmlzUG9pbnRJbnNpZGVFbGVtZW50KGUuY2xpZW50WCwgZS5jbGllbnRZLCB0aGlzLmNydWNpYmxlUGFuZWxFbCk7XG4gICAgICB0YXJnZXRTbG90LmNsYXNzTGlzdC50b2dnbGUoJ2RyYWctb3ZlcicsIGlzT3Zlcik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJVcChlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZHJhZ1N0YXRlKSByZXR1cm47XG4gICAgY29uc3Qgc3RhdGUgPSB0aGlzLmRyYWdTdGF0ZTtcbiAgICB0aGlzLmNhbmNlbERyYWcoKTtcblxuICAgIC8vIEVpdGhlciBhIGNsZWFuIHRhcC9jbGljayBPUiBkcm9wcGVkIG92ZXIgdGhlIGNydWNpYmxlIHBhbmVsXG4gICAgY29uc3QgZHJvcHBlZE9uQ3J1Y2libGUgPSAhc3RhdGUubW92ZWQgfHwgdGhpcy5pc1BvaW50SW5zaWRlRWxlbWVudChlLmNsaWVudFgsIGUuY2xpZW50WSwgdGhpcy5jcnVjaWJsZVBhbmVsRWwpO1xuICAgIGlmIChkcm9wcGVkT25DcnVjaWJsZSkge1xuICAgICAgdGhpcy5zbG90TW9ycGhlbWUoc3RhdGUua2luZCwgc3RhdGUuaWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2FuY2VsRHJhZygpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdTdGF0ZSA9IG51bGw7XG4gICAgdGhpcy5kcmFnR2hvc3RFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlbmRlcmVyLmRyYWdUZXRoZXIgPSBudWxsO1xuICAgIHRoaXMuc2xvdFJvb3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnLW92ZXInKTtcbiAgICB0aGlzLnNsb3RBZmZpeEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWctb3ZlcicpO1xuICB9XG5cbiAgcHJpdmF0ZSBpc1BvaW50SW5zaWRlRWxlbWVudCh4OiBudW1iZXIsIHk6IG51bWJlciwgZWw6IEhUTUxFbGVtZW50KTogYm9vbGVhbiB7XG4gICAgY29uc3QgciA9IGVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHJldHVybiB4ID49IHIubGVmdCAtIDE4ICYmIHggPD0gci5yaWdodCArIDE4ICYmIHkgPj0gci50b3AgLSAxOCAmJiB5IDw9IHIuYm90dG9tICsgMTg7XG4gIH1cblxuICBwcml2YXRlIHNsb3RNb3JwaGVtZShraW5kOiAncm9vdCcgfCAnYWZmaXgnLCBpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2hvd2luZ0Rpc2NvdmVyeSkgcmV0dXJuO1xuICAgIHRoaXMuaGlkZVNoYWRvd0hpbnQoKTtcblxuICAgIGlmIChraW5kID09PSAncm9vdCcpIHtcbiAgICAgIHRoaXMuc2xvdHRlZFJvb3RJZCA9IGlkO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNsb3R0ZWRBZmZpeElkID0gaWQ7XG4gICAgfVxuICAgIHRoaXMuYXVkaW8ucGxheSgnc2xvdCcpO1xuICAgIHRoaXMucmVuZGVyQ3J1Y2libGVTbG90cygpO1xuICAgIHRoaXMucmVuZGVyTW9ycGhlbWVUcmF5cygpO1xuXG4gICAgaWYgKHRoaXMuc2xvdHRlZFJvb3RJZCAmJiB0aGlzLnNsb3R0ZWRBZmZpeElkKSB7XG4gICAgICBpZiAodGhpcy5mdXNlVGltZXIgIT09IG51bGwpIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5mdXNlVGltZXIpO1xuICAgICAgY29uc3QgcklkID0gdGhpcy5zbG90dGVkUm9vdElkO1xuICAgICAgY29uc3QgYUlkID0gdGhpcy5zbG90dGVkQWZmaXhJZDtcbiAgICAgIHRoaXMuZnVzZVRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICB0aGlzLmZ1c2VUaW1lciA9IG51bGw7XG4gICAgICAgIHRoaXMuYXR0ZW1wdEZ1c2UocklkLCBhSWQpO1xuICAgICAgfSwgMTcwKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgYXR0ZW1wdEZ1c2Uocm9vdElkOiBzdHJpbmcsIGFmZml4SWQ6IHN0cmluZyk6IHsgc3VjY2VzczogYm9vbGVhbjsgaGludD86IHN0cmluZyB9IHtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmN1cnJlbnRXb3JkSWQgPyBXT1JEX01BUC5nZXQodGhpcy5jdXJyZW50V29yZElkKSA6IG51bGw7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybiB7IHN1Y2Nlc3M6IGZhbHNlLCBoaW50OiAnTm8gYWN0aXZlIHRhcmdldCB0ZXJtLicgfTtcblxuICAgIGlmIChyb290SWQgPT09IHRhcmdldC5yb290SWQgJiYgYWZmaXhJZCA9PT0gdGFyZ2V0LmFmZml4SWQpIHtcbiAgICAgIC8vIFNVQ0NFU1MhXG4gICAgICBjb25zdCBhbHJlYWR5Rm9yZ2VkID0gdGhpcy5mb3JnZWRJZHMuaGFzKHRhcmdldC5pZCk7XG4gICAgICB0aGlzLmZvcmdlZElkcy5hZGQodGFyZ2V0LmlkKTtcbiAgICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgICB0aGlzLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKTtcbiAgICAgIGlmICghYWxyZWFkeUZvcmdlZCkge1xuICAgICAgICB0aGlzLnNjb3JlICs9IDEwMCArIE1hdGgubWluKDUwLCAodGhpcy5zdHJlYWsgLSAxKSAqIDEwKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5zaG93aW5nRGlzY292ZXJ5ID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnZm9yZ2Vfc3VjY2VzcycpO1xuICAgICAgdGhpcy5zeW5jQ3J1Y2libGVDZW50ZXIoKTtcbiAgICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlckdvbGRCdXJzdCh0aGlzLnJlbmRlcmVyLmNydWNpYmxlQ2VudGVyLngsIHRoaXMucmVuZGVyZXIuY3J1Y2libGVDZW50ZXIueSwgNDApO1xuICAgICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyQ29uc3RlbGxhdGlvblNuYXAodGFyZ2V0LmlkKTtcblxuICAgICAgdGhpcy5kaXNjb3ZlcnlXb3JkRWwudGV4dENvbnRlbnQgPSB0YXJnZXQud29yZDtcbiAgICAgIHRoaXMuZGlzY292ZXJ5Rm9ybXVsYUVsLnRleHRDb250ZW50ID0gdGFyZ2V0LmZvcm11bGE7XG4gICAgICB0aGlzLmRpc2NvdmVyeU5vdGVFbC50ZXh0Q29udGVudCA9IGAke3RhcmdldC5ldHltb2xvZ3lOb3RlfSBcdTIwMUMke3RhcmdldC5leGFtcGxlU2VudGVuY2V9XHUyMDFEYDtcblxuICAgICAgdGhpcy5jbGVhclNsb3RzKGZhbHNlKTtcbiAgICAgIHRoaXMudXBkYXRlSHVkU3RhdHMoKTtcbiAgICAgIHRoaXMuc3luY1JlbmRlcmVyU3RhdGUoKTtcbiAgICAgIHRoaXMucmVuZGVyRm9yZ2VWaWV3KCk7XG4gICAgICB0aGlzLnNhdmVOb3coKTtcblxuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxOCk7XG4gICAgICByZXR1cm4geyBzdWNjZXNzOiB0cnVlIH07XG4gICAgfVxuXG4gICAgLy8gTUlTVEFLRU4gRlVTSU9OIC0+IFN1YnRsZSBTaGFkb3cgSGludFxuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NoYWRvd19oaW50Jyk7XG4gICAgdGhpcy5zeW5jQ3J1Y2libGVDZW50ZXIoKTtcbiAgICB0aGlzLnJlbmRlcmVyLnRyaWdnZXJTaGFkb3dQdWxzZSh0aGlzLnJlbmRlcmVyLmNydWNpYmxlQ2VudGVyLngsIHRoaXMucmVuZGVyZXIuY3J1Y2libGVDZW50ZXIueSk7XG5cbiAgICBjb25zdCBjaG9zZW5Sb290ID0gUk9PVF9NQVAuZ2V0KHJvb3RJZCk7XG4gICAgY29uc3QgdGFyZ2V0Um9vdCA9IFJPT1RfTUFQLmdldCh0YXJnZXQucm9vdElkKTtcbiAgICBjb25zdCBjaG9zZW5BZmZpeCA9IEFGRklYX01BUC5nZXQoYWZmaXhJZCk7XG4gICAgY29uc3QgdGFyZ2V0QWZmaXggPSBBRkZJWF9NQVAuZ2V0KHRhcmdldC5hZmZpeElkKTtcblxuICAgIGxldCBoaW50ID0gJyc7XG4gICAgaWYgKHJvb3RJZCAhPT0gdGFyZ2V0LnJvb3RJZCAmJiBjaG9zZW5Sb290ICYmIHRhcmdldFJvb3QpIHtcbiAgICAgIGhpbnQgPSBgU2hhZG93IEhpbnQ6IFx1MjAxQyR7Y2hvc2VuUm9vdC5sYWJlbH1cdTIwMUQgbWVhbnMgXCIke2Nob3NlblJvb3QubWVhbmluZ31cIiwgd2hlcmVhcyB0aGlzIGRlZmluaXRpb24gY2VudGVycyBvbiBcIiR7dGFyZ2V0Um9vdC5tZWFuaW5nfVwiLmA7XG4gICAgICB0aGlzLnNoYWtlU2xvdCh0aGlzLnNsb3RSb290RWwpO1xuICAgICAgdGhpcy5zbG90dGVkUm9vdElkID0gbnVsbDtcbiAgICB9IGVsc2UgaWYgKGNob3NlbkFmZml4ICYmIHRhcmdldEFmZml4KSB7XG4gICAgICBoaW50ID0gYFNoYWRvdyBIaW50OiBZb3VyIHJvb3QgXHUyMDFDJHt0YXJnZXRSb290Py5sYWJlbH1cdTIwMUQgaXMgcmlnaHQhIEhvd2V2ZXIsIFx1MjAxQyR7Y2hvc2VuQWZmaXguc2hvcnRUYWd9XHUyMDFEIHNpZ25hbHMgXCIke2Nob3NlbkFmZml4Lm1lYW5pbmd9XCJcdTIwMTRsb29rIGZvciBhbiBhZmZpeCBleHByZXNzaW5nIFwiJHt0YXJnZXRBZmZpeC5tZWFuaW5nfVwiLmA7XG4gICAgICB0aGlzLnNoYWtlU2xvdCh0aGlzLnNsb3RBZmZpeEVsKTtcbiAgICAgIHRoaXMuc2xvdHRlZEFmZml4SWQgPSBudWxsO1xuICAgIH1cblxuICAgIHRoaXMuc2hvd1NoYWRvd0hpbnQoaGludCk7XG4gICAgdGhpcy5yZW5kZXJDcnVjaWJsZVNsb3RzKCk7XG4gICAgdGhpcy5yZW5kZXJNb3JwaGVtZVRyYXlzKCk7XG4gICAgcmV0dXJuIHsgc3VjY2VzczogZmFsc2UsIGhpbnQgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2hha2VTbG90KGVsOiBIVE1MRWxlbWVudCk6IHZvaWQge1xuICAgIGVsLmNsYXNzTGlzdC5yZW1vdmUoJ3NoYWtlJyk7XG4gICAgdm9pZCBlbC5vZmZzZXRXaWR0aDtcbiAgICBlbC5jbGFzc0xpc3QuYWRkKCdzaGFrZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93U2hhZG93SGludCh0ZXh0OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNoYWRvd0hpbnRFbC50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgdGhpcy5zaGFkb3dIaW50RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGhpZGVTaGFkb3dIaW50KCk6IHZvaWQge1xuICAgIHRoaXMuc2hhZG93SGludEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclNsb3RzKGhpZGVIaW50ID0gdHJ1ZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLmZ1c2VUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmZ1c2VUaW1lcik7XG4gICAgICB0aGlzLmZ1c2VUaW1lciA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuc2xvdHRlZFJvb3RJZCA9IG51bGw7XG4gICAgdGhpcy5zbG90dGVkQWZmaXhJZCA9IG51bGw7XG4gICAgaWYgKGhpZGVIaW50KSB0aGlzLmhpZGVTaGFkb3dIaW50KCk7XG4gICAgdGhpcy5yZW5kZXJDcnVjaWJsZVNsb3RzKCk7XG4gICAgdGhpcy5yZW5kZXJNb3JwaGVtZVRyYXlzKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUb05leHRXb3JkKGFsbG93V3JhcFRvRm9yZ2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zaG93aW5nRGlzY292ZXJ5ID0gZmFsc2U7XG4gICAgdGhpcy5jbGVhclNsb3RzKHRydWUpO1xuXG4gICAgY29uc3QgY2hXb3JkcyA9IGdldFdvcmRzRm9yQ2hhcHRlcih0aGlzLmN1cnJlbnRDaGFwdGVySWQpO1xuICAgIGNvbnN0IGN1cklkeCA9IGNoV29yZHMuZmluZEluZGV4KCh3KSA9PiB3LmlkID09PSB0aGlzLmN1cnJlbnRXb3JkSWQpO1xuXG4gICAgLy8gUHJlZmVyIG5leHQgdW5mb3JnZWQgd29yZCBpbiB0aGlzIGNoYXB0ZXJcbiAgICBmb3IgKGxldCBvZmZzZXQgPSAxOyBvZmZzZXQgPD0gY2hXb3Jkcy5sZW5ndGg7IG9mZnNldCsrKSB7XG4gICAgICBjb25zdCBjYW5kaWRhdGUgPSBjaFdvcmRzWyhjdXJJZHggKyBvZmZzZXQpICUgY2hXb3Jkcy5sZW5ndGhdO1xuICAgICAgaWYgKCF0aGlzLmZvcmdlZElkcy5oYXMoY2FuZGlkYXRlLmlkKSkge1xuICAgICAgICB0aGlzLmN1cnJlbnRXb3JkSWQgPSBjYW5kaWRhdGUuaWQ7XG4gICAgICAgIHRoaXMucmVuZGVyRm9yZ2VWaWV3KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoYWxsb3dXcmFwVG9Gb3JnZWQgJiYgY2hXb3Jkcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLmN1cnJlbnRXb3JkSWQgPSBjaFdvcmRzWyhjdXJJZHggKyAxKSAlIGNoV29yZHMubGVuZ3RoXS5pZDtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJGb3JnZVZpZXcoKTtcbiAgfVxuXG4gIC8qID09PT09PT09PT09PT09PT09PT09IENPTlNURUxMQVRJT04gQVRMQVMgPT09PT09PT09PT09PT09PT09PT0gKi9cbiAgcHJpdmF0ZSByZW5kZXJBdGxhc0ZpbHRlcnMoKTogdm9pZCB7XG4gICAgdGhpcy5hdGxhc0ZpbHRlcnNFbC5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBpdGVtczogQXJyYXk8eyBpZDogc3RyaW5nIHwgJ2FsbCc7IGxhYmVsOiBzdHJpbmcgfT4gPSBbXG4gICAgICB7IGlkOiAnYWxsJywgbGFiZWw6ICdBbGwgQ29uc3RlbGxhdGlvbnMnIH0sXG4gICAgICAuLi5DSEFQVEVSUy5tYXAoKGMpID0+ICh7IGlkOiBjLmlkLCBsYWJlbDogYCR7Yy5yb21hbn0uICR7Yy50aXRsZX1gIH0pKSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZW1zKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGNoYXB0ZXItcGlsbCR7dGhpcy5yZW5kZXJlci5hdGxhc0ZpbHRlckNoYXB0ZXIgPT09IGl0ZW0uaWQgPyAnIGFjdGl2ZScgOiAnJ31gO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gaXRlbS5sYWJlbDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICB0aGlzLnJlbmRlcmVyLmF0bGFzRmlsdGVyQ2hhcHRlciA9IGl0ZW0uaWQ7XG4gICAgICAgIHRoaXMucmVuZGVyQXRsYXNGaWx0ZXJzKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuYXRsYXNGaWx0ZXJzRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckF0bGFzRm9saW8odHlwZTogJ3Jvb3QnIHwgJ3dvcmQnLCBpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5mb2xpb0NvZ25hdGVzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5mb2xpb0FjdGlvbnNFbC5pbm5lckhUTUwgPSAnJztcblxuICAgIGlmICh0eXBlID09PSAncm9vdCcpIHtcbiAgICAgIGNvbnN0IHJvb3QgPSBST09UX01BUC5nZXQoaWQpO1xuICAgICAgaWYgKCFyb290KSByZXR1cm47XG4gICAgICBjb25zdCByZWxhdGVkID0gV09SRFMuZmlsdGVyKCh3KSA9PiB3LnJvb3RJZCA9PT0gcm9vdC5pZCB8fCB3LnNlY29uZGFyeVJvb3RJZCA9PT0gcm9vdC5pZCk7XG4gICAgICB0aGlzLmZvbGlvVGl0bGVFbC50ZXh0Q29udGVudCA9IGBSb290OiAke3Jvb3QubGFiZWwudG9VcHBlckNhc2UoKX1gO1xuICAgICAgdGhpcy5mb2xpb01ldGFFbC50ZXh0Q29udGVudCA9IGAke3Jvb3Qub3JpZ2lufSBcdTAwQjcgXCIke3Jvb3QubWVhbmluZ31cImA7XG4gICAgICB0aGlzLmZvbGlvQm9keUVsLnRleHRDb250ZW50ID0gYFRoaXMgc3RlbGxhciByb290IGFuY2hvcnMgJHtyZWxhdGVkLmxlbmd0aH0gYWNhZGVtaWMgY29nbmF0ZXMuIFNlbGVjdCBhIHdvcmQgc3RhciBiZWxvdyBvciBvbiB0aGUgY2hhcnQgdG8gZXhhbWluZSBpdHMgZm9ybWF0aW9uLmA7XG5cbiAgICAgIGZvciAoY29uc3QgdyBvZiByZWxhdGVkKSB7XG4gICAgICAgIGNvbnN0IGZvcmdlZCA9IHRoaXMuZm9yZ2VkSWRzLmhhcyh3LmlkKTtcbiAgICAgICAgY29uc3QgY2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBjaGlwLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgY2hpcC5jbGFzc05hbWUgPSBgY29nbmF0ZS1jaGlwJHtmb3JnZWQgPyAnJyA6ICcgbG9ja2VkJ31gO1xuICAgICAgICBjaGlwLnRleHRDb250ZW50ID0gZm9yZ2VkID8gYFx1MjcyNiAke3cud29yZH1gIDogJz8/Pyc7XG4gICAgICAgIGNoaXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICAgIHRoaXMucmVuZGVyZXIuc2VsZWN0ZWRBdGxhc05vZGVJZCA9IHcuaWQ7XG4gICAgICAgICAgdGhpcy5yZW5kZXJBdGxhc0ZvbGlvKCd3b3JkJywgdy5pZCk7XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmZvbGlvQ29nbmF0ZXNFbC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QganVtcEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAganVtcEJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBqdW1wQnRuLmNsYXNzTmFtZSA9ICdidG4tZ29sZC1zbSc7XG4gICAgICBqdW1wQnRuLnRleHRDb250ZW50ID0gJ0ZvcmdlIFRoaXMgRmFtaWx5IFx1MjE5Mic7XG4gICAgICBqdW1wQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNlbGVjdENoYXB0ZXIocm9vdC5jaGFwdGVySWQsIHRydWUpO1xuICAgICAgICB0aGlzLnNldE1vZGUoJ2ZvcmdlJyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZm9saW9BY3Rpb25zRWwuYXBwZW5kQ2hpbGQoanVtcEJ0bik7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHdvcmQgPSBXT1JEX01BUC5nZXQoaWQpO1xuICAgICAgaWYgKCF3b3JkKSByZXR1cm47XG4gICAgICBjb25zdCBmb3JnZWQgPSB0aGlzLmZvcmdlZElkcy5oYXMod29yZC5pZCk7XG4gICAgICBjb25zdCBjaCA9IENIQVBURVJfTUFQLmdldCh3b3JkLmNoYXB0ZXJJZCk7XG5cbiAgICAgIGlmIChmb3JnZWQpIHtcbiAgICAgICAgdGhpcy5mb2xpb1RpdGxlRWwudGV4dENvbnRlbnQgPSB3b3JkLndvcmQ7XG4gICAgICAgIHRoaXMuZm9saW9NZXRhRWwudGV4dENvbnRlbnQgPSBgJHt3b3JkLnBvc30gXHUwMEI3ICR7d29yZC5mb3JtdWxhfWA7XG4gICAgICAgIHRoaXMuZm9saW9Cb2R5RWwudGV4dENvbnRlbnQgPSBgJHt3b3JkLmRlZmluaXRpb259ICR7d29yZC5ldHltb2xvZ3lOb3RlfSBcdTIwMUMke3dvcmQuZXhhbXBsZVNlbnRlbmNlfVx1MjAxRGA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZvbGlvVGl0bGVFbC50ZXh0Q29udGVudCA9ICdVbmZvcmdlZCBTdGFyJztcbiAgICAgICAgdGhpcy5mb2xpb01ldGFFbC50ZXh0Q29udGVudCA9IGAke3dvcmQucG9zfSBcdTAwQjcgQ2hhcHRlciAke2NoPy5yb21hbiA/PyAnJ31gO1xuICAgICAgICB0aGlzLmZvbGlvQm9keUVsLnRleHRDb250ZW50ID0gYERlZmluaXRpb24gY2x1ZTogXCIke3dvcmQuZGVmaW5pdGlvbn1cIiBGb3JnZSB0aGlzIHRlcm0gaW4gJHtjaD8udGl0bGUgPz8gJ3RoZSBXb3JkIEZvcmdlJ30gdG8gaWxsdW1pbmF0ZSBpdHMgY29uc3RlbGxhdGlvbiBiZWFtLmA7XG4gICAgICAgIGNvbnN0IGp1bXBCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAganVtcEJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGp1bXBCdG4uY2xhc3NOYW1lID0gJ2J0bi1nb2xkLXNtJztcbiAgICAgICAganVtcEJ0bi50ZXh0Q29udGVudCA9ICdGb3JnZSBOb3cgXHUyMTkyJztcbiAgICAgICAganVtcEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLnNlbGVjdENoYXB0ZXIod29yZC5jaGFwdGVySWQsIHRydWUpO1xuICAgICAgICAgIHRoaXMuY3VycmVudFdvcmRJZCA9IHdvcmQuaWQ7XG4gICAgICAgICAgdGhpcy5zZXRNb2RlKCdmb3JnZScpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5mb2xpb0FjdGlvbnNFbC5hcHBlbmRDaGlsZChqdW1wQnRuKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvKiA9PT09PT09PT09PT09PT09PT09PSBFWENFUlBUIEVYQ0FWQVRJT04gPT09PT09PT09PT09PT09PT09PT0gKi9cbiAgcHJpdmF0ZSByZW5kZXJFeGNlcnB0VGFicygpOiB2b2lkIHtcbiAgICB0aGlzLmV4Y2VycHRUYWJzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBleCBvZiBFWENFUlBUUykge1xuICAgICAgY29uc3Qgc29sdmVkQ291bnQgPSBleC50YXJnZXRzLmZpbHRlcigodCkgPT4gdGhpcy5leGNhdmF0ZWRJZHMuaGFzKHQuaWQpKS5sZW5ndGg7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGNoYXB0ZXItcGlsbCR7ZXguaWQgPT09IHRoaXMuY3VycmVudEV4Y2VycHRJZCA/ICcgYWN0aXZlJyA6ICcnfWA7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuPiR7ZXgudGl0bGV9PC9zcGFuPjxzcGFuIGNsYXNzPVwiY2gtY291bnRcIj4ke3NvbHZlZENvdW50fS8ke2V4LnRhcmdldHMubGVuZ3RofTwvc3Bhbj5gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMuY3VycmVudEV4Y2VycHRJZCA9IGV4LmlkO1xuICAgICAgICB0aGlzLmFjdGl2ZVRhcmdldElkID0gbnVsbDtcbiAgICAgICAgdGhpcy5yb290U3RlcFNvbHZlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnJlbmRlckV4Y2VycHRUYWJzKCk7XG4gICAgICAgIHRoaXMucmVuZGVyQ3VycmVudEV4Y2VycHQoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5leGNlcnB0VGFic0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDdXJyZW50RXhjZXJwdCgpOiB2b2lkIHtcbiAgICBjb25zdCBleGNlcnB0OiBFeGNlcnB0RW50cnkgPSBFWENFUlBUUy5maW5kKChlKSA9PiBlLmlkID09PSB0aGlzLmN1cnJlbnRFeGNlcnB0SWQpID8/IEVYQ0VSUFRTWzBdO1xuICAgIHRoaXMucGFzc2FnZURpc2NpcGxpbmVFbC50ZXh0Q29udGVudCA9IGV4Y2VycHQuZGlzY2lwbGluZS50b1VwcGVyQ2FzZSgpO1xuICAgIHRoaXMucGFzc2FnZVNvdXJjZUVsLnRleHRDb250ZW50ID0gZXhjZXJwdC5zb3VyY2VMYWJlbDtcbiAgICB0aGlzLnBhc3NhZ2VUaXRsZUVsLnRleHRDb250ZW50ID0gZXhjZXJwdC50aXRsZTtcblxuICAgIC8vIFBhcnNlIFtbd29yZF1dIHRva2VucyBpbnRvIGludGVyYWN0aXZlIGhpZ2hsaWdodGVkIHNwYW5zXG4gICAgdGhpcy5wYXNzYWdlVGV4dEVsLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IHBhcnRzID0gZXhjZXJwdC50ZXh0LnNwbGl0KC8oXFxbXFxbW15cXF1dK1xcXVxcXSkvZyk7XG4gICAgZm9yIChjb25zdCBwYXJ0IG9mIHBhcnRzKSB7XG4gICAgICBjb25zdCBtYXRjaCA9IHBhcnQubWF0Y2goL15cXFtcXFsoLispXFxdXFxdJC8pO1xuICAgICAgaWYgKG1hdGNoKSB7XG4gICAgICAgIGNvbnN0IHdvcmRUZXh0ID0gbWF0Y2hbMV07XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IGV4Y2VycHQudGFyZ2V0cy5maW5kKCh0KSA9PiB0LndvcmQudG9Mb3dlckNhc2UoKSA9PT0gd29yZFRleHQudG9Mb3dlckNhc2UoKSk7XG4gICAgICAgIGlmICh0YXJnZXQpIHtcbiAgICAgICAgICBjb25zdCBzb2x2ZWQgPSB0aGlzLmV4Y2F2YXRlZElkcy5oYXModGFyZ2V0LmlkKTtcbiAgICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICAgIGJ0bi5jbGFzc05hbWUgPSBgZXhjZXJwdC13b3JkLWJ0biR7c29sdmVkID8gJyBzb2x2ZWQnIDogJyd9JHt0aGlzLmFjdGl2ZVRhcmdldElkID09PSB0YXJnZXQuaWQgPyAnIGFjdGl2ZScgOiAnJ31gO1xuICAgICAgICAgIGJ0bi50ZXh0Q29udGVudCA9IHNvbHZlZCA/IGAke3dvcmRUZXh0fSBcdTI3MjZgIDogd29yZFRleHQ7XG4gICAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICAgICAgdGhpcy5zZWxlY3RFeGNlcnB0VGFyZ2V0KHRhcmdldCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5wYXNzYWdlVGV4dEVsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMucGFzc2FnZVRleHRFbC5hcHBlbmRDaGlsZChkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShwYXJ0KSk7XG4gICAgfVxuXG4gICAgLy8gQXV0by1zZWxlY3QgZmlyc3QgdW5zb2x2ZWQgdGFyZ2V0IGlmIG5vbmUgc2VsZWN0ZWRcbiAgICBpZiAoIXRoaXMuYWN0aXZlVGFyZ2V0SWQgfHwgIWV4Y2VycHQudGFyZ2V0cy5zb21lKCh0KSA9PiB0LmlkID09PSB0aGlzLmFjdGl2ZVRhcmdldElkKSkge1xuICAgICAgY29uc3QgZmlyc3RVbnNvbHZlZCA9IGV4Y2VycHQudGFyZ2V0cy5maW5kKCh0KSA9PiAhdGhpcy5leGNhdmF0ZWRJZHMuaGFzKHQuaWQpKSA/PyBleGNlcnB0LnRhcmdldHNbMF07XG4gICAgICBpZiAoZmlyc3RVbnNvbHZlZCkge1xuICAgICAgICB0aGlzLnNlbGVjdEV4Y2VycHRUYXJnZXQoZmlyc3RVbnNvbHZlZCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGN1ciA9IGV4Y2VycHQudGFyZ2V0cy5maW5kKCh0KSA9PiB0LmlkID09PSB0aGlzLmFjdGl2ZVRhcmdldElkKTtcbiAgICAgIGlmIChjdXIpIHRoaXMucmVuZGVyQW5hbHl6ZXIoY3VyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdEV4Y2VycHRUYXJnZXQodGFyZ2V0OiBFeGNlcnB0V29yZFRhcmdldCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlVGFyZ2V0SWQgPSB0YXJnZXQuaWQ7XG4gICAgdGhpcy5yb290U3RlcFNvbHZlZCA9IHRoaXMuZXhjYXZhdGVkSWRzLmhhcyh0YXJnZXQuaWQpO1xuICAgIHRoaXMuYW5hbHl6ZXJIaW50RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZW5kZXJDdXJyZW50RXhjZXJwdEhpZ2hsaWdodCgpO1xuICAgIHRoaXMucmVuZGVyQW5hbHl6ZXIodGFyZ2V0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ3VycmVudEV4Y2VycHRIaWdobGlnaHQoKTogdm9pZCB7XG4gICAgY29uc3QgZXhjZXJwdCA9IEVYQ0VSUFRTLmZpbmQoKGUpID0+IGUuaWQgPT09IHRoaXMuY3VycmVudEV4Y2VycHRJZCk7XG4gICAgaWYgKCFleGNlcnB0KSByZXR1cm47XG4gICAgdGhpcy5wYXNzYWdlVGV4dEVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuZXhjZXJwdC13b3JkLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgY29uc3QgY2xlYW4gPSBidG4udGV4dENvbnRlbnQ/LnJlcGxhY2UoL1xccypcdTI3MjYkLywgJycpLnRyaW0oKS50b0xvd2VyQ2FzZSgpO1xuICAgICAgY29uc3QgdCA9IGV4Y2VycHQudGFyZ2V0cy5maW5kKChpdGVtKSA9PiBpdGVtLndvcmQudG9Mb3dlckNhc2UoKSA9PT0gY2xlYW4pO1xuICAgICAgaWYgKHQpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHQuaWQgPT09IHRoaXMuYWN0aXZlVGFyZ2V0SWQpO1xuICAgICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc29sdmVkJywgdGhpcy5leGNhdmF0ZWRJZHMuaGFzKHQuaWQpKTtcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gdGhpcy5leGNhdmF0ZWRJZHMuaGFzKHQuaWQpID8gYCR7dC53b3JkfSBcdTI3MjZgIDogdC53b3JkO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJBbmFseXplcih0YXJnZXQ6IEV4Y2VycHRXb3JkVGFyZ2V0KTogdm9pZCB7XG4gICAgY29uc3Qgc29sdmVkID0gdGhpcy5leGNhdmF0ZWRJZHMuaGFzKHRhcmdldC5pZCk7XG4gICAgdGhpcy5hbmFseXplcldvcmRFbC50ZXh0Q29udGVudCA9IHRhcmdldC53b3JkO1xuXG4gICAgaWYgKHNvbHZlZCkge1xuICAgICAgdGhpcy5hbmFseXplclByb21wdEVsLnRleHRDb250ZW50ID0gJ0V4Y2F2YXRpb24gY29tcGxldGUhIFRoaXMgYWNhZGVtaWMgdGVybSBpcyBpbGx1bWluYXRlZCBpbiB5b3VyIHNjaG9sYXJseSBhcmNoaXZlLic7XG4gICAgICB0aGlzLmFuYWx5emVyU3RlcFJvb3RFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYW5hbHl6ZXJTdGVwTWVhbmluZ0VsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5hbmFseXplckhpbnRFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYW5hbHl6ZXJSZXN1bHRFbC50ZXh0Q29udGVudCA9IGBcdTI3MjYgJHt0YXJnZXQuYnJlYWtkb3dufWA7XG4gICAgICB0aGlzLmFuYWx5emVyUmVzdWx0RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5hbmFseXplclJlc3VsdEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYW5hbHl6ZXJQcm9tcHRFbC50ZXh0Q29udGVudCA9ICdEaXNzZWN0IHRoZSBoaWdobGlnaHRlZCB3b3JkIGJ5IGlkZW50aWZ5aW5nIGl0cyBjbGFzc2ljYWwgcm9vdCwgdGhlbiBjaG9vc2UgaXRzIGNvbnRleHR1YWwgbWVhbmluZy4nO1xuXG4gICAgLy8gU3RlcCAxOiBSb290IENob2ljZXNcbiAgICB0aGlzLmFuYWx5emVyU3RlcFJvb3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmFuYWx5emVyUm9vdENob2ljZXNFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHJJZCBvZiB0YXJnZXQucm9vdENob2ljZXMpIHtcbiAgICAgIGNvbnN0IHJvb3QgPSBST09UX01BUC5nZXQocklkKTtcbiAgICAgIGlmICghcm9vdCkgY29udGludWU7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGNob2ljZS1idG4ke3RoaXMucm9vdFN0ZXBTb2x2ZWQgJiYgcklkID09PSB0YXJnZXQucm9vdElkID8gJyBjb3JyZWN0JyA6ICcnfWA7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBgJHtyb290LmxhYmVsfSBcdTIwMTQgXCIke3Jvb3QubWVhbmluZ31cImA7XG4gICAgICBidG4uZGlzYWJsZWQgPSB0aGlzLnJvb3RTdGVwU29sdmVkO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAocklkID09PSB0YXJnZXQucm9vdElkKSB7XG4gICAgICAgICAgdGhpcy5yb290U3RlcFNvbHZlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzbG90Jyk7XG4gICAgICAgICAgdGhpcy5hbmFseXplckhpbnRFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgICB0aGlzLnJlbmRlckFuYWx5emVyKHRhcmdldCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzaGFkb3dfaGludCcpO1xuICAgICAgICAgIHRoaXMuYW5hbHl6ZXJIaW50RWwudGV4dENvbnRlbnQgPSBgU2hhZG93IEhpbnQ6IExvb2sgY2xvc2VseSBpbnNpZGUgXHUyMDFDJHt0YXJnZXQud29yZH1cdTIwMUQgXHUyMDE0IFwiJHtyb290LmxhYmVsfVwiICgke3Jvb3QubWVhbmluZ30pIGlzIG5vdCB0aGUgY29yZSByb290IGhlcmUuYDtcbiAgICAgICAgICB0aGlzLmFuYWx5emVySGludEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHRoaXMuYW5hbHl6ZXJSb290Q2hvaWNlc0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgLy8gU3RlcCAyOiBDb250ZXh0dWFsIE1lYW5pbmdcbiAgICB0aGlzLmFuYWx5emVyU3RlcE1lYW5pbmdFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdGhpcy5yb290U3RlcFNvbHZlZCk7XG4gICAgaWYgKHRoaXMucm9vdFN0ZXBTb2x2ZWQpIHtcbiAgICAgIHRoaXMuYW5hbHl6ZXJNZWFuaW5nQ2hvaWNlc0VsLmlubmVySFRNTCA9ICcnO1xuICAgICAgdGFyZ2V0Lm1lYW5pbmdDaG9pY2VzLmZvckVhY2goKGNob2ljZSwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ2Nob2ljZS1idG4nO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBjaG9pY2U7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBpZiAoaWR4ID09PSB0YXJnZXQuY29ycmVjdE1lYW5pbmdJbmRleCkge1xuICAgICAgICAgICAgdGhpcy5leGNhdmF0ZWRJZHMuYWRkKHRhcmdldC5pZCk7XG4gICAgICAgICAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnZXhjYXZhdGVfdW5sb2NrJyk7XG4gICAgICAgICAgICB0aGlzLnJlbmRlcmVyLnRyaWdnZXJHb2xkQnVyc3Qod2luZG93LmlubmVyV2lkdGggKiAwLjUsIHdpbmRvdy5pbm5lckhlaWdodCAqIDAuNDUsIDM2KTtcbiAgICAgICAgICAgIHRoaXMudXBkYXRlSHVkU3RhdHMoKTtcbiAgICAgICAgICAgIHRoaXMucmVuZGVyRXhjZXJwdFRhYnMoKTtcbiAgICAgICAgICAgIHRoaXMucmVuZGVyQ3VycmVudEV4Y2VycHRIaWdobGlnaHQoKTtcbiAgICAgICAgICAgIHRoaXMucmVuZGVyQW5hbHl6ZXIodGFyZ2V0KTtcbiAgICAgICAgICAgIHRoaXMuc2F2ZU5vdygpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NoYWRvd19oaW50Jyk7XG4gICAgICAgICAgICBjb25zdCByb290ID0gUk9PVF9NQVAuZ2V0KHRhcmdldC5yb290SWQpO1xuICAgICAgICAgICAgdGhpcy5hbmFseXplckhpbnRFbC50ZXh0Q29udGVudCA9IGBTaGFkb3cgSGludDogUmVtZW1iZXIgdGhhdCBcIiR7cm9vdD8ubGFiZWx9XCIgbWVhbnMgXCIke3Jvb3Q/Lm1lYW5pbmd9XCIuIFJlLXJlYWQgdGhlIHN1cnJvdW5kaW5nIHNlbnRlbmNlIGZvciBjb250ZXh0IGNsdWVzLmA7XG4gICAgICAgICAgICB0aGlzLmFuYWx5emVySGludEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuYW5hbHl6ZXJNZWFuaW5nQ2hvaWNlc0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICAvKiA9PT09PT09PT09PT09PT09PT09PSBIVUQgJiBMT09QID09PT09PT09PT09PT09PT09PT09ICovXG4gIHByaXZhdGUgdXBkYXRlSHVkU3RhdHMoKTogdm9pZCB7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLmh1ZFByb2dyZXNzLnRleHRDb250ZW50ID0gYCR7dGhpcy5mb3JnZWRJZHMuc2l6ZX0vJHtXT1JEUy5sZW5ndGh9YDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMuYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdtdXRlZCcsIG11dGVkKTtcbiAgICB0aGlzLmJ0bk11dGUuc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBTdHJpbmcobXV0ZWQpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0NydWNpYmxlQ2VudGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNydWNpYmxlUGFuZWxFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAocmVjdC53aWR0aCA+IDAgJiYgcmVjdC5oZWlnaHQgPiAwKSB7XG4gICAgICB0aGlzLnJlbmRlcmVyLmNydWNpYmxlQ2VudGVyID0ge1xuICAgICAgICB4OiByZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41LFxuICAgICAgICB5OiByZWN0LnRvcCArIHJlY3QuaGVpZ2h0ICogMC41LFxuICAgICAgICByYWRpdXM6IE1hdGgubWluKHJlY3Qud2lkdGggKiAwLjI4LCAxMDgpLFxuICAgICAgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZW5kZXJlci5jcnVjaWJsZUNlbnRlciA9IHtcbiAgICAgICAgeDogd2luZG93LmlubmVyV2lkdGggKiAwLjUsXG4gICAgICAgIHk6IHdpbmRvdy5pbm5lckhlaWdodCAqIDAuNDgsXG4gICAgICAgIHJhZGl1czogOTYsXG4gICAgICB9O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY1JlbmRlcmVyU3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJlci5zY3JlZW4gPSB0aGlzLnNjcmVlbjtcbiAgICB0aGlzLnJlbmRlcmVyLm1vZGUgPSB0aGlzLm1vZGU7XG4gICAgdGhpcy5yZW5kZXJlci5jaGFwdGVySWQgPSB0aGlzLmN1cnJlbnRDaGFwdGVySWQ7XG4gICAgdGhpcy5yZW5kZXJlci5mb3JnZWRJZHMgPSB0aGlzLmZvcmdlZElkcztcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRMb29wKCk6IHZvaWQge1xuICAgIGNvbnN0IHRpY2sgPSAodHM6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmxhc3RUcykgdGhpcy5sYXN0VHMgPSB0cztcbiAgICAgIGNvbnN0IGR0ID0gKHRzIC0gdGhpcy5sYXN0VHMpIC8gMTAwMDtcbiAgICAgIHRoaXMubGFzdFRzID0gdHM7XG4gICAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMucmVuZGVyZXIudXBkYXRlKGR0KTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5yZW5kZXIoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzY3JlZW46IHNlbGYuc2NyZWVuLFxuICAgICAgICAgIG1vZGU6IHNlbGYubW9kZSxcbiAgICAgICAgICBzY29yZTogc2VsZi5zY29yZSxcbiAgICAgICAgICBsaXZlczogMyxcbiAgICAgICAgICBzdHJlYWs6IHNlbGYuc3RyZWFrLFxuICAgICAgICAgIGZvcmdlZENvdW50OiBzZWxmLmZvcmdlZElkcy5zaXplLFxuICAgICAgICAgIHRvdGFsV29yZHM6IFdPUkRTLmxlbmd0aCxcbiAgICAgICAgICBleGNhdmF0ZWRDb3VudDogc2VsZi5leGNhdmF0ZWRJZHMuc2l6ZSxcbiAgICAgICAgICB0b3RhbEV4Y2F2YXRpb25zOiBzZWxmLnRvdGFsRXhjYXZhdGlvblRhcmdldHMsXG4gICAgICAgICAgY2hhcHRlcklkOiBzZWxmLmN1cnJlbnRDaGFwdGVySWQsXG4gICAgICAgICAgY3VycmVudFRhcmdldFdvcmQ6IHNlbGYuY3VycmVudFdvcmRJZCxcbiAgICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICAgIHg6IE1hdGgucm91bmQoc2VsZi5yZW5kZXJlci5jcnVjaWJsZUNlbnRlci54KSxcbiAgICAgICAgICAgIHk6IE1hdGgucm91bmQoc2VsZi5yZW5kZXJlci5jcnVjaWJsZUNlbnRlci55KSxcbiAgICAgICAgICAgIHNsb3R0ZWRSb290OiBzZWxmLnNsb3R0ZWRSb290SWQsXG4gICAgICAgICAgICBzbG90dGVkQWZmaXg6IHNlbGYuc2xvdHRlZEFmZml4SWQsXG4gICAgICAgICAgfSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYucmVuZGVyZXIudXBkYXRlKGR0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLnJlbmRlcmVyLnJlbmRlcigpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgICAgc2VsZi5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICBzZXRNb2RlKG1vZGU6IEdhbWVNb2RlKSB7XG4gICAgICAgIHNlbGYuc2V0TW9kZShtb2RlKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RDaGFwdGVyKGNoYXB0ZXJJZDogc3RyaW5nKSB7XG4gICAgICAgIHNlbGYuc2VsZWN0Q2hhcHRlcihjaGFwdGVySWQsIGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBhdHRlbXB0RnVzZShyb290SWQ6IHN0cmluZywgYWZmaXhJZDogc3RyaW5nKSB7XG4gICAgICAgIHJldHVybiBzZWxmLmF0dGVtcHRGdXNlKHJvb3RJZCwgYWZmaXhJZCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxubmV3IExleGljb25TdGFyZm9yZ2VBcHAoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdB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
