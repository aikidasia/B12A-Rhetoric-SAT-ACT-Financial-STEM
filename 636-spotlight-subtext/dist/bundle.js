// src/main.ts
import * as THREE3 from "three";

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

// src/playbooks.ts
var STAGE_FLOOR_Y = 0.5;
var BALCONY_FLOOR_Y = 2.05;
var ZONES = [
  { id: "downstage_center", label: "Downstage Center", shortLabel: "DSC", x: 0, y: STAGE_FLOOR_Y, z: 2.05 },
  { id: "downstage_left", label: "Downstage Left", shortLabel: "DSL", x: -2.55, y: STAGE_FLOOR_Y, z: 1.85 },
  { id: "downstage_right", label: "Downstage Right", shortLabel: "DSR", x: 2.55, y: STAGE_FLOOR_Y, z: 1.85 },
  { id: "upstage_center", label: "Upstage Center", shortLabel: "USC", x: 0, y: STAGE_FLOOR_Y, z: -0.55 },
  { id: "upstage_left", label: "Upstage Left", shortLabel: "USL", x: -2.65, y: STAGE_FLOOR_Y, z: -0.65 },
  { id: "upstage_right", label: "Upstage Right", shortLabel: "USR", x: 2.65, y: STAGE_FLOOR_Y, z: -0.65 },
  { id: "shadow_alcove", label: "Shadow Alcove", shortLabel: "ALCOVE", x: -3.1, y: STAGE_FLOOR_Y, z: -2.45 },
  { id: "balcony", label: "Upper Balcony", shortLabel: "BALCONY", x: 0, y: BALCONY_FLOOR_Y, z: -2.7 }
];
var ZONE_MAP = Object.fromEntries(
  ZONES.map((z) => [z.id, z])
);
var PLAYBOOKS = [
  {
    id: "heirs_ledger",
    actLabel: "ACT I",
    title: "The Heir's Ledger",
    genre: "Victorian Inheritance Drama",
    synopsis: "A forged estate ledger sparks secret confessions, shadowed eavesdropping, and a dramatic reversal of power.",
    cost: 0,
    castNames: {
      lord: "Lord Vance",
      lady: "Lady Clara",
      confidant: "Steward Finch"
    },
    beats: [
      {
        id: "hl_beat_1",
        title: "Beat 1: The Private Confession",
        concept: "Aside & Spotlight Isolation",
        directorBrief: "Stage Lady Clara\u2019s aside directly to the audience in warm light while Lord Vance remains absorbed at his writing desk in shadow.",
        lines: [
          {
            id: "hl1_l1",
            speaker: "LORD VANCE",
            direction: "[Turns upstage toward the Writing Desk at Upstage Right, unlit, poring over papers.]",
            text: '"Bring the seal, Clara. Before midnight, every acre of Ashwood is mine."'
          },
          {
            id: "hl1_l2",
            speaker: "LADY CLARA",
            direction: "[Aside, stepping to Downstage Center into a warm spotlight, facing the Audience.]",
            text: '"Let him count his ink and wax. The true ledger rests safely in my cloak\u2014and tonight he signs his own ruin."'
          },
          {
            id: "hl1_l3",
            speaker: "LORD VANCE",
            text: '"Did you speak, sister? The draft from the corridor carries whispers."'
          }
        ],
        correctCitationId: "hl1_l2",
        citationHint: "Cite the bracketed [Aside] line that commands Clara to step Downstage Center in the spotlight facing the audience.",
        focalPair: ["lady", "lord"],
        focalStyle: "tension",
        actors: [
          {
            actorId: "lady",
            zone: "downstage_center",
            facing: "audience",
            lit: true,
            hint: "Lady Clara should stand at Downstage Center, facing the Audience, illuminated by a spotlight."
          },
          {
            actorId: "lord",
            zone: "upstage_right",
            facing: "upstage",
            lit: false,
            hint: "Lord Vance should stay Upstage Right, turned Upstage toward the desk, outside the spotlight."
          }
        ],
        props: [
          {
            propId: "desk",
            zone: "upstage_right",
            hint: "Place the Writing Desk at Upstage Right where Lord Vance works."
          }
        ],
        initialActors: [
          { actorId: "lady", zone: "upstage_left", facing: "right" },
          { actorId: "lord", zone: "upstage_center", facing: "audience" }
        ],
        initialProps: [
          { propId: "desk", zone: "downstage_right" }
        ],
        initialLights: [
          { lightId: "key_light", zone: "upstage_center" },
          { lightId: "fill_light", zone: null }
        ],
        successNote: "Masterful aside! Isolating Lady Clara downstage center in a warm pool of light invites the audience into her secret while Vance\u2019s upstage turn keeps him oblivious."
      },
      {
        id: "hl_beat_2",
        title: "Beat 2: Behind the Lacquered Screen",
        concept: "Dramatic Irony & Eavesdropping",
        directorBrief: "Create sharp dramatic irony: Vance boasts in full spotlight downstage while Steward Finch hides in shadow behind the folding screen.",
        lines: [
          {
            id: "hl2_l1",
            speaker: "LORD VANCE",
            direction: "[Strides to Downstage Center under the spotlight, addressing the Audience.]",
            text: '"No living soul in this manor knows of my debts\u2014least of all that timid old steward!"'
          },
          {
            id: "hl2_l2",
            speaker: "STEWARD FINCH",
            direction: "[Hides in the Shadow Alcove behind the Folding Screen, kept completely in shadow, facing Right to listen.]",
            text: '"Every word, my lord\u2014and the ink is still wet on your confession."'
          },
          {
            id: "hl2_l3",
            speaker: "LORD VANCE",
            text: '"Silence is the finest ally a nobleman can buy."'
          }
        ],
        correctCitationId: "hl2_l2",
        citationHint: "Cite Steward Finch\u2019s eavesdropping direction in the Shadow Alcove behind the Folding Screen.",
        focalPair: ["lord", "confidant"],
        focalStyle: "irony",
        actors: [
          {
            actorId: "lord",
            zone: "downstage_center",
            facing: "audience",
            lit: true,
            hint: "Lord Vance must boast at Downstage Center, facing the Audience, inside a spotlight."
          },
          {
            actorId: "confidant",
            zone: "shadow_alcove",
            facing: "right",
            lit: false,
            hint: "Steward Finch must be concealed in the Shadow Alcove, facing Right, and kept OUT of any spotlight."
          }
        ],
        props: [
          {
            propId: "screen",
            zone: "shadow_alcove",
            hint: "Place the Folding Screen at the Shadow Alcove to conceal Steward Finch."
          }
        ],
        initialActors: [
          { actorId: "lord", zone: "downstage_right", facing: "left" },
          { actorId: "confidant", zone: "upstage_center", facing: "audience" }
        ],
        initialProps: [
          { propId: "screen", zone: "upstage_left" }
        ],
        initialLights: [
          { lightId: "key_light", zone: "shadow_alcove" },
          { lightId: "fill_light", zone: null }
        ],
        successNote: "Brilliant dramatic irony! Because the audience sees Finch crouched behind the screen in darkness while Vance preens in full light, every boast lands with razor tension."
      },
      {
        id: "hl_beat_3",
        title: "Beat 3: The Power Shift",
        concept: "Spatial Hierarchy & Reversal",
        directorBrief: "Show the reversal of power through height: Lady Clara commands the spotlight from the Upper Balcony while Vance collapses into the armchair below.",
        lines: [
          {
            id: "hl3_l1",
            speaker: "LORD VANCE",
            text: '"You dare summon the magistrate into my own drawing room?"'
          },
          {
            id: "hl3_l2",
            speaker: "LADY CLARA",
            direction: "[Ascends to the Upper Balcony into a bright spotlight, facing the Audience as Vance sinks into the Velvet Armchair at Downstage Left, facing Upstage.]",
            text: '"Not your room, brother. The deeds are signed, the witness has spoken, and Ashwood answers to a new name."'
          },
          {
            id: "hl3_l3",
            speaker: "LORD VANCE",
            text: '"Impossible... the vault was locked!"'
          }
        ],
        correctCitationId: "hl3_l2",
        citationHint: "Cite Lady Clara\u2019s balcony ascension and Vance\u2019s collapse into the armchair.",
        focalPair: ["lady", "lord"],
        focalStyle: "power",
        actors: [
          {
            actorId: "lady",
            zone: "balcony",
            facing: "audience",
            lit: true,
            hint: "Place Lady Clara on the Upper Balcony, facing the Audience, illuminated by a spotlight."
          },
          {
            actorId: "lord",
            zone: "downstage_left",
            facing: "upstage",
            hint: "Place Lord Vance at Downstage Left, turned Upstage toward Clara on the balcony."
          }
        ],
        props: [
          {
            propId: "armchair",
            zone: "downstage_left",
            hint: "Place the Velvet Armchair at Downstage Left for Lord Vance."
          }
        ],
        initialActors: [
          { actorId: "lady", zone: "downstage_right", facing: "left" },
          { actorId: "lord", zone: "upstage_center", facing: "audience" }
        ],
        initialProps: [
          { propId: "armchair", zone: "upstage_right" }
        ],
        initialLights: [
          { lightId: "key_light", zone: "downstage_center" },
          { lightId: "fill_light", zone: null }
        ],
        successNote: "Standing ovation! Elevating Clara onto the Upper Balcony under the key light instantly flips the visual power dynamic over the seated, upstage-turned Vance."
      }
    ]
  },
  {
    id: "masks_masquerade",
    actLabel: "ACT II",
    title: "Masks of the Masquerade",
    genre: "Romantic Comedy of Errors",
    synopsis: "A moonlit ballroom breeds mistaken identities, sly whispered asides, and a double-spotlight comic reveal.",
    cost: 120,
    castNames: {
      lord: "Count Matteo",
      lady: "Beatrice",
      confidant: "Puckish Valet"
    },
    beats: [
      {
        id: "mm_beat_1",
        title: "Beat 1: The Marble Pillar Alibi",
        concept: "Comic Eavesdropping",
        directorBrief: "Beatrice delivers a heartfelt speech downstage left in the light while the Valet lurks behind the Marble Pillar at Upstage Left in shadow.",
        lines: [
          {
            id: "mm1_l1",
            speaker: "BEATRICE",
            direction: "[Crosses to Downstage Left in a soft spotlight, facing Right toward the ballroom.]",
            text: '"If Count Matteo truly penned this sonnet, I shall unmask him before the waltz ends."'
          },
          {
            id: "mm1_l2",
            speaker: "VALET",
            direction: "[Ducks behind the Marble Pillar at Upstage Left, kept in shadow, facing Audience with a sly grin.]",
            text: '"And if he finds out I wrote it for him, I shall need a faster horse!"'
          },
          {
            id: "mm1_l3",
            speaker: "BEATRICE",
            text: '"Such tender phrasing\u2014never did Matteo speak so sweetly at dinner."'
          }
        ],
        correctCitationId: "mm1_l2",
        citationHint: "Cite the Valet\u2019s direction hiding behind the Marble Pillar at Upstage Left in shadow.",
        focalPair: ["lady", "confidant"],
        focalStyle: "irony",
        actors: [
          {
            actorId: "lady",
            zone: "downstage_left",
            facing: "right",
            lit: true,
            hint: "Beatrice belongs at Downstage Left, facing Right, under a spotlight."
          },
          {
            actorId: "confidant",
            zone: "upstage_left",
            facing: "audience",
            lit: false,
            hint: "The Valet should hide at Upstage Left, facing the Audience, kept out of the spotlight."
          }
        ],
        props: [
          {
            propId: "pillar",
            zone: "upstage_left",
            hint: "Place the Marble Pillar at Upstage Left to shield the Valet."
          }
        ],
        initialActors: [
          { actorId: "lady", zone: "upstage_center", facing: "audience" },
          { actorId: "confidant", zone: "downstage_right", facing: "left" }
        ],
        initialProps: [
          { propId: "pillar", zone: "upstage_right" }
        ],
        initialLights: [
          { lightId: "key_light", zone: "upstage_center" },
          { lightId: "fill_light", zone: null }
        ],
        successNote: "Delightful comic staging! The pillar conceals the Valet from Beatrice while keeping his mischievous grin open to the audience."
      },
      {
        id: "mm_beat_2",
        title: "Beat 2: Twin Spotlights Unveiled",
        concept: "Parallel Blocking & Dual Focus",
        directorBrief: "Stage a balanced comedic standoff: Matteo at Downstage Left facing Right, Beatrice at Downstage Right facing Left\u2014both illuminated by separate spotlights.",
        lines: [
          {
            id: "mm2_l1",
            speaker: "COUNT MATTEO",
            text: '"I swear by the moon, madam, I never touched a quill!"'
          },
          {
            id: "mm2_l2",
            speaker: "BEATRICE",
            direction: "[Both stand opposite\u2014Matteo at Downstage Left facing Right, Beatrice at Downstage Right facing Left\u2014each caught in their own bright spotlight.]",
            text: '"Then explain why this poem is signed with your crest and smells of your valet\u2019s lavender!"'
          },
          {
            id: "mm2_l3",
            speaker: "COUNT MATTEO",
            text: '"Lavender? Wait\u2014where is that rascal?"'
          }
        ],
        correctCitationId: "mm2_l2",
        citationHint: "Cite the line describing Matteo and Beatrice facing each other in twin downstage spotlights.",
        focalPair: ["lord", "lady"],
        focalStyle: "tension",
        actors: [
          {
            actorId: "lord",
            zone: "downstage_left",
            facing: "right",
            lit: true,
            hint: "Count Matteo should stand at Downstage Left, facing Right, under a spotlight."
          },
          {
            actorId: "lady",
            zone: "downstage_right",
            facing: "left",
            lit: true,
            hint: "Beatrice should stand at Downstage Right, facing Left, under the second spotlight."
          }
        ],
        props: [],
        initialActors: [
          { actorId: "lord", zone: "upstage_left", facing: "audience" },
          { actorId: "lady", zone: "upstage_right", facing: "audience" }
        ],
        initialProps: [],
        initialLights: [
          { lightId: "key_light", zone: "upstage_center" },
          { lightId: "fill_light", zone: null }
        ],
        successNote: "Sharp comic symmetry! Twin spotlights frame Matteo and Beatrice as equal sparring partners across the apron."
      },
      {
        id: "mm_beat_3",
        title: "Beat 3: The Balcony Curtain Call",
        concept: "Comic Resolution & Elevation",
        directorBrief: "The Valet flees to the Upper Balcony in the spotlight to address the Audience while Matteo sits stunned in the Velvet Armchair at Upstage Center.",
        lines: [
          {
            id: "mm3_l1",
            speaker: "VALET",
            direction: "[Leaps onto the Upper Balcony under the spotlight, bowing to the Audience while Matteo slumps in the Velvet Armchair at Upstage Center, facing Audience.]",
            text: '"Love needs a poet, my lord\u2014and a poet needs a high balcony when his wages are due!"'
          },
          {
            id: "mm3_l2",
            speaker: "COUNT MATTEO",
            text: '"Come down here at once, you scoundrel\u2014and bring another sonnet!"'
          }
        ],
        correctCitationId: "mm3_l1",
        citationHint: "Cite the Valet\u2019s balcony triumph while Matteo slumps into the Velvet Armchair.",
        focalPair: ["confidant", "lord"],
        focalStyle: "power",
        actors: [
          {
            actorId: "confidant",
            zone: "balcony",
            facing: "audience",
            lit: true,
            hint: "Place the Valet on the Upper Balcony, facing the Audience, in a spotlight."
          },
          {
            actorId: "lord",
            zone: "upstage_center",
            facing: "audience",
            hint: "Place Count Matteo at Upstage Center facing the Audience."
          }
        ],
        props: [
          {
            propId: "armchair",
            zone: "upstage_center",
            hint: "Place the Velvet Armchair at Upstage Center for Count Matteo."
          }
        ],
        initialActors: [
          { actorId: "confidant", zone: "downstage_left", facing: "right" },
          { actorId: "lord", zone: "downstage_right", facing: "left" }
        ],
        initialProps: [
          { propId: "armchair", zone: "downstage_left" }
        ],
        initialLights: [
          { lightId: "key_light", zone: "downstage_center" },
          { lightId: "fill_light", zone: null }
        ],
        successNote: "Bravo! The servant claiming the highest level on stage completes the classic comedic inversion."
      }
    ]
  },
  {
    id: "midnight_watch",
    actLabel: "ACT III",
    title: "The Midnight Watch",
    genre: "Gothic Mystery Adaptation",
    synopsis: "A storm-swept clocktower study where chiaroscuro lighting exposes a concealed witness and a chilling confession.",
    cost: 180,
    castNames: {
      lord: "Inspector Hale",
      lady: "Duchess Vane",
      confidant: "Clockmaker Reed"
    },
    beats: [
      {
        id: "mw_beat_1",
        title: "Beat 1: The Intercepted Cipher",
        concept: "Subtext & Focused Lighting",
        directorBrief: "Duchess Vane inspects the Writing Desk at Upstage Center in a single spotlight while Inspector Hale watches unseen from the Shadow Alcove.",
        lines: [
          {
            id: "mw1_l1",
            speaker: "DUCHESS VANE",
            direction: "[Bends over the Writing Desk at Upstage Center in a narrow spotlight, facing Upstage.]",
            text: '"One strike of the bell, and this cipher turns to ash."'
          },
          {
            id: "mw1_l2",
            speaker: "INSPECTOR HALE",
            direction: "[Steps quietly into the Shadow Alcove in total darkness, facing Right toward the desk.]",
            text: '"Do not reach for the matchbox yet, Your Grace."'
          },
          {
            id: "mw1_l3",
            speaker: "DUCHESS VANE",
            text: '"Who is there? The corridor was barred!"'
          }
        ],
        correctCitationId: "mw1_l2",
        citationHint: "Cite Inspector Hale\u2019s shadowed entrance in the Shadow Alcove facing Right.",
        focalPair: ["lord", "lady"],
        focalStyle: "irony",
        actors: [
          {
            actorId: "lady",
            zone: "upstage_center",
            facing: "upstage",
            lit: true,
            hint: "Duchess Vane belongs at Upstage Center, facing Upstage over the desk, in a spotlight."
          },
          {
            actorId: "lord",
            zone: "shadow_alcove",
            facing: "right",
            lit: false,
            hint: "Inspector Hale must stand in the Shadow Alcove, facing Right, kept completely unlit."
          }
        ],
        props: [
          {
            propId: "desk",
            zone: "upstage_center",
            hint: "Place the Writing Desk at Upstage Center."
          }
        ],
        initialActors: [
          { actorId: "lady", zone: "downstage_right", facing: "left" },
          { actorId: "lord", zone: "downstage_left", facing: "right" }
        ],
        initialProps: [
          { propId: "desk", zone: "upstage_right" }
        ],
        initialLights: [
          { lightId: "key_light", zone: "downstage_center" },
          { lightId: "fill_light", zone: null }
        ],
        successNote: "Chilling chiaroscuro! Keeping the Inspector in pure shadow while the Duchess\u2019s desk glows builds instant noir suspense."
      },
      {
        id: "mw_beat_2",
        title: "Beat 2: The Witness Behind the Screen",
        concept: "Dramatic Tension & Concealment",
        directorBrief: "Clockmaker Reed listens behind the Folding Screen at Upstage Right (unlit), while Inspector Hale steps to Downstage Center in the spotlight to spring his trap.",
        lines: [
          {
            id: "mw2_l1",
            speaker: "CLOCKMAKER REED",
            direction: "[Concealed behind the Folding Screen at Upstage Right, out of the light, facing Left.]",
            text: '"Wait for my chime, Inspector\u2014she will name the accomplice."'
          },
          {
            id: "mw2_l2",
            speaker: "INSPECTOR HALE",
            direction: "[Advances to Downstage Center into the spotlight, facing Audience.]",
            text: '"A clock only stops at midnight when someone jams the brass gear from within."'
          }
        ],
        correctCitationId: "mw2_l1",
        citationHint: "Cite Clockmaker Reed\u2019s concealed position behind the Folding Screen at Upstage Right.",
        focalPair: ["lord", "confidant"],
        focalStyle: "tension",
        actors: [
          {
            actorId: "lord",
            zone: "downstage_center",
            facing: "audience",
            lit: true,
            hint: "Inspector Hale should stand at Downstage Center, facing Audience, in the spotlight."
          },
          {
            actorId: "confidant",
            zone: "upstage_right",
            facing: "left",
            lit: false,
            hint: "Clockmaker Reed must wait at Upstage Right, facing Left, unlit behind the screen."
          }
        ],
        props: [
          {
            propId: "screen",
            zone: "upstage_right",
            hint: "Place the Folding Screen at Upstage Right to hide Clockmaker Reed."
          }
        ],
        initialActors: [
          { actorId: "lord", zone: "upstage_left", facing: "right" },
          { actorId: "confidant", zone: "downstage_right", facing: "left" }
        ],
        initialProps: [
          { propId: "screen", zone: "downstage_left" }
        ],
        initialLights: [
          { lightId: "key_light", zone: "upstage_right" },
          { lightId: "fill_light", zone: null }
        ],
        successNote: "Razor-sharp suspense! The concealed witness upstage right primes the audience for the final revelation."
      },
      {
        id: "mw_beat_3",
        title: "Beat 3: Judgment from the Belfry",
        concept: "Climactic Tableau & Dual Light",
        directorBrief: "Inspector Hale claims the Upper Balcony in one spotlight facing Audience, while Duchess Vane stands trapped at Downstage Center in the second spotlight facing Upstage.",
        lines: [
          {
            id: "mw3_l1",
            speaker: "INSPECTOR HALE",
            direction: "[Commands the Upper Balcony in a sharp spotlight, facing Audience, while Duchess Vane turns Upstage at Downstage Center in a second spotlight.]",
            text: '"The midnight watch has ended, Your Grace. Every gear\u2014and every alibi\u2014is accounted for."'
          },
          {
            id: "mw3_l2",
            speaker: "DUCHESS VANE",
            text: '"Then ring the bell, Inspector. Let the curtain fall."'
          }
        ],
        correctCitationId: "mw3_l1",
        citationHint: "Cite the climactic direction placing Inspector Hale on the Upper Balcony and Duchess Vane trapped Downstage Center.",
        focalPair: ["lord", "lady"],
        focalStyle: "power",
        actors: [
          {
            actorId: "lord",
            zone: "balcony",
            facing: "audience",
            lit: true,
            hint: "Inspector Hale belongs on the Upper Balcony, facing Audience, in a spotlight."
          },
          {
            actorId: "lady",
            zone: "downstage_center",
            facing: "upstage",
            lit: true,
            hint: "Duchess Vane belongs at Downstage Center, facing Upstage toward Hale, in the second spotlight."
          }
        ],
        props: [],
        initialActors: [
          { actorId: "lord", zone: "downstage_left", facing: "right" },
          { actorId: "lady", zone: "upstage_right", facing: "audience" }
        ],
        initialProps: [],
        initialLights: [
          { lightId: "key_light", zone: "downstage_left" },
          { lightId: "fill_light", zone: null }
        ],
        successNote: "An unforgettable finale! The vertical axis of two spotlights locks hunter and quarry into a classic theatrical tableau."
      }
    ]
  }
];

// src/stageScene.ts
import * as THREE2 from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// src/shaderWarmup.ts
import * as THREE from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  deferredObjects = [],
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE.Light) liveVisibleLights.add(obj);
  });
  const stagingGroup = new THREE.Group();
  stagingGroup.name = "_ShaderWarmupStaging";
  for (const obj of deferredObjects) {
    if (!obj.parent) stagingGroup.add(obj);
  }
  if (stagingGroup.children.length > 0) scene.add(stagingGroup);
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Light) {
        if (obj.visible && !liveVisibleLights.has(obj)) {
          savedState.push({
            obj,
            visible: obj.visible,
            frustumCulled: obj.frustumCulled
          });
          obj.visible = false;
        }
        return;
      }
      if (obj instanceof THREE.Camera) return;
      if (!obj.visible || obj.frustumCulled) {
        savedState.push({
          obj,
          visible: obj.visible,
          frustumCulled: obj.frustumCulled
        });
        obj.visible = true;
        obj.frustumCulled = false;
      }
    });
    for (const tex of textures) renderer.initTexture(tex);
    await renderer.compileAsync(scene, camera);
    renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
    if (stagingGroup.parent) {
      for (const child of [...stagingGroup.children]) stagingGroup.remove(child);
      scene.remove(stagingGroup);
    }
  }
}

