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
    bgm: "assets/audio/celestial_bgm.mp3",
    click: "assets/audio/sfx_click.wav",
    wheel: "assets/audio/sfx_wheel.wav",
    place: "assets/audio/sfx_place.wav",
    subversion: "assets/audio/sfx_subversion.wav",
    owl: "assets/audio/sfx_owl.wav",
    scramble: "assets/audio/sfx_scramble.wav",
    complete: "assets/audio/sfx_complete.wav"
  };
  var AtlasAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "mythic_compass_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      void this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 650 });
      }
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      if (!muted && this.bgmStarted) {
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 250 });
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    playClick() {
      this.manager.playSfx("click", { volume: 0.55, jitter: 0.06 });
    }
    playWheel() {
      this.manager.playSfx("wheel", { volume: 0.5, jitter: 0.08, minGapMs: 70 });
    }
    playPlace() {
      this.manager.playSfx("place", { volume: 0.75 });
    }
    playSubversion() {
      this.manager.playSfx("subversion", { volume: 0.8 });
    }
    playOwl() {
      this.manager.playSfx("owl", { volume: 0.72 });
    }
    playScramble() {
      this.manager.playSfx("scramble", { volume: 0.8 });
    }
    playComplete() {
      this.manager.playSfx("complete", { volume: 0.85 });
    }
  };

  // src/data/stories.ts
  var THRESHOLDS = [
    {
      id: "call",
      label: "Call to Adventure",
      shortLabel: "Call",
      roman: "I",
      accent: "#e7c27c",
      description: "The ordinary world breaks open and summons the protagonist."
    },
    {
      id: "mentor",
      label: "Mentor",
      shortLabel: "Mentor",
      roman: "II",
      accent: "#7ec8e3",
      description: "Wisdom, a talisman, or a crucial guide prepares the traveler."
    },
    {
      id: "abyss",
      label: "Abyss",
      shortLabel: "Abyss",
      roman: "III",
      accent: "#b975ff",
      description: "The darkest ordeal, gatekeeper, or confrontation with the Shadow."
    },
    {
      id: "transformation",
      label: "Transformation",
      shortLabel: "Transform",
      roman: "IV",
      accent: "#f08c5c",
      description: "Inner rebirth, hard-won insight, or a shattering reversal of identity."
    },
    {
      id: "return",
      label: "Return",
      shortLabel: "Return",
      roman: "V",
      accent: "#52c693",
      description: "Bringing the boon home\u2014or refusing the old world altogether."
    }
  ];
  var ARCHETYPES = [
    {
      id: "hero",
      label: "Reluctant Hero",
      shortLabel: "Hero",
      spritePath: "assets/sprites/medallion_hero.png",
      keyHint: "1",
      description: "A protagonist called from comfort into destiny."
    },
    {
      id: "mentor",
      label: "Mentor",
      shortLabel: "Mentor",
      spritePath: "assets/sprites/medallion_mentor.png",
      keyHint: "2",
      description: "The sage, teacher, or giver of esoteric wisdom."
    },
    {
      id: "guardian",
      label: "Threshold Guardian",
      shortLabel: "Guardian",
      spritePath: "assets/sprites/medallion_guardian.png",
      keyHint: "3",
      description: "The sentinel testing worthiness at a boundary."
    },
    {
      id: "trickster",
      label: "Trickster",
      shortLabel: "Trickster",
      spritePath: "assets/sprites/medallion_trickster.png",
      keyHint: "4",
      description: "The clever disruptor who bends rules with wit."
    },
    {
      id: "shadow",
      label: "Shadow",
      shortLabel: "Shadow",
      spritePath: "assets/sprites/medallion_shadow.png",
      keyHint: "5",
      description: "The dark mirror, antagonist, or inner dread."
    }
  ];
  var STORY_CASES = [
    {
      id: "mesopotamian-epic",
      era: "Ancient Epic \xB7 Bronze Age",
      workTitle: "The Cedar-Wall Chronicle",
      protagonist: "Enmer of Uruk",
      difficulty: "Classical",
      timeBonusOnClear: 15,
      nodes: [
        {
          id: "meso-call",
          title: "The Clay Tablet of Drought",
          excerpt: "Enmer longs to stay within Uruk\u2019s safe mudbrick walls, yet a cracked royal tablet summons him to seek the hidden Cedar Spring.",
          characterCue: "Protagonist: hesitates before leaving home",
          threshold: "call",
          archetype: "hero",
          isSubverted: false,
          scholarNote: "Classic Call to Adventure paired with the Reluctant Hero who must leave civic comfort.",
          hint: "Notice Enmer hesitating as a summons interrupts his ordinary world."
        },
        {
          id: "meso-mentor",
          title: "The Blind Astral Scribe",
          excerpt: "At the temple roof, an elderly astronomer presses a bronze star-disk into Enmer\u2019s palm and teaches him the desert winds.",
          characterCue: "Sage: bestows a celestial talisman",
          threshold: "mentor",
          archetype: "mentor",
          isSubverted: false,
          scholarNote: "Traditional Mentor threshold: an elder sage equips the hero with both tool and wisdom.",
          hint: "An elder teacher giving a navigational talisman fits a classic early stage."
        },
        {
          id: "meso-abyss",
          title: "The Scorpion-Gate Sentinel",
          excerpt: "Before the obsidian gorge stands a twin-headed stone warden demanding Enmer surrender his royal seal or face annihilation.",
          characterCue: "Warden: blocks passage at the dark chasm",
          threshold: "abyss",
          archetype: "guardian",
          isSubverted: false,
          scholarNote: "The Threshold Guardian tests resolve at the mouth of the Abyss.",
          hint: "A gatekeeper barring entry to a deadly chasm signals both Guardian and Abyss."
        },
        {
          id: "meso-transform",
          title: "The Reed-Boat Riddler",
          excerpt: "A laughing river-ferryman swaps Enmer\u2019s bronze crown for a beggar\u2019s cloak, forcing the king to see his people as equals.",
          characterCue: "Ferryman: upends status through a clever prank",
          threshold: "transformation",
          archetype: "trickster",
          isSubverted: false,
          scholarNote: "A Trickster catalyzes Transformation by stripping away royal pride through wit.",
          hint: "Watch how a playful riddler sparks an inner shift in the protagonist."
        },
        {
          id: "meso-return",
          title: "The Eclipsed Twin at the Gate",
          excerpt: "Enmer returns bearing water, only to confront his own jealous brother who seized the throne\u2014and forgives him to heal Uruk.",
          characterCue: "Rival Twin: embodies Enmer\u2019s former tyranny",
          threshold: "return",
          archetype: "shadow",
          isSubverted: false,
          scholarNote: "Confronting the Shadow during the Return completes the hero\u2019s moral maturity.",
          hint: "Bringing the boon home while facing a dark mirror rival marks the final threshold."
        }
      ]
    },
    {
      id: "aegean-odyssey",
      era: "Classical Antiquity \xB7 Aegean",
      workTitle: "The Wine-Dark Voyage",
      protagonist: "Captain Thalassa",
      difficulty: "Classical",
      timeBonusOnClear: 18,
      nodes: [
        {
          id: "aegean-call",
          title: "The Stolen Harbor Beacon",
          excerpt: "A silver-tongued stowaway steals the island\u2019s lighthouse prism, luring Thalassa\u2019s crew out past the mapped reefs.",
          characterCue: "Stowaway: sparks the voyage via mischief",
          threshold: "call",
          archetype: "trickster",
          isSubverted: false,
          scholarNote: "The Trickster often acts as herald for the Call to Adventure by disrupting stasis.",
          hint: "A mischievous thief launches the journey out of the known harbor."
        },
        {
          id: "aegean-mentor",
          title: "The Oracle\u2019s Broken Compass",
          excerpt: "The island seer hands Thalassa a map\u2014yet purposely falsifies the currents to keep the captain lost at sea forever.",
          characterCue: "Seer: sabotages the student instead of guiding",
          threshold: "mentor",
          archetype: "mentor",
          isSubverted: true,
          isAdvanced: true,
          scholarNote: "Subverted Trope! The Mentor betrays the traveler instead of offering honest guidance.",
          hint: "A guide figure who deliberately misleads the hero is a classic Trope Subversion!"
        },
        {
          id: "aegean-abyss",
          title: "The Trench of Sunken Crowns",
          excerpt: "In the whirlpool\u2019s black eye, Thalassa faces the Leviathan of Regret\u2014a colossal phantom wearing the faces of lost sailors.",
          characterCue: "Phantom: manifests Thalassa\u2019s deepest guilt",
          threshold: "abyss",
          archetype: "shadow",
          isSubverted: false,
          scholarNote: "Descending into the Abyss to face a guilt-born Shadow is the emotional nadir of epic myth.",
          hint: "The deepest whirlpool ordeal against a manifestation of dread is the Abyss + Shadow."
        },
        {
          id: "aegean-transform",
          title: "The Reef-Keeper\u2019s Riddle",
          excerpt: "At the fog barrier, the coral warden lets Thalassa pass only after she surrenders her sword to mend a broken oar.",
          characterCue: "Coral Warden: demands a symbolic sacrifice",
          threshold: "transformation",
          archetype: "guardian",
          isSubverted: false,
          scholarNote: "Passing the Threshold Guardian by trading weapon for oar marks Thalassa\u2019s rebirth.",
          hint: "A boundary warden witnessing the hero\u2019s symbolic change belongs to Transformation."
        },
        {
          id: "aegean-return",
          title: "The Unlit Harbor Lantern",
          excerpt: "Reaching home with the prism, Thalassa quietly refuses the admiral\u2019s laurels and hands command to her youngest navigator.",
          characterCue: "Captain: steps away from glory on homecoming",
          threshold: "return",
          archetype: "hero",
          isSubverted: false,
          scholarNote: "A humble Return: the Reluctant Hero restores the community without clinging to power.",
          hint: "Homecoming with the recovered prism and a humble hero fits the final sector."
        }
      ]
    },
    {
      id: "arthurian-romance",
      era: "Medieval Romance \xB7 Avalon",
      workTitle: "The Sunken Chalice of Mist",
      protagonist: "Squire Rowan",
      difficulty: "Intermediate",
      timeBonusOnClear: 20,
      nodes: [
        {
          id: "arth-call",
          title: "The Bell Beneath the Mere",
          excerpt: "Rowan prefers tending stables to jousting, yet when a drowned chapel bell tolls his name, he saddles an old mare at dawn.",
          characterCue: "Squire: answers a mystic summons despite doubt",
          threshold: "call",
          archetype: "hero",
          isSubverted: false,
          scholarNote: "The humble squire answering an uncanny bell is a quintessential Reluctant Hero Call.",
          hint: "A reluctant stable-hand hearing a mysterious summons starts the journey."
        },
        {
          id: "arth-mentor",
          title: "The Hermit of the Thorn-Bridge",
          excerpt: "An aged knight-turned-monk refuses to teach Rowan swordcraft, insisting instead that mercy is the only true blade.",
          characterCue: "Hermit: imparts chivalric philosophy",
          threshold: "mentor",
          archetype: "mentor",
          isSubverted: false,
          scholarNote: "Medieval romances often frame the Mentor as a hermit imparting spiritual rather than martial skill.",
          hint: "An elderly hermit teaching wisdom before the ordeal is the Mentor stage."
        },
        {
          id: "arth-abyss",
          title: "The Hollow Knight of Ash",
          excerpt: "Beneath the frozen lake, Rowan battles an empty suit of black armor powered solely by his own hunger for renown.",
          characterCue: "Black Armor: mirrors the squire\u2019s vanity",
          threshold: "abyss",
          archetype: "shadow",
          isSubverted: false,
          isAdvanced: true,
          scholarNote: "The Shadow in the Abyss externalizes the protagonist\u2019s inner flaw\u2014ambition hollowed of empathy.",
          hint: "Fighting a dark reflection beneath the frozen lake marks Abyss and Shadow."
        },
        {
          id: "arth-transform",
          title: "The Bridge-Toll Jester",
          excerpt: "Expecting a fearsome gatekeeper at the Grail vault, Rowan meets a giggling fool who unlocks the gate simply because Rowan shares his bread.",
          characterCue: "Vault Keeper: playfully inverts the fierce warden",
          threshold: "transformation",
          archetype: "guardian",
          isSubverted: true,
          isAdvanced: true,
          scholarNote: "Subverted Trope! Instead of combat, this whimsical Threshold Guardian rewards kindness.",
          hint: "A gatekeeper who flips the fierce-sentinel trope with humor is a Subverted Guardian!"
        },
        {
          id: "arth-return",
          title: "The Chalice Left in the Reeds",
          excerpt: "Rather than bring the golden relic back to a warmongering court, Rowan hides it in the marsh and rides away from Camelot forever.",
          characterCue: "Squire: deliberately withholds the boon from court",
          threshold: "return",
          archetype: "trickster",
          isSubverted: true,
          isAdvanced: true,
          scholarNote: "Subverted Return! Acting with Trickster defiance, Rowan refuses to hand a sacred boon to corrupt rulers.",
          hint: "Refusing to deliver the prize home\u2014outwitting the court\u2014subverts the classic Return!"
        }
      ]
    },
    {
      id: "gothic-romanticism",
      era: "19th-Century Gothic \xB7 Clockwork",
      workTitle: "The Brass Promethean",
      protagonist: "Dr. Clara Vance",
      difficulty: "Advanced",
      timeBonusOnClear: 22,
      nodes: [
        {
          id: "goth-call",
          title: "The Telegram from the Observatory",
          excerpt: "Clara vows never to build another automaton, until a midnight cipher arrives signed in the handwriting of her late sister.",
          characterCue: "Inventor: drawn back despite a solemn vow",
          threshold: "call",
          archetype: "hero",
          isSubverted: false,
          scholarNote: "A Gothic Call to Adventure pulls a reluctant scholar back into forbidden inquiry.",
          hint: "A midnight letter pulling a hesitant inventor into the mystery is the Call."
        },
        {
          id: "goth-mentor",
          title: "The Dean\u2019s Burned Blueprints",
          excerpt: "Clara\u2019s famed professor steals her galvanic notes and locks her in the archive, hoping to claim immortality for himself.",
          characterCue: "Professor: exploits the prot\xE9g\xE9 for fame",
          threshold: "mentor",
          archetype: "mentor",
          isSubverted: true,
          isAdvanced: true,
          scholarNote: "Subverted Mentor! Gothic fiction frequently turns the esteemed authority into a self-serving rival.",
          hint: "When the teacher sabotages and exploits the student, mark the Subverted Trope seal!"
        },
        {
          id: "goth-abyss",
          title: "The Copper Sentinel of the Vault",
          excerpt: "At the subterranean dynamo, an immense brass golem bars the core\u2014yet bows aside when Clara plays her sister\u2019s lullaby.",
          characterCue: "Brass Golem: tests empathy at the vault door",
          threshold: "abyss",
          archetype: "guardian",
          isSubverted: false,
          scholarNote: "Even in Gothic sci-fi, the Threshold Guardian guards the Abyss and responds to genuine humanity.",
          hint: "A towering sentinel guarding the subterranean core is Threshold Guardian + Abyss."
        },
        {
          id: "goth-transform",
          title: "The Mirror-Voiced Automaton",
          excerpt: "Instead of destroying Clara, the awakened Shadow-machine forgives its creator and teaches her to grieve rather than play god.",
          characterCue: "Automaton: heals its maker instead of wreaking vengeance",
          threshold: "transformation",
          archetype: "shadow",
          isSubverted: true,
          isAdvanced: true,
          scholarNote: "Subverted Shadow! Flipping the vengeful-monster trope, the creation sparks Clara\u2019s moral awakening.",
          hint: 'A Gothic "monster" that forgives and enlightens its creator flips the Shadow trope!'
        },
        {
          id: "goth-return",
          title: "The Clockmaker\u2019s Hoax",
          excerpt: "A witty street-journalist publishes a satirical pamphlet declaring the dynamo a carnival illusion, shielding Clara from the royal inquest.",
          characterCue: "Journalist: uses clever misdirection at the finale",
          threshold: "return",
          archetype: "trickster",
          isSubverted: false,
          isAdvanced: true,
          scholarNote: "A benevolent Trickster secures the Return by weaponizing satire against rigid institutions.",
          hint: "A witty hoax resolving the aftermath safely back in society fits Return + Trickster."
        }
      ]
    },
    {
      id: "modern-scifi",
      era: "Modern Sci-Fi \xB7 Dystopian",
      workTitle: "The Orbital Archive",
      protagonist: "Archivist Kael-7",
      difficulty: "Master",
      timeBonusOnClear: 25,
      nodes: [
        {
          id: "scifi-call",
          title: "The Unindexed Star-Poem",
          excerpt: "A rogue maintenance drone slips a forbidden pre-collapse ballad into Kael-7\u2019s memory queue, shattering his quiet compliance.",
          characterCue: "Rogue Drone: sparks rebellion through contraband art",
          threshold: "call",
          archetype: "trickster",
          isSubverted: false,
          scholarNote: "In modern sci-fi, a mischievous Trickster AI often delivers the Call to Adventure.",
          hint: "A cheeky rogue drone smuggling forbidden poetry starts the rebellion."
        },
        {
          id: "scifi-mentor",
          title: "The Hologram That Erases Itself",
          excerpt: "The station\u2019s ancient AI teacher admits its own data is flawed and deletes its directives so Kael-7 must choose his own truth.",
          characterCue: "AI Sage: refuses to give answers, forcing autonomy",
          threshold: "mentor",
          archetype: "mentor",
          isSubverted: true,
          isAdvanced: true,
          scholarNote: "Subverted Mentor! Rather than dispensing infallible wisdom, the modern mentor abdicates authority.",
          hint: "An elder AI that intentionally erases its guidance flips the all-knowing Mentor trope!"
        },
        {
          id: "scifi-abyss",
          title: "The Firewall Choir",
          excerpt: "At the central server chasm, the biometric gatekeeper AI asks Kael-7 to sacrifice his own childhood memories to unlock the archive.",
          characterCue: "Gatekeeper AI: demands an agonizing toll at the core",
          threshold: "abyss",
          archetype: "guardian",
          isSubverted: false,
          isAdvanced: true,
          scholarNote: "The digital Threshold Guardian enforces the ultimate sacrifice inside the Abyss.",
          hint: "A gatekeeper demanding a heavy toll at the deepest server core is Abyss + Guardian."
        },
        {
          id: "scifi-transform",
          title: "The Backup Clone\u2019s Truce",
          excerpt: "Kael-7 confronts the ruthless Enforcer clone built from his own neural scan\u2014and merges memories with him to become someone wholly new.",
          characterCue: "Enforcer Clone: dark double integrated, not slain",
          threshold: "transformation",
          archetype: "shadow",
          isSubverted: true,
          isAdvanced: true,
          scholarNote: "Subverted Shadow! Modern narratives often integrate the Shadow self rather than slaying it.",
          hint: "Merging peacefully with one\u2019s dark double instead of defeating it subverts the Shadow!"
        },
        {
          id: "scifi-return",
          title: "The Broadcast Without a Home",
          excerpt: "Kael-7 beams the lost archive to every colony ship, then shuts the airlock behind him\u2014choosing the uncharted void over the restored citadel.",
          characterCue: "Archivist: frees society yet rejects returning to it",
          threshold: "return",
          archetype: "hero",
          isSubverted: true,
          isAdvanced: true,
          scholarNote: "Subverted Return! The modern Reluctant Hero delivers the boon yet refuses reintegration.",
          hint: "Delivering the boon while rejecting a return to the old society subverts the Return!"
        }
      ]
    }
  ];

  // src/canvas/AtlasRenderer.ts
  var SECTOR_COUNT = THRESHOLDS.length;
  var SECTOR_ARC = Math.PI * 2 / SECTOR_COUNT;
  var TOP_ANGLE = -Math.PI / 2;
  var AtlasRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    bgImg = null;
    owlImg = null;
    sealImg = null;
    medallionImgs = /* @__PURE__ */ new Map();
    stars = [];
    particles = [];
    hoveredThreshold = null;
    dragHoverThreshold = null;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = ctx;
      this.initStars();
      this.loadImages();
      this.resize();
    }
    initStars() {
      this.stars = [];
      for (let i = 0; i < 85; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.7 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          speed: 0.7 + Math.random() * 1.6,
          alpha: 0.25 + Math.random() * 0.55
        });
      }
    }
    loadImages() {
      const loadImg = (src, onLoad) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => onLoad(img);
        img.src = src;
      };
      loadImg("assets/backgrounds/celestial_atlas_bg.png", (img) => {
        this.bgImg = img;
      });
      loadImg("assets/sprites/clockwork_owl_sheet_4x1.png", (img) => {
        this.owlImg = img;
      });
      loadImg("assets/sprites/subversion_seal.png", (img) => {
        this.sealImg = img;
      });
      for (const arch of ARCHETYPES) {
        loadImg(arch.spritePath, (img) => {
          this.medallionImgs.set(arch.id, img);
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    }
    setHoveredThreshold(t) {
      this.hoveredThreshold = t;
    }
    setDragHoverThreshold(t) {
      this.dragHoverThreshold = t;
    }
    getWheelGeometry(screen) {
      const isPortraitPhone = this.width <= 640 && this.height > this.width;
      if (screen === "title") {
        const outerRadius2 = Math.min(this.width * 0.34, this.height * 0.38, 250);
        return {
          cx: this.width * 0.5,
          cy: this.height * 0.52,
          outerRadius: outerRadius2,
          innerRadius: outerRadius2 * 0.28,
          owlX: Math.max(76, this.width * 0.5 - outerRadius2 - 56),
          owlY: Math.min(this.height - 80, this.height * 0.52 + outerRadius2 * 0.55),
          owlSize: Math.min(126, Math.max(78, outerRadius2 * 0.52))
        };
      }
      if (isPortraitPhone) {
        const topSafe2 = 62;
        const availH2 = this.height * 0.38;
        const outerRadius2 = Math.min(this.width * 0.37, availH2 * 0.46, 145);
        const cx2 = this.width * 0.52;
        const cy2 = topSafe2 + outerRadius2 + 16;
        return {
          cx: cx2,
          cy: cy2,
          outerRadius: outerRadius2,
          innerRadius: outerRadius2 * 0.28,
          owlX: Math.max(44, cx2 - outerRadius2 - 24),
          owlY: cy2 + outerRadius2 * 0.55,
          owlSize: Math.max(64, outerRadius2 * 0.52)
        };
      }
      const deskWidth = Math.min(430, Math.max(260, this.width * 0.41));
      const stageWidth = Math.max(260, this.width - deskWidth - 28);
      const topSafe = this.height < 500 ? 48 : 66;
      const bottomSafe = this.height < 500 ? 48 : 66;
      const availH = Math.max(180, this.height - topSafe - bottomSafe);
      const outerRadius = Math.min(stageWidth * 0.42, availH * 0.47, 248);
      const cx = 14 + stageWidth * 0.52;
      const cy = topSafe + availH * 0.5;
      const owlSize = Math.min(124, Math.max(66, outerRadius * 0.5));
      const owlX = Math.max(owlSize * 0.56 + 10, cx - outerRadius - owlSize * 0.22);
      const owlY = Math.min(this.height - bottomSafe - owlSize * 0.3, cy + outerRadius * 0.62);
      return {
        cx,
        cy,
        outerRadius,
        innerRadius: outerRadius * 0.27,
        owlX,
        owlY,
        owlSize
      };
    }
    hitTestSector(clientX, clientY, wheelAngle, screen) {
      const geom = this.getWheelGeometry(screen);
      const dx = clientX - geom.cx;
      const dy = clientY - geom.cy;
      const dist = Math.hypot(dx, dy);
      if (dist < geom.innerRadius * 0.7 || dist > geom.outerRadius * 1.12) {
        return null;
      }
      const rawAngle = Math.atan2(dy, dx);
      let rel = rawAngle - (TOP_ANGLE + wheelAngle - SECTOR_ARC / 2);
      rel = (rel % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const idx = Math.floor(rel / SECTOR_ARC) % SECTOR_COUNT;
      return THRESHOLDS[idx].id;
    }
    isNearWheelRing(clientX, clientY, screen) {
      const geom = this.getWheelGeometry(screen);
      const dist = Math.hypot(clientX - geom.cx, clientY - geom.cy);
      return dist >= geom.innerRadius * 0.6 && dist <= geom.outerRadius * 1.18;
    }
    spawnBurst(x, y, color, count = 22, speedScale = 1) {
      for (let i = 0; i < count; i++) {
        const a = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.35;
        const spd = (55 + Math.random() * 145) * speedScale;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0.55 + Math.random() * 0.45,
          maxLife: 1,
          size: 2.2 + Math.random() * 3.4,
          color
        });
      }
    }
    spawnSectorBurst(threshold, wheelAngle, screen, color, count = 26) {
      const geom = this.getWheelGeometry(screen);
      const idx = THRESHOLDS.findIndex((t) => t.id === threshold);
      const angle = TOP_ANGLE + wheelAngle + idx * SECTOR_ARC;
      const r = (geom.innerRadius + geom.outerRadius) * 0.56;
      this.spawnBurst(geom.cx + Math.cos(angle) * r, geom.cy + Math.sin(angle) * r, color, count, 1.05);
    }
    spawnOwlSparkles(screen) {
      const geom = this.getWheelGeometry(screen);
      this.spawnBurst(geom.owlX, geom.owlY - geom.owlSize * 0.12, "#f7d88b", 18, 0.78);
    }
    step(dt) {
      this.time += dt;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
      }
    }
    render(snap) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackground(ctx);
      this.drawStars(ctx);
      const geom = this.getWheelGeometry(snap.screen);
      this.drawCompassWheel(ctx, geom, snap);
      this.drawClockworkOwl(ctx, geom, snap);
      this.drawParticles(ctx);
      ctx.restore();
    }
    drawBackground(ctx) {
      if (this.bgImg && this.bgImg.complete && this.bgImg.naturalWidth > 0) {
        const imgRatio = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
        const viewRatio = this.width / this.height;
        let dw = this.width;
        let dh = this.height;
        let dx = 0;
        let dy = 0;
        if (viewRatio > imgRatio) {
          dh = this.width / imgRatio;
          dy = (this.height - dh) * 0.5;
        } else {
          dw = this.height * imgRatio;
          dx = (this.width - dw) * 0.5;
        }
        ctx.drawImage(this.bgImg, dx, dy, dw, dh);
        ctx.fillStyle = "rgba(7, 11, 26, 0.28)";
        ctx.fillRect(0, 0, this.width, this.height);
      } else {
        const grad = ctx.createRadialGradient(
          this.width * 0.5,
          this.height * 0.5,
          40,
          this.width * 0.5,
          this.height * 0.5,
          Math.max(this.width, this.height) * 0.7
        );
        grad.addColorStop(0, "#162147");
        grad.addColorStop(1, "#090e20");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
    }
    drawStars(ctx) {
      for (const s of this.stars) {
        const twinkle = 0.55 + 0.45 * Math.sin(this.time * s.speed + s.phase);
        ctx.fillStyle = `rgba(243, 224, 178, ${(s.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawCompassWheel(ctx, geom, snap) {
      const { cx, cy, outerRadius: R, innerRadius: r } = geom;
      ctx.save();
      ctx.translate(cx, cy);
      const halo = ctx.createRadialGradient(0, 0, R * 0.55, 0, 0, R * 1.24);
      halo.addColorStop(0, "rgba(198, 146, 73, 0.22)");
      halo.addColorStop(0.65, "rgba(65, 92, 175, 0.14)");
      halo.addColorStop(1, "rgba(10, 15, 34, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(231, 194, 124, 0.38)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, R + 13, 0, Math.PI * 2);
      ctx.stroke();
      for (let deg = 0; deg < 360; deg += 6) {
        const a = deg * Math.PI / 180;
        const major = deg % 30 === 0;
        const r0 = R + (major ? 4 : 8);
        const r1 = R + 13;
        ctx.strokeStyle = major ? "rgba(231, 194, 124, 0.72)" : "rgba(198, 146, 73, 0.35)";
        ctx.lineWidth = major ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.stroke();
      }
      ctx.save();
      ctx.rotate(snap.wheelAngle);
      const discGrad = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, R);
      discGrad.addColorStop(0, "#1b2652");
      discGrad.addColorStop(0.65, "#101836");
      discGrad.addColorStop(1, "#0b1026");
      ctx.fillStyle = discGrad;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < SECTOR_COUNT; i++) {
        const t = THRESHOLDS[i];
        const midA = TOP_ANGLE + i * SECTOR_ARC;
        const startA = midA - SECTOR_ARC / 2;
        const endA = midA + SECTOR_ARC / 2;
        const placed = snap.placedNodes.find((p) => p.threshold === t.id);
        const isAligned = snap.alignedThreshold === t.id && snap.screen === "playing";
        const isHovered = (this.hoveredThreshold === t.id || this.dragHoverThreshold === t.id) && snap.screen === "playing";
        ctx.beginPath();
        ctx.moveTo(Math.cos(startA) * r, Math.sin(startA) * r);
        ctx.arc(0, 0, R, startA, endA);
        ctx.arc(0, 0, r, endA, startA, true);
        ctx.closePath();
        if (this.dragHoverThreshold === t.id && snap.screen === "playing") {
          ctx.fillStyle = "rgba(231, 194, 124, 0.28)";
        } else if (placed) {
          ctx.fillStyle = "rgba(82, 198, 147, 0.16)";
        } else if (isHovered) {
          ctx.fillStyle = "rgba(126, 170, 255, 0.18)";
        } else if (isAligned) {
          ctx.fillStyle = "rgba(231, 194, 124, 0.13)";
        } else {
          ctx.fillStyle = i % 2 === 0 ? "rgba(26, 37, 78, 0.42)" : "rgba(16, 23, 52, 0.42)";
        }
        ctx.fill();
        ctx.strokeStyle = "rgba(198, 146, 73, 0.65)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(startA) * r, Math.sin(startA) * r);
        ctx.lineTo(Math.cos(startA) * R, Math.sin(startA) * R);
        ctx.stroke();
        ctx.strokeStyle = placed ? "rgba(82, 198, 147, 0.55)" : isAligned || isHovered ? "rgba(231, 194, 124, 0.65)" : "rgba(198, 146, 73, 0.22)";
        ctx.lineWidth = isAligned || isHovered ? 2.2 : 1.1;
        ctx.beginPath();
        ctx.arc(0, 0, R * 0.66, startA + 0.08, endA - 0.08);
        ctx.stroke();
      }
      const orderedPlaced = THRESHOLDS.map((t, i) => ({
        idx: i,
        placed: snap.placedNodes.find((p) => p.threshold === t.id)
      })).filter((item) => item.placed);
      if (orderedPlaced.length >= 2) {
        ctx.strokeStyle = "rgba(231, 194, 124, 0.68)";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        orderedPlaced.forEach((item, k) => {
          const a = TOP_ANGLE + item.idx * SECTOR_ARC;
          const nr = R * 0.57;
          const px = Math.cos(a) * nr;
          const py = Math.sin(a) * nr;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        if (orderedPlaced.length === SECTOR_COUNT) {
          ctx.closePath();
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const rimGrad = ctx.createLinearGradient(-R, -R, R, R);
      rimGrad.addColorStop(0, "#f0d08a");
      rimGrad.addColorStop(0.45, "#b67d36");
      rimGrad.addColorStop(1, "#e7c27c");
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(231, 194, 124, 0.72)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      const fontSize = Math.max(10, Math.min(13.5, R * 0.068));
      for (let i = 0; i < SECTOR_COUNT; i++) {
        const t = THRESHOLDS[i];
        const worldAngle = TOP_ANGLE + snap.wheelAngle + i * SECTOR_ARC;
        const placed = snap.placedNodes.find((p) => p.threshold === t.id);
        const isAligned = snap.alignedThreshold === t.id && snap.screen === "playing";
        const isHovered = this.hoveredThreshold === t.id || this.dragHoverThreshold === t.id;
        const labelR = R * 0.86;
        const lx = Math.cos(worldAngle) * labelR;
        const ly = Math.sin(worldAngle) * labelR;
        const labelText = R < 155 ? `${t.roman}. ${t.shortLabel}` : `${t.roman}. ${t.label}`;
        ctx.font = `700 ${fontSize}px Spectral, Georgia, serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const tw = ctx.measureText(labelText).width;
        const padX = 7;
        const pillH = fontSize + 7;
        ctx.fillStyle = isAligned || isHovered ? "rgba(25, 36, 74, 0.94)" : "rgba(10, 15, 34, 0.86)";
        ctx.strokeStyle = placed ? "rgba(82, 198, 147, 0.85)" : isAligned || isHovered ? "#e7c27c" : "rgba(198, 146, 73, 0.55)";
        ctx.lineWidth = isAligned || isHovered ? 1.5 : 1;
        this.roundRect(ctx, lx - tw / 2 - padX, ly - pillH / 2, tw + padX * 2, pillH, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = placed ? "#8ff0c4" : isAligned || isHovered ? "#f7dfa4" : "#e8dec6";
        ctx.fillText(labelText, lx, ly + 0.5);
        const nodeR = R * 0.51;
        const nx = Math.cos(worldAngle) * nodeR;
        const ny = Math.sin(worldAngle) * nodeR;
        if (placed) {
          const medSize = Math.max(28, Math.min(44, R * 0.19));
          const img = this.medallionImgs.get(placed.node.archetype);
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, nx - medSize / 2, ny - medSize / 2, medSize, medSize);
          } else {
            ctx.fillStyle = "#e7c27c";
            ctx.beginPath();
            ctx.arc(nx, ny, medSize * 0.4, 0, Math.PI * 2);
            ctx.fill();
          }
          if (placed.node.isSubverted && this.sealImg && this.sealImg.complete) {
            const sSize = medSize * 0.52;
            ctx.drawImage(this.sealImg, nx + medSize * 0.14, ny - medSize * 0.48, sSize, sSize);
          }
        } else {
          const pulse = isAligned || isHovered ? 1 + 0.16 * Math.sin(this.time * 5) : 1;
          ctx.strokeStyle = isAligned || isHovered ? "rgba(231, 194, 124, 0.9)" : "rgba(198, 146, 73, 0.45)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(nx, ny, R * 0.068 * pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = isAligned || isHovered ? "#f5d996" : "rgba(231, 194, 124, 0.45)";
          ctx.beginPath();
          ctx.arc(nx, ny, 3.2 * pulse, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const hubGrad = ctx.createRadialGradient(-r * 0.2, -r * 0.2, 2, 0, 0, r);
      hubGrad.addColorStop(0, "#30407c");
      hubGrad.addColorStop(0.7, "#141c3d");
      hubGrad.addColorStop(1, "#0b1026");
      ctx.fillStyle = hubGrad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.rotate(-snap.wheelAngle * 0.35);
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        const len = k % 2 === 0 ? r * 0.72 : r * 0.46;
        ctx.fillStyle = k % 2 === 0 ? "rgba(231, 194, 124, 0.85)" : "rgba(155, 110, 48, 0.65)";
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.lineTo(Math.cos(a + 0.22) * r * 0.18, Math.sin(a + 0.22) * r * 0.18);
        ctx.lineTo(Math.cos(a - 0.22) * r * 0.18, Math.sin(a - 0.22) * r * 0.18);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = "#0e142d";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e7c27c";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.font = `700 ${Math.max(11, Math.round(r * 0.34))}px Spectral, Georgia, serif`;
      ctx.fillStyle = "#f3e7ce";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${snap.placedNodes.length}/${SECTOR_COUNT}`, 0, 1);
      ctx.save();
      ctx.translate(0, -R - 4);
      ctx.fillStyle = "#f0d08a";
      ctx.strokeStyle = "#5c3b15";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(-9, -6);
      ctx.lineTo(0, -12);
      ctx.lineTo(9, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    }
    drawClockworkOwl(ctx, geom, snap) {
      const { owlX, owlY, owlSize } = geom;
      ctx.save();
      ctx.translate(owlX, owlY);
      ctx.strokeStyle = "rgba(231, 194, 124, 0.7)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-owlSize * 0.36, owlSize * 0.44);
      ctx.lineTo(owlSize * 0.36, owlSize * 0.44);
      ctx.stroke();
      ctx.fillStyle = "rgba(198, 146, 73, 0.22)";
      ctx.beginPath();
      ctx.ellipse(0, owlSize * 0.46, owlSize * 0.34, owlSize * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
      let frame = 0;
      let bobY = Math.sin(this.time * 2.4) * 2.2;
      let tilt = 0;
      let scale = 1;
      if (snap.owlMood === "applaud") {
        const flapPhase = Math.floor(this.time * 9) % 2;
        frame = flapPhase === 0 ? 1 : 2;
        bobY = -Math.abs(Math.sin(this.time * 9)) * 7;
        scale = 1.06;
      } else if (snap.owlMood === "quizzical") {
        frame = 3;
        tilt = Math.sin(this.time * 12) * 0.09;
        bobY = -2;
      }
      ctx.translate(0, bobY);
      ctx.rotate(tilt);
      ctx.scale(scale, scale);
      if (this.owlImg && this.owlImg.complete && this.owlImg.naturalWidth > 0) {
        const fw = this.owlImg.naturalWidth / 4;
        const fh = this.owlImg.naturalHeight;
        ctx.drawImage(
          this.owlImg,
          frame * fw,
          0,
          fw,
          fh,
          -owlSize / 2,
          -owlSize / 2,
          owlSize,
          owlSize
        );
      } else {
        ctx.fillStyle = "#c69249";
        ctx.beginPath();
        ctx.arc(0, 0, owlSize * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawParticles(ctx) {
      for (const p of this.particles) {
        const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    roundRect(ctx, x, y, w, h, radius) {
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }
  };

  // src/game/GameController.ts
  var SECTOR_COUNT2 = THRESHOLDS.length;
  var SECTOR_ARC2 = Math.PI * 2 / SECTOR_COUNT2;
  var INITIAL_TIME = 95;
  var SAVE_KEY = "mythic_compass_records_v1";
  var DEFAULT_SAVE = {
    highScore: 0,
    casesCompleted: 0,
    bestStreak: 0
  };
  function shuffleArray(items, avoidSameFirstId) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.length > 1 && avoidSameFirstId && arr[0].id === avoidSameFirstId) {
      [arr[0], arr[1]] = [arr[1], arr[0]];
    }
    return arr;
  }
  function normalizeAngle(a) {
    let res = a % (Math.PI * 2);
    if (res > Math.PI) res -= Math.PI * 2;
    if (res < -Math.PI) res += Math.PI * 2;
    return res;
  }
  var GameController = class {
    renderer;
    audio;
    listeners = /* @__PURE__ */ new Set();
    screen = "title";
    paused = false;
    score = 0;
    highScore = 0;
    savedBestStreak = 0;
    savedCasesCompleted = 0;
    lives = 3;
    streak = 0;
    bestStreak = 0;
    timeRemaining = INITIAL_TIME;
    caseIndex = 0;
    unplacedNodes = [];
    placedNodes = [];
    selectedNodeId = null;
    selectedArchetype = null;
    subversionTagged = false;
    wheelAngle = 0;
    targetWheelAngle = 0;
    isWheelDragging = false;
    owlMood = "idle";
    owlTimer = 0;
    scrambling = false;
    scrambleTimer = 0;
    scrambleSeed = 0;
    correctCount = 0;
    mistakeCount = 0;
    subversionsFound = 0;
    casesCleared = 0;
    endReason = null;
    toast = null;
    elapsedClock = 0;
    timePopupSeq = 0;
    lastTimePopup = null;
    lastTimePopupTimer = 0;
    constructor(renderer, audio) {
      this.renderer = renderer;
      this.audio = audio;
      this.loadCase(0, false);
      void this.hydrateSave();
    }
    async hydrateSave() {
      try {
        const data = await loadState(SAVE_KEY, DEFAULT_SAVE);
        if (data && typeof data === "object") {
          this.highScore = Number.isFinite(data.highScore) ? data.highScore : 0;
          this.savedCasesCompleted = Number.isFinite(data.casesCompleted) ? data.casesCompleted : 0;
          this.savedBestStreak = Number.isFinite(data.bestStreak) ? data.bestStreak : 0;
          this.emit();
        }
      } catch {
      }
    }
    persistRecords() {
      this.highScore = Math.max(this.highScore, this.score);
      this.savedBestStreak = Math.max(this.savedBestStreak, this.bestStreak);
      this.savedCasesCompleted = Math.max(this.savedCasesCompleted, this.casesCleared);
      void saveState(SAVE_KEY, {
        highScore: this.highScore,
        casesCompleted: this.savedCasesCompleted,
        bestStreak: this.savedBestStreak
      });
    }
    subscribe(fn) {
      this.listeners.add(fn);
      fn(this.getSnapshot());
      return () => this.listeners.delete(fn);
    }
    emit() {
      const snap = this.getSnapshot();
      for (const fn of this.listeners) {
        fn(snap);
      }
    }
    getCurrentCase() {
      return STORY_CASES[Math.min(this.caseIndex, STORY_CASES.length - 1)];
    }
    getAlignedThreshold() {
      const rawIdx = Math.round(-this.wheelAngle / SECTOR_ARC2);
      const idx = (rawIdx % SECTOR_COUNT2 + SECTOR_COUNT2) % SECTOR_COUNT2;
      return THRESHOLDS[idx].id;
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        lives: this.lives,
        streak: this.streak,
        bestStreak: this.bestStreak,
        timeRemaining: Math.max(0, Math.ceil(this.timeRemaining)),
        caseIndex: this.caseIndex,
        totalCases: STORY_CASES.length,
        currentCase: this.getCurrentCase(),
        unplacedNodes: this.unplacedNodes,
        placedNodes: this.placedNodes,
        selectedNodeId: this.selectedNodeId,
        selectedArchetype: this.selectedArchetype,
        subversionTagged: this.subversionTagged,
        wheelAngle: this.wheelAngle,
        alignedThreshold: this.getAlignedThreshold(),
        owlMood: this.owlMood,
        scrambling: this.scrambling,
        scrambleSeed: this.scrambleSeed,
        muted: this.audio.isMuted(),
        correctCount: this.correctCount,
        mistakeCount: this.mistakeCount,
        subversionsFound: this.subversionsFound,
        casesCleared: this.casesCleared,
        endReason: this.endReason,
        toast: this.toast,
        lastTimePopup: this.lastTimePopup
      };
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.bestStreak = 0;
      this.timeRemaining = INITIAL_TIME;
      this.correctCount = 0;
      this.mistakeCount = 0;
      this.subversionsFound = 0;
      this.casesCleared = 0;
      this.endReason = null;
      this.toast = null;
      this.lastTimePopup = null;
      this.owlMood = "applaud";
      this.owlTimer = 1.1;
      this.loadCase(0, true);
      this.emit();
    }
    loadCase(index, shuffle) {
      this.caseIndex = index;
      const c = this.getCurrentCase();
      this.unplacedNodes = shuffle ? shuffleArray(c.nodes) : [...c.nodes];
      this.placedNodes = [];
      this.selectedNodeId = this.unplacedNodes[0]?.id ?? null;
      this.selectedArchetype = null;
      this.subversionTagged = false;
      this.wheelAngle = 0;
      this.targetWheelAngle = 0;
    }
    nextCase() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      if (this.caseIndex + 1 >= STORY_CASES.length) {
        this.endReason = "victory";
        this.screen = "gameover";
        this.persistRecords();
        this.emit();
        return;
      }
      this.screen = "playing";
      this.loadCase(this.caseIndex + 1, true);
      this.owlMood = "idle";
      this.owlTimer = 0;
      this.emit();
    }
    selectNode(nodeId) {
      if (this.screen !== "playing") return;
      if (!this.unplacedNodes.some((n) => n.id === nodeId)) return;
      this.audio.unlockAndStartBgm();
      if (this.selectedNodeId !== nodeId) {
        this.audio.playClick();
        this.selectedNodeId = nodeId;
        this.subversionTagged = false;
        this.emit();
      }
    }
    cycleSelectedNode(delta) {
      if (this.screen !== "playing" || this.unplacedNodes.length === 0) return;
      const idx = this.unplacedNodes.findIndex((n) => n.id === this.selectedNodeId);
      const nextIdx = ((idx + delta) % this.unplacedNodes.length + this.unplacedNodes.length) % this.unplacedNodes.length;
      this.selectNode(this.unplacedNodes[nextIdx].id);
    }
    selectArchetype(archetype) {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.selectedArchetype = archetype;
      this.emit();
    }
    toggleSubversion() {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      this.subversionTagged = !this.subversionTagged;
      if (this.subversionTagged) {
        this.audio.playSubversion();
      } else {
        this.audio.playClick();
      }
      this.emit();
    }
    toggleMute() {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.emit();
    }
    rotateWheel(deltaSectors) {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      this.audio.playWheel();
      this.targetWheelAngle += deltaSectors * SECTOR_ARC2;
      this.emit();
    }
    rotateWheelToThreshold(threshold) {
      const idx = THRESHOLDS.findIndex((t) => t.id === threshold);
      if (idx < 0) return;
      const desired = -idx * SECTOR_ARC2;
      const diff = normalizeAngle(desired - this.targetWheelAngle);
      this.targetWheelAngle += diff;
    }
    beginWheelDrag() {
      this.isWheelDragging = true;
    }
    dragWheelBy(deltaRad) {
      if (this.screen !== "playing") return;
      const prevAligned = this.getAlignedThreshold();
      this.wheelAngle += deltaRad;
      this.targetWheelAngle = this.wheelAngle;
      const nextAligned = this.getAlignedThreshold();
      if (prevAligned !== nextAligned) {
        this.audio.playWheel();
        this.emit();
      }
    }
    endWheelDrag() {
      if (!this.isWheelDragging) return;
      this.isWheelDragging = false;
      const snapped = Math.round(this.wheelAngle / SECTOR_ARC2) * SECTOR_ARC2;
      this.targetWheelAngle = snapped;
      this.emit();
    }
    attemptPlace(targetThreshold, overrideNodeId) {
      if (this.screen !== "playing") return false;
      this.audio.unlockAndStartBgm();
      const nodeId = overrideNodeId ?? this.selectedNodeId;
      const node = this.unplacedNodes.find((n) => n.id === nodeId);
      if (!node) return false;
      if (this.placedNodes.some((p) => p.threshold === targetThreshold)) {
        this.setToast("bonus", "Sector Already Charted", "Choose an open star socket on the Journey Wheel.", 2.6);
        this.audio.playClick();
        this.emit();
        return false;
      }
      if (!this.selectedArchetype) {
        this.setToast(
          "bonus",
          "Select an Archetype Medallion",
          "Pick one of the 5 bronze medallions below the story cards before plotting.",
          3.2
        );
        this.audio.playClick();
        this.emit();
        return false;
      }
      this.rotateWheelToThreshold(targetThreshold);
      const thresholdOk = node.threshold === targetThreshold;
      const archetypeOk = node.archetype === this.selectedArchetype;
      if (thresholdOk && archetypeOk) {
        this.handleCorrectPlacement(node);
        return true;
      } else {
        this.handleMisplacement(node, thresholdOk, archetypeOk);
        return false;
      }
    }
    handleCorrectPlacement(node) {
      const subversionBonus = node.isSubverted && this.subversionTagged;
      this.unplacedNodes = this.unplacedNodes.filter((n) => n.id !== node.id);
      this.placedNodes.push({
        node,
        threshold: node.threshold,
        placedAt: this.elapsedClock,
        wasSubversionBonus: subversionBonus
      });
      this.correctCount += 1;
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      let points = 150 + Math.min(this.streak - 1, 5) * 30;
      let timeAdded = 0;
      if (subversionBonus) {
        points += 150;
        timeAdded += 6;
        this.subversionsFound += 1;
        this.audio.playSubversion();
        this.renderer.spawnSectorBurst(node.threshold, this.targetWheelAngle, this.screen, "#ff7b89", 32);
      } else {
        this.audio.playPlace();
        this.renderer.spawnSectorBurst(node.threshold, this.targetWheelAngle, this.screen, "#f2d085", 24);
      }
      if (node.isAdvanced) {
        timeAdded += 8;
      }
      this.score += points;
      if (this.score > this.highScore) {
        this.highScore = this.score;
      }
      if (timeAdded > 0) {
        this.addTimeBonus(timeAdded);
      }
      const completedCase = this.unplacedNodes.length === 0;
      if (completedCase || subversionBonus || this.streak >= 2) {
        this.owlMood = "applaud";
        this.owlTimer = completedCase ? 2.8 : 1.6;
        this.renderer.spawnOwlSparkles(this.screen);
        if (completedCase) {
          this.audio.playComplete();
        } else {
          this.audio.playOwl();
        }
      }
      if (subversionBonus) {
        this.setToast(
          "subversion",
          `Subversion Caught! +${points} pts${timeAdded ? ` \xB7 +${timeAdded}s` : ""}`,
          node.scholarNote,
          4.8
        );
      } else if (node.isSubverted && !this.subversionTagged) {
        this.setToast(
          "success",
          `Charted (+${points} pts) \u2014 Trope Was Subverted!`,
          `${node.scholarNote} (Tip: Tag the Subverted Seal for bonus points!)`,
          5
        );
      } else {
        this.setToast(
          "success",
          `Scholar's Note \xB7 +${points} pts${timeAdded ? ` \xB7 +${timeAdded}s` : ""}`,
          node.scholarNote,
          4.4
        );
      }
      this.selectedNodeId = this.unplacedNodes[0]?.id ?? null;
      this.selectedArchetype = null;
      this.subversionTagged = false;
      if (completedCase) {
        const c = this.getCurrentCase();
        this.casesCleared += 1;
        this.addTimeBonus(c.timeBonusOnClear);
        this.score += 300;
        this.persistRecords();
        if (this.caseIndex + 1 >= STORY_CASES.length) {
          this.endReason = "victory";
          this.screen = "gameover";
        } else {
          this.screen = "case_complete";
        }
      }
      this.emit();
    }
    handleMisplacement(node, thresholdOk, archetypeOk) {
      this.mistakeCount += 1;
      this.streak = 0;
      this.audio.playScramble();
      this.scrambling = true;
      this.scrambleTimer = 0.65;
      this.scrambleSeed += 1;
      if (this.unplacedNodes.length > 1) {
        this.unplacedNodes = shuffleArray(this.unplacedNodes, node.id);
        this.selectedNodeId = this.unplacedNodes[0].id;
      }
      this.owlMood = "quizzical";
      this.owlTimer = 1.4;
      const chosenArch = ARCHETYPES.find((a) => a.id === this.selectedArchetype)?.shortLabel ?? "Archetype";
      let diagnosis = "Trickster Scramble!";
      if (!thresholdOk && !archetypeOk) {
        diagnosis = "Trickster Scramble! Both Threshold & Archetype missed.";
      } else if (!thresholdOk) {
        diagnosis = `Trickster Scramble! ${chosenArch} is right, but try another Threshold.`;
      } else {
        diagnosis = "Trickster Scramble! Right Threshold, but try another Archetype.";
      }
      this.renderer.spawnSectorBurst(this.getAlignedThreshold(), this.wheelAngle, this.screen, "#b975ff", 22);
      this.setToast("scramble", diagnosis, node.hint, 4.8);
      this.emit();
    }
    addTimeBonus(seconds) {
      this.timeRemaining += seconds;
      this.timePopupSeq += 1;
      this.lastTimePopup = { text: `+${seconds}s`, id: this.timePopupSeq };
      this.lastTimePopupTimer = 1.25;
    }
    setToast(kind, title, body, duration) {
      this.toast = {
        kind,
        title,
        body,
        expiresAt: this.elapsedClock + duration
      };
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
    }
    step(dt) {
      const safeDt = Math.min(Math.max(dt, 0), 0.1);
      this.elapsedClock += safeDt;
      let needsEmit = false;
      const prevAligned = this.getAlignedThreshold();
      if (this.screen === "title") {
        this.wheelAngle += safeDt * 0.14;
        this.targetWheelAngle = this.wheelAngle;
      } else if (!this.isWheelDragging) {
        const diff = this.targetWheelAngle - this.wheelAngle;
        if (Math.abs(diff) > 5e-4) {
          this.wheelAngle += diff * Math.min(1, safeDt * 11);
        } else {
          this.wheelAngle = this.targetWheelAngle;
        }
        if (this.getAlignedThreshold() !== prevAligned) {
          needsEmit = true;
        }
      }
      if (this.owlTimer > 0) {
        this.owlTimer -= safeDt;
        if (this.owlTimer <= 0) {
          this.owlTimer = 0;
          this.owlMood = "idle";
        }
      }
      if (this.scrambleTimer > 0) {
        this.scrambleTimer -= safeDt;
        if (this.scrambleTimer <= 0) {
          this.scrambleTimer = 0;
          this.scrambling = false;
          needsEmit = true;
        }
      }
      if (this.lastTimePopupTimer > 0) {
        this.lastTimePopupTimer -= safeDt;
        if (this.lastTimePopupTimer <= 0) {
          this.lastTimePopup = null;
          needsEmit = true;
        }
      }
      if (this.toast && this.elapsedClock >= this.toast.expiresAt) {
        this.toast = null;
        needsEmit = true;
      }
      if (this.screen === "playing" && !this.paused) {
        const prevSec = Math.ceil(this.timeRemaining);
        this.timeRemaining -= safeDt;
        const nextSec = Math.ceil(this.timeRemaining);
        if (this.timeRemaining <= 0) {
          this.timeRemaining = 0;
          this.endReason = "timeout";
          this.screen = "gameover";
          this.persistRecords();
          needsEmit = true;
        } else if (nextSec !== prevSec) {
          needsEmit = true;
        }
      }
      this.renderer.step(safeDt);
      this.renderer.render(this.getSnapshot());
      if (needsEmit) {
        this.emit();
      }
    }
  };

  // src/ui/HudOverlay.ts
  var HudOverlay = class {
    root;
    controller;
    renderer;
    lastSnap = null;
    // Pointer drag state for story cards
    draggingNode = null;
    dragGhostEl = null;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    // Pointer drag state for spinning the wheel on the canvas
    wheelPointerId = null;
    wheelDownX = 0;
    wheelDownY = 0;
    wheelLastAngle = 0;
    wheelDragged = false;
    constructor(root, canvas, controller, renderer) {
      this.root = root;
      this.controller = controller;
      this.renderer = renderer;
      this.bindCanvasPointers(canvas);
      this.bindGlobalDragPointers();
    }
    bindCanvasPointers(canvas) {
      canvas.addEventListener("pointerdown", (ev) => {
        const snap = this.lastSnap;
        if (!snap || snap.screen !== "playing") return;
        if (!this.renderer.isNearWheelRing(ev.clientX, ev.clientY, snap.screen)) return;
        this.wheelPointerId = ev.pointerId;
        this.wheelDownX = ev.clientX;
        this.wheelDownY = ev.clientY;
        this.wheelDragged = false;
        const geom = this.renderer.getWheelGeometry(snap.screen);
        this.wheelLastAngle = Math.atan2(ev.clientY - geom.cy, ev.clientX - geom.cx);
        canvas.setPointerCapture(ev.pointerId);
      });
      canvas.addEventListener("pointermove", (ev) => {
        const snap = this.lastSnap;
        if (!snap || snap.screen !== "playing") return;
        if (this.wheelPointerId === ev.pointerId) {
          const distMoved = Math.hypot(ev.clientX - this.wheelDownX, ev.clientY - this.wheelDownY);
          if (distMoved > 10 && !this.wheelDragged) {
            this.wheelDragged = true;
            this.controller.beginWheelDrag();
          }
          if (this.wheelDragged) {
            const geom = this.renderer.getWheelGeometry(snap.screen);
            const curAngle = Math.atan2(ev.clientY - geom.cy, ev.clientX - geom.cx);
            let delta = curAngle - this.wheelLastAngle;
            if (delta > Math.PI) delta -= Math.PI * 2;
            if (delta < -Math.PI) delta += Math.PI * 2;
            this.wheelLastAngle = curAngle;
            this.controller.dragWheelBy(delta);
          }
          return;
        }
        const hit = this.renderer.hitTestSector(ev.clientX, ev.clientY, snap.wheelAngle, snap.screen);
        this.renderer.setHoveredThreshold(hit);
        canvas.style.cursor = hit ? "pointer" : "default";
      });
      const endWheelPointer = (ev) => {
        if (this.wheelPointerId !== ev.pointerId) return;
        this.wheelPointerId = null;
        const snap = this.lastSnap;
        if (this.wheelDragged) {
          this.controller.endWheelDrag();
        } else if (snap && snap.screen === "playing") {
          const hit = this.renderer.hitTestSector(ev.clientX, ev.clientY, snap.wheelAngle, snap.screen);
          if (hit) {
            this.controller.attemptPlace(hit);
          }
        }
        this.wheelDragged = false;
      };
      canvas.addEventListener("pointerup", endWheelPointer);
      canvas.addEventListener("pointercancel", endWheelPointer);
      canvas.addEventListener("pointerleave", () => {
        this.renderer.setHoveredThreshold(null);
      });
    }
    bindGlobalDragPointers() {
      window.addEventListener("pointermove", (ev) => {
        if (!this.draggingNode || !this.lastSnap) return;
        const dist = Math.hypot(ev.clientX - this.dragStartX, ev.clientY - this.dragStartY);
        if (!this.dragMoved && dist > 8) {
          this.dragMoved = true;
          this.createDragGhost(this.draggingNode);
        }
        if (this.dragMoved && this.dragGhostEl) {
          this.dragGhostEl.style.left = `${ev.clientX}px`;
          this.dragGhostEl.style.top = `${ev.clientY}px`;
          const hit = this.renderer.hitTestSector(
            ev.clientX,
            ev.clientY,
            this.lastSnap.wheelAngle,
            this.lastSnap.screen
          );
          this.renderer.setDragHoverThreshold(hit);
        }
      });
      const finishDrag = (ev) => {
        if (!this.draggingNode) return;
        const node = this.draggingNode;
        const wasDrag = this.dragMoved;
        this.draggingNode = null;
        this.dragMoved = false;
        this.removeDragGhost();
        this.renderer.setDragHoverThreshold(null);
        if (wasDrag && this.lastSnap && this.lastSnap.screen === "playing") {
          const hit = this.renderer.hitTestSector(
            ev.clientX,
            ev.clientY,
            this.lastSnap.wheelAngle,
            this.lastSnap.screen
          );
          if (hit) {
            this.controller.selectNode(node.id);
            this.controller.attemptPlace(hit, node.id);
          }
        }
      };
      window.addEventListener("pointerup", finishDrag);
      window.addEventListener("pointercancel", finishDrag);
    }
    createDragGhost(node) {
      this.removeDragGhost();
      const el = document.createElement("div");
      el.className = "drag-ghost";
      el.innerHTML = `<div class="card-title">${this.escapeHtml(node.title)}</div><div class="card-cue">${this.escapeHtml(node.characterCue)}</div>`;
      document.body.appendChild(el);
      this.dragGhostEl = el;
    }
    removeDragGhost() {
      if (this.dragGhostEl) {
        this.dragGhostEl.remove();
        this.dragGhostEl = null;
      }
    }
    render(snap) {
      this.lastSnap = snap;
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      if (snap.screen === "title") {
        this.root.innerHTML = this.renderTitle(snap, isCoarse);
        this.wireTitleActions();
        return;
      }
      const alignedInfo = THRESHOLDS.find((t) => t.id === snap.alignedThreshold) ?? THRESHOLDS[0];
      const alignedOccupied = snap.placedNodes.some((p) => p.threshold === snap.alignedThreshold);
      const canPlotAligned = snap.screen === "playing" && Boolean(snap.selectedNodeId) && Boolean(snap.selectedArchetype) && !alignedOccupied;
      const timerClass = snap.timeRemaining <= 15 ? "hud-stat-value timer-low" : "hud-stat-value";
      const streakClass = snap.streak >= 2 ? "hud-stat-value streak-hot" : "hud-stat-value";
      this.root.innerHTML = `
      <header class="hud-bar">
        <div class="hud-group">
          <div class="hud-plate">
            <div class="hud-case-badge">
              <span class="hud-era">Case ${snap.caseIndex + 1}/${snap.totalCases} \xB7 ${this.escapeHtml(snap.currentCase.era)}</span>
              <span class="hud-work">${this.escapeHtml(snap.currentCase.workTitle)}</span>
            </div>
          </div>
        </div>
        <div class="hud-group">
          <div class="hud-plate">
            <div class="hud-stat">
              <span class="hud-stat-label">Score</span>
              <span class="hud-stat-value">${snap.score}</span>
            </div>
            <div class="hud-stat">
              <span class="hud-stat-label">Streak</span>
              <span class="${streakClass}">${snap.streak}\xD7</span>
            </div>
            <div class="hud-stat">
              <span class="hud-stat-label">Time</span>
              <span class="${timerClass}">${snap.timeRemaining}s</span>
            </div>
          </div>
          <button class="icon-btn" id="btn-mute" type="button" aria-label="Toggle audio">
            ${snap.muted ? "\u{1F507}" : "\u{1F50A}"}
          </button>
        </div>
      </header>

      ${snap.lastTimePopup ? `<div class="time-popup" data-popup-id="${snap.lastTimePopup.id}">${this.escapeHtml(snap.lastTimePopup.text)}</div>` : ""}

      <main class="play-layout">
        <section class="wheel-stage">
          <div class="wheel-controls">
            <button class="wheel-spin-btn" id="btn-spin-left" type="button" aria-label="Spin wheel counter-clockwise">\u27F2</button>
            <span class="wheel-aligned-label">Aligned: <strong>${this.escapeHtml(alignedInfo.label)}</strong></span>
            <button class="wheel-spin-btn" id="btn-spin-right" type="button" aria-label="Spin wheel clockwise">\u27F3</button>
            <button class="plot-aligned-btn" id="btn-plot-aligned" type="button" ${canPlotAligned ? "" : "disabled"}>
              Plot Here
            </button>
          </div>
        </section>

        <aside class="scholar-desk" aria-label="Scholar's Desk">
          <div class="desk-section-header">
            <span class="desk-heading">Story Nodes (${snap.unplacedNodes.length} left)</span>
            <span class="desk-hint">${isCoarse ? "Tap medallion, then tap wheel" : "Pick medallion, then click or drag to wheel"}</span>
          </div>

          <div class="cards-deck" id="cards-deck">
            ${snap.unplacedNodes.map((node) => {
        const selected = node.id === snap.selectedNodeId;
        const classes = ["story-card"];
        if (selected) classes.push("selected");
        if (snap.scrambling) classes.push("scrambling");
        return `
                  <div class="${classes.join(" ")}" data-node-id="${node.id}" data-scramble="${snap.scrambleSeed}">
                    <div class="card-top-row">
                      <span class="card-title">${this.escapeHtml(node.title)}</span>
                      ${node.isAdvanced ? '<span class="card-badge-bonus">+8s Bonus</span>' : ""}
                    </div>
                    <p class="card-excerpt">${this.escapeHtml(node.excerpt)}</p>
                    <div class="card-cue">${this.escapeHtml(node.characterCue)}</div>
                  </div>
                `;
      }).join("")}
          </div>

          <div class="medallions-section">
            <div class="desk-section-header">
              <span class="desk-heading">Archetype Medallion</span>
              <span class="desk-hint">${snap.selectedArchetype ? ARCHETYPES.find((a) => a.id === snap.selectedArchetype)?.label : "Select one"}</span>
            </div>
            <div class="medallion-grid">
              ${ARCHETYPES.map((arch) => {
        const active = snap.selectedArchetype === arch.id;
        return `
                  <button
                    type="button"
                    class="medallion-btn ${active ? "selected" : ""}"
                    data-archetype="${arch.id}"
                    title="${this.escapeHtml(arch.label)}: ${this.escapeHtml(arch.description)}"
                  >
                    <img src="${arch.spritePath}" alt="${this.escapeHtml(arch.label)}" />
                    <span class="medallion-name">${this.escapeHtml(arch.shortLabel)}</span>
                  </button>
                `;
      }).join("")}
            </div>

            <div class="subversion-row">
              <button
                type="button"
                id="btn-subversion"
                class="subversion-toggle ${snap.subversionTagged ? "active" : ""}"
              >
                <img src="assets/sprites/subversion_seal.png" alt="Subverted Trope Seal" />
                <span class="subversion-text">
                  <span class="subversion-title">Subverted Trope Seal</span>
                  <span class="subversion-sub">Tag when the author flips a classic mythic pattern (+150 pts)</span>
                </span>
                <span class="subversion-pill">${snap.subversionTagged ? "SEALED" : "CLASSIC"}</span>
              </button>
            </div>
          </div>
        </aside>
      </main>

      ${snap.toast ? `
        <div class="scholar-toast ${snap.toast.kind}" role="status">
          <div class="toast-title">${this.escapeHtml(snap.toast.title)}</div>
          <div class="toast-body">${this.escapeHtml(snap.toast.body)}</div>
        </div>
      ` : ""}

      ${snap.screen === "case_complete" ? this.renderCaseCompleteModal(snap) : ""}
      ${snap.screen === "gameover" ? this.renderSummaryModal(snap) : ""}
    `;
      this.wirePlayActions(snap);
    }
    renderTitle(snap, isCoarse) {
      return `
      <div class="modal-backdrop">
        <div class="atlas-modal">
          <span class="modal-kicker">Comparative Mythology \xB7 Interactive Astrolabe</span>
          <h1 class="modal-title">Mythic Compass Atlas</h1>
          <p class="modal-subtitle">
            Chart protagonists from ancient epics to modern sci-fi across the 5 narrative thresholds, classify bronze archetype medallions, and stamp subverted tropes.
          </p>
          <div class="modal-rules-grid">
            <div class="rule-chip">
              <strong>1. Classify Archetype</strong>
              <span>Select a bronze medallion for the active story node.</span>
            </div>
            <div class="rule-chip">
              <strong>2. Spot Subversions</strong>
              <span>Seal the crimson badge when an author flips a classic trope.</span>
            </div>
            <div class="rule-chip">
              <strong>3. Plot the Wheel</strong>
              <span>${isCoarse ? "Tap or drag onto the matching threshold sector." : "Click or drag onto a sector\u2014wrong moves trigger a Trickster Scramble!"}</span>
            </div>
          </div>
          <button class="primary-cta" id="btn-begin" type="button">Begin Expedition</button>
          ${snap.highScore > 0 ? `<div class="modal-highscore">Scholar's Record: ${snap.highScore} pts</div>` : ""}
        </div>
      </div>
    `;
    }
    renderCaseCompleteModal(snap) {
      return `
      <div class="modal-backdrop">
        <div class="atlas-modal">
          <span class="modal-kicker">Constellation Charted \xB7 +${snap.currentCase.timeBonusOnClear}s Bonus</span>
          <h2 class="modal-title">${this.escapeHtml(snap.currentCase.workTitle)} Complete</h2>
          <p class="modal-subtitle">
            Your clockwork owl applauds! All 5 thresholds for <strong>${this.escapeHtml(snap.currentCase.protagonist)}</strong> are aligned in the celestial atlas.
          </p>
          <div class="summary-stats">
            <div class="summary-stat">
              <div class="summary-stat-val">${snap.score}</div>
              <div class="summary-stat-lbl">Score</div>
            </div>
            <div class="summary-stat">
              <div class="summary-stat-val">${snap.streak}\xD7</div>
              <div class="summary-stat-lbl">Streak</div>
            </div>
            <div class="summary-stat">
              <div class="summary-stat-val">${snap.subversionsFound}</div>
              <div class="summary-stat-lbl">Subversions</div>
            </div>
            <div class="summary-stat">
              <div class="summary-stat-val">${snap.timeRemaining}s</div>
              <div class="summary-stat-lbl">Time Left</div>
            </div>
          </div>
          <button class="primary-cta" id="btn-next-case" type="button">Chart Next Era</button>
        </div>
      </div>
    `;
    }
    renderSummaryModal(snap) {
      const totalAttempts = snap.correctCount + snap.mistakeCount;
      const accuracy = totalAttempts > 0 ? Math.round(snap.correctCount / totalAttempts * 100) : 100;
      const isVictory = snap.endReason === "victory";
      return `
      <div class="modal-backdrop">
        <div class="atlas-modal">
          <span class="modal-kicker">${isVictory ? "All Eras Charted \xB7 Master Scholar" : "Expedition Complete \xB7 Hourglass Spent"}</span>
          <h2 class="modal-title">${isVictory ? "Atlas Completed!" : "Time Expired"}</h2>
          <p class="modal-subtitle">
            ${isVictory ? "From Bronze Age epics to orbital archives, you mapped every recurring mythic threshold and literary subversion." : "The celestial clockwork paused, yet your comparative-literature notes remain etched in the atlas."}
          </p>
          <div class="summary-stats">
            <div class="summary-stat">
              <div class="summary-stat-val">${snap.score}</div>
              <div class="summary-stat-lbl">Score</div>
            </div>
            <div class="summary-stat">
              <div class="summary-stat-val">${snap.casesCleared}/${snap.totalCases}</div>
              <div class="summary-stat-lbl">Eras</div>
            </div>
            <div class="summary-stat">
              <div class="summary-stat-val">${snap.subversionsFound}</div>
              <div class="summary-stat-lbl">Subversions</div>
            </div>
            <div class="summary-stat">
              <div class="summary-stat-val">${accuracy}%</div>
              <div class="summary-stat-lbl">Accuracy</div>
            </div>
          </div>
          <div class="modal-highscore">Best Record: ${snap.highScore} pts \xB7 Best Streak: ${snap.bestStreak}\xD7</div>
          <button class="primary-cta" id="btn-play-again" type="button">Play Again</button>
        </div>
      </div>
    `;
    }
    wireTitleActions() {
      const btnBegin = this.root.querySelector("#btn-begin");
      btnBegin?.addEventListener("click", () => this.controller.startGame());
    }
    wirePlayActions(snap) {
      this.root.querySelector("#btn-mute")?.addEventListener("click", () => {
        this.controller.toggleMute();
      });
      this.root.querySelector("#btn-spin-left")?.addEventListener("click", () => {
        this.controller.rotateWheel(-1);
      });
      this.root.querySelector("#btn-spin-right")?.addEventListener("click", () => {
        this.controller.rotateWheel(1);
      });
      this.root.querySelector("#btn-plot-aligned")?.addEventListener("click", () => {
        this.controller.attemptPlace(snap.alignedThreshold);
      });
      this.root.querySelector("#btn-subversion")?.addEventListener("click", () => {
        this.controller.toggleSubversion();
      });
      this.root.querySelector("#btn-next-case")?.addEventListener("click", () => {
        this.controller.nextCase();
      });
      this.root.querySelector("#btn-play-again")?.addEventListener("click", () => {
        this.controller.startGame();
      });
      this.root.querySelectorAll(".medallion-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const arch = btn.dataset.archetype;
          if (arch) this.controller.selectArchetype(arch);
        });
      });
      this.root.querySelectorAll(".story-card").forEach((card) => {
        const nodeId = card.dataset.nodeId;
        if (!nodeId) return;
        card.addEventListener("pointerdown", (ev) => {
          if (ev.button !== 0) return;
          const node = snap.unplacedNodes.find((n) => n.id === nodeId);
          if (!node) return;
          this.controller.selectNode(nodeId);
          this.draggingNode = node;
          this.dragStartX = ev.clientX;
          this.dragStartY = ev.clientY;
          this.dragMoved = false;
        });
      });
    }
    escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
  };

  // src/main.ts
  async function waitForFonts() {
    if (!document.fonts?.ready) return;
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600))
    ]);
  }
  async function boot() {
    await waitForFonts();
    const canvas = document.getElementById("atlas-canvas");
    const uiRoot = document.getElementById("ui-root");
    if (!canvas || !uiRoot) {
      throw new Error("Missing #atlas-canvas or #ui-root");
    }
    const audio = new AtlasAudio();
    void audio.preload();
    const renderer = new AtlasRenderer(canvas);
    const controller = new GameController(renderer, audio);
    const hud = new HudOverlay(uiRoot, canvas, controller, renderer);
    controller.subscribe((snap) => {
      hud.render(snap);
    });
    const onResize = () => {
      renderer.resize();
      renderer.render(controller.getSnapshot());
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", (ev) => {
      const snap = controller.getSnapshot();
      if (snap.screen === "title" && (ev.key === "Enter" || ev.key === " ")) {
        ev.preventDefault();
        controller.startGame();
        return;
      }
      if (snap.screen === "case_complete" && (ev.key === "Enter" || ev.key === " ")) {
        ev.preventDefault();
        controller.nextCase();
        return;
      }
      if (snap.screen === "gameover" && (ev.key === "Enter" || ev.key === " ")) {
        ev.preventDefault();
        controller.startGame();
        return;
      }
      if (snap.screen !== "playing") return;
      if (ev.key === "ArrowLeft" || ev.key === "q" || ev.key === "Q") {
        ev.preventDefault();
        controller.rotateWheel(-1);
      } else if (ev.key === "ArrowRight" || ev.key === "e" || ev.key === "E") {
        ev.preventDefault();
        controller.rotateWheel(1);
      } else if (ev.key === "ArrowUp") {
        ev.preventDefault();
        controller.cycleSelectedNode(-1);
      } else if (ev.key === "ArrowDown") {
        ev.preventDefault();
        controller.cycleSelectedNode(1);
      } else if (ev.key === "s" || ev.key === "S") {
        ev.preventDefault();
        controller.toggleSubversion();
      } else if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        controller.attemptPlace(snap.alignedThreshold);
      } else if (ev.key >= "1" && ev.key <= "5") {
        const arch = ARCHETYPES[Number(ev.key) - 1];
        if (arch) controller.selectArchetype(arch.id);
      }
    });
    let prevButtons = [];
    const pollGamepad = () => {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed) && !prevButtons[idx];
      const snap = controller.getSnapshot();
      if (pressed(0) || pressed(9)) {
        if (snap.screen === "title" || snap.screen === "gameover") controller.startGame();
        else if (snap.screen === "case_complete") controller.nextCase();
        else controller.attemptPlace(snap.alignedThreshold);
      } else if (snap.screen === "playing") {
        if (pressed(4) || pressed(14)) controller.rotateWheel(-1);
        if (pressed(5) || pressed(15)) controller.rotateWheel(1);
        if (pressed(12)) controller.cycleSelectedNode(-1);
        if (pressed(13)) controller.cycleSelectedNode(1);
        if (pressed(2)) controller.toggleSubversion();
      }
      prevButtons = pad.buttons.map((b) => b.pressed);
    };
    window.game = {
      get state() {
        const s = controller.getSnapshot();
        const geom = renderer.getWheelGeometry(s.screen);
        return {
          screen: s.screen,
          score: s.score,
          lives: s.lives,
          streak: s.streak,
          timeRemaining: s.timeRemaining,
          caseIndex: s.caseIndex,
          placedCount: s.placedNodes.length,
          remainingCount: s.unplacedNodes.length,
          player: {
            x: Math.round(geom.cx),
            y: Math.round(geom.cy),
            wheelAngle: Number(s.wheelAngle.toFixed(3)),
            alignedThreshold: s.alignedThreshold
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          controller.step(dt);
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
      selectNode(nodeId) {
        controller.selectNode(nodeId);
      },
      selectArchetype(archetype) {
        controller.selectArchetype(archetype);
      },
      toggleSubversion() {
        controller.toggleSubversion();
      },
      rotateWheel(deltaSectors) {
        controller.rotateWheel(deltaSectors);
      },
      attemptPlace(threshold) {
        return controller.attemptPlace(threshold);
      },
      nextCase() {
        controller.nextCase();
      }
    };
    let lastTs = performance.now();
    const loop = (ts) => {
      const dt = Math.min((ts - lastTs) / 1e3, 0.1);
      lastTs = ts;
      pollGamepad();
      controller.step(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9zdG9yaWVzLnRzIiwgIi4uL3NyYy9jYW52YXMvQXRsYXNSZW5kZXJlci50cyIsICIuLi9zcmMvZ2FtZS9HYW1lQ29udHJvbGxlci50cyIsICIuLi9zcmMvdWkvSHVkT3ZlcmxheS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9jZWxlc3RpYWxfYmdtLm1wMycsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICB3aGVlbDogJ2Fzc2V0cy9hdWRpby9zZnhfd2hlZWwud2F2JyxcbiAgcGxhY2U6ICdhc3NldHMvYXVkaW8vc2Z4X3BsYWNlLndhdicsXG4gIHN1YnZlcnNpb246ICdhc3NldHMvYXVkaW8vc2Z4X3N1YnZlcnNpb24ud2F2JyxcbiAgb3dsOiAnYXNzZXRzL2F1ZGlvL3NmeF9vd2wud2F2JyxcbiAgc2NyYW1ibGU6ICdhc3NldHMvYXVkaW8vc2Z4X3NjcmFtYmxlLndhdicsXG4gIGNvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb21wbGV0ZS53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEF0bGFzQXVkaW8ge1xuICBwcml2YXRlIHJlYWRvbmx5IG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdteXRoaWNfY29tcGFzc19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZChUUkFDS1MpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gQXVkaW8gZGVjb2RlIGZhaWx1cmVzIHNob3VsZCBuZXZlciBibG9jayBnYW1lcGxheVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2NTAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogMjUwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wNiB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5V2hlZWwoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3doZWVsJywgeyB2b2x1bWU6IDAuNSwgaml0dGVyOiAwLjA4LCBtaW5HYXBNczogNzAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBsYWNlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdwbGFjZScsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlTdWJ2ZXJzaW9uKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdzdWJ2ZXJzaW9uJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5T3dsKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdvd2wnLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2NyYW1ibGUoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3NjcmFtYmxlJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q29tcGxldGUoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2NvbXBsZXRlJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEFyY2hldHlwZUluZm8sIFN0b3J5Q2FzZSwgVGhyZXNob2xkSW5mbyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRIUkVTSE9MRFM6IFRocmVzaG9sZEluZm9bXSA9IFtcbiAge1xuICAgIGlkOiAnY2FsbCcsXG4gICAgbGFiZWw6ICdDYWxsIHRvIEFkdmVudHVyZScsXG4gICAgc2hvcnRMYWJlbDogJ0NhbGwnLFxuICAgIHJvbWFuOiAnSScsXG4gICAgYWNjZW50OiAnI2U3YzI3YycsXG4gICAgZGVzY3JpcHRpb246ICdUaGUgb3JkaW5hcnkgd29ybGQgYnJlYWtzIG9wZW4gYW5kIHN1bW1vbnMgdGhlIHByb3RhZ29uaXN0LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21lbnRvcicsXG4gICAgbGFiZWw6ICdNZW50b3InLFxuICAgIHNob3J0TGFiZWw6ICdNZW50b3InLFxuICAgIHJvbWFuOiAnSUknLFxuICAgIGFjY2VudDogJyM3ZWM4ZTMnLFxuICAgIGRlc2NyaXB0aW9uOiAnV2lzZG9tLCBhIHRhbGlzbWFuLCBvciBhIGNydWNpYWwgZ3VpZGUgcHJlcGFyZXMgdGhlIHRyYXZlbGVyLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FieXNzJyxcbiAgICBsYWJlbDogJ0FieXNzJyxcbiAgICBzaG9ydExhYmVsOiAnQWJ5c3MnLFxuICAgIHJvbWFuOiAnSUlJJyxcbiAgICBhY2NlbnQ6ICcjYjk3NWZmJyxcbiAgICBkZXNjcmlwdGlvbjogJ1RoZSBkYXJrZXN0IG9yZGVhbCwgZ2F0ZWtlZXBlciwgb3IgY29uZnJvbnRhdGlvbiB3aXRoIHRoZSBTaGFkb3cuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndHJhbnNmb3JtYXRpb24nLFxuICAgIGxhYmVsOiAnVHJhbnNmb3JtYXRpb24nLFxuICAgIHNob3J0TGFiZWw6ICdUcmFuc2Zvcm0nLFxuICAgIHJvbWFuOiAnSVYnLFxuICAgIGFjY2VudDogJyNmMDhjNWMnLFxuICAgIGRlc2NyaXB0aW9uOiAnSW5uZXIgcmViaXJ0aCwgaGFyZC13b24gaW5zaWdodCwgb3IgYSBzaGF0dGVyaW5nIHJldmVyc2FsIG9mIGlkZW50aXR5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JldHVybicsXG4gICAgbGFiZWw6ICdSZXR1cm4nLFxuICAgIHNob3J0TGFiZWw6ICdSZXR1cm4nLFxuICAgIHJvbWFuOiAnVicsXG4gICAgYWNjZW50OiAnIzUyYzY5MycsXG4gICAgZGVzY3JpcHRpb246ICdCcmluZ2luZyB0aGUgYm9vbiBob21lXHUyMDE0b3IgcmVmdXNpbmcgdGhlIG9sZCB3b3JsZCBhbHRvZ2V0aGVyLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQVJDSEVUWVBFUzogQXJjaGV0eXBlSW5mb1tdID0gW1xuICB7XG4gICAgaWQ6ICdoZXJvJyxcbiAgICBsYWJlbDogJ1JlbHVjdGFudCBIZXJvJyxcbiAgICBzaG9ydExhYmVsOiAnSGVybycsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL21lZGFsbGlvbl9oZXJvLnBuZycsXG4gICAga2V5SGludDogJzEnLFxuICAgIGRlc2NyaXB0aW9uOiAnQSBwcm90YWdvbmlzdCBjYWxsZWQgZnJvbSBjb21mb3J0IGludG8gZGVzdGlueS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZW50b3InLFxuICAgIGxhYmVsOiAnTWVudG9yJyxcbiAgICBzaG9ydExhYmVsOiAnTWVudG9yJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvbWVkYWxsaW9uX21lbnRvci5wbmcnLFxuICAgIGtleUhpbnQ6ICcyJyxcbiAgICBkZXNjcmlwdGlvbjogJ1RoZSBzYWdlLCB0ZWFjaGVyLCBvciBnaXZlciBvZiBlc290ZXJpYyB3aXNkb20uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ3VhcmRpYW4nLFxuICAgIGxhYmVsOiAnVGhyZXNob2xkIEd1YXJkaWFuJyxcbiAgICBzaG9ydExhYmVsOiAnR3VhcmRpYW4nLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9tZWRhbGxpb25fZ3VhcmRpYW4ucG5nJyxcbiAgICBrZXlIaW50OiAnMycsXG4gICAgZGVzY3JpcHRpb246ICdUaGUgc2VudGluZWwgdGVzdGluZyB3b3J0aGluZXNzIGF0IGEgYm91bmRhcnkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndHJpY2tzdGVyJyxcbiAgICBsYWJlbDogJ1RyaWNrc3RlcicsXG4gICAgc2hvcnRMYWJlbDogJ1RyaWNrc3RlcicsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL21lZGFsbGlvbl90cmlja3N0ZXIucG5nJyxcbiAgICBrZXlIaW50OiAnNCcsXG4gICAgZGVzY3JpcHRpb246ICdUaGUgY2xldmVyIGRpc3J1cHRvciB3aG8gYmVuZHMgcnVsZXMgd2l0aCB3aXQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2hhZG93JyxcbiAgICBsYWJlbDogJ1NoYWRvdycsXG4gICAgc2hvcnRMYWJlbDogJ1NoYWRvdycsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL21lZGFsbGlvbl9zaGFkb3cucG5nJyxcbiAgICBrZXlIaW50OiAnNScsXG4gICAgZGVzY3JpcHRpb246ICdUaGUgZGFyayBtaXJyb3IsIGFudGFnb25pc3QsIG9yIGlubmVyIGRyZWFkLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU1RPUllfQ0FTRVM6IFN0b3J5Q2FzZVtdID0gW1xuICB7XG4gICAgaWQ6ICdtZXNvcG90YW1pYW4tZXBpYycsXG4gICAgZXJhOiAnQW5jaWVudCBFcGljIFx1MDBCNyBCcm9uemUgQWdlJyxcbiAgICB3b3JrVGl0bGU6ICdUaGUgQ2VkYXItV2FsbCBDaHJvbmljbGUnLFxuICAgIHByb3RhZ29uaXN0OiAnRW5tZXIgb2YgVXJ1aycsXG4gICAgZGlmZmljdWx0eTogJ0NsYXNzaWNhbCcsXG4gICAgdGltZUJvbnVzT25DbGVhcjogMTUsXG4gICAgbm9kZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtZXNvLWNhbGwnLFxuICAgICAgICB0aXRsZTogJ1RoZSBDbGF5IFRhYmxldCBvZiBEcm91Z2h0JyxcbiAgICAgICAgZXhjZXJwdDogJ0VubWVyIGxvbmdzIHRvIHN0YXkgd2l0aGluIFVydWtcdTIwMTlzIHNhZmUgbXVkYnJpY2sgd2FsbHMsIHlldCBhIGNyYWNrZWQgcm95YWwgdGFibGV0IHN1bW1vbnMgaGltIHRvIHNlZWsgdGhlIGhpZGRlbiBDZWRhciBTcHJpbmcuJyxcbiAgICAgICAgY2hhcmFjdGVyQ3VlOiAnUHJvdGFnb25pc3Q6IGhlc2l0YXRlcyBiZWZvcmUgbGVhdmluZyBob21lJyxcbiAgICAgICAgdGhyZXNob2xkOiAnY2FsbCcsXG4gICAgICAgIGFyY2hldHlwZTogJ2hlcm8nLFxuICAgICAgICBpc1N1YnZlcnRlZDogZmFsc2UsXG4gICAgICAgIHNjaG9sYXJOb3RlOiAnQ2xhc3NpYyBDYWxsIHRvIEFkdmVudHVyZSBwYWlyZWQgd2l0aCB0aGUgUmVsdWN0YW50IEhlcm8gd2hvIG11c3QgbGVhdmUgY2l2aWMgY29tZm9ydC4nLFxuICAgICAgICBoaW50OiAnTm90aWNlIEVubWVyIGhlc2l0YXRpbmcgYXMgYSBzdW1tb25zIGludGVycnVwdHMgaGlzIG9yZGluYXJ5IHdvcmxkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ21lc28tbWVudG9yJyxcbiAgICAgICAgdGl0bGU6ICdUaGUgQmxpbmQgQXN0cmFsIFNjcmliZScsXG4gICAgICAgIGV4Y2VycHQ6ICdBdCB0aGUgdGVtcGxlIHJvb2YsIGFuIGVsZGVybHkgYXN0cm9ub21lciBwcmVzc2VzIGEgYnJvbnplIHN0YXItZGlzayBpbnRvIEVubWVyXHUyMDE5cyBwYWxtIGFuZCB0ZWFjaGVzIGhpbSB0aGUgZGVzZXJ0IHdpbmRzLicsXG4gICAgICAgIGNoYXJhY3RlckN1ZTogJ1NhZ2U6IGJlc3Rvd3MgYSBjZWxlc3RpYWwgdGFsaXNtYW4nLFxuICAgICAgICB0aHJlc2hvbGQ6ICdtZW50b3InLFxuICAgICAgICBhcmNoZXR5cGU6ICdtZW50b3InLFxuICAgICAgICBpc1N1YnZlcnRlZDogZmFsc2UsXG4gICAgICAgIHNjaG9sYXJOb3RlOiAnVHJhZGl0aW9uYWwgTWVudG9yIHRocmVzaG9sZDogYW4gZWxkZXIgc2FnZSBlcXVpcHMgdGhlIGhlcm8gd2l0aCBib3RoIHRvb2wgYW5kIHdpc2RvbS4nLFxuICAgICAgICBoaW50OiAnQW4gZWxkZXIgdGVhY2hlciBnaXZpbmcgYSBuYXZpZ2F0aW9uYWwgdGFsaXNtYW4gZml0cyBhIGNsYXNzaWMgZWFybHkgc3RhZ2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWVzby1hYnlzcycsXG4gICAgICAgIHRpdGxlOiAnVGhlIFNjb3JwaW9uLUdhdGUgU2VudGluZWwnLFxuICAgICAgICBleGNlcnB0OiAnQmVmb3JlIHRoZSBvYnNpZGlhbiBnb3JnZSBzdGFuZHMgYSB0d2luLWhlYWRlZCBzdG9uZSB3YXJkZW4gZGVtYW5kaW5nIEVubWVyIHN1cnJlbmRlciBoaXMgcm95YWwgc2VhbCBvciBmYWNlIGFubmloaWxhdGlvbi4nLFxuICAgICAgICBjaGFyYWN0ZXJDdWU6ICdXYXJkZW46IGJsb2NrcyBwYXNzYWdlIGF0IHRoZSBkYXJrIGNoYXNtJyxcbiAgICAgICAgdGhyZXNob2xkOiAnYWJ5c3MnLFxuICAgICAgICBhcmNoZXR5cGU6ICdndWFyZGlhbicsXG4gICAgICAgIGlzU3VidmVydGVkOiBmYWxzZSxcbiAgICAgICAgc2Nob2xhck5vdGU6ICdUaGUgVGhyZXNob2xkIEd1YXJkaWFuIHRlc3RzIHJlc29sdmUgYXQgdGhlIG1vdXRoIG9mIHRoZSBBYnlzcy4nLFxuICAgICAgICBoaW50OiAnQSBnYXRla2VlcGVyIGJhcnJpbmcgZW50cnkgdG8gYSBkZWFkbHkgY2hhc20gc2lnbmFscyBib3RoIEd1YXJkaWFuIGFuZCBBYnlzcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtZXNvLXRyYW5zZm9ybScsXG4gICAgICAgIHRpdGxlOiAnVGhlIFJlZWQtQm9hdCBSaWRkbGVyJyxcbiAgICAgICAgZXhjZXJwdDogJ0EgbGF1Z2hpbmcgcml2ZXItZmVycnltYW4gc3dhcHMgRW5tZXJcdTIwMTlzIGJyb256ZSBjcm93biBmb3IgYSBiZWdnYXJcdTIwMTlzIGNsb2FrLCBmb3JjaW5nIHRoZSBraW5nIHRvIHNlZSBoaXMgcGVvcGxlIGFzIGVxdWFscy4nLFxuICAgICAgICBjaGFyYWN0ZXJDdWU6ICdGZXJyeW1hbjogdXBlbmRzIHN0YXR1cyB0aHJvdWdoIGEgY2xldmVyIHByYW5rJyxcbiAgICAgICAgdGhyZXNob2xkOiAndHJhbnNmb3JtYXRpb24nLFxuICAgICAgICBhcmNoZXR5cGU6ICd0cmlja3N0ZXInLFxuICAgICAgICBpc1N1YnZlcnRlZDogZmFsc2UsXG4gICAgICAgIHNjaG9sYXJOb3RlOiAnQSBUcmlja3N0ZXIgY2F0YWx5emVzIFRyYW5zZm9ybWF0aW9uIGJ5IHN0cmlwcGluZyBhd2F5IHJveWFsIHByaWRlIHRocm91Z2ggd2l0LicsXG4gICAgICAgIGhpbnQ6ICdXYXRjaCBob3cgYSBwbGF5ZnVsIHJpZGRsZXIgc3BhcmtzIGFuIGlubmVyIHNoaWZ0IGluIHRoZSBwcm90YWdvbmlzdC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtZXNvLXJldHVybicsXG4gICAgICAgIHRpdGxlOiAnVGhlIEVjbGlwc2VkIFR3aW4gYXQgdGhlIEdhdGUnLFxuICAgICAgICBleGNlcnB0OiAnRW5tZXIgcmV0dXJucyBiZWFyaW5nIHdhdGVyLCBvbmx5IHRvIGNvbmZyb250IGhpcyBvd24gamVhbG91cyBicm90aGVyIHdobyBzZWl6ZWQgdGhlIHRocm9uZVx1MjAxNGFuZCBmb3JnaXZlcyBoaW0gdG8gaGVhbCBVcnVrLicsXG4gICAgICAgIGNoYXJhY3RlckN1ZTogJ1JpdmFsIFR3aW46IGVtYm9kaWVzIEVubWVyXHUyMDE5cyBmb3JtZXIgdHlyYW5ueScsXG4gICAgICAgIHRocmVzaG9sZDogJ3JldHVybicsXG4gICAgICAgIGFyY2hldHlwZTogJ3NoYWRvdycsXG4gICAgICAgIGlzU3VidmVydGVkOiBmYWxzZSxcbiAgICAgICAgc2Nob2xhck5vdGU6ICdDb25mcm9udGluZyB0aGUgU2hhZG93IGR1cmluZyB0aGUgUmV0dXJuIGNvbXBsZXRlcyB0aGUgaGVyb1x1MjAxOXMgbW9yYWwgbWF0dXJpdHkuJyxcbiAgICAgICAgaGludDogJ0JyaW5naW5nIHRoZSBib29uIGhvbWUgd2hpbGUgZmFjaW5nIGEgZGFyayBtaXJyb3Igcml2YWwgbWFya3MgdGhlIGZpbmFsIHRocmVzaG9sZC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZWdlYW4tb2R5c3NleScsXG4gICAgZXJhOiAnQ2xhc3NpY2FsIEFudGlxdWl0eSBcdTAwQjcgQWVnZWFuJyxcbiAgICB3b3JrVGl0bGU6ICdUaGUgV2luZS1EYXJrIFZveWFnZScsXG4gICAgcHJvdGFnb25pc3Q6ICdDYXB0YWluIFRoYWxhc3NhJyxcbiAgICBkaWZmaWN1bHR5OiAnQ2xhc3NpY2FsJyxcbiAgICB0aW1lQm9udXNPbkNsZWFyOiAxOCxcbiAgICBub2RlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2FlZ2Vhbi1jYWxsJyxcbiAgICAgICAgdGl0bGU6ICdUaGUgU3RvbGVuIEhhcmJvciBCZWFjb24nLFxuICAgICAgICBleGNlcnB0OiAnQSBzaWx2ZXItdG9uZ3VlZCBzdG93YXdheSBzdGVhbHMgdGhlIGlzbGFuZFx1MjAxOXMgbGlnaHRob3VzZSBwcmlzbSwgbHVyaW5nIFRoYWxhc3NhXHUyMDE5cyBjcmV3IG91dCBwYXN0IHRoZSBtYXBwZWQgcmVlZnMuJyxcbiAgICAgICAgY2hhcmFjdGVyQ3VlOiAnU3Rvd2F3YXk6IHNwYXJrcyB0aGUgdm95YWdlIHZpYSBtaXNjaGllZicsXG4gICAgICAgIHRocmVzaG9sZDogJ2NhbGwnLFxuICAgICAgICBhcmNoZXR5cGU6ICd0cmlja3N0ZXInLFxuICAgICAgICBpc1N1YnZlcnRlZDogZmFsc2UsXG4gICAgICAgIHNjaG9sYXJOb3RlOiAnVGhlIFRyaWNrc3RlciBvZnRlbiBhY3RzIGFzIGhlcmFsZCBmb3IgdGhlIENhbGwgdG8gQWR2ZW50dXJlIGJ5IGRpc3J1cHRpbmcgc3Rhc2lzLicsXG4gICAgICAgIGhpbnQ6ICdBIG1pc2NoaWV2b3VzIHRoaWVmIGxhdW5jaGVzIHRoZSBqb3VybmV5IG91dCBvZiB0aGUga25vd24gaGFyYm9yLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FlZ2Vhbi1tZW50b3InLFxuICAgICAgICB0aXRsZTogJ1RoZSBPcmFjbGVcdTIwMTlzIEJyb2tlbiBDb21wYXNzJyxcbiAgICAgICAgZXhjZXJwdDogJ1RoZSBpc2xhbmQgc2VlciBoYW5kcyBUaGFsYXNzYSBhIG1hcFx1MjAxNHlldCBwdXJwb3NlbHkgZmFsc2lmaWVzIHRoZSBjdXJyZW50cyB0byBrZWVwIHRoZSBjYXB0YWluIGxvc3QgYXQgc2VhIGZvcmV2ZXIuJyxcbiAgICAgICAgY2hhcmFjdGVyQ3VlOiAnU2Vlcjogc2Fib3RhZ2VzIHRoZSBzdHVkZW50IGluc3RlYWQgb2YgZ3VpZGluZycsXG4gICAgICAgIHRocmVzaG9sZDogJ21lbnRvcicsXG4gICAgICAgIGFyY2hldHlwZTogJ21lbnRvcicsXG4gICAgICAgIGlzU3VidmVydGVkOiB0cnVlLFxuICAgICAgICBpc0FkdmFuY2VkOiB0cnVlLFxuICAgICAgICBzY2hvbGFyTm90ZTogJ1N1YnZlcnRlZCBUcm9wZSEgVGhlIE1lbnRvciBiZXRyYXlzIHRoZSB0cmF2ZWxlciBpbnN0ZWFkIG9mIG9mZmVyaW5nIGhvbmVzdCBndWlkYW5jZS4nLFxuICAgICAgICBoaW50OiAnQSBndWlkZSBmaWd1cmUgd2hvIGRlbGliZXJhdGVseSBtaXNsZWFkcyB0aGUgaGVybyBpcyBhIGNsYXNzaWMgVHJvcGUgU3VidmVyc2lvbiEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhZWdlYW4tYWJ5c3MnLFxuICAgICAgICB0aXRsZTogJ1RoZSBUcmVuY2ggb2YgU3Vua2VuIENyb3ducycsXG4gICAgICAgIGV4Y2VycHQ6ICdJbiB0aGUgd2hpcmxwb29sXHUyMDE5cyBibGFjayBleWUsIFRoYWxhc3NhIGZhY2VzIHRoZSBMZXZpYXRoYW4gb2YgUmVncmV0XHUyMDE0YSBjb2xvc3NhbCBwaGFudG9tIHdlYXJpbmcgdGhlIGZhY2VzIG9mIGxvc3Qgc2FpbG9ycy4nLFxuICAgICAgICBjaGFyYWN0ZXJDdWU6ICdQaGFudG9tOiBtYW5pZmVzdHMgVGhhbGFzc2FcdTIwMTlzIGRlZXBlc3QgZ3VpbHQnLFxuICAgICAgICB0aHJlc2hvbGQ6ICdhYnlzcycsXG4gICAgICAgIGFyY2hldHlwZTogJ3NoYWRvdycsXG4gICAgICAgIGlzU3VidmVydGVkOiBmYWxzZSxcbiAgICAgICAgc2Nob2xhck5vdGU6ICdEZXNjZW5kaW5nIGludG8gdGhlIEFieXNzIHRvIGZhY2UgYSBndWlsdC1ib3JuIFNoYWRvdyBpcyB0aGUgZW1vdGlvbmFsIG5hZGlyIG9mIGVwaWMgbXl0aC4nLFxuICAgICAgICBoaW50OiAnVGhlIGRlZXBlc3Qgd2hpcmxwb29sIG9yZGVhbCBhZ2FpbnN0IGEgbWFuaWZlc3RhdGlvbiBvZiBkcmVhZCBpcyB0aGUgQWJ5c3MgKyBTaGFkb3cuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWVnZWFuLXRyYW5zZm9ybScsXG4gICAgICAgIHRpdGxlOiAnVGhlIFJlZWYtS2VlcGVyXHUyMDE5cyBSaWRkbGUnLFxuICAgICAgICBleGNlcnB0OiAnQXQgdGhlIGZvZyBiYXJyaWVyLCB0aGUgY29yYWwgd2FyZGVuIGxldHMgVGhhbGFzc2EgcGFzcyBvbmx5IGFmdGVyIHNoZSBzdXJyZW5kZXJzIGhlciBzd29yZCB0byBtZW5kIGEgYnJva2VuIG9hci4nLFxuICAgICAgICBjaGFyYWN0ZXJDdWU6ICdDb3JhbCBXYXJkZW46IGRlbWFuZHMgYSBzeW1ib2xpYyBzYWNyaWZpY2UnLFxuICAgICAgICB0aHJlc2hvbGQ6ICd0cmFuc2Zvcm1hdGlvbicsXG4gICAgICAgIGFyY2hldHlwZTogJ2d1YXJkaWFuJyxcbiAgICAgICAgaXNTdWJ2ZXJ0ZWQ6IGZhbHNlLFxuICAgICAgICBzY2hvbGFyTm90ZTogJ1Bhc3NpbmcgdGhlIFRocmVzaG9sZCBHdWFyZGlhbiBieSB0cmFkaW5nIHdlYXBvbiBmb3Igb2FyIG1hcmtzIFRoYWxhc3NhXHUyMDE5cyByZWJpcnRoLicsXG4gICAgICAgIGhpbnQ6ICdBIGJvdW5kYXJ5IHdhcmRlbiB3aXRuZXNzaW5nIHRoZSBoZXJvXHUyMDE5cyBzeW1ib2xpYyBjaGFuZ2UgYmVsb25ncyB0byBUcmFuc2Zvcm1hdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhZWdlYW4tcmV0dXJuJyxcbiAgICAgICAgdGl0bGU6ICdUaGUgVW5saXQgSGFyYm9yIExhbnRlcm4nLFxuICAgICAgICBleGNlcnB0OiAnUmVhY2hpbmcgaG9tZSB3aXRoIHRoZSBwcmlzbSwgVGhhbGFzc2EgcXVpZXRseSByZWZ1c2VzIHRoZSBhZG1pcmFsXHUyMDE5cyBsYXVyZWxzIGFuZCBoYW5kcyBjb21tYW5kIHRvIGhlciB5b3VuZ2VzdCBuYXZpZ2F0b3IuJyxcbiAgICAgICAgY2hhcmFjdGVyQ3VlOiAnQ2FwdGFpbjogc3RlcHMgYXdheSBmcm9tIGdsb3J5IG9uIGhvbWVjb21pbmcnLFxuICAgICAgICB0aHJlc2hvbGQ6ICdyZXR1cm4nLFxuICAgICAgICBhcmNoZXR5cGU6ICdoZXJvJyxcbiAgICAgICAgaXNTdWJ2ZXJ0ZWQ6IGZhbHNlLFxuICAgICAgICBzY2hvbGFyTm90ZTogJ0EgaHVtYmxlIFJldHVybjogdGhlIFJlbHVjdGFudCBIZXJvIHJlc3RvcmVzIHRoZSBjb21tdW5pdHkgd2l0aG91dCBjbGluZ2luZyB0byBwb3dlci4nLFxuICAgICAgICBoaW50OiAnSG9tZWNvbWluZyB3aXRoIHRoZSByZWNvdmVyZWQgcHJpc20gYW5kIGEgaHVtYmxlIGhlcm8gZml0cyB0aGUgZmluYWwgc2VjdG9yLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FydGh1cmlhbi1yb21hbmNlJyxcbiAgICBlcmE6ICdNZWRpZXZhbCBSb21hbmNlIFx1MDBCNyBBdmFsb24nLFxuICAgIHdvcmtUaXRsZTogJ1RoZSBTdW5rZW4gQ2hhbGljZSBvZiBNaXN0JyxcbiAgICBwcm90YWdvbmlzdDogJ1NxdWlyZSBSb3dhbicsXG4gICAgZGlmZmljdWx0eTogJ0ludGVybWVkaWF0ZScsXG4gICAgdGltZUJvbnVzT25DbGVhcjogMjAsXG4gICAgbm9kZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhcnRoLWNhbGwnLFxuICAgICAgICB0aXRsZTogJ1RoZSBCZWxsIEJlbmVhdGggdGhlIE1lcmUnLFxuICAgICAgICBleGNlcnB0OiAnUm93YW4gcHJlZmVycyB0ZW5kaW5nIHN0YWJsZXMgdG8gam91c3RpbmcsIHlldCB3aGVuIGEgZHJvd25lZCBjaGFwZWwgYmVsbCB0b2xscyBoaXMgbmFtZSwgaGUgc2FkZGxlcyBhbiBvbGQgbWFyZSBhdCBkYXduLicsXG4gICAgICAgIGNoYXJhY3RlckN1ZTogJ1NxdWlyZTogYW5zd2VycyBhIG15c3RpYyBzdW1tb25zIGRlc3BpdGUgZG91YnQnLFxuICAgICAgICB0aHJlc2hvbGQ6ICdjYWxsJyxcbiAgICAgICAgYXJjaGV0eXBlOiAnaGVybycsXG4gICAgICAgIGlzU3VidmVydGVkOiBmYWxzZSxcbiAgICAgICAgc2Nob2xhck5vdGU6ICdUaGUgaHVtYmxlIHNxdWlyZSBhbnN3ZXJpbmcgYW4gdW5jYW5ueSBiZWxsIGlzIGEgcXVpbnRlc3NlbnRpYWwgUmVsdWN0YW50IEhlcm8gQ2FsbC4nLFxuICAgICAgICBoaW50OiAnQSByZWx1Y3RhbnQgc3RhYmxlLWhhbmQgaGVhcmluZyBhIG15c3RlcmlvdXMgc3VtbW9ucyBzdGFydHMgdGhlIGpvdXJuZXkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYXJ0aC1tZW50b3InLFxuICAgICAgICB0aXRsZTogJ1RoZSBIZXJtaXQgb2YgdGhlIFRob3JuLUJyaWRnZScsXG4gICAgICAgIGV4Y2VycHQ6ICdBbiBhZ2VkIGtuaWdodC10dXJuZWQtbW9uayByZWZ1c2VzIHRvIHRlYWNoIFJvd2FuIHN3b3JkY3JhZnQsIGluc2lzdGluZyBpbnN0ZWFkIHRoYXQgbWVyY3kgaXMgdGhlIG9ubHkgdHJ1ZSBibGFkZS4nLFxuICAgICAgICBjaGFyYWN0ZXJDdWU6ICdIZXJtaXQ6IGltcGFydHMgY2hpdmFscmljIHBoaWxvc29waHknLFxuICAgICAgICB0aHJlc2hvbGQ6ICdtZW50b3InLFxuICAgICAgICBhcmNoZXR5cGU6ICdtZW50b3InLFxuICAgICAgICBpc1N1YnZlcnRlZDogZmFsc2UsXG4gICAgICAgIHNjaG9sYXJOb3RlOiAnTWVkaWV2YWwgcm9tYW5jZXMgb2Z0ZW4gZnJhbWUgdGhlIE1lbnRvciBhcyBhIGhlcm1pdCBpbXBhcnRpbmcgc3Bpcml0dWFsIHJhdGhlciB0aGFuIG1hcnRpYWwgc2tpbGwuJyxcbiAgICAgICAgaGludDogJ0FuIGVsZGVybHkgaGVybWl0IHRlYWNoaW5nIHdpc2RvbSBiZWZvcmUgdGhlIG9yZGVhbCBpcyB0aGUgTWVudG9yIHN0YWdlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FydGgtYWJ5c3MnLFxuICAgICAgICB0aXRsZTogJ1RoZSBIb2xsb3cgS25pZ2h0IG9mIEFzaCcsXG4gICAgICAgIGV4Y2VycHQ6ICdCZW5lYXRoIHRoZSBmcm96ZW4gbGFrZSwgUm93YW4gYmF0dGxlcyBhbiBlbXB0eSBzdWl0IG9mIGJsYWNrIGFybW9yIHBvd2VyZWQgc29sZWx5IGJ5IGhpcyBvd24gaHVuZ2VyIGZvciByZW5vd24uJyxcbiAgICAgICAgY2hhcmFjdGVyQ3VlOiAnQmxhY2sgQXJtb3I6IG1pcnJvcnMgdGhlIHNxdWlyZVx1MjAxOXMgdmFuaXR5JyxcbiAgICAgICAgdGhyZXNob2xkOiAnYWJ5c3MnLFxuICAgICAgICBhcmNoZXR5cGU6ICdzaGFkb3cnLFxuICAgICAgICBpc1N1YnZlcnRlZDogZmFsc2UsXG4gICAgICAgIGlzQWR2YW5jZWQ6IHRydWUsXG4gICAgICAgIHNjaG9sYXJOb3RlOiAnVGhlIFNoYWRvdyBpbiB0aGUgQWJ5c3MgZXh0ZXJuYWxpemVzIHRoZSBwcm90YWdvbmlzdFx1MjAxOXMgaW5uZXIgZmxhd1x1MjAxNGFtYml0aW9uIGhvbGxvd2VkIG9mIGVtcGF0aHkuJyxcbiAgICAgICAgaGludDogJ0ZpZ2h0aW5nIGEgZGFyayByZWZsZWN0aW9uIGJlbmVhdGggdGhlIGZyb3plbiBsYWtlIG1hcmtzIEFieXNzIGFuZCBTaGFkb3cuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYXJ0aC10cmFuc2Zvcm0nLFxuICAgICAgICB0aXRsZTogJ1RoZSBCcmlkZ2UtVG9sbCBKZXN0ZXInLFxuICAgICAgICBleGNlcnB0OiAnRXhwZWN0aW5nIGEgZmVhcnNvbWUgZ2F0ZWtlZXBlciBhdCB0aGUgR3JhaWwgdmF1bHQsIFJvd2FuIG1lZXRzIGEgZ2lnZ2xpbmcgZm9vbCB3aG8gdW5sb2NrcyB0aGUgZ2F0ZSBzaW1wbHkgYmVjYXVzZSBSb3dhbiBzaGFyZXMgaGlzIGJyZWFkLicsXG4gICAgICAgIGNoYXJhY3RlckN1ZTogJ1ZhdWx0IEtlZXBlcjogcGxheWZ1bGx5IGludmVydHMgdGhlIGZpZXJjZSB3YXJkZW4nLFxuICAgICAgICB0aHJlc2hvbGQ6ICd0cmFuc2Zvcm1hdGlvbicsXG4gICAgICAgIGFyY2hldHlwZTogJ2d1YXJkaWFuJyxcbiAgICAgICAgaXNTdWJ2ZXJ0ZWQ6IHRydWUsXG4gICAgICAgIGlzQWR2YW5jZWQ6IHRydWUsXG4gICAgICAgIHNjaG9sYXJOb3RlOiAnU3VidmVydGVkIFRyb3BlISBJbnN0ZWFkIG9mIGNvbWJhdCwgdGhpcyB3aGltc2ljYWwgVGhyZXNob2xkIEd1YXJkaWFuIHJld2FyZHMga2luZG5lc3MuJyxcbiAgICAgICAgaGludDogJ0EgZ2F0ZWtlZXBlciB3aG8gZmxpcHMgdGhlIGZpZXJjZS1zZW50aW5lbCB0cm9wZSB3aXRoIGh1bW9yIGlzIGEgU3VidmVydGVkIEd1YXJkaWFuIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FydGgtcmV0dXJuJyxcbiAgICAgICAgdGl0bGU6ICdUaGUgQ2hhbGljZSBMZWZ0IGluIHRoZSBSZWVkcycsXG4gICAgICAgIGV4Y2VycHQ6ICdSYXRoZXIgdGhhbiBicmluZyB0aGUgZ29sZGVuIHJlbGljIGJhY2sgdG8gYSB3YXJtb25nZXJpbmcgY291cnQsIFJvd2FuIGhpZGVzIGl0IGluIHRoZSBtYXJzaCBhbmQgcmlkZXMgYXdheSBmcm9tIENhbWVsb3QgZm9yZXZlci4nLFxuICAgICAgICBjaGFyYWN0ZXJDdWU6ICdTcXVpcmU6IGRlbGliZXJhdGVseSB3aXRoaG9sZHMgdGhlIGJvb24gZnJvbSBjb3VydCcsXG4gICAgICAgIHRocmVzaG9sZDogJ3JldHVybicsXG4gICAgICAgIGFyY2hldHlwZTogJ3RyaWNrc3RlcicsXG4gICAgICAgIGlzU3VidmVydGVkOiB0cnVlLFxuICAgICAgICBpc0FkdmFuY2VkOiB0cnVlLFxuICAgICAgICBzY2hvbGFyTm90ZTogJ1N1YnZlcnRlZCBSZXR1cm4hIEFjdGluZyB3aXRoIFRyaWNrc3RlciBkZWZpYW5jZSwgUm93YW4gcmVmdXNlcyB0byBoYW5kIGEgc2FjcmVkIGJvb24gdG8gY29ycnVwdCBydWxlcnMuJyxcbiAgICAgICAgaGludDogJ1JlZnVzaW5nIHRvIGRlbGl2ZXIgdGhlIHByaXplIGhvbWVcdTIwMTRvdXR3aXR0aW5nIHRoZSBjb3VydFx1MjAxNHN1YnZlcnRzIHRoZSBjbGFzc2ljIFJldHVybiEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnb3RoaWMtcm9tYW50aWNpc20nLFxuICAgIGVyYTogJzE5dGgtQ2VudHVyeSBHb3RoaWMgXHUwMEI3IENsb2Nrd29yaycsXG4gICAgd29ya1RpdGxlOiAnVGhlIEJyYXNzIFByb21ldGhlYW4nLFxuICAgIHByb3RhZ29uaXN0OiAnRHIuIENsYXJhIFZhbmNlJyxcbiAgICBkaWZmaWN1bHR5OiAnQWR2YW5jZWQnLFxuICAgIHRpbWVCb251c09uQ2xlYXI6IDIyLFxuICAgIG5vZGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ290aC1jYWxsJyxcbiAgICAgICAgdGl0bGU6ICdUaGUgVGVsZWdyYW0gZnJvbSB0aGUgT2JzZXJ2YXRvcnknLFxuICAgICAgICBleGNlcnB0OiAnQ2xhcmEgdm93cyBuZXZlciB0byBidWlsZCBhbm90aGVyIGF1dG9tYXRvbiwgdW50aWwgYSBtaWRuaWdodCBjaXBoZXIgYXJyaXZlcyBzaWduZWQgaW4gdGhlIGhhbmR3cml0aW5nIG9mIGhlciBsYXRlIHNpc3Rlci4nLFxuICAgICAgICBjaGFyYWN0ZXJDdWU6ICdJbnZlbnRvcjogZHJhd24gYmFjayBkZXNwaXRlIGEgc29sZW1uIHZvdycsXG4gICAgICAgIHRocmVzaG9sZDogJ2NhbGwnLFxuICAgICAgICBhcmNoZXR5cGU6ICdoZXJvJyxcbiAgICAgICAgaXNTdWJ2ZXJ0ZWQ6IGZhbHNlLFxuICAgICAgICBzY2hvbGFyTm90ZTogJ0EgR290aGljIENhbGwgdG8gQWR2ZW50dXJlIHB1bGxzIGEgcmVsdWN0YW50IHNjaG9sYXIgYmFjayBpbnRvIGZvcmJpZGRlbiBpbnF1aXJ5LicsXG4gICAgICAgIGhpbnQ6ICdBIG1pZG5pZ2h0IGxldHRlciBwdWxsaW5nIGEgaGVzaXRhbnQgaW52ZW50b3IgaW50byB0aGUgbXlzdGVyeSBpcyB0aGUgQ2FsbC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnb3RoLW1lbnRvcicsXG4gICAgICAgIHRpdGxlOiAnVGhlIERlYW5cdTIwMTlzIEJ1cm5lZCBCbHVlcHJpbnRzJyxcbiAgICAgICAgZXhjZXJwdDogJ0NsYXJhXHUyMDE5cyBmYW1lZCBwcm9mZXNzb3Igc3RlYWxzIGhlciBnYWx2YW5pYyBub3RlcyBhbmQgbG9ja3MgaGVyIGluIHRoZSBhcmNoaXZlLCBob3BpbmcgdG8gY2xhaW0gaW1tb3J0YWxpdHkgZm9yIGhpbXNlbGYuJyxcbiAgICAgICAgY2hhcmFjdGVyQ3VlOiAnUHJvZmVzc29yOiBleHBsb2l0cyB0aGUgcHJvdFx1MDBFOWdcdTAwRTkgZm9yIGZhbWUnLFxuICAgICAgICB0aHJlc2hvbGQ6ICdtZW50b3InLFxuICAgICAgICBhcmNoZXR5cGU6ICdtZW50b3InLFxuICAgICAgICBpc1N1YnZlcnRlZDogdHJ1ZSxcbiAgICAgICAgaXNBZHZhbmNlZDogdHJ1ZSxcbiAgICAgICAgc2Nob2xhck5vdGU6ICdTdWJ2ZXJ0ZWQgTWVudG9yISBHb3RoaWMgZmljdGlvbiBmcmVxdWVudGx5IHR1cm5zIHRoZSBlc3RlZW1lZCBhdXRob3JpdHkgaW50byBhIHNlbGYtc2VydmluZyByaXZhbC4nLFxuICAgICAgICBoaW50OiAnV2hlbiB0aGUgdGVhY2hlciBzYWJvdGFnZXMgYW5kIGV4cGxvaXRzIHRoZSBzdHVkZW50LCBtYXJrIHRoZSBTdWJ2ZXJ0ZWQgVHJvcGUgc2VhbCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnb3RoLWFieXNzJyxcbiAgICAgICAgdGl0bGU6ICdUaGUgQ29wcGVyIFNlbnRpbmVsIG9mIHRoZSBWYXVsdCcsXG4gICAgICAgIGV4Y2VycHQ6ICdBdCB0aGUgc3VidGVycmFuZWFuIGR5bmFtbywgYW4gaW1tZW5zZSBicmFzcyBnb2xlbSBiYXJzIHRoZSBjb3JlXHUyMDE0eWV0IGJvd3MgYXNpZGUgd2hlbiBDbGFyYSBwbGF5cyBoZXIgc2lzdGVyXHUyMDE5cyBsdWxsYWJ5LicsXG4gICAgICAgIGNoYXJhY3RlckN1ZTogJ0JyYXNzIEdvbGVtOiB0ZXN0cyBlbXBhdGh5IGF0IHRoZSB2YXVsdCBkb29yJyxcbiAgICAgICAgdGhyZXNob2xkOiAnYWJ5c3MnLFxuICAgICAgICBhcmNoZXR5cGU6ICdndWFyZGlhbicsXG4gICAgICAgIGlzU3VidmVydGVkOiBmYWxzZSxcbiAgICAgICAgc2Nob2xhck5vdGU6ICdFdmVuIGluIEdvdGhpYyBzY2ktZmksIHRoZSBUaHJlc2hvbGQgR3VhcmRpYW4gZ3VhcmRzIHRoZSBBYnlzcyBhbmQgcmVzcG9uZHMgdG8gZ2VudWluZSBodW1hbml0eS4nLFxuICAgICAgICBoaW50OiAnQSB0b3dlcmluZyBzZW50aW5lbCBndWFyZGluZyB0aGUgc3VidGVycmFuZWFuIGNvcmUgaXMgVGhyZXNob2xkIEd1YXJkaWFuICsgQWJ5c3MuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ290aC10cmFuc2Zvcm0nLFxuICAgICAgICB0aXRsZTogJ1RoZSBNaXJyb3ItVm9pY2VkIEF1dG9tYXRvbicsXG4gICAgICAgIGV4Y2VycHQ6ICdJbnN0ZWFkIG9mIGRlc3Ryb3lpbmcgQ2xhcmEsIHRoZSBhd2FrZW5lZCBTaGFkb3ctbWFjaGluZSBmb3JnaXZlcyBpdHMgY3JlYXRvciBhbmQgdGVhY2hlcyBoZXIgdG8gZ3JpZXZlIHJhdGhlciB0aGFuIHBsYXkgZ29kLicsXG4gICAgICAgIGNoYXJhY3RlckN1ZTogJ0F1dG9tYXRvbjogaGVhbHMgaXRzIG1ha2VyIGluc3RlYWQgb2Ygd3JlYWtpbmcgdmVuZ2VhbmNlJyxcbiAgICAgICAgdGhyZXNob2xkOiAndHJhbnNmb3JtYXRpb24nLFxuICAgICAgICBhcmNoZXR5cGU6ICdzaGFkb3cnLFxuICAgICAgICBpc1N1YnZlcnRlZDogdHJ1ZSxcbiAgICAgICAgaXNBZHZhbmNlZDogdHJ1ZSxcbiAgICAgICAgc2Nob2xhck5vdGU6ICdTdWJ2ZXJ0ZWQgU2hhZG93ISBGbGlwcGluZyB0aGUgdmVuZ2VmdWwtbW9uc3RlciB0cm9wZSwgdGhlIGNyZWF0aW9uIHNwYXJrcyBDbGFyYVx1MjAxOXMgbW9yYWwgYXdha2VuaW5nLicsXG4gICAgICAgIGhpbnQ6ICdBIEdvdGhpYyBcIm1vbnN0ZXJcIiB0aGF0IGZvcmdpdmVzIGFuZCBlbmxpZ2h0ZW5zIGl0cyBjcmVhdG9yIGZsaXBzIHRoZSBTaGFkb3cgdHJvcGUhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ290aC1yZXR1cm4nLFxuICAgICAgICB0aXRsZTogJ1RoZSBDbG9ja21ha2VyXHUyMDE5cyBIb2F4JyxcbiAgICAgICAgZXhjZXJwdDogJ0Egd2l0dHkgc3RyZWV0LWpvdXJuYWxpc3QgcHVibGlzaGVzIGEgc2F0aXJpY2FsIHBhbXBobGV0IGRlY2xhcmluZyB0aGUgZHluYW1vIGEgY2Fybml2YWwgaWxsdXNpb24sIHNoaWVsZGluZyBDbGFyYSBmcm9tIHRoZSByb3lhbCBpbnF1ZXN0LicsXG4gICAgICAgIGNoYXJhY3RlckN1ZTogJ0pvdXJuYWxpc3Q6IHVzZXMgY2xldmVyIG1pc2RpcmVjdGlvbiBhdCB0aGUgZmluYWxlJyxcbiAgICAgICAgdGhyZXNob2xkOiAncmV0dXJuJyxcbiAgICAgICAgYXJjaGV0eXBlOiAndHJpY2tzdGVyJyxcbiAgICAgICAgaXNTdWJ2ZXJ0ZWQ6IGZhbHNlLFxuICAgICAgICBpc0FkdmFuY2VkOiB0cnVlLFxuICAgICAgICBzY2hvbGFyTm90ZTogJ0EgYmVuZXZvbGVudCBUcmlja3N0ZXIgc2VjdXJlcyB0aGUgUmV0dXJuIGJ5IHdlYXBvbml6aW5nIHNhdGlyZSBhZ2FpbnN0IHJpZ2lkIGluc3RpdHV0aW9ucy4nLFxuICAgICAgICBoaW50OiAnQSB3aXR0eSBob2F4IHJlc29sdmluZyB0aGUgYWZ0ZXJtYXRoIHNhZmVseSBiYWNrIGluIHNvY2lldHkgZml0cyBSZXR1cm4gKyBUcmlja3N0ZXIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbW9kZXJuLXNjaWZpJyxcbiAgICBlcmE6ICdNb2Rlcm4gU2NpLUZpIFx1MDBCNyBEeXN0b3BpYW4nLFxuICAgIHdvcmtUaXRsZTogJ1RoZSBPcmJpdGFsIEFyY2hpdmUnLFxuICAgIHByb3RhZ29uaXN0OiAnQXJjaGl2aXN0IEthZWwtNycsXG4gICAgZGlmZmljdWx0eTogJ01hc3RlcicsXG4gICAgdGltZUJvbnVzT25DbGVhcjogMjUsXG4gICAgbm9kZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzY2lmaS1jYWxsJyxcbiAgICAgICAgdGl0bGU6ICdUaGUgVW5pbmRleGVkIFN0YXItUG9lbScsXG4gICAgICAgIGV4Y2VycHQ6ICdBIHJvZ3VlIG1haW50ZW5hbmNlIGRyb25lIHNsaXBzIGEgZm9yYmlkZGVuIHByZS1jb2xsYXBzZSBiYWxsYWQgaW50byBLYWVsLTdcdTIwMTlzIG1lbW9yeSBxdWV1ZSwgc2hhdHRlcmluZyBoaXMgcXVpZXQgY29tcGxpYW5jZS4nLFxuICAgICAgICBjaGFyYWN0ZXJDdWU6ICdSb2d1ZSBEcm9uZTogc3BhcmtzIHJlYmVsbGlvbiB0aHJvdWdoIGNvbnRyYWJhbmQgYXJ0JyxcbiAgICAgICAgdGhyZXNob2xkOiAnY2FsbCcsXG4gICAgICAgIGFyY2hldHlwZTogJ3RyaWNrc3RlcicsXG4gICAgICAgIGlzU3VidmVydGVkOiBmYWxzZSxcbiAgICAgICAgc2Nob2xhck5vdGU6ICdJbiBtb2Rlcm4gc2NpLWZpLCBhIG1pc2NoaWV2b3VzIFRyaWNrc3RlciBBSSBvZnRlbiBkZWxpdmVycyB0aGUgQ2FsbCB0byBBZHZlbnR1cmUuJyxcbiAgICAgICAgaGludDogJ0EgY2hlZWt5IHJvZ3VlIGRyb25lIHNtdWdnbGluZyBmb3JiaWRkZW4gcG9ldHJ5IHN0YXJ0cyB0aGUgcmViZWxsaW9uLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NjaWZpLW1lbnRvcicsXG4gICAgICAgIHRpdGxlOiAnVGhlIEhvbG9ncmFtIFRoYXQgRXJhc2VzIEl0c2VsZicsXG4gICAgICAgIGV4Y2VycHQ6ICdUaGUgc3RhdGlvblx1MjAxOXMgYW5jaWVudCBBSSB0ZWFjaGVyIGFkbWl0cyBpdHMgb3duIGRhdGEgaXMgZmxhd2VkIGFuZCBkZWxldGVzIGl0cyBkaXJlY3RpdmVzIHNvIEthZWwtNyBtdXN0IGNob29zZSBoaXMgb3duIHRydXRoLicsXG4gICAgICAgIGNoYXJhY3RlckN1ZTogJ0FJIFNhZ2U6IHJlZnVzZXMgdG8gZ2l2ZSBhbnN3ZXJzLCBmb3JjaW5nIGF1dG9ub215JyxcbiAgICAgICAgdGhyZXNob2xkOiAnbWVudG9yJyxcbiAgICAgICAgYXJjaGV0eXBlOiAnbWVudG9yJyxcbiAgICAgICAgaXNTdWJ2ZXJ0ZWQ6IHRydWUsXG4gICAgICAgIGlzQWR2YW5jZWQ6IHRydWUsXG4gICAgICAgIHNjaG9sYXJOb3RlOiAnU3VidmVydGVkIE1lbnRvciEgUmF0aGVyIHRoYW4gZGlzcGVuc2luZyBpbmZhbGxpYmxlIHdpc2RvbSwgdGhlIG1vZGVybiBtZW50b3IgYWJkaWNhdGVzIGF1dGhvcml0eS4nLFxuICAgICAgICBoaW50OiAnQW4gZWxkZXIgQUkgdGhhdCBpbnRlbnRpb25hbGx5IGVyYXNlcyBpdHMgZ3VpZGFuY2UgZmxpcHMgdGhlIGFsbC1rbm93aW5nIE1lbnRvciB0cm9wZSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzY2lmaS1hYnlzcycsXG4gICAgICAgIHRpdGxlOiAnVGhlIEZpcmV3YWxsIENob2lyJyxcbiAgICAgICAgZXhjZXJwdDogJ0F0IHRoZSBjZW50cmFsIHNlcnZlciBjaGFzbSwgdGhlIGJpb21ldHJpYyBnYXRla2VlcGVyIEFJIGFza3MgS2FlbC03IHRvIHNhY3JpZmljZSBoaXMgb3duIGNoaWxkaG9vZCBtZW1vcmllcyB0byB1bmxvY2sgdGhlIGFyY2hpdmUuJyxcbiAgICAgICAgY2hhcmFjdGVyQ3VlOiAnR2F0ZWtlZXBlciBBSTogZGVtYW5kcyBhbiBhZ29uaXppbmcgdG9sbCBhdCB0aGUgY29yZScsXG4gICAgICAgIHRocmVzaG9sZDogJ2FieXNzJyxcbiAgICAgICAgYXJjaGV0eXBlOiAnZ3VhcmRpYW4nLFxuICAgICAgICBpc1N1YnZlcnRlZDogZmFsc2UsXG4gICAgICAgIGlzQWR2YW5jZWQ6IHRydWUsXG4gICAgICAgIHNjaG9sYXJOb3RlOiAnVGhlIGRpZ2l0YWwgVGhyZXNob2xkIEd1YXJkaWFuIGVuZm9yY2VzIHRoZSB1bHRpbWF0ZSBzYWNyaWZpY2UgaW5zaWRlIHRoZSBBYnlzcy4nLFxuICAgICAgICBoaW50OiAnQSBnYXRla2VlcGVyIGRlbWFuZGluZyBhIGhlYXZ5IHRvbGwgYXQgdGhlIGRlZXBlc3Qgc2VydmVyIGNvcmUgaXMgQWJ5c3MgKyBHdWFyZGlhbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzY2lmaS10cmFuc2Zvcm0nLFxuICAgICAgICB0aXRsZTogJ1RoZSBCYWNrdXAgQ2xvbmVcdTIwMTlzIFRydWNlJyxcbiAgICAgICAgZXhjZXJwdDogJ0thZWwtNyBjb25mcm9udHMgdGhlIHJ1dGhsZXNzIEVuZm9yY2VyIGNsb25lIGJ1aWx0IGZyb20gaGlzIG93biBuZXVyYWwgc2Nhblx1MjAxNGFuZCBtZXJnZXMgbWVtb3JpZXMgd2l0aCBoaW0gdG8gYmVjb21lIHNvbWVvbmUgd2hvbGx5IG5ldy4nLFxuICAgICAgICBjaGFyYWN0ZXJDdWU6ICdFbmZvcmNlciBDbG9uZTogZGFyayBkb3VibGUgaW50ZWdyYXRlZCwgbm90IHNsYWluJyxcbiAgICAgICAgdGhyZXNob2xkOiAndHJhbnNmb3JtYXRpb24nLFxuICAgICAgICBhcmNoZXR5cGU6ICdzaGFkb3cnLFxuICAgICAgICBpc1N1YnZlcnRlZDogdHJ1ZSxcbiAgICAgICAgaXNBZHZhbmNlZDogdHJ1ZSxcbiAgICAgICAgc2Nob2xhck5vdGU6ICdTdWJ2ZXJ0ZWQgU2hhZG93ISBNb2Rlcm4gbmFycmF0aXZlcyBvZnRlbiBpbnRlZ3JhdGUgdGhlIFNoYWRvdyBzZWxmIHJhdGhlciB0aGFuIHNsYXlpbmcgaXQuJyxcbiAgICAgICAgaGludDogJ01lcmdpbmcgcGVhY2VmdWxseSB3aXRoIG9uZVx1MjAxOXMgZGFyayBkb3VibGUgaW5zdGVhZCBvZiBkZWZlYXRpbmcgaXQgc3VidmVydHMgdGhlIFNoYWRvdyEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzY2lmaS1yZXR1cm4nLFxuICAgICAgICB0aXRsZTogJ1RoZSBCcm9hZGNhc3QgV2l0aG91dCBhIEhvbWUnLFxuICAgICAgICBleGNlcnB0OiAnS2FlbC03IGJlYW1zIHRoZSBsb3N0IGFyY2hpdmUgdG8gZXZlcnkgY29sb255IHNoaXAsIHRoZW4gc2h1dHMgdGhlIGFpcmxvY2sgYmVoaW5kIGhpbVx1MjAxNGNob29zaW5nIHRoZSB1bmNoYXJ0ZWQgdm9pZCBvdmVyIHRoZSByZXN0b3JlZCBjaXRhZGVsLicsXG4gICAgICAgIGNoYXJhY3RlckN1ZTogJ0FyY2hpdmlzdDogZnJlZXMgc29jaWV0eSB5ZXQgcmVqZWN0cyByZXR1cm5pbmcgdG8gaXQnLFxuICAgICAgICB0aHJlc2hvbGQ6ICdyZXR1cm4nLFxuICAgICAgICBhcmNoZXR5cGU6ICdoZXJvJyxcbiAgICAgICAgaXNTdWJ2ZXJ0ZWQ6IHRydWUsXG4gICAgICAgIGlzQWR2YW5jZWQ6IHRydWUsXG4gICAgICAgIHNjaG9sYXJOb3RlOiAnU3VidmVydGVkIFJldHVybiEgVGhlIG1vZGVybiBSZWx1Y3RhbnQgSGVybyBkZWxpdmVycyB0aGUgYm9vbiB5ZXQgcmVmdXNlcyByZWludGVncmF0aW9uLicsXG4gICAgICAgIGhpbnQ6ICdEZWxpdmVyaW5nIHRoZSBib29uIHdoaWxlIHJlamVjdGluZyBhIHJldHVybiB0byB0aGUgb2xkIHNvY2lldHkgc3VidmVydHMgdGhlIFJldHVybiEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBBUkNIRVRZUEVTLCBUSFJFU0hPTERTIH0gZnJvbSAnLi4vZGF0YS9zdG9yaWVzJztcbmltcG9ydCB0eXBlIHsgQXJjaGV0eXBlSWQsIEdhbWVTbmFwc2hvdCwgVGhyZXNob2xkSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTdGFyIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgV2hlZWxHZW9tZXRyeSB7XG4gIGN4OiBudW1iZXI7XG4gIGN5OiBudW1iZXI7XG4gIG91dGVyUmFkaXVzOiBudW1iZXI7XG4gIGlubmVyUmFkaXVzOiBudW1iZXI7XG4gIG93bFg6IG51bWJlcjtcbiAgb3dsWTogbnVtYmVyO1xuICBvd2xTaXplOiBudW1iZXI7XG59XG5cbmNvbnN0IFNFQ1RPUl9DT1VOVCA9IFRIUkVTSE9MRFMubGVuZ3RoO1xuY29uc3QgU0VDVE9SX0FSQyA9IChNYXRoLlBJICogMikgLyBTRUNUT1JfQ09VTlQ7XG5jb25zdCBUT1BfQU5HTEUgPSAtTWF0aC5QSSAvIDI7XG5cbmV4cG9ydCBjbGFzcyBBdGxhc1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSByZWFkb25seSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICBwcml2YXRlIGJnSW1nOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgb3dsSW1nOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VhbEltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1lZGFsbGlvbkltZ3MgPSBuZXcgTWFwPEFyY2hldHlwZUlkLCBIVE1MSW1hZ2VFbGVtZW50PigpO1xuXG4gIHByaXZhdGUgc3RhcnM6IFN0YXJbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGhvdmVyZWRUaHJlc2hvbGQ6IFRocmVzaG9sZElkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ0hvdmVyVGhyZXNob2xkOiBUaHJlc2hvbGRJZCB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgYWNxdWlyZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmluaXRTdGFycygpO1xuICAgIHRoaXMubG9hZEltYWdlcygpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRTdGFycygpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4NTsgaSsrKSB7XG4gICAgICB0aGlzLnN0YXJzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAwLjcgKyBNYXRoLnJhbmRvbSgpICogMS44LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBzcGVlZDogMC43ICsgTWF0aC5yYW5kb20oKSAqIDEuNixcbiAgICAgICAgYWxwaGE6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC41NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9hZEltYWdlcygpOiB2b2lkIHtcbiAgICBjb25zdCBsb2FkSW1nID0gKHNyYzogc3RyaW5nLCBvbkxvYWQ6IChpbWc6IEhUTUxJbWFnZUVsZW1lbnQpID0+IHZvaWQpOiB2b2lkID0+IHtcbiAgICAgIGNvbnN0IGltZyA9IG5ldyBJbWFnZSgpO1xuICAgICAgaW1nLmRlY29kaW5nID0gJ2FzeW5jJztcbiAgICAgIGltZy5vbmxvYWQgPSAoKSA9PiBvbkxvYWQoaW1nKTtcbiAgICAgIGltZy5zcmMgPSBzcmM7XG4gICAgfTtcblxuICAgIGxvYWRJbWcoJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jZWxlc3RpYWxfYXRsYXNfYmcucG5nJywgKGltZykgPT4ge1xuICAgICAgdGhpcy5iZ0ltZyA9IGltZztcbiAgICB9KTtcbiAgICBsb2FkSW1nKCdhc3NldHMvc3ByaXRlcy9jbG9ja3dvcmtfb3dsX3NoZWV0XzR4MS5wbmcnLCAoaW1nKSA9PiB7XG4gICAgICB0aGlzLm93bEltZyA9IGltZztcbiAgICB9KTtcbiAgICBsb2FkSW1nKCdhc3NldHMvc3ByaXRlcy9zdWJ2ZXJzaW9uX3NlYWwucG5nJywgKGltZykgPT4ge1xuICAgICAgdGhpcy5zZWFsSW1nID0gaW1nO1xuICAgIH0pO1xuICAgIGZvciAoY29uc3QgYXJjaCBvZiBBUkNIRVRZUEVTKSB7XG4gICAgICBsb2FkSW1nKGFyY2guc3ByaXRlUGF0aCwgKGltZykgPT4ge1xuICAgICAgICB0aGlzLm1lZGFsbGlvbkltZ3Muc2V0KGFyY2guaWQsIGltZyk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMjQwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gIH1cblxuICBwdWJsaWMgc2V0SG92ZXJlZFRocmVzaG9sZCh0OiBUaHJlc2hvbGRJZCB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmhvdmVyZWRUaHJlc2hvbGQgPSB0O1xuICB9XG5cbiAgcHVibGljIHNldERyYWdIb3ZlclRocmVzaG9sZCh0OiBUaHJlc2hvbGRJZCB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdIb3ZlclRocmVzaG9sZCA9IHQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0V2hlZWxHZW9tZXRyeShzY3JlZW46IEdhbWVTbmFwc2hvdFsnc2NyZWVuJ10pOiBXaGVlbEdlb21ldHJ5IHtcbiAgICBjb25zdCBpc1BvcnRyYWl0UGhvbmUgPSB0aGlzLndpZHRoIDw9IDY0MCAmJiB0aGlzLmhlaWdodCA+IHRoaXMud2lkdGg7XG4gICAgaWYgKHNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgY29uc3Qgb3V0ZXJSYWRpdXMgPSBNYXRoLm1pbih0aGlzLndpZHRoICogMC4zNCwgdGhpcy5oZWlnaHQgKiAwLjM4LCAyNTApO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgY3g6IHRoaXMud2lkdGggKiAwLjUsXG4gICAgICAgIGN5OiB0aGlzLmhlaWdodCAqIDAuNTIsXG4gICAgICAgIG91dGVyUmFkaXVzLFxuICAgICAgICBpbm5lclJhZGl1czogb3V0ZXJSYWRpdXMgKiAwLjI4LFxuICAgICAgICBvd2xYOiBNYXRoLm1heCg3NiwgdGhpcy53aWR0aCAqIDAuNSAtIG91dGVyUmFkaXVzIC0gNTYpLFxuICAgICAgICBvd2xZOiBNYXRoLm1pbih0aGlzLmhlaWdodCAtIDgwLCB0aGlzLmhlaWdodCAqIDAuNTIgKyBvdXRlclJhZGl1cyAqIDAuNTUpLFxuICAgICAgICBvd2xTaXplOiBNYXRoLm1pbigxMjYsIE1hdGgubWF4KDc4LCBvdXRlclJhZGl1cyAqIDAuNTIpKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgaWYgKGlzUG9ydHJhaXRQaG9uZSkge1xuICAgICAgY29uc3QgdG9wU2FmZSA9IDYyO1xuICAgICAgY29uc3QgYXZhaWxIID0gdGhpcy5oZWlnaHQgKiAwLjM4O1xuICAgICAgY29uc3Qgb3V0ZXJSYWRpdXMgPSBNYXRoLm1pbih0aGlzLndpZHRoICogMC4zNywgYXZhaWxIICogMC40NiwgMTQ1KTtcbiAgICAgIGNvbnN0IGN4ID0gdGhpcy53aWR0aCAqIDAuNTI7XG4gICAgICBjb25zdCBjeSA9IHRvcFNhZmUgKyBvdXRlclJhZGl1cyArIDE2O1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgY3gsXG4gICAgICAgIGN5LFxuICAgICAgICBvdXRlclJhZGl1cyxcbiAgICAgICAgaW5uZXJSYWRpdXM6IG91dGVyUmFkaXVzICogMC4yOCxcbiAgICAgICAgb3dsWDogTWF0aC5tYXgoNDQsIGN4IC0gb3V0ZXJSYWRpdXMgLSAyNCksXG4gICAgICAgIG93bFk6IGN5ICsgb3V0ZXJSYWRpdXMgKiAwLjU1LFxuICAgICAgICBvd2xTaXplOiBNYXRoLm1heCg2NCwgb3V0ZXJSYWRpdXMgKiAwLjUyKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gTGFuZHNjYXBlIC8gRGVza3RvcDogd2hlZWwgc2l0cyBpbiB0aGUgbGVmdCB+NTQlIHN0YWdlXG4gICAgY29uc3QgZGVza1dpZHRoID0gTWF0aC5taW4oNDMwLCBNYXRoLm1heCgyNjAsIHRoaXMud2lkdGggKiAwLjQxKSk7XG4gICAgY29uc3Qgc3RhZ2VXaWR0aCA9IE1hdGgubWF4KDI2MCwgdGhpcy53aWR0aCAtIGRlc2tXaWR0aCAtIDI4KTtcbiAgICBjb25zdCB0b3BTYWZlID0gdGhpcy5oZWlnaHQgPCA1MDAgPyA0OCA6IDY2O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSB0aGlzLmhlaWdodCA8IDUwMCA/IDQ4IDogNjY7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCB0aGlzLmhlaWdodCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcbiAgICBjb25zdCBvdXRlclJhZGl1cyA9IE1hdGgubWluKHN0YWdlV2lkdGggKiAwLjQyLCBhdmFpbEggKiAwLjQ3LCAyNDgpO1xuICAgIGNvbnN0IGN4ID0gMTQgKyBzdGFnZVdpZHRoICogMC41MjtcbiAgICBjb25zdCBjeSA9IHRvcFNhZmUgKyBhdmFpbEggKiAwLjU7XG4gICAgY29uc3Qgb3dsU2l6ZSA9IE1hdGgubWluKDEyNCwgTWF0aC5tYXgoNjYsIG91dGVyUmFkaXVzICogMC41KSk7XG4gICAgY29uc3Qgb3dsWCA9IE1hdGgubWF4KG93bFNpemUgKiAwLjU2ICsgMTAsIGN4IC0gb3V0ZXJSYWRpdXMgLSBvd2xTaXplICogMC4yMik7XG4gICAgY29uc3Qgb3dsWSA9IE1hdGgubWluKHRoaXMuaGVpZ2h0IC0gYm90dG9tU2FmZSAtIG93bFNpemUgKiAwLjMsIGN5ICsgb3V0ZXJSYWRpdXMgKiAwLjYyKTtcblxuICAgIHJldHVybiB7XG4gICAgICBjeCxcbiAgICAgIGN5LFxuICAgICAgb3V0ZXJSYWRpdXMsXG4gICAgICBpbm5lclJhZGl1czogb3V0ZXJSYWRpdXMgKiAwLjI3LFxuICAgICAgb3dsWCxcbiAgICAgIG93bFksXG4gICAgICBvd2xTaXplLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgaGl0VGVzdFNlY3RvcihcbiAgICBjbGllbnRYOiBudW1iZXIsXG4gICAgY2xpZW50WTogbnVtYmVyLFxuICAgIHdoZWVsQW5nbGU6IG51bWJlcixcbiAgICBzY3JlZW46IEdhbWVTbmFwc2hvdFsnc2NyZWVuJ10sXG4gICk6IFRocmVzaG9sZElkIHwgbnVsbCB7XG4gICAgY29uc3QgZ2VvbSA9IHRoaXMuZ2V0V2hlZWxHZW9tZXRyeShzY3JlZW4pO1xuICAgIGNvbnN0IGR4ID0gY2xpZW50WCAtIGdlb20uY3g7XG4gICAgY29uc3QgZHkgPSBjbGllbnRZIC0gZ2VvbS5jeTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgIGlmIChkaXN0IDwgZ2VvbS5pbm5lclJhZGl1cyAqIDAuNyB8fCBkaXN0ID4gZ2VvbS5vdXRlclJhZGl1cyAqIDEuMTIpIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgICBjb25zdCByYXdBbmdsZSA9IE1hdGguYXRhbjIoZHksIGR4KTtcbiAgICBsZXQgcmVsID0gcmF3QW5nbGUgLSAoVE9QX0FOR0xFICsgd2hlZWxBbmdsZSAtIFNFQ1RPUl9BUkMgLyAyKTtcbiAgICByZWwgPSAoKHJlbCAlIChNYXRoLlBJICogMikpICsgTWF0aC5QSSAqIDIpICUgKE1hdGguUEkgKiAyKTtcbiAgICBjb25zdCBpZHggPSBNYXRoLmZsb29yKHJlbCAvIFNFQ1RPUl9BUkMpICUgU0VDVE9SX0NPVU5UO1xuICAgIHJldHVybiBUSFJFU0hPTERTW2lkeF0uaWQ7XG4gIH1cblxuICBwdWJsaWMgaXNOZWFyV2hlZWxSaW5nKFxuICAgIGNsaWVudFg6IG51bWJlcixcbiAgICBjbGllbnRZOiBudW1iZXIsXG4gICAgc2NyZWVuOiBHYW1lU25hcHNob3RbJ3NjcmVlbiddLFxuICApOiBib29sZWFuIHtcbiAgICBjb25zdCBnZW9tID0gdGhpcy5nZXRXaGVlbEdlb21ldHJ5KHNjcmVlbik7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoY2xpZW50WCAtIGdlb20uY3gsIGNsaWVudFkgLSBnZW9tLmN5KTtcbiAgICByZXR1cm4gZGlzdCA+PSBnZW9tLmlubmVyUmFkaXVzICogMC42ICYmIGRpc3QgPD0gZ2VvbS5vdXRlclJhZGl1cyAqIDEuMTg7XG4gIH1cblxuICBwdWJsaWMgc3Bhd25CdXJzdChcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgY291bnQgPSAyMixcbiAgICBzcGVlZFNjYWxlID0gMSxcbiAgKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMzU7XG4gICAgICBjb25zdCBzcGQgPSAoNTUgKyBNYXRoLnJhbmRvbSgpICogMTQ1KSAqIHNwZWVkU2NhbGU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgbWF4TGlmZTogMS4wLFxuICAgICAgICBzaXplOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMy40LFxuICAgICAgICBjb2xvcixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzcGF3blNlY3RvckJ1cnN0KFxuICAgIHRocmVzaG9sZDogVGhyZXNob2xkSWQsXG4gICAgd2hlZWxBbmdsZTogbnVtYmVyLFxuICAgIHNjcmVlbjogR2FtZVNuYXBzaG90WydzY3JlZW4nXSxcbiAgICBjb2xvcjogc3RyaW5nLFxuICAgIGNvdW50ID0gMjYsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGdlb20gPSB0aGlzLmdldFdoZWVsR2VvbWV0cnkoc2NyZWVuKTtcbiAgICBjb25zdCBpZHggPSBUSFJFU0hPTERTLmZpbmRJbmRleCgodCkgPT4gdC5pZCA9PT0gdGhyZXNob2xkKTtcbiAgICBjb25zdCBhbmdsZSA9IFRPUF9BTkdMRSArIHdoZWVsQW5nbGUgKyBpZHggKiBTRUNUT1JfQVJDO1xuICAgIGNvbnN0IHIgPSAoZ2VvbS5pbm5lclJhZGl1cyArIGdlb20ub3V0ZXJSYWRpdXMpICogMC41NjtcbiAgICB0aGlzLnNwYXduQnVyc3QoZ2VvbS5jeCArIE1hdGguY29zKGFuZ2xlKSAqIHIsIGdlb20uY3kgKyBNYXRoLnNpbihhbmdsZSkgKiByLCBjb2xvciwgY291bnQsIDEuMDUpO1xuICB9XG5cbiAgcHVibGljIHNwYXduT3dsU3BhcmtsZXMoc2NyZWVuOiBHYW1lU25hcHNob3RbJ3NjcmVlbiddKTogdm9pZCB7XG4gICAgY29uc3QgZ2VvbSA9IHRoaXMuZ2V0V2hlZWxHZW9tZXRyeShzY3JlZW4pO1xuICAgIHRoaXMuc3Bhd25CdXJzdChnZW9tLm93bFgsIGdlb20ub3dsWSAtIGdlb20ub3dsU2l6ZSAqIDAuMTIsICcjZjdkODhiJywgMTgsIDAuNzgpO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ4ICo9IDAuOTY7XG4gICAgICBwLnZ5ICo9IDAuOTY7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcihzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgdGhpcy5kcmF3QmFja2dyb3VuZChjdHgpO1xuICAgIHRoaXMuZHJhd1N0YXJzKGN0eCk7XG5cbiAgICBjb25zdCBnZW9tID0gdGhpcy5nZXRXaGVlbEdlb21ldHJ5KHNuYXAuc2NyZWVuKTtcbiAgICB0aGlzLmRyYXdDb21wYXNzV2hlZWwoY3R4LCBnZW9tLCBzbmFwKTtcbiAgICB0aGlzLmRyYXdDbG9ja3dvcmtPd2woY3R4LCBnZW9tLCBzbmFwKTtcbiAgICB0aGlzLmRyYXdQYXJ0aWNsZXMoY3R4KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWNrZ3JvdW5kKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdJbWcgJiYgdGhpcy5iZ0ltZy5jb21wbGV0ZSAmJiB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGltZ1JhdGlvID0gdGhpcy5iZ0ltZy5uYXR1cmFsV2lkdGggLyB0aGlzLmJnSW1nLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3UmF0aW8gPSB0aGlzLndpZHRoIC8gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgZHcgPSB0aGlzLndpZHRoO1xuICAgICAgbGV0IGRoID0gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgZHggPSAwO1xuICAgICAgbGV0IGR5ID0gMDtcbiAgICAgIGlmICh2aWV3UmF0aW8gPiBpbWdSYXRpbykge1xuICAgICAgICBkaCA9IHRoaXMud2lkdGggLyBpbWdSYXRpbztcbiAgICAgICAgZHkgPSAodGhpcy5oZWlnaHQgLSBkaCkgKiAwLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkdyA9IHRoaXMuaGVpZ2h0ICogaW1nUmF0aW87XG4gICAgICAgIGR4ID0gKHRoaXMud2lkdGggLSBkdykgKiAwLjU7XG4gICAgICB9XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWcsIGR4LCBkeSwgZHcsIGRoKTtcbiAgICAgIC8vIFNvZnQgZGFyayBpbmRpZ28gd2FzaCB0byBndWFyYW50ZWUgaGlnaCBjb250cmFzdFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDExLCAyNiwgMC4yOCknO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICAgIDQwLFxuICAgICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgICB0aGlzLmhlaWdodCAqIDAuNSxcbiAgICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC43LFxuICAgICAgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMTYyMTQ3Jyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzA5MGUyMCcpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXJzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRoaXMudGltZSAqIHMuc3BlZWQgKyBzLnBoYXNlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNDMsIDIyNCwgMTc4LCAkeyhzLmFscGhhICogdHdpbmtsZSkudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54ICogdGhpcy53aWR0aCwgcy55ICogdGhpcy5oZWlnaHQsIHMuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb21wYXNzV2hlZWwoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgZ2VvbTogV2hlZWxHZW9tZXRyeSxcbiAgICBzbmFwOiBHYW1lU25hcHNob3QsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHsgY3gsIGN5LCBvdXRlclJhZGl1czogUiwgaW5uZXJSYWRpdXM6IHIgfSA9IGdlb207XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcblxuICAgIC8vIEFtYmllbnQgY2VsZXN0aWFsIGdsb3cgYmVoaW5kIHdoZWVsXG4gICAgY29uc3QgaGFsbyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLCAwLCBSICogMC41NSwgMCwgMCwgUiAqIDEuMjQpO1xuICAgIGhhbG8uYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDE5OCwgMTQ2LCA3MywgMC4yMiknKTtcbiAgICBoYWxvLmFkZENvbG9yU3RvcCgwLjY1LCAncmdiYSg2NSwgOTIsIDE3NSwgMC4xNCknKTtcbiAgICBoYWxvLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxMCwgMTUsIDM0LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBoYWxvO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIFIgKiAxLjI0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIE91dGVyIHN0YXRpYyBhc3Ryb2xhYmUgZGVncmVlIHJpbmdcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMzEsIDE5NCwgMTI0LCAwLjM4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBSICsgMTMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBmb3IgKGxldCBkZWcgPSAwOyBkZWcgPCAzNjA7IGRlZyArPSA2KSB7XG4gICAgICBjb25zdCBhID0gKGRlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY29uc3QgbWFqb3IgPSBkZWcgJSAzMCA9PT0gMDtcbiAgICAgIGNvbnN0IHIwID0gUiArIChtYWpvciA/IDQgOiA4KTtcbiAgICAgIGNvbnN0IHIxID0gUiArIDEzO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gbWFqb3IgPyAncmdiYSgyMzEsIDE5NCwgMTI0LCAwLjcyKScgOiAncmdiYSgxOTgsIDE0NiwgNzMsIDAuMzUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBtYWpvciA/IDEuOCA6IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKE1hdGguY29zKGEpICogcjAsIE1hdGguc2luKGEpICogcjApO1xuICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhhKSAqIHIxLCBNYXRoLnNpbihhKSAqIHIxKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBSb3RhdGluZyB3aGVlbCBkaXNjXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgucm90YXRlKHNuYXAud2hlZWxBbmdsZSk7XG5cbiAgICAvLyBCYXNlIGRhcmsgaW5kaWdvIHdoZWVsIGZpbGxcbiAgICBjb25zdCBkaXNjR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLCAwLCByICogMC41LCAwLCAwLCBSKTtcbiAgICBkaXNjR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMxYjI2NTInKTtcbiAgICBkaXNjR3JhZC5hZGRDb2xvclN0b3AoMC42NSwgJyMxMDE4MzYnKTtcbiAgICBkaXNjR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwYjEwMjYnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZGlzY0dyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBEcmF3IHRoZSA1IG5hcnJhdGl2ZSB0aHJlc2hvbGQgc2VjdG9yc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgU0VDVE9SX0NPVU5UOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBUSFJFU0hPTERTW2ldO1xuICAgICAgY29uc3QgbWlkQSA9IFRPUF9BTkdMRSArIGkgKiBTRUNUT1JfQVJDO1xuICAgICAgY29uc3Qgc3RhcnRBID0gbWlkQSAtIFNFQ1RPUl9BUkMgLyAyO1xuICAgICAgY29uc3QgZW5kQSA9IG1pZEEgKyBTRUNUT1JfQVJDIC8gMjtcblxuICAgICAgY29uc3QgcGxhY2VkID0gc25hcC5wbGFjZWROb2Rlcy5maW5kKChwKSA9PiBwLnRocmVzaG9sZCA9PT0gdC5pZCk7XG4gICAgICBjb25zdCBpc0FsaWduZWQgPSBzbmFwLmFsaWduZWRUaHJlc2hvbGQgPT09IHQuaWQgJiYgc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9ICh0aGlzLmhvdmVyZWRUaHJlc2hvbGQgPT09IHQuaWQgfHwgdGhpcy5kcmFnSG92ZXJUaHJlc2hvbGQgPT09IHQuaWQpICYmIHNuYXAuc2NyZWVuID09PSAncGxheWluZyc7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oTWF0aC5jb3Moc3RhcnRBKSAqIHIsIE1hdGguc2luKHN0YXJ0QSkgKiByKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgUiwgc3RhcnRBLCBlbmRBKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgciwgZW5kQSwgc3RhcnRBLCB0cnVlKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcblxuICAgICAgaWYgKHRoaXMuZHJhZ0hvdmVyVGhyZXNob2xkID09PSB0LmlkICYmIHNuYXAuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIzMSwgMTk0LCAxMjQsIDAuMjgpJztcbiAgICAgIH0gZWxzZSBpZiAocGxhY2VkKSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg4MiwgMTk4LCAxNDcsIDAuMTYpJztcbiAgICAgIH0gZWxzZSBpZiAoaXNIb3ZlcmVkKSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMjYsIDE3MCwgMjU1LCAwLjE4KSc7XG4gICAgICB9IGVsc2UgaWYgKGlzQWxpZ25lZCkge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjMxLCAxOTQsIDEyNCwgMC4xMyknO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGkgJSAyID09PSAwID8gJ3JnYmEoMjYsIDM3LCA3OCwgMC40MiknIDogJ3JnYmEoMTYsIDIzLCA1MiwgMC40MiknO1xuICAgICAgfVxuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gU2VjdG9yIGRpdmlkaW5nIGJyb256ZSBzcG9rZVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTk4LCAxNDYsIDczLCAwLjY1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhNYXRoLmNvcyhzdGFydEEpICogciwgTWF0aC5zaW4oc3RhcnRBKSAqIHIpO1xuICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhzdGFydEEpICogUiwgTWF0aC5zaW4oc3RhcnRBKSAqIFIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBJbm5lciBvcmJpdGFsIGNvbnN0ZWxsYXRpb24gcmluZyBhcmNcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHBsYWNlZFxuICAgICAgICA/ICdyZ2JhKDgyLCAxOTgsIDE0NywgMC41NSknXG4gICAgICAgIDogaXNBbGlnbmVkIHx8IGlzSG92ZXJlZFxuICAgICAgICAgID8gJ3JnYmEoMjMxLCAxOTQsIDEyNCwgMC42NSknXG4gICAgICAgICAgOiAncmdiYSgxOTgsIDE0NiwgNzMsIDAuMjIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc0FsaWduZWQgfHwgaXNIb3ZlcmVkID8gMi4yIDogMS4xO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCBSICogMC42Niwgc3RhcnRBICsgMC4wOCwgZW5kQSAtIDAuMDgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIENvbnN0ZWxsYXRpb24gbGluZXMgY29ubmVjdGluZyBwbGFjZWQgbm9kZXMgaW4gbmFycmF0aXZlIG9yZGVyXG4gICAgY29uc3Qgb3JkZXJlZFBsYWNlZCA9IFRIUkVTSE9MRFMubWFwKCh0LCBpKSA9PiAoe1xuICAgICAgaWR4OiBpLFxuICAgICAgcGxhY2VkOiBzbmFwLnBsYWNlZE5vZGVzLmZpbmQoKHApID0+IHAudGhyZXNob2xkID09PSB0LmlkKSxcbiAgICB9KSkuZmlsdGVyKChpdGVtKSA9PiBpdGVtLnBsYWNlZCk7XG5cbiAgICBpZiAob3JkZXJlZFBsYWNlZC5sZW5ndGggPj0gMikge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjMxLCAxOTQsIDEyNCwgMC42OCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc2V0TGluZURhc2goWzUsIDRdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIG9yZGVyZWRQbGFjZWQuZm9yRWFjaCgoaXRlbSwgaykgPT4ge1xuICAgICAgICBjb25zdCBhID0gVE9QX0FOR0xFICsgaXRlbS5pZHggKiBTRUNUT1JfQVJDO1xuICAgICAgICBjb25zdCBuciA9IFIgKiAwLjU3O1xuICAgICAgICBjb25zdCBweCA9IE1hdGguY29zKGEpICogbnI7XG4gICAgICAgIGNvbnN0IHB5ID0gTWF0aC5zaW4oYSkgKiBucjtcbiAgICAgICAgaWYgKGsgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9KTtcbiAgICAgIGlmIChvcmRlcmVkUGxhY2VkLmxlbmd0aCA9PT0gU0VDVE9SX0NPVU5UKSB7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgfVxuXG4gICAgLy8gT3V0ZXIgYnJvbnplIHJpbSAmIHN1YnRsZSBpbm5lciByaW5nXG4gICAgY29uc3QgcmltR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgtUiwgLVIsIFIsIFIpO1xuICAgIHJpbUdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZjBkMDhhJyk7XG4gICAgcmltR3JhZC5hZGRDb2xvclN0b3AoMC40NSwgJyNiNjdkMzYnKTtcbiAgICByaW1HcmFkLmFkZENvbG9yU3RvcCgxLCAnI2U3YzI3YycpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHJpbUdyYWQ7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzMSwgMTk0LCAxMjQsIDAuNzIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpOyAvLyBFbmQgcm90YXRlZCBkaXNjXG5cbiAgICAvLyBEcmF3IHVwcmlnaHQgbGFiZWxzICYgcGxhY2VkIG1lZGFsbGlvbiBpY29ucyBpbiB3b3JsZC1hbGlnbmVkIG9yaWVudGF0aW9uXG4gICAgLy8gc28gdGV4dCBpcyBBTFdBWVMgY3Jpc3AgYW5kIHJpZ2h0LXNpZGUgdXAgcmVnYXJkbGVzcyBvZiB3aGVlbCByb3RhdGlvbiFcbiAgICBjb25zdCBmb250U2l6ZSA9IE1hdGgubWF4KDEwLCBNYXRoLm1pbigxMy41LCBSICogMC4wNjgpKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFNFQ1RPUl9DT1VOVDsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gVEhSRVNIT0xEU1tpXTtcbiAgICAgIGNvbnN0IHdvcmxkQW5nbGUgPSBUT1BfQU5HTEUgKyBzbmFwLndoZWVsQW5nbGUgKyBpICogU0VDVE9SX0FSQztcbiAgICAgIGNvbnN0IHBsYWNlZCA9IHNuYXAucGxhY2VkTm9kZXMuZmluZCgocCkgPT4gcC50aHJlc2hvbGQgPT09IHQuaWQpO1xuICAgICAgY29uc3QgaXNBbGlnbmVkID0gc25hcC5hbGlnbmVkVGhyZXNob2xkID09PSB0LmlkICYmIHNuYXAuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSB0aGlzLmhvdmVyZWRUaHJlc2hvbGQgPT09IHQuaWQgfHwgdGhpcy5kcmFnSG92ZXJUaHJlc2hvbGQgPT09IHQuaWQ7XG5cbiAgICAgIC8vIExhYmVsIHBpbGwgYWxvbmcgb3V0ZXIgcmluZyB3aXRoIGNyaXNwIGNsZWFyYW5jZSBmcm9tIG1lZGFsbGlvbnNcbiAgICAgIGNvbnN0IGxhYmVsUiA9IFIgKiAwLjg2O1xuICAgICAgY29uc3QgbHggPSBNYXRoLmNvcyh3b3JsZEFuZ2xlKSAqIGxhYmVsUjtcbiAgICAgIGNvbnN0IGx5ID0gTWF0aC5zaW4od29ybGRBbmdsZSkgKiBsYWJlbFI7XG5cbiAgICAgIGNvbnN0IGxhYmVsVGV4dCA9IFIgPCAxNTUgPyBgJHt0LnJvbWFufS4gJHt0LnNob3J0TGFiZWx9YCA6IGAke3Qucm9tYW59LiAke3QubGFiZWx9YDtcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke2ZvbnRTaXplfXB4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZmA7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dChsYWJlbFRleHQpLndpZHRoO1xuICAgICAgY29uc3QgcGFkWCA9IDc7XG4gICAgICBjb25zdCBwaWxsSCA9IGZvbnRTaXplICsgNztcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzQWxpZ25lZCB8fCBpc0hvdmVyZWRcbiAgICAgICAgPyAncmdiYSgyNSwgMzYsIDc0LCAwLjk0KSdcbiAgICAgICAgOiAncmdiYSgxMCwgMTUsIDM0LCAwLjg2KSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwbGFjZWRcbiAgICAgICAgPyAncmdiYSg4MiwgMTk4LCAxNDcsIDAuODUpJ1xuICAgICAgICA6IGlzQWxpZ25lZCB8fCBpc0hvdmVyZWRcbiAgICAgICAgICA/ICcjZTdjMjdjJ1xuICAgICAgICAgIDogJ3JnYmEoMTk4LCAxNDYsIDczLCAwLjU1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNBbGlnbmVkIHx8IGlzSG92ZXJlZCA/IDEuNSA6IDE7XG5cbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgbHggLSB0dyAvIDIgLSBwYWRYLCBseSAtIHBpbGxIIC8gMiwgdHcgKyBwYWRYICogMiwgcGlsbEgsIDYpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IHBsYWNlZCA/ICcjOGZmMGM0JyA6IGlzQWxpZ25lZCB8fCBpc0hvdmVyZWQgPyAnI2Y3ZGZhNCcgOiAnI2U4ZGVjNic7XG4gICAgICBjdHguZmlsbFRleHQobGFiZWxUZXh0LCBseCwgbHkgKyAwLjUpO1xuXG4gICAgICAvLyBQbGFjZWQgbm9kZSBtZWRhbGxpb24gb3IgZW1wdHkgc29ja2V0IHN0YXJcbiAgICAgIGNvbnN0IG5vZGVSID0gUiAqIDAuNTE7XG4gICAgICBjb25zdCBueCA9IE1hdGguY29zKHdvcmxkQW5nbGUpICogbm9kZVI7XG4gICAgICBjb25zdCBueSA9IE1hdGguc2luKHdvcmxkQW5nbGUpICogbm9kZVI7XG5cbiAgICAgIGlmIChwbGFjZWQpIHtcbiAgICAgICAgY29uc3QgbWVkU2l6ZSA9IE1hdGgubWF4KDI4LCBNYXRoLm1pbig0NCwgUiAqIDAuMTkpKTtcbiAgICAgICAgY29uc3QgaW1nID0gdGhpcy5tZWRhbGxpb25JbWdzLmdldChwbGFjZWQubm9kZS5hcmNoZXR5cGUpO1xuICAgICAgICBpZiAoaW1nICYmIGltZy5jb21wbGV0ZSAmJiBpbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCBueCAtIG1lZFNpemUgLyAyLCBueSAtIG1lZFNpemUgLyAyLCBtZWRTaXplLCBtZWRTaXplKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNlN2MyN2MnO1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKG54LCBueSwgbWVkU2l6ZSAqIDAuNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIH1cbiAgICAgICAgLy8gSWYgc3VidmVydGVkLCBkcmF3IHRpbnkgc3VidmVyc2lvbiBzZWFsIGJhZGdlIG9uIGNvcm5lclxuICAgICAgICBpZiAocGxhY2VkLm5vZGUuaXNTdWJ2ZXJ0ZWQgJiYgdGhpcy5zZWFsSW1nICYmIHRoaXMuc2VhbEltZy5jb21wbGV0ZSkge1xuICAgICAgICAgIGNvbnN0IHNTaXplID0gbWVkU2l6ZSAqIDAuNTI7XG4gICAgICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLnNlYWxJbWcsIG54ICsgbWVkU2l6ZSAqIDAuMTQsIG55IC0gbWVkU2l6ZSAqIDAuNDgsIHNTaXplLCBzU2l6ZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFN0YXIgc29ja2V0IG1hcmtlclxuICAgICAgICBjb25zdCBwdWxzZSA9IGlzQWxpZ25lZCB8fCBpc0hvdmVyZWQgPyAxICsgMC4xNiAqIE1hdGguc2luKHRoaXMudGltZSAqIDUpIDogMTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNBbGlnbmVkIHx8IGlzSG92ZXJlZCA/ICdyZ2JhKDIzMSwgMTk0LCAxMjQsIDAuOSknIDogJ3JnYmEoMTk4LCAxNDYsIDczLCAwLjQ1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhueCwgbnksIChSICogMC4wNjgpICogcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBpc0FsaWduZWQgfHwgaXNIb3ZlcmVkID8gJyNmNWQ5OTYnIDogJ3JnYmEoMjMxLCAxOTQsIDEyNCwgMC40NSknO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMobngsIG55LCAzLjIgKiBwdWxzZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENlbnRlciBDb21wYXNzIEh1YlxuICAgIGNvbnN0IGh1YkdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoLXIgKiAwLjIsIC1yICogMC4yLCAyLCAwLCAwLCByKTtcbiAgICBodWJHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzMwNDA3YycpO1xuICAgIGh1YkdyYWQuYWRkQ29sb3JTdG9wKDAuNywgJyMxNDFjM2QnKTtcbiAgICBodWJHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzBiMTAyNicpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBodWJHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gOC1wb2ludCBicmFzcyBjb21wYXNzIHN0YXIgaW4gY2VudGVyXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgucm90YXRlKC1zbmFwLndoZWVsQW5nbGUgKiAwLjM1KTtcbiAgICBmb3IgKGxldCBrID0gMDsgayA8IDg7IGsrKykge1xuICAgICAgY29uc3QgYSA9IChrICogTWF0aC5QSSkgLyA0O1xuICAgICAgY29uc3QgbGVuID0gayAlIDIgPT09IDAgPyByICogMC43MiA6IHIgKiAwLjQ2O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGsgJSAyID09PSAwID8gJ3JnYmEoMjMxLCAxOTQsIDEyNCwgMC44NSknIDogJ3JnYmEoMTU1LCAxMTAsIDQ4LCAwLjY1KSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKE1hdGguY29zKGEpICogbGVuLCBNYXRoLnNpbihhKSAqIGxlbik7XG4gICAgICBjdHgubGluZVRvKE1hdGguY29zKGEgKyAwLjIyKSAqIHIgKiAwLjE4LCBNYXRoLnNpbihhICsgMC4yMikgKiByICogMC4xOCk7XG4gICAgICBjdHgubGluZVRvKE1hdGguY29zKGEgLSAwLjIyKSAqIHIgKiAwLjE4LCBNYXRoLnNpbihhIC0gMC4yMikgKiByICogMC4xOCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQ2VudGVyIHByb2dyZXNzIHJlYWRvdXQgKGUuZy4gMi81KVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzBlMTQyZCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgciAqIDAuNDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZTdjMjdjJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgubWF4KDExLCBNYXRoLnJvdW5kKHIgKiAwLjM0KSl9cHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmYDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmM2U3Y2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGAke3NuYXAucGxhY2VkTm9kZXMubGVuZ3RofS8ke1NFQ1RPUl9DT1VOVH1gLCAwLCAxKTtcblxuICAgIC8vIFRvcCAxMiBvJ2Nsb2NrIEJyYXNzIFBvaW50ZXIgTmVlZGxlXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKDAsIC1SIC0gNCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZjBkMDhhJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzVjM2IxNSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCAxNCk7XG4gICAgY3R4LmxpbmVUbygtOSwgLTYpO1xuICAgIGN0eC5saW5lVG8oMCwgLTEyKTtcbiAgICBjdHgubGluZVRvKDksIC02KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDbG9ja3dvcmtPd2woXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgZ2VvbTogV2hlZWxHZW9tZXRyeSxcbiAgICBzbmFwOiBHYW1lU25hcHNob3QsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHsgb3dsWCwgb3dsWSwgb3dsU2l6ZSB9ID0gZ2VvbTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShvd2xYLCBvd2xZKTtcblxuICAgIC8vIE9ybmF0ZSBicm9uemUgcGVyY2ggYnJhY2tldCB1bmRlciB0aGUgb3dsXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjMxLCAxOTQsIDEyNCwgMC43KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygtb3dsU2l6ZSAqIDAuMzYsIG93bFNpemUgKiAwLjQ0KTtcbiAgICBjdHgubGluZVRvKG93bFNpemUgKiAwLjM2LCBvd2xTaXplICogMC40NCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE5OCwgMTQ2LCA3MywgMC4yMiknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSgwLCBvd2xTaXplICogMC40Niwgb3dsU2l6ZSAqIDAuMzQsIG93bFNpemUgKiAwLjA4LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIENob29zZSBzcHJpdGVzaGVldCBmcmFtZSAoNHgxLCA1MTJ4NTEyIGVhY2gpXG4gICAgbGV0IGZyYW1lID0gMDtcbiAgICBsZXQgYm9iWSA9IE1hdGguc2luKHRoaXMudGltZSAqIDIuNCkgKiAyLjI7XG4gICAgbGV0IHRpbHQgPSAwO1xuICAgIGxldCBzY2FsZSA9IDE7XG5cbiAgICBpZiAoc25hcC5vd2xNb29kID09PSAnYXBwbGF1ZCcpIHtcbiAgICAgIC8vIFJhcGlkIGpveWZ1bCB3aW5nIGZsYXAgYmV0d2VlbiBmcmFtZXMgMSBhbmQgMiArIGJvdW5jZSFcbiAgICAgIGNvbnN0IGZsYXBQaGFzZSA9IE1hdGguZmxvb3IodGhpcy50aW1lICogOSkgJSAyO1xuICAgICAgZnJhbWUgPSBmbGFwUGhhc2UgPT09IDAgPyAxIDogMjtcbiAgICAgIGJvYlkgPSAtTWF0aC5hYnMoTWF0aC5zaW4odGhpcy50aW1lICogOSkpICogNztcbiAgICAgIHNjYWxlID0gMS4wNjtcbiAgICB9IGVsc2UgaWYgKHNuYXAub3dsTW9vZCA9PT0gJ3F1aXp6aWNhbCcpIHtcbiAgICAgIGZyYW1lID0gMztcbiAgICAgIHRpbHQgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiAxMikgKiAwLjA5O1xuICAgICAgYm9iWSA9IC0yO1xuICAgIH1cblxuICAgIGN0eC50cmFuc2xhdGUoMCwgYm9iWSk7XG4gICAgY3R4LnJvdGF0ZSh0aWx0KTtcbiAgICBjdHguc2NhbGUoc2NhbGUsIHNjYWxlKTtcblxuICAgIGlmICh0aGlzLm93bEltZyAmJiB0aGlzLm93bEltZy5jb21wbGV0ZSAmJiB0aGlzLm93bEltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBmdyA9IHRoaXMub3dsSW1nLm5hdHVyYWxXaWR0aCAvIDQ7XG4gICAgICBjb25zdCBmaCA9IHRoaXMub3dsSW1nLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjdHguZHJhd0ltYWdlKFxuICAgICAgICB0aGlzLm93bEltZyxcbiAgICAgICAgZnJhbWUgKiBmdyxcbiAgICAgICAgMCxcbiAgICAgICAgZncsXG4gICAgICAgIGZoLFxuICAgICAgICAtb3dsU2l6ZSAvIDIsXG4gICAgICAgIC1vd2xTaXplIC8gMixcbiAgICAgICAgb3dsU2l6ZSxcbiAgICAgICAgb3dsU2l6ZSxcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2M2OTI0OSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIG93bFNpemUgKiAwLjMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhcnRpY2xlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBwLmxpZmUgLyBwLm1heExpZmUpKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnNpemUgKiBhbHBoYSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHJhZGl1cywgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHJhZGl1cywgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcmFkaXVzKTtcbiAgICBjdHgubGluZVRvKHggKyB3LCB5ICsgaCAtIHJhZGl1cyk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHJhZGl1cywgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHJhZGl1cywgeSArIGgpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHgsIHkgKyBoLCB4LCB5ICsgaCAtIHJhZGl1cyk7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcmFkaXVzKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgcmFkaXVzLCB5KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBBdGxhc0F1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBBdGxhc1JlbmRlcmVyIH0gZnJvbSAnLi4vY2FudmFzL0F0bGFzUmVuZGVyZXInO1xuaW1wb3J0IHsgQVJDSEVUWVBFUywgU1RPUllfQ0FTRVMsIFRIUkVTSE9MRFMgfSBmcm9tICcuLi9kYXRhL3N0b3JpZXMnO1xuaW1wb3J0IHR5cGUge1xuICBBcmNoZXR5cGVJZCxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVNuYXBzaG90LFxuICBPd2xNb29kLFxuICBQbGFjZWROb2RlLFxuICBTYXZlRGF0YSxcbiAgU3RvcnlDYXNlLFxuICBTdG9yeU5vZGUsXG4gIFRocmVzaG9sZElkLFxuICBUb2FzdE1lc3NhZ2UsXG59IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU0VDVE9SX0NPVU5UID0gVEhSRVNIT0xEUy5sZW5ndGg7XG5jb25zdCBTRUNUT1JfQVJDID0gKE1hdGguUEkgKiAyKSAvIFNFQ1RPUl9DT1VOVDtcbmNvbnN0IElOSVRJQUxfVElNRSA9IDk1O1xuY29uc3QgU0FWRV9LRVkgPSAnbXl0aGljX2NvbXBhc3NfcmVjb3Jkc192MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIGhpZ2hTY29yZTogMCxcbiAgY2FzZXNDb21wbGV0ZWQ6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG59O1xuXG5mdW5jdGlvbiBzaHVmZmxlQXJyYXk8VD4oaXRlbXM6IFRbXSwgYXZvaWRTYW1lRmlyc3RJZD86IHN0cmluZyk6IFRbXSB7XG4gIGNvbnN0IGFyciA9IFsuLi5pdGVtc107XG4gIGZvciAobGV0IGkgPSBhcnIubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICBbYXJyW2ldLCBhcnJbal1dID0gW2FycltqXSwgYXJyW2ldXTtcbiAgfVxuICBpZiAoXG4gICAgYXJyLmxlbmd0aCA+IDEgJiZcbiAgICBhdm9pZFNhbWVGaXJzdElkICYmXG4gICAgKGFyclswXSBhcyB1bmtub3duIGFzIHsgaWQ/OiBzdHJpbmcgfSkuaWQgPT09IGF2b2lkU2FtZUZpcnN0SWRcbiAgKSB7XG4gICAgW2FyclswXSwgYXJyWzFdXSA9IFthcnJbMV0sIGFyclswXV07XG4gIH1cbiAgcmV0dXJuIGFycjtcbn1cblxuZnVuY3Rpb24gbm9ybWFsaXplQW5nbGUoYTogbnVtYmVyKTogbnVtYmVyIHtcbiAgbGV0IHJlcyA9IGEgJSAoTWF0aC5QSSAqIDIpO1xuICBpZiAocmVzID4gTWF0aC5QSSkgcmVzIC09IE1hdGguUEkgKiAyO1xuICBpZiAocmVzIDwgLU1hdGguUEkpIHJlcyArPSBNYXRoLlBJICogMjtcbiAgcmV0dXJuIHJlcztcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSByZWFkb25seSByZW5kZXJlcjogQXRsYXNSZW5kZXJlcjtcbiAgcHJpdmF0ZSByZWFkb25seSBhdWRpbzogQXRsYXNBdWRpbztcbiAgcHJpdmF0ZSBsaXN0ZW5lcnMgPSBuZXcgU2V0PChzbmFwOiBHYW1lU25hcHNob3QpID0+IHZvaWQ+KCk7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIHNhdmVkQmVzdFN0cmVhayA9IDA7XG4gIHByaXZhdGUgc2F2ZWRDYXNlc0NvbXBsZXRlZCA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgYmVzdFN0cmVhayA9IDA7XG4gIHByaXZhdGUgdGltZVJlbWFpbmluZyA9IElOSVRJQUxfVElNRTtcblxuICBwcml2YXRlIGNhc2VJbmRleCA9IDA7XG4gIHByaXZhdGUgdW5wbGFjZWROb2RlczogU3RvcnlOb2RlW10gPSBbXTtcbiAgcHJpdmF0ZSBwbGFjZWROb2RlczogUGxhY2VkTm9kZVtdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWROb2RlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNlbGVjdGVkQXJjaGV0eXBlOiBBcmNoZXR5cGVJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN1YnZlcnNpb25UYWdnZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIHdoZWVsQW5nbGUgPSAwO1xuICBwcml2YXRlIHRhcmdldFdoZWVsQW5nbGUgPSAwO1xuICBwcml2YXRlIGlzV2hlZWxEcmFnZ2luZyA9IGZhbHNlO1xuXG4gIHByaXZhdGUgb3dsTW9vZDogT3dsTW9vZCA9ICdpZGxlJztcbiAgcHJpdmF0ZSBvd2xUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBzY3JhbWJsaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgc2NyYW1ibGVUaW1lciA9IDA7XG4gIHByaXZhdGUgc2NyYW1ibGVTZWVkID0gMDtcblxuICBwcml2YXRlIGNvcnJlY3RDb3VudCA9IDA7XG4gIHByaXZhdGUgbWlzdGFrZUNvdW50ID0gMDtcbiAgcHJpdmF0ZSBzdWJ2ZXJzaW9uc0ZvdW5kID0gMDtcbiAgcHJpdmF0ZSBjYXNlc0NsZWFyZWQgPSAwO1xuICBwcml2YXRlIGVuZFJlYXNvbjogJ3ZpY3RvcnknIHwgJ3RpbWVvdXQnIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSB0b2FzdDogVG9hc3RNZXNzYWdlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZWxhcHNlZENsb2NrID0gMDtcbiAgcHJpdmF0ZSB0aW1lUG9wdXBTZXEgPSAwO1xuICBwcml2YXRlIGxhc3RUaW1lUG9wdXA6IHsgdGV4dDogc3RyaW5nOyBpZDogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0VGltZVBvcHVwVGltZXIgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKHJlbmRlcmVyOiBBdGxhc1JlbmRlcmVyLCBhdWRpbzogQXRsYXNBdWRpbykge1xuICAgIHRoaXMucmVuZGVyZXIgPSByZW5kZXJlcjtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5sb2FkQ2FzZSgwLCBmYWxzZSk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVTYXZlKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVEYXRhPihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgICAgIGlmIChkYXRhICYmIHR5cGVvZiBkYXRhID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLmhpZ2hTY29yZSA9IE51bWJlci5pc0Zpbml0ZShkYXRhLmhpZ2hTY29yZSkgPyBkYXRhLmhpZ2hTY29yZSA6IDA7XG4gICAgICAgIHRoaXMuc2F2ZWRDYXNlc0NvbXBsZXRlZCA9IE51bWJlci5pc0Zpbml0ZShkYXRhLmNhc2VzQ29tcGxldGVkKSA/IGRhdGEuY2FzZXNDb21wbGV0ZWQgOiAwO1xuICAgICAgICB0aGlzLnNhdmVkQmVzdFN0cmVhayA9IE51bWJlci5pc0Zpbml0ZShkYXRhLmJlc3RTdHJlYWspID8gZGF0YS5iZXN0U3RyZWFrIDogMDtcbiAgICAgICAgdGhpcy5lbWl0KCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgc3RvcmFnZSBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RSZWNvcmRzKCk6IHZvaWQge1xuICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuc2F2ZWRCZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5zYXZlZEJlc3RTdHJlYWssIHRoaXMuYmVzdFN0cmVhayk7XG4gICAgdGhpcy5zYXZlZENhc2VzQ29tcGxldGVkID0gTWF0aC5tYXgodGhpcy5zYXZlZENhc2VzQ29tcGxldGVkLCB0aGlzLmNhc2VzQ2xlYXJlZCk7XG4gICAgdm9pZCBzYXZlU3RhdGU8U2F2ZURhdGE+KFNBVkVfS0VZLCB7XG4gICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgY2FzZXNDb21wbGV0ZWQ6IHRoaXMuc2F2ZWRDYXNlc0NvbXBsZXRlZCxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuc2F2ZWRCZXN0U3RyZWFrLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN1YnNjcmliZShmbjogKHNuYXA6IEdhbWVTbmFwc2hvdCkgPT4gdm9pZCk6ICgpID0+IHZvaWQge1xuICAgIHRoaXMubGlzdGVuZXJzLmFkZChmbik7XG4gICAgZm4odGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICByZXR1cm4gKCkgPT4gdGhpcy5saXN0ZW5lcnMuZGVsZXRlKGZuKTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdCgpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgIGZvciAoY29uc3QgZm4gb2YgdGhpcy5saXN0ZW5lcnMpIHtcbiAgICAgIGZuKHNuYXApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50Q2FzZSgpOiBTdG9yeUNhc2Uge1xuICAgIHJldHVybiBTVE9SWV9DQVNFU1tNYXRoLm1pbih0aGlzLmNhc2VJbmRleCwgU1RPUllfQ0FTRVMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHVibGljIGdldEFsaWduZWRUaHJlc2hvbGQoKTogVGhyZXNob2xkSWQge1xuICAgIC8vIFNlY3RvciBpIGlzIGF0IFRPUF9BTkdMRSArIHdoZWVsQW5nbGUgKyBpICogU0VDVE9SX0FSQy5cbiAgICAvLyBUaGUgc2VjdG9yIGNsb3Nlc3QgdG8gVE9QX0FOR0xFIGhhcyB3aGVlbEFuZ2xlICsgaSAqIFNFQ1RPUl9BUkMgXHUyMjQ4IDAgKG1vZCAyXHUwM0MwKS5cbiAgICBjb25zdCByYXdJZHggPSBNYXRoLnJvdW5kKC10aGlzLndoZWVsQW5nbGUgLyBTRUNUT1JfQVJDKTtcbiAgICBjb25zdCBpZHggPSAoKHJhd0lkeCAlIFNFQ1RPUl9DT1VOVCkgKyBTRUNUT1JfQ09VTlQpICUgU0VDVE9SX0NPVU5UO1xuICAgIHJldHVybiBUSFJFU0hPTERTW2lkeF0uaWQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIHRpbWVSZW1haW5pbmc6IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLnRpbWVSZW1haW5pbmcpKSxcbiAgICAgIGNhc2VJbmRleDogdGhpcy5jYXNlSW5kZXgsXG4gICAgICB0b3RhbENhc2VzOiBTVE9SWV9DQVNFUy5sZW5ndGgsXG4gICAgICBjdXJyZW50Q2FzZTogdGhpcy5nZXRDdXJyZW50Q2FzZSgpLFxuICAgICAgdW5wbGFjZWROb2RlczogdGhpcy51bnBsYWNlZE5vZGVzLFxuICAgICAgcGxhY2VkTm9kZXM6IHRoaXMucGxhY2VkTm9kZXMsXG4gICAgICBzZWxlY3RlZE5vZGVJZDogdGhpcy5zZWxlY3RlZE5vZGVJZCxcbiAgICAgIHNlbGVjdGVkQXJjaGV0eXBlOiB0aGlzLnNlbGVjdGVkQXJjaGV0eXBlLFxuICAgICAgc3VidmVyc2lvblRhZ2dlZDogdGhpcy5zdWJ2ZXJzaW9uVGFnZ2VkLFxuICAgICAgd2hlZWxBbmdsZTogdGhpcy53aGVlbEFuZ2xlLFxuICAgICAgYWxpZ25lZFRocmVzaG9sZDogdGhpcy5nZXRBbGlnbmVkVGhyZXNob2xkKCksXG4gICAgICBvd2xNb29kOiB0aGlzLm93bE1vb2QsXG4gICAgICBzY3JhbWJsaW5nOiB0aGlzLnNjcmFtYmxpbmcsXG4gICAgICBzY3JhbWJsZVNlZWQ6IHRoaXMuc2NyYW1ibGVTZWVkLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgY29ycmVjdENvdW50OiB0aGlzLmNvcnJlY3RDb3VudCxcbiAgICAgIG1pc3Rha2VDb3VudDogdGhpcy5taXN0YWtlQ291bnQsXG4gICAgICBzdWJ2ZXJzaW9uc0ZvdW5kOiB0aGlzLnN1YnZlcnNpb25zRm91bmQsXG4gICAgICBjYXNlc0NsZWFyZWQ6IHRoaXMuY2FzZXNDbGVhcmVkLFxuICAgICAgZW5kUmVhc29uOiB0aGlzLmVuZFJlYXNvbixcbiAgICAgIHRvYXN0OiB0aGlzLnRvYXN0LFxuICAgICAgbGFzdFRpbWVQb3B1cDogdGhpcy5sYXN0VGltZVBvcHVwLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYmVzdFN0cmVhayA9IDA7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gSU5JVElBTF9USU1FO1xuICAgIHRoaXMuY29ycmVjdENvdW50ID0gMDtcbiAgICB0aGlzLm1pc3Rha2VDb3VudCA9IDA7XG4gICAgdGhpcy5zdWJ2ZXJzaW9uc0ZvdW5kID0gMDtcbiAgICB0aGlzLmNhc2VzQ2xlYXJlZCA9IDA7XG4gICAgdGhpcy5lbmRSZWFzb24gPSBudWxsO1xuICAgIHRoaXMudG9hc3QgPSBudWxsO1xuICAgIHRoaXMubGFzdFRpbWVQb3B1cCA9IG51bGw7XG4gICAgdGhpcy5vd2xNb29kID0gJ2FwcGxhdWQnO1xuICAgIHRoaXMub3dsVGltZXIgPSAxLjE7XG4gICAgdGhpcy5sb2FkQ2FzZSgwLCB0cnVlKTtcbiAgICB0aGlzLmVtaXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZENhc2UoaW5kZXg6IG51bWJlciwgc2h1ZmZsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY2FzZUluZGV4ID0gaW5kZXg7XG4gICAgY29uc3QgYyA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcbiAgICB0aGlzLnVucGxhY2VkTm9kZXMgPSBzaHVmZmxlID8gc2h1ZmZsZUFycmF5KGMubm9kZXMpIDogWy4uLmMubm9kZXNdO1xuICAgIHRoaXMucGxhY2VkTm9kZXMgPSBbXTtcbiAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gdGhpcy51bnBsYWNlZE5vZGVzWzBdPy5pZCA/PyBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRBcmNoZXR5cGUgPSBudWxsO1xuICAgIHRoaXMuc3VidmVyc2lvblRhZ2dlZCA9IGZhbHNlO1xuICAgIHRoaXMud2hlZWxBbmdsZSA9IDA7XG4gICAgdGhpcy50YXJnZXRXaGVlbEFuZ2xlID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBuZXh0Q2FzZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICBpZiAodGhpcy5jYXNlSW5kZXggKyAxID49IFNUT1JZX0NBU0VTLmxlbmd0aCkge1xuICAgICAgdGhpcy5lbmRSZWFzb24gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnBlcnNpc3RSZWNvcmRzKCk7XG4gICAgICB0aGlzLmVtaXQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5sb2FkQ2FzZSh0aGlzLmNhc2VJbmRleCArIDEsIHRydWUpO1xuICAgIHRoaXMub3dsTW9vZCA9ICdpZGxlJztcbiAgICB0aGlzLm93bFRpbWVyID0gMDtcbiAgICB0aGlzLmVtaXQoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3ROb2RlKG5vZGVJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAoIXRoaXMudW5wbGFjZWROb2Rlcy5zb21lKChuKSA9PiBuLmlkID09PSBub2RlSWQpKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkTm9kZUlkICE9PSBub2RlSWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gbm9kZUlkO1xuICAgICAgdGhpcy5zdWJ2ZXJzaW9uVGFnZ2VkID0gZmFsc2U7XG4gICAgICB0aGlzLmVtaXQoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3ljbGVTZWxlY3RlZE5vZGUoZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMudW5wbGFjZWROb2Rlcy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjb25zdCBpZHggPSB0aGlzLnVucGxhY2VkTm9kZXMuZmluZEluZGV4KChuKSA9PiBuLmlkID09PSB0aGlzLnNlbGVjdGVkTm9kZUlkKTtcbiAgICBjb25zdCBuZXh0SWR4ID0gKChpZHggKyBkZWx0YSkgJSB0aGlzLnVucGxhY2VkTm9kZXMubGVuZ3RoICsgdGhpcy51bnBsYWNlZE5vZGVzLmxlbmd0aCkgJSB0aGlzLnVucGxhY2VkTm9kZXMubGVuZ3RoO1xuICAgIHRoaXMuc2VsZWN0Tm9kZSh0aGlzLnVucGxhY2VkTm9kZXNbbmV4dElkeF0uaWQpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdEFyY2hldHlwZShhcmNoZXR5cGU6IEFyY2hldHlwZUlkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnNlbGVjdGVkQXJjaGV0eXBlID0gYXJjaGV0eXBlO1xuICAgIHRoaXMuZW1pdCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVN1YnZlcnNpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zdWJ2ZXJzaW9uVGFnZ2VkID0gIXRoaXMuc3VidmVyc2lvblRhZ2dlZDtcbiAgICBpZiAodGhpcy5zdWJ2ZXJzaW9uVGFnZ2VkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTdWJ2ZXJzaW9uKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMuZW1pdCgpO1xuICB9XG5cbiAgcHVibGljIHJvdGF0ZVdoZWVsKGRlbHRhU2VjdG9yczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5V2hlZWwoKTtcbiAgICB0aGlzLnRhcmdldFdoZWVsQW5nbGUgKz0gZGVsdGFTZWN0b3JzICogU0VDVE9SX0FSQztcbiAgICB0aGlzLmVtaXQoKTtcbiAgfVxuXG4gIHB1YmxpYyByb3RhdGVXaGVlbFRvVGhyZXNob2xkKHRocmVzaG9sZDogVGhyZXNob2xkSWQpOiB2b2lkIHtcbiAgICBjb25zdCBpZHggPSBUSFJFU0hPTERTLmZpbmRJbmRleCgodCkgPT4gdC5pZCA9PT0gdGhyZXNob2xkKTtcbiAgICBpZiAoaWR4IDwgMCkgcmV0dXJuO1xuICAgIGNvbnN0IGRlc2lyZWQgPSAtaWR4ICogU0VDVE9SX0FSQztcbiAgICBjb25zdCBkaWZmID0gbm9ybWFsaXplQW5nbGUoZGVzaXJlZCAtIHRoaXMudGFyZ2V0V2hlZWxBbmdsZSk7XG4gICAgdGhpcy50YXJnZXRXaGVlbEFuZ2xlICs9IGRpZmY7XG4gIH1cblxuICBwdWJsaWMgYmVnaW5XaGVlbERyYWcoKTogdm9pZCB7XG4gICAgdGhpcy5pc1doZWVsRHJhZ2dpbmcgPSB0cnVlO1xuICB9XG5cbiAgcHVibGljIGRyYWdXaGVlbEJ5KGRlbHRhUmFkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHByZXZBbGlnbmVkID0gdGhpcy5nZXRBbGlnbmVkVGhyZXNob2xkKCk7XG4gICAgdGhpcy53aGVlbEFuZ2xlICs9IGRlbHRhUmFkO1xuICAgIHRoaXMudGFyZ2V0V2hlZWxBbmdsZSA9IHRoaXMud2hlZWxBbmdsZTtcbiAgICBjb25zdCBuZXh0QWxpZ25lZCA9IHRoaXMuZ2V0QWxpZ25lZFRocmVzaG9sZCgpO1xuICAgIGlmIChwcmV2QWxpZ25lZCAhPT0gbmV4dEFsaWduZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVdoZWVsKCk7XG4gICAgICB0aGlzLmVtaXQoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZW5kV2hlZWxEcmFnKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5pc1doZWVsRHJhZ2dpbmcpIHJldHVybjtcbiAgICB0aGlzLmlzV2hlZWxEcmFnZ2luZyA9IGZhbHNlO1xuICAgIC8vIFNuYXAgY2xlYW5seSB0byBuZWFyZXN0IHNlY3RvciBkZXRlbnRcbiAgICBjb25zdCBzbmFwcGVkID0gTWF0aC5yb3VuZCh0aGlzLndoZWVsQW5nbGUgLyBTRUNUT1JfQVJDKSAqIFNFQ1RPUl9BUkM7XG4gICAgdGhpcy50YXJnZXRXaGVlbEFuZ2xlID0gc25hcHBlZDtcbiAgICB0aGlzLmVtaXQoKTtcbiAgfVxuXG4gIHB1YmxpYyBhdHRlbXB0UGxhY2UodGFyZ2V0VGhyZXNob2xkOiBUaHJlc2hvbGRJZCwgb3ZlcnJpZGVOb2RlSWQ/OiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGNvbnN0IG5vZGVJZCA9IG92ZXJyaWRlTm9kZUlkID8/IHRoaXMuc2VsZWN0ZWROb2RlSWQ7XG4gICAgY29uc3Qgbm9kZSA9IHRoaXMudW5wbGFjZWROb2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSBub2RlSWQpO1xuICAgIGlmICghbm9kZSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgLy8gUHJldmVudCBwbGFjaW5nIG9udG8gYW4gYWxyZWFkeS1vY2N1cGllZCBzZWN0b3JcbiAgICBpZiAodGhpcy5wbGFjZWROb2Rlcy5zb21lKChwKSA9PiBwLnRocmVzaG9sZCA9PT0gdGFyZ2V0VGhyZXNob2xkKSkge1xuICAgICAgdGhpcy5zZXRUb2FzdCgnYm9udXMnLCAnU2VjdG9yIEFscmVhZHkgQ2hhcnRlZCcsICdDaG9vc2UgYW4gb3BlbiBzdGFyIHNvY2tldCBvbiB0aGUgSm91cm5leSBXaGVlbC4nLCAyLjYpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZW1pdCgpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIFJlcXVpcmUgYXJjaGV0eXBlIG1lZGFsbGlvbiBzZWxlY3Rpb24gZmlyc3QgKGdlbnRsZSBwcm9tcHQsIG5vIHBlbmFsdHkpXG4gICAgaWYgKCF0aGlzLnNlbGVjdGVkQXJjaGV0eXBlKSB7XG4gICAgICB0aGlzLnNldFRvYXN0KFxuICAgICAgICAnYm9udXMnLFxuICAgICAgICAnU2VsZWN0IGFuIEFyY2hldHlwZSBNZWRhbGxpb24nLFxuICAgICAgICAnUGljayBvbmUgb2YgdGhlIDUgYnJvbnplIG1lZGFsbGlvbnMgYmVsb3cgdGhlIHN0b3J5IGNhcmRzIGJlZm9yZSBwbG90dGluZy4nLFxuICAgICAgICAzLjIsXG4gICAgICApO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZW1pdCgpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIFJvdGF0ZSB3aGVlbCBnZW50bHkgdG93YXJkIHRoZSBjbGlja2VkL2Ryb3BwZWQgc2VjdG9yIGZvciBzYXRpc2Z5aW5nIGFsaWdubWVudFxuICAgIHRoaXMucm90YXRlV2hlZWxUb1RocmVzaG9sZCh0YXJnZXRUaHJlc2hvbGQpO1xuXG4gICAgY29uc3QgdGhyZXNob2xkT2sgPSBub2RlLnRocmVzaG9sZCA9PT0gdGFyZ2V0VGhyZXNob2xkO1xuICAgIGNvbnN0IGFyY2hldHlwZU9rID0gbm9kZS5hcmNoZXR5cGUgPT09IHRoaXMuc2VsZWN0ZWRBcmNoZXR5cGU7XG5cbiAgICBpZiAodGhyZXNob2xkT2sgJiYgYXJjaGV0eXBlT2spIHtcbiAgICAgIHRoaXMuaGFuZGxlQ29ycmVjdFBsYWNlbWVudChub2RlKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhhbmRsZU1pc3BsYWNlbWVudChub2RlLCB0aHJlc2hvbGRPaywgYXJjaGV0eXBlT2spO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ29ycmVjdFBsYWNlbWVudChub2RlOiBTdG9yeU5vZGUpOiB2b2lkIHtcbiAgICBjb25zdCBzdWJ2ZXJzaW9uQm9udXMgPSBub2RlLmlzU3VidmVydGVkICYmIHRoaXMuc3VidmVyc2lvblRhZ2dlZDtcbiAgICB0aGlzLnVucGxhY2VkTm9kZXMgPSB0aGlzLnVucGxhY2VkTm9kZXMuZmlsdGVyKChuKSA9PiBuLmlkICE9PSBub2RlLmlkKTtcbiAgICB0aGlzLnBsYWNlZE5vZGVzLnB1c2goe1xuICAgICAgbm9kZSxcbiAgICAgIHRocmVzaG9sZDogbm9kZS50aHJlc2hvbGQsXG4gICAgICBwbGFjZWRBdDogdGhpcy5lbGFwc2VkQ2xvY2ssXG4gICAgICB3YXNTdWJ2ZXJzaW9uQm9udXM6IHN1YnZlcnNpb25Cb251cyxcbiAgICB9KTtcblxuICAgIHRoaXMuY29ycmVjdENvdW50ICs9IDE7XG4gICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKTtcblxuICAgIGxldCBwb2ludHMgPSAxNTAgKyBNYXRoLm1pbih0aGlzLnN0cmVhayAtIDEsIDUpICogMzA7XG4gICAgbGV0IHRpbWVBZGRlZCA9IDA7XG5cbiAgICBpZiAoc3VidmVyc2lvbkJvbnVzKSB7XG4gICAgICBwb2ludHMgKz0gMTUwO1xuICAgICAgdGltZUFkZGVkICs9IDY7XG4gICAgICB0aGlzLnN1YnZlcnNpb25zRm91bmQgKz0gMTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN1YnZlcnNpb24oKTtcbiAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25TZWN0b3JCdXJzdChub2RlLnRocmVzaG9sZCwgdGhpcy50YXJnZXRXaGVlbEFuZ2xlLCB0aGlzLnNjcmVlbiwgJyNmZjdiODknLCAzMik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBsYWNlKCk7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNwYXduU2VjdG9yQnVyc3Qobm9kZS50aHJlc2hvbGQsIHRoaXMudGFyZ2V0V2hlZWxBbmdsZSwgdGhpcy5zY3JlZW4sICcjZjJkMDg1JywgMjQpO1xuICAgIH1cblxuICAgIGlmIChub2RlLmlzQWR2YW5jZWQpIHtcbiAgICAgIHRpbWVBZGRlZCArPSA4O1xuICAgIH1cblxuICAgIHRoaXMuc2NvcmUgKz0gcG9pbnRzO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB9XG5cbiAgICBpZiAodGltZUFkZGVkID4gMCkge1xuICAgICAgdGhpcy5hZGRUaW1lQm9udXModGltZUFkZGVkKTtcbiAgICB9XG5cbiAgICAvLyBDbG9ja3dvcmsgT3dsIGFwcGxhdWRzIG9uIHN0cmVha3MsIHN1YnZlcnNpb25zLCBvciBjYXNlIGNvbXBsZXRpb24hXG4gICAgY29uc3QgY29tcGxldGVkQ2FzZSA9IHRoaXMudW5wbGFjZWROb2Rlcy5sZW5ndGggPT09IDA7XG4gICAgaWYgKGNvbXBsZXRlZENhc2UgfHwgc3VidmVyc2lvbkJvbnVzIHx8IHRoaXMuc3RyZWFrID49IDIpIHtcbiAgICAgIHRoaXMub3dsTW9vZCA9ICdhcHBsYXVkJztcbiAgICAgIHRoaXMub3dsVGltZXIgPSBjb21wbGV0ZWRDYXNlID8gMi44IDogMS42O1xuICAgICAgdGhpcy5yZW5kZXJlci5zcGF3bk93bFNwYXJrbGVzKHRoaXMuc2NyZWVuKTtcbiAgICAgIGlmIChjb21wbGV0ZWRDYXNlKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNvbXBsZXRlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlPd2woKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTY2hvbGFyJ3MgTm90ZSB0b2FzdFxuICAgIGlmIChzdWJ2ZXJzaW9uQm9udXMpIHtcbiAgICAgIHRoaXMuc2V0VG9hc3QoXG4gICAgICAgICdzdWJ2ZXJzaW9uJyxcbiAgICAgICAgYFN1YnZlcnNpb24gQ2F1Z2h0ISArJHtwb2ludHN9IHB0cyR7dGltZUFkZGVkID8gYCBcdTAwQjcgKyR7dGltZUFkZGVkfXNgIDogJyd9YCxcbiAgICAgICAgbm9kZS5zY2hvbGFyTm90ZSxcbiAgICAgICAgNC44LFxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKG5vZGUuaXNTdWJ2ZXJ0ZWQgJiYgIXRoaXMuc3VidmVyc2lvblRhZ2dlZCkge1xuICAgICAgdGhpcy5zZXRUb2FzdChcbiAgICAgICAgJ3N1Y2Nlc3MnLFxuICAgICAgICBgQ2hhcnRlZCAoKyR7cG9pbnRzfSBwdHMpIFx1MjAxNCBUcm9wZSBXYXMgU3VidmVydGVkIWAsXG4gICAgICAgIGAke25vZGUuc2Nob2xhck5vdGV9IChUaXA6IFRhZyB0aGUgU3VidmVydGVkIFNlYWwgZm9yIGJvbnVzIHBvaW50cyEpYCxcbiAgICAgICAgNS4wLFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZXRUb2FzdChcbiAgICAgICAgJ3N1Y2Nlc3MnLFxuICAgICAgICBgU2Nob2xhcidzIE5vdGUgXHUwMEI3ICske3BvaW50c30gcHRzJHt0aW1lQWRkZWQgPyBgIFx1MDBCNyArJHt0aW1lQWRkZWR9c2AgOiAnJ31gLFxuICAgICAgICBub2RlLnNjaG9sYXJOb3RlLFxuICAgICAgICA0LjQsXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIEF1dG8tc2VsZWN0IG5leHQgdW5wbGFjZWQgY2FyZFxuICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSB0aGlzLnVucGxhY2VkTm9kZXNbMF0/LmlkID8/IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZEFyY2hldHlwZSA9IG51bGw7XG4gICAgdGhpcy5zdWJ2ZXJzaW9uVGFnZ2VkID0gZmFsc2U7XG5cbiAgICBpZiAoY29tcGxldGVkQ2FzZSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcbiAgICAgIHRoaXMuY2FzZXNDbGVhcmVkICs9IDE7XG4gICAgICB0aGlzLmFkZFRpbWVCb251cyhjLnRpbWVCb251c09uQ2xlYXIpO1xuICAgICAgdGhpcy5zY29yZSArPSAzMDA7XG4gICAgICB0aGlzLnBlcnNpc3RSZWNvcmRzKCk7XG4gICAgICBpZiAodGhpcy5jYXNlSW5kZXggKyAxID49IFNUT1JZX0NBU0VTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLmVuZFJlYXNvbiA9ICd2aWN0b3J5JztcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnY2FzZV9jb21wbGV0ZSc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZU1pc3BsYWNlbWVudChub2RlOiBTdG9yeU5vZGUsIHRocmVzaG9sZE9rOiBib29sZWFuLCBhcmNoZXR5cGVPazogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubWlzdGFrZUNvdW50ICs9IDE7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYXVkaW8ucGxheVNjcmFtYmxlKCk7XG5cbiAgICAvLyBNaXNjaGlldm91cyBUcmlja3N0ZXIgQ2FyZCBTY3JhbWJsZSFcbiAgICB0aGlzLnNjcmFtYmxpbmcgPSB0cnVlO1xuICAgIHRoaXMuc2NyYW1ibGVUaW1lciA9IDAuNjU7XG4gICAgdGhpcy5zY3JhbWJsZVNlZWQgKz0gMTtcbiAgICBpZiAodGhpcy51bnBsYWNlZE5vZGVzLmxlbmd0aCA+IDEpIHtcbiAgICAgIHRoaXMudW5wbGFjZWROb2RlcyA9IHNodWZmbGVBcnJheSh0aGlzLnVucGxhY2VkTm9kZXMsIG5vZGUuaWQpO1xuICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IHRoaXMudW5wbGFjZWROb2Rlc1swXS5pZDtcbiAgICB9XG5cbiAgICB0aGlzLm93bE1vb2QgPSAncXVpenppY2FsJztcbiAgICB0aGlzLm93bFRpbWVyID0gMS40O1xuXG4gICAgY29uc3QgY2hvc2VuQXJjaCA9IEFSQ0hFVFlQRVMuZmluZCgoYSkgPT4gYS5pZCA9PT0gdGhpcy5zZWxlY3RlZEFyY2hldHlwZSk/LnNob3J0TGFiZWwgPz8gJ0FyY2hldHlwZSc7XG4gICAgbGV0IGRpYWdub3NpcyA9ICdUcmlja3N0ZXIgU2NyYW1ibGUhJztcbiAgICBpZiAoIXRocmVzaG9sZE9rICYmICFhcmNoZXR5cGVPaykge1xuICAgICAgZGlhZ25vc2lzID0gJ1RyaWNrc3RlciBTY3JhbWJsZSEgQm90aCBUaHJlc2hvbGQgJiBBcmNoZXR5cGUgbWlzc2VkLic7XG4gICAgfSBlbHNlIGlmICghdGhyZXNob2xkT2spIHtcbiAgICAgIGRpYWdub3NpcyA9IGBUcmlja3N0ZXIgU2NyYW1ibGUhICR7Y2hvc2VuQXJjaH0gaXMgcmlnaHQsIGJ1dCB0cnkgYW5vdGhlciBUaHJlc2hvbGQuYDtcbiAgICB9IGVsc2Uge1xuICAgICAgZGlhZ25vc2lzID0gJ1RyaWNrc3RlciBTY3JhbWJsZSEgUmlnaHQgVGhyZXNob2xkLCBidXQgdHJ5IGFub3RoZXIgQXJjaGV0eXBlLic7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJlci5zcGF3blNlY3RvckJ1cnN0KHRoaXMuZ2V0QWxpZ25lZFRocmVzaG9sZCgpLCB0aGlzLndoZWVsQW5nbGUsIHRoaXMuc2NyZWVuLCAnI2I5NzVmZicsIDIyKTtcbiAgICB0aGlzLnNldFRvYXN0KCdzY3JhbWJsZScsIGRpYWdub3Npcywgbm9kZS5oaW50LCA0LjgpO1xuICAgIHRoaXMuZW1pdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRUaW1lQm9udXMoc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nICs9IHNlY29uZHM7XG4gICAgdGhpcy50aW1lUG9wdXBTZXEgKz0gMTtcbiAgICB0aGlzLmxhc3RUaW1lUG9wdXAgPSB7IHRleHQ6IGArJHtzZWNvbmRzfXNgLCBpZDogdGhpcy50aW1lUG9wdXBTZXEgfTtcbiAgICB0aGlzLmxhc3RUaW1lUG9wdXBUaW1lciA9IDEuMjU7XG4gIH1cblxuICBwcml2YXRlIHNldFRvYXN0KGtpbmQ6IFRvYXN0TWVzc2FnZVsna2luZCddLCB0aXRsZTogc3RyaW5nLCBib2R5OiBzdHJpbmcsIGR1cmF0aW9uOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0ID0ge1xuICAgICAga2luZCxcbiAgICAgIHRpdGxlLFxuICAgICAgYm9keSxcbiAgICAgIGV4cGlyZXNBdDogdGhpcy5lbGFwc2VkQ2xvY2sgKyBkdXJhdGlvbixcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHBhdXNlKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyByZXN1bWUoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzYWZlRHQgPSBNYXRoLm1pbihNYXRoLm1heChkdCwgMCksIDAuMSk7XG4gICAgdGhpcy5lbGFwc2VkQ2xvY2sgKz0gc2FmZUR0O1xuXG4gICAgbGV0IG5lZWRzRW1pdCA9IGZhbHNlO1xuICAgIGNvbnN0IHByZXZBbGlnbmVkID0gdGhpcy5nZXRBbGlnbmVkVGhyZXNob2xkKCk7XG5cbiAgICAvLyBHZW50bGUgaWRsZSBjb21wYXNzIGRyaWZ0IG9uIHRpdGxlIHNjcmVlblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy53aGVlbEFuZ2xlICs9IHNhZmVEdCAqIDAuMTQ7XG4gICAgICB0aGlzLnRhcmdldFdoZWVsQW5nbGUgPSB0aGlzLndoZWVsQW5nbGU7XG4gICAgfSBlbHNlIGlmICghdGhpcy5pc1doZWVsRHJhZ2dpbmcpIHtcbiAgICAgIC8vIFNtb290aCBzcHJpbmcgaW50ZXJwb2xhdGlvbiB0b3dhcmQgdGFyZ2V0IGFuZ2xlXG4gICAgICBjb25zdCBkaWZmID0gdGhpcy50YXJnZXRXaGVlbEFuZ2xlIC0gdGhpcy53aGVlbEFuZ2xlO1xuICAgICAgaWYgKE1hdGguYWJzKGRpZmYpID4gMC4wMDA1KSB7XG4gICAgICAgIHRoaXMud2hlZWxBbmdsZSArPSBkaWZmICogTWF0aC5taW4oMSwgc2FmZUR0ICogMTEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy53aGVlbEFuZ2xlID0gdGhpcy50YXJnZXRXaGVlbEFuZ2xlO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuZ2V0QWxpZ25lZFRocmVzaG9sZCgpICE9PSBwcmV2QWxpZ25lZCkge1xuICAgICAgICBuZWVkc0VtaXQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLm93bFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5vd2xUaW1lciAtPSBzYWZlRHQ7XG4gICAgICBpZiAodGhpcy5vd2xUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMub3dsVGltZXIgPSAwO1xuICAgICAgICB0aGlzLm93bE1vb2QgPSAnaWRsZSc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyYW1ibGVUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuc2NyYW1ibGVUaW1lciAtPSBzYWZlRHQ7XG4gICAgICBpZiAodGhpcy5zY3JhbWJsZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zY3JhbWJsZVRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5zY3JhbWJsaW5nID0gZmFsc2U7XG4gICAgICAgIG5lZWRzRW1pdCA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubGFzdFRpbWVQb3B1cFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5sYXN0VGltZVBvcHVwVGltZXIgLT0gc2FmZUR0O1xuICAgICAgaWYgKHRoaXMubGFzdFRpbWVQb3B1cFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5sYXN0VGltZVBvcHVwID0gbnVsbDtcbiAgICAgICAgbmVlZHNFbWl0ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy50b2FzdCAmJiB0aGlzLmVsYXBzZWRDbG9jayA+PSB0aGlzLnRvYXN0LmV4cGlyZXNBdCkge1xuICAgICAgdGhpcy50b2FzdCA9IG51bGw7XG4gICAgICBuZWVkc0VtaXQgPSB0cnVlO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCkge1xuICAgICAgY29uc3QgcHJldlNlYyA9IE1hdGguY2VpbCh0aGlzLnRpbWVSZW1haW5pbmcpO1xuICAgICAgdGhpcy50aW1lUmVtYWluaW5nIC09IHNhZmVEdDtcbiAgICAgIGNvbnN0IG5leHRTZWMgPSBNYXRoLmNlaWwodGhpcy50aW1lUmVtYWluaW5nKTtcbiAgICAgIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSAwO1xuICAgICAgICB0aGlzLmVuZFJlYXNvbiA9ICd0aW1lb3V0JztcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLnBlcnNpc3RSZWNvcmRzKCk7XG4gICAgICAgIG5lZWRzRW1pdCA9IHRydWU7XG4gICAgICB9IGVsc2UgaWYgKG5leHRTZWMgIT09IHByZXZTZWMpIHtcbiAgICAgICAgbmVlZHNFbWl0ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlcmVyLnN0ZXAoc2FmZUR0KTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLmdldFNuYXBzaG90KCkpO1xuXG4gICAgaWYgKG5lZWRzRW1pdCkge1xuICAgICAgdGhpcy5lbWl0KCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBdGxhc1JlbmRlcmVyIH0gZnJvbSAnLi4vY2FudmFzL0F0bGFzUmVuZGVyZXInO1xuaW1wb3J0IHsgQVJDSEVUWVBFUywgVEhSRVNIT0xEUyB9IGZyb20gJy4uL2RhdGEvc3Rvcmllcyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVDb250cm9sbGVyIH0gZnJvbSAnLi4vZ2FtZS9HYW1lQ29udHJvbGxlcic7XG5pbXBvcnQgdHlwZSB7IEFyY2hldHlwZUlkLCBHYW1lU25hcHNob3QsIFN0b3J5Tm9kZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEh1ZE92ZXJsYXkge1xuICBwcml2YXRlIHJlYWRvbmx5IHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbnRyb2xsZXI6IEdhbWVDb250cm9sbGVyO1xuICBwcml2YXRlIHJlYWRvbmx5IHJlbmRlcmVyOiBBdGxhc1JlbmRlcmVyO1xuICBwcml2YXRlIGxhc3RTbmFwOiBHYW1lU25hcHNob3QgfCBudWxsID0gbnVsbDtcblxuICAvLyBQb2ludGVyIGRyYWcgc3RhdGUgZm9yIHN0b3J5IGNhcmRzXG4gIHByaXZhdGUgZHJhZ2dpbmdOb2RlOiBTdG9yeU5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnR2hvc3RFbDogSFRNTERpdkVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnTW92ZWQgPSBmYWxzZTtcblxuICAvLyBQb2ludGVyIGRyYWcgc3RhdGUgZm9yIHNwaW5uaW5nIHRoZSB3aGVlbCBvbiB0aGUgY2FudmFzXG4gIHByaXZhdGUgd2hlZWxQb2ludGVySWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdoZWVsRG93blggPSAwO1xuICBwcml2YXRlIHdoZWVsRG93blkgPSAwO1xuICBwcml2YXRlIHdoZWVsTGFzdEFuZ2xlID0gMDtcbiAgcHJpdmF0ZSB3aGVlbERyYWdnZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihyb290OiBIVE1MRWxlbWVudCwgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgY29udHJvbGxlcjogR2FtZUNvbnRyb2xsZXIsIHJlbmRlcmVyOiBBdGxhc1JlbmRlcmVyKSB7XG4gICAgdGhpcy5yb290ID0gcm9vdDtcbiAgICB0aGlzLmNvbnRyb2xsZXIgPSBjb250cm9sbGVyO1xuICAgIHRoaXMucmVuZGVyZXIgPSByZW5kZXJlcjtcbiAgICB0aGlzLmJpbmRDYW52YXNQb2ludGVycyhjYW52YXMpO1xuICAgIHRoaXMuYmluZEdsb2JhbERyYWdQb2ludGVycygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kQ2FudmFzUG9pbnRlcnMoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCk6IHZvaWQge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChldikgPT4ge1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMubGFzdFNuYXA7XG4gICAgICBpZiAoIXNuYXAgfHwgc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKCF0aGlzLnJlbmRlcmVyLmlzTmVhcldoZWVsUmluZyhldi5jbGllbnRYLCBldi5jbGllbnRZLCBzbmFwLnNjcmVlbikpIHJldHVybjtcblxuICAgICAgdGhpcy53aGVlbFBvaW50ZXJJZCA9IGV2LnBvaW50ZXJJZDtcbiAgICAgIHRoaXMud2hlZWxEb3duWCA9IGV2LmNsaWVudFg7XG4gICAgICB0aGlzLndoZWVsRG93blkgPSBldi5jbGllbnRZO1xuICAgICAgdGhpcy53aGVlbERyYWdnZWQgPSBmYWxzZTtcbiAgICAgIGNvbnN0IGdlb20gPSB0aGlzLnJlbmRlcmVyLmdldFdoZWVsR2VvbWV0cnkoc25hcC5zY3JlZW4pO1xuICAgICAgdGhpcy53aGVlbExhc3RBbmdsZSA9IE1hdGguYXRhbjIoZXYuY2xpZW50WSAtIGdlb20uY3ksIGV2LmNsaWVudFggLSBnZW9tLmN4KTtcbiAgICAgIGNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShldi5wb2ludGVySWQpO1xuICAgIH0pO1xuXG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGV2KSA9PiB7XG4gICAgICBjb25zdCBzbmFwID0gdGhpcy5sYXN0U25hcDtcbiAgICAgIGlmICghc25hcCB8fCBzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmICh0aGlzLndoZWVsUG9pbnRlcklkID09PSBldi5wb2ludGVySWQpIHtcbiAgICAgICAgY29uc3QgZGlzdE1vdmVkID0gTWF0aC5oeXBvdChldi5jbGllbnRYIC0gdGhpcy53aGVlbERvd25YLCBldi5jbGllbnRZIC0gdGhpcy53aGVlbERvd25ZKTtcbiAgICAgICAgaWYgKGRpc3RNb3ZlZCA+IDEwICYmICF0aGlzLndoZWVsRHJhZ2dlZCkge1xuICAgICAgICAgIHRoaXMud2hlZWxEcmFnZ2VkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmNvbnRyb2xsZXIuYmVnaW5XaGVlbERyYWcoKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy53aGVlbERyYWdnZWQpIHtcbiAgICAgICAgICBjb25zdCBnZW9tID0gdGhpcy5yZW5kZXJlci5nZXRXaGVlbEdlb21ldHJ5KHNuYXAuc2NyZWVuKTtcbiAgICAgICAgICBjb25zdCBjdXJBbmdsZSA9IE1hdGguYXRhbjIoZXYuY2xpZW50WSAtIGdlb20uY3ksIGV2LmNsaWVudFggLSBnZW9tLmN4KTtcbiAgICAgICAgICBsZXQgZGVsdGEgPSBjdXJBbmdsZSAtIHRoaXMud2hlZWxMYXN0QW5nbGU7XG4gICAgICAgICAgaWYgKGRlbHRhID4gTWF0aC5QSSkgZGVsdGEgLT0gTWF0aC5QSSAqIDI7XG4gICAgICAgICAgaWYgKGRlbHRhIDwgLU1hdGguUEkpIGRlbHRhICs9IE1hdGguUEkgKiAyO1xuICAgICAgICAgIHRoaXMud2hlZWxMYXN0QW5nbGUgPSBjdXJBbmdsZTtcbiAgICAgICAgICB0aGlzLmNvbnRyb2xsZXIuZHJhZ1doZWVsQnkoZGVsdGEpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgaGl0ID0gdGhpcy5yZW5kZXJlci5oaXRUZXN0U2VjdG9yKGV2LmNsaWVudFgsIGV2LmNsaWVudFksIHNuYXAud2hlZWxBbmdsZSwgc25hcC5zY3JlZW4pO1xuICAgICAgdGhpcy5yZW5kZXJlci5zZXRIb3ZlcmVkVGhyZXNob2xkKGhpdCk7XG4gICAgICBjYW52YXMuc3R5bGUuY3Vyc29yID0gaGl0ID8gJ3BvaW50ZXInIDogJ2RlZmF1bHQnO1xuICAgIH0pO1xuXG4gICAgY29uc3QgZW5kV2hlZWxQb2ludGVyID0gKGV2OiBQb2ludGVyRXZlbnQpOiB2b2lkID0+IHtcbiAgICAgIGlmICh0aGlzLndoZWVsUG9pbnRlcklkICE9PSBldi5wb2ludGVySWQpIHJldHVybjtcbiAgICAgIHRoaXMud2hlZWxQb2ludGVySWQgPSBudWxsO1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMubGFzdFNuYXA7XG4gICAgICBpZiAodGhpcy53aGVlbERyYWdnZWQpIHtcbiAgICAgICAgdGhpcy5jb250cm9sbGVyLmVuZFdoZWVsRHJhZygpO1xuICAgICAgfSBlbHNlIGlmIChzbmFwICYmIHNuYXAuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgY29uc3QgaGl0ID0gdGhpcy5yZW5kZXJlci5oaXRUZXN0U2VjdG9yKGV2LmNsaWVudFgsIGV2LmNsaWVudFksIHNuYXAud2hlZWxBbmdsZSwgc25hcC5zY3JlZW4pO1xuICAgICAgICBpZiAoaGl0KSB7XG4gICAgICAgICAgdGhpcy5jb250cm9sbGVyLmF0dGVtcHRQbGFjZShoaXQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLndoZWVsRHJhZ2dlZCA9IGZhbHNlO1xuICAgIH07XG5cbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kV2hlZWxQb2ludGVyKTtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZFdoZWVsUG9pbnRlcik7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsICgpID0+IHtcbiAgICAgIHRoaXMucmVuZGVyZXIuc2V0SG92ZXJlZFRocmVzaG9sZChudWxsKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEdsb2JhbERyYWdQb2ludGVycygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZXYpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZ05vZGUgfHwgIXRoaXMubGFzdFNuYXApIHJldHVybjtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGV2LmNsaWVudFggLSB0aGlzLmRyYWdTdGFydFgsIGV2LmNsaWVudFkgLSB0aGlzLmRyYWdTdGFydFkpO1xuICAgICAgaWYgKCF0aGlzLmRyYWdNb3ZlZCAmJiBkaXN0ID4gOCkge1xuICAgICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuY3JlYXRlRHJhZ0dob3N0KHRoaXMuZHJhZ2dpbmdOb2RlKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmRyYWdNb3ZlZCAmJiB0aGlzLmRyYWdHaG9zdEVsKSB7XG4gICAgICAgIHRoaXMuZHJhZ0dob3N0RWwuc3R5bGUubGVmdCA9IGAke2V2LmNsaWVudFh9cHhgO1xuICAgICAgICB0aGlzLmRyYWdHaG9zdEVsLnN0eWxlLnRvcCA9IGAke2V2LmNsaWVudFl9cHhgO1xuICAgICAgICBjb25zdCBoaXQgPSB0aGlzLnJlbmRlcmVyLmhpdFRlc3RTZWN0b3IoXG4gICAgICAgICAgZXYuY2xpZW50WCxcbiAgICAgICAgICBldi5jbGllbnRZLFxuICAgICAgICAgIHRoaXMubGFzdFNuYXAud2hlZWxBbmdsZSxcbiAgICAgICAgICB0aGlzLmxhc3RTbmFwLnNjcmVlbixcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5zZXREcmFnSG92ZXJUaHJlc2hvbGQoaGl0KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IGZpbmlzaERyYWcgPSAoZXY6IFBvaW50ZXJFdmVudCk6IHZvaWQgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nTm9kZSkgcmV0dXJuO1xuICAgICAgY29uc3Qgbm9kZSA9IHRoaXMuZHJhZ2dpbmdOb2RlO1xuICAgICAgY29uc3Qgd2FzRHJhZyA9IHRoaXMuZHJhZ01vdmVkO1xuICAgICAgdGhpcy5kcmFnZ2luZ05vZGUgPSBudWxsO1xuICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMucmVtb3ZlRHJhZ0dob3N0KCk7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNldERyYWdIb3ZlclRocmVzaG9sZChudWxsKTtcblxuICAgICAgaWYgKHdhc0RyYWcgJiYgdGhpcy5sYXN0U25hcCAmJiB0aGlzLmxhc3RTbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGNvbnN0IGhpdCA9IHRoaXMucmVuZGVyZXIuaGl0VGVzdFNlY3RvcihcbiAgICAgICAgICBldi5jbGllbnRYLFxuICAgICAgICAgIGV2LmNsaWVudFksXG4gICAgICAgICAgdGhpcy5sYXN0U25hcC53aGVlbEFuZ2xlLFxuICAgICAgICAgIHRoaXMubGFzdFNuYXAuc2NyZWVuLFxuICAgICAgICApO1xuICAgICAgICBpZiAoaGl0KSB7XG4gICAgICAgICAgdGhpcy5jb250cm9sbGVyLnNlbGVjdE5vZGUobm9kZS5pZCk7XG4gICAgICAgICAgdGhpcy5jb250cm9sbGVyLmF0dGVtcHRQbGFjZShoaXQsIG5vZGUuaWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBmaW5pc2hEcmFnKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGZpbmlzaERyYWcpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVEcmFnR2hvc3Qobm9kZTogU3RvcnlOb2RlKTogdm9pZCB7XG4gICAgdGhpcy5yZW1vdmVEcmFnR2hvc3QoKTtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGVsLmNsYXNzTmFtZSA9ICdkcmFnLWdob3N0JztcbiAgICBlbC5pbm5lckhUTUwgPSBgPGRpdiBjbGFzcz1cImNhcmQtdGl0bGVcIj4ke3RoaXMuZXNjYXBlSHRtbChub2RlLnRpdGxlKX08L2Rpdj48ZGl2IGNsYXNzPVwiY2FyZC1jdWVcIj4ke3RoaXMuZXNjYXBlSHRtbChub2RlLmNoYXJhY3RlckN1ZSl9PC9kaXY+YDtcbiAgICBkb2N1bWVudC5ib2R5LmFwcGVuZENoaWxkKGVsKTtcbiAgICB0aGlzLmRyYWdHaG9zdEVsID0gZWw7XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZURyYWdHaG9zdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5kcmFnR2hvc3RFbCkge1xuICAgICAgdGhpcy5kcmFnR2hvc3RFbC5yZW1vdmUoKTtcbiAgICAgIHRoaXMuZHJhZ0dob3N0RWwgPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc25hcDogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5sYXN0U25hcCA9IHNuYXA7XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSB0aGlzLnJlbmRlclRpdGxlKHNuYXAsIGlzQ29hcnNlKTtcbiAgICAgIHRoaXMud2lyZVRpdGxlQWN0aW9ucygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGFsaWduZWRJbmZvID0gVEhSRVNIT0xEUy5maW5kKCh0KSA9PiB0LmlkID09PSBzbmFwLmFsaWduZWRUaHJlc2hvbGQpID8/IFRIUkVTSE9MRFNbMF07XG4gICAgY29uc3QgYWxpZ25lZE9jY3VwaWVkID0gc25hcC5wbGFjZWROb2Rlcy5zb21lKChwKSA9PiBwLnRocmVzaG9sZCA9PT0gc25hcC5hbGlnbmVkVGhyZXNob2xkKTtcbiAgICBjb25zdCBjYW5QbG90QWxpZ25lZCA9XG4gICAgICBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICBCb29sZWFuKHNuYXAuc2VsZWN0ZWROb2RlSWQpICYmXG4gICAgICBCb29sZWFuKHNuYXAuc2VsZWN0ZWRBcmNoZXR5cGUpICYmXG4gICAgICAhYWxpZ25lZE9jY3VwaWVkO1xuXG4gICAgY29uc3QgdGltZXJDbGFzcyA9IHNuYXAudGltZVJlbWFpbmluZyA8PSAxNSA/ICdodWQtc3RhdC12YWx1ZSB0aW1lci1sb3cnIDogJ2h1ZC1zdGF0LXZhbHVlJztcbiAgICBjb25zdCBzdHJlYWtDbGFzcyA9IHNuYXAuc3RyZWFrID49IDIgPyAnaHVkLXN0YXQtdmFsdWUgc3RyZWFrLWhvdCcgOiAnaHVkLXN0YXQtdmFsdWUnO1xuXG4gICAgdGhpcy5yb290LmlubmVySFRNTCA9IGBcbiAgICAgIDxoZWFkZXIgY2xhc3M9XCJodWQtYmFyXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtZ3JvdXBcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXBsYXRlXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWNhc2UtYmFkZ2VcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtZXJhXCI+Q2FzZSAke3NuYXAuY2FzZUluZGV4ICsgMX0vJHtzbmFwLnRvdGFsQ2FzZXN9IFx1MDBCNyAke3RoaXMuZXNjYXBlSHRtbChzbmFwLmN1cnJlbnRDYXNlLmVyYSl9PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC13b3JrXCI+JHt0aGlzLmVzY2FwZUh0bWwoc25hcC5jdXJyZW50Q2FzZS53b3JrVGl0bGUpfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1ncm91cFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtcGxhdGVcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtc3RhdFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC1zdGF0LWxhYmVsXCI+U2NvcmU8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLXN0YXQtdmFsdWVcIj4ke3NuYXAuc2NvcmV9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXN0YXRcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtc3RhdC1sYWJlbFwiPlN0cmVhazwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCIke3N0cmVha0NsYXNzfVwiPiR7c25hcC5zdHJlYWt9XHUwMEQ3PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXN0YXRcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtc3RhdC1sYWJlbFwiPlRpbWU8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiJHt0aW1lckNsYXNzfVwiPiR7c25hcC50aW1lUmVtYWluaW5nfXM8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBpZD1cImJ0bi1tdXRlXCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJUb2dnbGUgYXVkaW9cIj5cbiAgICAgICAgICAgICR7c25hcC5tdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSd9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9oZWFkZXI+XG5cbiAgICAgICR7c25hcC5sYXN0VGltZVBvcHVwID8gYDxkaXYgY2xhc3M9XCJ0aW1lLXBvcHVwXCIgZGF0YS1wb3B1cC1pZD1cIiR7c25hcC5sYXN0VGltZVBvcHVwLmlkfVwiPiR7dGhpcy5lc2NhcGVIdG1sKHNuYXAubGFzdFRpbWVQb3B1cC50ZXh0KX08L2Rpdj5gIDogJyd9XG5cbiAgICAgIDxtYWluIGNsYXNzPVwicGxheS1sYXlvdXRcIj5cbiAgICAgICAgPHNlY3Rpb24gY2xhc3M9XCJ3aGVlbC1zdGFnZVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ3aGVlbC1jb250cm9sc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIndoZWVsLXNwaW4tYnRuXCIgaWQ9XCJidG4tc3Bpbi1sZWZ0XCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJTcGluIHdoZWVsIGNvdW50ZXItY2xvY2t3aXNlXCI+XHUyN0YyPC9idXR0b24+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cIndoZWVsLWFsaWduZWQtbGFiZWxcIj5BbGlnbmVkOiA8c3Ryb25nPiR7dGhpcy5lc2NhcGVIdG1sKGFsaWduZWRJbmZvLmxhYmVsKX08L3N0cm9uZz48L3NwYW4+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwid2hlZWwtc3Bpbi1idG5cIiBpZD1cImJ0bi1zcGluLXJpZ2h0XCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJTcGluIHdoZWVsIGNsb2Nrd2lzZVwiPlx1MjdGMzwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInBsb3QtYWxpZ25lZC1idG5cIiBpZD1cImJ0bi1wbG90LWFsaWduZWRcIiB0eXBlPVwiYnV0dG9uXCIgJHtjYW5QbG90QWxpZ25lZCA/ICcnIDogJ2Rpc2FibGVkJ30+XG4gICAgICAgICAgICAgIFBsb3QgSGVyZVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvc2VjdGlvbj5cblxuICAgICAgICA8YXNpZGUgY2xhc3M9XCJzY2hvbGFyLWRlc2tcIiBhcmlhLWxhYmVsPVwiU2Nob2xhcidzIERlc2tcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGVzay1zZWN0aW9uLWhlYWRlclwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkZXNrLWhlYWRpbmdcIj5TdG9yeSBOb2RlcyAoJHtzbmFwLnVucGxhY2VkTm9kZXMubGVuZ3RofSBsZWZ0KTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGVzay1oaW50XCI+JHtpc0NvYXJzZSA/ICdUYXAgbWVkYWxsaW9uLCB0aGVuIHRhcCB3aGVlbCcgOiAnUGljayBtZWRhbGxpb24sIHRoZW4gY2xpY2sgb3IgZHJhZyB0byB3aGVlbCd9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmRzLWRlY2tcIiBpZD1cImNhcmRzLWRlY2tcIj5cbiAgICAgICAgICAgICR7c25hcC51bnBsYWNlZE5vZGVzXG4gICAgICAgICAgICAgIC5tYXAoKG5vZGUpID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCBzZWxlY3RlZCA9IG5vZGUuaWQgPT09IHNuYXAuc2VsZWN0ZWROb2RlSWQ7XG4gICAgICAgICAgICAgICAgY29uc3QgY2xhc3NlcyA9IFsnc3RvcnktY2FyZCddO1xuICAgICAgICAgICAgICAgIGlmIChzZWxlY3RlZCkgY2xhc3Nlcy5wdXNoKCdzZWxlY3RlZCcpO1xuICAgICAgICAgICAgICAgIGlmIChzbmFwLnNjcmFtYmxpbmcpIGNsYXNzZXMucHVzaCgnc2NyYW1ibGluZycpO1xuICAgICAgICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiJHtjbGFzc2VzLmpvaW4oJyAnKX1cIiBkYXRhLW5vZGUtaWQ9XCIke25vZGUuaWR9XCIgZGF0YS1zY3JhbWJsZT1cIiR7c25hcC5zY3JhbWJsZVNlZWR9XCI+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLXRvcC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNhcmQtdGl0bGVcIj4ke3RoaXMuZXNjYXBlSHRtbChub2RlLnRpdGxlKX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgJHtub2RlLmlzQWR2YW5jZWQgPyAnPHNwYW4gY2xhc3M9XCJjYXJkLWJhZGdlLWJvbnVzXCI+KzhzIEJvbnVzPC9zcGFuPicgOiAnJ31cbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDxwIGNsYXNzPVwiY2FyZC1leGNlcnB0XCI+JHt0aGlzLmVzY2FwZUh0bWwobm9kZS5leGNlcnB0KX08L3A+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWN1ZVwiPiR7dGhpcy5lc2NhcGVIdG1sKG5vZGUuY2hhcmFjdGVyQ3VlKX08L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZWRhbGxpb25zLXNlY3Rpb25cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkZXNrLXNlY3Rpb24taGVhZGVyXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGVzay1oZWFkaW5nXCI+QXJjaGV0eXBlIE1lZGFsbGlvbjwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkZXNrLWhpbnRcIj4ke3NuYXAuc2VsZWN0ZWRBcmNoZXR5cGUgPyBBUkNIRVRZUEVTLmZpbmQoKGEpID0+IGEuaWQgPT09IHNuYXAuc2VsZWN0ZWRBcmNoZXR5cGUpPy5sYWJlbCA6ICdTZWxlY3Qgb25lJ308L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZWRhbGxpb24tZ3JpZFwiPlxuICAgICAgICAgICAgICAke0FSQ0hFVFlQRVMubWFwKChhcmNoKSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgYWN0aXZlID0gc25hcC5zZWxlY3RlZEFyY2hldHlwZSA9PT0gYXJjaC5pZDtcbiAgICAgICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcbiAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJtZWRhbGxpb24tYnRuICR7YWN0aXZlID8gJ3NlbGVjdGVkJyA6ICcnfVwiXG4gICAgICAgICAgICAgICAgICAgIGRhdGEtYXJjaGV0eXBlPVwiJHthcmNoLmlkfVwiXG4gICAgICAgICAgICAgICAgICAgIHRpdGxlPVwiJHt0aGlzLmVzY2FwZUh0bWwoYXJjaC5sYWJlbCl9OiAke3RoaXMuZXNjYXBlSHRtbChhcmNoLmRlc2NyaXB0aW9uKX1cIlxuICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICA8aW1nIHNyYz1cIiR7YXJjaC5zcHJpdGVQYXRofVwiIGFsdD1cIiR7dGhpcy5lc2NhcGVIdG1sKGFyY2gubGFiZWwpfVwiIC8+XG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWVkYWxsaW9uLW5hbWVcIj4ke3RoaXMuZXNjYXBlSHRtbChhcmNoLnNob3J0TGFiZWwpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICAgIH0pLmpvaW4oJycpfVxuICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdWJ2ZXJzaW9uLXJvd1wiPlxuICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICAgICAgaWQ9XCJidG4tc3VidmVyc2lvblwiXG4gICAgICAgICAgICAgICAgY2xhc3M9XCJzdWJ2ZXJzaW9uLXRvZ2dsZSAke3NuYXAuc3VidmVyc2lvblRhZ2dlZCA/ICdhY3RpdmUnIDogJyd9XCJcbiAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgIDxpbWcgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvc3VidmVyc2lvbl9zZWFsLnBuZ1wiIGFsdD1cIlN1YnZlcnRlZCBUcm9wZSBTZWFsXCIgLz5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN1YnZlcnNpb24tdGV4dFwiPlxuICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdWJ2ZXJzaW9uLXRpdGxlXCI+U3VidmVydGVkIFRyb3BlIFNlYWw8L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN1YnZlcnNpb24tc3ViXCI+VGFnIHdoZW4gdGhlIGF1dGhvciBmbGlwcyBhIGNsYXNzaWMgbXl0aGljIHBhdHRlcm4gKCsxNTAgcHRzKTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdWJ2ZXJzaW9uLXBpbGxcIj4ke3NuYXAuc3VidmVyc2lvblRhZ2dlZCA/ICdTRUFMRUQnIDogJ0NMQVNTSUMnfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9hc2lkZT5cbiAgICAgIDwvbWFpbj5cblxuICAgICAgJHtcbiAgICAgICAgc25hcC50b2FzdFxuICAgICAgICAgID8gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic2Nob2xhci10b2FzdCAke3NuYXAudG9hc3Qua2luZH1cIiByb2xlPVwic3RhdHVzXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRvYXN0LXRpdGxlXCI+JHt0aGlzLmVzY2FwZUh0bWwoc25hcC50b2FzdC50aXRsZSl9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRvYXN0LWJvZHlcIj4ke3RoaXMuZXNjYXBlSHRtbChzbmFwLnRvYXN0LmJvZHkpfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGBcbiAgICAgICAgICA6ICcnXG4gICAgICB9XG5cbiAgICAgICR7c25hcC5zY3JlZW4gPT09ICdjYXNlX2NvbXBsZXRlJyA/IHRoaXMucmVuZGVyQ2FzZUNvbXBsZXRlTW9kYWwoc25hcCkgOiAnJ31cbiAgICAgICR7c25hcC5zY3JlZW4gPT09ICdnYW1lb3ZlcicgPyB0aGlzLnJlbmRlclN1bW1hcnlNb2RhbChzbmFwKSA6ICcnfVxuICAgIGA7XG5cbiAgICB0aGlzLndpcmVQbGF5QWN0aW9ucyhzbmFwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGUoc25hcDogR2FtZVNuYXBzaG90LCBpc0NvYXJzZTogYm9vbGVhbik6IHN0cmluZyB7XG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiYXRsYXMtbW9kYWxcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkNvbXBhcmF0aXZlIE15dGhvbG9neSBcdTAwQjcgSW50ZXJhY3RpdmUgQXN0cm9sYWJlPC9zcGFuPlxuICAgICAgICAgIDxoMSBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+TXl0aGljIENvbXBhc3MgQXRsYXM8L2gxPlxuICAgICAgICAgIDxwIGNsYXNzPVwibW9kYWwtc3VidGl0bGVcIj5cbiAgICAgICAgICAgIENoYXJ0IHByb3RhZ29uaXN0cyBmcm9tIGFuY2llbnQgZXBpY3MgdG8gbW9kZXJuIHNjaS1maSBhY3Jvc3MgdGhlIDUgbmFycmF0aXZlIHRocmVzaG9sZHMsIGNsYXNzaWZ5IGJyb256ZSBhcmNoZXR5cGUgbWVkYWxsaW9ucywgYW5kIHN0YW1wIHN1YnZlcnRlZCB0cm9wZXMuXG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ydWxlcy1ncmlkXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicnVsZS1jaGlwXCI+XG4gICAgICAgICAgICAgIDxzdHJvbmc+MS4gQ2xhc3NpZnkgQXJjaGV0eXBlPC9zdHJvbmc+XG4gICAgICAgICAgICAgIDxzcGFuPlNlbGVjdCBhIGJyb256ZSBtZWRhbGxpb24gZm9yIHRoZSBhY3RpdmUgc3Rvcnkgbm9kZS48L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJydWxlLWNoaXBcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz4yLiBTcG90IFN1YnZlcnNpb25zPC9zdHJvbmc+XG4gICAgICAgICAgICAgIDxzcGFuPlNlYWwgdGhlIGNyaW1zb24gYmFkZ2Ugd2hlbiBhbiBhdXRob3IgZmxpcHMgYSBjbGFzc2ljIHRyb3BlLjwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJ1bGUtY2hpcFwiPlxuICAgICAgICAgICAgICA8c3Ryb25nPjMuIFBsb3QgdGhlIFdoZWVsPC9zdHJvbmc+XG4gICAgICAgICAgICAgIDxzcGFuPiR7aXNDb2Fyc2UgPyAnVGFwIG9yIGRyYWcgb250byB0aGUgbWF0Y2hpbmcgdGhyZXNob2xkIHNlY3Rvci4nIDogJ0NsaWNrIG9yIGRyYWcgb250byBhIHNlY3Rvclx1MjAxNHdyb25nIG1vdmVzIHRyaWdnZXIgYSBUcmlja3N0ZXIgU2NyYW1ibGUhJ308L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1jdGFcIiBpZD1cImJ0bi1iZWdpblwiIHR5cGU9XCJidXR0b25cIj5CZWdpbiBFeHBlZGl0aW9uPC9idXR0b24+XG4gICAgICAgICAgJHtzbmFwLmhpZ2hTY29yZSA+IDAgPyBgPGRpdiBjbGFzcz1cIm1vZGFsLWhpZ2hzY29yZVwiPlNjaG9sYXIncyBSZWNvcmQ6ICR7c25hcC5oaWdoU2NvcmV9IHB0czwvZGl2PmAgOiAnJ31cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDYXNlQ29tcGxldGVNb2RhbChzbmFwOiBHYW1lU25hcHNob3QpOiBzdHJpbmcge1xuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImF0bGFzLW1vZGFsXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtb2RhbC1raWNrZXJcIj5Db25zdGVsbGF0aW9uIENoYXJ0ZWQgXHUwMEI3ICske3NuYXAuY3VycmVudENhc2UudGltZUJvbnVzT25DbGVhcn1zIEJvbnVzPC9zcGFuPlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHt0aGlzLmVzY2FwZUh0bWwoc25hcC5jdXJyZW50Q2FzZS53b3JrVGl0bGUpfSBDb21wbGV0ZTwvaDI+XG4gICAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1zdWJ0aXRsZVwiPlxuICAgICAgICAgICAgWW91ciBjbG9ja3dvcmsgb3dsIGFwcGxhdWRzISBBbGwgNSB0aHJlc2hvbGRzIGZvciA8c3Ryb25nPiR7dGhpcy5lc2NhcGVIdG1sKHNuYXAuY3VycmVudENhc2UucHJvdGFnb25pc3QpfTwvc3Ryb25nPiBhcmUgYWxpZ25lZCBpbiB0aGUgY2VsZXN0aWFsIGF0bGFzLlxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0c1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LXZhbFwiPiR7c25hcC5zY29yZX08L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdC1sYmxcIj5TY29yZTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtdmFsXCI+JHtzbmFwLnN0cmVha31cdTAwRDc8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdC1sYmxcIj5TdHJlYWs8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LXZhbFwiPiR7c25hcC5zdWJ2ZXJzaW9uc0ZvdW5kfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LWxibFwiPlN1YnZlcnNpb25zPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdC12YWxcIj4ke3NuYXAudGltZVJlbWFpbmluZ31zPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtbGJsXCI+VGltZSBMZWZ0PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1jdGFcIiBpZD1cImJ0bi1uZXh0LWNhc2VcIiB0eXBlPVwiYnV0dG9uXCI+Q2hhcnQgTmV4dCBFcmE8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdW1tYXJ5TW9kYWwoc25hcDogR2FtZVNuYXBzaG90KTogc3RyaW5nIHtcbiAgICBjb25zdCB0b3RhbEF0dGVtcHRzID0gc25hcC5jb3JyZWN0Q291bnQgKyBzbmFwLm1pc3Rha2VDb3VudDtcbiAgICBjb25zdCBhY2N1cmFjeSA9IHRvdGFsQXR0ZW1wdHMgPiAwID8gTWF0aC5yb3VuZCgoc25hcC5jb3JyZWN0Q291bnQgLyB0b3RhbEF0dGVtcHRzKSAqIDEwMCkgOiAxMDA7XG4gICAgY29uc3QgaXNWaWN0b3J5ID0gc25hcC5lbmRSZWFzb24gPT09ICd2aWN0b3J5JztcblxuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImF0bGFzLW1vZGFsXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtb2RhbC1raWNrZXJcIj4ke2lzVmljdG9yeSA/ICdBbGwgRXJhcyBDaGFydGVkIFx1MDBCNyBNYXN0ZXIgU2Nob2xhcicgOiAnRXhwZWRpdGlvbiBDb21wbGV0ZSBcdTAwQjcgSG91cmdsYXNzIFNwZW50J308L3NwYW4+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2lzVmljdG9yeSA/ICdBdGxhcyBDb21wbGV0ZWQhJyA6ICdUaW1lIEV4cGlyZWQnfTwvaDI+XG4gICAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1zdWJ0aXRsZVwiPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgaXNWaWN0b3J5XG4gICAgICAgICAgICAgICAgPyAnRnJvbSBCcm9uemUgQWdlIGVwaWNzIHRvIG9yYml0YWwgYXJjaGl2ZXMsIHlvdSBtYXBwZWQgZXZlcnkgcmVjdXJyaW5nIG15dGhpYyB0aHJlc2hvbGQgYW5kIGxpdGVyYXJ5IHN1YnZlcnNpb24uJ1xuICAgICAgICAgICAgICAgIDogJ1RoZSBjZWxlc3RpYWwgY2xvY2t3b3JrIHBhdXNlZCwgeWV0IHlvdXIgY29tcGFyYXRpdmUtbGl0ZXJhdHVyZSBub3RlcyByZW1haW4gZXRjaGVkIGluIHRoZSBhdGxhcy4nXG4gICAgICAgICAgICB9XG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRzXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtdmFsXCI+JHtzbmFwLnNjb3JlfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LWxibFwiPlNjb3JlPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdC12YWxcIj4ke3NuYXAuY2FzZXNDbGVhcmVkfS8ke3NuYXAudG90YWxDYXNlc308L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdC1sYmxcIj5FcmFzPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdC12YWxcIj4ke3NuYXAuc3VidmVyc2lvbnNGb3VuZH08L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdC1sYmxcIj5TdWJ2ZXJzaW9uczwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtdmFsXCI+JHthY2N1cmFjeX0lPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtbGJsXCI+QWNjdXJhY3k8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oaWdoc2NvcmVcIj5CZXN0IFJlY29yZDogJHtzbmFwLmhpZ2hTY29yZX0gcHRzIFx1MDBCNyBCZXN0IFN0cmVhazogJHtzbmFwLmJlc3RTdHJlYWt9XHUwMEQ3PC9kaXY+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktY3RhXCIgaWQ9XCJidG4tcGxheS1hZ2FpblwiIHR5cGU9XCJidXR0b25cIj5QbGF5IEFnYWluPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgd2lyZVRpdGxlQWN0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBidG5CZWdpbiA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PignI2J0bi1iZWdpbicpO1xuICAgIGJ0bkJlZ2luPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY29udHJvbGxlci5zdGFydEdhbWUoKSk7XG4gIH1cblxuICBwcml2YXRlIHdpcmVQbGF5QWN0aW9ucyhzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1tdXRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb250cm9sbGVyLnRvZ2dsZU11dGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXNwaW4tbGVmdCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29udHJvbGxlci5yb3RhdGVXaGVlbCgtMSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1zcGluLXJpZ2h0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb250cm9sbGVyLnJvdGF0ZVdoZWVsKDEpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tcGxvdC1hbGlnbmVkJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb250cm9sbGVyLmF0dGVtcHRQbGFjZShzbmFwLmFsaWduZWRUaHJlc2hvbGQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tc3VidmVyc2lvbicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29udHJvbGxlci50b2dnbGVTdWJ2ZXJzaW9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1uZXh0LWNhc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbnRyb2xsZXIubmV4dENhc2UoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXBsYXktYWdhaW4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbnRyb2xsZXIuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICAvLyBNZWRhbGxpb24gYnV0dG9uc1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm1lZGFsbGlvbi1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgYXJjaCA9IGJ0bi5kYXRhc2V0LmFyY2hldHlwZSBhcyBBcmNoZXR5cGVJZCB8IHVuZGVmaW5lZDtcbiAgICAgICAgaWYgKGFyY2gpIHRoaXMuY29udHJvbGxlci5zZWxlY3RBcmNoZXR5cGUoYXJjaCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFN0b3J5IGNhcmRzOiBjbGljayB0byBzZWxlY3QgT1IgZHJhZyBkaXJlY3RseSBvbnRvIHdoZWVsIHNlY3RvclxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxEaXZFbGVtZW50PignLnN0b3J5LWNhcmQnKS5mb3JFYWNoKChjYXJkKSA9PiB7XG4gICAgICBjb25zdCBub2RlSWQgPSBjYXJkLmRhdGFzZXQubm9kZUlkO1xuICAgICAgaWYgKCFub2RlSWQpIHJldHVybjtcblxuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChldikgPT4ge1xuICAgICAgICBpZiAoZXYuYnV0dG9uICE9PSAwKSByZXR1cm47XG4gICAgICAgIGNvbnN0IG5vZGUgPSBzbmFwLnVucGxhY2VkTm9kZXMuZmluZCgobikgPT4gbi5pZCA9PT0gbm9kZUlkKTtcbiAgICAgICAgaWYgKCFub2RlKSByZXR1cm47XG4gICAgICAgIHRoaXMuY29udHJvbGxlci5zZWxlY3ROb2RlKG5vZGVJZCk7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdOb2RlID0gbm9kZTtcbiAgICAgICAgdGhpcy5kcmFnU3RhcnRYID0gZXYuY2xpZW50WDtcbiAgICAgICAgdGhpcy5kcmFnU3RhcnRZID0gZXYuY2xpZW50WTtcbiAgICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlc2NhcGVIdG1sKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgICByZXR1cm4gc3RyXG4gICAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgICAgLnJlcGxhY2UoLzwvZywgJyZsdDsnKVxuICAgICAgLnJlcGxhY2UoLz4vZywgJyZndDsnKVxuICAgICAgLnJlcGxhY2UoL1wiL2csICcmcXVvdDsnKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEF0bGFzQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEF0bGFzUmVuZGVyZXIgfSBmcm9tICcuL2NhbnZhcy9BdGxhc1JlbmRlcmVyJztcbmltcG9ydCB7IEFSQ0hFVFlQRVMgfSBmcm9tICcuL2RhdGEvc3Rvcmllcyc7XG5pbXBvcnQgeyBHYW1lQ29udHJvbGxlciB9IGZyb20gJy4vZ2FtZS9HYW1lQ29udHJvbGxlcic7XG5pbXBvcnQgeyBIdWRPdmVybGF5IH0gZnJvbSAnLi91aS9IdWRPdmVybGF5JztcblxuYXN5bmMgZnVuY3Rpb24gd2FpdEZvckZvbnRzKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoIWRvY3VtZW50LmZvbnRzPy5yZWFkeSkgcmV0dXJuO1xuICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICBdKTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgd2FpdEZvckZvbnRzKCk7XG5cbiAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2F0bGFzLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgdWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKTtcbiAgaWYgKCFjYW52YXMgfHwgIXVpUm9vdCkge1xuICAgIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjYXRsYXMtY2FudmFzIG9yICN1aS1yb290Jyk7XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBBdGxhc0F1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHJlbmRlcmVyID0gbmV3IEF0bGFzUmVuZGVyZXIoY2FudmFzKTtcbiAgY29uc3QgY29udHJvbGxlciA9IG5ldyBHYW1lQ29udHJvbGxlcihyZW5kZXJlciwgYXVkaW8pO1xuICBjb25zdCBodWQgPSBuZXcgSHVkT3ZlcmxheSh1aVJvb3QsIGNhbnZhcywgY29udHJvbGxlciwgcmVuZGVyZXIpO1xuXG4gIGNvbnRyb2xsZXIuc3Vic2NyaWJlKChzbmFwKSA9PiB7XG4gICAgaHVkLnJlbmRlcihzbmFwKTtcbiAgfSk7XG5cbiAgLy8gUmVzcG9uc2l2ZSB2aWV3cG9ydCByZXNpemVcbiAgY29uc3Qgb25SZXNpemUgPSAoKTogdm9pZCA9PiB7XG4gICAgcmVuZGVyZXIucmVzaXplKCk7XG4gICAgcmVuZGVyZXIucmVuZGVyKGNvbnRyb2xsZXIuZ2V0U25hcHNob3QoKSk7XG4gIH07XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGV2KSA9PiB7XG4gICAgY29uc3Qgc25hcCA9IGNvbnRyb2xsZXIuZ2V0U25hcHNob3QoKTtcbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykpIHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBjb250cm9sbGVyLnN0YXJ0R2FtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdjYXNlX2NvbXBsZXRlJyAmJiAoZXYua2V5ID09PSAnRW50ZXInIHx8IGV2LmtleSA9PT0gJyAnKSkge1xuICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGNvbnRyb2xsZXIubmV4dENhc2UoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInICYmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpKSB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgY29udHJvbGxlci5zdGFydEdhbWUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNuYXAuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGlmIChldi5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGV2LmtleSA9PT0gJ3EnIHx8IGV2LmtleSA9PT0gJ1EnKSB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgY29udHJvbGxlci5yb3RhdGVXaGVlbCgtMSk7XG4gICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBldi5rZXkgPT09ICdlJyB8fCBldi5rZXkgPT09ICdFJykge1xuICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGNvbnRyb2xsZXIucm90YXRlV2hlZWwoMSk7XG4gICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdBcnJvd1VwJykge1xuICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGNvbnRyb2xsZXIuY3ljbGVTZWxlY3RlZE5vZGUoLTEpO1xuICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnQXJyb3dEb3duJykge1xuICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGNvbnRyb2xsZXIuY3ljbGVTZWxlY3RlZE5vZGUoMSk7XG4gICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdzJyB8fCBldi5rZXkgPT09ICdTJykge1xuICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGNvbnRyb2xsZXIudG9nZ2xlU3VidmVyc2lvbigpO1xuICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnRW50ZXInIHx8IGV2LmtleSA9PT0gJyAnKSB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgY29udHJvbGxlci5hdHRlbXB0UGxhY2Uoc25hcC5hbGlnbmVkVGhyZXNob2xkKTtcbiAgICB9IGVsc2UgaWYgKGV2LmtleSA+PSAnMScgJiYgZXYua2V5IDw9ICc1Jykge1xuICAgICAgY29uc3QgYXJjaCA9IEFSQ0hFVFlQRVNbTnVtYmVyKGV2LmtleSkgLSAxXTtcbiAgICAgIGlmIChhcmNoKSBjb250cm9sbGVyLnNlbGVjdEFyY2hldHlwZShhcmNoLmlkKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEhhcmR3YXJlIEdhbWVwYWQgcG9sbGluZ1xuICBsZXQgcHJldkJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuICBjb25zdCBwb2xsR2FtZXBhZCA9ICgpOiB2b2lkID0+IHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcik6IGJvb2xlYW4gPT5cbiAgICAgIEJvb2xlYW4ocGFkLmJ1dHRvbnNbaWR4XT8ucHJlc3NlZCkgJiYgIXByZXZCdXR0b25zW2lkeF07XG5cbiAgICBjb25zdCBzbmFwID0gY29udHJvbGxlci5nZXRTbmFwc2hvdCgpO1xuICAgIGlmIChwcmVzc2VkKDApIHx8IHByZXNzZWQoOSkpIHtcbiAgICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCBzbmFwLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykgY29udHJvbGxlci5zdGFydEdhbWUoKTtcbiAgICAgIGVsc2UgaWYgKHNuYXAuc2NyZWVuID09PSAnY2FzZV9jb21wbGV0ZScpIGNvbnRyb2xsZXIubmV4dENhc2UoKTtcbiAgICAgIGVsc2UgY29udHJvbGxlci5hdHRlbXB0UGxhY2Uoc25hcC5hbGlnbmVkVGhyZXNob2xkKTtcbiAgICB9IGVsc2UgaWYgKHNuYXAuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmIChwcmVzc2VkKDQpIHx8IHByZXNzZWQoMTQpKSBjb250cm9sbGVyLnJvdGF0ZVdoZWVsKC0xKTtcbiAgICAgIGlmIChwcmVzc2VkKDUpIHx8IHByZXNzZWQoMTUpKSBjb250cm9sbGVyLnJvdGF0ZVdoZWVsKDEpO1xuICAgICAgaWYgKHByZXNzZWQoMTIpKSBjb250cm9sbGVyLmN5Y2xlU2VsZWN0ZWROb2RlKC0xKTtcbiAgICAgIGlmIChwcmVzc2VkKDEzKSkgY29udHJvbGxlci5jeWNsZVNlbGVjdGVkTm9kZSgxKTtcbiAgICAgIGlmIChwcmVzc2VkKDIpKSBjb250cm9sbGVyLnRvZ2dsZVN1YnZlcnNpb24oKTtcbiAgICB9XG4gICAgcHJldkJ1dHRvbnMgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IGIucHJlc3NlZCk7XG4gIH07XG5cbiAgLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyB2ZXJpZmljYXRpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3QgcyA9IGNvbnRyb2xsZXIuZ2V0U25hcHNob3QoKTtcbiAgICAgIGNvbnN0IGdlb20gPSByZW5kZXJlci5nZXRXaGVlbEdlb21ldHJ5KHMuc2NyZWVuKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzLnNjb3JlLFxuICAgICAgICBsaXZlczogcy5saXZlcyxcbiAgICAgICAgc3RyZWFrOiBzLnN0cmVhayxcbiAgICAgICAgdGltZVJlbWFpbmluZzogcy50aW1lUmVtYWluaW5nLFxuICAgICAgICBjYXNlSW5kZXg6IHMuY2FzZUluZGV4LFxuICAgICAgICBwbGFjZWRDb3VudDogcy5wbGFjZWROb2Rlcy5sZW5ndGgsXG4gICAgICAgIHJlbWFpbmluZ0NvdW50OiBzLnVucGxhY2VkTm9kZXMubGVuZ3RoLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB4OiBNYXRoLnJvdW5kKGdlb20uY3gpLFxuICAgICAgICAgIHk6IE1hdGgucm91bmQoZ2VvbS5jeSksXG4gICAgICAgICAgd2hlZWxBbmdsZTogTnVtYmVyKHMud2hlZWxBbmdsZS50b0ZpeGVkKDMpKSxcbiAgICAgICAgICBhbGlnbmVkVGhyZXNob2xkOiBzLmFsaWduZWRUaHJlc2hvbGQsXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBjb250cm9sbGVyLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICBjb250cm9sbGVyLnBhdXNlKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICBjb250cm9sbGVyLnJlc3VtZSgpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgICAgY29udHJvbGxlci5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIHNlbGVjdE5vZGUobm9kZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICAgIGNvbnRyb2xsZXIuc2VsZWN0Tm9kZShub2RlSWQpO1xuICAgIH0sXG4gICAgc2VsZWN0QXJjaGV0eXBlKGFyY2hldHlwZSk6IHZvaWQge1xuICAgICAgY29udHJvbGxlci5zZWxlY3RBcmNoZXR5cGUoYXJjaGV0eXBlKTtcbiAgICB9LFxuICAgIHRvZ2dsZVN1YnZlcnNpb24oKTogdm9pZCB7XG4gICAgICBjb250cm9sbGVyLnRvZ2dsZVN1YnZlcnNpb24oKTtcbiAgICB9LFxuICAgIHJvdGF0ZVdoZWVsKGRlbHRhU2VjdG9yczogbnVtYmVyKTogdm9pZCB7XG4gICAgICBjb250cm9sbGVyLnJvdGF0ZVdoZWVsKGRlbHRhU2VjdG9ycyk7XG4gICAgfSxcbiAgICBhdHRlbXB0UGxhY2UodGhyZXNob2xkKTogYm9vbGVhbiB7XG4gICAgICByZXR1cm4gY29udHJvbGxlci5hdHRlbXB0UGxhY2UodGhyZXNob2xkKTtcbiAgICB9LFxuICAgIG5leHRDYXNlKCk6IHZvaWQge1xuICAgICAgY29udHJvbGxlci5uZXh0Q2FzZSgpO1xuICAgIH0sXG4gIH07XG5cbiAgLy8gTWFpbiByZXF1ZXN0QW5pbWF0aW9uRnJhbWUgbG9vcFxuICBsZXQgbGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGNvbnN0IGxvb3AgPSAodHM6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oKHRzIC0gbGFzdFRzKSAvIDEwMDAsIDAuMSk7XG4gICAgbGFzdFRzID0gdHM7XG4gICAgcG9sbEdhbWVwYWQoKTtcbiAgICBjb250cm9sbGVyLnN0ZXAoZHQpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbiAgfTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xufVxuXG52b2lkIGJvb3QoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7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QSxNQUNBLFlBQWtCO0FBQ2hCLG1CQUFXLFVBQVU7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsV0FBVyxRQUFzQjtBQUMvQixtQkFBVyxXQUFXLE1BQU07QUFBQSxNQUM5QjtBQUFBLE1BQ0EsZ0JBQWdCLFdBQWlCO0FBQy9CLG1CQUFXLGdCQUFnQixTQUFTO0FBQUEsTUFDdEM7QUFBQSxNQUNBLG1CQUF5QjtBQUN2QixtQkFBVyxpQkFBaUI7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsWUFBWSxjQUE0QjtBQUN0QyxtQkFBVyxZQUFZLFlBQVk7QUFBQSxNQUNyQztBQUFBLE1BQ0EsYUFBYSxXQUFvQjtBQUMvQixlQUFPLFdBQVcsYUFBYSxTQUFTO0FBQUEsTUFDMUM7QUFBQSxNQUNBLFdBQWlCO0FBQ2YsbUJBQVcsU0FBUztBQUFBLE1BQ3RCO0FBQUEsSUFDRjtBQUdBLFFBQUksU0FBUyxZQUFZLElBQUk7QUFDN0IsVUFBTSxPQUFPLENBQUMsT0FBcUI7QUFDakMsWUFBTSxLQUFLLEtBQUssS0FBSyxLQUFLLFVBQVUsS0FBTSxHQUFHO0FBQzdDLGVBQVM7QUFDVCxrQkFBWTtBQUNaLGlCQUFXLEtBQUssRUFBRTtBQUNsQiw0QkFBc0IsSUFBSTtBQUFBLElBQzVCO0FBQ0EsMEJBQXNCLElBQUk7QUFBQSxFQUM1QjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsib3V0ZXJSYWRpdXMiLCAidG9wU2FmZSIsICJhdmFpbEgiLCAiY3giLCAiY3kiLCAiU0VDVE9SX0NPVU5UIiwgIlNFQ1RPUl9BUkMiXQp9Cg==