// src/stageScene.ts
var FACING_ANGLES = {
  audience: 0,
  right: Math.PI / 2,
  upstage: Math.PI,
  left: -Math.PI / 2
};
var StageScene = class {
  renderer;
  scene;
  camera;
  controls;
  raycaster = new THREE2.Raycaster();
  pointer = new THREE2.Vector2();
  callbacks;
  actors = /* @__PURE__ */ new Map();
  props = /* @__PURE__ */ new Map();
  lights = /* @__PURE__ */ new Map();
  zoneMeshes = /* @__PURE__ */ new Map();
  // Subtle glowing focal line connecting dramatic pair
  focalLineMesh;
  focalLineMat;
  focalPair = null;
  focalStyle = "tension";
  // Floating dust motes
  dustPoints;
  selectedPiece = null;
  hoveredZone = null;
  titleMode = true;
  elapsed = 0;
  celebrateTimer = 0;
  shakeTimer = 0;
  pointerDownPos = { x: 0, y: 0 };
  canvas;
  container;
  constructor(canvas, container, callbacks) {
    this.canvas = canvas;
    this.container = container;
    this.callbacks = callbacks;
    this.renderer = new THREE2.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE2.SRGBColorSpace;
    this.renderer.toneMapping = THREE2.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE2.PCFShadowMap;
    this.scene = new THREE2.Scene();
    this.scene.background = new THREE2.Color("#13070b");
    this.scene.fog = new THREE2.FogExp2("#13070b", 0.022);
    this.camera = new THREE2.PerspectiveCamera(42, 16 / 9, 0.2, 80);
    this.camera.position.set(0, 6.2, 11);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.target.set(0, 1.55, 0);
    this.controls.minDistance = 6.2;
    this.controls.maxDistance = 17.5;
    this.controls.minPolarAngle = 0.28;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.enablePan = false;
    this.setupLighting();
    this.createZoneMarkers();
    const { mesh, mat } = this.createFocalLine();
    this.focalLineMesh = mesh;
    this.focalLineMat = mat;
    this.dustPoints = this.createDustMotes();
    this.resize();
    window.addEventListener("resize", this.resize);
    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointerup", this.onPointerUp);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
  }
  setupLighting() {
    const hemi = new THREE2.HemisphereLight("#ffe7c2", "#352035", 1.38);
    this.scene.add(hemi);
    const dir = new THREE2.DirectionalLight("#ffdfb0", 1.95);
    dir.position.set(4.5, 11, 8.5);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 28;
    const d = 7.5;
    dir.shadow.camera.left = -d;
    dir.shadow.camera.right = d;
    dir.shadow.camera.top = d;
    dir.shadow.camera.bottom = -d;
    dir.shadow.bias = -5e-4;
    this.scene.add(dir);
    this.createSpotlightPool("key_light", -1.8, 1.6, "#ffe2a0");
    this.createSpotlightPool("fill_light", 1.8, 1.6, "#ffd2a8");
  }
  createSpotlightPool(id, rigX, rigZ, colorHex) {
    const targetObj = new THREE2.Object3D();
    targetObj.position.set(0, 0.5, 0);
    this.scene.add(targetObj);
    const spotLight = new THREE2.SpotLight(colorHex, 0, 16, Math.PI / 6.2, 0.52, 1.35);
    spotLight.position.set(rigX, 4.7, rigZ);
    spotLight.target = targetObj;
    spotLight.castShadow = false;
    this.scene.add(spotLight);
    const housingGeo = new THREE2.CylinderGeometry(0.14, 0.22, 0.36, 12);
    const housingMat = new THREE2.MeshStandardMaterial({
      color: "#d8ae58",
      roughness: 0.35,
      metalness: 0.8
    });
    const housingMesh = new THREE2.Mesh(housingGeo, housingMat);
    housingMesh.position.set(rigX, 4.68, rigZ);
    this.scene.add(housingMesh);
    const coneGeo = new THREE2.CylinderGeometry(0.16, 1.18, 1, 24, 1, true);
    coneGeo.translate(0, -0.5, 0);
    coneGeo.rotateX(-Math.PI / 2);
    const coneMat = new THREE2.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE2.AdditiveBlending,
      side: THREE2.DoubleSide
    });
    const coneMesh = new THREE2.Mesh(coneGeo, coneMat);
    coneMesh.position.set(rigX, 4.62, rigZ);
    coneMesh.raycast = () => {
    };
    this.scene.add(coneMesh);
    const poolGeo = new THREE2.CircleGeometry(1.18, 28);
    poolGeo.rotateX(-Math.PI / 2);
    const poolMat = new THREE2.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE2.AdditiveBlending
    });
    const poolMesh = new THREE2.Mesh(poolGeo, poolMat);
    poolMesh.position.set(0, 0.52, 0);
    poolMesh.raycast = () => {
    };
    this.scene.add(poolMesh);
    this.lights.set(id, {
      id,
      spotLight,
      targetObj,
      coneMesh,
      poolMesh,
      housingMesh,
      zone: null,
      rigX,
      rigZ
    });
  }
  makeZoneLabelTexture(text) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = "rgba(20, 9, 13, 0.62)";
    ctx.beginPath();
    ctx.roundRect(14, 10, 228, 44, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(242, 207, 126, 0.75)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#f8e3b0";
    ctx.font = "bold 26px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 128, 33);
    const tex = new THREE2.CanvasTexture(c);
    tex.colorSpace = THREE2.SRGBColorSpace;
    return tex;
  }
  createZoneMarkers() {
    const padGeo = new THREE2.CircleGeometry(0.72, 24);
    padGeo.rotateX(-Math.PI / 2);
    const ringGeo = new THREE2.RingGeometry(0.68, 0.78, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const hitGeo = new THREE2.CylinderGeometry(0.88, 0.88, 0.14, 16);
    const labelGeo = new THREE2.PlaneGeometry(1.18, 0.3);
    labelGeo.rotateX(-Math.PI / 2);
    for (const z of ZONES) {
      const padMat = new THREE2.MeshBasicMaterial({
        color: "#d8ae58",
        transparent: true,
        opacity: 0.14,
        depthWrite: false
      });
      const pad = new THREE2.Mesh(padGeo, padMat);
      pad.position.set(z.x, z.y + 0.015, z.z);
      pad.raycast = () => {
      };
      this.scene.add(pad);
      const ringMat = new THREE2.MeshBasicMaterial({
        color: "#f2cf7e",
        transparent: true,
        opacity: 0.55,
        depthWrite: false
      });
      const ring = new THREE2.Mesh(ringGeo, ringMat);
      ring.position.set(z.x, z.y + 0.018, z.z);
      ring.raycast = () => {
      };
      this.scene.add(ring);
      const labelMat = new THREE2.MeshBasicMaterial({
        map: this.makeZoneLabelTexture(z.shortLabel),
        transparent: true,
        opacity: 0.85,
        depthWrite: false
      });
      const labelMesh = new THREE2.Mesh(labelGeo, labelMat);
      labelMesh.position.set(z.x, z.y + 0.022, z.z + 0.88);
      labelMesh.raycast = () => {
      };
      this.scene.add(labelMesh);
      const hitMat = new THREE2.MeshBasicMaterial({ visible: false });
      const hit = new THREE2.Mesh(hitGeo, hitMat);
      hit.position.set(z.x, z.y + 0.06, z.z);
      hit.userData = { kind: "zone", zoneId: z.id };
      this.scene.add(hit);
      this.zoneMeshes.set(z.id, { pad, ring, hit });
    }
  }
  createFocalLine() {
    const curve = new THREE2.QuadraticBezierCurve3(
      new THREE2.Vector3(-1, 1.5, 0),
      new THREE2.Vector3(0, 2.4, 0),
      new THREE2.Vector3(1, 1.5, 0)
    );
    const geo = new THREE2.TubeGeometry(curve, 24, 0.035, 8, false);
    const mat = new THREE2.MeshBasicMaterial({
      color: "#ffcf6e",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE2.AdditiveBlending
    });
    const mesh = new THREE2.Mesh(geo, mat);
    mesh.raycast = () => {
    };
    this.scene.add(mesh);
    return { mesh, mat };
  }
  createDustMotes() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8.6;
      positions[i * 3 + 1] = 0.8 + Math.random() * 3.8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.2;
    }
    const geo = new THREE2.BufferGeometry();
    geo.setAttribute("position", new THREE2.BufferAttribute(positions, 3));
    const mat = new THREE2.PointsMaterial({
      color: "#ffe8b6",
      size: 0.065,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE2.AdditiveBlending
    });
    const pts = new THREE2.Points(geo, mat);
    pts.raycast = () => {
    };
    this.scene.add(pts);
    return pts;
  }
  async loadAssets() {
    const loader = new GLTFLoader();
    const loadGlb = (url) => new Promise((resolve, reject) => {
      loader.load(
        url,
        (gltf) => {
          const root = gltf.scene;
          root.traverse((obj) => {
            if (obj instanceof THREE2.Mesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
            }
          });
          resolve(root);
        },
        void 0,
        reject
      );
    });
    const [stage, lord, lady, confidant, armchair, desk, screen, pillar] = await Promise.all([
      loadGlb("assets/models/stage_base.glb"),
      loadGlb("assets/models/actor_lord.glb"),
      loadGlb("assets/models/actor_lady.glb"),
      loadGlb("assets/models/actor_confidant.glb"),
      loadGlb("assets/models/prop_armchair.glb"),
      loadGlb("assets/models/prop_desk.glb"),
      loadGlb("assets/models/prop_screen.glb"),
      loadGlb("assets/models/prop_pillar.glb")
    ]);
    stage.traverse((obj) => {
      if (obj instanceof THREE2.Mesh) {
        obj.castShadow = obj.name.includes("Prosc") || obj.name.includes("Balc") || obj.name.includes("Curtain");
        obj.receiveShadow = true;
      }
    });
    this.scene.add(stage);
    const tableGeo = new THREE2.BoxGeometry(13.6, 0.35, 10.6);
    const tableMat = new THREE2.MeshStandardMaterial({ color: "#1b1114", roughness: 0.78, metalness: 0.12 });
    const table = new THREE2.Mesh(tableGeo, tableMat);
    table.position.set(0, -0.18, 0);
    table.receiveShadow = true;
    table.raycast = () => {
    };
    this.scene.add(table);
    this.registerActor("lord", lord);
    this.registerActor("lady", lady);
    this.registerActor("confidant", confidant);
    this.registerProp("armchair", armchair);
    this.registerProp("desk", desk);
    this.registerProp("screen", screen);
    this.registerProp("pillar", pillar);
    this.setActorState("lady", "downstage_center", "audience", true);
    this.setActorState("lord", "upstage_right", "left", true);
    this.setActorState("confidant", "shadow_alcove", "right", true);
    this.setPropState("desk", "upstage_right", true);
    this.setPropState("screen", "shadow_alcove", true);
    this.setPropState("armchair", "downstage_left", true);
    this.setPropState("pillar", "upstage_left", false);
    this.setSpotlightZone("key_light", "downstage_center");
    this.setSpotlightZone("fill_light", "upstage_right");
    this.setFocalPair(["lady", "lord"], "tension");
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera
    });
  }
  registerActor(id, model) {
    const group = new THREE2.Group();
    group.add(model);
    model.traverse((obj) => {
      if (obj instanceof THREE2.Mesh) {
        obj.userData = { kind: "actor", pieceId: id };
      }
    });
    const ringGeo = new THREE2.RingGeometry(0.47, 0.58, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE2.MeshBasicMaterial({
      color: "#ffe082",
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    const ring = new THREE2.Mesh(ringGeo, ringMat);
    ring.position.y = 0.03;
    ring.raycast = () => {
    };
    group.add(ring);
    this.scene.add(group);
    const z = ZONE_MAP.downstage_center;
    this.actors.set(id, {
      id,
      group,
      ring,
      zone: "downstage_center",
      facing: "audience",
      targetPos: new THREE2.Vector3(z.x, z.y, z.z),
      targetYaw: 0,
      visibleInBeat: false,
      bouncePhase: 0
    });
  }
  registerProp(id, model) {
    const group = new THREE2.Group();
    group.add(model);
    model.traverse((obj) => {
      if (obj instanceof THREE2.Mesh) {
        obj.userData = { kind: "prop", pieceId: id };
      }
    });
    const ringGeo = new THREE2.RingGeometry(0.55, 0.66, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE2.MeshBasicMaterial({
      color: "#ffe082",
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    const ring = new THREE2.Mesh(ringGeo, ringMat);
    ring.position.y = 0.03;
    ring.raycast = () => {
    };
    group.add(ring);
    this.scene.add(group);
    const z = ZONE_MAP.upstage_right;
    this.props.set(id, {
      id,
      group,
      ring,
      zone: "upstage_right",
      targetPos: new THREE2.Vector3(z.x, z.y, z.z),
      visibleInBeat: false
    });
  }
  setTitleMode(active) {
    this.titleMode = active;
    if (!active) {
      this.resetCamera();
    }
  }
  resetCamera() {
    this.camera.position.set(0, 6.2, 11);
    this.controls.target.set(0, 1.55, 0);
    this.controls.update();
  }
  setSelectedPiece(piece) {
    this.selectedPiece = piece;
  }
  setFocalPair(pair, style) {
    this.focalPair = pair;
    this.focalStyle = style;
  }
  setActorState(id, zone, facing, visible, snap = false) {
    const a = this.actors.get(id);
    if (!a) return;
    a.zone = zone;
    a.facing = facing;
    a.visibleInBeat = visible;
    a.group.visible = visible;
    const pos = this.computeSlotPosition(zone, "actor", id);
    a.targetPos.copy(pos);
    a.targetYaw = FACING_ANGLES[facing];
    if (snap) {
      a.group.position.copy(pos);
      a.group.rotation.y = a.targetYaw;
    }
    this.recomputeZoneOffsets();
  }
  setPropState(id, zone, visible, snap = false) {
    const p = this.props.get(id);
    if (!p) return;
    p.zone = zone;
    p.visibleInBeat = visible;
    p.group.visible = visible;
    const pos = this.computeSlotPosition(zone, "prop", id);
    p.targetPos.copy(pos);
    if (snap) {
      p.group.position.copy(pos);
    }
    this.recomputeZoneOffsets();
  }
  computeSlotPosition(zone, kind, id) {
    const z = ZONE_MAP[zone];
    const base = new THREE2.Vector3(z.x, z.y, z.z);
    if (kind === "prop") {
      if (id === "screen") {
        base.x += zone === "shadow_alcove" ? 0.55 : -0.45;
        base.z += 0.48;
      } else if (id === "desk") {
        base.z -= 0.48;
      } else if (id === "pillar") {
        base.x += 0.46;
        base.z += 0.42;
      } else if (id === "armchair") {
        base.z -= 0.12;
      }
    }
    return base;
  }
  recomputeZoneOffsets() {
    for (const z of ZONES) {
      const occupants = [];
      for (const a of this.actors.values()) {
        if (a.visibleInBeat && a.zone === z.id) occupants.push(a);
      }
      occupants.forEach((a, idx) => {
        const offsetX = occupants.length > 1 ? (idx - (occupants.length - 1) / 2) * 0.72 : 0;
        a.targetPos.set(z.x + offsetX, z.y, z.z);
      });
    }
  }
  setSpotlightZone(id, zone) {
    const l = this.lights.get(id);
    if (!l) return;
    l.zone = zone;
    if (!zone) {
      l.spotLight.intensity = 0;
      l.coneMesh.material.opacity = 0;
      l.poolMesh.material.opacity = 0;
      return;
    }
    const z = ZONE_MAP[zone];
    l.targetObj.position.set(z.x, z.y, z.z);
    l.spotLight.intensity = 34;
    const start = new THREE2.Vector3(l.rigX, 4.62, l.rigZ);
    const end = new THREE2.Vector3(z.x, z.y + 0.02, z.z);
    const dist = start.distanceTo(end);
    l.coneMesh.position.copy(start);
    l.coneMesh.lookAt(end);
    l.coneMesh.scale.set(1, 1, dist);
    l.coneMesh.material.opacity = 0.14;
    l.poolMesh.position.set(z.x, z.y + 0.025, z.z);
    l.poolMesh.material.opacity = 0.3;
    l.housingMesh.lookAt(end);
    l.housingMesh.rotateX(Math.PI / 2);
  }
  triggerCelebration() {
    this.celebrateTimer = 1.4;
  }
  triggerMurmurShake() {
    this.shakeTimer = 0.45;
  }
  getFocalLineActive() {
    if (!this.focalPair) return false;
    const a = this.actors.get(this.focalPair[0]);
    const b = this.actors.get(this.focalPair[1]);
    return Boolean(a?.visibleInBeat && b?.visibleInBeat);
  }
  updateFocalLine() {
    if (!this.focalPair) {
      this.focalLineMat.opacity = 0;
      return;
    }
    const a = this.actors.get(this.focalPair[0]);
    const b = this.actors.get(this.focalPair[1]);
    if (!a || !b || !a.visibleInBeat || !b.visibleInBeat) {
      this.focalLineMat.opacity = 0;
      return;
    }
    const p1 = a.group.position.clone().add(new THREE2.Vector3(0, 1.35, 0));
    const p2 = b.group.position.clone().add(new THREE2.Vector3(0, 1.35, 0));
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    mid.y += 0.85 + Math.sin(this.elapsed * 2.4) * 0.08;
    const curve = new THREE2.QuadraticBezierCurve3(p1, mid, p2);
    const nextGeo = new THREE2.TubeGeometry(curve, 22, 0.028, 6, false);
    this.focalLineMesh.geometry.dispose();
    this.focalLineMesh.geometry = nextGeo;
    const col = this.focalStyle === "irony" ? "#b58cff" : this.focalStyle === "power" ? "#ff9d5c" : "#ffda78";
    this.focalLineMat.color.set(col);
    this.focalLineMat.opacity = 0.36 + 0.16 * Math.sin(this.elapsed * 3.2);
  }
  update(dt) {
    this.elapsed += dt;
    if (this.titleMode) {
      const angle = this.elapsed * 0.18;
      this.camera.position.set(Math.sin(angle) * 10.6, 6.8 + Math.sin(angle * 0.7) * 0.4, Math.cos(angle) * 10.6);
      this.camera.lookAt(0, 1.5, 0);
    } else {
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        const mag = this.shakeTimer * 0.16;
        this.controls.target.x = Math.sin(this.elapsed * 42) * mag;
      } else {
        this.controls.target.x = THREE2.MathUtils.lerp(this.controls.target.x, 0, Math.min(1, dt * 8));
      }
      this.controls.update();
    }
    const lerpT = Math.min(1, dt * 10);
    for (const a of this.actors.values()) {
      a.group.position.x = THREE2.MathUtils.lerp(a.group.position.x, a.targetPos.x, lerpT);
      a.group.position.z = THREE2.MathUtils.lerp(a.group.position.z, a.targetPos.z, lerpT);
      let bounceY = 0;
      if (this.celebrateTimer > 0) {
        bounceY = Math.abs(Math.sin(this.elapsed * 9.5 + a.id.length)) * 0.24 * Math.min(1, this.celebrateTimer);
      }
      a.group.position.y = THREE2.MathUtils.lerp(a.group.position.y, a.targetPos.y + bounceY, lerpT);
      let diff = a.targetYaw - a.group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      a.group.rotation.y += diff * Math.min(1, dt * 12);
      const isSel = this.selectedPiece?.type === "actor" && this.selectedPiece.id === a.id;
      a.ring.material.opacity = isSel ? 0.75 + 0.2 * Math.sin(this.elapsed * 6) : 0;
    }
    for (const p of this.props.values()) {
      p.group.position.lerp(p.targetPos, lerpT);
      const isSel = this.selectedPiece?.type === "prop" && this.selectedPiece.id === p.id;
      p.ring.material.opacity = isSel ? 0.75 + 0.2 * Math.sin(this.elapsed * 6) : 0;
    }
    if (this.celebrateTimer > 0) {
      this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);
    }
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 4.2);
    for (const [zoneId, meshes] of this.zoneMeshes) {
      const isHover = this.hoveredZone === zoneId;
      const padMat = meshes.pad.material;
      const ringMat = meshes.ring.material;
      if (isHover) {
        padMat.opacity = 0.36;
        ringMat.opacity = 0.98;
      } else if (this.selectedPiece && !this.titleMode) {
        padMat.opacity = 0.14 + pulse * 0.09;
        ringMat.opacity = 0.62 + pulse * 0.22;
      } else {
        padMat.opacity = 0.08;
        ringMat.opacity = 0.32;
      }
    }
    const posAttr = this.dustPoints.geometry.getAttribute("position");
    for (let i = 0; i < posAttr.count; i++) {
      let y = posAttr.getY(i) + dt * 0.08;
      if (y > 4.6) y = 0.75;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;
    this.updateFocalLine();
  }
  render() {
    this.renderer.render(this.scene, this.camera);
  }
  resize = () => {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  };
  updatePointer(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = (e.clientX - rect.left) / rect.width * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }
  onPointerDown = (e) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };
  onPointerUp = (e) => {
    if (this.titleMode) return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (dx * dx + dy * dy > 36) return;
    this.updatePointer(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    if (this.selectedPiece?.type !== "spotlight") {
      const pieceTargets = [];
      for (const a of this.actors.values()) if (a.visibleInBeat) pieceTargets.push(a.group);
      for (const p of this.props.values()) if (p.visibleInBeat) pieceTargets.push(p.group);
      const pieceHits = this.raycaster.intersectObjects(pieceTargets, true);
      if (pieceHits.length > 0) {
        const ud = pieceHits[0].object.userData;
        if (ud?.kind === "actor" || ud?.kind === "prop") {
          if (!this.selectedPiece || this.selectedPiece.id !== ud.pieceId) {
            this.callbacks.onSelectPiece(ud.kind, ud.pieceId);
            return;
          }
        }
      }
    }
    const zoneHits = this.raycaster.intersectObjects(
      Array.from(this.zoneMeshes.values()).map((z) => z.hit),
      false
    );
    if (zoneHits.length > 0) {
      const zoneId = zoneHits[0].object.userData?.zoneId;
      if (zoneId) {
        this.callbacks.onClickZone(zoneId);
      }
    }
  };
  onPointerMove = (e) => {
    if (this.titleMode) return;
    this.updatePointer(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const zoneHits = this.raycaster.intersectObjects(
      Array.from(this.zoneMeshes.values()).map((z) => z.hit),
      false
    );
    if (zoneHits.length > 0) {
      const zoneId = zoneHits[0].object.userData?.zoneId;
      this.hoveredZone = zoneId;
      const rect = this.canvas.getBoundingClientRect();
      this.callbacks.onHoverZone(zoneId, e.clientX - rect.left, e.clientY - rect.top);
    } else if (this.hoveredZone !== null) {
      this.hoveredZone = null;
      this.callbacks.onHoverZone(null, 0, 0);
    }
  };
};

// src/main.ts
var DEFAULT_SAVE = {
  schemaVersion: 1,
  applause: 0,
  unlockedPlaybooks: ["heirs_ledger"],
  completedPlaybooks: [],
  highScore: 0
};
var FACING_ORDER = ["audience", "right", "upstage", "left"];
var FACING_LABELS = {
  audience: "Audience",
  upstage: "Upstage",
  left: "Left",
  right: "Right"
};
var PROP_LABELS = {
  armchair: "Armchair",
  desk: "Writing Desk",
  screen: "Folding Screen",
  pillar: "Marble Pillar"
};
var ACTOR_COLORS = {
  lord: "#b82a34",
  lady: "#3e53a8",
  confidant: "#2e7d57"
};
var DirectorGame = class {
  stage;
  audio = createAudio({ bgmVolume: 0.38, sfxVolume: 0.72, muteStorageKey: "spotlight_mute" });
  audioUnlocked = false;
  save = structuredClone(DEFAULT_SAVE);
  screen = "title";
  paused = false;
  currentPlaybook = PLAYBOOKS[0];
  beatIndex = 0;
  tension = 80;
  sessionApplauseEarned = 0;
  beatCleared = false;
  citedLineId = null;
  // Live stage state for current beat
  actorState = /* @__PURE__ */ new Map();
  propState = /* @__PURE__ */ new Map();
  lightState = /* @__PURE__ */ new Map();
  activePieces = [];
  selectedPiece = null;
  timer = new THREE3.Timer();
  feedbackTimeout = null;
  // DOM references
  elTitleOverlay = document.getElementById("title-overlay");
  elBtnStart = document.getElementById("btn-start");
  elHudTop = document.getElementById("stage-hud-top");
  elStageTray = document.getElementById("stage-tray");
  elSidebar = document.getElementById("script-sidebar");
  elZoneTooltip = document.getElementById("zone-tooltip");
  elTensionFill = document.getElementById("tension-fill");
  elTensionVal = document.getElementById("tension-val");
  elApplauseVal = document.getElementById("applause-val");
  elShopApplauseVal = document.getElementById("shop-applause-val");
  elSelectionHint = document.getElementById("selection-hint");
  elPieceButtons = document.getElementById("piece-buttons");
  elFacingControls = document.getElementById("facing-controls");
  elSpotlightControls = document.getElementById("spotlight-controls");
  elFeedbackBanner = document.getElementById("feedback-banner");
  elFeedbackTitle = document.getElementById("feedback-title");
  elFeedbackBody = document.getElementById("feedback-body");
  elPlaybookTag = document.getElementById("playbook-tag");
  elBeatCounter = document.getElementById("beat-counter");
  elPlaybookTitle = document.getElementById("playbook-title");
  elBeatTitle = document.getElementById("beat-title");
  elBeatConcept = document.getElementById("beat-concept");
  elDirectorBrief = document.getElementById("director-brief");
  elScriptLines = document.getElementById("script-lines");
  elCiteStatus = document.getElementById("cite-status");
  elFocalStatus = document.getElementById("focal-status");
  elBtnAction = document.getElementById("btn-action");
  elBtnNextCue = document.getElementById("btn-next-cue");
  elBtnMute = document.getElementById("btn-mute");
  elShopModal = document.getElementById("shop-modal");
  elPlaybookList = document.getElementById("playbook-list");
  elCurtainModal = document.getElementById("curtain-modal");
  elCurtainTitle = document.getElementById("curtain-title");
  elCurtainSummary = document.getElementById("curtain-summary");
  elCurtainTension = document.getElementById("curtain-tension");
  elCurtainEarned = document.getElementById("curtain-earned");
  constructor() {
    const canvas = document.getElementById("stage-canvas");
    const viewport = document.getElementById("stage-viewport");
    this.stage = new StageScene(canvas, viewport, {
      onSelectPiece: (type, id) => this.selectPieceById(type, id),
      onClickZone: (zone) => this.handleZoneClick(zone),
      onHoverZone: (zone, x, y) => this.handleHoverZone(zone, x, y)
    });
    this.bindUI();
    this.registerGameHandle();
    void this.boot();
  }
  async boot() {
    await Promise.all([
      this.stage.loadAssets(),
      this.hydrateSave(),
      this.audio.load({
        bgm: "assets/audio/bgm_chamber.mp3",
        spotlight: "assets/audio/sfx_spotlight.wav",
        place: "assets/audio/sfx_place.wav",
        rotate: "assets/audio/sfx_rotate.wav",
        paper: "assets/audio/sfx_paper.wav",
        murmur: "assets/audio/sfx_murmur.wav",
        applause: "assets/audio/sfx_applause.wav",
        chime: "assets/audio/sfx_chime.wav"
      })
    ]);
    this.updateMuteLabel();
    this.updateCurrencyUI();
    registerAutoSave(() => ({ spotlight_save_v1: this.save }), { intervalMs: 12e3 });
    this.elBtnStart.disabled = false;
    this.elBtnStart.textContent = "Start Rehearsal";
    this.elTitleOverlay.setAttribute("data-gate", "ready");
    requestAnimationFrame(this.tick);
  }
  async hydrateSave() {
    const raw = await loadState("spotlight_save_v1", DEFAULT_SAVE);
    if (raw && typeof raw === "object") {
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...raw,
        applause: Number.isFinite(raw.applause) ? Math.max(0, Number(raw.applause)) : 0,
        highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
        unlockedPlaybooks: Array.isArray(raw.unlockedPlaybooks) && raw.unlockedPlaybooks.length > 0 ? Array.from(/* @__PURE__ */ new Set(["heirs_ledger", ...raw.unlockedPlaybooks])) : ["heirs_ledger"],
        completedPlaybooks: Array.isArray(raw.completedPlaybooks) ? raw.completedPlaybooks : []
      };
    }
  }
  persistSave() {
    void saveState("spotlight_save_v1", this.save);
  }
  unlockAudioOnce() {
    if (this.audioUnlocked) return;
    this.audioUnlocked = true;
    this.audio.unlock();
    this.audio.playBgm("bgm", { loop: true, volume: 0.38, fadeMs: 700 });
  }
  bindUI() {
    const handleStart = () => {
      if (this.elBtnStart.disabled || this.screen !== "title") return;
      this.unlockAudioOnce();
      this.audio.playSfx("chime", { volume: 0.65 });
      this.startPlaybook(this.currentPlaybook.id);
    };
    this.elBtnStart.addEventListener("click", handleStart);
    this.elTitleOverlay.addEventListener("click", handleStart);
    document.getElementById("btn-cam-reset").addEventListener("click", () => {
      this.unlockAudioOnce();
      this.audio.playSfx("rotate", { volume: 0.45 });
      this.stage.resetCamera();
    });
    document.getElementById("btn-shop").addEventListener("click", () => {
      this.unlockAudioOnce();
      this.audio.playSfx("paper", { volume: 0.55 });
      this.openShop();
    });
    document.getElementById("btn-close-shop").addEventListener("click", () => {
      this.elShopModal.classList.add("hidden");
    });
    this.elBtnMute.addEventListener("click", () => {
      this.unlockAudioOnce();
      this.audio.toggleMute();
      this.updateMuteLabel();
    });
    document.getElementById("btn-toggle-script").addEventListener("click", () => {
      this.elSidebar.classList.toggle("drawer-collapsed");
      setTimeout(() => this.stage.resize(), 240);
    });
    this.elFacingControls.querySelectorAll(".face-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.unlockAudioOnce();
        const dir = btn.dataset.dir;
        if (dir && this.selectedPiece?.type === "actor") {
          this.setActorFacing(this.selectedPiece.id, dir);
        }
      });
    });
    document.getElementById("btn-light-off").addEventListener("click", () => {
      this.unlockAudioOnce();
      if (this.selectedPiece?.type === "spotlight") {
        const lid = this.selectedPiece.id;
        this.lightState.set(lid, null);
        this.stage.setSpotlightZone(lid, null);
        this.audio.playSfx("spotlight", { volume: 0.6 });
        this.updateTrayUI();
      }
    });
    this.elBtnAction.addEventListener("click", () => {
      this.unlockAudioOnce();
      this.evaluateBeat();
    });
    this.elBtnNextCue.addEventListener("click", () => {
      this.unlockAudioOnce();
      this.audio.playSfx("paper", { volume: 0.65 });
      this.advanceBeat();
    });
    document.getElementById("btn-curtain-shop").addEventListener("click", () => {
      this.elCurtainModal.classList.add("hidden");
      this.openShop();
    });
    document.getElementById("btn-curtain-replay").addEventListener("click", () => {
      this.elCurtainModal.classList.add("hidden");
      this.startPlaybook(this.currentPlaybook.id);
    });
    window.addEventListener("keydown", (e) => {
      if (this.screen !== "playing" || !this.elShopModal.classList.contains("hidden")) return;
      if (e.key === "r" || e.key === "R") {
        if (this.selectedPiece?.type === "actor") {
          const aid = this.selectedPiece.id;
          const cur = this.actorState.get(aid)?.facing ?? "audience";
          const next = FACING_ORDER[(FACING_ORDER.indexOf(cur) + 1) % FACING_ORDER.length];
          this.setActorFacing(aid, next);
        }
      }
    });
  }
  startPlaybook(playbookId) {
    const pb = PLAYBOOKS.find((p) => p.id === playbookId) ?? PLAYBOOKS[0];
    this.currentPlaybook = pb;
    this.beatIndex = 0;
    this.tension = 80;
    this.sessionApplauseEarned = 0;
    this.screen = "playing";
    this.elTitleOverlay.classList.add("hidden");
    this.elShopModal.classList.add("hidden");
    this.elCurtainModal.classList.add("hidden");
    this.elHudTop.classList.remove("hidden");
    this.elStageTray.classList.remove("hidden");
    this.elSidebar.classList.remove("hidden");
    if (window.innerWidth <= 780 || window.innerHeight <= 460) {
      this.elSidebar.classList.add("drawer-collapsed");
    }
    this.stage.setTitleMode(false);
    this.stage.resize();
    this.loadBeat(0);
    this.syncGameHandle();
  }
  getCurrentBeat() {
    return this.currentPlaybook.beats[this.beatIndex];
  }
  loadBeat(index) {
    this.beatIndex = index;
    this.beatCleared = false;
    this.citedLineId = null;
    this.hideFeedback();
    const beat = this.getCurrentBeat();
    this.actorState.clear();
    this.propState.clear();
    this.lightState.clear();
    ["lord", "lady", "confidant"].forEach((aid) => {
      this.stage.setActorState(aid, "downstage_center", "audience", false, true);
    });
    ["armchair", "desk", "screen", "pillar"].forEach((pid) => {
      this.stage.setPropState(pid, "upstage_right", false, true);
    });
    ["key_light", "fill_light"].forEach((lid) => {
      this.lightState.set(lid, null);
      this.stage.setSpotlightZone(lid, null);
    });
    for (const a of beat.initialActors) {
      this.actorState.set(a.actorId, { zone: a.zone, facing: a.facing });
      this.stage.setActorState(a.actorId, a.zone, a.facing, true, true);
    }
    for (const p of beat.initialProps) {
      this.propState.set(p.propId, p.zone);
      this.stage.setPropState(p.propId, p.zone, true, true);
    }
    for (const l of beat.initialLights) {
      this.lightState.set(l.lightId, l.zone);
      this.stage.setSpotlightZone(l.lightId, l.zone);
    }
    this.stage.setFocalPair(beat.focalPair, beat.focalStyle);
    this.activePieces = [];
    for (const a of beat.initialActors) {
      this.activePieces.push({
        type: "actor",
        id: a.actorId,
        label: this.currentPlaybook.castNames[a.actorId],
        color: ACTOR_COLORS[a.actorId]
      });
    }
    for (const p of beat.initialProps) {
      this.activePieces.push({
        type: "prop",
        id: p.propId,
        label: PROP_LABELS[p.propId],
        color: "#8c6239"
      });
    }
    this.activePieces.push({
      type: "spotlight",
      id: "key_light",
      label: "Key Spotlight",
      color: "#f2cf7e"
    });
    const litCount = beat.actors.filter((a) => a.lit === true).length;
    if (litCount >= 2 || beat.initialLights.some((l) => l.lightId === "fill_light")) {
      this.activePieces.push({
        type: "spotlight",
        id: "fill_light",
        label: "2nd Spotlight",
        color: "#ffbe82"
      });
    }
    this.selectedPiece = this.activePieces[0] ?? null;
    this.stage.setSelectedPiece(this.selectedPiece ? { type: this.selectedPiece.type, id: this.selectedPiece.id } : null);
    this.renderSidebar(beat);
    this.updateTrayUI();
    this.updateTensionUI();
    this.updateChecklistUI();
    this.elBtnAction.classList.remove("hidden");
    this.elBtnNextCue.classList.add("hidden");
    this.syncGameHandle();
  }
  renderSidebar(beat) {
    this.elPlaybookTag.textContent = this.currentPlaybook.actLabel;
    this.elBeatCounter.textContent = `Cue ${this.beatIndex + 1} / ${this.currentPlaybook.beats.length}`;
    this.elPlaybookTitle.textContent = this.currentPlaybook.title;
    this.elBeatTitle.textContent = beat.title;
    this.elBeatConcept.textContent = `Focus: ${beat.concept}`;
    this.elDirectorBrief.textContent = beat.directorBrief;
    this.elScriptLines.innerHTML = "";
    for (const line of beat.lines) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "script-line-btn";
      btn.dataset.lineId = line.id;
      if (line.speaker) {
        const sp = document.createElement("span");
        sp.className = "line-speaker";
        sp.textContent = line.speaker;
        btn.appendChild(sp);
      }
      if (line.direction) {
        const dir = document.createElement("div");
        dir.className = "line-direction";
        dir.textContent = line.direction;
        btn.appendChild(dir);
      }
      if (line.text) {
        const txt = document.createElement("div");
        txt.textContent = line.text;
        btn.appendChild(txt);
      }
      btn.addEventListener("click", () => {
        this.unlockAudioOnce();
        this.audio.playSfx("paper", { volume: 0.6 });
        this.citedLineId = line.id;
        this.elScriptLines.querySelectorAll(".script-line-btn").forEach((el) => {
          el.classList.toggle("cited", el.dataset.lineId === line.id);
        });
        this.updateChecklistUI();
        this.syncGameHandle();
      });
      this.elScriptLines.appendChild(btn);
    }
  }
  selectPieceById(type, id) {
    const found = this.activePieces.find((p) => p.type === type && p.id === id);
    if (!found) return;
    this.unlockAudioOnce();
    this.selectedPiece = found;
    this.stage.setSelectedPiece({ type: found.type, id: found.id });
    this.audio.playSfx("rotate", { volume: 0.35 });
    this.updateTrayUI();
  }
  setActorFacing(actorId, facing) {
    const cur = this.actorState.get(actorId);
    if (!cur) return;
    cur.facing = facing;
    this.stage.setActorState(actorId, cur.zone, facing, true);
    this.audio.playSfx("rotate", { volume: 0.55 });
    this.updateTrayUI();
  }
  handleZoneClick(zone) {
    if (!this.selectedPiece || this.beatCleared) return;
    this.unlockAudioOnce();
    if (this.selectedPiece.type === "actor") {
      const aid = this.selectedPiece.id;
      const cur = this.actorState.get(aid);
      if (cur) {
        cur.zone = zone;
        this.stage.setActorState(aid, zone, cur.facing, true);
        this.audio.playSfx("place", { volume: 0.72 });
      }
    } else if (this.selectedPiece.type === "prop") {
      const pid = this.selectedPiece.id;
      this.propState.set(pid, zone);
      this.stage.setPropState(pid, zone, true);
      this.audio.playSfx("place", { volume: 0.78 });
    } else if (this.selectedPiece.type === "spotlight") {
      const lid = this.selectedPiece.id;
      this.lightState.set(lid, zone);
      this.stage.setSpotlightZone(lid, zone);
      this.audio.playSfx("spotlight", { volume: 0.7 });
    }
    this.updateTrayUI();
    this.syncGameHandle();
  }
  handleHoverZone(zone, x, y) {
    if (!zone) {
      this.elZoneTooltip.classList.add("hidden");
      return;
    }
    const def = ZONE_MAP[zone];
    this.elZoneTooltip.textContent = def.label;
    this.elZoneTooltip.style.left = `${x}px`;
    this.elZoneTooltip.style.top = `${y}px`;
    this.elZoneTooltip.classList.remove("hidden");
  }
  updateTrayUI() {
    this.elPieceButtons.innerHTML = "";
    for (const p of this.activePieces) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "piece-btn" + (this.selectedPiece?.id === p.id ? " selected" : "");
      const dot = document.createElement("span");
      dot.className = "piece-dot";
      dot.style.background = p.color;
      btn.appendChild(dot);
      let suffix = "";
      if (p.type === "spotlight") {
        const lz = this.lightState.get(p.id);
        suffix = lz ? ` (${ZONE_MAP[lz].shortLabel})` : " (Off)";
      }
      const txt = document.createElement("span");
      txt.textContent = p.label + suffix;
      btn.appendChild(txt);
      btn.addEventListener("click", () => {
        this.selectPieceById(p.type, p.id);
      });
      this.elPieceButtons.appendChild(btn);
    }
    if (this.selectedPiece?.type === "actor") {
      const cur = this.actorState.get(this.selectedPiece.id);
      this.elFacingControls.classList.remove("hidden");
      this.elSpotlightControls.classList.add("hidden");
      this.elFacingControls.querySelectorAll(".face-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.dir === cur?.facing);
      });
      const zLabel = cur ? ZONE_MAP[cur.zone].label : "";
      this.elSelectionHint.textContent = `${this.selectedPiece.label} at ${zLabel} (facing ${FACING_LABELS[cur?.facing ?? "audience"]}) \u2014 click a floor mark to move, or press R to turn.`;
    } else if (this.selectedPiece?.type === "spotlight") {
      this.elFacingControls.classList.add("hidden");
      this.elSpotlightControls.classList.remove("hidden");
      this.elSelectionHint.textContent = `${this.selectedPiece.label} selected \u2014 click a floor mark to cast a warm light pool, or click Dim / Off.`;
    } else if (this.selectedPiece?.type === "prop") {
      this.elFacingControls.classList.add("hidden");
      this.elSpotlightControls.classList.add("hidden");
      const pz = this.propState.get(this.selectedPiece.id);
      this.elSelectionHint.textContent = `${this.selectedPiece.label} at ${pz ? ZONE_MAP[pz].label : "Stage"} \u2014 click a floor mark to reposition.`;
    }
  }
  isZoneLit(zone) {
    for (const lz of this.lightState.values()) {
      if (lz === zone) return true;
    }
    return false;
  }
  evaluateBeat() {
    const beat = this.getCurrentBeat();
    const errors = [];
    for (const req of beat.actors) {
      const cur = this.actorState.get(req.actorId);
      const name = this.currentPlaybook.castNames[req.actorId];
      if (!cur || cur.zone !== req.zone) {
        errors.push(req.hint);
        continue;
      }
      if (req.facing && cur.facing !== req.facing) {
        errors.push(`${name} is in the right spot, but should face ${FACING_LABELS[req.facing]}.`);
        continue;
      }
      const lit = this.isZoneLit(cur.zone);
      if (req.lit === true && !lit) {
        errors.push(`${name} needs a warm Spotlight Pool illuminating ${ZONE_MAP[cur.zone].label}.`);
      } else if (req.lit === false && lit) {
        errors.push(`${name} is caught in the light! Move or dim the spotlight so ${name} stays in shadow.`);
      }
    }
    for (const req of beat.props) {
      const cur = this.propState.get(req.propId);
      if (cur !== req.zone) {
        errors.push(req.hint);
      }
    }
    if (!this.citedLineId) {
      errors.push("Select a line in the Script Excerpt to cite textual evidence for your staging.");
    } else if (this.citedLineId !== beat.correctCitationId) {
      errors.push(beat.citationHint);
    }
    if (errors.length > 0) {
      this.tension = Math.max(20, this.tension - 10);
      this.updateTensionUI();
      this.audio.playSfx("murmur", { volume: 0.72 });
      this.stage.triggerMurmurShake();
      this.showFeedback("error", "Audience Murmurs \u2014 Adjust Blocking", errors[0]);
      this.syncGameHandle();
      return;
    }
    this.beatCleared = true;
    this.tension = Math.min(100, this.tension + 10);
    const reward = Math.round(45 + this.tension * 0.35);
    this.save.applause += reward;
    this.sessionApplauseEarned += reward;
    this.save.highScore = Math.max(this.save.highScore, this.save.applause);
    this.persistSave();
    this.updateTensionUI();
    this.updateCurrencyUI();
    this.audio.playSfx("applause", { volume: 0.8 });
    this.stage.triggerCelebration();
    this.showFeedback("success", `Bravo! +${reward} Curtain Call Applause`, beat.successNote);
    this.elBtnAction.classList.add("hidden");
    this.elBtnNextCue.classList.remove("hidden");
    this.elBtnNextCue.textContent = this.beatIndex + 1 < this.currentPlaybook.beats.length ? "Next Cue \u2192" : "Take Curtain Call \u2605";
    this.syncGameHandle();
  }
  advanceBeat() {
    if (this.beatIndex + 1 < this.currentPlaybook.beats.length) {
      this.loadBeat(this.beatIndex + 1);
      return;
    }
    if (!this.save.completedPlaybooks.includes(this.currentPlaybook.id)) {
      this.save.completedPlaybooks.push(this.currentPlaybook.id);
    }
    this.persistSave();
    this.audio.playSfx("chime", { volume: 0.8 });
    this.elCurtainTitle.textContent = `${this.currentPlaybook.title} \u2014 Curtain Call!`;
    this.elCurtainSummary.textContent = "The house rises to its feet! Spend your Curtain Call Applause in the Playbook Shop to unlock new classic scripts.";
    this.elCurtainTension.textContent = `${this.tension}%`;
    this.elCurtainEarned.textContent = `+${this.sessionApplauseEarned}`;
    this.elCurtainModal.classList.remove("hidden");
    this.syncGameHandle();
  }
  openShop() {
    this.elShopApplauseVal.textContent = String(this.save.applause);
    this.elPlaybookList.innerHTML = "";
    for (const pb of PLAYBOOKS) {
      const unlocked = this.save.unlockedPlaybooks.includes(pb.id);
      const completed = this.save.completedPlaybooks.includes(pb.id);
      const isCurrent = this.currentPlaybook.id === pb.id && this.screen === "playing";
      const card = document.createElement("div");
      card.className = "playbook-item" + (isCurrent ? " active-book" : "");
      const info = document.createElement("div");
      info.innerHTML = `
        <div class="playbook-genre mono">${pb.actLabel} \xB7 ${pb.genre}${completed ? " \xB7 \u2713 Directed" : ""}</div>
        <h3>${pb.title}</h3>
        <p>${pb.synopsis}</p>
      `;
      const actionBtn = document.createElement("button");
      actionBtn.type = "button";
      if (unlocked) {
        actionBtn.className = "icon-btn gold-btn";
        actionBtn.textContent = isCurrent ? "Rehearse" : "Direct";
        actionBtn.addEventListener("click", () => {
          this.audio.playSfx("chime", { volume: 0.6 });
          this.startPlaybook(pb.id);
        });
      } else {
        const canAfford = this.save.applause >= pb.cost;
        actionBtn.className = canAfford ? "icon-btn gold-btn" : "icon-btn";
        actionBtn.textContent = `Unlock \u2605 ${pb.cost}`;
        actionBtn.disabled = !canAfford;
        actionBtn.style.opacity = canAfford ? "1" : "0.55";
        actionBtn.addEventListener("click", () => {
          if (this.save.applause < pb.cost) return;
          this.save.applause -= pb.cost;
          this.save.unlockedPlaybooks.push(pb.id);
          this.persistSave();
          this.updateCurrencyUI();
          this.audio.playSfx("applause", { volume: 0.65 });
          this.openShop();
        });
      }
      card.appendChild(info);
      card.appendChild(actionBtn);
      this.elPlaybookList.appendChild(card);
    }
    this.elShopModal.classList.remove("hidden");
  }
  showFeedback(kind, title, body) {
    if (this.feedbackTimeout !== null) {
      window.clearTimeout(this.feedbackTimeout);
      this.feedbackTimeout = null;
    }
    this.elFeedbackBanner.className = `feedback-banner ${kind}`;
    this.elFeedbackTitle.textContent = title;
    this.elFeedbackBody.textContent = body;
    this.elFeedbackBanner.classList.remove("hidden");
    if (kind === "error") {
      this.feedbackTimeout = window.setTimeout(() => this.hideFeedback(), 6500);
    }
  }
  hideFeedback() {
    this.elFeedbackBanner.classList.add("hidden");
  }
  updateTensionUI() {
    this.elTensionFill.style.width = `${this.tension}%`;
    this.elTensionVal.textContent = `${this.tension}%`;
  }
  updateCurrencyUI() {
    this.elApplauseVal.textContent = String(this.save.applause);
    this.elShopApplauseVal.textContent = String(this.save.applause);
  }
  updateChecklistUI() {
    const cited = this.citedLineId !== null;
    this.elCiteStatus.textContent = cited ? "Citation: Selected \u2713" : "Citation: None";
    this.elCiteStatus.classList.toggle("ready", cited);
    const focalActive = this.stage.getFocalLineActive();
    this.elFocalStatus.textContent = focalActive ? "Focal Line: Active" : "Focal Line: Standby";
    this.elFocalStatus.classList.toggle("ready", focalActive);
  }
  updateMuteLabel() {
    this.elBtnMute.textContent = this.audio.isMuted() ? "Sound Off" : "Sound On";
  }
  stepSimulation(dt) {
    if (this.paused) return;
    this.stage.update(dt);
  }
  tick = (now) => {
    this.timer.update(now);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    this.stepSimulation(dt);
    this.stage.render();
    requestAnimationFrame(this.tick);
  };
  solveCurrentBeat() {
    if (this.screen !== "playing") return;
    const beat = this.getCurrentBeat();
    for (const req of beat.actors) {
      const facing = req.facing ?? "audience";
      this.actorState.set(req.actorId, { zone: req.zone, facing });
      this.stage.setActorState(req.actorId, req.zone, facing, true, true);
    }
    for (const req of beat.props) {
      this.propState.set(req.propId, req.zone);
      this.stage.setPropState(req.propId, req.zone, true, true);
    }
    const litZones = beat.actors.filter((a) => a.lit === true).map((a) => a.zone);
    const lightIds = ["key_light", "fill_light"];
    lightIds.forEach((lid, i) => {
      const targetZone = litZones[i] ?? null;
      this.lightState.set(lid, targetZone);
      this.stage.setSpotlightZone(lid, targetZone);
    });
    this.citedLineId = beat.correctCitationId;
    this.elScriptLines.querySelectorAll(".script-line-btn").forEach((el) => {
      el.classList.toggle("cited", el.dataset.lineId === beat.correctCitationId);
    });
    this.updateTrayUI();
    this.updateChecklistUI();
    this.syncGameHandle();
  }
  registerGameHandle() {
    window.game = {
      state: {
        screen: this.screen,
        score: this.save.applause,
        lives: 3,
        tension: this.tension,
        applause: this.save.applause,
        playbookId: this.currentPlaybook.id,
        beatIndex: this.beatIndex,
        citedLineId: this.citedLineId,
        beatCleared: this.beatCleared,
        player: { x: 0, y: 0.5, z: 0 }
      },
      sim: (seconds) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(Math.min(dt, 0.05));
        }
        this.syncGameHandle();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      solveCurrentBeat: () => {
        this.solveCurrentBeat();
      }
    };
  }
  syncGameHandle() {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.score = this.save.applause;
    window.game.state.tension = this.tension;
    window.game.state.applause = this.save.applause;
    window.game.state.playbookId = this.currentPlaybook.id;
    window.game.state.beatIndex = this.beatIndex;
    window.game.state.citedLineId = this.citedLineId;
    window.game.state.beatCleared = this.beatCleared;
  }
};
new DirectorGame();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL21haW4udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9wbGF5Ym9va3MudHMiLCAiLi4vc3JjL3N0YWdlU2NlbmUudHMiLCAiLi4vc3JjL3NoYWRlcldhcm11cC50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBQTEFZQk9PS1MsIFpPTkVfTUFQIH0gZnJvbSAnLi9wbGF5Ym9va3MnO1xuaW1wb3J0IHsgU3RhZ2VTY2VuZSB9IGZyb20gJy4vc3RhZ2VTY2VuZSc7XG5pbXBvcnQgdHlwZSB7XG4gIEFjdG9ySWQsXG4gIEJlYXREZWYsXG4gIEZhY2luZ0RpcixcbiAgUGllY2VUeXBlLFxuICBQbGF5Ym9va0RlZixcbiAgUHJvcElkLFxuICBTYXZlRGF0YSxcbiAgU2VsZWN0YWJsZVBpZWNlLFxuICBTcG90bGlnaHRJZCxcbiAgWm9uZUlkLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYXBwbGF1c2U6IDAsXG4gIHVubG9ja2VkUGxheWJvb2tzOiBbJ2hlaXJzX2xlZGdlciddLFxuICBjb21wbGV0ZWRQbGF5Ym9va3M6IFtdLFxuICBoaWdoU2NvcmU6IDAsXG59O1xuXG5jb25zdCBGQUNJTkdfT1JERVI6IEZhY2luZ0RpcltdID0gWydhdWRpZW5jZScsICdyaWdodCcsICd1cHN0YWdlJywgJ2xlZnQnXTtcbmNvbnN0IEZBQ0lOR19MQUJFTFM6IFJlY29yZDxGYWNpbmdEaXIsIHN0cmluZz4gPSB7XG4gIGF1ZGllbmNlOiAnQXVkaWVuY2UnLFxuICB1cHN0YWdlOiAnVXBzdGFnZScsXG4gIGxlZnQ6ICdMZWZ0JyxcbiAgcmlnaHQ6ICdSaWdodCcsXG59O1xuXG5jb25zdCBQUk9QX0xBQkVMUzogUmVjb3JkPFByb3BJZCwgc3RyaW5nPiA9IHtcbiAgYXJtY2hhaXI6ICdBcm1jaGFpcicsXG4gIGRlc2s6ICdXcml0aW5nIERlc2snLFxuICBzY3JlZW46ICdGb2xkaW5nIFNjcmVlbicsXG4gIHBpbGxhcjogJ01hcmJsZSBQaWxsYXInLFxufTtcblxuY29uc3QgQUNUT1JfQ09MT1JTOiBSZWNvcmQ8QWN0b3JJZCwgc3RyaW5nPiA9IHtcbiAgbG9yZDogJyNiODJhMzQnLFxuICBsYWR5OiAnIzNlNTNhOCcsXG4gIGNvbmZpZGFudDogJyMyZTdkNTcnLFxufTtcblxuY2xhc3MgRGlyZWN0b3JHYW1lIHtcbiAgcHJpdmF0ZSBzdGFnZTogU3RhZ2VTY2VuZTtcbiAgcHJpdmF0ZSBhdWRpbyA9IGNyZWF0ZUF1ZGlvKHsgYmdtVm9sdW1lOiAwLjM4LCBzZnhWb2x1bWU6IDAuNzIsIG11dGVTdG9yYWdlS2V5OiAnc3BvdGxpZ2h0X211dGUnIH0pO1xuICBwcml2YXRlIGF1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuXG4gIHByaXZhdGUgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgY3VycmVudFBsYXlib29rOiBQbGF5Ym9va0RlZiA9IFBMQVlCT09LU1swXTtcbiAgcHJpdmF0ZSBiZWF0SW5kZXggPSAwO1xuICBwcml2YXRlIHRlbnNpb24gPSA4MDtcbiAgcHJpdmF0ZSBzZXNzaW9uQXBwbGF1c2VFYXJuZWQgPSAwO1xuICBwcml2YXRlIGJlYXRDbGVhcmVkID0gZmFsc2U7XG4gIHByaXZhdGUgY2l0ZWRMaW5lSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIC8vIExpdmUgc3RhZ2Ugc3RhdGUgZm9yIGN1cnJlbnQgYmVhdFxuICBwcml2YXRlIGFjdG9yU3RhdGUgPSBuZXcgTWFwPEFjdG9ySWQsIHsgem9uZTogWm9uZUlkOyBmYWNpbmc6IEZhY2luZ0RpciB9PigpO1xuICBwcml2YXRlIHByb3BTdGF0ZSA9IG5ldyBNYXA8UHJvcElkLCBab25lSWQ+KCk7XG4gIHByaXZhdGUgbGlnaHRTdGF0ZSA9IG5ldyBNYXA8U3BvdGxpZ2h0SWQsIFpvbmVJZCB8IG51bGw+KCk7XG4gIHByaXZhdGUgYWN0aXZlUGllY2VzOiBTZWxlY3RhYmxlUGllY2VbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkUGllY2U6IFNlbGVjdGFibGVQaWVjZSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgdGltZXIgPSBuZXcgVEhSRUUuVGltZXIoKTtcbiAgcHJpdmF0ZSBmZWVkYmFja1RpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgZWxUaXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBlbEJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsSHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlLWh1ZC10b3AnKSE7XG4gIHByaXZhdGUgZWxTdGFnZVRyYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtdHJheScpITtcbiAgcHJpdmF0ZSBlbFNpZGViYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NyaXB0LXNpZGViYXInKSE7XG4gIHByaXZhdGUgZWxab25lVG9vbHRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd6b25lLXRvb2x0aXAnKSE7XG4gIHByaXZhdGUgZWxUZW5zaW9uRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZW5zaW9uLWZpbGwnKSE7XG4gIHByaXZhdGUgZWxUZW5zaW9uVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbnNpb24tdmFsJykhO1xuICBwcml2YXRlIGVsQXBwbGF1c2VWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXBwbGF1c2UtdmFsJykhO1xuICBwcml2YXRlIGVsU2hvcEFwcGxhdXNlVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nob3AtYXBwbGF1c2UtdmFsJykhO1xuICBwcml2YXRlIGVsU2VsZWN0aW9uSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWxlY3Rpb24taGludCcpITtcbiAgcHJpdmF0ZSBlbFBpZWNlQnV0dG9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaWVjZS1idXR0b25zJykhO1xuICBwcml2YXRlIGVsRmFjaW5nQ29udHJvbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmFjaW5nLWNvbnRyb2xzJykhO1xuICBwcml2YXRlIGVsU3BvdGxpZ2h0Q29udHJvbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BvdGxpZ2h0LWNvbnRyb2xzJykhO1xuICBwcml2YXRlIGVsRmVlZGJhY2tCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYmFubmVyJykhO1xuICBwcml2YXRlIGVsRmVlZGJhY2tUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay10aXRsZScpITtcbiAgcHJpdmF0ZSBlbEZlZWRiYWNrQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1ib2R5JykhO1xuICBwcml2YXRlIGVsUGxheWJvb2tUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxheWJvb2stdGFnJykhO1xuICBwcml2YXRlIGVsQmVhdENvdW50ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmVhdC1jb3VudGVyJykhO1xuICBwcml2YXRlIGVsUGxheWJvb2tUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGF5Ym9vay10aXRsZScpITtcbiAgcHJpdmF0ZSBlbEJlYXRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZWF0LXRpdGxlJykhO1xuICBwcml2YXRlIGVsQmVhdENvbmNlcHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmVhdC1jb25jZXB0JykhO1xuICBwcml2YXRlIGVsRGlyZWN0b3JCcmllZiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXJlY3Rvci1icmllZicpITtcbiAgcHJpdmF0ZSBlbFNjcmlwdExpbmVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjcmlwdC1saW5lcycpITtcbiAgcHJpdmF0ZSBlbENpdGVTdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2l0ZS1zdGF0dXMnKSE7XG4gIHByaXZhdGUgZWxGb2NhbFN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb2NhbC1zdGF0dXMnKSE7XG4gIHByaXZhdGUgZWxCdG5BY3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFjdGlvbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuTmV4dEN1ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1jdWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNob3BNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaG9wLW1vZGFsJykhO1xuICBwcml2YXRlIGVsUGxheWJvb2tMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYXlib29rLWxpc3QnKSE7XG4gIHByaXZhdGUgZWxDdXJ0YWluTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3VydGFpbi1tb2RhbCcpITtcbiAgcHJpdmF0ZSBlbEN1cnRhaW5UaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjdXJ0YWluLXRpdGxlJykhO1xuICBwcml2YXRlIGVsQ3VydGFpblN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3VydGFpbi1zdW1tYXJ5JykhO1xuICBwcml2YXRlIGVsQ3VydGFpblRlbnNpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3VydGFpbi10ZW5zaW9uJykhO1xuICBwcml2YXRlIGVsQ3VydGFpbkVhcm5lZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjdXJ0YWluLWVhcm5lZCcpITtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgY29uc3Qgdmlld3BvcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2Utdmlld3BvcnQnKSBhcyBIVE1MRWxlbWVudDtcblxuICAgIHRoaXMuc3RhZ2UgPSBuZXcgU3RhZ2VTY2VuZShjYW52YXMsIHZpZXdwb3J0LCB7XG4gICAgICBvblNlbGVjdFBpZWNlOiAodHlwZSwgaWQpID0+IHRoaXMuc2VsZWN0UGllY2VCeUlkKHR5cGUsIGlkKSxcbiAgICAgIG9uQ2xpY2tab25lOiAoem9uZSkgPT4gdGhpcy5oYW5kbGVab25lQ2xpY2soem9uZSksXG4gICAgICBvbkhvdmVyWm9uZTogKHpvbmUsIHgsIHkpID0+IHRoaXMuaGFuZGxlSG92ZXJab25lKHpvbmUsIHgsIHkpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5iaW5kVUkoKTtcbiAgICB0aGlzLnJlZ2lzdGVyR2FtZUhhbmRsZSgpO1xuICAgIHZvaWQgdGhpcy5ib290KCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgdGhpcy5zdGFnZS5sb2FkQXNzZXRzKCksXG4gICAgICB0aGlzLmh5ZHJhdGVTYXZlKCksXG4gICAgICB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2NoYW1iZXIubXAzJyxcbiAgICAgICAgc3BvdGxpZ2h0OiAnYXNzZXRzL2F1ZGlvL3NmeF9zcG90bGlnaHQud2F2JyxcbiAgICAgICAgcGxhY2U6ICdhc3NldHMvYXVkaW8vc2Z4X3BsYWNlLndhdicsXG4gICAgICAgIHJvdGF0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfcm90YXRlLndhdicsXG4gICAgICAgIHBhcGVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXBlci53YXYnLFxuICAgICAgICBtdXJtdXI6ICdhc3NldHMvYXVkaW8vc2Z4X211cm11ci53YXYnLFxuICAgICAgICBhcHBsYXVzZTogJ2Fzc2V0cy9hdWRpby9zZnhfYXBwbGF1c2Uud2F2JyxcbiAgICAgICAgY2hpbWU6ICdhc3NldHMvYXVkaW8vc2Z4X2NoaW1lLndhdicsXG4gICAgICB9KSxcbiAgICBdKTtcblxuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgdGhpcy51cGRhdGVDdXJyZW5jeVVJKCk7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IHNwb3RsaWdodF9zYXZlX3YxOiB0aGlzLnNhdmUgfSksIHsgaW50ZXJ2YWxNczogMTIwMDAgfSk7XG5cbiAgICAvLyBSZWFkeSBnYXRlIGZvciBob3N0L3BsYXl0ZXN0c1xuICAgIHRoaXMuZWxCdG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuZWxCdG5TdGFydC50ZXh0Q29udGVudCA9ICdTdGFydCBSZWhlYXJzYWwnO1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuc2V0QXR0cmlidXRlKCdkYXRhLWdhdGUnLCAncmVhZHknKTtcblxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLnRpY2spO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KCdzcG90bGlnaHRfc2F2ZV92MScsIERFRkFVTFRfU0FWRSk7XG4gICAgaWYgKHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0Jykge1xuICAgICAgdGhpcy5zYXZlID0ge1xuICAgICAgICAuLi5zdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKSxcbiAgICAgICAgLi4ucmF3LFxuICAgICAgICBhcHBsYXVzZTogTnVtYmVyLmlzRmluaXRlKHJhdy5hcHBsYXVzZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmFwcGxhdXNlKSkgOiAwLFxuICAgICAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcuaGlnaFNjb3JlKSkgOiAwLFxuICAgICAgICB1bmxvY2tlZFBsYXlib29rczogQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRQbGF5Ym9va3MpICYmIHJhdy51bmxvY2tlZFBsYXlib29rcy5sZW5ndGggPiAwXG4gICAgICAgICAgPyBBcnJheS5mcm9tKG5ldyBTZXQoWydoZWlyc19sZWRnZXInLCAuLi5yYXcudW5sb2NrZWRQbGF5Ym9va3NdKSlcbiAgICAgICAgICA6IFsnaGVpcnNfbGVkZ2VyJ10sXG4gICAgICAgIGNvbXBsZXRlZFBsYXlib29rczogQXJyYXkuaXNBcnJheShyYXcuY29tcGxldGVkUGxheWJvb2tzKSA/IHJhdy5jb21wbGV0ZWRQbGF5Ym9va3MgOiBbXSxcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0U2F2ZSgpOiB2b2lkIHtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnc3BvdGxpZ2h0X3NhdmVfdjEnLCB0aGlzLnNhdmUpO1xuICB9XG5cbiAgcHJpdmF0ZSB1bmxvY2tBdWRpb09uY2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYXVkaW9VbmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW9VbmxvY2tlZCA9IHRydWU7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM4LCBmYWRlTXM6IDcwMCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFVJKCk6IHZvaWQge1xuICAgIGNvbnN0IGhhbmRsZVN0YXJ0ID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZWxCdG5TdGFydC5kaXNhYmxlZCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJykgcmV0dXJuO1xuICAgICAgdGhpcy51bmxvY2tBdWRpb09uY2UoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2hpbWUnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgIHRoaXMuc3RhcnRQbGF5Ym9vayh0aGlzLmN1cnJlbnRQbGF5Ym9vay5pZCk7XG4gICAgfTtcbiAgICB0aGlzLmVsQnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBoYW5kbGVTdGFydCk7XG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGhhbmRsZVN0YXJ0KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2FtLXJlc2V0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpb09uY2UoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncm90YXRlJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICB0aGlzLnN0YWdlLnJlc2V0Q2FtZXJhKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNob3AnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0F1ZGlvT25jZSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwYXBlcicsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgICAgdGhpcy5vcGVuU2hvcCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1zaG9wJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbFNob3BNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpb09uY2UoKTtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9nZ2xlLXNjcmlwdCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZWxTaWRlYmFyLmNsYXNzTGlzdC50b2dnbGUoJ2RyYXdlci1jb2xsYXBzZWQnKTtcbiAgICAgIHNldFRpbWVvdXQoKCkgPT4gdGhpcy5zdGFnZS5yZXNpemUoKSwgMjQwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxGYWNpbmdDb250cm9scy5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmZhY2UtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMudW5sb2NrQXVkaW9PbmNlKCk7XG4gICAgICAgIGNvbnN0IGRpciA9IGJ0bi5kYXRhc2V0LmRpciBhcyBGYWNpbmdEaXIgfCB1bmRlZmluZWQ7XG4gICAgICAgIGlmIChkaXIgJiYgdGhpcy5zZWxlY3RlZFBpZWNlPy50eXBlID09PSAnYWN0b3InKSB7XG4gICAgICAgICAgdGhpcy5zZXRBY3RvckZhY2luZyh0aGlzLnNlbGVjdGVkUGllY2UuaWQgYXMgQWN0b3JJZCwgZGlyKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxpZ2h0LW9mZicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudW5sb2NrQXVkaW9PbmNlKCk7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZFBpZWNlPy50eXBlID09PSAnc3BvdGxpZ2h0Jykge1xuICAgICAgICBjb25zdCBsaWQgPSB0aGlzLnNlbGVjdGVkUGllY2UuaWQgYXMgU3BvdGxpZ2h0SWQ7XG4gICAgICAgIHRoaXMubGlnaHRTdGF0ZS5zZXQobGlkLCBudWxsKTtcbiAgICAgICAgdGhpcy5zdGFnZS5zZXRTcG90bGlnaHRab25lKGxpZCwgbnVsbCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3BvdGxpZ2h0JywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgICAgICAgdGhpcy51cGRhdGVUcmF5VUkoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5BY3Rpb24uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0F1ZGlvT25jZSgpO1xuICAgICAgdGhpcy5ldmFsdWF0ZUJlYXQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5OZXh0Q3VlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpb09uY2UoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGFwZXInLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgIHRoaXMuYWR2YW5jZUJlYXQoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY3VydGFpbi1zaG9wJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbEN1cnRhaW5Nb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMub3BlblNob3AoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY3VydGFpbi1yZXBsYXknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVsQ3VydGFpbk1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zdGFydFBsYXlib29rKHRoaXMuY3VycmVudFBsYXlib29rLmlkKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0czogUiB0byByb3RhdGUgc2VsZWN0ZWQgYWN0b3IsIEVudGVyIHRvIGNoZWNrL2FkdmFuY2VcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5lbFNob3BNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSByZXR1cm47XG4gICAgICBpZiAoZS5rZXkgPT09ICdyJyB8fCBlLmtleSA9PT0gJ1InKSB7XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkUGllY2U/LnR5cGUgPT09ICdhY3RvcicpIHtcbiAgICAgICAgICBjb25zdCBhaWQgPSB0aGlzLnNlbGVjdGVkUGllY2UuaWQgYXMgQWN0b3JJZDtcbiAgICAgICAgICBjb25zdCBjdXIgPSB0aGlzLmFjdG9yU3RhdGUuZ2V0KGFpZCk/LmZhY2luZyA/PyAnYXVkaWVuY2UnO1xuICAgICAgICAgIGNvbnN0IG5leHQgPSBGQUNJTkdfT1JERVJbKEZBQ0lOR19PUkRFUi5pbmRleE9mKGN1cikgKyAxKSAlIEZBQ0lOR19PUkRFUi5sZW5ndGhdO1xuICAgICAgICAgIHRoaXMuc2V0QWN0b3JGYWNpbmcoYWlkLCBuZXh0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydFBsYXlib29rKHBsYXlib29rSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHBiID0gUExBWUJPT0tTLmZpbmQoKHApID0+IHAuaWQgPT09IHBsYXlib29rSWQpID8/IFBMQVlCT09LU1swXTtcbiAgICB0aGlzLmN1cnJlbnRQbGF5Ym9vayA9IHBiO1xuICAgIHRoaXMuYmVhdEluZGV4ID0gMDtcbiAgICB0aGlzLnRlbnNpb24gPSA4MDtcbiAgICB0aGlzLnNlc3Npb25BcHBsYXVzZUVhcm5lZCA9IDA7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG5cbiAgICB0aGlzLmVsVGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxTaG9wTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbEN1cnRhaW5Nb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsSHVkVG9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxTdGFnZVRyYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbFNpZGViYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICAvLyBPbiBuYXJyb3cgcGhvbmVzLCBzdGFydCB3aXRoIHNjcmlwdCBjb2xsYXBzZWQ/IE5vLCBrZWVwIHN0YWdlIGNsZWFybHkgdmlzaWJsZSBpZiB2ZXJ5IHNob3J0IHZpZXdwb3J0XG4gICAgaWYgKHdpbmRvdy5pbm5lcldpZHRoIDw9IDc4MCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQgPD0gNDYwKSB7XG4gICAgICB0aGlzLmVsU2lkZWJhci5jbGFzc0xpc3QuYWRkKCdkcmF3ZXItY29sbGFwc2VkJyk7XG4gICAgfVxuXG4gICAgdGhpcy5zdGFnZS5zZXRUaXRsZU1vZGUoZmFsc2UpO1xuICAgIHRoaXMuc3RhZ2UucmVzaXplKCk7XG4gICAgdGhpcy5sb2FkQmVhdCgwKTtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRCZWF0KCk6IEJlYXREZWYge1xuICAgIHJldHVybiB0aGlzLmN1cnJlbnRQbGF5Ym9vay5iZWF0c1t0aGlzLmJlYXRJbmRleF07XG4gIH1cblxuICBwcml2YXRlIGxvYWRCZWF0KGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJlYXRJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuYmVhdENsZWFyZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNpdGVkTGluZUlkID0gbnVsbDtcbiAgICB0aGlzLmhpZGVGZWVkYmFjaygpO1xuXG4gICAgY29uc3QgYmVhdCA9IHRoaXMuZ2V0Q3VycmVudEJlYXQoKTtcbiAgICB0aGlzLmFjdG9yU3RhdGUuY2xlYXIoKTtcbiAgICB0aGlzLnByb3BTdGF0ZS5jbGVhcigpO1xuICAgIHRoaXMubGlnaHRTdGF0ZS5jbGVhcigpO1xuXG4gICAgLy8gSGlkZSBhbGwgZmlyc3RcbiAgICAoWydsb3JkJywgJ2xhZHknLCAnY29uZmlkYW50J10gYXMgQWN0b3JJZFtdKS5mb3JFYWNoKChhaWQpID0+IHtcbiAgICAgIHRoaXMuc3RhZ2Uuc2V0QWN0b3JTdGF0ZShhaWQsICdkb3duc3RhZ2VfY2VudGVyJywgJ2F1ZGllbmNlJywgZmFsc2UsIHRydWUpO1xuICAgIH0pO1xuICAgIChbJ2FybWNoYWlyJywgJ2Rlc2snLCAnc2NyZWVuJywgJ3BpbGxhciddIGFzIFByb3BJZFtdKS5mb3JFYWNoKChwaWQpID0+IHtcbiAgICAgIHRoaXMuc3RhZ2Uuc2V0UHJvcFN0YXRlKHBpZCwgJ3Vwc3RhZ2VfcmlnaHQnLCBmYWxzZSwgdHJ1ZSk7XG4gICAgfSk7XG4gICAgKFsna2V5X2xpZ2h0JywgJ2ZpbGxfbGlnaHQnXSBhcyBTcG90bGlnaHRJZFtdKS5mb3JFYWNoKChsaWQpID0+IHtcbiAgICAgIHRoaXMubGlnaHRTdGF0ZS5zZXQobGlkLCBudWxsKTtcbiAgICAgIHRoaXMuc3RhZ2Uuc2V0U3BvdGxpZ2h0Wm9uZShsaWQsIG51bGwpO1xuICAgIH0pO1xuXG4gICAgLy8gQXBwbHkgaW5pdGlhbCBiZWF0IHBvc2l0aW9uc1xuICAgIGZvciAoY29uc3QgYSBvZiBiZWF0LmluaXRpYWxBY3RvcnMpIHtcbiAgICAgIHRoaXMuYWN0b3JTdGF0ZS5zZXQoYS5hY3RvcklkLCB7IHpvbmU6IGEuem9uZSwgZmFjaW5nOiBhLmZhY2luZyB9KTtcbiAgICAgIHRoaXMuc3RhZ2Uuc2V0QWN0b3JTdGF0ZShhLmFjdG9ySWQsIGEuem9uZSwgYS5mYWNpbmcsIHRydWUsIHRydWUpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IHAgb2YgYmVhdC5pbml0aWFsUHJvcHMpIHtcbiAgICAgIHRoaXMucHJvcFN0YXRlLnNldChwLnByb3BJZCwgcC56b25lKTtcbiAgICAgIHRoaXMuc3RhZ2Uuc2V0UHJvcFN0YXRlKHAucHJvcElkLCBwLnpvbmUsIHRydWUsIHRydWUpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGwgb2YgYmVhdC5pbml0aWFsTGlnaHRzKSB7XG4gICAgICB0aGlzLmxpZ2h0U3RhdGUuc2V0KGwubGlnaHRJZCwgbC56b25lKTtcbiAgICAgIHRoaXMuc3RhZ2Uuc2V0U3BvdGxpZ2h0Wm9uZShsLmxpZ2h0SWQsIGwuem9uZSk7XG4gICAgfVxuXG4gICAgdGhpcy5zdGFnZS5zZXRGb2NhbFBhaXIoYmVhdC5mb2NhbFBhaXIsIGJlYXQuZm9jYWxTdHlsZSk7XG5cbiAgICAvLyBCdWlsZCBwaWVjZSBwYWxldHRlIGZvciB0aGlzIGJlYXRcbiAgICB0aGlzLmFjdGl2ZVBpZWNlcyA9IFtdO1xuICAgIGZvciAoY29uc3QgYSBvZiBiZWF0LmluaXRpYWxBY3RvcnMpIHtcbiAgICAgIHRoaXMuYWN0aXZlUGllY2VzLnB1c2goe1xuICAgICAgICB0eXBlOiAnYWN0b3InLFxuICAgICAgICBpZDogYS5hY3RvcklkLFxuICAgICAgICBsYWJlbDogdGhpcy5jdXJyZW50UGxheWJvb2suY2FzdE5hbWVzW2EuYWN0b3JJZF0sXG4gICAgICAgIGNvbG9yOiBBQ1RPUl9DT0xPUlNbYS5hY3RvcklkXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IHAgb2YgYmVhdC5pbml0aWFsUHJvcHMpIHtcbiAgICAgIHRoaXMuYWN0aXZlUGllY2VzLnB1c2goe1xuICAgICAgICB0eXBlOiAncHJvcCcsXG4gICAgICAgIGlkOiBwLnByb3BJZCxcbiAgICAgICAgbGFiZWw6IFBST1BfTEFCRUxTW3AucHJvcElkXSxcbiAgICAgICAgY29sb3I6ICcjOGM2MjM5JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLmFjdGl2ZVBpZWNlcy5wdXNoKHtcbiAgICAgIHR5cGU6ICdzcG90bGlnaHQnLFxuICAgICAgaWQ6ICdrZXlfbGlnaHQnLFxuICAgICAgbGFiZWw6ICdLZXkgU3BvdGxpZ2h0JyxcbiAgICAgIGNvbG9yOiAnI2YyY2Y3ZScsXG4gICAgfSk7XG4gICAgLy8gSW5jbHVkZSBzZWNvbmQgc3BvdGxpZ2h0IGlmIGJlYXQgbmVlZHMgMiBsaXQgYWN0b3JzIG9yIGR1YWwgZm9jdXNcbiAgICBjb25zdCBsaXRDb3VudCA9IGJlYXQuYWN0b3JzLmZpbHRlcigoYSkgPT4gYS5saXQgPT09IHRydWUpLmxlbmd0aDtcbiAgICBpZiAobGl0Q291bnQgPj0gMiB8fCBiZWF0LmluaXRpYWxMaWdodHMuc29tZSgobCkgPT4gbC5saWdodElkID09PSAnZmlsbF9saWdodCcpKSB7XG4gICAgICB0aGlzLmFjdGl2ZVBpZWNlcy5wdXNoKHtcbiAgICAgICAgdHlwZTogJ3Nwb3RsaWdodCcsXG4gICAgICAgIGlkOiAnZmlsbF9saWdodCcsXG4gICAgICAgIGxhYmVsOiAnMm5kIFNwb3RsaWdodCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYmU4MicsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnNlbGVjdGVkUGllY2UgPSB0aGlzLmFjdGl2ZVBpZWNlc1swXSA/PyBudWxsO1xuICAgIHRoaXMuc3RhZ2Uuc2V0U2VsZWN0ZWRQaWVjZSh0aGlzLnNlbGVjdGVkUGllY2UgPyB7IHR5cGU6IHRoaXMuc2VsZWN0ZWRQaWVjZS50eXBlLCBpZDogdGhpcy5zZWxlY3RlZFBpZWNlLmlkIH0gOiBudWxsKTtcblxuICAgIHRoaXMucmVuZGVyU2lkZWJhcihiZWF0KTtcbiAgICB0aGlzLnVwZGF0ZVRyYXlVSSgpO1xuICAgIHRoaXMudXBkYXRlVGVuc2lvblVJKCk7XG4gICAgdGhpcy51cGRhdGVDaGVja2xpc3RVSSgpO1xuICAgIHRoaXMuZWxCdG5BY3Rpb24uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbEJ0bk5leHRDdWUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTaWRlYmFyKGJlYXQ6IEJlYXREZWYpOiB2b2lkIHtcbiAgICB0aGlzLmVsUGxheWJvb2tUYWcudGV4dENvbnRlbnQgPSB0aGlzLmN1cnJlbnRQbGF5Ym9vay5hY3RMYWJlbDtcbiAgICB0aGlzLmVsQmVhdENvdW50ZXIudGV4dENvbnRlbnQgPSBgQ3VlICR7dGhpcy5iZWF0SW5kZXggKyAxfSAvICR7dGhpcy5jdXJyZW50UGxheWJvb2suYmVhdHMubGVuZ3RofWA7XG4gICAgdGhpcy5lbFBsYXlib29rVGl0bGUudGV4dENvbnRlbnQgPSB0aGlzLmN1cnJlbnRQbGF5Ym9vay50aXRsZTtcbiAgICB0aGlzLmVsQmVhdFRpdGxlLnRleHRDb250ZW50ID0gYmVhdC50aXRsZTtcbiAgICB0aGlzLmVsQmVhdENvbmNlcHQudGV4dENvbnRlbnQgPSBgRm9jdXM6ICR7YmVhdC5jb25jZXB0fWA7XG4gICAgdGhpcy5lbERpcmVjdG9yQnJpZWYudGV4dENvbnRlbnQgPSBiZWF0LmRpcmVjdG9yQnJpZWY7XG5cbiAgICB0aGlzLmVsU2NyaXB0TGluZXMuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBsaW5lIG9mIGJlYXQubGluZXMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnc2NyaXB0LWxpbmUtYnRuJztcbiAgICAgIGJ0bi5kYXRhc2V0LmxpbmVJZCA9IGxpbmUuaWQ7XG5cbiAgICAgIGlmIChsaW5lLnNwZWFrZXIpIHtcbiAgICAgICAgY29uc3Qgc3AgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIHNwLmNsYXNzTmFtZSA9ICdsaW5lLXNwZWFrZXInO1xuICAgICAgICBzcC50ZXh0Q29udGVudCA9IGxpbmUuc3BlYWtlcjtcbiAgICAgICAgYnRuLmFwcGVuZENoaWxkKHNwKTtcbiAgICAgIH1cbiAgICAgIGlmIChsaW5lLmRpcmVjdGlvbikge1xuICAgICAgICBjb25zdCBkaXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgZGlyLmNsYXNzTmFtZSA9ICdsaW5lLWRpcmVjdGlvbic7XG4gICAgICAgIGRpci50ZXh0Q29udGVudCA9IGxpbmUuZGlyZWN0aW9uO1xuICAgICAgICBidG4uYXBwZW5kQ2hpbGQoZGlyKTtcbiAgICAgIH1cbiAgICAgIGlmIChsaW5lLnRleHQpIHtcbiAgICAgICAgY29uc3QgdHh0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIHR4dC50ZXh0Q29udGVudCA9IGxpbmUudGV4dDtcbiAgICAgICAgYnRuLmFwcGVuZENoaWxkKHR4dCk7XG4gICAgICB9XG5cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy51bmxvY2tBdWRpb09uY2UoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwYXBlcicsIHsgdm9sdW1lOiAwLjYgfSk7XG4gICAgICAgIHRoaXMuY2l0ZWRMaW5lSWQgPSBsaW5lLmlkO1xuICAgICAgICB0aGlzLmVsU2NyaXB0TGluZXMucXVlcnlTZWxlY3RvckFsbCgnLnNjcmlwdC1saW5lLWJ0bicpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgnY2l0ZWQnLCAoZWwgYXMgSFRNTEVsZW1lbnQpLmRhdGFzZXQubGluZUlkID09PSBsaW5lLmlkKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMudXBkYXRlQ2hlY2tsaXN0VUkoKTtcbiAgICAgICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZWxTY3JpcHRMaW5lcy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0UGllY2VCeUlkKHR5cGU6IFBpZWNlVHlwZSwgaWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGZvdW5kID0gdGhpcy5hY3RpdmVQaWVjZXMuZmluZCgocCkgPT4gcC50eXBlID09PSB0eXBlICYmIHAuaWQgPT09IGlkKTtcbiAgICBpZiAoIWZvdW5kKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tBdWRpb09uY2UoKTtcbiAgICB0aGlzLnNlbGVjdGVkUGllY2UgPSBmb3VuZDtcbiAgICB0aGlzLnN0YWdlLnNldFNlbGVjdGVkUGllY2UoeyB0eXBlOiBmb3VuZC50eXBlLCBpZDogZm91bmQuaWQgfSk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdyb3RhdGUnLCB7IHZvbHVtZTogMC4zNSB9KTtcbiAgICB0aGlzLnVwZGF0ZVRyYXlVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRBY3RvckZhY2luZyhhY3RvcklkOiBBY3RvcklkLCBmYWNpbmc6IEZhY2luZ0Rpcik6IHZvaWQge1xuICAgIGNvbnN0IGN1ciA9IHRoaXMuYWN0b3JTdGF0ZS5nZXQoYWN0b3JJZCk7XG4gICAgaWYgKCFjdXIpIHJldHVybjtcbiAgICBjdXIuZmFjaW5nID0gZmFjaW5nO1xuICAgIHRoaXMuc3RhZ2Uuc2V0QWN0b3JTdGF0ZShhY3RvcklkLCBjdXIuem9uZSwgZmFjaW5nLCB0cnVlKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3JvdGF0ZScsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgIHRoaXMudXBkYXRlVHJheVVJKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVpvbmVDbGljayh6b25lOiBab25lSWQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWRQaWVjZSB8fCB0aGlzLmJlYXRDbGVhcmVkKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tBdWRpb09uY2UoKTtcblxuICAgIGlmICh0aGlzLnNlbGVjdGVkUGllY2UudHlwZSA9PT0gJ2FjdG9yJykge1xuICAgICAgY29uc3QgYWlkID0gdGhpcy5zZWxlY3RlZFBpZWNlLmlkIGFzIEFjdG9ySWQ7XG4gICAgICBjb25zdCBjdXIgPSB0aGlzLmFjdG9yU3RhdGUuZ2V0KGFpZCk7XG4gICAgICBpZiAoY3VyKSB7XG4gICAgICAgIGN1ci56b25lID0gem9uZTtcbiAgICAgICAgdGhpcy5zdGFnZS5zZXRBY3RvclN0YXRlKGFpZCwgem9uZSwgY3VyLmZhY2luZywgdHJ1ZSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGxhY2UnLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWRQaWVjZS50eXBlID09PSAncHJvcCcpIHtcbiAgICAgIGNvbnN0IHBpZCA9IHRoaXMuc2VsZWN0ZWRQaWVjZS5pZCBhcyBQcm9wSWQ7XG4gICAgICB0aGlzLnByb3BTdGF0ZS5zZXQocGlkLCB6b25lKTtcbiAgICAgIHRoaXMuc3RhZ2Uuc2V0UHJvcFN0YXRlKHBpZCwgem9uZSwgdHJ1ZSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BsYWNlJywgeyB2b2x1bWU6IDAuNzggfSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNlbGVjdGVkUGllY2UudHlwZSA9PT0gJ3Nwb3RsaWdodCcpIHtcbiAgICAgIGNvbnN0IGxpZCA9IHRoaXMuc2VsZWN0ZWRQaWVjZS5pZCBhcyBTcG90bGlnaHRJZDtcbiAgICAgIHRoaXMubGlnaHRTdGF0ZS5zZXQobGlkLCB6b25lKTtcbiAgICAgIHRoaXMuc3RhZ2Uuc2V0U3BvdGxpZ2h0Wm9uZShsaWQsIHpvbmUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzcG90bGlnaHQnLCB7IHZvbHVtZTogMC43IH0pO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlVHJheVVJKCk7XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVIb3ZlclpvbmUoem9uZTogWm9uZUlkIHwgbnVsbCwgeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXpvbmUpIHtcbiAgICAgIHRoaXMuZWxab25lVG9vbHRpcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgZGVmID0gWk9ORV9NQVBbem9uZV07XG4gICAgdGhpcy5lbFpvbmVUb29sdGlwLnRleHRDb250ZW50ID0gZGVmLmxhYmVsO1xuICAgIHRoaXMuZWxab25lVG9vbHRpcC5zdHlsZS5sZWZ0ID0gYCR7eH1weGA7XG4gICAgdGhpcy5lbFpvbmVUb29sdGlwLnN0eWxlLnRvcCA9IGAke3l9cHhgO1xuICAgIHRoaXMuZWxab25lVG9vbHRpcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVHJheVVJKCk6IHZvaWQge1xuICAgIHRoaXMuZWxQaWVjZUJ1dHRvbnMuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuYWN0aXZlUGllY2VzKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3BpZWNlLWJ0bicgKyAodGhpcy5zZWxlY3RlZFBpZWNlPy5pZCA9PT0gcC5pZCA/ICcgc2VsZWN0ZWQnIDogJycpO1xuICAgICAgY29uc3QgZG90ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgZG90LmNsYXNzTmFtZSA9ICdwaWVjZS1kb3QnO1xuICAgICAgZG90LnN0eWxlLmJhY2tncm91bmQgPSBwLmNvbG9yO1xuICAgICAgYnRuLmFwcGVuZENoaWxkKGRvdCk7XG5cbiAgICAgIGxldCBzdWZmaXggPSAnJztcbiAgICAgIGlmIChwLnR5cGUgPT09ICdzcG90bGlnaHQnKSB7XG4gICAgICAgIGNvbnN0IGx6ID0gdGhpcy5saWdodFN0YXRlLmdldChwLmlkIGFzIFNwb3RsaWdodElkKTtcbiAgICAgICAgc3VmZml4ID0gbHogPyBgICgke1pPTkVfTUFQW2x6XS5zaG9ydExhYmVsfSlgIDogJyAoT2ZmKSc7XG4gICAgICB9XG4gICAgICBjb25zdCB0eHQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICB0eHQudGV4dENvbnRlbnQgPSBwLmxhYmVsICsgc3VmZml4O1xuICAgICAgYnRuLmFwcGVuZENoaWxkKHR4dCk7XG5cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZWxlY3RQaWVjZUJ5SWQocC50eXBlLCBwLmlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbFBpZWNlQnV0dG9ucy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNlbGVjdGVkUGllY2U/LnR5cGUgPT09ICdhY3RvcicpIHtcbiAgICAgIGNvbnN0IGN1ciA9IHRoaXMuYWN0b3JTdGF0ZS5nZXQodGhpcy5zZWxlY3RlZFBpZWNlLmlkIGFzIEFjdG9ySWQpO1xuICAgICAgdGhpcy5lbEZhY2luZ0NvbnRyb2xzLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbFNwb3RsaWdodENvbnRyb2xzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbEZhY2luZ0NvbnRyb2xzLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuZmFjZS1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGJ0bi5kYXRhc2V0LmRpciA9PT0gY3VyPy5mYWNpbmcpO1xuICAgICAgfSk7XG4gICAgICBjb25zdCB6TGFiZWwgPSBjdXIgPyBaT05FX01BUFtjdXIuem9uZV0ubGFiZWwgOiAnJztcbiAgICAgIHRoaXMuZWxTZWxlY3Rpb25IaW50LnRleHRDb250ZW50ID0gYCR7dGhpcy5zZWxlY3RlZFBpZWNlLmxhYmVsfSBhdCAke3pMYWJlbH0gKGZhY2luZyAke0ZBQ0lOR19MQUJFTFNbY3VyPy5mYWNpbmcgPz8gJ2F1ZGllbmNlJ119KSBcdTIwMTQgY2xpY2sgYSBmbG9vciBtYXJrIHRvIG1vdmUsIG9yIHByZXNzIFIgdG8gdHVybi5gO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zZWxlY3RlZFBpZWNlPy50eXBlID09PSAnc3BvdGxpZ2h0Jykge1xuICAgICAgdGhpcy5lbEZhY2luZ0NvbnRyb2xzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbFNwb3RsaWdodENvbnRyb2xzLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbFNlbGVjdGlvbkhpbnQudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNlbGVjdGVkUGllY2UubGFiZWx9IHNlbGVjdGVkIFx1MjAxNCBjbGljayBhIGZsb29yIG1hcmsgdG8gY2FzdCBhIHdhcm0gbGlnaHQgcG9vbCwgb3IgY2xpY2sgRGltIC8gT2ZmLmA7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNlbGVjdGVkUGllY2U/LnR5cGUgPT09ICdwcm9wJykge1xuICAgICAgdGhpcy5lbEZhY2luZ0NvbnRyb2xzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbFNwb3RsaWdodENvbnRyb2xzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgcHogPSB0aGlzLnByb3BTdGF0ZS5nZXQodGhpcy5zZWxlY3RlZFBpZWNlLmlkIGFzIFByb3BJZCk7XG4gICAgICB0aGlzLmVsU2VsZWN0aW9uSGludC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2VsZWN0ZWRQaWVjZS5sYWJlbH0gYXQgJHtweiA/IFpPTkVfTUFQW3B6XS5sYWJlbCA6ICdTdGFnZSd9IFx1MjAxNCBjbGljayBhIGZsb29yIG1hcmsgdG8gcmVwb3NpdGlvbi5gO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaXNab25lTGl0KHpvbmU6IFpvbmVJZCk6IGJvb2xlYW4ge1xuICAgIGZvciAoY29uc3QgbHogb2YgdGhpcy5saWdodFN0YXRlLnZhbHVlcygpKSB7XG4gICAgICBpZiAobHogPT09IHpvbmUpIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlQmVhdCgpOiB2b2lkIHtcbiAgICBjb25zdCBiZWF0ID0gdGhpcy5nZXRDdXJyZW50QmVhdCgpO1xuICAgIGNvbnN0IGVycm9yczogc3RyaW5nW10gPSBbXTtcblxuICAgIC8vIDEuIENoZWNrIGFjdG9ycyAocG9zaXRpb24sIGZhY2luZywgbGlnaHRpbmcpXG4gICAgZm9yIChjb25zdCByZXEgb2YgYmVhdC5hY3RvcnMpIHtcbiAgICAgIGNvbnN0IGN1ciA9IHRoaXMuYWN0b3JTdGF0ZS5nZXQocmVxLmFjdG9ySWQpO1xuICAgICAgY29uc3QgbmFtZSA9IHRoaXMuY3VycmVudFBsYXlib29rLmNhc3ROYW1lc1tyZXEuYWN0b3JJZF07XG4gICAgICBpZiAoIWN1ciB8fCBjdXIuem9uZSAhPT0gcmVxLnpvbmUpIHtcbiAgICAgICAgZXJyb3JzLnB1c2gocmVxLmhpbnQpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGlmIChyZXEuZmFjaW5nICYmIGN1ci5mYWNpbmcgIT09IHJlcS5mYWNpbmcpIHtcbiAgICAgICAgZXJyb3JzLnB1c2goYCR7bmFtZX0gaXMgaW4gdGhlIHJpZ2h0IHNwb3QsIGJ1dCBzaG91bGQgZmFjZSAke0ZBQ0lOR19MQUJFTFNbcmVxLmZhY2luZ119LmApO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGxpdCA9IHRoaXMuaXNab25lTGl0KGN1ci56b25lKTtcbiAgICAgIGlmIChyZXEubGl0ID09PSB0cnVlICYmICFsaXQpIHtcbiAgICAgICAgZXJyb3JzLnB1c2goYCR7bmFtZX0gbmVlZHMgYSB3YXJtIFNwb3RsaWdodCBQb29sIGlsbHVtaW5hdGluZyAke1pPTkVfTUFQW2N1ci56b25lXS5sYWJlbH0uYCk7XG4gICAgICB9IGVsc2UgaWYgKHJlcS5saXQgPT09IGZhbHNlICYmIGxpdCkge1xuICAgICAgICBlcnJvcnMucHVzaChgJHtuYW1lfSBpcyBjYXVnaHQgaW4gdGhlIGxpZ2h0ISBNb3ZlIG9yIGRpbSB0aGUgc3BvdGxpZ2h0IHNvICR7bmFtZX0gc3RheXMgaW4gc2hhZG93LmApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIENoZWNrIHByb3BzXG4gICAgZm9yIChjb25zdCByZXEgb2YgYmVhdC5wcm9wcykge1xuICAgICAgY29uc3QgY3VyID0gdGhpcy5wcm9wU3RhdGUuZ2V0KHJlcS5wcm9wSWQpO1xuICAgICAgaWYgKGN1ciAhPT0gcmVxLnpvbmUpIHtcbiAgICAgICAgZXJyb3JzLnB1c2gocmVxLmhpbnQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIENoZWNrIHNjcmlwdCBjaXRhdGlvblxuICAgIGlmICghdGhpcy5jaXRlZExpbmVJZCkge1xuICAgICAgZXJyb3JzLnB1c2goJ1NlbGVjdCBhIGxpbmUgaW4gdGhlIFNjcmlwdCBFeGNlcnB0IHRvIGNpdGUgdGV4dHVhbCBldmlkZW5jZSBmb3IgeW91ciBzdGFnaW5nLicpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5jaXRlZExpbmVJZCAhPT0gYmVhdC5jb3JyZWN0Q2l0YXRpb25JZCkge1xuICAgICAgZXJyb3JzLnB1c2goYmVhdC5jaXRhdGlvbkhpbnQpO1xuICAgIH1cblxuICAgIGlmIChlcnJvcnMubGVuZ3RoID4gMCkge1xuICAgICAgLy8gTWlzdGFrZTogcmVzdGxlc3MgYXVkaWVuY2UgbXVybXVycyAmIHRlbnNpb24gZHJvcHMgc2xpZ2h0bHlcbiAgICAgIHRoaXMudGVuc2lvbiA9IE1hdGgubWF4KDIwLCB0aGlzLnRlbnNpb24gLSAxMCk7XG4gICAgICB0aGlzLnVwZGF0ZVRlbnNpb25VSSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdtdXJtdXInLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgICAgIHRoaXMuc3RhZ2UudHJpZ2dlck11cm11clNoYWtlKCk7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjaygnZXJyb3InLCAnQXVkaWVuY2UgTXVybXVycyBcdTIwMTQgQWRqdXN0IEJsb2NraW5nJywgZXJyb3JzWzBdKTtcbiAgICAgIHRoaXMuc3luY0dhbWVIYW5kbGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTdWNjZXNzIVxuICAgIHRoaXMuYmVhdENsZWFyZWQgPSB0cnVlO1xuICAgIHRoaXMudGVuc2lvbiA9IE1hdGgubWluKDEwMCwgdGhpcy50ZW5zaW9uICsgMTApO1xuICAgIGNvbnN0IHJld2FyZCA9IE1hdGgucm91bmQoNDUgKyB0aGlzLnRlbnNpb24gKiAwLjM1KTtcbiAgICB0aGlzLnNhdmUuYXBwbGF1c2UgKz0gcmV3YXJkO1xuICAgIHRoaXMuc2Vzc2lvbkFwcGxhdXNlRWFybmVkICs9IHJld2FyZDtcbiAgICB0aGlzLnNhdmUuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlLmhpZ2hTY29yZSwgdGhpcy5zYXZlLmFwcGxhdXNlKTtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG5cbiAgICB0aGlzLnVwZGF0ZVRlbnNpb25VSSgpO1xuICAgIHRoaXMudXBkYXRlQ3VycmVuY3lVSSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYXBwbGF1c2UnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgIHRoaXMuc3RhZ2UudHJpZ2dlckNlbGVicmF0aW9uKCk7XG4gICAgdGhpcy5zaG93RmVlZGJhY2soJ3N1Y2Nlc3MnLCBgQnJhdm8hICske3Jld2FyZH0gQ3VydGFpbiBDYWxsIEFwcGxhdXNlYCwgYmVhdC5zdWNjZXNzTm90ZSk7XG5cbiAgICB0aGlzLmVsQnRuQWN0aW9uLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxCdG5OZXh0Q3VlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxCdG5OZXh0Q3VlLnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMuYmVhdEluZGV4ICsgMSA8IHRoaXMuY3VycmVudFBsYXlib29rLmJlYXRzLmxlbmd0aCA/ICdOZXh0IEN1ZSBcdTIxOTInIDogJ1Rha2UgQ3VydGFpbiBDYWxsIFx1MjYwNSc7XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlQmVhdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZWF0SW5kZXggKyAxIDwgdGhpcy5jdXJyZW50UGxheWJvb2suYmVhdHMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmxvYWRCZWF0KHRoaXMuYmVhdEluZGV4ICsgMSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU2NlbmUgLyBQbGF5Ym9vayBjb21wbGV0ZSFcbiAgICBpZiAoIXRoaXMuc2F2ZS5jb21wbGV0ZWRQbGF5Ym9va3MuaW5jbHVkZXModGhpcy5jdXJyZW50UGxheWJvb2suaWQpKSB7XG4gICAgICB0aGlzLnNhdmUuY29tcGxldGVkUGxheWJvb2tzLnB1c2godGhpcy5jdXJyZW50UGxheWJvb2suaWQpO1xuICAgIH1cbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NoaW1lJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICB0aGlzLmVsQ3VydGFpblRpdGxlLnRleHRDb250ZW50ID0gYCR7dGhpcy5jdXJyZW50UGxheWJvb2sudGl0bGV9IFx1MjAxNCBDdXJ0YWluIENhbGwhYDtcbiAgICB0aGlzLmVsQ3VydGFpblN1bW1hcnkudGV4dENvbnRlbnQgPVxuICAgICAgJ1RoZSBob3VzZSByaXNlcyB0byBpdHMgZmVldCEgU3BlbmQgeW91ciBDdXJ0YWluIENhbGwgQXBwbGF1c2UgaW4gdGhlIFBsYXlib29rIFNob3AgdG8gdW5sb2NrIG5ldyBjbGFzc2ljIHNjcmlwdHMuJztcbiAgICB0aGlzLmVsQ3VydGFpblRlbnNpb24udGV4dENvbnRlbnQgPSBgJHt0aGlzLnRlbnNpb259JWA7XG4gICAgdGhpcy5lbEN1cnRhaW5FYXJuZWQudGV4dENvbnRlbnQgPSBgKyR7dGhpcy5zZXNzaW9uQXBwbGF1c2VFYXJuZWR9YDtcbiAgICB0aGlzLmVsQ3VydGFpbk1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblNob3AoKTogdm9pZCB7XG4gICAgdGhpcy5lbFNob3BBcHBsYXVzZVZhbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNhdmUuYXBwbGF1c2UpO1xuICAgIHRoaXMuZWxQbGF5Ym9va0xpc3QuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IHBiIG9mIFBMQVlCT09LUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNhdmUudW5sb2NrZWRQbGF5Ym9va3MuaW5jbHVkZXMocGIuaWQpO1xuICAgICAgY29uc3QgY29tcGxldGVkID0gdGhpcy5zYXZlLmNvbXBsZXRlZFBsYXlib29rcy5pbmNsdWRlcyhwYi5pZCk7XG4gICAgICBjb25zdCBpc0N1cnJlbnQgPSB0aGlzLmN1cnJlbnRQbGF5Ym9vay5pZCA9PT0gcGIuaWQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJztcblxuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAncGxheWJvb2staXRlbScgKyAoaXNDdXJyZW50ID8gJyBhY3RpdmUtYm9vaycgOiAnJyk7XG5cbiAgICAgIGNvbnN0IGluZm8gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGluZm8uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwicGxheWJvb2stZ2VucmUgbW9ub1wiPiR7cGIuYWN0TGFiZWx9IFx1MDBCNyAke3BiLmdlbnJlfSR7Y29tcGxldGVkID8gJyBcdTAwQjcgXHUyNzEzIERpcmVjdGVkJyA6ICcnfTwvZGl2PlxuICAgICAgICA8aDM+JHtwYi50aXRsZX08L2gzPlxuICAgICAgICA8cD4ke3BiLnN5bm9wc2lzfTwvcD5cbiAgICAgIGA7XG5cbiAgICAgIGNvbnN0IGFjdGlvbkJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYWN0aW9uQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGlmICh1bmxvY2tlZCkge1xuICAgICAgICBhY3Rpb25CdG4uY2xhc3NOYW1lID0gJ2ljb24tYnRuIGdvbGQtYnRuJztcbiAgICAgICAgYWN0aW9uQnRuLnRleHRDb250ZW50ID0gaXNDdXJyZW50ID8gJ1JlaGVhcnNlJyA6ICdEaXJlY3QnO1xuICAgICAgICBhY3Rpb25CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjaGltZScsIHsgdm9sdW1lOiAwLjYgfSk7XG4gICAgICAgICAgdGhpcy5zdGFydFBsYXlib29rKHBiLmlkKTtcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBjYW5BZmZvcmQgPSB0aGlzLnNhdmUuYXBwbGF1c2UgPj0gcGIuY29zdDtcbiAgICAgICAgYWN0aW9uQnRuLmNsYXNzTmFtZSA9IGNhbkFmZm9yZCA/ICdpY29uLWJ0biBnb2xkLWJ0bicgOiAnaWNvbi1idG4nO1xuICAgICAgICBhY3Rpb25CdG4udGV4dENvbnRlbnQgPSBgVW5sb2NrIFx1MjYwNSAke3BiLmNvc3R9YDtcbiAgICAgICAgYWN0aW9uQnRuLmRpc2FibGVkID0gIWNhbkFmZm9yZDtcbiAgICAgICAgYWN0aW9uQnRuLnN0eWxlLm9wYWNpdHkgPSBjYW5BZmZvcmQgPyAnMScgOiAnMC41NSc7XG4gICAgICAgIGFjdGlvbkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5zYXZlLmFwcGxhdXNlIDwgcGIuY29zdCkgcmV0dXJuO1xuICAgICAgICAgIHRoaXMuc2F2ZS5hcHBsYXVzZSAtPSBwYi5jb3N0O1xuICAgICAgICAgIHRoaXMuc2F2ZS51bmxvY2tlZFBsYXlib29rcy5wdXNoKHBiLmlkKTtcbiAgICAgICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICAgICAgdGhpcy51cGRhdGVDdXJyZW5jeVVJKCk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdhcHBsYXVzZScsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgICAgIHRoaXMub3BlblNob3AoKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoaW5mbyk7XG4gICAgICBjYXJkLmFwcGVuZENoaWxkKGFjdGlvbkJ0bik7XG4gICAgICB0aGlzLmVsUGxheWJvb2tMaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIHRoaXMuZWxTaG9wTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNob3dGZWVkYmFjayhraW5kOiAnc3VjY2VzcycgfCAnZXJyb3InLCB0aXRsZTogc3RyaW5nLCBib2R5OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5mZWVkYmFja1RpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5mZWVkYmFja1RpbWVvdXQpO1xuICAgICAgdGhpcy5mZWVkYmFja1RpbWVvdXQgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLmVsRmVlZGJhY2tCYW5uZXIuY2xhc3NOYW1lID0gYGZlZWRiYWNrLWJhbm5lciAke2tpbmR9YDtcbiAgICB0aGlzLmVsRmVlZGJhY2tUaXRsZS50ZXh0Q29udGVudCA9IHRpdGxlO1xuICAgIHRoaXMuZWxGZWVkYmFja0JvZHkudGV4dENvbnRlbnQgPSBib2R5O1xuICAgIHRoaXMuZWxGZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGlmIChraW5kID09PSAnZXJyb3InKSB7XG4gICAgICB0aGlzLmZlZWRiYWNrVGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHRoaXMuaGlkZUZlZWRiYWNrKCksIDY1MDApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGlkZUZlZWRiYWNrKCk6IHZvaWQge1xuICAgIHRoaXMuZWxGZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGVuc2lvblVJKCk6IHZvaWQge1xuICAgIHRoaXMuZWxUZW5zaW9uRmlsbC5zdHlsZS53aWR0aCA9IGAke3RoaXMudGVuc2lvbn0lYDtcbiAgICB0aGlzLmVsVGVuc2lvblZhbC50ZXh0Q29udGVudCA9IGAke3RoaXMudGVuc2lvbn0lYDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ3VycmVuY3lVSSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsQXBwbGF1c2VWYWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zYXZlLmFwcGxhdXNlKTtcbiAgICB0aGlzLmVsU2hvcEFwcGxhdXNlVmFsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2F2ZS5hcHBsYXVzZSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNoZWNrbGlzdFVJKCk6IHZvaWQge1xuICAgIGNvbnN0IGNpdGVkID0gdGhpcy5jaXRlZExpbmVJZCAhPT0gbnVsbDtcbiAgICB0aGlzLmVsQ2l0ZVN0YXR1cy50ZXh0Q29udGVudCA9IGNpdGVkID8gJ0NpdGF0aW9uOiBTZWxlY3RlZCBcdTI3MTMnIDogJ0NpdGF0aW9uOiBOb25lJztcbiAgICB0aGlzLmVsQ2l0ZVN0YXR1cy5jbGFzc0xpc3QudG9nZ2xlKCdyZWFkeScsIGNpdGVkKTtcblxuICAgIGNvbnN0IGZvY2FsQWN0aXZlID0gdGhpcy5zdGFnZS5nZXRGb2NhbExpbmVBY3RpdmUoKTtcbiAgICB0aGlzLmVsRm9jYWxTdGF0dXMudGV4dENvbnRlbnQgPSBmb2NhbEFjdGl2ZSA/ICdGb2NhbCBMaW5lOiBBY3RpdmUnIDogJ0ZvY2FsIExpbmU6IFN0YW5kYnknO1xuICAgIHRoaXMuZWxGb2NhbFN0YXR1cy5jbGFzc0xpc3QudG9nZ2xlKCdyZWFkeScsIGZvY2FsQWN0aXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMuZWxCdG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnU291bmQgT2ZmJyA6ICdTb3VuZCBPbic7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLnN0YWdlLnVwZGF0ZShkdCk7XG4gIH1cblxuICBwcml2YXRlIHRpY2sgPSAobm93OiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICB0aGlzLnRpbWVyLnVwZGF0ZShub3cpO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4odGhpcy50aW1lci5nZXREZWx0YSgpLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB0aGlzLnN0YWdlLnJlbmRlcigpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLnRpY2spO1xuICB9O1xuXG4gIHByaXZhdGUgc29sdmVDdXJyZW50QmVhdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGJlYXQgPSB0aGlzLmdldEN1cnJlbnRCZWF0KCk7XG4gICAgLy8gUGxhY2UgYWxsIHJlcXVpcmVkIGFjdG9yc1xuICAgIGZvciAoY29uc3QgcmVxIG9mIGJlYXQuYWN0b3JzKSB7XG4gICAgICBjb25zdCBmYWNpbmcgPSByZXEuZmFjaW5nID8/ICdhdWRpZW5jZSc7XG4gICAgICB0aGlzLmFjdG9yU3RhdGUuc2V0KHJlcS5hY3RvcklkLCB7IHpvbmU6IHJlcS56b25lLCBmYWNpbmcgfSk7XG4gICAgICB0aGlzLnN0YWdlLnNldEFjdG9yU3RhdGUocmVxLmFjdG9ySWQsIHJlcS56b25lLCBmYWNpbmcsIHRydWUsIHRydWUpO1xuICAgIH1cbiAgICAvLyBQbGFjZSBhbGwgcmVxdWlyZWQgcHJvcHNcbiAgICBmb3IgKGNvbnN0IHJlcSBvZiBiZWF0LnByb3BzKSB7XG4gICAgICB0aGlzLnByb3BTdGF0ZS5zZXQocmVxLnByb3BJZCwgcmVxLnpvbmUpO1xuICAgICAgdGhpcy5zdGFnZS5zZXRQcm9wU3RhdGUocmVxLnByb3BJZCwgcmVxLnpvbmUsIHRydWUsIHRydWUpO1xuICAgIH1cbiAgICAvLyBBc3NpZ24gbGlnaHRzIHRvIGxpdCBhY3RvcnMgb25seVxuICAgIGNvbnN0IGxpdFpvbmVzID0gYmVhdC5hY3RvcnMuZmlsdGVyKChhKSA9PiBhLmxpdCA9PT0gdHJ1ZSkubWFwKChhKSA9PiBhLnpvbmUpO1xuICAgIGNvbnN0IGxpZ2h0SWRzOiBTcG90bGlnaHRJZFtdID0gWydrZXlfbGlnaHQnLCAnZmlsbF9saWdodCddO1xuICAgIGxpZ2h0SWRzLmZvckVhY2goKGxpZCwgaSkgPT4ge1xuICAgICAgY29uc3QgdGFyZ2V0Wm9uZSA9IGxpdFpvbmVzW2ldID8/IG51bGw7XG4gICAgICB0aGlzLmxpZ2h0U3RhdGUuc2V0KGxpZCwgdGFyZ2V0Wm9uZSk7XG4gICAgICB0aGlzLnN0YWdlLnNldFNwb3RsaWdodFpvbmUobGlkLCB0YXJnZXRab25lKTtcbiAgICB9KTtcbiAgICAvLyBDaXRlIGNvcnJlY3QgbGluZVxuICAgIHRoaXMuY2l0ZWRMaW5lSWQgPSBiZWF0LmNvcnJlY3RDaXRhdGlvbklkO1xuICAgIHRoaXMuZWxTY3JpcHRMaW5lcy5xdWVyeVNlbGVjdG9yQWxsKCcuc2NyaXB0LWxpbmUtYnRuJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2NpdGVkJywgKGVsIGFzIEhUTUxFbGVtZW50KS5kYXRhc2V0LmxpbmVJZCA9PT0gYmVhdC5jb3JyZWN0Q2l0YXRpb25JZCk7XG4gICAgfSk7XG4gICAgdGhpcy51cGRhdGVUcmF5VUkoKTtcbiAgICB0aGlzLnVwZGF0ZUNoZWNrbGlzdFVJKCk7XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlckdhbWVIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgICBzY29yZTogdGhpcy5zYXZlLmFwcGxhdXNlLFxuICAgICAgICBsaXZlczogMyxcbiAgICAgICAgdGVuc2lvbjogdGhpcy50ZW5zaW9uLFxuICAgICAgICBhcHBsYXVzZTogdGhpcy5zYXZlLmFwcGxhdXNlLFxuICAgICAgICBwbGF5Ym9va0lkOiB0aGlzLmN1cnJlbnRQbGF5Ym9vay5pZCxcbiAgICAgICAgYmVhdEluZGV4OiB0aGlzLmJlYXRJbmRleCxcbiAgICAgICAgY2l0ZWRMaW5lSWQ6IHRoaXMuY2l0ZWRMaW5lSWQsXG4gICAgICAgIGJlYXRDbGVhcmVkOiB0aGlzLmJlYXRDbGVhcmVkLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMC41LCB6OiAwIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oTWF0aC5taW4oZHQsIDAuMDUpKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHNvbHZlQ3VycmVudEJlYXQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zb2x2ZUN1cnJlbnRCZWF0KCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNHYW1lSGFuZGxlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSB0aGlzLnNjcmVlbjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY29yZSA9IHRoaXMuc2F2ZS5hcHBsYXVzZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS50ZW5zaW9uID0gdGhpcy50ZW5zaW9uO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmFwcGxhdXNlID0gdGhpcy5zYXZlLmFwcGxhdXNlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnBsYXlib29rSWQgPSB0aGlzLmN1cnJlbnRQbGF5Ym9vay5pZDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5iZWF0SW5kZXggPSB0aGlzLmJlYXRJbmRleDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5jaXRlZExpbmVJZCA9IHRoaXMuY2l0ZWRMaW5lSWQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuYmVhdENsZWFyZWQgPSB0aGlzLmJlYXRDbGVhcmVkO1xuICB9XG59XG5cbm5ldyBEaXJlY3RvckdhbWUoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBQbGF5Ym9va0RlZiwgWm9uZURlZiwgWm9uZUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTVEFHRV9GTE9PUl9ZID0gMC41MDtcbmV4cG9ydCBjb25zdCBCQUxDT05ZX0ZMT09SX1kgPSAyLjA1O1xuXG5leHBvcnQgY29uc3QgWk9ORVM6IFpvbmVEZWZbXSA9IFtcbiAgeyBpZDogJ2Rvd25zdGFnZV9jZW50ZXInLCBsYWJlbDogJ0Rvd25zdGFnZSBDZW50ZXInLCBzaG9ydExhYmVsOiAnRFNDJywgeDogMCwgeTogU1RBR0VfRkxPT1JfWSwgejogMi4wNSB9LFxuICB7IGlkOiAnZG93bnN0YWdlX2xlZnQnLCBsYWJlbDogJ0Rvd25zdGFnZSBMZWZ0Jywgc2hvcnRMYWJlbDogJ0RTTCcsIHg6IC0yLjU1LCB5OiBTVEFHRV9GTE9PUl9ZLCB6OiAxLjg1IH0sXG4gIHsgaWQ6ICdkb3duc3RhZ2VfcmlnaHQnLCBsYWJlbDogJ0Rvd25zdGFnZSBSaWdodCcsIHNob3J0TGFiZWw6ICdEU1InLCB4OiAyLjU1LCB5OiBTVEFHRV9GTE9PUl9ZLCB6OiAxLjg1IH0sXG4gIHsgaWQ6ICd1cHN0YWdlX2NlbnRlcicsIGxhYmVsOiAnVXBzdGFnZSBDZW50ZXInLCBzaG9ydExhYmVsOiAnVVNDJywgeDogMCwgeTogU1RBR0VfRkxPT1JfWSwgejogLTAuNTUgfSxcbiAgeyBpZDogJ3Vwc3RhZ2VfbGVmdCcsIGxhYmVsOiAnVXBzdGFnZSBMZWZ0Jywgc2hvcnRMYWJlbDogJ1VTTCcsIHg6IC0yLjY1LCB5OiBTVEFHRV9GTE9PUl9ZLCB6OiAtMC42NSB9LFxuICB7IGlkOiAndXBzdGFnZV9yaWdodCcsIGxhYmVsOiAnVXBzdGFnZSBSaWdodCcsIHNob3J0TGFiZWw6ICdVU1InLCB4OiAyLjY1LCB5OiBTVEFHRV9GTE9PUl9ZLCB6OiAtMC42NSB9LFxuICB7IGlkOiAnc2hhZG93X2FsY292ZScsIGxhYmVsOiAnU2hhZG93IEFsY292ZScsIHNob3J0TGFiZWw6ICdBTENPVkUnLCB4OiAtMy4xMCwgeTogU1RBR0VfRkxPT1JfWSwgejogLTIuNDUgfSxcbiAgeyBpZDogJ2JhbGNvbnknLCBsYWJlbDogJ1VwcGVyIEJhbGNvbnknLCBzaG9ydExhYmVsOiAnQkFMQ09OWScsIHg6IDAsIHk6IEJBTENPTllfRkxPT1JfWSwgejogLTIuNzAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBaT05FX01BUDogUmVjb3JkPFpvbmVJZCwgWm9uZURlZj4gPSBPYmplY3QuZnJvbUVudHJpZXMoXG4gIFpPTkVTLm1hcCgoeikgPT4gW3ouaWQsIHpdKSxcbikgYXMgUmVjb3JkPFpvbmVJZCwgWm9uZURlZj47XG5cbmV4cG9ydCBjb25zdCBQTEFZQk9PS1M6IFBsYXlib29rRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2hlaXJzX2xlZGdlcicsXG4gICAgYWN0TGFiZWw6ICdBQ1QgSScsXG4gICAgdGl0bGU6IFwiVGhlIEhlaXIncyBMZWRnZXJcIixcbiAgICBnZW5yZTogJ1ZpY3RvcmlhbiBJbmhlcml0YW5jZSBEcmFtYScsXG4gICAgc3lub3BzaXM6ICdBIGZvcmdlZCBlc3RhdGUgbGVkZ2VyIHNwYXJrcyBzZWNyZXQgY29uZmVzc2lvbnMsIHNoYWRvd2VkIGVhdmVzZHJvcHBpbmcsIGFuZCBhIGRyYW1hdGljIHJldmVyc2FsIG9mIHBvd2VyLicsXG4gICAgY29zdDogMCxcbiAgICBjYXN0TmFtZXM6IHtcbiAgICAgIGxvcmQ6ICdMb3JkIFZhbmNlJyxcbiAgICAgIGxhZHk6ICdMYWR5IENsYXJhJyxcbiAgICAgIGNvbmZpZGFudDogJ1N0ZXdhcmQgRmluY2gnLFxuICAgIH0sXG4gICAgYmVhdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdobF9iZWF0XzEnLFxuICAgICAgICB0aXRsZTogJ0JlYXQgMTogVGhlIFByaXZhdGUgQ29uZmVzc2lvbicsXG4gICAgICAgIGNvbmNlcHQ6ICdBc2lkZSAmIFNwb3RsaWdodCBJc29sYXRpb24nLFxuICAgICAgICBkaXJlY3RvckJyaWVmOlxuICAgICAgICAgICdTdGFnZSBMYWR5IENsYXJhXHUyMDE5cyBhc2lkZSBkaXJlY3RseSB0byB0aGUgYXVkaWVuY2UgaW4gd2FybSBsaWdodCB3aGlsZSBMb3JkIFZhbmNlIHJlbWFpbnMgYWJzb3JiZWQgYXQgaGlzIHdyaXRpbmcgZGVzayBpbiBzaGFkb3cuJyxcbiAgICAgICAgbGluZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2hsMV9sMScsXG4gICAgICAgICAgICBzcGVha2VyOiAnTE9SRCBWQU5DRScsXG4gICAgICAgICAgICBkaXJlY3Rpb246ICdbVHVybnMgdXBzdGFnZSB0b3dhcmQgdGhlIFdyaXRpbmcgRGVzayBhdCBVcHN0YWdlIFJpZ2h0LCB1bmxpdCwgcG9yaW5nIG92ZXIgcGFwZXJzLl0nLFxuICAgICAgICAgICAgdGV4dDogJ1wiQnJpbmcgdGhlIHNlYWwsIENsYXJhLiBCZWZvcmUgbWlkbmlnaHQsIGV2ZXJ5IGFjcmUgb2YgQXNod29vZCBpcyBtaW5lLlwiJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnaGwxX2wyJyxcbiAgICAgICAgICAgIHNwZWFrZXI6ICdMQURZIENMQVJBJyxcbiAgICAgICAgICAgIGRpcmVjdGlvbjogJ1tBc2lkZSwgc3RlcHBpbmcgdG8gRG93bnN0YWdlIENlbnRlciBpbnRvIGEgd2FybSBzcG90bGlnaHQsIGZhY2luZyB0aGUgQXVkaWVuY2UuXScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJMZXQgaGltIGNvdW50IGhpcyBpbmsgYW5kIHdheC4gVGhlIHRydWUgbGVkZ2VyIHJlc3RzIHNhZmVseSBpbiBteSBjbG9ha1x1MjAxNGFuZCB0b25pZ2h0IGhlIHNpZ25zIGhpcyBvd24gcnVpbi5cIicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2hsMV9sMycsXG4gICAgICAgICAgICBzcGVha2VyOiAnTE9SRCBWQU5DRScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJEaWQgeW91IHNwZWFrLCBzaXN0ZXI/IFRoZSBkcmFmdCBmcm9tIHRoZSBjb3JyaWRvciBjYXJyaWVzIHdoaXNwZXJzLlwiJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0Q2l0YXRpb25JZDogJ2hsMV9sMicsXG4gICAgICAgIGNpdGF0aW9uSGludDogJ0NpdGUgdGhlIGJyYWNrZXRlZCBbQXNpZGVdIGxpbmUgdGhhdCBjb21tYW5kcyBDbGFyYSB0byBzdGVwIERvd25zdGFnZSBDZW50ZXIgaW4gdGhlIHNwb3RsaWdodCBmYWNpbmcgdGhlIGF1ZGllbmNlLicsXG4gICAgICAgIGZvY2FsUGFpcjogWydsYWR5JywgJ2xvcmQnXSxcbiAgICAgICAgZm9jYWxTdHlsZTogJ3RlbnNpb24nLFxuICAgICAgICBhY3RvcnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBhY3RvcklkOiAnbGFkeScsXG4gICAgICAgICAgICB6b25lOiAnZG93bnN0YWdlX2NlbnRlcicsXG4gICAgICAgICAgICBmYWNpbmc6ICdhdWRpZW5jZScsXG4gICAgICAgICAgICBsaXQ6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnTGFkeSBDbGFyYSBzaG91bGQgc3RhbmQgYXQgRG93bnN0YWdlIENlbnRlciwgZmFjaW5nIHRoZSBBdWRpZW5jZSwgaWxsdW1pbmF0ZWQgYnkgYSBzcG90bGlnaHQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGFjdG9ySWQ6ICdsb3JkJyxcbiAgICAgICAgICAgIHpvbmU6ICd1cHN0YWdlX3JpZ2h0JyxcbiAgICAgICAgICAgIGZhY2luZzogJ3Vwc3RhZ2UnLFxuICAgICAgICAgICAgbGl0OiBmYWxzZSxcbiAgICAgICAgICAgIGhpbnQ6ICdMb3JkIFZhbmNlIHNob3VsZCBzdGF5IFVwc3RhZ2UgUmlnaHQsIHR1cm5lZCBVcHN0YWdlIHRvd2FyZCB0aGUgZGVzaywgb3V0c2lkZSB0aGUgc3BvdGxpZ2h0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgcHJvcHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBwcm9wSWQ6ICdkZXNrJyxcbiAgICAgICAgICAgIHpvbmU6ICd1cHN0YWdlX3JpZ2h0JyxcbiAgICAgICAgICAgIGhpbnQ6ICdQbGFjZSB0aGUgV3JpdGluZyBEZXNrIGF0IFVwc3RhZ2UgUmlnaHQgd2hlcmUgTG9yZCBWYW5jZSB3b3Jrcy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxBY3RvcnM6IFtcbiAgICAgICAgICB7IGFjdG9ySWQ6ICdsYWR5Jywgem9uZTogJ3Vwc3RhZ2VfbGVmdCcsIGZhY2luZzogJ3JpZ2h0JyB9LFxuICAgICAgICAgIHsgYWN0b3JJZDogJ2xvcmQnLCB6b25lOiAndXBzdGFnZV9jZW50ZXInLCBmYWNpbmc6ICdhdWRpZW5jZScgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbFByb3BzOiBbXG4gICAgICAgICAgeyBwcm9wSWQ6ICdkZXNrJywgem9uZTogJ2Rvd25zdGFnZV9yaWdodCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbExpZ2h0czogW1xuICAgICAgICAgIHsgbGlnaHRJZDogJ2tleV9saWdodCcsIHpvbmU6ICd1cHN0YWdlX2NlbnRlcicgfSxcbiAgICAgICAgICB7IGxpZ2h0SWQ6ICdmaWxsX2xpZ2h0Jywgem9uZTogbnVsbCB9LFxuICAgICAgICBdLFxuICAgICAgICBzdWNjZXNzTm90ZTpcbiAgICAgICAgICAnTWFzdGVyZnVsIGFzaWRlISBJc29sYXRpbmcgTGFkeSBDbGFyYSBkb3duc3RhZ2UgY2VudGVyIGluIGEgd2FybSBwb29sIG9mIGxpZ2h0IGludml0ZXMgdGhlIGF1ZGllbmNlIGludG8gaGVyIHNlY3JldCB3aGlsZSBWYW5jZVx1MjAxOXMgdXBzdGFnZSB0dXJuIGtlZXBzIGhpbSBvYmxpdmlvdXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaGxfYmVhdF8yJyxcbiAgICAgICAgdGl0bGU6ICdCZWF0IDI6IEJlaGluZCB0aGUgTGFjcXVlcmVkIFNjcmVlbicsXG4gICAgICAgIGNvbmNlcHQ6ICdEcmFtYXRpYyBJcm9ueSAmIEVhdmVzZHJvcHBpbmcnLFxuICAgICAgICBkaXJlY3RvckJyaWVmOlxuICAgICAgICAgICdDcmVhdGUgc2hhcnAgZHJhbWF0aWMgaXJvbnk6IFZhbmNlIGJvYXN0cyBpbiBmdWxsIHNwb3RsaWdodCBkb3duc3RhZ2Ugd2hpbGUgU3Rld2FyZCBGaW5jaCBoaWRlcyBpbiBzaGFkb3cgYmVoaW5kIHRoZSBmb2xkaW5nIHNjcmVlbi4nLFxuICAgICAgICBsaW5lczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnaGwyX2wxJyxcbiAgICAgICAgICAgIHNwZWFrZXI6ICdMT1JEIFZBTkNFJyxcbiAgICAgICAgICAgIGRpcmVjdGlvbjogJ1tTdHJpZGVzIHRvIERvd25zdGFnZSBDZW50ZXIgdW5kZXIgdGhlIHNwb3RsaWdodCwgYWRkcmVzc2luZyB0aGUgQXVkaWVuY2UuXScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJObyBsaXZpbmcgc291bCBpbiB0aGlzIG1hbm9yIGtub3dzIG9mIG15IGRlYnRzXHUyMDE0bGVhc3Qgb2YgYWxsIHRoYXQgdGltaWQgb2xkIHN0ZXdhcmQhXCInLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdobDJfbDInLFxuICAgICAgICAgICAgc3BlYWtlcjogJ1NURVdBUkQgRklOQ0gnLFxuICAgICAgICAgICAgZGlyZWN0aW9uOiAnW0hpZGVzIGluIHRoZSBTaGFkb3cgQWxjb3ZlIGJlaGluZCB0aGUgRm9sZGluZyBTY3JlZW4sIGtlcHQgY29tcGxldGVseSBpbiBzaGFkb3csIGZhY2luZyBSaWdodCB0byBsaXN0ZW4uXScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJFdmVyeSB3b3JkLCBteSBsb3JkXHUyMDE0YW5kIHRoZSBpbmsgaXMgc3RpbGwgd2V0IG9uIHlvdXIgY29uZmVzc2lvbi5cIicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2hsMl9sMycsXG4gICAgICAgICAgICBzcGVha2VyOiAnTE9SRCBWQU5DRScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJTaWxlbmNlIGlzIHRoZSBmaW5lc3QgYWxseSBhIG5vYmxlbWFuIGNhbiBidXkuXCInLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RDaXRhdGlvbklkOiAnaGwyX2wyJyxcbiAgICAgICAgY2l0YXRpb25IaW50OiAnQ2l0ZSBTdGV3YXJkIEZpbmNoXHUyMDE5cyBlYXZlc2Ryb3BwaW5nIGRpcmVjdGlvbiBpbiB0aGUgU2hhZG93IEFsY292ZSBiZWhpbmQgdGhlIEZvbGRpbmcgU2NyZWVuLicsXG4gICAgICAgIGZvY2FsUGFpcjogWydsb3JkJywgJ2NvbmZpZGFudCddLFxuICAgICAgICBmb2NhbFN0eWxlOiAnaXJvbnknLFxuICAgICAgICBhY3RvcnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBhY3RvcklkOiAnbG9yZCcsXG4gICAgICAgICAgICB6b25lOiAnZG93bnN0YWdlX2NlbnRlcicsXG4gICAgICAgICAgICBmYWNpbmc6ICdhdWRpZW5jZScsXG4gICAgICAgICAgICBsaXQ6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnTG9yZCBWYW5jZSBtdXN0IGJvYXN0IGF0IERvd25zdGFnZSBDZW50ZXIsIGZhY2luZyB0aGUgQXVkaWVuY2UsIGluc2lkZSBhIHNwb3RsaWdodC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgYWN0b3JJZDogJ2NvbmZpZGFudCcsXG4gICAgICAgICAgICB6b25lOiAnc2hhZG93X2FsY292ZScsXG4gICAgICAgICAgICBmYWNpbmc6ICdyaWdodCcsXG4gICAgICAgICAgICBsaXQ6IGZhbHNlLFxuICAgICAgICAgICAgaGludDogJ1N0ZXdhcmQgRmluY2ggbXVzdCBiZSBjb25jZWFsZWQgaW4gdGhlIFNoYWRvdyBBbGNvdmUsIGZhY2luZyBSaWdodCwgYW5kIGtlcHQgT1VUIG9mIGFueSBzcG90bGlnaHQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBwcm9wczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHByb3BJZDogJ3NjcmVlbicsXG4gICAgICAgICAgICB6b25lOiAnc2hhZG93X2FsY292ZScsXG4gICAgICAgICAgICBoaW50OiAnUGxhY2UgdGhlIEZvbGRpbmcgU2NyZWVuIGF0IHRoZSBTaGFkb3cgQWxjb3ZlIHRvIGNvbmNlYWwgU3Rld2FyZCBGaW5jaC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxBY3RvcnM6IFtcbiAgICAgICAgICB7IGFjdG9ySWQ6ICdsb3JkJywgem9uZTogJ2Rvd25zdGFnZV9yaWdodCcsIGZhY2luZzogJ2xlZnQnIH0sXG4gICAgICAgICAgeyBhY3RvcklkOiAnY29uZmlkYW50Jywgem9uZTogJ3Vwc3RhZ2VfY2VudGVyJywgZmFjaW5nOiAnYXVkaWVuY2UnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxQcm9wczogW1xuICAgICAgICAgIHsgcHJvcElkOiAnc2NyZWVuJywgem9uZTogJ3Vwc3RhZ2VfbGVmdCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbExpZ2h0czogW1xuICAgICAgICAgIHsgbGlnaHRJZDogJ2tleV9saWdodCcsIHpvbmU6ICdzaGFkb3dfYWxjb3ZlJyB9LFxuICAgICAgICAgIHsgbGlnaHRJZDogJ2ZpbGxfbGlnaHQnLCB6b25lOiBudWxsIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHN1Y2Nlc3NOb3RlOlxuICAgICAgICAgICdCcmlsbGlhbnQgZHJhbWF0aWMgaXJvbnkhIEJlY2F1c2UgdGhlIGF1ZGllbmNlIHNlZXMgRmluY2ggY3JvdWNoZWQgYmVoaW5kIHRoZSBzY3JlZW4gaW4gZGFya25lc3Mgd2hpbGUgVmFuY2UgcHJlZW5zIGluIGZ1bGwgbGlnaHQsIGV2ZXJ5IGJvYXN0IGxhbmRzIHdpdGggcmF6b3IgdGVuc2lvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdobF9iZWF0XzMnLFxuICAgICAgICB0aXRsZTogJ0JlYXQgMzogVGhlIFBvd2VyIFNoaWZ0JyxcbiAgICAgICAgY29uY2VwdDogJ1NwYXRpYWwgSGllcmFyY2h5ICYgUmV2ZXJzYWwnLFxuICAgICAgICBkaXJlY3RvckJyaWVmOlxuICAgICAgICAgICdTaG93IHRoZSByZXZlcnNhbCBvZiBwb3dlciB0aHJvdWdoIGhlaWdodDogTGFkeSBDbGFyYSBjb21tYW5kcyB0aGUgc3BvdGxpZ2h0IGZyb20gdGhlIFVwcGVyIEJhbGNvbnkgd2hpbGUgVmFuY2UgY29sbGFwc2VzIGludG8gdGhlIGFybWNoYWlyIGJlbG93LicsXG4gICAgICAgIGxpbmVzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdobDNfbDEnLFxuICAgICAgICAgICAgc3BlYWtlcjogJ0xPUkQgVkFOQ0UnLFxuICAgICAgICAgICAgdGV4dDogJ1wiWW91IGRhcmUgc3VtbW9uIHRoZSBtYWdpc3RyYXRlIGludG8gbXkgb3duIGRyYXdpbmcgcm9vbT9cIicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2hsM19sMicsXG4gICAgICAgICAgICBzcGVha2VyOiAnTEFEWSBDTEFSQScsXG4gICAgICAgICAgICBkaXJlY3Rpb246ICdbQXNjZW5kcyB0byB0aGUgVXBwZXIgQmFsY29ueSBpbnRvIGEgYnJpZ2h0IHNwb3RsaWdodCwgZmFjaW5nIHRoZSBBdWRpZW5jZSBhcyBWYW5jZSBzaW5rcyBpbnRvIHRoZSBWZWx2ZXQgQXJtY2hhaXIgYXQgRG93bnN0YWdlIExlZnQsIGZhY2luZyBVcHN0YWdlLl0nLFxuICAgICAgICAgICAgdGV4dDogJ1wiTm90IHlvdXIgcm9vbSwgYnJvdGhlci4gVGhlIGRlZWRzIGFyZSBzaWduZWQsIHRoZSB3aXRuZXNzIGhhcyBzcG9rZW4sIGFuZCBBc2h3b29kIGFuc3dlcnMgdG8gYSBuZXcgbmFtZS5cIicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2hsM19sMycsXG4gICAgICAgICAgICBzcGVha2VyOiAnTE9SRCBWQU5DRScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJJbXBvc3NpYmxlLi4uIHRoZSB2YXVsdCB3YXMgbG9ja2VkIVwiJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0Q2l0YXRpb25JZDogJ2hsM19sMicsXG4gICAgICAgIGNpdGF0aW9uSGludDogJ0NpdGUgTGFkeSBDbGFyYVx1MjAxOXMgYmFsY29ueSBhc2NlbnNpb24gYW5kIFZhbmNlXHUyMDE5cyBjb2xsYXBzZSBpbnRvIHRoZSBhcm1jaGFpci4nLFxuICAgICAgICBmb2NhbFBhaXI6IFsnbGFkeScsICdsb3JkJ10sXG4gICAgICAgIGZvY2FsU3R5bGU6ICdwb3dlcicsXG4gICAgICAgIGFjdG9yczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGFjdG9ySWQ6ICdsYWR5JyxcbiAgICAgICAgICAgIHpvbmU6ICdiYWxjb255JyxcbiAgICAgICAgICAgIGZhY2luZzogJ2F1ZGllbmNlJyxcbiAgICAgICAgICAgIGxpdDogdHJ1ZSxcbiAgICAgICAgICAgIGhpbnQ6ICdQbGFjZSBMYWR5IENsYXJhIG9uIHRoZSBVcHBlciBCYWxjb255LCBmYWNpbmcgdGhlIEF1ZGllbmNlLCBpbGx1bWluYXRlZCBieSBhIHNwb3RsaWdodC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgYWN0b3JJZDogJ2xvcmQnLFxuICAgICAgICAgICAgem9uZTogJ2Rvd25zdGFnZV9sZWZ0JyxcbiAgICAgICAgICAgIGZhY2luZzogJ3Vwc3RhZ2UnLFxuICAgICAgICAgICAgaGludDogJ1BsYWNlIExvcmQgVmFuY2UgYXQgRG93bnN0YWdlIExlZnQsIHR1cm5lZCBVcHN0YWdlIHRvd2FyZCBDbGFyYSBvbiB0aGUgYmFsY29ueS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHByb3BzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgcHJvcElkOiAnYXJtY2hhaXInLFxuICAgICAgICAgICAgem9uZTogJ2Rvd25zdGFnZV9sZWZ0JyxcbiAgICAgICAgICAgIGhpbnQ6ICdQbGFjZSB0aGUgVmVsdmV0IEFybWNoYWlyIGF0IERvd25zdGFnZSBMZWZ0IGZvciBMb3JkIFZhbmNlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbEFjdG9yczogW1xuICAgICAgICAgIHsgYWN0b3JJZDogJ2xhZHknLCB6b25lOiAnZG93bnN0YWdlX3JpZ2h0JywgZmFjaW5nOiAnbGVmdCcgfSxcbiAgICAgICAgICB7IGFjdG9ySWQ6ICdsb3JkJywgem9uZTogJ3Vwc3RhZ2VfY2VudGVyJywgZmFjaW5nOiAnYXVkaWVuY2UnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxQcm9wczogW1xuICAgICAgICAgIHsgcHJvcElkOiAnYXJtY2hhaXInLCB6b25lOiAndXBzdGFnZV9yaWdodCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbExpZ2h0czogW1xuICAgICAgICAgIHsgbGlnaHRJZDogJ2tleV9saWdodCcsIHpvbmU6ICdkb3duc3RhZ2VfY2VudGVyJyB9LFxuICAgICAgICAgIHsgbGlnaHRJZDogJ2ZpbGxfbGlnaHQnLCB6b25lOiBudWxsIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHN1Y2Nlc3NOb3RlOlxuICAgICAgICAgICdTdGFuZGluZyBvdmF0aW9uISBFbGV2YXRpbmcgQ2xhcmEgb250byB0aGUgVXBwZXIgQmFsY29ueSB1bmRlciB0aGUga2V5IGxpZ2h0IGluc3RhbnRseSBmbGlwcyB0aGUgdmlzdWFsIHBvd2VyIGR5bmFtaWMgb3ZlciB0aGUgc2VhdGVkLCB1cHN0YWdlLXR1cm5lZCBWYW5jZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYXNrc19tYXNxdWVyYWRlJyxcbiAgICBhY3RMYWJlbDogJ0FDVCBJSScsXG4gICAgdGl0bGU6ICdNYXNrcyBvZiB0aGUgTWFzcXVlcmFkZScsXG4gICAgZ2VucmU6ICdSb21hbnRpYyBDb21lZHkgb2YgRXJyb3JzJyxcbiAgICBzeW5vcHNpczogJ0EgbW9vbmxpdCBiYWxscm9vbSBicmVlZHMgbWlzdGFrZW4gaWRlbnRpdGllcywgc2x5IHdoaXNwZXJlZCBhc2lkZXMsIGFuZCBhIGRvdWJsZS1zcG90bGlnaHQgY29taWMgcmV2ZWFsLicsXG4gICAgY29zdDogMTIwLFxuICAgIGNhc3ROYW1lczoge1xuICAgICAgbG9yZDogJ0NvdW50IE1hdHRlbycsXG4gICAgICBsYWR5OiAnQmVhdHJpY2UnLFxuICAgICAgY29uZmlkYW50OiAnUHVja2lzaCBWYWxldCcsXG4gICAgfSxcbiAgICBiZWF0czogW1xuICAgICAge1xuICAgICAgICBpZDogJ21tX2JlYXRfMScsXG4gICAgICAgIHRpdGxlOiAnQmVhdCAxOiBUaGUgTWFyYmxlIFBpbGxhciBBbGliaScsXG4gICAgICAgIGNvbmNlcHQ6ICdDb21pYyBFYXZlc2Ryb3BwaW5nJyxcbiAgICAgICAgZGlyZWN0b3JCcmllZjpcbiAgICAgICAgICAnQmVhdHJpY2UgZGVsaXZlcnMgYSBoZWFydGZlbHQgc3BlZWNoIGRvd25zdGFnZSBsZWZ0IGluIHRoZSBsaWdodCB3aGlsZSB0aGUgVmFsZXQgbHVya3MgYmVoaW5kIHRoZSBNYXJibGUgUGlsbGFyIGF0IFVwc3RhZ2UgTGVmdCBpbiBzaGFkb3cuJyxcbiAgICAgICAgbGluZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ21tMV9sMScsXG4gICAgICAgICAgICBzcGVha2VyOiAnQkVBVFJJQ0UnLFxuICAgICAgICAgICAgZGlyZWN0aW9uOiAnW0Nyb3NzZXMgdG8gRG93bnN0YWdlIExlZnQgaW4gYSBzb2Z0IHNwb3RsaWdodCwgZmFjaW5nIFJpZ2h0IHRvd2FyZCB0aGUgYmFsbHJvb20uXScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJJZiBDb3VudCBNYXR0ZW8gdHJ1bHkgcGVubmVkIHRoaXMgc29ubmV0LCBJIHNoYWxsIHVubWFzayBoaW0gYmVmb3JlIHRoZSB3YWx0eiBlbmRzLlwiJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbW0xX2wyJyxcbiAgICAgICAgICAgIHNwZWFrZXI6ICdWQUxFVCcsXG4gICAgICAgICAgICBkaXJlY3Rpb246ICdbRHVja3MgYmVoaW5kIHRoZSBNYXJibGUgUGlsbGFyIGF0IFVwc3RhZ2UgTGVmdCwga2VwdCBpbiBzaGFkb3csIGZhY2luZyBBdWRpZW5jZSB3aXRoIGEgc2x5IGdyaW4uXScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJBbmQgaWYgaGUgZmluZHMgb3V0IEkgd3JvdGUgaXQgZm9yIGhpbSwgSSBzaGFsbCBuZWVkIGEgZmFzdGVyIGhvcnNlIVwiJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbW0xX2wzJyxcbiAgICAgICAgICAgIHNwZWFrZXI6ICdCRUFUUklDRScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJTdWNoIHRlbmRlciBwaHJhc2luZ1x1MjAxNG5ldmVyIGRpZCBNYXR0ZW8gc3BlYWsgc28gc3dlZXRseSBhdCBkaW5uZXIuXCInLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RDaXRhdGlvbklkOiAnbW0xX2wyJyxcbiAgICAgICAgY2l0YXRpb25IaW50OiAnQ2l0ZSB0aGUgVmFsZXRcdTIwMTlzIGRpcmVjdGlvbiBoaWRpbmcgYmVoaW5kIHRoZSBNYXJibGUgUGlsbGFyIGF0IFVwc3RhZ2UgTGVmdCBpbiBzaGFkb3cuJyxcbiAgICAgICAgZm9jYWxQYWlyOiBbJ2xhZHknLCAnY29uZmlkYW50J10sXG4gICAgICAgIGZvY2FsU3R5bGU6ICdpcm9ueScsXG4gICAgICAgIGFjdG9yczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGFjdG9ySWQ6ICdsYWR5JyxcbiAgICAgICAgICAgIHpvbmU6ICdkb3duc3RhZ2VfbGVmdCcsXG4gICAgICAgICAgICBmYWNpbmc6ICdyaWdodCcsXG4gICAgICAgICAgICBsaXQ6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnQmVhdHJpY2UgYmVsb25ncyBhdCBEb3duc3RhZ2UgTGVmdCwgZmFjaW5nIFJpZ2h0LCB1bmRlciBhIHNwb3RsaWdodC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgYWN0b3JJZDogJ2NvbmZpZGFudCcsXG4gICAgICAgICAgICB6b25lOiAndXBzdGFnZV9sZWZ0JyxcbiAgICAgICAgICAgIGZhY2luZzogJ2F1ZGllbmNlJyxcbiAgICAgICAgICAgIGxpdDogZmFsc2UsXG4gICAgICAgICAgICBoaW50OiAnVGhlIFZhbGV0IHNob3VsZCBoaWRlIGF0IFVwc3RhZ2UgTGVmdCwgZmFjaW5nIHRoZSBBdWRpZW5jZSwga2VwdCBvdXQgb2YgdGhlIHNwb3RsaWdodC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHByb3BzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgcHJvcElkOiAncGlsbGFyJyxcbiAgICAgICAgICAgIHpvbmU6ICd1cHN0YWdlX2xlZnQnLFxuICAgICAgICAgICAgaGludDogJ1BsYWNlIHRoZSBNYXJibGUgUGlsbGFyIGF0IFVwc3RhZ2UgTGVmdCB0byBzaGllbGQgdGhlIFZhbGV0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbEFjdG9yczogW1xuICAgICAgICAgIHsgYWN0b3JJZDogJ2xhZHknLCB6b25lOiAndXBzdGFnZV9jZW50ZXInLCBmYWNpbmc6ICdhdWRpZW5jZScgfSxcbiAgICAgICAgICB7IGFjdG9ySWQ6ICdjb25maWRhbnQnLCB6b25lOiAnZG93bnN0YWdlX3JpZ2h0JywgZmFjaW5nOiAnbGVmdCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbFByb3BzOiBbXG4gICAgICAgICAgeyBwcm9wSWQ6ICdwaWxsYXInLCB6b25lOiAndXBzdGFnZV9yaWdodCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbExpZ2h0czogW1xuICAgICAgICAgIHsgbGlnaHRJZDogJ2tleV9saWdodCcsIHpvbmU6ICd1cHN0YWdlX2NlbnRlcicgfSxcbiAgICAgICAgICB7IGxpZ2h0SWQ6ICdmaWxsX2xpZ2h0Jywgem9uZTogbnVsbCB9LFxuICAgICAgICBdLFxuICAgICAgICBzdWNjZXNzTm90ZTpcbiAgICAgICAgICAnRGVsaWdodGZ1bCBjb21pYyBzdGFnaW5nISBUaGUgcGlsbGFyIGNvbmNlYWxzIHRoZSBWYWxldCBmcm9tIEJlYXRyaWNlIHdoaWxlIGtlZXBpbmcgaGlzIG1pc2NoaWV2b3VzIGdyaW4gb3BlbiB0byB0aGUgYXVkaWVuY2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbW1fYmVhdF8yJyxcbiAgICAgICAgdGl0bGU6ICdCZWF0IDI6IFR3aW4gU3BvdGxpZ2h0cyBVbnZlaWxlZCcsXG4gICAgICAgIGNvbmNlcHQ6ICdQYXJhbGxlbCBCbG9ja2luZyAmIER1YWwgRm9jdXMnLFxuICAgICAgICBkaXJlY3RvckJyaWVmOlxuICAgICAgICAgICdTdGFnZSBhIGJhbGFuY2VkIGNvbWVkaWMgc3RhbmRvZmY6IE1hdHRlbyBhdCBEb3duc3RhZ2UgTGVmdCBmYWNpbmcgUmlnaHQsIEJlYXRyaWNlIGF0IERvd25zdGFnZSBSaWdodCBmYWNpbmcgTGVmdFx1MjAxNGJvdGggaWxsdW1pbmF0ZWQgYnkgc2VwYXJhdGUgc3BvdGxpZ2h0cy4nLFxuICAgICAgICBsaW5lczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbW0yX2wxJyxcbiAgICAgICAgICAgIHNwZWFrZXI6ICdDT1VOVCBNQVRURU8nLFxuICAgICAgICAgICAgdGV4dDogJ1wiSSBzd2VhciBieSB0aGUgbW9vbiwgbWFkYW0sIEkgbmV2ZXIgdG91Y2hlZCBhIHF1aWxsIVwiJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbW0yX2wyJyxcbiAgICAgICAgICAgIHNwZWFrZXI6ICdCRUFUUklDRScsXG4gICAgICAgICAgICBkaXJlY3Rpb246ICdbQm90aCBzdGFuZCBvcHBvc2l0ZVx1MjAxNE1hdHRlbyBhdCBEb3duc3RhZ2UgTGVmdCBmYWNpbmcgUmlnaHQsIEJlYXRyaWNlIGF0IERvd25zdGFnZSBSaWdodCBmYWNpbmcgTGVmdFx1MjAxNGVhY2ggY2F1Z2h0IGluIHRoZWlyIG93biBicmlnaHQgc3BvdGxpZ2h0Ll0nLFxuICAgICAgICAgICAgdGV4dDogJ1wiVGhlbiBleHBsYWluIHdoeSB0aGlzIHBvZW0gaXMgc2lnbmVkIHdpdGggeW91ciBjcmVzdCBhbmQgc21lbGxzIG9mIHlvdXIgdmFsZXRcdTIwMTlzIGxhdmVuZGVyIVwiJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbW0yX2wzJyxcbiAgICAgICAgICAgIHNwZWFrZXI6ICdDT1VOVCBNQVRURU8nLFxuICAgICAgICAgICAgdGV4dDogJ1wiTGF2ZW5kZXI/IFdhaXRcdTIwMTR3aGVyZSBpcyB0aGF0IHJhc2NhbD9cIicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgY29ycmVjdENpdGF0aW9uSWQ6ICdtbTJfbDInLFxuICAgICAgICBjaXRhdGlvbkhpbnQ6ICdDaXRlIHRoZSBsaW5lIGRlc2NyaWJpbmcgTWF0dGVvIGFuZCBCZWF0cmljZSBmYWNpbmcgZWFjaCBvdGhlciBpbiB0d2luIGRvd25zdGFnZSBzcG90bGlnaHRzLicsXG4gICAgICAgIGZvY2FsUGFpcjogWydsb3JkJywgJ2xhZHknXSxcbiAgICAgICAgZm9jYWxTdHlsZTogJ3RlbnNpb24nLFxuICAgICAgICBhY3RvcnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBhY3RvcklkOiAnbG9yZCcsXG4gICAgICAgICAgICB6b25lOiAnZG93bnN0YWdlX2xlZnQnLFxuICAgICAgICAgICAgZmFjaW5nOiAncmlnaHQnLFxuICAgICAgICAgICAgbGl0OiB0cnVlLFxuICAgICAgICAgICAgaGludDogJ0NvdW50IE1hdHRlbyBzaG91bGQgc3RhbmQgYXQgRG93bnN0YWdlIExlZnQsIGZhY2luZyBSaWdodCwgdW5kZXIgYSBzcG90bGlnaHQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGFjdG9ySWQ6ICdsYWR5JyxcbiAgICAgICAgICAgIHpvbmU6ICdkb3duc3RhZ2VfcmlnaHQnLFxuICAgICAgICAgICAgZmFjaW5nOiAnbGVmdCcsXG4gICAgICAgICAgICBsaXQ6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnQmVhdHJpY2Ugc2hvdWxkIHN0YW5kIGF0IERvd25zdGFnZSBSaWdodCwgZmFjaW5nIExlZnQsIHVuZGVyIHRoZSBzZWNvbmQgc3BvdGxpZ2h0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgcHJvcHM6IFtdLFxuICAgICAgICBpbml0aWFsQWN0b3JzOiBbXG4gICAgICAgICAgeyBhY3RvcklkOiAnbG9yZCcsIHpvbmU6ICd1cHN0YWdlX2xlZnQnLCBmYWNpbmc6ICdhdWRpZW5jZScgfSxcbiAgICAgICAgICB7IGFjdG9ySWQ6ICdsYWR5Jywgem9uZTogJ3Vwc3RhZ2VfcmlnaHQnLCBmYWNpbmc6ICdhdWRpZW5jZScgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbFByb3BzOiBbXSxcbiAgICAgICAgaW5pdGlhbExpZ2h0czogW1xuICAgICAgICAgIHsgbGlnaHRJZDogJ2tleV9saWdodCcsIHpvbmU6ICd1cHN0YWdlX2NlbnRlcicgfSxcbiAgICAgICAgICB7IGxpZ2h0SWQ6ICdmaWxsX2xpZ2h0Jywgem9uZTogbnVsbCB9LFxuICAgICAgICBdLFxuICAgICAgICBzdWNjZXNzTm90ZTpcbiAgICAgICAgICAnU2hhcnAgY29taWMgc3ltbWV0cnkhIFR3aW4gc3BvdGxpZ2h0cyBmcmFtZSBNYXR0ZW8gYW5kIEJlYXRyaWNlIGFzIGVxdWFsIHNwYXJyaW5nIHBhcnRuZXJzIGFjcm9zcyB0aGUgYXByb24uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbW1fYmVhdF8zJyxcbiAgICAgICAgdGl0bGU6ICdCZWF0IDM6IFRoZSBCYWxjb255IEN1cnRhaW4gQ2FsbCcsXG4gICAgICAgIGNvbmNlcHQ6ICdDb21pYyBSZXNvbHV0aW9uICYgRWxldmF0aW9uJyxcbiAgICAgICAgZGlyZWN0b3JCcmllZjpcbiAgICAgICAgICAnVGhlIFZhbGV0IGZsZWVzIHRvIHRoZSBVcHBlciBCYWxjb255IGluIHRoZSBzcG90bGlnaHQgdG8gYWRkcmVzcyB0aGUgQXVkaWVuY2Ugd2hpbGUgTWF0dGVvIHNpdHMgc3R1bm5lZCBpbiB0aGUgVmVsdmV0IEFybWNoYWlyIGF0IFVwc3RhZ2UgQ2VudGVyLicsXG4gICAgICAgIGxpbmVzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtbTNfbDEnLFxuICAgICAgICAgICAgc3BlYWtlcjogJ1ZBTEVUJyxcbiAgICAgICAgICAgIGRpcmVjdGlvbjogJ1tMZWFwcyBvbnRvIHRoZSBVcHBlciBCYWxjb255IHVuZGVyIHRoZSBzcG90bGlnaHQsIGJvd2luZyB0byB0aGUgQXVkaWVuY2Ugd2hpbGUgTWF0dGVvIHNsdW1wcyBpbiB0aGUgVmVsdmV0IEFybWNoYWlyIGF0IFVwc3RhZ2UgQ2VudGVyLCBmYWNpbmcgQXVkaWVuY2UuXScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJMb3ZlIG5lZWRzIGEgcG9ldCwgbXkgbG9yZFx1MjAxNGFuZCBhIHBvZXQgbmVlZHMgYSBoaWdoIGJhbGNvbnkgd2hlbiBoaXMgd2FnZXMgYXJlIGR1ZSFcIicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ21tM19sMicsXG4gICAgICAgICAgICBzcGVha2VyOiAnQ09VTlQgTUFUVEVPJyxcbiAgICAgICAgICAgIHRleHQ6ICdcIkNvbWUgZG93biBoZXJlIGF0IG9uY2UsIHlvdSBzY291bmRyZWxcdTIwMTRhbmQgYnJpbmcgYW5vdGhlciBzb25uZXQhXCInLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RDaXRhdGlvbklkOiAnbW0zX2wxJyxcbiAgICAgICAgY2l0YXRpb25IaW50OiAnQ2l0ZSB0aGUgVmFsZXRcdTIwMTlzIGJhbGNvbnkgdHJpdW1waCB3aGlsZSBNYXR0ZW8gc2x1bXBzIGludG8gdGhlIFZlbHZldCBBcm1jaGFpci4nLFxuICAgICAgICBmb2NhbFBhaXI6IFsnY29uZmlkYW50JywgJ2xvcmQnXSxcbiAgICAgICAgZm9jYWxTdHlsZTogJ3Bvd2VyJyxcbiAgICAgICAgYWN0b3JzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgYWN0b3JJZDogJ2NvbmZpZGFudCcsXG4gICAgICAgICAgICB6b25lOiAnYmFsY29ueScsXG4gICAgICAgICAgICBmYWNpbmc6ICdhdWRpZW5jZScsXG4gICAgICAgICAgICBsaXQ6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnUGxhY2UgdGhlIFZhbGV0IG9uIHRoZSBVcHBlciBCYWxjb255LCBmYWNpbmcgdGhlIEF1ZGllbmNlLCBpbiBhIHNwb3RsaWdodC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgYWN0b3JJZDogJ2xvcmQnLFxuICAgICAgICAgICAgem9uZTogJ3Vwc3RhZ2VfY2VudGVyJyxcbiAgICAgICAgICAgIGZhY2luZzogJ2F1ZGllbmNlJyxcbiAgICAgICAgICAgIGhpbnQ6ICdQbGFjZSBDb3VudCBNYXR0ZW8gYXQgVXBzdGFnZSBDZW50ZXIgZmFjaW5nIHRoZSBBdWRpZW5jZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHByb3BzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgcHJvcElkOiAnYXJtY2hhaXInLFxuICAgICAgICAgICAgem9uZTogJ3Vwc3RhZ2VfY2VudGVyJyxcbiAgICAgICAgICAgIGhpbnQ6ICdQbGFjZSB0aGUgVmVsdmV0IEFybWNoYWlyIGF0IFVwc3RhZ2UgQ2VudGVyIGZvciBDb3VudCBNYXR0ZW8uJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBpbml0aWFsQWN0b3JzOiBbXG4gICAgICAgICAgeyBhY3RvcklkOiAnY29uZmlkYW50Jywgem9uZTogJ2Rvd25zdGFnZV9sZWZ0JywgZmFjaW5nOiAncmlnaHQnIH0sXG4gICAgICAgICAgeyBhY3RvcklkOiAnbG9yZCcsIHpvbmU6ICdkb3duc3RhZ2VfcmlnaHQnLCBmYWNpbmc6ICdsZWZ0JyB9LFxuICAgICAgICBdLFxuICAgICAgICBpbml0aWFsUHJvcHM6IFtcbiAgICAgICAgICB7IHByb3BJZDogJ2FybWNoYWlyJywgem9uZTogJ2Rvd25zdGFnZV9sZWZ0JyB9LFxuICAgICAgICBdLFxuICAgICAgICBpbml0aWFsTGlnaHRzOiBbXG4gICAgICAgICAgeyBsaWdodElkOiAna2V5X2xpZ2h0Jywgem9uZTogJ2Rvd25zdGFnZV9jZW50ZXInIH0sXG4gICAgICAgICAgeyBsaWdodElkOiAnZmlsbF9saWdodCcsIHpvbmU6IG51bGwgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3VjY2Vzc05vdGU6XG4gICAgICAgICAgJ0JyYXZvISBUaGUgc2VydmFudCBjbGFpbWluZyB0aGUgaGlnaGVzdCBsZXZlbCBvbiBzdGFnZSBjb21wbGV0ZXMgdGhlIGNsYXNzaWMgY29tZWRpYyBpbnZlcnNpb24uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWlkbmlnaHRfd2F0Y2gnLFxuICAgIGFjdExhYmVsOiAnQUNUIElJSScsXG4gICAgdGl0bGU6ICdUaGUgTWlkbmlnaHQgV2F0Y2gnLFxuICAgIGdlbnJlOiAnR290aGljIE15c3RlcnkgQWRhcHRhdGlvbicsXG4gICAgc3lub3BzaXM6ICdBIHN0b3JtLXN3ZXB0IGNsb2NrdG93ZXIgc3R1ZHkgd2hlcmUgY2hpYXJvc2N1cm8gbGlnaHRpbmcgZXhwb3NlcyBhIGNvbmNlYWxlZCB3aXRuZXNzIGFuZCBhIGNoaWxsaW5nIGNvbmZlc3Npb24uJyxcbiAgICBjb3N0OiAxODAsXG4gICAgY2FzdE5hbWVzOiB7XG4gICAgICBsb3JkOiAnSW5zcGVjdG9yIEhhbGUnLFxuICAgICAgbGFkeTogJ0R1Y2hlc3MgVmFuZScsXG4gICAgICBjb25maWRhbnQ6ICdDbG9ja21ha2VyIFJlZWQnLFxuICAgIH0sXG4gICAgYmVhdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtd19iZWF0XzEnLFxuICAgICAgICB0aXRsZTogJ0JlYXQgMTogVGhlIEludGVyY2VwdGVkIENpcGhlcicsXG4gICAgICAgIGNvbmNlcHQ6ICdTdWJ0ZXh0ICYgRm9jdXNlZCBMaWdodGluZycsXG4gICAgICAgIGRpcmVjdG9yQnJpZWY6XG4gICAgICAgICAgJ0R1Y2hlc3MgVmFuZSBpbnNwZWN0cyB0aGUgV3JpdGluZyBEZXNrIGF0IFVwc3RhZ2UgQ2VudGVyIGluIGEgc2luZ2xlIHNwb3RsaWdodCB3aGlsZSBJbnNwZWN0b3IgSGFsZSB3YXRjaGVzIHVuc2VlbiBmcm9tIHRoZSBTaGFkb3cgQWxjb3ZlLicsXG4gICAgICAgIGxpbmVzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtdzFfbDEnLFxuICAgICAgICAgICAgc3BlYWtlcjogJ0RVQ0hFU1MgVkFORScsXG4gICAgICAgICAgICBkaXJlY3Rpb246ICdbQmVuZHMgb3ZlciB0aGUgV3JpdGluZyBEZXNrIGF0IFVwc3RhZ2UgQ2VudGVyIGluIGEgbmFycm93IHNwb3RsaWdodCwgZmFjaW5nIFVwc3RhZ2UuXScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJPbmUgc3RyaWtlIG9mIHRoZSBiZWxsLCBhbmQgdGhpcyBjaXBoZXIgdHVybnMgdG8gYXNoLlwiJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbXcxX2wyJyxcbiAgICAgICAgICAgIHNwZWFrZXI6ICdJTlNQRUNUT1IgSEFMRScsXG4gICAgICAgICAgICBkaXJlY3Rpb246ICdbU3RlcHMgcXVpZXRseSBpbnRvIHRoZSBTaGFkb3cgQWxjb3ZlIGluIHRvdGFsIGRhcmtuZXNzLCBmYWNpbmcgUmlnaHQgdG93YXJkIHRoZSBkZXNrLl0nLFxuICAgICAgICAgICAgdGV4dDogJ1wiRG8gbm90IHJlYWNoIGZvciB0aGUgbWF0Y2hib3ggeWV0LCBZb3VyIEdyYWNlLlwiJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbXcxX2wzJyxcbiAgICAgICAgICAgIHNwZWFrZXI6ICdEVUNIRVNTIFZBTkUnLFxuICAgICAgICAgICAgdGV4dDogJ1wiV2hvIGlzIHRoZXJlPyBUaGUgY29ycmlkb3Igd2FzIGJhcnJlZCFcIicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgY29ycmVjdENpdGF0aW9uSWQ6ICdtdzFfbDInLFxuICAgICAgICBjaXRhdGlvbkhpbnQ6ICdDaXRlIEluc3BlY3RvciBIYWxlXHUyMDE5cyBzaGFkb3dlZCBlbnRyYW5jZSBpbiB0aGUgU2hhZG93IEFsY292ZSBmYWNpbmcgUmlnaHQuJyxcbiAgICAgICAgZm9jYWxQYWlyOiBbJ2xvcmQnLCAnbGFkeSddLFxuICAgICAgICBmb2NhbFN0eWxlOiAnaXJvbnknLFxuICAgICAgICBhY3RvcnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBhY3RvcklkOiAnbGFkeScsXG4gICAgICAgICAgICB6b25lOiAndXBzdGFnZV9jZW50ZXInLFxuICAgICAgICAgICAgZmFjaW5nOiAndXBzdGFnZScsXG4gICAgICAgICAgICBsaXQ6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnRHVjaGVzcyBWYW5lIGJlbG9uZ3MgYXQgVXBzdGFnZSBDZW50ZXIsIGZhY2luZyBVcHN0YWdlIG92ZXIgdGhlIGRlc2ssIGluIGEgc3BvdGxpZ2h0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBhY3RvcklkOiAnbG9yZCcsXG4gICAgICAgICAgICB6b25lOiAnc2hhZG93X2FsY292ZScsXG4gICAgICAgICAgICBmYWNpbmc6ICdyaWdodCcsXG4gICAgICAgICAgICBsaXQ6IGZhbHNlLFxuICAgICAgICAgICAgaGludDogJ0luc3BlY3RvciBIYWxlIG11c3Qgc3RhbmQgaW4gdGhlIFNoYWRvdyBBbGNvdmUsIGZhY2luZyBSaWdodCwga2VwdCBjb21wbGV0ZWx5IHVubGl0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgcHJvcHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBwcm9wSWQ6ICdkZXNrJyxcbiAgICAgICAgICAgIHpvbmU6ICd1cHN0YWdlX2NlbnRlcicsXG4gICAgICAgICAgICBoaW50OiAnUGxhY2UgdGhlIFdyaXRpbmcgRGVzayBhdCBVcHN0YWdlIENlbnRlci4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxBY3RvcnM6IFtcbiAgICAgICAgICB7IGFjdG9ySWQ6ICdsYWR5Jywgem9uZTogJ2Rvd25zdGFnZV9yaWdodCcsIGZhY2luZzogJ2xlZnQnIH0sXG4gICAgICAgICAgeyBhY3RvcklkOiAnbG9yZCcsIHpvbmU6ICdkb3duc3RhZ2VfbGVmdCcsIGZhY2luZzogJ3JpZ2h0JyB9LFxuICAgICAgICBdLFxuICAgICAgICBpbml0aWFsUHJvcHM6IFtcbiAgICAgICAgICB7IHByb3BJZDogJ2Rlc2snLCB6b25lOiAndXBzdGFnZV9yaWdodCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbExpZ2h0czogW1xuICAgICAgICAgIHsgbGlnaHRJZDogJ2tleV9saWdodCcsIHpvbmU6ICdkb3duc3RhZ2VfY2VudGVyJyB9LFxuICAgICAgICAgIHsgbGlnaHRJZDogJ2ZpbGxfbGlnaHQnLCB6b25lOiBudWxsIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHN1Y2Nlc3NOb3RlOlxuICAgICAgICAgICdDaGlsbGluZyBjaGlhcm9zY3VybyEgS2VlcGluZyB0aGUgSW5zcGVjdG9yIGluIHB1cmUgc2hhZG93IHdoaWxlIHRoZSBEdWNoZXNzXHUyMDE5cyBkZXNrIGdsb3dzIGJ1aWxkcyBpbnN0YW50IG5vaXIgc3VzcGVuc2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbXdfYmVhdF8yJyxcbiAgICAgICAgdGl0bGU6ICdCZWF0IDI6IFRoZSBXaXRuZXNzIEJlaGluZCB0aGUgU2NyZWVuJyxcbiAgICAgICAgY29uY2VwdDogJ0RyYW1hdGljIFRlbnNpb24gJiBDb25jZWFsbWVudCcsXG4gICAgICAgIGRpcmVjdG9yQnJpZWY6XG4gICAgICAgICAgJ0Nsb2NrbWFrZXIgUmVlZCBsaXN0ZW5zIGJlaGluZCB0aGUgRm9sZGluZyBTY3JlZW4gYXQgVXBzdGFnZSBSaWdodCAodW5saXQpLCB3aGlsZSBJbnNwZWN0b3IgSGFsZSBzdGVwcyB0byBEb3duc3RhZ2UgQ2VudGVyIGluIHRoZSBzcG90bGlnaHQgdG8gc3ByaW5nIGhpcyB0cmFwLicsXG4gICAgICAgIGxpbmVzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtdzJfbDEnLFxuICAgICAgICAgICAgc3BlYWtlcjogJ0NMT0NLTUFLRVIgUkVFRCcsXG4gICAgICAgICAgICBkaXJlY3Rpb246ICdbQ29uY2VhbGVkIGJlaGluZCB0aGUgRm9sZGluZyBTY3JlZW4gYXQgVXBzdGFnZSBSaWdodCwgb3V0IG9mIHRoZSBsaWdodCwgZmFjaW5nIExlZnQuXScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJXYWl0IGZvciBteSBjaGltZSwgSW5zcGVjdG9yXHUyMDE0c2hlIHdpbGwgbmFtZSB0aGUgYWNjb21wbGljZS5cIicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ213Ml9sMicsXG4gICAgICAgICAgICBzcGVha2VyOiAnSU5TUEVDVE9SIEhBTEUnLFxuICAgICAgICAgICAgZGlyZWN0aW9uOiAnW0FkdmFuY2VzIHRvIERvd25zdGFnZSBDZW50ZXIgaW50byB0aGUgc3BvdGxpZ2h0LCBmYWNpbmcgQXVkaWVuY2UuXScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJBIGNsb2NrIG9ubHkgc3RvcHMgYXQgbWlkbmlnaHQgd2hlbiBzb21lb25lIGphbXMgdGhlIGJyYXNzIGdlYXIgZnJvbSB3aXRoaW4uXCInLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RDaXRhdGlvbklkOiAnbXcyX2wxJyxcbiAgICAgICAgY2l0YXRpb25IaW50OiAnQ2l0ZSBDbG9ja21ha2VyIFJlZWRcdTIwMTlzIGNvbmNlYWxlZCBwb3NpdGlvbiBiZWhpbmQgdGhlIEZvbGRpbmcgU2NyZWVuIGF0IFVwc3RhZ2UgUmlnaHQuJyxcbiAgICAgICAgZm9jYWxQYWlyOiBbJ2xvcmQnLCAnY29uZmlkYW50J10sXG4gICAgICAgIGZvY2FsU3R5bGU6ICd0ZW5zaW9uJyxcbiAgICAgICAgYWN0b3JzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgYWN0b3JJZDogJ2xvcmQnLFxuICAgICAgICAgICAgem9uZTogJ2Rvd25zdGFnZV9jZW50ZXInLFxuICAgICAgICAgICAgZmFjaW5nOiAnYXVkaWVuY2UnLFxuICAgICAgICAgICAgbGl0OiB0cnVlLFxuICAgICAgICAgICAgaGludDogJ0luc3BlY3RvciBIYWxlIHNob3VsZCBzdGFuZCBhdCBEb3duc3RhZ2UgQ2VudGVyLCBmYWNpbmcgQXVkaWVuY2UsIGluIHRoZSBzcG90bGlnaHQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGFjdG9ySWQ6ICdjb25maWRhbnQnLFxuICAgICAgICAgICAgem9uZTogJ3Vwc3RhZ2VfcmlnaHQnLFxuICAgICAgICAgICAgZmFjaW5nOiAnbGVmdCcsXG4gICAgICAgICAgICBsaXQ6IGZhbHNlLFxuICAgICAgICAgICAgaGludDogJ0Nsb2NrbWFrZXIgUmVlZCBtdXN0IHdhaXQgYXQgVXBzdGFnZSBSaWdodCwgZmFjaW5nIExlZnQsIHVubGl0IGJlaGluZCB0aGUgc2NyZWVuLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgcHJvcHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBwcm9wSWQ6ICdzY3JlZW4nLFxuICAgICAgICAgICAgem9uZTogJ3Vwc3RhZ2VfcmlnaHQnLFxuICAgICAgICAgICAgaGludDogJ1BsYWNlIHRoZSBGb2xkaW5nIFNjcmVlbiBhdCBVcHN0YWdlIFJpZ2h0IHRvIGhpZGUgQ2xvY2ttYWtlciBSZWVkLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbEFjdG9yczogW1xuICAgICAgICAgIHsgYWN0b3JJZDogJ2xvcmQnLCB6b25lOiAndXBzdGFnZV9sZWZ0JywgZmFjaW5nOiAncmlnaHQnIH0sXG4gICAgICAgICAgeyBhY3RvcklkOiAnY29uZmlkYW50Jywgem9uZTogJ2Rvd25zdGFnZV9yaWdodCcsIGZhY2luZzogJ2xlZnQnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxQcm9wczogW1xuICAgICAgICAgIHsgcHJvcElkOiAnc2NyZWVuJywgem9uZTogJ2Rvd25zdGFnZV9sZWZ0JyB9LFxuICAgICAgICBdLFxuICAgICAgICBpbml0aWFsTGlnaHRzOiBbXG4gICAgICAgICAgeyBsaWdodElkOiAna2V5X2xpZ2h0Jywgem9uZTogJ3Vwc3RhZ2VfcmlnaHQnIH0sXG4gICAgICAgICAgeyBsaWdodElkOiAnZmlsbF9saWdodCcsIHpvbmU6IG51bGwgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3VjY2Vzc05vdGU6XG4gICAgICAgICAgJ1Jhem9yLXNoYXJwIHN1c3BlbnNlISBUaGUgY29uY2VhbGVkIHdpdG5lc3MgdXBzdGFnZSByaWdodCBwcmltZXMgdGhlIGF1ZGllbmNlIGZvciB0aGUgZmluYWwgcmV2ZWxhdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtd19iZWF0XzMnLFxuICAgICAgICB0aXRsZTogJ0JlYXQgMzogSnVkZ21lbnQgZnJvbSB0aGUgQmVsZnJ5JyxcbiAgICAgICAgY29uY2VwdDogJ0NsaW1hY3RpYyBUYWJsZWF1ICYgRHVhbCBMaWdodCcsXG4gICAgICAgIGRpcmVjdG9yQnJpZWY6XG4gICAgICAgICAgJ0luc3BlY3RvciBIYWxlIGNsYWltcyB0aGUgVXBwZXIgQmFsY29ueSBpbiBvbmUgc3BvdGxpZ2h0IGZhY2luZyBBdWRpZW5jZSwgd2hpbGUgRHVjaGVzcyBWYW5lIHN0YW5kcyB0cmFwcGVkIGF0IERvd25zdGFnZSBDZW50ZXIgaW4gdGhlIHNlY29uZCBzcG90bGlnaHQgZmFjaW5nIFVwc3RhZ2UuJyxcbiAgICAgICAgbGluZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ213M19sMScsXG4gICAgICAgICAgICBzcGVha2VyOiAnSU5TUEVDVE9SIEhBTEUnLFxuICAgICAgICAgICAgZGlyZWN0aW9uOiAnW0NvbW1hbmRzIHRoZSBVcHBlciBCYWxjb255IGluIGEgc2hhcnAgc3BvdGxpZ2h0LCBmYWNpbmcgQXVkaWVuY2UsIHdoaWxlIER1Y2hlc3MgVmFuZSB0dXJucyBVcHN0YWdlIGF0IERvd25zdGFnZSBDZW50ZXIgaW4gYSBzZWNvbmQgc3BvdGxpZ2h0Ll0nLFxuICAgICAgICAgICAgdGV4dDogJ1wiVGhlIG1pZG5pZ2h0IHdhdGNoIGhhcyBlbmRlZCwgWW91ciBHcmFjZS4gRXZlcnkgZ2Vhclx1MjAxNGFuZCBldmVyeSBhbGliaVx1MjAxNGlzIGFjY291bnRlZCBmb3IuXCInLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtdzNfbDInLFxuICAgICAgICAgICAgc3BlYWtlcjogJ0RVQ0hFU1MgVkFORScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJUaGVuIHJpbmcgdGhlIGJlbGwsIEluc3BlY3Rvci4gTGV0IHRoZSBjdXJ0YWluIGZhbGwuXCInLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RDaXRhdGlvbklkOiAnbXczX2wxJyxcbiAgICAgICAgY2l0YXRpb25IaW50OiAnQ2l0ZSB0aGUgY2xpbWFjdGljIGRpcmVjdGlvbiBwbGFjaW5nIEluc3BlY3RvciBIYWxlIG9uIHRoZSBVcHBlciBCYWxjb255IGFuZCBEdWNoZXNzIFZhbmUgdHJhcHBlZCBEb3duc3RhZ2UgQ2VudGVyLicsXG4gICAgICAgIGZvY2FsUGFpcjogWydsb3JkJywgJ2xhZHknXSxcbiAgICAgICAgZm9jYWxTdHlsZTogJ3Bvd2VyJyxcbiAgICAgICAgYWN0b3JzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgYWN0b3JJZDogJ2xvcmQnLFxuICAgICAgICAgICAgem9uZTogJ2JhbGNvbnknLFxuICAgICAgICAgICAgZmFjaW5nOiAnYXVkaWVuY2UnLFxuICAgICAgICAgICAgbGl0OiB0cnVlLFxuICAgICAgICAgICAgaGludDogJ0luc3BlY3RvciBIYWxlIGJlbG9uZ3Mgb24gdGhlIFVwcGVyIEJhbGNvbnksIGZhY2luZyBBdWRpZW5jZSwgaW4gYSBzcG90bGlnaHQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGFjdG9ySWQ6ICdsYWR5JyxcbiAgICAgICAgICAgIHpvbmU6ICdkb3duc3RhZ2VfY2VudGVyJyxcbiAgICAgICAgICAgIGZhY2luZzogJ3Vwc3RhZ2UnLFxuICAgICAgICAgICAgbGl0OiB0cnVlLFxuICAgICAgICAgICAgaGludDogJ0R1Y2hlc3MgVmFuZSBiZWxvbmdzIGF0IERvd25zdGFnZSBDZW50ZXIsIGZhY2luZyBVcHN0YWdlIHRvd2FyZCBIYWxlLCBpbiB0aGUgc2Vjb25kIHNwb3RsaWdodC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHByb3BzOiBbXSxcbiAgICAgICAgaW5pdGlhbEFjdG9yczogW1xuICAgICAgICAgIHsgYWN0b3JJZDogJ2xvcmQnLCB6b25lOiAnZG93bnN0YWdlX2xlZnQnLCBmYWNpbmc6ICdyaWdodCcgfSxcbiAgICAgICAgICB7IGFjdG9ySWQ6ICdsYWR5Jywgem9uZTogJ3Vwc3RhZ2VfcmlnaHQnLCBmYWNpbmc6ICdhdWRpZW5jZScgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbFByb3BzOiBbXSxcbiAgICAgICAgaW5pdGlhbExpZ2h0czogW1xuICAgICAgICAgIHsgbGlnaHRJZDogJ2tleV9saWdodCcsIHpvbmU6ICdkb3duc3RhZ2VfbGVmdCcgfSxcbiAgICAgICAgICB7IGxpZ2h0SWQ6ICdmaWxsX2xpZ2h0Jywgem9uZTogbnVsbCB9LFxuICAgICAgICBdLFxuICAgICAgICBzdWNjZXNzTm90ZTpcbiAgICAgICAgICAnQW4gdW5mb3JnZXR0YWJsZSBmaW5hbGUhIFRoZSB2ZXJ0aWNhbCBheGlzIG9mIHR3byBzcG90bGlnaHRzIGxvY2tzIGh1bnRlciBhbmQgcXVhcnJ5IGludG8gYSBjbGFzc2ljIHRoZWF0cmljYWwgdGFibGVhdS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBPcmJpdENvbnRyb2xzIH0gZnJvbSAndGhyZWUvYWRkb25zL2NvbnRyb2xzL09yYml0Q29udHJvbHMuanMnO1xuaW1wb3J0IHsgR0xURkxvYWRlciB9IGZyb20gJ3RocmVlL2FkZG9ucy9sb2FkZXJzL0dMVEZMb2FkZXIuanMnO1xuaW1wb3J0IHsgWk9ORV9NQVAsIFpPTkVTIH0gZnJvbSAnLi9wbGF5Ym9va3MnO1xuaW1wb3J0IHsgd2FybXVwU2hhZGVycyB9IGZyb20gJy4vc2hhZGVyV2FybXVwJztcbmltcG9ydCB0eXBlIHsgQWN0b3JJZCwgRmFjaW5nRGlyLCBQaWVjZVR5cGUsIFByb3BJZCwgU3BvdGxpZ2h0SWQsIFpvbmVJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFN0YWdlRW50aXR5U3RhdGUge1xuICB6b25lOiBab25lSWQ7XG4gIGZhY2luZzogRmFjaW5nRGlyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFN0YWdlQ2FsbGJhY2tzIHtcbiAgb25TZWxlY3RQaWVjZTogKHR5cGU6IFBpZWNlVHlwZSwgaWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25DbGlja1pvbmU6ICh6b25lOiBab25lSWQpID0+IHZvaWQ7XG4gIG9uSG92ZXJab25lOiAoem9uZTogWm9uZUlkIHwgbnVsbCwgc2NyZWVuWDogbnVtYmVyLCBzY3JlZW5ZOiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmNvbnN0IEZBQ0lOR19BTkdMRVM6IFJlY29yZDxGYWNpbmdEaXIsIG51bWJlcj4gPSB7XG4gIGF1ZGllbmNlOiAwLFxuICByaWdodDogTWF0aC5QSSAvIDIsXG4gIHVwc3RhZ2U6IE1hdGguUEksXG4gIGxlZnQ6IC1NYXRoLlBJIC8gMixcbn07XG5cbmludGVyZmFjZSBBY3RvclZpc3VhbCB7XG4gIGlkOiBBY3RvcklkO1xuICBncm91cDogVEhSRUUuR3JvdXA7XG4gIHJpbmc6IFRIUkVFLk1lc2g7XG4gIHpvbmU6IFpvbmVJZDtcbiAgZmFjaW5nOiBGYWNpbmdEaXI7XG4gIHRhcmdldFBvczogVEhSRUUuVmVjdG9yMztcbiAgdGFyZ2V0WWF3OiBudW1iZXI7XG4gIHZpc2libGVJbkJlYXQ6IGJvb2xlYW47XG4gIGJvdW5jZVBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBQcm9wVmlzdWFsIHtcbiAgaWQ6IFByb3BJZDtcbiAgZ3JvdXA6IFRIUkVFLkdyb3VwO1xuICByaW5nOiBUSFJFRS5NZXNoO1xuICB6b25lOiBab25lSWQ7XG4gIHRhcmdldFBvczogVEhSRUUuVmVjdG9yMztcbiAgdmlzaWJsZUluQmVhdDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIFNwb3RsaWdodFZpc3VhbCB7XG4gIGlkOiBTcG90bGlnaHRJZDtcbiAgc3BvdExpZ2h0OiBUSFJFRS5TcG90TGlnaHQ7XG4gIHRhcmdldE9iajogVEhSRUUuT2JqZWN0M0Q7XG4gIGNvbmVNZXNoOiBUSFJFRS5NZXNoO1xuICBwb29sTWVzaDogVEhSRUUuTWVzaDtcbiAgaG91c2luZ01lc2g6IFRIUkVFLk1lc2g7XG4gIHpvbmU6IFpvbmVJZCB8IG51bGw7XG4gIHJpZ1g6IG51bWJlcjtcbiAgcmlnWjogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgU3RhZ2VTY2VuZSB7XG4gIHByaXZhdGUgcmVuZGVyZXI6IFRIUkVFLldlYkdMUmVuZGVyZXI7XG4gIHByaXZhdGUgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICBwcml2YXRlIGNhbWVyYTogVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmE7XG4gIHByaXZhdGUgY29udHJvbHM6IE9yYml0Q29udHJvbHM7XG4gIHByaXZhdGUgcmF5Y2FzdGVyID0gbmV3IFRIUkVFLlJheWNhc3RlcigpO1xuICBwcml2YXRlIHBvaW50ZXIgPSBuZXcgVEhSRUUuVmVjdG9yMigpO1xuICBwcml2YXRlIGNhbGxiYWNrczogU3RhZ2VDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSBhY3RvcnMgPSBuZXcgTWFwPEFjdG9ySWQsIEFjdG9yVmlzdWFsPigpO1xuICBwcml2YXRlIHByb3BzID0gbmV3IE1hcDxQcm9wSWQsIFByb3BWaXN1YWw+KCk7XG4gIHByaXZhdGUgbGlnaHRzID0gbmV3IE1hcDxTcG90bGlnaHRJZCwgU3BvdGxpZ2h0VmlzdWFsPigpO1xuICBwcml2YXRlIHpvbmVNZXNoZXMgPSBuZXcgTWFwPFpvbmVJZCwgeyBwYWQ6IFRIUkVFLk1lc2g7IHJpbmc6IFRIUkVFLk1lc2g7IGhpdDogVEhSRUUuTWVzaCB9PigpO1xuXG4gIC8vIFN1YnRsZSBnbG93aW5nIGZvY2FsIGxpbmUgY29ubmVjdGluZyBkcmFtYXRpYyBwYWlyXG4gIHByaXZhdGUgZm9jYWxMaW5lTWVzaDogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSBmb2NhbExpbmVNYXQ6IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsO1xuICBwcml2YXRlIGZvY2FsUGFpcjogW0FjdG9ySWQsIEFjdG9ySWRdIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZm9jYWxTdHlsZTogJ3RlbnNpb24nIHwgJ2lyb255JyB8ICdwb3dlcicgPSAndGVuc2lvbic7XG5cbiAgLy8gRmxvYXRpbmcgZHVzdCBtb3Rlc1xuICBwcml2YXRlIGR1c3RQb2ludHM6IFRIUkVFLlBvaW50cztcblxuICBwcml2YXRlIHNlbGVjdGVkUGllY2U6IHsgdHlwZTogUGllY2VUeXBlOyBpZDogc3RyaW5nIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBob3ZlcmVkWm9uZTogWm9uZUlkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdGl0bGVNb2RlID0gdHJ1ZTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBjZWxlYnJhdGVUaW1lciA9IDA7XG4gIHByaXZhdGUgc2hha2VUaW1lciA9IDA7XG4gIHByaXZhdGUgcG9pbnRlckRvd25Qb3MgPSB7IHg6IDAsIHk6IDAgfTtcblxuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY29udGFpbmVyOiBIVE1MRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCBjb250YWluZXI6IEhUTUxFbGVtZW50LCBjYWxsYmFja3M6IFN0YWdlQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgdGhpcy5jb250YWluZXIgPSBjb250YWluZXI7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG5cbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IFRIUkVFLldlYkdMUmVuZGVyZXIoeyBjYW52YXMsIGFudGlhbGlhczogdHJ1ZSwgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScgfSk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRQaXhlbFJhdGlvKE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpKTtcbiAgICB0aGlzLnJlbmRlcmVyLm91dHB1dENvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICB0aGlzLnJlbmRlcmVyLnRvbmVNYXBwaW5nID0gVEhSRUUuQUNFU0ZpbG1pY1RvbmVNYXBwaW5nO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmdFeHBvc3VyZSA9IDEuMTU7XG4gICAgdGhpcy5yZW5kZXJlci5zaGFkb3dNYXAuZW5hYmxlZCA9IHRydWU7XG4gICAgdGhpcy5yZW5kZXJlci5zaGFkb3dNYXAudHlwZSA9IFRIUkVFLlBDRlNoYWRvd01hcDtcblxuICAgIHRoaXMuc2NlbmUgPSBuZXcgVEhSRUUuU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLmJhY2tncm91bmQgPSBuZXcgVEhSRUUuQ29sb3IoJyMxMzA3MGInKTtcbiAgICB0aGlzLnNjZW5lLmZvZyA9IG5ldyBUSFJFRS5Gb2dFeHAyKCcjMTMwNzBiJywgMC4wMjIpO1xuXG4gICAgdGhpcy5jYW1lcmEgPSBuZXcgVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmEoNDIsIDE2IC8gOSwgMC4yLCA4MCk7XG4gICAgdGhpcy5jYW1lcmEucG9zaXRpb24uc2V0KDAsIDYuMiwgMTEuMCk7XG5cbiAgICB0aGlzLmNvbnRyb2xzID0gbmV3IE9yYml0Q29udHJvbHModGhpcy5jYW1lcmEsIGNhbnZhcyk7XG4gICAgdGhpcy5jb250cm9scy5lbmFibGVEYW1waW5nID0gdHJ1ZTtcbiAgICB0aGlzLmNvbnRyb2xzLmRhbXBpbmdGYWN0b3IgPSAwLjA4O1xuICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LnNldCgwLCAxLjU1LCAwLjApO1xuICAgIHRoaXMuY29udHJvbHMubWluRGlzdGFuY2UgPSA2LjI7XG4gICAgdGhpcy5jb250cm9scy5tYXhEaXN0YW5jZSA9IDE3LjU7XG4gICAgdGhpcy5jb250cm9scy5taW5Qb2xhckFuZ2xlID0gMC4yODtcbiAgICB0aGlzLmNvbnRyb2xzLm1heFBvbGFyQW5nbGUgPSBNYXRoLlBJICogMC40NztcbiAgICB0aGlzLmNvbnRyb2xzLmVuYWJsZVBhbiA9IGZhbHNlO1xuXG4gICAgdGhpcy5zZXR1cExpZ2h0aW5nKCk7XG4gICAgdGhpcy5jcmVhdGVab25lTWFya2VycygpO1xuICAgIGNvbnN0IHsgbWVzaCwgbWF0IH0gPSB0aGlzLmNyZWF0ZUZvY2FsTGluZSgpO1xuICAgIHRoaXMuZm9jYWxMaW5lTWVzaCA9IG1lc2g7XG4gICAgdGhpcy5mb2NhbExpbmVNYXQgPSBtYXQ7XG4gICAgdGhpcy5kdXN0UG9pbnRzID0gdGhpcy5jcmVhdGVEdXN0TW90ZXMoKTtcblxuICAgIHRoaXMucmVzaXplKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMucmVzaXplKTtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB0aGlzLm9uUG9pbnRlckRvd24pO1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCB0aGlzLm9uUG9pbnRlclVwKTtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCB0aGlzLm9uUG9pbnRlck1vdmUpO1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IGUucHJldmVudERlZmF1bHQoKSk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwTGlnaHRpbmcoKTogdm9pZCB7XG4gICAgLy8gV2FybSBob3VzZSBhbWJpZW50ICsgY29vbCBiYWNrc3RhZ2UgaGVtaXNwaGVyZSBzbyBzaWxob3VldHRlcyBzdGF5IGNyaXNwIGFuZCBsZWdpYmxlXG4gICAgY29uc3QgaGVtaSA9IG5ldyBUSFJFRS5IZW1pc3BoZXJlTGlnaHQoJyNmZmU3YzInLCAnIzM1MjAzNScsIDEuMzgpO1xuICAgIHRoaXMuc2NlbmUuYWRkKGhlbWkpO1xuXG4gICAgLy8gS2V5IHRoZWF0cmljYWwgZGlyZWN0aW9uYWwgZmlsbCBmcm9tIGhvdXNlIGJhbGNvbnlcbiAgICBjb25zdCBkaXIgPSBuZXcgVEhSRUUuRGlyZWN0aW9uYWxMaWdodCgnI2ZmZGZiMCcsIDEuOTUpO1xuICAgIGRpci5wb3NpdGlvbi5zZXQoNC41LCAxMS4wLCA4LjUpO1xuICAgIGRpci5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICBkaXIuc2hhZG93Lm1hcFNpemUuc2V0KDEwMjQsIDEwMjQpO1xuICAgIGRpci5zaGFkb3cuY2FtZXJhLm5lYXIgPSAyO1xuICAgIGRpci5zaGFkb3cuY2FtZXJhLmZhciA9IDI4O1xuICAgIGNvbnN0IGQgPSA3LjU7XG4gICAgZGlyLnNoYWRvdy5jYW1lcmEubGVmdCA9IC1kO1xuICAgIGRpci5zaGFkb3cuY2FtZXJhLnJpZ2h0ID0gZDtcbiAgICBkaXIuc2hhZG93LmNhbWVyYS50b3AgPSBkO1xuICAgIGRpci5zaGFkb3cuY2FtZXJhLmJvdHRvbSA9IC1kO1xuICAgIGRpci5zaGFkb3cuYmlhcyA9IC0wLjAwMDU7XG4gICAgdGhpcy5zY2VuZS5hZGQoZGlyKTtcblxuICAgIC8vIFBvb2xlZCBpbnRlcmFjdGl2ZSBzcG90bGlnaHRzIChjYXBwZWQgYXQgMiBmb3IgbW9iaWxlIFBCUiBzaGFkZXIgZWZmaWNpZW5jeTsgdG9nZ2xlZCB2aWEgaW50ZW5zaXR5KVxuICAgIHRoaXMuY3JlYXRlU3BvdGxpZ2h0UG9vbCgna2V5X2xpZ2h0JywgLTEuOCwgMS42LCAnI2ZmZTJhMCcpO1xuICAgIHRoaXMuY3JlYXRlU3BvdGxpZ2h0UG9vbCgnZmlsbF9saWdodCcsIDEuOCwgMS42LCAnI2ZmZDJhOCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTcG90bGlnaHRQb29sKGlkOiBTcG90bGlnaHRJZCwgcmlnWDogbnVtYmVyLCByaWdaOiBudW1iZXIsIGNvbG9ySGV4OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXRPYmogPSBuZXcgVEhSRUUuT2JqZWN0M0QoKTtcbiAgICB0YXJnZXRPYmoucG9zaXRpb24uc2V0KDAsIDAuNSwgMCk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGFyZ2V0T2JqKTtcblxuICAgIGNvbnN0IHNwb3RMaWdodCA9IG5ldyBUSFJFRS5TcG90TGlnaHQoY29sb3JIZXgsIDAsIDE2LCBNYXRoLlBJIC8gNi4yLCAwLjUyLCAxLjM1KTtcbiAgICBzcG90TGlnaHQucG9zaXRpb24uc2V0KHJpZ1gsIDQuNywgcmlnWik7XG4gICAgc3BvdExpZ2h0LnRhcmdldCA9IHRhcmdldE9iajtcbiAgICBzcG90TGlnaHQuY2FzdFNoYWRvdyA9IGZhbHNlO1xuICAgIHRoaXMuc2NlbmUuYWRkKHNwb3RMaWdodCk7XG5cbiAgICAvLyBCcmFzcyBsYW1wIGhvdXNpbmcgb24gdGhlIG92ZXJoZWFkIHJpZ2dpbmcgYmFyXG4gICAgY29uc3QgaG91c2luZ0dlbyA9IG5ldyBUSFJFRS5DeWxpbmRlckdlb21ldHJ5KDAuMTQsIDAuMjIsIDAuMzYsIDEyKTtcbiAgICBjb25zdCBob3VzaW5nTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAnI2Q4YWU1OCcsXG4gICAgICByb3VnaG5lc3M6IDAuMzUsXG4gICAgICBtZXRhbG5lc3M6IDAuOCxcbiAgICB9KTtcbiAgICBjb25zdCBob3VzaW5nTWVzaCA9IG5ldyBUSFJFRS5NZXNoKGhvdXNpbmdHZW8sIGhvdXNpbmdNYXQpO1xuICAgIGhvdXNpbmdNZXNoLnBvc2l0aW9uLnNldChyaWdYLCA0LjY4LCByaWdaKTtcbiAgICB0aGlzLnNjZW5lLmFkZChob3VzaW5nTWVzaCk7XG5cbiAgICAvLyBWb2x1bWV0cmljIHdhcm0gc3BvdGxpZ2h0IGNvbmUgKGFkZGl0aXZlIHRyYW5zbHVjZW50IGN5bGluZGVyIG9yaWVudGVkIGFsb25nICtaIGZvciBsb29rQXQpXG4gICAgY29uc3QgY29uZUdlbyA9IG5ldyBUSFJFRS5DeWxpbmRlckdlb21ldHJ5KDAuMTYsIDEuMTgsIDEuMCwgMjQsIDEsIHRydWUpO1xuICAgIGNvbmVHZW8udHJhbnNsYXRlKDAsIC0wLjUsIDApO1xuICAgIGNvbmVHZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgIGNvbnN0IGNvbmVNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IGNvbG9ySGV4LFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjAsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIGJsZW5kaW5nOiBUSFJFRS5BZGRpdGl2ZUJsZW5kaW5nLFxuICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICB9KTtcbiAgICBjb25zdCBjb25lTWVzaCA9IG5ldyBUSFJFRS5NZXNoKGNvbmVHZW8sIGNvbmVNYXQpO1xuICAgIGNvbmVNZXNoLnBvc2l0aW9uLnNldChyaWdYLCA0LjYyLCByaWdaKTtcbiAgICBjb25lTWVzaC5yYXljYXN0ID0gKCkgPT4ge307XG4gICAgdGhpcy5zY2VuZS5hZGQoY29uZU1lc2gpO1xuXG4gICAgLy8gR2xvd2luZyBmbG9vciBsaWdodCBwb29sIGRpc2NcbiAgICBjb25zdCBwb29sR2VvID0gbmV3IFRIUkVFLkNpcmNsZUdlb21ldHJ5KDEuMTgsIDI4KTtcbiAgICBwb29sR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICBjb25zdCBwb29sTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiBjb2xvckhleCxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC4wLFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgICBibGVuZGluZzogVEhSRUUuQWRkaXRpdmVCbGVuZGluZyxcbiAgICB9KTtcbiAgICBjb25zdCBwb29sTWVzaCA9IG5ldyBUSFJFRS5NZXNoKHBvb2xHZW8sIHBvb2xNYXQpO1xuICAgIHBvb2xNZXNoLnBvc2l0aW9uLnNldCgwLCAwLjUyLCAwKTtcbiAgICBwb29sTWVzaC5yYXljYXN0ID0gKCkgPT4ge307XG4gICAgdGhpcy5zY2VuZS5hZGQocG9vbE1lc2gpO1xuXG4gICAgdGhpcy5saWdodHMuc2V0KGlkLCB7XG4gICAgICBpZCxcbiAgICAgIHNwb3RMaWdodCxcbiAgICAgIHRhcmdldE9iaixcbiAgICAgIGNvbmVNZXNoLFxuICAgICAgcG9vbE1lc2gsXG4gICAgICBob3VzaW5nTWVzaCxcbiAgICAgIHpvbmU6IG51bGwsXG4gICAgICByaWdYLFxuICAgICAgcmlnWixcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZVpvbmVMYWJlbFRleHR1cmUodGV4dDogc3RyaW5nKTogVEhSRUUuQ2FudmFzVGV4dHVyZSB7XG4gICAgY29uc3QgYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgIGMud2lkdGggPSAyNTY7XG4gICAgYy5oZWlnaHQgPSA2NDtcbiAgICBjb25zdCBjdHggPSBjLmdldENvbnRleHQoJzJkJykhO1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgYy53aWR0aCwgYy5oZWlnaHQpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMCwgOSwgMTMsIDAuNjIpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCgxNCwgMTAsIDIyOCwgNDQsIDEwKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0MiwgMjA3LCAxMjYsIDAuNzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZjhlM2IwJztcbiAgICBjdHguZm9udCA9ICdib2xkIDI2cHggR2VvcmdpYSwgc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KHRleHQsIDEyOCwgMzMpO1xuICAgIGNvbnN0IHRleCA9IG5ldyBUSFJFRS5DYW52YXNUZXh0dXJlKGMpO1xuICAgIHRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgcmV0dXJuIHRleDtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlWm9uZU1hcmtlcnMoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkR2VvID0gbmV3IFRIUkVFLkNpcmNsZUdlb21ldHJ5KDAuNzIsIDI0KTtcbiAgICBwYWRHZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgIGNvbnN0IHJpbmdHZW8gPSBuZXcgVEhSRUUuUmluZ0dlb21ldHJ5KDAuNjgsIDAuNzgsIDI4KTtcbiAgICByaW5nR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICBjb25zdCBoaXRHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjg4LCAwLjg4LCAwLjE0LCAxNik7XG4gICAgY29uc3QgbGFiZWxHZW8gPSBuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeSgxLjE4LCAwLjMwKTtcbiAgICBsYWJlbEdlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG5cbiAgICBmb3IgKGNvbnN0IHogb2YgWk9ORVMpIHtcbiAgICAgIGNvbnN0IHBhZE1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAnI2Q4YWU1OCcsXG4gICAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgICBvcGFjaXR5OiAwLjE0LFxuICAgICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgICAgY29uc3QgcGFkID0gbmV3IFRIUkVFLk1lc2gocGFkR2VvLCBwYWRNYXQpO1xuICAgICAgcGFkLnBvc2l0aW9uLnNldCh6LngsIHoueSArIDAuMDE1LCB6LnopO1xuICAgICAgcGFkLnJheWNhc3QgPSAoKSA9PiB7fTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKHBhZCk7XG5cbiAgICAgIGNvbnN0IHJpbmdNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogJyNmMmNmN2UnLFxuICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgb3BhY2l0eTogMC41NSxcbiAgICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IHJpbmcgPSBuZXcgVEhSRUUuTWVzaChyaW5nR2VvLCByaW5nTWF0KTtcbiAgICAgIHJpbmcucG9zaXRpb24uc2V0KHoueCwgei55ICsgMC4wMTgsIHoueik7XG4gICAgICByaW5nLnJheWNhc3QgPSAoKSA9PiB7fTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKHJpbmcpO1xuXG4gICAgICBjb25zdCBsYWJlbE1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIG1hcDogdGhpcy5tYWtlWm9uZUxhYmVsVGV4dHVyZSh6LnNob3J0TGFiZWwpLFxuICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgb3BhY2l0eTogMC44NSxcbiAgICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IGxhYmVsTWVzaCA9IG5ldyBUSFJFRS5NZXNoKGxhYmVsR2VvLCBsYWJlbE1hdCk7XG4gICAgICBsYWJlbE1lc2gucG9zaXRpb24uc2V0KHoueCwgei55ICsgMC4wMjIsIHoueiArIDAuODgpO1xuICAgICAgbGFiZWxNZXNoLnJheWNhc3QgPSAoKSA9PiB7fTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKGxhYmVsTWVzaCk7XG5cbiAgICAgIGNvbnN0IGhpdE1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7IHZpc2libGU6IGZhbHNlIH0pO1xuICAgICAgY29uc3QgaGl0ID0gbmV3IFRIUkVFLk1lc2goaGl0R2VvLCBoaXRNYXQpO1xuICAgICAgaGl0LnBvc2l0aW9uLnNldCh6LngsIHoueSArIDAuMDYsIHoueik7XG4gICAgICBoaXQudXNlckRhdGEgPSB7IGtpbmQ6ICd6b25lJywgem9uZUlkOiB6LmlkIH07XG4gICAgICB0aGlzLnNjZW5lLmFkZChoaXQpO1xuXG4gICAgICB0aGlzLnpvbmVNZXNoZXMuc2V0KHouaWQsIHsgcGFkLCByaW5nLCBoaXQgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVGb2NhbExpbmUoKTogeyBtZXNoOiBUSFJFRS5NZXNoOyBtYXQ6IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsIH0ge1xuICAgIGNvbnN0IGN1cnZlID0gbmV3IFRIUkVFLlF1YWRyYXRpY0JlemllckN1cnZlMyhcbiAgICAgIG5ldyBUSFJFRS5WZWN0b3IzKC0xLCAxLjUsIDApLFxuICAgICAgbmV3IFRIUkVFLlZlY3RvcjMoMCwgMi40LCAwKSxcbiAgICAgIG5ldyBUSFJFRS5WZWN0b3IzKDEsIDEuNSwgMCksXG4gICAgKTtcbiAgICBjb25zdCBnZW8gPSBuZXcgVEhSRUUuVHViZUdlb21ldHJ5KGN1cnZlLCAyNCwgMC4wMzUsIDgsIGZhbHNlKTtcbiAgICBjb25zdCBtYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6ICcjZmZjZjZlJyxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC4wLFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgICBibGVuZGluZzogVEhSRUUuQWRkaXRpdmVCbGVuZGluZyxcbiAgICB9KTtcbiAgICBjb25zdCBtZXNoID0gbmV3IFRIUkVFLk1lc2goZ2VvLCBtYXQpO1xuICAgIG1lc2gucmF5Y2FzdCA9ICgpID0+IHt9O1xuICAgIHRoaXMuc2NlbmUuYWRkKG1lc2gpO1xuICAgIHJldHVybiB7IG1lc2gsIG1hdCB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVEdXN0TW90ZXMoKTogVEhSRUUuUG9pbnRzIHtcbiAgICBjb25zdCBjb3VudCA9IDkwO1xuICAgIGNvbnN0IHBvc2l0aW9ucyA9IG5ldyBGbG9hdDMyQXJyYXkoY291bnQgKiAzKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIHBvc2l0aW9uc1tpICogM10gPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4LjY7XG4gICAgICBwb3NpdGlvbnNbaSAqIDMgKyAxXSA9IDAuOCArIE1hdGgucmFuZG9tKCkgKiAzLjg7XG4gICAgICBwb3NpdGlvbnNbaSAqIDMgKyAyXSA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDYuMjtcbiAgICB9XG4gICAgY29uc3QgZ2VvID0gbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCk7XG4gICAgZ2VvLnNldEF0dHJpYnV0ZSgncG9zaXRpb24nLCBuZXcgVEhSRUUuQnVmZmVyQXR0cmlidXRlKHBvc2l0aW9ucywgMykpO1xuICAgIGNvbnN0IG1hdCA9IG5ldyBUSFJFRS5Qb2ludHNNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogJyNmZmU4YjYnLFxuICAgICAgc2l6ZTogMC4wNjUsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuNDIsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIGJsZW5kaW5nOiBUSFJFRS5BZGRpdGl2ZUJsZW5kaW5nLFxuICAgIH0pO1xuICAgIGNvbnN0IHB0cyA9IG5ldyBUSFJFRS5Qb2ludHMoZ2VvLCBtYXQpO1xuICAgIHB0cy5yYXljYXN0ID0gKCkgPT4ge307XG4gICAgdGhpcy5zY2VuZS5hZGQocHRzKTtcbiAgICByZXR1cm4gcHRzO1xuICB9XG5cbiAgYXN5bmMgbG9hZEFzc2V0cygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBsb2FkZXIgPSBuZXcgR0xURkxvYWRlcigpO1xuICAgIGNvbnN0IGxvYWRHbGIgPSAodXJsOiBzdHJpbmcpOiBQcm9taXNlPFRIUkVFLkdyb3VwPiA9PlxuICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgICAgICBsb2FkZXIubG9hZChcbiAgICAgICAgICB1cmwsXG4gICAgICAgICAgKGdsdGYpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IHJvb3QgPSBnbHRmLnNjZW5lO1xuICAgICAgICAgICAgcm9vdC50cmF2ZXJzZSgob2JqKSA9PiB7XG4gICAgICAgICAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5NZXNoKSB7XG4gICAgICAgICAgICAgICAgb2JqLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgICAgICAgICAgIG9iai5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICByZXNvbHZlKHJvb3QpO1xuICAgICAgICAgIH0sXG4gICAgICAgICAgdW5kZWZpbmVkLFxuICAgICAgICAgIHJlamVjdCxcbiAgICAgICAgKTtcbiAgICAgIH0pO1xuXG4gICAgY29uc3QgW3N0YWdlLCBsb3JkLCBsYWR5LCBjb25maWRhbnQsIGFybWNoYWlyLCBkZXNrLCBzY3JlZW4sIHBpbGxhcl0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBsb2FkR2xiKCdhc3NldHMvbW9kZWxzL3N0YWdlX2Jhc2UuZ2xiJyksXG4gICAgICBsb2FkR2xiKCdhc3NldHMvbW9kZWxzL2FjdG9yX2xvcmQuZ2xiJyksXG4gICAgICBsb2FkR2xiKCdhc3NldHMvbW9kZWxzL2FjdG9yX2xhZHkuZ2xiJyksXG4gICAgICBsb2FkR2xiKCdhc3NldHMvbW9kZWxzL2FjdG9yX2NvbmZpZGFudC5nbGInKSxcbiAgICAgIGxvYWRHbGIoJ2Fzc2V0cy9tb2RlbHMvcHJvcF9hcm1jaGFpci5nbGInKSxcbiAgICAgIGxvYWRHbGIoJ2Fzc2V0cy9tb2RlbHMvcHJvcF9kZXNrLmdsYicpLFxuICAgICAgbG9hZEdsYignYXNzZXRzL21vZGVscy9wcm9wX3NjcmVlbi5nbGInKSxcbiAgICAgIGxvYWRHbGIoJ2Fzc2V0cy9tb2RlbHMvcHJvcF9waWxsYXIuZ2xiJyksXG4gICAgXSk7XG5cbiAgICAvLyBTdGFnZSBiYXNlXG4gICAgc3RhZ2UudHJhdmVyc2UoKG9iaikgPT4ge1xuICAgICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLk1lc2gpIHtcbiAgICAgICAgb2JqLmNhc3RTaGFkb3cgPSBvYmoubmFtZS5pbmNsdWRlcygnUHJvc2MnKSB8fCBvYmoubmFtZS5pbmNsdWRlcygnQmFsYycpIHx8IG9iai5uYW1lLmluY2x1ZGVzKCdDdXJ0YWluJyk7XG4gICAgICAgIG9iai5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLnNjZW5lLmFkZChzdGFnZSk7XG5cbiAgICAvLyBTdWJ0bGUgdGFibGV0b3Agc3R1ZGlvIHBlZGVzdGFsIHVuZGVyIHRoZSBtaW5pYXR1cmUgdGhlYXRlclxuICAgIGNvbnN0IHRhYmxlR2VvID0gbmV3IFRIUkVFLkJveEdlb21ldHJ5KDEzLjYsIDAuMzUsIDEwLjYpO1xuICAgIGNvbnN0IHRhYmxlTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHsgY29sb3I6ICcjMWIxMTE0Jywgcm91Z2huZXNzOiAwLjc4LCBtZXRhbG5lc3M6IDAuMTIgfSk7XG4gICAgY29uc3QgdGFibGUgPSBuZXcgVEhSRUUuTWVzaCh0YWJsZUdlbywgdGFibGVNYXQpO1xuICAgIHRhYmxlLnBvc2l0aW9uLnNldCgwLCAtMC4xOCwgMCk7XG4gICAgdGFibGUucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGFibGUucmF5Y2FzdCA9ICgpID0+IHt9O1xuICAgIHRoaXMuc2NlbmUuYWRkKHRhYmxlKTtcblxuICAgIHRoaXMucmVnaXN0ZXJBY3RvcignbG9yZCcsIGxvcmQpO1xuICAgIHRoaXMucmVnaXN0ZXJBY3RvcignbGFkeScsIGxhZHkpO1xuICAgIHRoaXMucmVnaXN0ZXJBY3RvcignY29uZmlkYW50JywgY29uZmlkYW50KTtcblxuICAgIHRoaXMucmVnaXN0ZXJQcm9wKCdhcm1jaGFpcicsIGFybWNoYWlyKTtcbiAgICB0aGlzLnJlZ2lzdGVyUHJvcCgnZGVzaycsIGRlc2spO1xuICAgIHRoaXMucmVnaXN0ZXJQcm9wKCdzY3JlZW4nLCBzY3JlZW4pO1xuICAgIHRoaXMucmVnaXN0ZXJQcm9wKCdwaWxsYXInLCBwaWxsYXIpO1xuXG4gICAgLy8gU2V0IHVwIGFuIGludml0aW5nIGxpdmUgc2hvd2Nhc2UgcG9zZSBmb3IgdGhlIHRpdGxlIHNjcmVlblxuICAgIHRoaXMuc2V0QWN0b3JTdGF0ZSgnbGFkeScsICdkb3duc3RhZ2VfY2VudGVyJywgJ2F1ZGllbmNlJywgdHJ1ZSk7XG4gICAgdGhpcy5zZXRBY3RvclN0YXRlKCdsb3JkJywgJ3Vwc3RhZ2VfcmlnaHQnLCAnbGVmdCcsIHRydWUpO1xuICAgIHRoaXMuc2V0QWN0b3JTdGF0ZSgnY29uZmlkYW50JywgJ3NoYWRvd19hbGNvdmUnLCAncmlnaHQnLCB0cnVlKTtcbiAgICB0aGlzLnNldFByb3BTdGF0ZSgnZGVzaycsICd1cHN0YWdlX3JpZ2h0JywgdHJ1ZSk7XG4gICAgdGhpcy5zZXRQcm9wU3RhdGUoJ3NjcmVlbicsICdzaGFkb3dfYWxjb3ZlJywgdHJ1ZSk7XG4gICAgdGhpcy5zZXRQcm9wU3RhdGUoJ2FybWNoYWlyJywgJ2Rvd25zdGFnZV9sZWZ0JywgdHJ1ZSk7XG4gICAgdGhpcy5zZXRQcm9wU3RhdGUoJ3BpbGxhcicsICd1cHN0YWdlX2xlZnQnLCBmYWxzZSk7XG4gICAgdGhpcy5zZXRTcG90bGlnaHRab25lKCdrZXlfbGlnaHQnLCAnZG93bnN0YWdlX2NlbnRlcicpO1xuICAgIHRoaXMuc2V0U3BvdGxpZ2h0Wm9uZSgnZmlsbF9saWdodCcsICd1cHN0YWdlX3JpZ2h0Jyk7XG4gICAgdGhpcy5zZXRGb2NhbFBhaXIoWydsYWR5JywgJ2xvcmQnXSwgJ3RlbnNpb24nKTtcblxuICAgIGF3YWl0IHdhcm11cFNoYWRlcnMoe1xuICAgICAgcmVuZGVyZXI6IHRoaXMucmVuZGVyZXIsXG4gICAgICBzY2VuZTogdGhpcy5zY2VuZSxcbiAgICAgIGNhbWVyYTogdGhpcy5jYW1lcmEsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyQWN0b3IoaWQ6IEFjdG9ySWQsIG1vZGVsOiBUSFJFRS5Hcm91cCk6IHZvaWQge1xuICAgIGNvbnN0IGdyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gICAgZ3JvdXAuYWRkKG1vZGVsKTtcbiAgICBtb2RlbC50cmF2ZXJzZSgob2JqKSA9PiB7XG4gICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTWVzaCkge1xuICAgICAgICBvYmoudXNlckRhdGEgPSB7IGtpbmQ6ICdhY3RvcicsIHBpZWNlSWQ6IGlkIH07XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb25zdCByaW5nR2VvID0gbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgwLjQ3LCAwLjU4LCAyOCk7XG4gICAgcmluZ0dlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgY29uc3QgcmluZ01hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogJyNmZmUwODInLFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjAsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICB9KTtcbiAgICBjb25zdCByaW5nID0gbmV3IFRIUkVFLk1lc2gocmluZ0dlbywgcmluZ01hdCk7XG4gICAgcmluZy5wb3NpdGlvbi55ID0gMC4wMztcbiAgICByaW5nLnJheWNhc3QgPSAoKSA9PiB7fTtcbiAgICBncm91cC5hZGQocmluZyk7XG5cbiAgICB0aGlzLnNjZW5lLmFkZChncm91cCk7XG4gICAgY29uc3QgeiA9IFpPTkVfTUFQLmRvd25zdGFnZV9jZW50ZXI7XG4gICAgdGhpcy5hY3RvcnMuc2V0KGlkLCB7XG4gICAgICBpZCxcbiAgICAgIGdyb3VwLFxuICAgICAgcmluZyxcbiAgICAgIHpvbmU6ICdkb3duc3RhZ2VfY2VudGVyJyxcbiAgICAgIGZhY2luZzogJ2F1ZGllbmNlJyxcbiAgICAgIHRhcmdldFBvczogbmV3IFRIUkVFLlZlY3RvcjMoei54LCB6LnksIHoueiksXG4gICAgICB0YXJnZXRZYXc6IDAsXG4gICAgICB2aXNpYmxlSW5CZWF0OiBmYWxzZSxcbiAgICAgIGJvdW5jZVBoYXNlOiAwLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlclByb3AoaWQ6IFByb3BJZCwgbW9kZWw6IFRIUkVFLkdyb3VwKTogdm9pZCB7XG4gICAgY29uc3QgZ3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICBncm91cC5hZGQobW9kZWwpO1xuICAgIG1vZGVsLnRyYXZlcnNlKChvYmopID0+IHtcbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5NZXNoKSB7XG4gICAgICAgIG9iai51c2VyRGF0YSA9IHsga2luZDogJ3Byb3AnLCBwaWVjZUlkOiBpZCB9O1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgcmluZ0dlbyA9IG5ldyBUSFJFRS5SaW5nR2VvbWV0cnkoMC41NSwgMC42NiwgMjgpO1xuICAgIHJpbmdHZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgIGNvbnN0IHJpbmdNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6ICcjZmZlMDgyJyxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC4wLFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgfSk7XG4gICAgY29uc3QgcmluZyA9IG5ldyBUSFJFRS5NZXNoKHJpbmdHZW8sIHJpbmdNYXQpO1xuICAgIHJpbmcucG9zaXRpb24ueSA9IDAuMDM7XG4gICAgcmluZy5yYXljYXN0ID0gKCkgPT4ge307XG4gICAgZ3JvdXAuYWRkKHJpbmcpO1xuXG4gICAgdGhpcy5zY2VuZS5hZGQoZ3JvdXApO1xuICAgIGNvbnN0IHogPSBaT05FX01BUC51cHN0YWdlX3JpZ2h0O1xuICAgIHRoaXMucHJvcHMuc2V0KGlkLCB7XG4gICAgICBpZCxcbiAgICAgIGdyb3VwLFxuICAgICAgcmluZyxcbiAgICAgIHpvbmU6ICd1cHN0YWdlX3JpZ2h0JyxcbiAgICAgIHRhcmdldFBvczogbmV3IFRIUkVFLlZlY3RvcjMoei54LCB6LnksIHoueiksXG4gICAgICB2aXNpYmxlSW5CZWF0OiBmYWxzZSxcbiAgICB9KTtcbiAgfVxuXG4gIHNldFRpdGxlTW9kZShhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlTW9kZSA9IGFjdGl2ZTtcbiAgICBpZiAoIWFjdGl2ZSkge1xuICAgICAgdGhpcy5yZXNldENhbWVyYSgpO1xuICAgIH1cbiAgfVxuXG4gIHJlc2V0Q2FtZXJhKCk6IHZvaWQge1xuICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLnNldCgwLCA2LjIsIDExLjApO1xuICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LnNldCgwLCAxLjU1LCAwLjApO1xuICAgIHRoaXMuY29udHJvbHMudXBkYXRlKCk7XG4gIH1cblxuICBzZXRTZWxlY3RlZFBpZWNlKHBpZWNlOiB7IHR5cGU6IFBpZWNlVHlwZTsgaWQ6IHN0cmluZyB9IHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRQaWVjZSA9IHBpZWNlO1xuICB9XG5cbiAgc2V0Rm9jYWxQYWlyKHBhaXI6IFtBY3RvcklkLCBBY3RvcklkXSB8IG51bGwsIHN0eWxlOiAndGVuc2lvbicgfCAnaXJvbnknIHwgJ3Bvd2VyJyk6IHZvaWQge1xuICAgIHRoaXMuZm9jYWxQYWlyID0gcGFpcjtcbiAgICB0aGlzLmZvY2FsU3R5bGUgPSBzdHlsZTtcbiAgfVxuXG4gIHNldEFjdG9yU3RhdGUoaWQ6IEFjdG9ySWQsIHpvbmU6IFpvbmVJZCwgZmFjaW5nOiBGYWNpbmdEaXIsIHZpc2libGU6IGJvb2xlYW4sIHNuYXAgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmFjdG9ycy5nZXQoaWQpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGEuem9uZSA9IHpvbmU7XG4gICAgYS5mYWNpbmcgPSBmYWNpbmc7XG4gICAgYS52aXNpYmxlSW5CZWF0ID0gdmlzaWJsZTtcbiAgICBhLmdyb3VwLnZpc2libGUgPSB2aXNpYmxlO1xuICAgIGNvbnN0IHBvcyA9IHRoaXMuY29tcHV0ZVNsb3RQb3NpdGlvbih6b25lLCAnYWN0b3InLCBpZCk7XG4gICAgYS50YXJnZXRQb3MuY29weShwb3MpO1xuICAgIGEudGFyZ2V0WWF3ID0gRkFDSU5HX0FOR0xFU1tmYWNpbmddO1xuICAgIGlmIChzbmFwKSB7XG4gICAgICBhLmdyb3VwLnBvc2l0aW9uLmNvcHkocG9zKTtcbiAgICAgIGEuZ3JvdXAucm90YXRpb24ueSA9IGEudGFyZ2V0WWF3O1xuICAgIH1cbiAgICB0aGlzLnJlY29tcHV0ZVpvbmVPZmZzZXRzKCk7XG4gIH1cblxuICBzZXRQcm9wU3RhdGUoaWQ6IFByb3BJZCwgem9uZTogWm9uZUlkLCB2aXNpYmxlOiBib29sZWFuLCBzbmFwID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBwID0gdGhpcy5wcm9wcy5nZXQoaWQpO1xuICAgIGlmICghcCkgcmV0dXJuO1xuICAgIHAuem9uZSA9IHpvbmU7XG4gICAgcC52aXNpYmxlSW5CZWF0ID0gdmlzaWJsZTtcbiAgICBwLmdyb3VwLnZpc2libGUgPSB2aXNpYmxlO1xuICAgIGNvbnN0IHBvcyA9IHRoaXMuY29tcHV0ZVNsb3RQb3NpdGlvbih6b25lLCAncHJvcCcsIGlkKTtcbiAgICBwLnRhcmdldFBvcy5jb3B5KHBvcyk7XG4gICAgaWYgKHNuYXApIHtcbiAgICAgIHAuZ3JvdXAucG9zaXRpb24uY29weShwb3MpO1xuICAgIH1cbiAgICB0aGlzLnJlY29tcHV0ZVpvbmVPZmZzZXRzKCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVTbG90UG9zaXRpb24oem9uZTogWm9uZUlkLCBraW5kOiAnYWN0b3InIHwgJ3Byb3AnLCBpZDogc3RyaW5nKTogVEhSRUUuVmVjdG9yMyB7XG4gICAgY29uc3QgeiA9IFpPTkVfTUFQW3pvbmVdO1xuICAgIGNvbnN0IGJhc2UgPSBuZXcgVEhSRUUuVmVjdG9yMyh6LngsIHoueSwgei56KTtcbiAgICAvLyBPZmZzZXQgcHJvcCBzbGlnaHRseSBzbyBhbiBhY3RvciBhbmQgYSBwcm9wIHNoYXJpbmcgYSB6b25lIGxvb2sgbmF0dXJhbGx5IHN0YWdlZCB0b2dldGhlciFcbiAgICBpZiAoa2luZCA9PT0gJ3Byb3AnKSB7XG4gICAgICBpZiAoaWQgPT09ICdzY3JlZW4nKSB7XG4gICAgICAgIC8vIEZvbGRpbmcgc2NyZWVuIHN0YW5kcyBzbGlnaHRseSBkb3duc3RhZ2UvaW53YXJkIG9mIHRoZSBlYXZlc2Ryb3BwZXIgdG8gc2hpZWxkIHRoZW1cbiAgICAgICAgYmFzZS54ICs9IHpvbmUgPT09ICdzaGFkb3dfYWxjb3ZlJyA/IDAuNTUgOiAtMC40NTtcbiAgICAgICAgYmFzZS56ICs9IDAuNDg7XG4gICAgICB9IGVsc2UgaWYgKGlkID09PSAnZGVzaycpIHtcbiAgICAgICAgYmFzZS56IC09IDAuNDg7XG4gICAgICB9IGVsc2UgaWYgKGlkID09PSAncGlsbGFyJykge1xuICAgICAgICBiYXNlLnggKz0gMC40NjtcbiAgICAgICAgYmFzZS56ICs9IDAuNDI7XG4gICAgICB9IGVsc2UgaWYgKGlkID09PSAnYXJtY2hhaXInKSB7XG4gICAgICAgIGJhc2UueiAtPSAwLjEyO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmFzZTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlWm9uZU9mZnNldHMoKTogdm9pZCB7XG4gICAgLy8gSWYgbXVsdGlwbGUgYWN0b3JzIHNoYXJlIGEgem9uZSwgZmFuIHRoZW0gZ2VudGx5IGFwYXJ0IHNvIHRoZXkgbmV2ZXIgY2xpcFxuICAgIGZvciAoY29uc3QgeiBvZiBaT05FUykge1xuICAgICAgY29uc3Qgb2NjdXBhbnRzOiBBY3RvclZpc3VhbFtdID0gW107XG4gICAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5hY3RvcnMudmFsdWVzKCkpIHtcbiAgICAgICAgaWYgKGEudmlzaWJsZUluQmVhdCAmJiBhLnpvbmUgPT09IHouaWQpIG9jY3VwYW50cy5wdXNoKGEpO1xuICAgICAgfVxuICAgICAgb2NjdXBhbnRzLmZvckVhY2goKGEsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBvZmZzZXRYID0gb2NjdXBhbnRzLmxlbmd0aCA+IDEgPyAoaWR4IC0gKG9jY3VwYW50cy5sZW5ndGggLSAxKSAvIDIpICogMC43MiA6IDA7XG4gICAgICAgIGEudGFyZ2V0UG9zLnNldCh6LnggKyBvZmZzZXRYLCB6LnksIHoueik7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBzZXRTcG90bGlnaHRab25lKGlkOiBTcG90bGlnaHRJZCwgem9uZTogWm9uZUlkIHwgbnVsbCk6IHZvaWQge1xuICAgIGNvbnN0IGwgPSB0aGlzLmxpZ2h0cy5nZXQoaWQpO1xuICAgIGlmICghbCkgcmV0dXJuO1xuICAgIGwuem9uZSA9IHpvbmU7XG4gICAgaWYgKCF6b25lKSB7XG4gICAgICBsLnNwb3RMaWdodC5pbnRlbnNpdHkgPSAwO1xuICAgICAgKGwuY29uZU1lc2gubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwpLm9wYWNpdHkgPSAwO1xuICAgICAgKGwucG9vbE1lc2gubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwpLm9wYWNpdHkgPSAwO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHogPSBaT05FX01BUFt6b25lXTtcbiAgICBsLnRhcmdldE9iai5wb3NpdGlvbi5zZXQoei54LCB6LnksIHoueik7XG4gICAgbC5zcG90TGlnaHQuaW50ZW5zaXR5ID0gMzQ7XG5cbiAgICAvLyBPcmllbnQgdm9sdW1ldHJpYyBjb25lIGZyb20gb3ZlcmhlYWQgcmlnIGxhbXAgdG8gZmxvb3Igem9uZVxuICAgIGNvbnN0IHN0YXJ0ID0gbmV3IFRIUkVFLlZlY3RvcjMobC5yaWdYLCA0LjYyLCBsLnJpZ1opO1xuICAgIGNvbnN0IGVuZCA9IG5ldyBUSFJFRS5WZWN0b3IzKHoueCwgei55ICsgMC4wMiwgei56KTtcbiAgICBjb25zdCBkaXN0ID0gc3RhcnQuZGlzdGFuY2VUbyhlbmQpO1xuICAgIGwuY29uZU1lc2gucG9zaXRpb24uY29weShzdGFydCk7XG4gICAgbC5jb25lTWVzaC5sb29rQXQoZW5kKTtcbiAgICBsLmNvbmVNZXNoLnNjYWxlLnNldCgxLCAxLCBkaXN0KTtcbiAgICAobC5jb25lTWVzaC5tYXRlcmlhbCBhcyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCkub3BhY2l0eSA9IDAuMTQ7XG5cbiAgICBsLnBvb2xNZXNoLnBvc2l0aW9uLnNldCh6LngsIHoueSArIDAuMDI1LCB6LnopO1xuICAgIChsLnBvb2xNZXNoLm1hdGVyaWFsIGFzIFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKS5vcGFjaXR5ID0gMC4zMDtcblxuICAgIGwuaG91c2luZ01lc2gubG9va0F0KGVuZCk7XG4gICAgbC5ob3VzaW5nTWVzaC5yb3RhdGVYKE1hdGguUEkgLyAyKTtcbiAgfVxuXG4gIHRyaWdnZXJDZWxlYnJhdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmNlbGVicmF0ZVRpbWVyID0gMS40O1xuICB9XG5cbiAgdHJpZ2dlck11cm11clNoYWtlKCk6IHZvaWQge1xuICAgIHRoaXMuc2hha2VUaW1lciA9IDAuNDU7XG4gIH1cblxuICBnZXRGb2NhbExpbmVBY3RpdmUoKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLmZvY2FsUGFpcikgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGEgPSB0aGlzLmFjdG9ycy5nZXQodGhpcy5mb2NhbFBhaXJbMF0pO1xuICAgIGNvbnN0IGIgPSB0aGlzLmFjdG9ycy5nZXQodGhpcy5mb2NhbFBhaXJbMV0pO1xuICAgIHJldHVybiBCb29sZWFuKGE/LnZpc2libGVJbkJlYXQgJiYgYj8udmlzaWJsZUluQmVhdCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZvY2FsTGluZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZm9jYWxQYWlyKSB7XG4gICAgICB0aGlzLmZvY2FsTGluZU1hdC5vcGFjaXR5ID0gMDtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgYSA9IHRoaXMuYWN0b3JzLmdldCh0aGlzLmZvY2FsUGFpclswXSk7XG4gICAgY29uc3QgYiA9IHRoaXMuYWN0b3JzLmdldCh0aGlzLmZvY2FsUGFpclsxXSk7XG4gICAgaWYgKCFhIHx8ICFiIHx8ICFhLnZpc2libGVJbkJlYXQgfHwgIWIudmlzaWJsZUluQmVhdCkge1xuICAgICAgdGhpcy5mb2NhbExpbmVNYXQub3BhY2l0eSA9IDA7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgcDEgPSBhLmdyb3VwLnBvc2l0aW9uLmNsb25lKCkuYWRkKG5ldyBUSFJFRS5WZWN0b3IzKDAsIDEuMzUsIDApKTtcbiAgICBjb25zdCBwMiA9IGIuZ3JvdXAucG9zaXRpb24uY2xvbmUoKS5hZGQobmV3IFRIUkVFLlZlY3RvcjMoMCwgMS4zNSwgMCkpO1xuICAgIGNvbnN0IG1pZCA9IHAxLmNsb25lKCkuYWRkKHAyKS5tdWx0aXBseVNjYWxhcigwLjUpO1xuICAgIG1pZC55ICs9IDAuODUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjQpICogMC4wODtcblxuICAgIGNvbnN0IGN1cnZlID0gbmV3IFRIUkVFLlF1YWRyYXRpY0JlemllckN1cnZlMyhwMSwgbWlkLCBwMik7XG4gICAgY29uc3QgbmV4dEdlbyA9IG5ldyBUSFJFRS5UdWJlR2VvbWV0cnkoY3VydmUsIDIyLCAwLjAyOCwgNiwgZmFsc2UpO1xuICAgIHRoaXMuZm9jYWxMaW5lTWVzaC5nZW9tZXRyeS5kaXNwb3NlKCk7XG4gICAgdGhpcy5mb2NhbExpbmVNZXNoLmdlb21ldHJ5ID0gbmV4dEdlbztcblxuICAgIGNvbnN0IGNvbCA9XG4gICAgICB0aGlzLmZvY2FsU3R5bGUgPT09ICdpcm9ueSdcbiAgICAgICAgPyAnI2I1OGNmZidcbiAgICAgICAgOiB0aGlzLmZvY2FsU3R5bGUgPT09ICdwb3dlcidcbiAgICAgICAgICA/ICcjZmY5ZDVjJ1xuICAgICAgICAgIDogJyNmZmRhNzgnO1xuICAgIHRoaXMuZm9jYWxMaW5lTWF0LmNvbG9yLnNldChjb2wpO1xuICAgIHRoaXMuZm9jYWxMaW5lTWF0Lm9wYWNpdHkgPSAwLjM2ICsgMC4xNiAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuMik7XG4gIH1cblxuICB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIGlmICh0aGlzLnRpdGxlTW9kZSkge1xuICAgICAgY29uc3QgYW5nbGUgPSB0aGlzLmVsYXBzZWQgKiAwLjE4O1xuICAgICAgdGhpcy5jYW1lcmEucG9zaXRpb24uc2V0KE1hdGguc2luKGFuZ2xlKSAqIDEwLjYsIDYuOCArIE1hdGguc2luKGFuZ2xlICogMC43KSAqIDAuNCwgTWF0aC5jb3MoYW5nbGUpICogMTAuNik7XG4gICAgICB0aGlzLmNhbWVyYS5sb29rQXQoMCwgMS41LCAwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKHRoaXMuc2hha2VUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5zaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaGFrZVRpbWVyIC0gZHQpO1xuICAgICAgICBjb25zdCBtYWcgPSB0aGlzLnNoYWtlVGltZXIgKiAwLjE2O1xuICAgICAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC54ID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNDIpICogbWFnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jb250cm9scy50YXJnZXQueCA9IFRIUkVFLk1hdGhVdGlscy5sZXJwKHRoaXMuY29udHJvbHMudGFyZ2V0LngsIDAsIE1hdGgubWluKDEsIGR0ICogOCkpO1xuICAgICAgfVxuICAgICAgdGhpcy5jb250cm9scy51cGRhdGUoKTtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGhseSBsZXJwIGFjdG9ycyBhbmQgcHJvcHMgdG8gdGFyZ2V0IHNsb3RzXG4gICAgY29uc3QgbGVycFQgPSBNYXRoLm1pbigxLCBkdCAqIDEwKTtcbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5hY3RvcnMudmFsdWVzKCkpIHtcbiAgICAgIGEuZ3JvdXAucG9zaXRpb24ueCA9IFRIUkVFLk1hdGhVdGlscy5sZXJwKGEuZ3JvdXAucG9zaXRpb24ueCwgYS50YXJnZXRQb3MueCwgbGVycFQpO1xuICAgICAgYS5ncm91cC5wb3NpdGlvbi56ID0gVEhSRUUuTWF0aFV0aWxzLmxlcnAoYS5ncm91cC5wb3NpdGlvbi56LCBhLnRhcmdldFBvcy56LCBsZXJwVCk7XG5cbiAgICAgIGxldCBib3VuY2VZID0gMDtcbiAgICAgIGlmICh0aGlzLmNlbGVicmF0ZVRpbWVyID4gMCkge1xuICAgICAgICBib3VuY2VZID0gTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5lbGFwc2VkICogOS41ICsgYS5pZC5sZW5ndGgpKSAqIDAuMjQgKiBNYXRoLm1pbigxLCB0aGlzLmNlbGVicmF0ZVRpbWVyKTtcbiAgICAgIH1cbiAgICAgIGEuZ3JvdXAucG9zaXRpb24ueSA9IFRIUkVFLk1hdGhVdGlscy5sZXJwKGEuZ3JvdXAucG9zaXRpb24ueSwgYS50YXJnZXRQb3MueSArIGJvdW5jZVksIGxlcnBUKTtcblxuICAgICAgLy8gU2hvcnRlc3QtYW5nbGUgeWF3IGxlcnBcbiAgICAgIGxldCBkaWZmID0gYS50YXJnZXRZYXcgLSBhLmdyb3VwLnJvdGF0aW9uLnk7XG4gICAgICB3aGlsZSAoZGlmZiA+IE1hdGguUEkpIGRpZmYgLT0gTWF0aC5QSSAqIDI7XG4gICAgICB3aGlsZSAoZGlmZiA8IC1NYXRoLlBJKSBkaWZmICs9IE1hdGguUEkgKiAyO1xuICAgICAgYS5ncm91cC5yb3RhdGlvbi55ICs9IGRpZmYgKiBNYXRoLm1pbigxLCBkdCAqIDEyKTtcblxuICAgICAgY29uc3QgaXNTZWwgPSB0aGlzLnNlbGVjdGVkUGllY2U/LnR5cGUgPT09ICdhY3RvcicgJiYgdGhpcy5zZWxlY3RlZFBpZWNlLmlkID09PSBhLmlkO1xuICAgICAgKGEucmluZy5tYXRlcmlhbCBhcyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCkub3BhY2l0eSA9IGlzU2VsID8gMC43NSArIDAuMiAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDYpIDogMC4wO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByb3BzLnZhbHVlcygpKSB7XG4gICAgICBwLmdyb3VwLnBvc2l0aW9uLmxlcnAocC50YXJnZXRQb3MsIGxlcnBUKTtcbiAgICAgIGNvbnN0IGlzU2VsID0gdGhpcy5zZWxlY3RlZFBpZWNlPy50eXBlID09PSAncHJvcCcgJiYgdGhpcy5zZWxlY3RlZFBpZWNlLmlkID09PSBwLmlkO1xuICAgICAgKHAucmluZy5tYXRlcmlhbCBhcyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCkub3BhY2l0eSA9IGlzU2VsID8gMC43NSArIDAuMiAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDYpIDogMC4wO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmNlbGVicmF0ZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jZWxlYnJhdGVUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY2VsZWJyYXRlVGltZXIgLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gSGlnaGxpZ2h0IGZsb29yIGJsb2NraW5nIHpvbmVzIHdoZW4gYSBwaWVjZSBpcyBzZWxlY3RlZCBvciBob3ZlcmVkXG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA0LjIpO1xuICAgIGZvciAoY29uc3QgW3pvbmVJZCwgbWVzaGVzXSBvZiB0aGlzLnpvbmVNZXNoZXMpIHtcbiAgICAgIGNvbnN0IGlzSG92ZXIgPSB0aGlzLmhvdmVyZWRab25lID09PSB6b25lSWQ7XG4gICAgICBjb25zdCBwYWRNYXQgPSBtZXNoZXMucGFkLm1hdGVyaWFsIGFzIFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsO1xuICAgICAgY29uc3QgcmluZ01hdCA9IG1lc2hlcy5yaW5nLm1hdGVyaWFsIGFzIFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsO1xuICAgICAgaWYgKGlzSG92ZXIpIHtcbiAgICAgICAgcGFkTWF0Lm9wYWNpdHkgPSAwLjM2O1xuICAgICAgICByaW5nTWF0Lm9wYWNpdHkgPSAwLjk4O1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNlbGVjdGVkUGllY2UgJiYgIXRoaXMudGl0bGVNb2RlKSB7XG4gICAgICAgIHBhZE1hdC5vcGFjaXR5ID0gMC4xNCArIHB1bHNlICogMC4wOTtcbiAgICAgICAgcmluZ01hdC5vcGFjaXR5ID0gMC42MiArIHB1bHNlICogMC4yMjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHBhZE1hdC5vcGFjaXR5ID0gMC4wODtcbiAgICAgICAgcmluZ01hdC5vcGFjaXR5ID0gMC4zMjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBHZW50bGUgZHVzdCBtb3RlIGRyaWZ0XG4gICAgY29uc3QgcG9zQXR0ciA9IHRoaXMuZHVzdFBvaW50cy5nZW9tZXRyeS5nZXRBdHRyaWJ1dGUoJ3Bvc2l0aW9uJykgYXMgVEhSRUUuQnVmZmVyQXR0cmlidXRlO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcG9zQXR0ci5jb3VudDsgaSsrKSB7XG4gICAgICBsZXQgeSA9IHBvc0F0dHIuZ2V0WShpKSArIGR0ICogMC4wODtcbiAgICAgIGlmICh5ID4gNC42KSB5ID0gMC43NTtcbiAgICAgIHBvc0F0dHIuc2V0WShpLCB5KTtcbiAgICB9XG4gICAgcG9zQXR0ci5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cbiAgICB0aGlzLnVwZGF0ZUZvY2FsTGluZSgpO1xuICB9XG5cbiAgcmVuZGVyKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHRoaXMuc2NlbmUsIHRoaXMuY2FtZXJhKTtcbiAgfVxuXG4gIHJlc2l6ZSA9ICgpOiB2b2lkID0+IHtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMSwgdGhpcy5jb250YWluZXIuY2xpZW50V2lkdGgpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgxLCB0aGlzLmNvbnRhaW5lci5jbGllbnRIZWlnaHQpO1xuICAgIHRoaXMuY2FtZXJhLmFzcGVjdCA9IHcgLyBoO1xuICAgIHRoaXMuY2FtZXJhLnVwZGF0ZVByb2plY3Rpb25NYXRyaXgoKTtcbiAgICB0aGlzLnJlbmRlcmVyLnNldFNpemUodywgaCwgZmFsc2UpO1xuICB9O1xuXG4gIHByaXZhdGUgdXBkYXRlUG9pbnRlcihlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy5wb2ludGVyLnggPSAoKGUuY2xpZW50WCAtIHJlY3QubGVmdCkgLyByZWN0LndpZHRoKSAqIDIgLSAxO1xuICAgIHRoaXMucG9pbnRlci55ID0gLSgoZS5jbGllbnRZIC0gcmVjdC50b3ApIC8gcmVjdC5oZWlnaHQpICogMiArIDE7XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlckRvd24gPSAoZTogUG9pbnRlckV2ZW50KTogdm9pZCA9PiB7XG4gICAgdGhpcy5wb2ludGVyRG93blBvcyA9IHsgeDogZS5jbGllbnRYLCB5OiBlLmNsaWVudFkgfTtcbiAgfTtcblxuICBwcml2YXRlIG9uUG9pbnRlclVwID0gKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICh0aGlzLnRpdGxlTW9kZSkgcmV0dXJuO1xuICAgIGNvbnN0IGR4ID0gZS5jbGllbnRYIC0gdGhpcy5wb2ludGVyRG93blBvcy54O1xuICAgIGNvbnN0IGR5ID0gZS5jbGllbnRZIC0gdGhpcy5wb2ludGVyRG93blBvcy55O1xuICAgIC8vIElnbm9yZSBvcmJpdCBkcmFnc1xuICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA+IDM2KSByZXR1cm47XG5cbiAgICB0aGlzLnVwZGF0ZVBvaW50ZXIoZSk7XG4gICAgdGhpcy5yYXljYXN0ZXIuc2V0RnJvbUNhbWVyYSh0aGlzLnBvaW50ZXIsIHRoaXMuY2FtZXJhKTtcblxuICAgIC8vIDEuIENoZWNrIGRpcmVjdCBjbGljayBvbiBhbiBhY3RvciBvciBwcm9wIGZpcnN0ICh1bmxlc3MgdXNlciBpcyBwbGFjaW5nIGEgc3BvdGxpZ2h0IG9udG8gYSB6b25lKVxuICAgIGlmICh0aGlzLnNlbGVjdGVkUGllY2U/LnR5cGUgIT09ICdzcG90bGlnaHQnKSB7XG4gICAgICBjb25zdCBwaWVjZVRhcmdldHM6IFRIUkVFLk9iamVjdDNEW10gPSBbXTtcbiAgICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmFjdG9ycy52YWx1ZXMoKSkgaWYgKGEudmlzaWJsZUluQmVhdCkgcGllY2VUYXJnZXRzLnB1c2goYS5ncm91cCk7XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wcm9wcy52YWx1ZXMoKSkgaWYgKHAudmlzaWJsZUluQmVhdCkgcGllY2VUYXJnZXRzLnB1c2gocC5ncm91cCk7XG5cbiAgICAgIGNvbnN0IHBpZWNlSGl0cyA9IHRoaXMucmF5Y2FzdGVyLmludGVyc2VjdE9iamVjdHMocGllY2VUYXJnZXRzLCB0cnVlKTtcbiAgICAgIGlmIChwaWVjZUhpdHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCB1ZCA9IHBpZWNlSGl0c1swXS5vYmplY3QudXNlckRhdGE7XG4gICAgICAgIGlmICh1ZD8ua2luZCA9PT0gJ2FjdG9yJyB8fCB1ZD8ua2luZCA9PT0gJ3Byb3AnKSB7XG4gICAgICAgICAgLy8gSWYgY2xpY2tpbmcgYSBESUZGRVJFTlQgcGllY2UsIHNlbGVjdCBpdDsgaWYgY2xpY2tpbmcgdGhlIHNhbWUgcGllY2UncyB6b25lLCBmYWxsIHRocm91Z2hcbiAgICAgICAgICBpZiAoIXRoaXMuc2VsZWN0ZWRQaWVjZSB8fCB0aGlzLnNlbGVjdGVkUGllY2UuaWQgIT09IHVkLnBpZWNlSWQpIHtcbiAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0UGllY2UodWQua2luZCwgdWQucGllY2VJZCk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQ2hlY2sgYmxvY2tpbmcgem9uZXMgb24gZmxvb3IvYmFsY29ueVxuICAgIGNvbnN0IHpvbmVIaXRzID0gdGhpcy5yYXljYXN0ZXIuaW50ZXJzZWN0T2JqZWN0cyhcbiAgICAgIEFycmF5LmZyb20odGhpcy56b25lTWVzaGVzLnZhbHVlcygpKS5tYXAoKHopID0+IHouaGl0KSxcbiAgICAgIGZhbHNlLFxuICAgICk7XG4gICAgaWYgKHpvbmVIaXRzLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IHpvbmVJZCA9IHpvbmVIaXRzWzBdLm9iamVjdC51c2VyRGF0YT8uem9uZUlkIGFzIFpvbmVJZCB8IHVuZGVmaW5lZDtcbiAgICAgIGlmICh6b25lSWQpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25DbGlja1pvbmUoem9uZUlkKTtcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJNb3ZlID0gKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICh0aGlzLnRpdGxlTW9kZSkgcmV0dXJuO1xuICAgIHRoaXMudXBkYXRlUG9pbnRlcihlKTtcbiAgICB0aGlzLnJheWNhc3Rlci5zZXRGcm9tQ2FtZXJhKHRoaXMucG9pbnRlciwgdGhpcy5jYW1lcmEpO1xuXG4gICAgY29uc3Qgem9uZUhpdHMgPSB0aGlzLnJheWNhc3Rlci5pbnRlcnNlY3RPYmplY3RzKFxuICAgICAgQXJyYXkuZnJvbSh0aGlzLnpvbmVNZXNoZXMudmFsdWVzKCkpLm1hcCgoeikgPT4gei5oaXQpLFxuICAgICAgZmFsc2UsXG4gICAgKTtcbiAgICBpZiAoem9uZUhpdHMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3Qgem9uZUlkID0gem9uZUhpdHNbMF0ub2JqZWN0LnVzZXJEYXRhPy56b25lSWQgYXMgWm9uZUlkO1xuICAgICAgdGhpcy5ob3ZlcmVkWm9uZSA9IHpvbmVJZDtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uSG92ZXJab25lKHpvbmVJZCwgZS5jbGllbnRYIC0gcmVjdC5sZWZ0LCBlLmNsaWVudFkgLSByZWN0LnRvcCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmhvdmVyZWRab25lICE9PSBudWxsKSB7XG4gICAgICB0aGlzLmhvdmVyZWRab25lID0gbnVsbDtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uSG92ZXJab25lKG51bGwsIDAsIDApO1xuICAgIH1cbiAgfTtcbn1cbiIsICJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgV2FybXVwT3B0aW9ucyB7XG4gIHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBzY2VuZTogVEhSRUUuU2NlbmU7XG4gIGNhbWVyYTogVEhSRUUuQ2FtZXJhO1xuICBkZWZlcnJlZE9iamVjdHM/OiBUSFJFRS5PYmplY3QzRFtdO1xuICB0ZXh0dXJlcz86IFRIUkVFLlRleHR1cmVbXTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHdhcm11cFNoYWRlcnMoe1xuICByZW5kZXJlcixcbiAgc2NlbmUsXG4gIGNhbWVyYSxcbiAgZGVmZXJyZWRPYmplY3RzID0gW10sXG4gIHRleHR1cmVzID0gW10sXG59OiBXYXJtdXBPcHRpb25zKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHNhdmVkU3RhdGU6IEFycmF5PHtcbiAgICBvYmo6IFRIUkVFLk9iamVjdDNEO1xuICAgIHZpc2libGU6IGJvb2xlYW47XG4gICAgZnJ1c3R1bUN1bGxlZDogYm9vbGVhbjtcbiAgfT4gPSBbXTtcblxuICBjb25zdCBsaXZlVmlzaWJsZUxpZ2h0cyA9IG5ldyBTZXQ8VEhSRUUuTGlnaHQ+KCk7XG4gIHNjZW5lLnRyYXZlcnNlVmlzaWJsZSgob2JqKSA9PiB7XG4gICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLkxpZ2h0KSBsaXZlVmlzaWJsZUxpZ2h0cy5hZGQob2JqKTtcbiAgfSk7XG5cbiAgY29uc3Qgc3RhZ2luZ0dyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHN0YWdpbmdHcm91cC5uYW1lID0gJ19TaGFkZXJXYXJtdXBTdGFnaW5nJztcbiAgZm9yIChjb25zdCBvYmogb2YgZGVmZXJyZWRPYmplY3RzKSB7XG4gICAgaWYgKCFvYmoucGFyZW50KSBzdGFnaW5nR3JvdXAuYWRkKG9iaik7XG4gIH1cbiAgaWYgKHN0YWdpbmdHcm91cC5jaGlsZHJlbi5sZW5ndGggPiAwKSBzY2VuZS5hZGQoc3RhZ2luZ0dyb3VwKTtcblxuICB0cnkge1xuICAgIHNjZW5lLnRyYXZlcnNlKChvYmopID0+IHtcbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5MaWdodCkge1xuICAgICAgICBpZiAob2JqLnZpc2libGUgJiYgIWxpdmVWaXNpYmxlTGlnaHRzLmhhcyhvYmopKSB7XG4gICAgICAgICAgc2F2ZWRTdGF0ZS5wdXNoKHtcbiAgICAgICAgICAgIG9iaixcbiAgICAgICAgICAgIHZpc2libGU6IG9iai52aXNpYmxlLFxuICAgICAgICAgICAgZnJ1c3R1bUN1bGxlZDogb2JqLmZydXN0dW1DdWxsZWQsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgb2JqLnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuQ2FtZXJhKSByZXR1cm47XG4gICAgICBpZiAoIW9iai52aXNpYmxlIHx8IG9iai5mcnVzdHVtQ3VsbGVkKSB7XG4gICAgICAgIHNhdmVkU3RhdGUucHVzaCh7XG4gICAgICAgICAgb2JqLFxuICAgICAgICAgIHZpc2libGU6IG9iai52aXNpYmxlLFxuICAgICAgICAgIGZydXN0dW1DdWxsZWQ6IG9iai5mcnVzdHVtQ3VsbGVkLFxuICAgICAgICB9KTtcbiAgICAgICAgb2JqLnZpc2libGUgPSB0cnVlO1xuICAgICAgICBvYmouZnJ1c3R1bUN1bGxlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCB0ZXggb2YgdGV4dHVyZXMpIHJlbmRlcmVyLmluaXRUZXh0dXJlKHRleCk7XG5cbiAgICBhd2FpdCByZW5kZXJlci5jb21waWxlQXN5bmMoc2NlbmUsIGNhbWVyYSk7XG4gICAgcmVuZGVyZXIucmVuZGVyKHNjZW5lLCBjYW1lcmEpO1xuICAgIGF3YWl0IG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gcmVzb2x2ZSgpKSk7XG4gIH0gZmluYWxseSB7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBzYXZlZFN0YXRlKSB7XG4gICAgICBlbnRyeS5vYmoudmlzaWJsZSA9IGVudHJ5LnZpc2libGU7XG4gICAgICBlbnRyeS5vYmouZnJ1c3R1bUN1bGxlZCA9IGVudHJ5LmZydXN0dW1DdWxsZWQ7XG4gICAgfVxuICAgIGlmIChzdGFnaW5nR3JvdXAucGFyZW50KSB7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIFsuLi5zdGFnaW5nR3JvdXAuY2hpbGRyZW5dKSBzdGFnaW5nR3JvdXAucmVtb3ZlKGNoaWxkKTtcbiAgICAgIHNjZW5lLnJlbW92ZShzdGFnaW5nR3JvdXApO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUFBLFlBQVlBLFlBQVc7OztBQzREdkIsSUFBTSwwQkFBMEI7QUFHaEMsSUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsU0FBUyxnQkFBOEM7QUFDckQsU0FBUSxXQUErQztBQUN6RDtBQUVBLFNBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osTUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsV0FBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsRUFDM0Q7QUFDQSxTQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxRQUFJLFVBQVU7QUFDZCxVQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFVBQUksUUFBUztBQUNiLGdCQUFVO0FBQ1YsdUJBQWlCLElBQUksT0FBTztBQUM1QixjQUFRO0FBQUEsUUFDTjtBQUFBLE1BQ0Y7QUFDQSxhQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzVDLEdBQUcsdUJBQXVCO0FBRTFCLFlBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsTUFDQyxDQUFDLFVBQVU7QUFDVCxxQkFBYSxLQUFLO0FBQ2xCLFlBQUksQ0FBQyxTQUFTO0FBQ1osb0JBQVU7QUFDVixrQkFBUSxLQUFLO0FBQUEsUUFDZjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLENBQUMsUUFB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
