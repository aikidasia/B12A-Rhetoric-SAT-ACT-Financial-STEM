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

  // src/data/briefs.ts
  var SYNTHESIS_BRIEFS = [
    {
      id: "arch-materials",
      topic: "Architecture",
      goalPrefix: "The student wants to ",
      actionVerb: "emphasize the contrast",
      goalSuffix: " between two architects\u2019 primary building materials.",
      checklistVerbLabel: "Highlight: contrast",
      cards: [
        {
          id: "arch-1",
          tag: "ARCHITECT A",
          color: "coral",
          text: "Architect Elena Morales constructs civic pavilions from compacted rammed earth, prized for its dense thermal mass.",
          relevant: true
        },
        {
          id: "arch-2",
          tag: "LOCATION",
          color: "amber",
          text: "Morales opened her studio in Tucson, Arizona, in 2014 after studying arid-climate urbanism.",
          relevant: false
        },
        {
          id: "arch-3",
          tag: "ARCHITECT B",
          color: "teal",
          text: "Architect Kenji Takahashi builds library halls using lightweight cross-laminated timber panels milled from regional cedar.",
          relevant: true
        },
        {
          id: "arch-4",
          tag: "AWARDS",
          color: "indigo",
          text: "Both Morales and Takahashi were shortlisted for the 2023 Civic Design Prize.",
          relevant: false
        },
        {
          id: "arch-5",
          tag: "SCHEDULE",
          color: "sage",
          text: "Takahashi\u2019s cedar panels can be prefabricated off-site in roughly three weeks.",
          relevant: false
        }
      ],
      options: [
        {
          id: "A",
          text: "Architects Elena Morales and Kenji Takahashi were both shortlisted for the 2023 Civic Design Prize for their civic buildings.",
          isCorrect: false,
          editorialNote: "Factually true, but it highlights a shared award rather than contrasting their materials."
        },
        {
          id: "B",
          text: "Whereas Elena Morales relies on dense, heat-storing rammed earth for her pavilions, Kenji Takahashi builds with lightweight cross-laminated cedar timber.",
          isCorrect: true,
          editorialNote: "Approved! Directly contrasts Morales\u2019s dense rammed earth with Takahashi\u2019s lightweight timber."
        },
        {
          id: "C",
          text: "Elena Morales, who opened her Tucson studio in 2014, favors compacted rammed earth because of its strong thermal mass.",
          isCorrect: false,
          editorialNote: "True, but it only covers one architect\u2014missing the second half of the contrast."
        },
        {
          id: "D",
          text: "Kenji Takahashi\u2019s cross-laminated cedar timber panels can be prefabricated off-site in three weeks before assembly.",
          isCorrect: false,
          editorialNote: "Accurate detail, but it focuses on construction speed instead of contrasting two materials."
        }
      ]
    },
    {
      id: "marine-tubeworms",
      topic: "Marine Biology",
      goalPrefix: "The student wants to ",
      actionVerb: "explain the cause",
      goalSuffix: " of how giant deep-sea tubeworms survive without sunlight.",
      checklistVerbLabel: "Highlight: explain cause",
      cards: [
        {
          id: "mar-1",
          tag: "HABITAT",
          color: "teal",
          text: "Giant tubeworms cluster around deep-sea hydrothermal vents more than 2,400 meters below the ocean surface, where no sunlight penetrates.",
          relevant: true
        },
        {
          id: "mar-2",
          tag: "ANATOMY",
          color: "coral",
          text: "Adult tubeworms lack a mouth, stomach, or digestive tract of their own.",
          relevant: false
        },
        {
          id: "mar-3",
          tag: "MECHANISM",
          color: "amber",
          text: "Inside their bodies, symbiotic bacteria convert hydrogen sulfide from the vents into organic nutrients through chemosynthesis.",
          relevant: true
        },
        {
          id: "mar-4",
          tag: "SIZE",
          color: "indigo",
          text: "Some individual tubeworms grow taller than two meters within a few years.",
          relevant: false
        },
        {
          id: "mar-5",
          tag: "COLOR",
          color: "sage",
          text: "Their bright crimson plumes contain hemoglobin that absorbs dissolved gases from the water.",
          relevant: false
        }
      ],
      options: [
        {
          id: "A",
          text: "Growing over two meters tall, giant tubeworms display bright crimson plumes around hydrothermal vents.",
          isCorrect: false,
          editorialNote: "True description of size and color, but it never explains how they survive without sunlight."
        },
        {
          id: "B",
          text: "Giant tubeworms live more than 2,400 meters below the ocean surface and lack mouths or digestive tracts.",
          isCorrect: false,
          editorialNote: "Factually accurate, but it states the mystery without explaining the cause of their survival."
        },
        {
          id: "C",
          text: "Although no sunlight reaches their deep-sea hydrothermal vents, giant tubeworms survive because internal symbiotic bacteria turn vent hydrogen sulfide into nutrients via chemosynthesis.",
          isCorrect: true,
          editorialNote: "Approved! Clearly explains the biological cause\u2014chemosynthetic bacteria\u2014behind sunlight-free survival."
        },
        {
          id: "D",
          text: "Deep-sea hydrothermal vents release hydrogen sulfide into cold ocean water more than 2,400 meters down.",
          isCorrect: false,
          editorialNote: "True about the vents, but it leaves out the tubeworms and the symbiotic mechanism."
        }
      ]
    },
    {
      id: "astro-exoplanet",
      topic: "Astronomy",
      goalPrefix: "The student wants to ",
      actionVerb: "introduce the discovery",
      goalSuffix: " of exoplanet Pelagios-4b to readers unfamiliar with it.",
      checklistVerbLabel: "Highlight: introduce",
      cards: [
        {
          id: "ast-1",
          tag: "IDENTITY",
          color: "indigo",
          text: "Pelagios-4b is a temperate rocky-and-ocean exoplanet orbiting a red dwarf star 94 light-years from Earth.",
          relevant: true
        },
        {
          id: "ast-2",
          tag: "DISCOVERY",
          color: "teal",
          text: "Astronomer Nadia Okafor\u2019s team identified Pelagios-4b in 2024 using infrared transit spectroscopy.",
          relevant: true
        },
        {
          id: "ast-3",
          tag: "ORBIT",
          color: "amber",
          text: "The planet completes one orbit around its host star every 19 Earth days.",
          relevant: false
        },
        {
          id: "ast-4",
          tag: "TELESCOPE",
          color: "coral",
          text: "The team logged 42 hours of observing time on the Atacama Infrared Array.",
          relevant: false
        },
        {
          id: "ast-5",
          tag: "FOLLOW-UP",
          color: "sage",
          text: "A second observing campaign is scheduled to measure cloud-top temperatures next winter.",
          relevant: false
        }
      ],
      options: [
        {
          id: "A",
          text: "In 2024, astronomer Nadia Okafor\u2019s team used infrared transit spectroscopy to discover Pelagios-4b, a temperate ocean-bearing exoplanet orbiting a red dwarf star 94 light-years away.",
          isCorrect: true,
          editorialNote: "Approved! Properly introduces what Pelagios-4b is and how it was discovered for a new audience."
        },
        {
          id: "B",
          text: "Pelagios-4b completes an orbit every 19 Earth days, and researchers plan to measure its cloud-top temperatures next winter.",
          isCorrect: false,
          editorialNote: "Assumes the reader already knows what Pelagios-4b is\u2014doesn\u2019t introduce the discovery."
        },
        {
          id: "C",
          text: "Nadia Okafor\u2019s research group spent 42 hours collecting data at the Atacama Infrared Array in 2024.",
          isCorrect: false,
          editorialNote: "True, but it focuses on telescope hours and never even names or defines Pelagios-4b."
        },
        {
          id: "D",
          text: "Infrared transit spectroscopy is an observational technique used during a 42-hour campaign on a red dwarf star.",
          isCorrect: false,
          editorialNote: "Describes the method, not the introduction of the newly discovered exoplanet."
        }
      ]
    },
    {
      id: "botany-similarity",
      topic: "Botany",
      goalPrefix: "The student wants to ",
      actionVerb: "emphasize a similarity",
      goalSuffix: " in how two arid-region plants conserve moisture.",
      checklistVerbLabel: "Highlight: similarity",
      cards: [
        {
          id: "bot-1",
          tag: "PLANT A",
          color: "sage",
          text: "The Sonoran saguaro opens its leaf pores only at night to take in carbon dioxide while temperatures are cool.",
          relevant: true
        },
        {
          id: "bot-2",
          tag: "LIFESPAN",
          color: "amber",
          text: "A mature saguaro can live for more than 150 years and weigh several tons.",
          relevant: false
        },
        {
          id: "bot-3",
          tag: "PLANT B",
          color: "teal",
          text: "The highland jade agave likewise keeps its pores sealed during scorching afternoons, opening them after sunset to limit water loss.",
          relevant: true
        },
        {
          id: "bot-4",
          tag: "POLLINATION",
          color: "coral",
          text: "Saguaro blossoms are pollinated primarily by nectar-feeding bats and white-winged doves.",
          relevant: false
        },
        {
          id: "bot-5",
          tag: "BLOOM",
          color: "indigo",
          text: "Unlike the saguaro, which flowers annually, the highland jade agave flowers only once at the end of its life.",
          relevant: false
        }
      ],
      options: [
        {
          id: "A",
          text: "Whereas the Sonoran saguaro flowers every year, the highland jade agave blooms only once at the end of its life.",
          isCorrect: false,
          editorialNote: "Trap! That emphasizes a difference in flowering, not a similarity in conserving moisture."
        },
        {
          id: "B",
          text: "The Sonoran saguaro can live for over 150 years and relies on bats and doves for pollination.",
          isCorrect: false,
          editorialNote: "Factually true, but it mentions only one plant and ignores moisture conservation."
        },
        {
          id: "C",
          text: "Desert plants such as the highland jade agave survive scorching afternoons in arid regions by adapting their biology.",
          isCorrect: false,
          editorialNote: "Too vague and omits the saguaro\u2014doesn\u2019t draw a concrete similarity between both plants."
        },
        {
          id: "D",
          text: "Both the Sonoran saguaro and the highland jade agave conserve moisture by keeping their pores closed in daytime heat and opening them only at night.",
          isCorrect: true,
          editorialNote: "Approved! Names both plants and clearly highlights their shared nocturnal pore-opening strategy."
        }
      ]
    },
    {
      id: "lit-serialization",
      topic: "Publishing History",
      goalPrefix: "The student wants to ",
      actionVerb: "highlight a shift",
      goalSuffix: " in how nineteenth-century readers accessed new novels.",
      checklistVerbLabel: "Highlight: shift",
      cards: [
        {
          id: "lit-1",
          tag: "BEFORE",
          color: "coral",
          text: "In the early 1820s, newly printed novels were sold mainly as costly three-volume bound sets affordable only to wealthy buyers or private clubs.",
          relevant: true
        },
        {
          id: "lit-2",
          tag: "AFTER",
          color: "teal",
          text: "By the 1840s, publishers began releasing novels in inexpensive monthly paperbound installments that working-class readers could buy for a shilling.",
          relevant: true
        },
        {
          id: "lit-3",
          tag: "ARTWORK",
          color: "amber",
          text: "Many monthly installments included two etched illustrations wrapped in green or yellow paper covers.",
          relevant: false
        },
        {
          id: "lit-4",
          tag: "PACING",
          color: "indigo",
          text: "Authors often ended each chapter on a suspenseful cliffhanger to encourage readers to buy the next issue.",
          relevant: false
        },
        {
          id: "lit-5",
          tag: "PRINT RUN",
          color: "sage",
          text: "Steam-powered rotary presses sped up newspaper production across London and Manchester.",
          relevant: false
        }
      ],
      options: [
        {
          id: "A",
          text: "Nineteenth-century monthly novel installments frequently featured two etched illustrations and cliffhanger chapter endings.",
          isCorrect: false,
          editorialNote: "True details about installments, but it doesn\u2019t show a historical shift from earlier access."
        },
        {
          id: "B",
          text: "Access to new novels broadened dramatically between the 1820s and 1840s as publishers moved from costly three-volume sets to affordable monthly installments.",
          isCorrect: true,
          editorialNote: "Approved! Captures the clear before-and-after shift in how readers accessed new novels."
        },
        {
          id: "C",
          text: "In the early 1820s, private clubs and wealthy buyers purchased new novels in expensive three-volume bound editions.",
          isCorrect: false,
          editorialNote: "Covers only the \u201Cbefore\u201D state\u2014missing the shift to the 1840s format."
        },
        {
          id: "D",
          text: "Steam-powered rotary presses accelerated newspaper printing in London and Manchester during the nineteenth century.",
          isCorrect: false,
          editorialNote: "Factually accurate, but it\u2019s about newspaper presses rather than readers\u2019 access to novels."
        }
      ]
    },
    {
      id: "acoustics-panels",
      topic: "Acoustic Design",
      goalPrefix: "The student wants to ",
      actionVerb: "contrast the primary functions",
      goalSuffix: " of two types of concert-hall wall panels.",
      checklistVerbLabel: "Highlight: contrast",
      cards: [
        {
          id: "aco-1",
          tag: "PANEL A",
          color: "indigo",
          text: "Porous acoustic absorbers trap sound waves inside mineral wool to dampen unwanted echoes and shorten reverberation.",
          relevant: true
        },
        {
          id: "aco-2",
          tag: "PANEL B",
          color: "amber",
          text: "Sculpted wooden diffusers scatter sound waves evenly in multiple directions to preserve a room\u2019s natural warmth without deadening it.",
          relevant: true
        },
        {
          id: "aco-3",
          tag: "PLACEMENT",
          color: "sage",
          text: "Acoustic engineer Tomas Lindholm installs both panel types along the upper side walls of mid-sized recital halls.",
          relevant: false
        },
        {
          id: "aco-4",
          tag: "FINISH",
          color: "coral",
          text: "Diffuser blocks are often carved from kiln-dried birch or white oak.",
          relevant: false
        },
        {
          id: "aco-5",
          tag: "TESTING",
          color: "teal",
          text: "Engineers verify hall acoustics by recording impulse responses with omnidirectional microphones.",
          relevant: false
        }
      ],
      options: [
        {
          id: "A",
          text: "While porous absorbers trap sound energy to dampen echoes, sculpted wooden diffusers scatter waves evenly to preserve a hall\u2019s acoustic warmth.",
          isCorrect: true,
          editorialNote: "Approved! Sharply contrasts the core function of absorbers versus diffusers."
        },
        {
          id: "B",
          text: "Acoustic engineer Tomas Lindholm mounts both absorbers and diffusers along the upper walls of mid-sized recital halls.",
          isCorrect: false,
          editorialNote: "True about placement, but it doesn\u2019t contrast what each panel actually does to sound."
        },
        {
          id: "C",
          text: "Sculpted wooden diffusers, commonly carved from birch or white oak, are tested using omnidirectional microphones.",
          isCorrect: false,
          editorialNote: "Mentions materials and testing for only one panel\u2014fails to contrast functions."
        },
        {
          id: "D",
          text: "Concert-hall engineers use mineral wool and kiln-dried wood to construct specialized wall treatments.",
          isCorrect: false,
          editorialNote: "Lists materials without contrasting how the two panel types handle sound waves."
        }
      ]
    },
    {
      id: "paleo-study",
      topic: "Paleobotany",
      goalPrefix: "The student wants to ",
      actionVerb: "present the study and its findings",
      goalSuffix: " on fossilized Arctic tree rings.",
      checklistVerbLabel: "Highlight: study & findings",
      cards: [
        {
          id: "pal-1",
          tag: "THE STUDY",
          color: "teal",
          text: "In 2025, paleobotanist Priya Subramanian analyzed 64 fossilized redwood stumps excavated from an ancient Arctic island.",
          relevant: true
        },
        {
          id: "pal-2",
          tag: "FINDING",
          color: "coral",
          text: "Her ring-width measurements revealed wide, uninterrupted annual growth rings indicating mild, ice-free summers 45 million years ago.",
          relevant: true
        },
        {
          id: "pal-3",
          tag: "EXPEDITION",
          color: "amber",
          text: "Field crews reached the excavation site by bush plane during a brief six-week summer window.",
          relevant: false
        },
        {
          id: "pal-4",
          tag: "STORAGE",
          color: "indigo",
          text: "Several well-preserved core samples are now archived at the Northern Natural History Museum.",
          relevant: false
        },
        {
          id: "pal-5",
          tag: "PRESERVATION",
          color: "sage",
          text: "Fine volcanic silt buried the forest floor quickly, shielding the wood from decay.",
          relevant: false
        }
      ],
      options: [
        {
          id: "A",
          text: "Volcanic silt rapidly buried an ancient Arctic forest floor, preserving redwood stumps that are now stored in a museum.",
          isCorrect: false,
          editorialNote: "Explains preservation and storage, but omits both the study and its climate findings."
        },
        {
          id: "B",
          text: "During a six-week summer expedition, crews flew by bush plane to excavate 64 fossilized redwood stumps.",
          isCorrect: false,
          editorialNote: "Describes fieldwork logistics without presenting what the study actually found."
        },
        {
          id: "C",
          text: "Forty-five million years ago, the Arctic experienced mild, ice-free summers capable of supporting lush redwood growth.",
          isCorrect: false,
          editorialNote: "States the conclusion, but never presents the study or researcher behind the finding."
        },
        {
          id: "D",
          text: "In a 2025 study of 64 fossilized Arctic redwood stumps, Priya Subramanian found wide annual growth rings pointing to mild, ice-free summers 45 million years ago.",
          isCorrect: true,
          editorialNote: "Approved! Presents both the 2025 study and its key ring-width findings cleanly."
        }
      ]
    },
    {
      id: "urban-example",
      topic: "Urban Planning",
      goalPrefix: "The student wants to ",
      actionVerb: "provide a concrete example",
      goalSuffix: " of passive cooling architecture lowering street temperatures.",
      checklistVerbLabel: "Highlight: concrete example",
      cards: [
        {
          id: "urb-1",
          tag: "CONCEPT",
          color: "sage",
          text: "Passive cooling urban design lowers outdoor heat without relying on mechanical air-conditioning.",
          relevant: true
        },
        {
          id: "urb-2",
          tag: "EXAMPLE",
          color: "coral",
          text: "In Cordoba\u2019s Old Quarter, narrow whitewashed alleys paired with shaded courtyard awnings drop midday street temperatures by up to 6\xB0C.",
          relevant: true
        },
        {
          id: "urb-3",
          tag: "POLICY",
          color: "indigo",
          text: "Municipal planners across twelve Mediterranean cities drafted new heat-resilience guidelines in 2023.",
          relevant: false
        },
        {
          id: "urb-4",
          tag: "TOURISM",
          color: "amber",
          text: "Cordoba\u2019s annual spring courtyard festival draws tens of thousands of visitors each May.",
          relevant: false
        },
        {
          id: "urb-5",
          tag: "COST",
          color: "teal",
          text: "Mechanical cooling systems account for a large share of peak summer electricity demand.",
          relevant: false
        }
      ],
      options: [
        {
          id: "A",
          text: "Passive cooling urban design reduces outdoor heat without the heavy electricity demand of mechanical air-conditioning.",
          isCorrect: false,
          editorialNote: "Defines the general concept accurately, but gives no concrete real-world example."
        },
        {
          id: "B",
          text: "Twelve Mediterranean cities adopted updated heat-resilience guidelines in 2023 to prepare for warmer summers.",
          isCorrect: false,
          editorialNote: "Mentions policy guidelines rather than a concrete example of passive cooling lowering street heat."
        },
        {
          id: "C",
          text: "As a concrete example of passive cooling, Cordoba\u2019s narrow whitewashed alleys and shaded courtyard awnings lower midday street temperatures by up to 6\xB0C without mechanical air-conditioning.",
          isCorrect: true,
          editorialNote: "Approved! Delivers a specific, measurable example of passive cooling lowering street temperatures."
        },
        {
          id: "D",
          text: "Cordoba\u2019s Old Quarter hosts a celebrated spring courtyard festival that attracts tens of thousands of visitors every May.",
          isCorrect: false,
          editorialNote: "True about Cordoba, but it focuses on tourism instead of passive cooling temperatures."
        }
      ]
    }
  ];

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

  // src/audio/deskAudio.ts
  var AUDIO_TRACKS = {
    bgm_desk: "assets/audio/bgm_desk.mp3",
    paper_rustle: "assets/audio/paper_rustle.wav",
    pen_strike: "assets/audio/pen_strike.wav",
    pen_unstrike: "assets/audio/pen_unstrike.wav",
    highlighter: "assets/audio/highlighter.wav",
    stamp_thud: "assets/audio/stamp_thud.wav",
    ink_smudge: "assets/audio/ink_smudge.wav",
    confetti_chime: "assets/audio/confetti_chime.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var DeskAudio = class {
    audio;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.72,
        muteStorageKey: "synthesis_desk_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async unlockAndStartBgm() {
      this.audio.unlock();
      await this.ensureLoaded();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm_desk", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    ensureLoaded() {
      if (this.loaded) return Promise.resolve();
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load(AUDIO_TRACKS).then(() => {
          this.loaded = true;
        }).catch(() => {
          this.loaded = true;
        });
      }
      return this.loadingPromise;
    }
    playSfx(key, opts) {
      this.audio.unlock();
      if (!this.loaded) {
        void this.ensureLoaded();
        return;
      }
      this.audio.playSfx(key, {
        volume: opts?.volume ?? 0.85,
        jitter: opts?.jitter ?? 0.04
      });
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/vfx/deskCanvas.ts
  var CONFETTI_PALETTE = [
    "#E5A93B",
    // amber gold
    "#2E7D6F",
    // editorial teal
    "#D65A47",
    // warm coral
    "#3D5A80",
    // deep slate blue
    "#F4E8C1",
    // cream cardstock
    "#C0392B"
    // stamp crimson
  ];
  var DeskCanvasVfx = class {
    canvas;
    ctx;
    vfxCanvas;
    vfxCtx;
    width = 1280;
    height = 720;
    dpr = 1;
    bgImage;
    bgLoaded = false;
    confetti = [];
    inkDrops = [];
    sparkles = [];
    dust = [];
    breezes = [];
    stampRings = [];
    elapsed = 0;
    breezeTimer = 3.8;
    onBreezeCallback;
    constructor(canvas, onBreeze, vfxCanvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D context for desk canvas");
      }
      this.ctx = context;
      this.vfxCanvas = vfxCanvas ?? null;
      this.vfxCtx = this.vfxCanvas ? this.vfxCanvas.getContext("2d") : null;
      this.onBreezeCallback = onBreeze;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImage.src = "assets/backgrounds/desk_surface.png";
      this.resize();
      this.initDustMotes();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (this.vfxCanvas && this.vfxCtx) {
        this.vfxCanvas.width = Math.round(this.width * this.dpr);
        this.vfxCanvas.height = Math.round(this.height * this.dpr);
        this.vfxCanvas.style.width = `${this.width}px`;
        this.vfxCanvas.style.height = `${this.height}px`;
        this.vfxCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      }
    }
    initDustMotes() {
      this.dust = [];
      for (let i = 0; i < 24; i++) {
        this.dust.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: 6 + Math.random() * 10,
          vy: 3 + Math.random() * 6,
          r: 1.2 + Math.random() * 2.2,
          alpha: 0.14 + Math.random() * 0.2,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    spawnConfettiBurst(x, y) {
      this.stampRings.push({
        x,
        y,
        r: 22,
        maxR: 130,
        life: 0,
        maxLife: 0.42
      });
      const count = 64;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.25;
        const speed = 150 + Math.random() * 340;
        this.confetti.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 130,
          w: 6 + Math.random() * 6,
          h: 4 + Math.random() * 4,
          color: CONFETTI_PALETTE[i % CONFETTI_PALETTE.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10,
          tilt: Math.random() * Math.PI,
          vtilt: 5 + Math.random() * 8,
          life: 0,
          maxLife: 1.25 + Math.random() * 0.75
        });
      }
    }
    spawnInkSmudge(x, y) {
      const count = 26;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 55 + Math.random() * 190;
        this.inkDrops.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 2.5 + Math.random() * 6,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35
        });
      }
    }
    spawnHighlightSparkles(x, y) {
      for (let i = 0; i < 16; i++) {
        const angle = -Math.PI * 0.15 + (Math.random() - 0.5) * Math.PI * 1.4;
        const speed = 40 + Math.random() * 110;
        this.sparkles.push({
          x: x + (Math.random() - 0.5) * 48,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 20,
          r: 2 + Math.random() * 3,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.3
        });
      }
    }
    triggerBreeze() {
      for (let i = 0; i < 3; i++) {
        this.breezes.push({
          x: -140 - i * 90,
          y: this.height * (0.2 + i * 0.26) + (Math.random() - 0.5) * 40,
          vx: 420 + Math.random() * 140,
          vy: 35 + Math.random() * 25,
          length: 130 + Math.random() * 90,
          life: 0,
          maxLife: 1.5
        });
      }
      this.onBreezeCallback?.();
    }
    step(dt) {
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      this.elapsed += clampedDt;
      this.breezeTimer -= clampedDt;
      if (this.breezeTimer <= 0) {
        this.breezeTimer = 6.2 + Math.random() * 3.5;
        this.triggerBreeze();
      }
      for (const m of this.dust) {
        m.x += m.vx * clampedDt;
        m.y += (m.vy + Math.sin(this.elapsed * 0.9 + m.phase) * 4) * clampedDt;
        if (m.x > this.width + 12) m.x = -12;
        if (m.y > this.height + 12) m.y = -12;
      }
      for (let i = this.breezes.length - 1; i >= 0; i--) {
        const b = this.breezes[i];
        b.life += clampedDt;
        b.x += b.vx * clampedDt;
        b.y += b.vy * clampedDt;
        if (b.life >= b.maxLife || b.x - b.length > this.width + 80) {
          this.breezes.splice(i, 1);
        }
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.life += clampedDt;
        c.vy += 420 * clampedDt;
        c.vx *= 1 - 1.4 * clampedDt;
        c.vy *= 1 - 0.5 * clampedDt;
        c.x += c.vx * clampedDt;
        c.y += c.vy * clampedDt;
        c.rot += c.vrot * clampedDt;
        c.tilt += c.vtilt * clampedDt;
        if (c.life >= c.maxLife) {
          this.confetti.splice(i, 1);
        }
      }
      for (let i = this.inkDrops.length - 1; i >= 0; i--) {
        const d = this.inkDrops[i];
        d.life += clampedDt;
        d.vx *= 1 - 5.2 * clampedDt;
        d.vy *= 1 - 5.2 * clampedDt;
        d.x += d.vx * clampedDt;
        d.y += d.vy * clampedDt;
        if (d.life >= d.maxLife) {
          this.inkDrops.splice(i, 1);
        }
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.life += clampedDt;
        s.x += s.vx * clampedDt;
        s.y += s.vy * clampedDt;
        if (s.life >= s.maxLife) {
          this.sparkles.splice(i, 1);
        }
      }
      for (let i = this.stampRings.length - 1; i >= 0; i--) {
        const sr = this.stampRings[i];
        sr.life += clampedDt;
        const t = sr.life / sr.maxLife;
        sr.r = 22 + (sr.maxR - 22) * (1 - (1 - t) * (1 - t));
        if (sr.life >= sr.maxLife) {
          this.stampRings.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      if (this.bgLoaded && this.bgImage.naturalWidth > 0) {
        const imgW = this.bgImage.naturalWidth;
        const imgH = this.bgImage.naturalHeight;
        const scale = Math.max(this.width / imgW, this.height / imgH);
        const drawW = imgW * scale;
        const drawH = imgH * scale;
        const dx = (this.width - drawW) * 0.5;
        const dy = (this.height - drawH) * 0.5;
        ctx.drawImage(this.bgImage, dx, dy, drawW, drawH);
      } else {
        const grad = ctx.createLinearGradient(0, 0, this.width, this.height);
        grad.addColorStop(0, "#E9DFCE");
        grad.addColorStop(1, "#D8C9B2");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      const sunGrad = ctx.createRadialGradient(
        this.width * 0.12,
        this.height * 0.08,
        20,
        this.width * 0.18,
        this.height * 0.14,
        Math.max(this.width, this.height) * 0.72
      );
      const pulse = 0.08 + 0.025 * Math.sin(this.elapsed * 0.7);
      sunGrad.addColorStop(0, `rgba(255, 246, 214, ${pulse.toFixed(3)})`);
      sunGrad.addColorStop(1, "rgba(255, 246, 214, 0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.save();
      for (const m of this.dust) {
        const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 1.4 + m.phase);
        ctx.fillStyle = `rgba(255, 250, 235, ${(m.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      if (this.breezes.length > 0) {
        ctx.save();
        ctx.lineCap = "round";
        for (const b of this.breezes) {
          const progress = b.life / b.maxLife;
          const alpha = Math.sin(progress * Math.PI) * 0.22;
          ctx.strokeStyle = `rgba(255, 252, 244, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.quadraticCurveTo(
            b.x - b.length * 0.5,
            b.y - 10 + Math.sin(this.elapsed * 5) * 4,
            b.x - b.length,
            b.y - 6
          );
          ctx.stroke();
        }
        ctx.restore();
      }
      const fgCtx = this.vfxCtx ?? ctx;
      if (this.vfxCtx) {
        this.vfxCtx.clearRect(0, 0, this.width, this.height);
      }
      if (this.stampRings.length > 0) {
        fgCtx.save();
        for (const sr of this.stampRings) {
          const alpha = (1 - sr.life / sr.maxLife) * 0.45;
          fgCtx.strokeStyle = `rgba(182, 42, 42, ${alpha.toFixed(3)})`;
          fgCtx.lineWidth = 3.5;
          fgCtx.beginPath();
          fgCtx.arc(sr.x, sr.y, sr.r, 0, Math.PI * 2);
          fgCtx.stroke();
        }
        fgCtx.restore();
      }
      if (this.inkDrops.length > 0) {
        fgCtx.save();
        for (const d of this.inkDrops) {
          const alpha = (1 - d.life / d.maxLife) * 0.72;
          fgCtx.fillStyle = `rgba(34, 44, 72, ${alpha.toFixed(3)})`;
          fgCtx.beginPath();
          fgCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          fgCtx.fill();
        }
        fgCtx.restore();
      }
      if (this.sparkles.length > 0) {
        fgCtx.save();
        for (const s of this.sparkles) {
          const alpha = (1 - s.life / s.maxLife) * 0.85;
          fgCtx.fillStyle = `rgba(245, 190, 48, ${alpha.toFixed(3)})`;
          fgCtx.beginPath();
          fgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          fgCtx.fill();
        }
        fgCtx.restore();
      }
      if (this.confetti.length > 0) {
        fgCtx.save();
        for (const c of this.confetti) {
          const alpha = Math.min(1, (1 - c.life / c.maxLife) * 1.6);
          fgCtx.save();
          fgCtx.translate(c.x, c.y);
          fgCtx.rotate(c.rot);
          fgCtx.scale(1, Math.cos(c.tilt));
          fgCtx.globalAlpha = Math.max(0, alpha);
          fgCtx.fillStyle = c.color;
          fgCtx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
          fgCtx.restore();
        }
        fgCtx.restore();
      }
    }
  };

  // src/game/SynthesisDeskGame.ts
  var STORAGE_KEY = "synthesis_desk_stats_v1";
  var DEFAULT_SAVED_STATS = {
    schemaVersion: 1,
    bestScore: 0,
    gamesCompleted: 0
  };
  var SynthesisDeskGame = class {
    audio;
    vfx;
    screen = "title";
    roundIndex = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    firstTryCount = 0;
    verbsHighlighted = 0;
    cleanFilters = 0;
    verbHighlighted = false;
    crossedCardIds = /* @__PURE__ */ new Set();
    smudgedOptionIds = /* @__PURE__ */ new Set();
    roundSolved = false;
    roundHadMistake = false;
    savedStats = { ...DEFAULT_SAVED_STATS };
    unsubscribeAutoSave = null;
    paused = false;
    rafId = 0;
    lastTimestamp = 0;
    lastGamepadConfirm = false;
    // DOM references
    titleScreen;
    playScreen;
    summaryScreen;
    startBtn;
    playAgainBtn;
    nextBtn;
    muteBtn;
    muteIcon;
    titleBestScore;
    hudBriefCounter;
    hudPips;
    hudScore;
    hudStreak;
    topicBadge;
    goalText;
    chkVerb;
    chkVerbLabel;
    chkFilter;
    chkFilterLabel;
    chkSubmit;
    notesHint;
    trayHint;
    cardsGrid;
    optionsList;
    feedbackBar;
    feedbackBadge;
    feedbackText;
    sumScore;
    sumAccuracy;
    sumStreak;
    sumVerbs;
    sumFilters;
    sumBest;
    summaryRank;
    constructor(canvas, vfxCanvas) {
      this.audio = new DeskAudio();
      this.vfx = new DeskCanvasVfx(canvas, () => this.applyCardFlutter(), vfxCanvas);
      this.titleScreen = this.reqEl("title-screen");
      this.playScreen = this.reqEl("play-screen");
      this.summaryScreen = this.reqEl("summary-screen");
      this.startBtn = this.reqEl("start-btn");
      this.playAgainBtn = this.reqEl("play-again-btn");
      this.nextBtn = this.reqEl("next-btn");
      this.muteBtn = this.reqEl("mute-btn");
      this.muteIcon = this.reqEl("mute-icon");
      this.titleBestScore = this.reqEl("title-best-score");
      this.hudBriefCounter = this.reqEl("hud-brief-counter");
      this.hudPips = this.reqEl("hud-pips");
      this.hudScore = this.reqEl("hud-score");
      this.hudStreak = this.reqEl("hud-streak");
      this.topicBadge = this.reqEl("topic-badge");
      this.goalText = this.reqEl("goal-text");
      this.chkVerb = this.reqEl("chk-verb");
      this.chkVerbLabel = this.reqEl("chk-verb-label");
      this.chkFilter = this.reqEl("chk-filter");
      this.chkFilterLabel = this.reqEl("chk-filter-label");
      this.chkSubmit = this.reqEl("chk-submit");
      this.notesHint = this.reqEl("notes-hint");
      this.trayHint = this.reqEl("tray-hint");
      this.cardsGrid = this.reqEl("cards-grid");
      this.optionsList = this.reqEl("options-list");
      this.feedbackBar = this.reqEl("feedback-bar");
      this.feedbackBadge = this.reqEl("feedback-badge");
      this.feedbackText = this.reqEl("feedback-text");
      this.sumScore = this.reqEl("sum-score");
      this.sumAccuracy = this.reqEl("sum-accuracy");
      this.sumStreak = this.reqEl("sum-streak");
      this.sumVerbs = this.reqEl("sum-verbs");
      this.sumFilters = this.reqEl("sum-filters");
      this.sumBest = this.reqEl("sum-best");
      this.summaryRank = this.reqEl("summary-rank");
      this.bindEvents();
      this.updateControlCopy();
      this.updateMuteIcon();
      void this.hydrateStats();
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    reqEl(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required element #${id}`);
      return el;
    }
    async hydrateStats() {
      try {
        const raw = await loadState(STORAGE_KEY, DEFAULT_SAVED_STATS);
        if (raw && typeof raw === "object") {
          this.savedStats = {
            schemaVersion: 1,
            bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, raw.bestScore) : 0,
            gamesCompleted: Number.isFinite(raw.gamesCompleted) ? Math.max(0, raw.gamesCompleted) : 0
          };
        }
      } catch {
        this.savedStats = { ...DEFAULT_SAVED_STATS };
      }
      this.renderTitleBestScore();
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          [STORAGE_KEY]: {
            ...this.savedStats,
            bestScore: Math.max(this.savedStats.bestScore, this.score)
          }
        }),
        { intervalMs: 12e3 }
      );
    }
    renderTitleBestScore() {
      if (this.savedStats.bestScore > 0) {
        this.titleBestScore.textContent = `Best Editorial Score: ${this.savedStats.bestScore}`;
        this.titleBestScore.hidden = false;
      } else {
        this.titleBestScore.hidden = true;
      }
    }
    updateControlCopy() {
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      if (isTouch) {
        this.notesHint.textContent = "Tap a card to cross out irrelevant facts";
        this.trayHint.textContent = "Tap the 1 sentence that fulfills the exact goal";
      } else {
        this.notesHint.textContent = "Click a card (or keys 1\u20135) to cross out irrelevant facts";
        this.trayHint.textContent = "Click a slip (or A\u2013D) \u2014 all 4 are true, only 1 fulfills the goal";
      }
    }
    bindEvents() {
      this.startBtn.addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.audio.playSfx("paper_rustle");
        this.startNewGame();
      });
      this.playAgainBtn.addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.audio.playSfx("paper_rustle");
        this.startNewGame();
      });
      this.nextBtn.addEventListener("click", () => {
        this.audio.playSfx("paper_rustle");
        this.advanceRound();
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteIcon();
      });
      window.addEventListener("resize", this.handleResize);
      window.addEventListener("keydown", this.handleKeyDown);
    }
    handleResize = () => {
      this.vfx.resize();
      this.updateControlCopy();
    };
    handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (key === "m") {
        this.audio.toggleMute();
        this.updateMuteIcon();
        return;
      }
      if (this.screen === "title") {
        if (key === "enter" || key === " ") {
          e.preventDefault();
          void this.audio.unlockAndStartBgm();
          this.audio.playSfx("paper_rustle");
          this.startNewGame();
        }
        return;
      }
      if (this.screen === "gameover") {
        if (key === "enter" || key === " ") {
          e.preventDefault();
          void this.audio.unlockAndStartBgm();
          this.audio.playSfx("paper_rustle");
          this.startNewGame();
        }
        return;
      }
      if (this.roundSolved) {
        if (key === "enter" || key === " ") {
          e.preventDefault();
          this.audio.playSfx("paper_rustle");
          this.advanceRound();
        }
        return;
      }
      if (key === "h") {
        this.highlightVerb();
        return;
      }
      if (key >= "1" && key <= "5") {
        const idx = Number(key) - 1;
        const brief = this.getCurrentBrief();
        const card = brief.cards[idx];
        if (card) {
          this.toggleCardCross(card.id);
        }
        return;
      }
      if (key === "a" || key === "b" || key === "c" || key === "d") {
        const optId = key.toUpperCase();
        this.submitOption(optId);
      }
    };
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      let confirmPressed = false;
      for (const pad of pads) {
        if (!pad) continue;
        if (pad.buttons[0]?.pressed || pad.buttons[9]?.pressed) {
          confirmPressed = true;
          break;
        }
      }
      if (confirmPressed && !this.lastGamepadConfirm) {
        if (this.screen === "title" || this.screen === "gameover") {
          void this.audio.unlockAndStartBgm();
          this.audio.playSfx("paper_rustle");
          this.startNewGame();
        } else if (this.screen === "playing" && this.roundSolved) {
          this.audio.playSfx("paper_rustle");
          this.advanceRound();
        }
      }
      this.lastGamepadConfirm = confirmPressed;
    }
    updateMuteIcon() {
      const muted = this.audio.isMuted();
      this.muteIcon.innerHTML = muted ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>` : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>`;
      this.muteBtn.setAttribute("aria-pressed", String(muted));
    }
    getCurrentBrief() {
      return SYNTHESIS_BRIEFS[this.roundIndex] ?? SYNTHESIS_BRIEFS[0];
    }
    startNewGame() {
      this.screen = "playing";
      this.roundIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.firstTryCount = 0;
      this.verbsHighlighted = 0;
      this.cleanFilters = 0;
      this.titleScreen.hidden = true;
      this.summaryScreen.hidden = true;
      this.playScreen.hidden = false;
      this.loadRound(0);
    }
    loadRound(index) {
      this.roundIndex = index;
      this.verbHighlighted = false;
      this.crossedCardIds.clear();
      this.smudgedOptionIds.clear();
      this.roundSolved = false;
      this.roundHadMistake = false;
      this.renderHud();
      this.renderGoalCard();
      this.renderResearchCards();
      this.renderSentenceOptions();
      this.hideFeedback();
    }
    renderHud() {
      const total = SYNTHESIS_BRIEFS.length;
      this.hudBriefCounter.textContent = `Brief ${this.roundIndex + 1} / ${total}`;
      this.hudScore.textContent = String(this.score);
      this.hudStreak.textContent = String(this.streak);
      this.hudPips.innerHTML = "";
      for (let i = 0; i < total; i++) {
        const pip = document.createElement("span");
        pip.className = "hud-pip";
        if (i < this.roundIndex || i === this.roundIndex && this.roundSolved) {
          pip.classList.add("pip-done");
        } else if (i === this.roundIndex) {
          pip.classList.add("pip-active");
        }
        this.hudPips.appendChild(pip);
      }
    }
    renderGoalCard() {
      const brief = this.getCurrentBrief();
      this.topicBadge.textContent = brief.topic;
      this.goalText.innerHTML = "";
      this.goalText.appendChild(document.createTextNode(brief.goalPrefix));
      const verbBtn = document.createElement("button");
      verbBtn.type = "button";
      verbBtn.id = "goal-verb-btn";
      verbBtn.className = "goal-verb-btn";
      if (this.verbHighlighted) {
        verbBtn.classList.add("is-highlighted");
      }
      verbBtn.textContent = brief.actionVerb;
      verbBtn.setAttribute("aria-pressed", String(this.verbHighlighted));
      verbBtn.title = "Click to highlight the key action verb";
      verbBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this.highlightVerb(verbBtn);
      });
      this.goalText.appendChild(verbBtn);
      this.goalText.appendChild(document.createTextNode(brief.goalSuffix));
      this.updateChecklist();
    }
    highlightVerb(targetEl) {
      if (this.verbHighlighted) return;
      this.verbHighlighted = true;
      this.verbsHighlighted += 1;
      const btn = targetEl ?? document.getElementById("goal-verb-btn");
      if (btn) {
        btn.classList.add("is-highlighted");
        btn.setAttribute("aria-pressed", "true");
        const rect = btn.getBoundingClientRect();
        this.vfx.spawnHighlightSparkles(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
      }
      this.audio.playSfx("highlighter");
      navigator.vibrate?.(12);
      this.updateChecklist();
    }
    updateChecklist() {
      const brief = this.getCurrentBrief();
      this.chkVerbLabel.textContent = brief.checklistVerbLabel;
      this.chkVerb.classList.toggle("is-done", this.verbHighlighted);
      const verbBox = this.chkVerb.querySelector(".check-box");
      if (verbBox) verbBox.textContent = this.verbHighlighted ? "\u2713" : "\u25CB";
      const crossedCount = this.crossedCardIds.size;
      this.chkFilterLabel.textContent = crossedCount > 0 ? `Distractors crossed (${crossedCount})` : "Cross out irrelevant notes";
      this.chkFilter.classList.toggle("is-done", crossedCount > 0);
      const filterBox = this.chkFilter.querySelector(".check-box");
      if (filterBox) filterBox.textContent = crossedCount > 0 ? "\u2713" : "\u25CB";
      this.chkSubmit.classList.toggle("is-done", this.roundSolved);
      const submitBox = this.chkSubmit.querySelector(".check-box");
      if (submitBox) submitBox.textContent = this.roundSolved ? "\u2713" : "\u25CB";
    }
    renderResearchCards() {
      const brief = this.getCurrentBrief();
      this.cardsGrid.innerHTML = "";
      brief.cards.forEach((card, index) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `research-card card-color-${card.color}`;
        btn.dataset.cardId = card.id;
        btn.style.setProperty("--card-tilt", `${((index % 2 === 0 ? -1 : 1) * (0.35 + index % 3 * 0.2)).toFixed(2)}deg`);
        const isCrossed = this.crossedCardIds.has(card.id);
        if (isCrossed) btn.classList.add("is-crossed");
        if (this.roundSolved && card.relevant) {
          btn.classList.add("is-relevant-reveal");
        }
        btn.innerHTML = `
        <div class="card-top-bar">
          <span class="card-index-num">${index + 1}</span>
          <span class="card-tag">${card.tag}</span>
          <span class="card-status-badge">${this.roundSolved && card.relevant ? "KEY FACT" : isCrossed ? "CROSSED" : "NOTE"}</span>
        </div>
        <div class="card-body">
          <span class="card-bullet" aria-hidden="true">\u2022</span>
          <span class="card-fact">${card.text}</span>
        </div>
        <span class="strike-line" aria-hidden="true"></span>
      `;
        btn.addEventListener("click", () => {
          if (this.roundSolved) return;
          this.toggleCardCross(card.id);
        });
        this.cardsGrid.appendChild(btn);
      });
    }
    toggleCardCross(cardId) {
      if (this.roundSolved) return;
      const wasCrossed = this.crossedCardIds.has(cardId);
      if (wasCrossed) {
        this.crossedCardIds.delete(cardId);
        this.audio.playSfx("pen_unstrike");
      } else {
        this.crossedCardIds.add(cardId);
        this.audio.playSfx("pen_strike");
        navigator.vibrate?.(10);
      }
      const cardEl = this.cardsGrid.querySelector(`[data-card-id="${cardId}"]`);
      if (cardEl) {
        cardEl.classList.toggle("is-crossed", !wasCrossed);
        const status = cardEl.querySelector(".card-status-badge");
        if (status) {
          status.textContent = !wasCrossed ? "CROSSED" : "NOTE";
        }
      }
      this.updateChecklist();
    }
    applyCardFlutter() {
      if (this.screen !== "playing") return;
      const cards = this.cardsGrid.querySelectorAll(".research-card");
      cards.forEach((card, idx) => {
        card.classList.remove("is-fluttering");
        window.setTimeout(() => {
          card.classList.add("is-fluttering");
          window.setTimeout(() => {
            card.classList.remove("is-fluttering");
          }, 900);
        }, idx * 85);
      });
    }
    renderSentenceOptions() {
      const brief = this.getCurrentBrief();
      this.optionsList.innerHTML = "";
      brief.options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sentence-slip";
        btn.dataset.optionId = opt.id;
        const isSmudged = this.smudgedOptionIds.has(opt.id);
        if (isSmudged) {
          btn.classList.add("is-smudged");
          btn.disabled = true;
        }
        btn.innerHTML = `
        <span class="slip-letter">${opt.id}</span>
        <span class="slip-text">${opt.text}</span>
        <span class="stamp-overlay" aria-hidden="true">APPROVED</span>
        <span class="smudge-overlay" aria-hidden="true"></span>
      `;
        btn.addEventListener("click", () => {
          this.submitOption(opt.id, btn);
        });
        this.optionsList.appendChild(btn);
      });
    }
    submitOption(optionId, clickedEl) {
      if (this.roundSolved) return;
      if (this.smudgedOptionIds.has(optionId)) return;
      const brief = this.getCurrentBrief();
      const opt = brief.options.find((o) => o.id === optionId);
      if (!opt) return;
      const slipEl = clickedEl ?? this.optionsList.querySelector(`[data-option-id="${optionId}"]`);
      const rect = slipEl?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.7;
      const cy = rect ? rect.top + rect.height * 0.5 : window.innerHeight * 0.5;
      if (opt.isCorrect) {
        this.roundSolved = true;
        let gained = 100;
        if (!this.roundHadMistake) {
          this.firstTryCount += 1;
          this.streak += 1;
          this.bestStreak = Math.max(this.bestStreak, this.streak);
          gained += 50 + Math.min(this.streak, 8) * 20;
        } else {
          this.streak = 0;
        }
        if (this.verbHighlighted) {
          gained += 25;
        }
        const relevantIds = new Set(brief.cards.filter((c) => c.relevant).map((c) => c.id));
        let crossedIrrelevant = 0;
        let crossedRelevant = 0;
        for (const id of this.crossedCardIds) {
          if (relevantIds.has(id)) crossedRelevant += 1;
          else crossedIrrelevant += 1;
        }
        if (crossedIrrelevant > 0 && crossedRelevant === 0) {
          this.cleanFilters += 1;
          gained += 25;
        }
        this.score += gained;
        if (this.score > this.savedStats.bestScore) {
          this.savedStats.bestScore = this.score;
          void saveState(STORAGE_KEY, this.savedStats);
        }
        if (slipEl) {
          slipEl.classList.add("is-approved");
        }
        this.optionsList.querySelectorAll(".sentence-slip").forEach((el) => {
          if (el.dataset.optionId !== optionId) {
            el.classList.add("is-dimmed");
            el.disabled = true;
          }
        });
        this.audio.playSfx("stamp_thud", { volume: 0.95 });
        window.setTimeout(() => {
          this.audio.playSfx("confetti_chime", { volume: 0.78 });
        }, 90);
        navigator.vibrate?.([18, 30, 14]);
        this.vfx.spawnConfettiBurst(cx, cy);
        this.renderHud();
        this.renderResearchCards();
        this.updateChecklist();
        const isLast = this.roundIndex >= SYNTHESIS_BRIEFS.length - 1;
        this.showFeedback("approved", `+${gained} PTS`, opt.editorialNote, isLast ? "View Summary \u2192" : "Next Brief \u2192");
      } else {
        this.roundHadMistake = true;
        this.streak = 0;
        this.score = Math.max(0, this.score - 15);
        this.smudgedOptionIds.add(optionId);
        if (slipEl) {
          slipEl.classList.add("is-smudged", "is-shaking");
          slipEl.disabled = true;
          window.setTimeout(() => slipEl.classList.remove("is-shaking"), 420);
        }
        this.audio.playSfx("ink_smudge", { volume: 0.85 });
        navigator.vibrate?.(25);
        this.vfx.spawnInkSmudge(cx, cy);
        this.renderHud();
        this.showFeedback("smudge", "INK SMUDGE (-15)", opt.editorialNote, null);
      }
    }
    showFeedback(kind, badgeLabel, message, nextLabel) {
      this.feedbackBar.hidden = false;
      this.feedbackBar.classList.remove("fb-approved", "fb-smudge");
      this.feedbackBar.classList.add(kind === "approved" ? "fb-approved" : "fb-smudge");
      this.feedbackBadge.textContent = badgeLabel;
      this.feedbackText.textContent = message;
      if (nextLabel) {
        this.nextBtn.textContent = nextLabel;
        this.nextBtn.hidden = false;
      } else {
        this.nextBtn.hidden = true;
      }
    }
    hideFeedback() {
      this.feedbackBar.hidden = true;
      this.nextBtn.hidden = true;
    }
    advanceRound() {
      if (this.roundIndex + 1 < SYNTHESIS_BRIEFS.length) {
        this.loadRound(this.roundIndex + 1);
      } else {
        this.finishGame();
      }
    }
    finishGame() {
      this.screen = "gameover";
      this.savedStats.gamesCompleted += 1;
      if (this.score > this.savedStats.bestScore) {
        this.savedStats.bestScore = this.score;
      }
      void saveState(STORAGE_KEY, this.savedStats);
      const total = SYNTHESIS_BRIEFS.length;
      const accuracyPct = Math.round(this.firstTryCount / total * 100);
      let rank = "Editorial Assistant";
      if (accuracyPct >= 95 && this.verbsHighlighted >= total - 1) {
        rank = "Editor-in-Chief";
      } else if (accuracyPct >= 75) {
        rank = "Managing Editor";
      } else if (accuracyPct >= 50) {
        rank = "Senior Copy Editor";
      }
      this.summaryRank.textContent = rank;
      this.sumScore.textContent = String(this.score);
      this.sumAccuracy.textContent = `${accuracyPct}% (${this.firstTryCount}/${total})`;
      this.sumStreak.textContent = String(this.bestStreak);
      this.sumVerbs.textContent = `${this.verbsHighlighted} / ${total}`;
      this.sumFilters.textContent = `${this.cleanFilters} / ${total}`;
      this.sumBest.textContent = String(this.savedStats.bestScore);
      this.playScreen.hidden = true;
      this.summaryScreen.hidden = false;
      this.audio.playSfx("confetti_chime", { volume: 0.9 });
      this.vfx.spawnConfettiBurst(window.innerWidth * 0.5, window.innerHeight * 0.35);
    }
    loop = (now) => {
      const dt = Math.min((now - this.lastTimestamp) / 1e3, 0.1);
      this.lastTimestamp = now;
      if (!this.paused) {
        this.pollGamepad();
        this.vfx.step(dt);
      }
      this.vfx.render();
      this.rafId = requestAnimationFrame(this.loop);
    };
    getHandle() {
      const self = this;
      return {
        get state() {
          return {
            screen: self.screen,
            score: self.score,
            lives: 3,
            round: self.roundIndex + 1,
            totalRounds: SYNTHESIS_BRIEFS.length,
            streak: self.streak,
            bestStreak: self.bestStreak,
            firstTryCount: self.firstTryCount,
            verbsHighlighted: self.verbsHighlighted,
            cleanFilters: self.cleanFilters,
            verbHighlighted: self.verbHighlighted,
            crossedCardIds: Array.from(self.crossedCardIds),
            smudgedOptionIds: Array.from(self.smudgedOptionIds),
            solved: self.roundSolved,
            player: { x: 0, y: 0 }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.vfx.step(dt);
          }
          self.vfx.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
          self.lastTimestamp = performance.now();
        }
      };
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      window.removeEventListener("resize", this.handleResize);
      window.removeEventListener("keydown", this.handleKeyDown);
      this.unsubscribeAutoSave?.();
      this.audio.dispose();
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const canvas = document.getElementById("desk-canvas");
    if (!canvas) {
      throw new Error("Missing #desk-canvas element");
    }
    const vfxCanvas = document.getElementById("vfx-canvas");
    const game = new SynthesisDeskGame(canvas, vfxCanvas);
    window.game = game.getHandle();
    window.addEventListener("beforeunload", () => {
      game.dispose();
    });
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvZGF0YS9icmllZnMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vZGVza0F1ZGlvLnRzIiwgIi4uL3NyYy92ZngvZGVza0NhbnZhcy50cyIsICIuLi9zcmMvZ2FtZS9TeW50aGVzaXNEZXNrR2FtZS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTeW50aGVzaXNCcmllZiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNZTlRIRVNJU19CUklFRlM6IFN5bnRoZXNpc0JyaWVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2FyY2gtbWF0ZXJpYWxzJyxcbiAgICB0b3BpYzogJ0FyY2hpdGVjdHVyZScsXG4gICAgZ29hbFByZWZpeDogJ1RoZSBzdHVkZW50IHdhbnRzIHRvICcsXG4gICAgYWN0aW9uVmVyYjogJ2VtcGhhc2l6ZSB0aGUgY29udHJhc3QnLFxuICAgIGdvYWxTdWZmaXg6ICcgYmV0d2VlbiB0d28gYXJjaGl0ZWN0c1x1MjAxOSBwcmltYXJ5IGJ1aWxkaW5nIG1hdGVyaWFscy4nLFxuICAgIGNoZWNrbGlzdFZlcmJMYWJlbDogJ0hpZ2hsaWdodDogY29udHJhc3QnLFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYXJjaC0xJyxcbiAgICAgICAgdGFnOiAnQVJDSElURUNUIEEnLFxuICAgICAgICBjb2xvcjogJ2NvcmFsJyxcbiAgICAgICAgdGV4dDogJ0FyY2hpdGVjdCBFbGVuYSBNb3JhbGVzIGNvbnN0cnVjdHMgY2l2aWMgcGF2aWxpb25zIGZyb20gY29tcGFjdGVkIHJhbW1lZCBlYXJ0aCwgcHJpemVkIGZvciBpdHMgZGVuc2UgdGhlcm1hbCBtYXNzLicsXG4gICAgICAgIHJlbGV2YW50OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhcmNoLTInLFxuICAgICAgICB0YWc6ICdMT0NBVElPTicsXG4gICAgICAgIGNvbG9yOiAnYW1iZXInLFxuICAgICAgICB0ZXh0OiAnTW9yYWxlcyBvcGVuZWQgaGVyIHN0dWRpbyBpbiBUdWNzb24sIEFyaXpvbmEsIGluIDIwMTQgYWZ0ZXIgc3R1ZHlpbmcgYXJpZC1jbGltYXRlIHVyYmFuaXNtLicsXG4gICAgICAgIHJlbGV2YW50OiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYXJjaC0zJyxcbiAgICAgICAgdGFnOiAnQVJDSElURUNUIEInLFxuICAgICAgICBjb2xvcjogJ3RlYWwnLFxuICAgICAgICB0ZXh0OiAnQXJjaGl0ZWN0IEtlbmppIFRha2FoYXNoaSBidWlsZHMgbGlicmFyeSBoYWxscyB1c2luZyBsaWdodHdlaWdodCBjcm9zcy1sYW1pbmF0ZWQgdGltYmVyIHBhbmVscyBtaWxsZWQgZnJvbSByZWdpb25hbCBjZWRhci4nLFxuICAgICAgICByZWxldmFudDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYXJjaC00JyxcbiAgICAgICAgdGFnOiAnQVdBUkRTJyxcbiAgICAgICAgY29sb3I6ICdpbmRpZ28nLFxuICAgICAgICB0ZXh0OiAnQm90aCBNb3JhbGVzIGFuZCBUYWthaGFzaGkgd2VyZSBzaG9ydGxpc3RlZCBmb3IgdGhlIDIwMjMgQ2l2aWMgRGVzaWduIFByaXplLicsXG4gICAgICAgIHJlbGV2YW50OiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYXJjaC01JyxcbiAgICAgICAgdGFnOiAnU0NIRURVTEUnLFxuICAgICAgICBjb2xvcjogJ3NhZ2UnLFxuICAgICAgICB0ZXh0OiAnVGFrYWhhc2hpXHUyMDE5cyBjZWRhciBwYW5lbHMgY2FuIGJlIHByZWZhYnJpY2F0ZWQgb2ZmLXNpdGUgaW4gcm91Z2hseSB0aHJlZSB3ZWVrcy4nLFxuICAgICAgICByZWxldmFudDogZmFsc2UsXG4gICAgICB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ0EnLFxuICAgICAgICB0ZXh0OiAnQXJjaGl0ZWN0cyBFbGVuYSBNb3JhbGVzIGFuZCBLZW5qaSBUYWthaGFzaGkgd2VyZSBib3RoIHNob3J0bGlzdGVkIGZvciB0aGUgMjAyMyBDaXZpYyBEZXNpZ24gUHJpemUgZm9yIHRoZWlyIGNpdmljIGJ1aWxkaW5ncy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBlZGl0b3JpYWxOb3RlOiAnRmFjdHVhbGx5IHRydWUsIGJ1dCBpdCBoaWdobGlnaHRzIGEgc2hhcmVkIGF3YXJkIHJhdGhlciB0aGFuIGNvbnRyYXN0aW5nIHRoZWlyIG1hdGVyaWFscy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdCJyxcbiAgICAgICAgdGV4dDogJ1doZXJlYXMgRWxlbmEgTW9yYWxlcyByZWxpZXMgb24gZGVuc2UsIGhlYXQtc3RvcmluZyByYW1tZWQgZWFydGggZm9yIGhlciBwYXZpbGlvbnMsIEtlbmppIFRha2FoYXNoaSBidWlsZHMgd2l0aCBsaWdodHdlaWdodCBjcm9zcy1sYW1pbmF0ZWQgY2VkYXIgdGltYmVyLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZWRpdG9yaWFsTm90ZTogJ0FwcHJvdmVkISBEaXJlY3RseSBjb250cmFzdHMgTW9yYWxlc1x1MjAxOXMgZGVuc2UgcmFtbWVkIGVhcnRoIHdpdGggVGFrYWhhc2hpXHUyMDE5cyBsaWdodHdlaWdodCB0aW1iZXIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnQycsXG4gICAgICAgIHRleHQ6ICdFbGVuYSBNb3JhbGVzLCB3aG8gb3BlbmVkIGhlciBUdWNzb24gc3R1ZGlvIGluIDIwMTQsIGZhdm9ycyBjb21wYWN0ZWQgcmFtbWVkIGVhcnRoIGJlY2F1c2Ugb2YgaXRzIHN0cm9uZyB0aGVybWFsIG1hc3MuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZWRpdG9yaWFsTm90ZTogJ1RydWUsIGJ1dCBpdCBvbmx5IGNvdmVycyBvbmUgYXJjaGl0ZWN0XHUyMDE0bWlzc2luZyB0aGUgc2Vjb25kIGhhbGYgb2YgdGhlIGNvbnRyYXN0LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0QnLFxuICAgICAgICB0ZXh0OiAnS2VuamkgVGFrYWhhc2hpXHUyMDE5cyBjcm9zcy1sYW1pbmF0ZWQgY2VkYXIgdGltYmVyIHBhbmVscyBjYW4gYmUgcHJlZmFicmljYXRlZCBvZmYtc2l0ZSBpbiB0aHJlZSB3ZWVrcyBiZWZvcmUgYXNzZW1ibHkuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZWRpdG9yaWFsTm90ZTogJ0FjY3VyYXRlIGRldGFpbCwgYnV0IGl0IGZvY3VzZXMgb24gY29uc3RydWN0aW9uIHNwZWVkIGluc3RlYWQgb2YgY29udHJhc3RpbmcgdHdvIG1hdGVyaWFscy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYXJpbmUtdHViZXdvcm1zJyxcbiAgICB0b3BpYzogJ01hcmluZSBCaW9sb2d5JyxcbiAgICBnb2FsUHJlZml4OiAnVGhlIHN0dWRlbnQgd2FudHMgdG8gJyxcbiAgICBhY3Rpb25WZXJiOiAnZXhwbGFpbiB0aGUgY2F1c2UnLFxuICAgIGdvYWxTdWZmaXg6ICcgb2YgaG93IGdpYW50IGRlZXAtc2VhIHR1YmV3b3JtcyBzdXJ2aXZlIHdpdGhvdXQgc3VubGlnaHQuJyxcbiAgICBjaGVja2xpc3RWZXJiTGFiZWw6ICdIaWdobGlnaHQ6IGV4cGxhaW4gY2F1c2UnLFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWFyLTEnLFxuICAgICAgICB0YWc6ICdIQUJJVEFUJyxcbiAgICAgICAgY29sb3I6ICd0ZWFsJyxcbiAgICAgICAgdGV4dDogJ0dpYW50IHR1YmV3b3JtcyBjbHVzdGVyIGFyb3VuZCBkZWVwLXNlYSBoeWRyb3RoZXJtYWwgdmVudHMgbW9yZSB0aGFuIDIsNDAwIG1ldGVycyBiZWxvdyB0aGUgb2NlYW4gc3VyZmFjZSwgd2hlcmUgbm8gc3VubGlnaHQgcGVuZXRyYXRlcy4nLFxuICAgICAgICByZWxldmFudDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWFyLTInLFxuICAgICAgICB0YWc6ICdBTkFUT01ZJyxcbiAgICAgICAgY29sb3I6ICdjb3JhbCcsXG4gICAgICAgIHRleHQ6ICdBZHVsdCB0dWJld29ybXMgbGFjayBhIG1vdXRoLCBzdG9tYWNoLCBvciBkaWdlc3RpdmUgdHJhY3Qgb2YgdGhlaXIgb3duLicsXG4gICAgICAgIHJlbGV2YW50OiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWFyLTMnLFxuICAgICAgICB0YWc6ICdNRUNIQU5JU00nLFxuICAgICAgICBjb2xvcjogJ2FtYmVyJyxcbiAgICAgICAgdGV4dDogJ0luc2lkZSB0aGVpciBib2RpZXMsIHN5bWJpb3RpYyBiYWN0ZXJpYSBjb252ZXJ0IGh5ZHJvZ2VuIHN1bGZpZGUgZnJvbSB0aGUgdmVudHMgaW50byBvcmdhbmljIG51dHJpZW50cyB0aHJvdWdoIGNoZW1vc3ludGhlc2lzLicsXG4gICAgICAgIHJlbGV2YW50OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtYXItNCcsXG4gICAgICAgIHRhZzogJ1NJWkUnLFxuICAgICAgICBjb2xvcjogJ2luZGlnbycsXG4gICAgICAgIHRleHQ6ICdTb21lIGluZGl2aWR1YWwgdHViZXdvcm1zIGdyb3cgdGFsbGVyIHRoYW4gdHdvIG1ldGVycyB3aXRoaW4gYSBmZXcgeWVhcnMuJyxcbiAgICAgICAgcmVsZXZhbnQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtYXItNScsXG4gICAgICAgIHRhZzogJ0NPTE9SJyxcbiAgICAgICAgY29sb3I6ICdzYWdlJyxcbiAgICAgICAgdGV4dDogJ1RoZWlyIGJyaWdodCBjcmltc29uIHBsdW1lcyBjb250YWluIGhlbW9nbG9iaW4gdGhhdCBhYnNvcmJzIGRpc3NvbHZlZCBnYXNlcyBmcm9tIHRoZSB3YXRlci4nLFxuICAgICAgICByZWxldmFudDogZmFsc2UsXG4gICAgICB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ0EnLFxuICAgICAgICB0ZXh0OiAnR3Jvd2luZyBvdmVyIHR3byBtZXRlcnMgdGFsbCwgZ2lhbnQgdHViZXdvcm1zIGRpc3BsYXkgYnJpZ2h0IGNyaW1zb24gcGx1bWVzIGFyb3VuZCBoeWRyb3RoZXJtYWwgdmVudHMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZWRpdG9yaWFsTm90ZTogJ1RydWUgZGVzY3JpcHRpb24gb2Ygc2l6ZSBhbmQgY29sb3IsIGJ1dCBpdCBuZXZlciBleHBsYWlucyBob3cgdGhleSBzdXJ2aXZlIHdpdGhvdXQgc3VubGlnaHQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnQicsXG4gICAgICAgIHRleHQ6ICdHaWFudCB0dWJld29ybXMgbGl2ZSBtb3JlIHRoYW4gMiw0MDAgbWV0ZXJzIGJlbG93IHRoZSBvY2VhbiBzdXJmYWNlIGFuZCBsYWNrIG1vdXRocyBvciBkaWdlc3RpdmUgdHJhY3RzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGVkaXRvcmlhbE5vdGU6ICdGYWN0dWFsbHkgYWNjdXJhdGUsIGJ1dCBpdCBzdGF0ZXMgdGhlIG15c3Rlcnkgd2l0aG91dCBleHBsYWluaW5nIHRoZSBjYXVzZSBvZiB0aGVpciBzdXJ2aXZhbC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdDJyxcbiAgICAgICAgdGV4dDogJ0FsdGhvdWdoIG5vIHN1bmxpZ2h0IHJlYWNoZXMgdGhlaXIgZGVlcC1zZWEgaHlkcm90aGVybWFsIHZlbnRzLCBnaWFudCB0dWJld29ybXMgc3Vydml2ZSBiZWNhdXNlIGludGVybmFsIHN5bWJpb3RpYyBiYWN0ZXJpYSB0dXJuIHZlbnQgaHlkcm9nZW4gc3VsZmlkZSBpbnRvIG51dHJpZW50cyB2aWEgY2hlbW9zeW50aGVzaXMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICBlZGl0b3JpYWxOb3RlOiAnQXBwcm92ZWQhIENsZWFybHkgZXhwbGFpbnMgdGhlIGJpb2xvZ2ljYWwgY2F1c2VcdTIwMTRjaGVtb3N5bnRoZXRpYyBiYWN0ZXJpYVx1MjAxNGJlaGluZCBzdW5saWdodC1mcmVlIHN1cnZpdmFsLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0QnLFxuICAgICAgICB0ZXh0OiAnRGVlcC1zZWEgaHlkcm90aGVybWFsIHZlbnRzIHJlbGVhc2UgaHlkcm9nZW4gc3VsZmlkZSBpbnRvIGNvbGQgb2NlYW4gd2F0ZXIgbW9yZSB0aGFuIDIsNDAwIG1ldGVycyBkb3duLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGVkaXRvcmlhbE5vdGU6ICdUcnVlIGFib3V0IHRoZSB2ZW50cywgYnV0IGl0IGxlYXZlcyBvdXQgdGhlIHR1YmV3b3JtcyBhbmQgdGhlIHN5bWJpb3RpYyBtZWNoYW5pc20uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXN0cm8tZXhvcGxhbmV0JyxcbiAgICB0b3BpYzogJ0FzdHJvbm9teScsXG4gICAgZ29hbFByZWZpeDogJ1RoZSBzdHVkZW50IHdhbnRzIHRvICcsXG4gICAgYWN0aW9uVmVyYjogJ2ludHJvZHVjZSB0aGUgZGlzY292ZXJ5JyxcbiAgICBnb2FsU3VmZml4OiAnIG9mIGV4b3BsYW5ldCBQZWxhZ2lvcy00YiB0byByZWFkZXJzIHVuZmFtaWxpYXIgd2l0aCBpdC4nLFxuICAgIGNoZWNrbGlzdFZlcmJMYWJlbDogJ0hpZ2hsaWdodDogaW50cm9kdWNlJyxcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2FzdC0xJyxcbiAgICAgICAgdGFnOiAnSURFTlRJVFknLFxuICAgICAgICBjb2xvcjogJ2luZGlnbycsXG4gICAgICAgIHRleHQ6ICdQZWxhZ2lvcy00YiBpcyBhIHRlbXBlcmF0ZSByb2NreS1hbmQtb2NlYW4gZXhvcGxhbmV0IG9yYml0aW5nIGEgcmVkIGR3YXJmIHN0YXIgOTQgbGlnaHQteWVhcnMgZnJvbSBFYXJ0aC4nLFxuICAgICAgICByZWxldmFudDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYXN0LTInLFxuICAgICAgICB0YWc6ICdESVNDT1ZFUlknLFxuICAgICAgICBjb2xvcjogJ3RlYWwnLFxuICAgICAgICB0ZXh0OiAnQXN0cm9ub21lciBOYWRpYSBPa2Fmb3JcdTIwMTlzIHRlYW0gaWRlbnRpZmllZCBQZWxhZ2lvcy00YiBpbiAyMDI0IHVzaW5nIGluZnJhcmVkIHRyYW5zaXQgc3BlY3Ryb3Njb3B5LicsXG4gICAgICAgIHJlbGV2YW50OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhc3QtMycsXG4gICAgICAgIHRhZzogJ09SQklUJyxcbiAgICAgICAgY29sb3I6ICdhbWJlcicsXG4gICAgICAgIHRleHQ6ICdUaGUgcGxhbmV0IGNvbXBsZXRlcyBvbmUgb3JiaXQgYXJvdW5kIGl0cyBob3N0IHN0YXIgZXZlcnkgMTkgRWFydGggZGF5cy4nLFxuICAgICAgICByZWxldmFudDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FzdC00JyxcbiAgICAgICAgdGFnOiAnVEVMRVNDT1BFJyxcbiAgICAgICAgY29sb3I6ICdjb3JhbCcsXG4gICAgICAgIHRleHQ6ICdUaGUgdGVhbSBsb2dnZWQgNDIgaG91cnMgb2Ygb2JzZXJ2aW5nIHRpbWUgb24gdGhlIEF0YWNhbWEgSW5mcmFyZWQgQXJyYXkuJyxcbiAgICAgICAgcmVsZXZhbnQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhc3QtNScsXG4gICAgICAgIHRhZzogJ0ZPTExPVy1VUCcsXG4gICAgICAgIGNvbG9yOiAnc2FnZScsXG4gICAgICAgIHRleHQ6ICdBIHNlY29uZCBvYnNlcnZpbmcgY2FtcGFpZ24gaXMgc2NoZWR1bGVkIHRvIG1lYXN1cmUgY2xvdWQtdG9wIHRlbXBlcmF0dXJlcyBuZXh0IHdpbnRlci4nLFxuICAgICAgICByZWxldmFudDogZmFsc2UsXG4gICAgICB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ0EnLFxuICAgICAgICB0ZXh0OiAnSW4gMjAyNCwgYXN0cm9ub21lciBOYWRpYSBPa2Fmb3JcdTIwMTlzIHRlYW0gdXNlZCBpbmZyYXJlZCB0cmFuc2l0IHNwZWN0cm9zY29weSB0byBkaXNjb3ZlciBQZWxhZ2lvcy00YiwgYSB0ZW1wZXJhdGUgb2NlYW4tYmVhcmluZyBleG9wbGFuZXQgb3JiaXRpbmcgYSByZWQgZHdhcmYgc3RhciA5NCBsaWdodC15ZWFycyBhd2F5LicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZWRpdG9yaWFsTm90ZTogJ0FwcHJvdmVkISBQcm9wZXJseSBpbnRyb2R1Y2VzIHdoYXQgUGVsYWdpb3MtNGIgaXMgYW5kIGhvdyBpdCB3YXMgZGlzY292ZXJlZCBmb3IgYSBuZXcgYXVkaWVuY2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnQicsXG4gICAgICAgIHRleHQ6ICdQZWxhZ2lvcy00YiBjb21wbGV0ZXMgYW4gb3JiaXQgZXZlcnkgMTkgRWFydGggZGF5cywgYW5kIHJlc2VhcmNoZXJzIHBsYW4gdG8gbWVhc3VyZSBpdHMgY2xvdWQtdG9wIHRlbXBlcmF0dXJlcyBuZXh0IHdpbnRlci4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBlZGl0b3JpYWxOb3RlOiAnQXNzdW1lcyB0aGUgcmVhZGVyIGFscmVhZHkga25vd3Mgd2hhdCBQZWxhZ2lvcy00YiBpc1x1MjAxNGRvZXNuXHUyMDE5dCBpbnRyb2R1Y2UgdGhlIGRpc2NvdmVyeS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdDJyxcbiAgICAgICAgdGV4dDogJ05hZGlhIE9rYWZvclx1MjAxOXMgcmVzZWFyY2ggZ3JvdXAgc3BlbnQgNDIgaG91cnMgY29sbGVjdGluZyBkYXRhIGF0IHRoZSBBdGFjYW1hIEluZnJhcmVkIEFycmF5IGluIDIwMjQuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZWRpdG9yaWFsTm90ZTogJ1RydWUsIGJ1dCBpdCBmb2N1c2VzIG9uIHRlbGVzY29wZSBob3VycyBhbmQgbmV2ZXIgZXZlbiBuYW1lcyBvciBkZWZpbmVzIFBlbGFnaW9zLTRiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0QnLFxuICAgICAgICB0ZXh0OiAnSW5mcmFyZWQgdHJhbnNpdCBzcGVjdHJvc2NvcHkgaXMgYW4gb2JzZXJ2YXRpb25hbCB0ZWNobmlxdWUgdXNlZCBkdXJpbmcgYSA0Mi1ob3VyIGNhbXBhaWduIG9uIGEgcmVkIGR3YXJmIHN0YXIuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZWRpdG9yaWFsTm90ZTogJ0Rlc2NyaWJlcyB0aGUgbWV0aG9kLCBub3QgdGhlIGludHJvZHVjdGlvbiBvZiB0aGUgbmV3bHkgZGlzY292ZXJlZCBleG9wbGFuZXQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYm90YW55LXNpbWlsYXJpdHknLFxuICAgIHRvcGljOiAnQm90YW55JyxcbiAgICBnb2FsUHJlZml4OiAnVGhlIHN0dWRlbnQgd2FudHMgdG8gJyxcbiAgICBhY3Rpb25WZXJiOiAnZW1waGFzaXplIGEgc2ltaWxhcml0eScsXG4gICAgZ29hbFN1ZmZpeDogJyBpbiBob3cgdHdvIGFyaWQtcmVnaW9uIHBsYW50cyBjb25zZXJ2ZSBtb2lzdHVyZS4nLFxuICAgIGNoZWNrbGlzdFZlcmJMYWJlbDogJ0hpZ2hsaWdodDogc2ltaWxhcml0eScsXG4gICAgY2FyZHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdib3QtMScsXG4gICAgICAgIHRhZzogJ1BMQU5UIEEnLFxuICAgICAgICBjb2xvcjogJ3NhZ2UnLFxuICAgICAgICB0ZXh0OiAnVGhlIFNvbm9yYW4gc2FndWFybyBvcGVucyBpdHMgbGVhZiBwb3JlcyBvbmx5IGF0IG5pZ2h0IHRvIHRha2UgaW4gY2FyYm9uIGRpb3hpZGUgd2hpbGUgdGVtcGVyYXR1cmVzIGFyZSBjb29sLicsXG4gICAgICAgIHJlbGV2YW50OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdib3QtMicsXG4gICAgICAgIHRhZzogJ0xJRkVTUEFOJyxcbiAgICAgICAgY29sb3I6ICdhbWJlcicsXG4gICAgICAgIHRleHQ6ICdBIG1hdHVyZSBzYWd1YXJvIGNhbiBsaXZlIGZvciBtb3JlIHRoYW4gMTUwIHllYXJzIGFuZCB3ZWlnaCBzZXZlcmFsIHRvbnMuJyxcbiAgICAgICAgcmVsZXZhbnQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdib3QtMycsXG4gICAgICAgIHRhZzogJ1BMQU5UIEInLFxuICAgICAgICBjb2xvcjogJ3RlYWwnLFxuICAgICAgICB0ZXh0OiAnVGhlIGhpZ2hsYW5kIGphZGUgYWdhdmUgbGlrZXdpc2Uga2VlcHMgaXRzIHBvcmVzIHNlYWxlZCBkdXJpbmcgc2NvcmNoaW5nIGFmdGVybm9vbnMsIG9wZW5pbmcgdGhlbSBhZnRlciBzdW5zZXQgdG8gbGltaXQgd2F0ZXIgbG9zcy4nLFxuICAgICAgICByZWxldmFudDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYm90LTQnLFxuICAgICAgICB0YWc6ICdQT0xMSU5BVElPTicsXG4gICAgICAgIGNvbG9yOiAnY29yYWwnLFxuICAgICAgICB0ZXh0OiAnU2FndWFybyBibG9zc29tcyBhcmUgcG9sbGluYXRlZCBwcmltYXJpbHkgYnkgbmVjdGFyLWZlZWRpbmcgYmF0cyBhbmQgd2hpdGUtd2luZ2VkIGRvdmVzLicsXG4gICAgICAgIHJlbGV2YW50OiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYm90LTUnLFxuICAgICAgICB0YWc6ICdCTE9PTScsXG4gICAgICAgIGNvbG9yOiAnaW5kaWdvJyxcbiAgICAgICAgdGV4dDogJ1VubGlrZSB0aGUgc2FndWFybywgd2hpY2ggZmxvd2VycyBhbm51YWxseSwgdGhlIGhpZ2hsYW5kIGphZGUgYWdhdmUgZmxvd2VycyBvbmx5IG9uY2UgYXQgdGhlIGVuZCBvZiBpdHMgbGlmZS4nLFxuICAgICAgICByZWxldmFudDogZmFsc2UsXG4gICAgICB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ0EnLFxuICAgICAgICB0ZXh0OiAnV2hlcmVhcyB0aGUgU29ub3JhbiBzYWd1YXJvIGZsb3dlcnMgZXZlcnkgeWVhciwgdGhlIGhpZ2hsYW5kIGphZGUgYWdhdmUgYmxvb21zIG9ubHkgb25jZSBhdCB0aGUgZW5kIG9mIGl0cyBsaWZlLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGVkaXRvcmlhbE5vdGU6ICdUcmFwISBUaGF0IGVtcGhhc2l6ZXMgYSBkaWZmZXJlbmNlIGluIGZsb3dlcmluZywgbm90IGEgc2ltaWxhcml0eSBpbiBjb25zZXJ2aW5nIG1vaXN0dXJlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0InLFxuICAgICAgICB0ZXh0OiAnVGhlIFNvbm9yYW4gc2FndWFybyBjYW4gbGl2ZSBmb3Igb3ZlciAxNTAgeWVhcnMgYW5kIHJlbGllcyBvbiBiYXRzIGFuZCBkb3ZlcyBmb3IgcG9sbGluYXRpb24uJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZWRpdG9yaWFsTm90ZTogJ0ZhY3R1YWxseSB0cnVlLCBidXQgaXQgbWVudGlvbnMgb25seSBvbmUgcGxhbnQgYW5kIGlnbm9yZXMgbW9pc3R1cmUgY29uc2VydmF0aW9uLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0MnLFxuICAgICAgICB0ZXh0OiAnRGVzZXJ0IHBsYW50cyBzdWNoIGFzIHRoZSBoaWdobGFuZCBqYWRlIGFnYXZlIHN1cnZpdmUgc2NvcmNoaW5nIGFmdGVybm9vbnMgaW4gYXJpZCByZWdpb25zIGJ5IGFkYXB0aW5nIHRoZWlyIGJpb2xvZ3kuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZWRpdG9yaWFsTm90ZTogJ1RvbyB2YWd1ZSBhbmQgb21pdHMgdGhlIHNhZ3Vhcm9cdTIwMTRkb2Vzblx1MjAxOXQgZHJhdyBhIGNvbmNyZXRlIHNpbWlsYXJpdHkgYmV0d2VlbiBib3RoIHBsYW50cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdEJyxcbiAgICAgICAgdGV4dDogJ0JvdGggdGhlIFNvbm9yYW4gc2FndWFybyBhbmQgdGhlIGhpZ2hsYW5kIGphZGUgYWdhdmUgY29uc2VydmUgbW9pc3R1cmUgYnkga2VlcGluZyB0aGVpciBwb3JlcyBjbG9zZWQgaW4gZGF5dGltZSBoZWF0IGFuZCBvcGVuaW5nIHRoZW0gb25seSBhdCBuaWdodC4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGVkaXRvcmlhbE5vdGU6ICdBcHByb3ZlZCEgTmFtZXMgYm90aCBwbGFudHMgYW5kIGNsZWFybHkgaGlnaGxpZ2h0cyB0aGVpciBzaGFyZWQgbm9jdHVybmFsIHBvcmUtb3BlbmluZyBzdHJhdGVneS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsaXQtc2VyaWFsaXphdGlvbicsXG4gICAgdG9waWM6ICdQdWJsaXNoaW5nIEhpc3RvcnknLFxuICAgIGdvYWxQcmVmaXg6ICdUaGUgc3R1ZGVudCB3YW50cyB0byAnLFxuICAgIGFjdGlvblZlcmI6ICdoaWdobGlnaHQgYSBzaGlmdCcsXG4gICAgZ29hbFN1ZmZpeDogJyBpbiBob3cgbmluZXRlZW50aC1jZW50dXJ5IHJlYWRlcnMgYWNjZXNzZWQgbmV3IG5vdmVscy4nLFxuICAgIGNoZWNrbGlzdFZlcmJMYWJlbDogJ0hpZ2hsaWdodDogc2hpZnQnLFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbGl0LTEnLFxuICAgICAgICB0YWc6ICdCRUZPUkUnLFxuICAgICAgICBjb2xvcjogJ2NvcmFsJyxcbiAgICAgICAgdGV4dDogJ0luIHRoZSBlYXJseSAxODIwcywgbmV3bHkgcHJpbnRlZCBub3ZlbHMgd2VyZSBzb2xkIG1haW5seSBhcyBjb3N0bHkgdGhyZWUtdm9sdW1lIGJvdW5kIHNldHMgYWZmb3JkYWJsZSBvbmx5IHRvIHdlYWx0aHkgYnV5ZXJzIG9yIHByaXZhdGUgY2x1YnMuJyxcbiAgICAgICAgcmVsZXZhbnQ6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2xpdC0yJyxcbiAgICAgICAgdGFnOiAnQUZURVInLFxuICAgICAgICBjb2xvcjogJ3RlYWwnLFxuICAgICAgICB0ZXh0OiAnQnkgdGhlIDE4NDBzLCBwdWJsaXNoZXJzIGJlZ2FuIHJlbGVhc2luZyBub3ZlbHMgaW4gaW5leHBlbnNpdmUgbW9udGhseSBwYXBlcmJvdW5kIGluc3RhbGxtZW50cyB0aGF0IHdvcmtpbmctY2xhc3MgcmVhZGVycyBjb3VsZCBidXkgZm9yIGEgc2hpbGxpbmcuJyxcbiAgICAgICAgcmVsZXZhbnQ6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2xpdC0zJyxcbiAgICAgICAgdGFnOiAnQVJUV09SSycsXG4gICAgICAgIGNvbG9yOiAnYW1iZXInLFxuICAgICAgICB0ZXh0OiAnTWFueSBtb250aGx5IGluc3RhbGxtZW50cyBpbmNsdWRlZCB0d28gZXRjaGVkIGlsbHVzdHJhdGlvbnMgd3JhcHBlZCBpbiBncmVlbiBvciB5ZWxsb3cgcGFwZXIgY292ZXJzLicsXG4gICAgICAgIHJlbGV2YW50OiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbGl0LTQnLFxuICAgICAgICB0YWc6ICdQQUNJTkcnLFxuICAgICAgICBjb2xvcjogJ2luZGlnbycsXG4gICAgICAgIHRleHQ6ICdBdXRob3JzIG9mdGVuIGVuZGVkIGVhY2ggY2hhcHRlciBvbiBhIHN1c3BlbnNlZnVsIGNsaWZmaGFuZ2VyIHRvIGVuY291cmFnZSByZWFkZXJzIHRvIGJ1eSB0aGUgbmV4dCBpc3N1ZS4nLFxuICAgICAgICByZWxldmFudDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2xpdC01JyxcbiAgICAgICAgdGFnOiAnUFJJTlQgUlVOJyxcbiAgICAgICAgY29sb3I6ICdzYWdlJyxcbiAgICAgICAgdGV4dDogJ1N0ZWFtLXBvd2VyZWQgcm90YXJ5IHByZXNzZXMgc3BlZCB1cCBuZXdzcGFwZXIgcHJvZHVjdGlvbiBhY3Jvc3MgTG9uZG9uIGFuZCBNYW5jaGVzdGVyLicsXG4gICAgICAgIHJlbGV2YW50OiBmYWxzZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBvcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnQScsXG4gICAgICAgIHRleHQ6ICdOaW5ldGVlbnRoLWNlbnR1cnkgbW9udGhseSBub3ZlbCBpbnN0YWxsbWVudHMgZnJlcXVlbnRseSBmZWF0dXJlZCB0d28gZXRjaGVkIGlsbHVzdHJhdGlvbnMgYW5kIGNsaWZmaGFuZ2VyIGNoYXB0ZXIgZW5kaW5ncy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBlZGl0b3JpYWxOb3RlOiAnVHJ1ZSBkZXRhaWxzIGFib3V0IGluc3RhbGxtZW50cywgYnV0IGl0IGRvZXNuXHUyMDE5dCBzaG93IGEgaGlzdG9yaWNhbCBzaGlmdCBmcm9tIGVhcmxpZXIgYWNjZXNzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0InLFxuICAgICAgICB0ZXh0OiAnQWNjZXNzIHRvIG5ldyBub3ZlbHMgYnJvYWRlbmVkIGRyYW1hdGljYWxseSBiZXR3ZWVuIHRoZSAxODIwcyBhbmQgMTg0MHMgYXMgcHVibGlzaGVycyBtb3ZlZCBmcm9tIGNvc3RseSB0aHJlZS12b2x1bWUgc2V0cyB0byBhZmZvcmRhYmxlIG1vbnRobHkgaW5zdGFsbG1lbnRzLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZWRpdG9yaWFsTm90ZTogJ0FwcHJvdmVkISBDYXB0dXJlcyB0aGUgY2xlYXIgYmVmb3JlLWFuZC1hZnRlciBzaGlmdCBpbiBob3cgcmVhZGVycyBhY2Nlc3NlZCBuZXcgbm92ZWxzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0MnLFxuICAgICAgICB0ZXh0OiAnSW4gdGhlIGVhcmx5IDE4MjBzLCBwcml2YXRlIGNsdWJzIGFuZCB3ZWFsdGh5IGJ1eWVycyBwdXJjaGFzZWQgbmV3IG5vdmVscyBpbiBleHBlbnNpdmUgdGhyZWUtdm9sdW1lIGJvdW5kIGVkaXRpb25zLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGVkaXRvcmlhbE5vdGU6ICdDb3ZlcnMgb25seSB0aGUgXHUyMDFDYmVmb3JlXHUyMDFEIHN0YXRlXHUyMDE0bWlzc2luZyB0aGUgc2hpZnQgdG8gdGhlIDE4NDBzIGZvcm1hdC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdEJyxcbiAgICAgICAgdGV4dDogJ1N0ZWFtLXBvd2VyZWQgcm90YXJ5IHByZXNzZXMgYWNjZWxlcmF0ZWQgbmV3c3BhcGVyIHByaW50aW5nIGluIExvbmRvbiBhbmQgTWFuY2hlc3RlciBkdXJpbmcgdGhlIG5pbmV0ZWVudGggY2VudHVyeS4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBlZGl0b3JpYWxOb3RlOiAnRmFjdHVhbGx5IGFjY3VyYXRlLCBidXQgaXRcdTIwMTlzIGFib3V0IG5ld3NwYXBlciBwcmVzc2VzIHJhdGhlciB0aGFuIHJlYWRlcnNcdTIwMTkgYWNjZXNzIHRvIG5vdmVscy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhY291c3RpY3MtcGFuZWxzJyxcbiAgICB0b3BpYzogJ0Fjb3VzdGljIERlc2lnbicsXG4gICAgZ29hbFByZWZpeDogJ1RoZSBzdHVkZW50IHdhbnRzIHRvICcsXG4gICAgYWN0aW9uVmVyYjogJ2NvbnRyYXN0IHRoZSBwcmltYXJ5IGZ1bmN0aW9ucycsXG4gICAgZ29hbFN1ZmZpeDogJyBvZiB0d28gdHlwZXMgb2YgY29uY2VydC1oYWxsIHdhbGwgcGFuZWxzLicsXG4gICAgY2hlY2tsaXN0VmVyYkxhYmVsOiAnSGlnaGxpZ2h0OiBjb250cmFzdCcsXG4gICAgY2FyZHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhY28tMScsXG4gICAgICAgIHRhZzogJ1BBTkVMIEEnLFxuICAgICAgICBjb2xvcjogJ2luZGlnbycsXG4gICAgICAgIHRleHQ6ICdQb3JvdXMgYWNvdXN0aWMgYWJzb3JiZXJzIHRyYXAgc291bmQgd2F2ZXMgaW5zaWRlIG1pbmVyYWwgd29vbCB0byBkYW1wZW4gdW53YW50ZWQgZWNob2VzIGFuZCBzaG9ydGVuIHJldmVyYmVyYXRpb24uJyxcbiAgICAgICAgcmVsZXZhbnQ6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Fjby0yJyxcbiAgICAgICAgdGFnOiAnUEFORUwgQicsXG4gICAgICAgIGNvbG9yOiAnYW1iZXInLFxuICAgICAgICB0ZXh0OiAnU2N1bHB0ZWQgd29vZGVuIGRpZmZ1c2VycyBzY2F0dGVyIHNvdW5kIHdhdmVzIGV2ZW5seSBpbiBtdWx0aXBsZSBkaXJlY3Rpb25zIHRvIHByZXNlcnZlIGEgcm9vbVx1MjAxOXMgbmF0dXJhbCB3YXJtdGggd2l0aG91dCBkZWFkZW5pbmcgaXQuJyxcbiAgICAgICAgcmVsZXZhbnQ6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Fjby0zJyxcbiAgICAgICAgdGFnOiAnUExBQ0VNRU5UJyxcbiAgICAgICAgY29sb3I6ICdzYWdlJyxcbiAgICAgICAgdGV4dDogJ0Fjb3VzdGljIGVuZ2luZWVyIFRvbWFzIExpbmRob2xtIGluc3RhbGxzIGJvdGggcGFuZWwgdHlwZXMgYWxvbmcgdGhlIHVwcGVyIHNpZGUgd2FsbHMgb2YgbWlkLXNpemVkIHJlY2l0YWwgaGFsbHMuJyxcbiAgICAgICAgcmVsZXZhbnQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhY28tNCcsXG4gICAgICAgIHRhZzogJ0ZJTklTSCcsXG4gICAgICAgIGNvbG9yOiAnY29yYWwnLFxuICAgICAgICB0ZXh0OiAnRGlmZnVzZXIgYmxvY2tzIGFyZSBvZnRlbiBjYXJ2ZWQgZnJvbSBraWxuLWRyaWVkIGJpcmNoIG9yIHdoaXRlIG9hay4nLFxuICAgICAgICByZWxldmFudDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Fjby01JyxcbiAgICAgICAgdGFnOiAnVEVTVElORycsXG4gICAgICAgIGNvbG9yOiAndGVhbCcsXG4gICAgICAgIHRleHQ6ICdFbmdpbmVlcnMgdmVyaWZ5IGhhbGwgYWNvdXN0aWNzIGJ5IHJlY29yZGluZyBpbXB1bHNlIHJlc3BvbnNlcyB3aXRoIG9tbmlkaXJlY3Rpb25hbCBtaWNyb3Bob25lcy4nLFxuICAgICAgICByZWxldmFudDogZmFsc2UsXG4gICAgICB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ0EnLFxuICAgICAgICB0ZXh0OiAnV2hpbGUgcG9yb3VzIGFic29yYmVycyB0cmFwIHNvdW5kIGVuZXJneSB0byBkYW1wZW4gZWNob2VzLCBzY3VscHRlZCB3b29kZW4gZGlmZnVzZXJzIHNjYXR0ZXIgd2F2ZXMgZXZlbmx5IHRvIHByZXNlcnZlIGEgaGFsbFx1MjAxOXMgYWNvdXN0aWMgd2FybXRoLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZWRpdG9yaWFsTm90ZTogJ0FwcHJvdmVkISBTaGFycGx5IGNvbnRyYXN0cyB0aGUgY29yZSBmdW5jdGlvbiBvZiBhYnNvcmJlcnMgdmVyc3VzIGRpZmZ1c2Vycy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdCJyxcbiAgICAgICAgdGV4dDogJ0Fjb3VzdGljIGVuZ2luZWVyIFRvbWFzIExpbmRob2xtIG1vdW50cyBib3RoIGFic29yYmVycyBhbmQgZGlmZnVzZXJzIGFsb25nIHRoZSB1cHBlciB3YWxscyBvZiBtaWQtc2l6ZWQgcmVjaXRhbCBoYWxscy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBlZGl0b3JpYWxOb3RlOiAnVHJ1ZSBhYm91dCBwbGFjZW1lbnQsIGJ1dCBpdCBkb2Vzblx1MjAxOXQgY29udHJhc3Qgd2hhdCBlYWNoIHBhbmVsIGFjdHVhbGx5IGRvZXMgdG8gc291bmQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnQycsXG4gICAgICAgIHRleHQ6ICdTY3VscHRlZCB3b29kZW4gZGlmZnVzZXJzLCBjb21tb25seSBjYXJ2ZWQgZnJvbSBiaXJjaCBvciB3aGl0ZSBvYWssIGFyZSB0ZXN0ZWQgdXNpbmcgb21uaWRpcmVjdGlvbmFsIG1pY3JvcGhvbmVzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGVkaXRvcmlhbE5vdGU6ICdNZW50aW9ucyBtYXRlcmlhbHMgYW5kIHRlc3RpbmcgZm9yIG9ubHkgb25lIHBhbmVsXHUyMDE0ZmFpbHMgdG8gY29udHJhc3QgZnVuY3Rpb25zLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0QnLFxuICAgICAgICB0ZXh0OiAnQ29uY2VydC1oYWxsIGVuZ2luZWVycyB1c2UgbWluZXJhbCB3b29sIGFuZCBraWxuLWRyaWVkIHdvb2QgdG8gY29uc3RydWN0IHNwZWNpYWxpemVkIHdhbGwgdHJlYXRtZW50cy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBlZGl0b3JpYWxOb3RlOiAnTGlzdHMgbWF0ZXJpYWxzIHdpdGhvdXQgY29udHJhc3RpbmcgaG93IHRoZSB0d28gcGFuZWwgdHlwZXMgaGFuZGxlIHNvdW5kIHdhdmVzLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BhbGVvLXN0dWR5JyxcbiAgICB0b3BpYzogJ1BhbGVvYm90YW55JyxcbiAgICBnb2FsUHJlZml4OiAnVGhlIHN0dWRlbnQgd2FudHMgdG8gJyxcbiAgICBhY3Rpb25WZXJiOiAncHJlc2VudCB0aGUgc3R1ZHkgYW5kIGl0cyBmaW5kaW5ncycsXG4gICAgZ29hbFN1ZmZpeDogJyBvbiBmb3NzaWxpemVkIEFyY3RpYyB0cmVlIHJpbmdzLicsXG4gICAgY2hlY2tsaXN0VmVyYkxhYmVsOiAnSGlnaGxpZ2h0OiBzdHVkeSAmIGZpbmRpbmdzJyxcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3BhbC0xJyxcbiAgICAgICAgdGFnOiAnVEhFIFNUVURZJyxcbiAgICAgICAgY29sb3I6ICd0ZWFsJyxcbiAgICAgICAgdGV4dDogJ0luIDIwMjUsIHBhbGVvYm90YW5pc3QgUHJpeWEgU3VicmFtYW5pYW4gYW5hbHl6ZWQgNjQgZm9zc2lsaXplZCByZWR3b29kIHN0dW1wcyBleGNhdmF0ZWQgZnJvbSBhbiBhbmNpZW50IEFyY3RpYyBpc2xhbmQuJyxcbiAgICAgICAgcmVsZXZhbnQ6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3BhbC0yJyxcbiAgICAgICAgdGFnOiAnRklORElORycsXG4gICAgICAgIGNvbG9yOiAnY29yYWwnLFxuICAgICAgICB0ZXh0OiAnSGVyIHJpbmctd2lkdGggbWVhc3VyZW1lbnRzIHJldmVhbGVkIHdpZGUsIHVuaW50ZXJydXB0ZWQgYW5udWFsIGdyb3d0aCByaW5ncyBpbmRpY2F0aW5nIG1pbGQsIGljZS1mcmVlIHN1bW1lcnMgNDUgbWlsbGlvbiB5ZWFycyBhZ28uJyxcbiAgICAgICAgcmVsZXZhbnQ6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3BhbC0zJyxcbiAgICAgICAgdGFnOiAnRVhQRURJVElPTicsXG4gICAgICAgIGNvbG9yOiAnYW1iZXInLFxuICAgICAgICB0ZXh0OiAnRmllbGQgY3Jld3MgcmVhY2hlZCB0aGUgZXhjYXZhdGlvbiBzaXRlIGJ5IGJ1c2ggcGxhbmUgZHVyaW5nIGEgYnJpZWYgc2l4LXdlZWsgc3VtbWVyIHdpbmRvdy4nLFxuICAgICAgICByZWxldmFudDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3BhbC00JyxcbiAgICAgICAgdGFnOiAnU1RPUkFHRScsXG4gICAgICAgIGNvbG9yOiAnaW5kaWdvJyxcbiAgICAgICAgdGV4dDogJ1NldmVyYWwgd2VsbC1wcmVzZXJ2ZWQgY29yZSBzYW1wbGVzIGFyZSBub3cgYXJjaGl2ZWQgYXQgdGhlIE5vcnRoZXJuIE5hdHVyYWwgSGlzdG9yeSBNdXNldW0uJyxcbiAgICAgICAgcmVsZXZhbnQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwYWwtNScsXG4gICAgICAgIHRhZzogJ1BSRVNFUlZBVElPTicsXG4gICAgICAgIGNvbG9yOiAnc2FnZScsXG4gICAgICAgIHRleHQ6ICdGaW5lIHZvbGNhbmljIHNpbHQgYnVyaWVkIHRoZSBmb3Jlc3QgZmxvb3IgcXVpY2tseSwgc2hpZWxkaW5nIHRoZSB3b29kIGZyb20gZGVjYXkuJyxcbiAgICAgICAgcmVsZXZhbnQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdBJyxcbiAgICAgICAgdGV4dDogJ1ZvbGNhbmljIHNpbHQgcmFwaWRseSBidXJpZWQgYW4gYW5jaWVudCBBcmN0aWMgZm9yZXN0IGZsb29yLCBwcmVzZXJ2aW5nIHJlZHdvb2Qgc3R1bXBzIHRoYXQgYXJlIG5vdyBzdG9yZWQgaW4gYSBtdXNldW0uJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZWRpdG9yaWFsTm90ZTogJ0V4cGxhaW5zIHByZXNlcnZhdGlvbiBhbmQgc3RvcmFnZSwgYnV0IG9taXRzIGJvdGggdGhlIHN0dWR5IGFuZCBpdHMgY2xpbWF0ZSBmaW5kaW5ncy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdCJyxcbiAgICAgICAgdGV4dDogJ0R1cmluZyBhIHNpeC13ZWVrIHN1bW1lciBleHBlZGl0aW9uLCBjcmV3cyBmbGV3IGJ5IGJ1c2ggcGxhbmUgdG8gZXhjYXZhdGUgNjQgZm9zc2lsaXplZCByZWR3b29kIHN0dW1wcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBlZGl0b3JpYWxOb3RlOiAnRGVzY3JpYmVzIGZpZWxkd29yayBsb2dpc3RpY3Mgd2l0aG91dCBwcmVzZW50aW5nIHdoYXQgdGhlIHN0dWR5IGFjdHVhbGx5IGZvdW5kLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0MnLFxuICAgICAgICB0ZXh0OiAnRm9ydHktZml2ZSBtaWxsaW9uIHllYXJzIGFnbywgdGhlIEFyY3RpYyBleHBlcmllbmNlZCBtaWxkLCBpY2UtZnJlZSBzdW1tZXJzIGNhcGFibGUgb2Ygc3VwcG9ydGluZyBsdXNoIHJlZHdvb2QgZ3Jvd3RoLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGVkaXRvcmlhbE5vdGU6ICdTdGF0ZXMgdGhlIGNvbmNsdXNpb24sIGJ1dCBuZXZlciBwcmVzZW50cyB0aGUgc3R1ZHkgb3IgcmVzZWFyY2hlciBiZWhpbmQgdGhlIGZpbmRpbmcuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnRCcsXG4gICAgICAgIHRleHQ6ICdJbiBhIDIwMjUgc3R1ZHkgb2YgNjQgZm9zc2lsaXplZCBBcmN0aWMgcmVkd29vZCBzdHVtcHMsIFByaXlhIFN1YnJhbWFuaWFuIGZvdW5kIHdpZGUgYW5udWFsIGdyb3d0aCByaW5ncyBwb2ludGluZyB0byBtaWxkLCBpY2UtZnJlZSBzdW1tZXJzIDQ1IG1pbGxpb24geWVhcnMgYWdvLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZWRpdG9yaWFsTm90ZTogJ0FwcHJvdmVkISBQcmVzZW50cyBib3RoIHRoZSAyMDI1IHN0dWR5IGFuZCBpdHMga2V5IHJpbmctd2lkdGggZmluZGluZ3MgY2xlYW5seS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICd1cmJhbi1leGFtcGxlJyxcbiAgICB0b3BpYzogJ1VyYmFuIFBsYW5uaW5nJyxcbiAgICBnb2FsUHJlZml4OiAnVGhlIHN0dWRlbnQgd2FudHMgdG8gJyxcbiAgICBhY3Rpb25WZXJiOiAncHJvdmlkZSBhIGNvbmNyZXRlIGV4YW1wbGUnLFxuICAgIGdvYWxTdWZmaXg6ICcgb2YgcGFzc2l2ZSBjb29saW5nIGFyY2hpdGVjdHVyZSBsb3dlcmluZyBzdHJlZXQgdGVtcGVyYXR1cmVzLicsXG4gICAgY2hlY2tsaXN0VmVyYkxhYmVsOiAnSGlnaGxpZ2h0OiBjb25jcmV0ZSBleGFtcGxlJyxcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3VyYi0xJyxcbiAgICAgICAgdGFnOiAnQ09OQ0VQVCcsXG4gICAgICAgIGNvbG9yOiAnc2FnZScsXG4gICAgICAgIHRleHQ6ICdQYXNzaXZlIGNvb2xpbmcgdXJiYW4gZGVzaWduIGxvd2VycyBvdXRkb29yIGhlYXQgd2l0aG91dCByZWx5aW5nIG9uIG1lY2hhbmljYWwgYWlyLWNvbmRpdGlvbmluZy4nLFxuICAgICAgICByZWxldmFudDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndXJiLTInLFxuICAgICAgICB0YWc6ICdFWEFNUExFJyxcbiAgICAgICAgY29sb3I6ICdjb3JhbCcsXG4gICAgICAgIHRleHQ6ICdJbiBDb3Jkb2JhXHUyMDE5cyBPbGQgUXVhcnRlciwgbmFycm93IHdoaXRld2FzaGVkIGFsbGV5cyBwYWlyZWQgd2l0aCBzaGFkZWQgY291cnR5YXJkIGF3bmluZ3MgZHJvcCBtaWRkYXkgc3RyZWV0IHRlbXBlcmF0dXJlcyBieSB1cCB0byA2XHUwMEIwQy4nLFxuICAgICAgICByZWxldmFudDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndXJiLTMnLFxuICAgICAgICB0YWc6ICdQT0xJQ1knLFxuICAgICAgICBjb2xvcjogJ2luZGlnbycsXG4gICAgICAgIHRleHQ6ICdNdW5pY2lwYWwgcGxhbm5lcnMgYWNyb3NzIHR3ZWx2ZSBNZWRpdGVycmFuZWFuIGNpdGllcyBkcmFmdGVkIG5ldyBoZWF0LXJlc2lsaWVuY2UgZ3VpZGVsaW5lcyBpbiAyMDIzLicsXG4gICAgICAgIHJlbGV2YW50OiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndXJiLTQnLFxuICAgICAgICB0YWc6ICdUT1VSSVNNJyxcbiAgICAgICAgY29sb3I6ICdhbWJlcicsXG4gICAgICAgIHRleHQ6ICdDb3Jkb2JhXHUyMDE5cyBhbm51YWwgc3ByaW5nIGNvdXJ0eWFyZCBmZXN0aXZhbCBkcmF3cyB0ZW5zIG9mIHRob3VzYW5kcyBvZiB2aXNpdG9ycyBlYWNoIE1heS4nLFxuICAgICAgICByZWxldmFudDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3VyYi01JyxcbiAgICAgICAgdGFnOiAnQ09TVCcsXG4gICAgICAgIGNvbG9yOiAndGVhbCcsXG4gICAgICAgIHRleHQ6ICdNZWNoYW5pY2FsIGNvb2xpbmcgc3lzdGVtcyBhY2NvdW50IGZvciBhIGxhcmdlIHNoYXJlIG9mIHBlYWsgc3VtbWVyIGVsZWN0cmljaXR5IGRlbWFuZC4nLFxuICAgICAgICByZWxldmFudDogZmFsc2UsXG4gICAgICB9LFxuICAgIF0sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ0EnLFxuICAgICAgICB0ZXh0OiAnUGFzc2l2ZSBjb29saW5nIHVyYmFuIGRlc2lnbiByZWR1Y2VzIG91dGRvb3IgaGVhdCB3aXRob3V0IHRoZSBoZWF2eSBlbGVjdHJpY2l0eSBkZW1hbmQgb2YgbWVjaGFuaWNhbCBhaXItY29uZGl0aW9uaW5nLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGVkaXRvcmlhbE5vdGU6ICdEZWZpbmVzIHRoZSBnZW5lcmFsIGNvbmNlcHQgYWNjdXJhdGVseSwgYnV0IGdpdmVzIG5vIGNvbmNyZXRlIHJlYWwtd29ybGQgZXhhbXBsZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdCJyxcbiAgICAgICAgdGV4dDogJ1R3ZWx2ZSBNZWRpdGVycmFuZWFuIGNpdGllcyBhZG9wdGVkIHVwZGF0ZWQgaGVhdC1yZXNpbGllbmNlIGd1aWRlbGluZXMgaW4gMjAyMyB0byBwcmVwYXJlIGZvciB3YXJtZXIgc3VtbWVycy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBlZGl0b3JpYWxOb3RlOiAnTWVudGlvbnMgcG9saWN5IGd1aWRlbGluZXMgcmF0aGVyIHRoYW4gYSBjb25jcmV0ZSBleGFtcGxlIG9mIHBhc3NpdmUgY29vbGluZyBsb3dlcmluZyBzdHJlZXQgaGVhdC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdDJyxcbiAgICAgICAgdGV4dDogJ0FzIGEgY29uY3JldGUgZXhhbXBsZSBvZiBwYXNzaXZlIGNvb2xpbmcsIENvcmRvYmFcdTIwMTlzIG5hcnJvdyB3aGl0ZXdhc2hlZCBhbGxleXMgYW5kIHNoYWRlZCBjb3VydHlhcmQgYXduaW5ncyBsb3dlciBtaWRkYXkgc3RyZWV0IHRlbXBlcmF0dXJlcyBieSB1cCB0byA2XHUwMEIwQyB3aXRob3V0IG1lY2hhbmljYWwgYWlyLWNvbmRpdGlvbmluZy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGVkaXRvcmlhbE5vdGU6ICdBcHByb3ZlZCEgRGVsaXZlcnMgYSBzcGVjaWZpYywgbWVhc3VyYWJsZSBleGFtcGxlIG9mIHBhc3NpdmUgY29vbGluZyBsb3dlcmluZyBzdHJlZXQgdGVtcGVyYXR1cmVzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0QnLFxuICAgICAgICB0ZXh0OiAnQ29yZG9iYVx1MjAxOXMgT2xkIFF1YXJ0ZXIgaG9zdHMgYSBjZWxlYnJhdGVkIHNwcmluZyBjb3VydHlhcmQgZmVzdGl2YWwgdGhhdCBhdHRyYWN0cyB0ZW5zIG9mIHRob3VzYW5kcyBvZiB2aXNpdG9ycyBldmVyeSBNYXkuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZWRpdG9yaWFsTm90ZTogJ1RydWUgYWJvdXQgQ29yZG9iYSwgYnV0IGl0IGZvY3VzZXMgb24gdG91cmlzbSBpbnN0ZWFkIG9mIHBhc3NpdmUgY29vbGluZyB0ZW1wZXJhdHVyZXMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBEZXNrU2Z4S2V5ID1cbiAgfCAncGFwZXJfcnVzdGxlJ1xuICB8ICdwZW5fc3RyaWtlJ1xuICB8ICdwZW5fdW5zdHJpa2UnXG4gIHwgJ2hpZ2hsaWdodGVyJ1xuICB8ICdzdGFtcF90aHVkJ1xuICB8ICdpbmtfc211ZGdlJ1xuICB8ICdjb25mZXR0aV9jaGltZSdcbiAgfCAndWlfY2xpY2snO1xuXG5jb25zdCBBVURJT19UUkFDS1M6IFJlY29yZDxEZXNrU2Z4S2V5IHwgJ2JnbV9kZXNrJywgc3RyaW5nPiA9IHtcbiAgYmdtX2Rlc2s6ICdhc3NldHMvYXVkaW8vYmdtX2Rlc2subXAzJyxcbiAgcGFwZXJfcnVzdGxlOiAnYXNzZXRzL2F1ZGlvL3BhcGVyX3J1c3RsZS53YXYnLFxuICBwZW5fc3RyaWtlOiAnYXNzZXRzL2F1ZGlvL3Blbl9zdHJpa2Uud2F2JyxcbiAgcGVuX3Vuc3RyaWtlOiAnYXNzZXRzL2F1ZGlvL3Blbl91bnN0cmlrZS53YXYnLFxuICBoaWdobGlnaHRlcjogJ2Fzc2V0cy9hdWRpby9oaWdobGlnaHRlci53YXYnLFxuICBzdGFtcF90aHVkOiAnYXNzZXRzL2F1ZGlvL3N0YW1wX3RodWQud2F2JyxcbiAgaW5rX3NtdWRnZTogJ2Fzc2V0cy9hdWRpby9pbmtfc211ZGdlLndhdicsXG4gIGNvbmZldHRpX2NoaW1lOiAnYXNzZXRzL2F1ZGlvL2NvbmZldHRpX2NoaW1lLndhdicsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgRGVza0F1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjgsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3N5bnRoZXNpc19kZXNrX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgdW5sb2NrQW5kU3RhcnRCZ20oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBhd2FpdCB0aGlzLmVuc3VyZUxvYWRlZCgpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ21fZGVzaycsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI4LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZW5zdXJlTG9hZGVkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuIFByb21pc2UucmVzb2x2ZSgpO1xuICAgIGlmICghdGhpcy5sb2FkaW5nUHJvbWlzZSkge1xuICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMuYXVkaW9cbiAgICAgICAgLmxvYWQoQVVESU9fVFJBQ0tTKVxuICAgICAgICAudGhlbigoKSA9PiB7XG4gICAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgfSk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmxvYWRpbmdQcm9taXNlO1xuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBEZXNrU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB2b2lkIHRoaXMuZW5zdXJlTG9hZGVkKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHtcbiAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuODUsXG4gICAgICBqaXR0ZXI6IG9wdHM/LmppdHRlciA/PyAwLjA0LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImludGVyZmFjZSBDb25mZXR0aVBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICByb3Q6IG51bWJlcjtcbiAgdnJvdDogbnVtYmVyO1xuICB0aWx0OiBudW1iZXI7XG4gIHZ0aWx0OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgSW5rRHJvcGxldCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtsZVBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCcmVlemVTdHJlYWsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGVuZ3RoOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3RhbXBSaW5nIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgbWF4UjogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuY29uc3QgQ09ORkVUVElfUEFMRVRURSA9IFtcbiAgJyNFNUE5M0InLCAvLyBhbWJlciBnb2xkXG4gICcjMkU3RDZGJywgLy8gZWRpdG9yaWFsIHRlYWxcbiAgJyNENjVBNDcnLCAvLyB3YXJtIGNvcmFsXG4gICcjM0Q1QTgwJywgLy8gZGVlcCBzbGF0ZSBibHVlXG4gICcjRjRFOEMxJywgLy8gY3JlYW0gY2FyZHN0b2NrXG4gICcjQzAzOTJCJywgLy8gc3RhbXAgY3JpbXNvblxuXTtcblxuZXhwb3J0IGNsYXNzIERlc2tDYW52YXNWZngge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgdmZ4Q2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gIHByaXZhdGUgdmZ4Q3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQgfCBudWxsO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICBwcml2YXRlIGJnSW1hZ2U6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgYmdMb2FkZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIGNvbmZldHRpOiBDb25mZXR0aVBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBpbmtEcm9wczogSW5rRHJvcGxldFtdID0gW107XG4gIHByaXZhdGUgc3BhcmtsZXM6IFNwYXJrbGVQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgZHVzdDogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIGJyZWV6ZXM6IEJyZWV6ZVN0cmVha1tdID0gW107XG4gIHByaXZhdGUgc3RhbXBSaW5nczogU3RhbXBSaW5nW10gPSBbXTtcblxuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGJyZWV6ZVRpbWVyID0gMy44O1xuICBwcml2YXRlIG9uQnJlZXplQ2FsbGJhY2s/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gICAgb25CcmVlemU/OiAoKSA9PiB2b2lkLFxuICAgIHZmeENhbnZhcz86IEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbCxcbiAgKSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY29udGV4dCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY29udGV4dCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjb250ZXh0IGZvciBkZXNrIGNhbnZhcycpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGNvbnRleHQ7XG4gICAgdGhpcy52ZnhDYW52YXMgPSB2ZnhDYW52YXMgPz8gbnVsbDtcbiAgICB0aGlzLnZmeEN0eCA9IHRoaXMudmZ4Q2FudmFzID8gdGhpcy52ZnhDYW52YXMuZ2V0Q29udGV4dCgnMmQnKSA6IG51bGw7XG4gICAgdGhpcy5vbkJyZWV6ZUNhbGxiYWNrID0gb25CcmVlemU7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1hZ2Uub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ0xvYWRlZCA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1hZ2Uuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZXNrX3N1cmZhY2UucG5nJztcblxuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5pbml0RHVzdE1vdGVzKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMjQwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG5cbiAgICBpZiAodGhpcy52ZnhDYW52YXMgJiYgdGhpcy52ZnhDdHgpIHtcbiAgICAgIHRoaXMudmZ4Q2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgICAgdGhpcy52ZnhDYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICAgIHRoaXMudmZ4Q2FudmFzLnN0eWxlLndpZHRoID0gYCR7dGhpcy53aWR0aH1weGA7XG4gICAgICB0aGlzLnZmeENhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gICAgICB0aGlzLnZmeEN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGluaXREdXN0TW90ZXMoKTogdm9pZCB7XG4gICAgdGhpcy5kdXN0ID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICB0aGlzLmR1c3QucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB0aGlzLndpZHRoLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogdGhpcy5oZWlnaHQsXG4gICAgICAgIHZ4OiA2ICsgTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgICB2eTogMyArIE1hdGgucmFuZG9tKCkgKiA2LFxuICAgICAgICByOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICBhbHBoYTogMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjIsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3Bhd25Db25mZXR0aUJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGFtcFJpbmdzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICByOiAyMixcbiAgICAgIG1heFI6IDEzMCxcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlOiAwLjQyLFxuICAgIH0pO1xuXG4gICAgY29uc3QgY291bnQgPSA2NDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMjU7XG4gICAgICBjb25zdCBzcGVlZCA9IDE1MCArIE1hdGgucmFuZG9tKCkgKiAzNDA7XG4gICAgICB0aGlzLmNvbmZldHRpLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDEzMCxcbiAgICAgICAgdzogNiArIE1hdGgucmFuZG9tKCkgKiA2LFxuICAgICAgICBoOiA0ICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICAgIGNvbG9yOiBDT05GRVRUSV9QQUxFVFRFW2kgJSBDT05GRVRUSV9QQUxFVFRFLmxlbmd0aF0sXG4gICAgICAgIHJvdDogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB2cm90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgdGlsdDogTWF0aC5yYW5kb20oKSAqIE1hdGguUEksXG4gICAgICAgIHZ0aWx0OiA1ICsgTWF0aC5yYW5kb20oKSAqIDgsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEuMjUgKyBNYXRoLnJhbmRvbSgpICogMC43NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzcGF3bklua1NtdWRnZSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50ID0gMjY7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZWVkID0gNTUgKyBNYXRoLnJhbmRvbSgpICogMTkwO1xuICAgICAgdGhpcy5pbmtEcm9wcy5wdXNoKHtcbiAgICAgICAgeDogeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE4LFxuICAgICAgICB5OiB5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICByOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogNixcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNwYXduSGlnaGxpZ2h0U3BhcmtsZXMoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gLU1hdGguUEkgKiAwLjE1ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogTWF0aC5QSSAqIDEuNDtcbiAgICAgIGNvbnN0IHNwZWVkID0gNDAgKyBNYXRoLnJhbmRvbSgpICogMTEwO1xuICAgICAgdGhpcy5zcGFya2xlcy5wdXNoKHtcbiAgICAgICAgeDogeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQ4LFxuICAgICAgICB5OiB5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gMjAsXG4gICAgICAgIHI6IDIgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjMsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckJyZWV6ZSgpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgdGhpcy5icmVlemVzLnB1c2goe1xuICAgICAgICB4OiAtMTQwIC0gaSAqIDkwLFxuICAgICAgICB5OiB0aGlzLmhlaWdodCAqICgwLjIgKyBpICogMC4yNikgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0MCxcbiAgICAgICAgdng6IDQyMCArIE1hdGgucmFuZG9tKCkgKiAxNDAsXG4gICAgICAgIHZ5OiAzNSArIE1hdGgucmFuZG9tKCkgKiAyNSxcbiAgICAgICAgbGVuZ3RoOiAxMzAgKyBNYXRoLnJhbmRvbSgpICogOTAsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEuNSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLm9uQnJlZXplQ2FsbGJhY2s/LigpO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKE1hdGgubWF4KGR0LCAwKSwgMC4xKTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gY2xhbXBlZER0O1xuXG4gICAgLy8gUGVyaW9kaWMgZ2VudGxlIHBhcGVyLWZsdXR0ZXIgYnJlZXplXG4gICAgdGhpcy5icmVlemVUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgaWYgKHRoaXMuYnJlZXplVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5icmVlemVUaW1lciA9IDYuMiArIE1hdGgucmFuZG9tKCkgKiAzLjU7XG4gICAgICB0aGlzLnRyaWdnZXJCcmVlemUoKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZHVzdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3QpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogY2xhbXBlZER0O1xuICAgICAgbS55ICs9IChtLnZ5ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC45ICsgbS5waGFzZSkgKiA0KSAqIGNsYW1wZWREdDtcbiAgICAgIGlmIChtLnggPiB0aGlzLndpZHRoICsgMTIpIG0ueCA9IC0xMjtcbiAgICAgIGlmIChtLnkgPiB0aGlzLmhlaWdodCArIDEyKSBtLnkgPSAtMTI7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGJyZWV6ZSBzdHJlYWtzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYnJlZXplcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYnJlZXplc1tpXTtcbiAgICAgIGIubGlmZSArPSBjbGFtcGVkRHQ7XG4gICAgICBiLnggKz0gYi52eCAqIGNsYW1wZWREdDtcbiAgICAgIGIueSArPSBiLnZ5ICogY2xhbXBlZER0O1xuICAgICAgaWYgKGIubGlmZSA+PSBiLm1heExpZmUgfHwgYi54IC0gYi5sZW5ndGggPiB0aGlzLndpZHRoICsgODApIHtcbiAgICAgICAgdGhpcy5icmVlemVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgY29uZmV0dGlcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jb25mZXR0aS5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY29uZmV0dGlbaV07XG4gICAgICBjLmxpZmUgKz0gY2xhbXBlZER0O1xuICAgICAgYy52eSArPSA0MjAgKiBjbGFtcGVkRHQ7IC8vIGdyYXZpdHlcbiAgICAgIGMudnggKj0gMSAtIDEuNCAqIGNsYW1wZWREdDtcbiAgICAgIGMudnkgKj0gMSAtIDAuNSAqIGNsYW1wZWREdDtcbiAgICAgIGMueCArPSBjLnZ4ICogY2xhbXBlZER0O1xuICAgICAgYy55ICs9IGMudnkgKiBjbGFtcGVkRHQ7XG4gICAgICBjLnJvdCArPSBjLnZyb3QgKiBjbGFtcGVkRHQ7XG4gICAgICBjLnRpbHQgKz0gYy52dGlsdCAqIGNsYW1wZWREdDtcbiAgICAgIGlmIChjLmxpZmUgPj0gYy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuY29uZmV0dGkuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBpbmsgZHJvcGxldHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5pbmtEcm9wcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZCA9IHRoaXMuaW5rRHJvcHNbaV07XG4gICAgICBkLmxpZmUgKz0gY2xhbXBlZER0O1xuICAgICAgZC52eCAqPSAxIC0gNS4yICogY2xhbXBlZER0O1xuICAgICAgZC52eSAqPSAxIC0gNS4yICogY2xhbXBlZER0O1xuICAgICAgZC54ICs9IGQudnggKiBjbGFtcGVkRHQ7XG4gICAgICBkLnkgKz0gZC52eSAqIGNsYW1wZWREdDtcbiAgICAgIGlmIChkLmxpZmUgPj0gZC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuaW5rRHJvcHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzcGFya2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya2xlc1tpXTtcbiAgICAgIHMubGlmZSArPSBjbGFtcGVkRHQ7XG4gICAgICBzLnggKz0gcy52eCAqIGNsYW1wZWREdDtcbiAgICAgIHMueSArPSBzLnZ5ICogY2xhbXBlZER0O1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGFya2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHN0YW1wIHJpbmdzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3RhbXBSaW5ncy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc3IgPSB0aGlzLnN0YW1wUmluZ3NbaV07XG4gICAgICBzci5saWZlICs9IGNsYW1wZWREdDtcbiAgICAgIGNvbnN0IHQgPSBzci5saWZlIC8gc3IubWF4TGlmZTtcbiAgICAgIHNyLnIgPSAyMiArIChzci5tYXhSIC0gMjIpICogKDEgLSAoMSAtIHQpICogKDEgLSB0KSk7XG4gICAgICBpZiAoc3IubGlmZSA+PSBzci5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3RhbXBSaW5ncy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIDEuIERlc2sgYmFja2dyb3VuZCBjb3ZlciBpbWFnZSAob3Igd2FybSBtYXR0ZSBmYWxsYmFjayB3aGlsZSBsb2FkaW5nKVxuICAgIGlmICh0aGlzLmJnTG9hZGVkICYmIHRoaXMuYmdJbWFnZS5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpbWdXID0gdGhpcy5iZ0ltYWdlLm5hdHVyYWxXaWR0aDtcbiAgICAgIGNvbnN0IGltZ0ggPSB0aGlzLmJnSW1hZ2UubmF0dXJhbEhlaWdodDtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodGhpcy53aWR0aCAvIGltZ1csIHRoaXMuaGVpZ2h0IC8gaW1nSCk7XG4gICAgICBjb25zdCBkcmF3VyA9IGltZ1cgKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRyYXdIID0gaW1nSCAqIHNjYWxlO1xuICAgICAgY29uc3QgZHggPSAodGhpcy53aWR0aCAtIGRyYXdXKSAqIDAuNTtcbiAgICAgIGNvbnN0IGR5ID0gKHRoaXMuaGVpZ2h0IC0gZHJhd0gpICogMC41O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1hZ2UsIGR4LCBkeSwgZHJhd1csIGRyYXdIKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnI0U5REZDRScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyNEOEM5QjInKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG5cbiAgICAvLyAyLiBTb2Z0IHN1bmxpdCBhZnRlcm5vb24gZ2xvdyBmcm9tIHVwcGVyLWxlZnRcbiAgICBjb25zdCBzdW5HcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy53aWR0aCAqIDAuMTIsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuMDgsXG4gICAgICAyMCxcbiAgICAgIHRoaXMud2lkdGggKiAwLjE4LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjE0LFxuICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC43MixcbiAgICApO1xuICAgIGNvbnN0IHB1bHNlID0gMC4wOCArIDAuMDI1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC43KTtcbiAgICBzdW5HcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDI0NiwgMjE0LCAke3B1bHNlLnRvRml4ZWQoMyl9KWApO1xuICAgIHN1bkdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMjQ2LCAyMTQsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN1bkdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIDMuIEFtYmllbnQgZHVzdCBtb3Rlc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdCkge1xuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS40ICsgbS5waGFzZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCAyNTAsIDIzNSwgJHsobS5hbHBoYSAqIHR3aW5rbGUpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG0ueCwgbS55LCBtLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA0LiBHZW50bGUgYnJlZXplIHdpbmQgc3RyZWFrc1xuICAgIGlmICh0aGlzLmJyZWV6ZXMubGVuZ3RoID4gMCkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJyZWV6ZXMpIHtcbiAgICAgICAgY29uc3QgcHJvZ3Jlc3MgPSBiLmxpZmUgLyBiLm1heExpZmU7XG4gICAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5zaW4ocHJvZ3Jlc3MgKiBNYXRoLlBJKSAqIDAuMjI7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgMjUyLCAyNDQsICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhiLngsIGIueSk7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKFxuICAgICAgICAgIGIueCAtIGIubGVuZ3RoICogMC41LFxuICAgICAgICAgIGIueSAtIDEwICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNSkgKiA0LFxuICAgICAgICAgIGIueCAtIGIubGVuZ3RoLFxuICAgICAgICAgIGIueSAtIDYsXG4gICAgICAgICk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgY29uc3QgZmdDdHggPSB0aGlzLnZmeEN0eCA/PyBjdHg7XG4gICAgaWYgKHRoaXMudmZ4Q3R4KSB7XG4gICAgICB0aGlzLnZmeEN0eC5jbGVhclJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICAgIH1cblxuICAgIC8vIDUuIFN0YW1wIHNob2Nrd2F2ZSByaW5nc1xuICAgIGlmICh0aGlzLnN0YW1wUmluZ3MubGVuZ3RoID4gMCkge1xuICAgICAgZmdDdHguc2F2ZSgpO1xuICAgICAgZm9yIChjb25zdCBzciBvZiB0aGlzLnN0YW1wUmluZ3MpIHtcbiAgICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHNyLmxpZmUgLyBzci5tYXhMaWZlKSAqIDAuNDU7XG4gICAgICAgIGZnQ3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMTgyLCA0MiwgNDIsICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgICAgZmdDdHgubGluZVdpZHRoID0gMy41O1xuICAgICAgICBmZ0N0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgZmdDdHguYXJjKHNyLngsIHNyLnksIHNyLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgZmdDdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBmZ0N0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gNi4gSW5rIHNtdWRnZSBkcm9wbGV0c1xuICAgIGlmICh0aGlzLmlua0Ryb3BzLmxlbmd0aCA+IDApIHtcbiAgICAgIGZnQ3R4LnNhdmUoKTtcbiAgICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmlua0Ryb3BzKSB7XG4gICAgICAgIGNvbnN0IGFscGhhID0gKDEgLSBkLmxpZmUgLyBkLm1heExpZmUpICogMC43MjtcbiAgICAgICAgZmdDdHguZmlsbFN0eWxlID0gYHJnYmEoMzQsIDQ0LCA3MiwgJHthbHBoYS50b0ZpeGVkKDMpfSlgO1xuICAgICAgICBmZ0N0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgZmdDdHguYXJjKGQueCwgZC55LCBkLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgZmdDdHguZmlsbCgpO1xuICAgICAgfVxuICAgICAgZmdDdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDcuIEhpZ2hsaWdodGVyIHNwYXJrbGVzXG4gICAgaWYgKHRoaXMuc3BhcmtsZXMubGVuZ3RoID4gMCkge1xuICAgICAgZmdDdHguc2F2ZSgpO1xuICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtsZXMpIHtcbiAgICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHMubGlmZSAvIHMubWF4TGlmZSkgKiAwLjg1O1xuICAgICAgICBmZ0N0eC5maWxsU3R5bGUgPSBgcmdiYSgyNDUsIDE5MCwgNDgsICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgICAgZmdDdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGZnQ3R4LmFyYyhzLngsIHMueSwgcy5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGZnQ3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICAgIGZnQ3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA4LiBDb25mZXR0aSBidXJzdFxuICAgIGlmICh0aGlzLmNvbmZldHRpLmxlbmd0aCA+IDApIHtcbiAgICAgIGZnQ3R4LnNhdmUoKTtcbiAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvbmZldHRpKSB7XG4gICAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMSwgKDEgLSBjLmxpZmUgLyBjLm1heExpZmUpICogMS42KTtcbiAgICAgICAgZmdDdHguc2F2ZSgpO1xuICAgICAgICBmZ0N0eC50cmFuc2xhdGUoYy54LCBjLnkpO1xuICAgICAgICBmZ0N0eC5yb3RhdGUoYy5yb3QpO1xuICAgICAgICBmZ0N0eC5zY2FsZSgxLCBNYXRoLmNvcyhjLnRpbHQpKTtcbiAgICAgICAgZmdDdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCBhbHBoYSk7XG4gICAgICAgIGZnQ3R4LmZpbGxTdHlsZSA9IGMuY29sb3I7XG4gICAgICAgIGZnQ3R4LmZpbGxSZWN0KC1jLncgKiAwLjUsIC1jLmggKiAwLjUsIGMudywgYy5oKTtcbiAgICAgICAgZmdDdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgICAgZmdDdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTWU5USEVTSVNfQlJJRUZTIH0gZnJvbSAnLi4vZGF0YS9icmllZnMnO1xuaW1wb3J0IHsgRGVza0F1ZGlvIH0gZnJvbSAnLi4vYXVkaW8vZGVza0F1ZGlvJztcbmltcG9ydCB7IERlc2tDYW52YXNWZnggfSBmcm9tICcuLi92ZngvZGVza0NhbnZhcyc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVIYW5kbGUsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBTYXZlZFN0YXRzLFxuICBTY3JlZW5TdGF0ZSxcbiAgU3ludGhlc2lzQnJpZWYsXG59IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnc3ludGhlc2lzX2Rlc2tfc3RhdHNfdjEnO1xuY29uc3QgREVGQVVMVF9TQVZFRF9TVEFUUzogU2F2ZWRTdGF0cyA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBnYW1lc0NvbXBsZXRlZDogMCxcbn07XG5cbmV4cG9ydCBjbGFzcyBTeW50aGVzaXNEZXNrR2FtZSB7XG4gIHByaXZhdGUgYXVkaW86IERlc2tBdWRpbztcbiAgcHJpdmF0ZSB2Zng6IERlc2tDYW52YXNWZng7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSByb3VuZEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBiZXN0U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBmaXJzdFRyeUNvdW50ID0gMDtcbiAgcHJpdmF0ZSB2ZXJic0hpZ2hsaWdodGVkID0gMDtcbiAgcHJpdmF0ZSBjbGVhbkZpbHRlcnMgPSAwO1xuXG4gIHByaXZhdGUgdmVyYkhpZ2hsaWdodGVkID0gZmFsc2U7XG4gIHByaXZhdGUgY3Jvc3NlZENhcmRJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBzbXVkZ2VkT3B0aW9uSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgcm91bmRTb2x2ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByb3VuZEhhZE1pc3Rha2UgPSBmYWxzZTtcblxuICBwcml2YXRlIHNhdmVkU3RhdHM6IFNhdmVkU3RhdHMgPSB7IC4uLkRFRkFVTFRfU0FWRURfU1RBVFMgfTtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGltZXN0YW1wID0gMDtcbiAgcHJpdmF0ZSBsYXN0R2FtZXBhZENvbmZpcm0gPSBmYWxzZTtcblxuICAvLyBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIHRpdGxlU2NyZWVuOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwbGF5U2NyZWVuOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5U2NyZWVuOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFydEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcGxheUFnYWluQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBuZXh0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlSWNvbjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVCZXN0U2NvcmU6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkQnJpZWZDb3VudGVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRQaXBzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU3RyZWFrOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHRvcGljQmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdvYWxUZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjaGtWZXJiOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjaGtWZXJiTGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNoa0ZpbHRlcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2hrRmlsdGVyTGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNoa1N1Ym1pdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbm90ZXNIaW50OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0cmF5SGludDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjYXJkc0dyaWQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9wdGlvbnNMaXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja0JhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tCYWRnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tUZXh0OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHN1bVNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1BY2N1cmFjeTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtU3RyZWFrOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1WZXJiczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtRmlsdGVyczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtQmVzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeVJhbms6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIHZmeENhbnZhcz86IEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbCkge1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgRGVza0F1ZGlvKCk7XG4gICAgdGhpcy52ZnggPSBuZXcgRGVza0NhbnZhc1ZmeChjYW52YXMsICgpID0+IHRoaXMuYXBwbHlDYXJkRmx1dHRlcigpLCB2ZnhDYW52YXMpO1xuXG4gICAgdGhpcy50aXRsZVNjcmVlbiA9IHRoaXMucmVxRWwoJ3RpdGxlLXNjcmVlbicpO1xuICAgIHRoaXMucGxheVNjcmVlbiA9IHRoaXMucmVxRWwoJ3BsYXktc2NyZWVuJyk7XG4gICAgdGhpcy5zdW1tYXJ5U2NyZWVuID0gdGhpcy5yZXFFbCgnc3VtbWFyeS1zY3JlZW4nKTtcbiAgICB0aGlzLnN0YXJ0QnRuID0gdGhpcy5yZXFFbCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5wbGF5QWdhaW5CdG4gPSB0aGlzLnJlcUVsKCdwbGF5LWFnYWluLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMubmV4dEJ0biA9IHRoaXMucmVxRWwoJ25leHQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5yZXFFbCgnbXV0ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm11dGVJY29uID0gdGhpcy5yZXFFbCgnbXV0ZS1pY29uJyk7XG4gICAgdGhpcy50aXRsZUJlc3RTY29yZSA9IHRoaXMucmVxRWwoJ3RpdGxlLWJlc3Qtc2NvcmUnKTtcblxuICAgIHRoaXMuaHVkQnJpZWZDb3VudGVyID0gdGhpcy5yZXFFbCgnaHVkLWJyaWVmLWNvdW50ZXInKTtcbiAgICB0aGlzLmh1ZFBpcHMgPSB0aGlzLnJlcUVsKCdodWQtcGlwcycpO1xuICAgIHRoaXMuaHVkU2NvcmUgPSB0aGlzLnJlcUVsKCdodWQtc2NvcmUnKTtcbiAgICB0aGlzLmh1ZFN0cmVhayA9IHRoaXMucmVxRWwoJ2h1ZC1zdHJlYWsnKTtcblxuICAgIHRoaXMudG9waWNCYWRnZSA9IHRoaXMucmVxRWwoJ3RvcGljLWJhZGdlJyk7XG4gICAgdGhpcy5nb2FsVGV4dCA9IHRoaXMucmVxRWwoJ2dvYWwtdGV4dCcpO1xuICAgIHRoaXMuY2hrVmVyYiA9IHRoaXMucmVxRWwoJ2Noay12ZXJiJyk7XG4gICAgdGhpcy5jaGtWZXJiTGFiZWwgPSB0aGlzLnJlcUVsKCdjaGstdmVyYi1sYWJlbCcpO1xuICAgIHRoaXMuY2hrRmlsdGVyID0gdGhpcy5yZXFFbCgnY2hrLWZpbHRlcicpO1xuICAgIHRoaXMuY2hrRmlsdGVyTGFiZWwgPSB0aGlzLnJlcUVsKCdjaGstZmlsdGVyLWxhYmVsJyk7XG4gICAgdGhpcy5jaGtTdWJtaXQgPSB0aGlzLnJlcUVsKCdjaGstc3VibWl0Jyk7XG4gICAgdGhpcy5ub3Rlc0hpbnQgPSB0aGlzLnJlcUVsKCdub3Rlcy1oaW50Jyk7XG4gICAgdGhpcy50cmF5SGludCA9IHRoaXMucmVxRWwoJ3RyYXktaGludCcpO1xuXG4gICAgdGhpcy5jYXJkc0dyaWQgPSB0aGlzLnJlcUVsKCdjYXJkcy1ncmlkJyk7XG4gICAgdGhpcy5vcHRpb25zTGlzdCA9IHRoaXMucmVxRWwoJ29wdGlvbnMtbGlzdCcpO1xuICAgIHRoaXMuZmVlZGJhY2tCYXIgPSB0aGlzLnJlcUVsKCdmZWVkYmFjay1iYXInKTtcbiAgICB0aGlzLmZlZWRiYWNrQmFkZ2UgPSB0aGlzLnJlcUVsKCdmZWVkYmFjay1iYWRnZScpO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0ID0gdGhpcy5yZXFFbCgnZmVlZGJhY2stdGV4dCcpO1xuXG4gICAgdGhpcy5zdW1TY29yZSA9IHRoaXMucmVxRWwoJ3N1bS1zY29yZScpO1xuICAgIHRoaXMuc3VtQWNjdXJhY3kgPSB0aGlzLnJlcUVsKCdzdW0tYWNjdXJhY3knKTtcbiAgICB0aGlzLnN1bVN0cmVhayA9IHRoaXMucmVxRWwoJ3N1bS1zdHJlYWsnKTtcbiAgICB0aGlzLnN1bVZlcmJzID0gdGhpcy5yZXFFbCgnc3VtLXZlcmJzJyk7XG4gICAgdGhpcy5zdW1GaWx0ZXJzID0gdGhpcy5yZXFFbCgnc3VtLWZpbHRlcnMnKTtcbiAgICB0aGlzLnN1bUJlc3QgPSB0aGlzLnJlcUVsKCdzdW0tYmVzdCcpO1xuICAgIHRoaXMuc3VtbWFyeVJhbmsgPSB0aGlzLnJlcUVsKCdzdW1tYXJ5LXJhbmsnKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlQ29udHJvbENvcHkoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVTdGF0cygpO1xuXG4gICAgdGhpcy5sYXN0VGltZXN0YW1wID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9XG5cbiAgcHJpdmF0ZSByZXFFbChpZDogc3RyaW5nKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyByZXF1aXJlZCBlbGVtZW50ICMke2lkfWApO1xuICAgIHJldHVybiBlbDtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVN0YXRzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZWRTdGF0cz4oU1RPUkFHRV9LRVksIERFRkFVTFRfU0FWRURfU1RBVFMpO1xuICAgICAgaWYgKHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnNhdmVkU3RhdHMgPSB7XG4gICAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFNjb3JlKSA/IE1hdGgubWF4KDAsIHJhdy5iZXN0U2NvcmUpIDogMCxcbiAgICAgICAgICBnYW1lc0NvbXBsZXRlZDogTnVtYmVyLmlzRmluaXRlKHJhdy5nYW1lc0NvbXBsZXRlZCkgPyBNYXRoLm1heCgwLCByYXcuZ2FtZXNDb21wbGV0ZWQpIDogMCxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuc2F2ZWRTdGF0cyA9IHsgLi4uREVGQVVMVF9TQVZFRF9TVEFUUyB9O1xuICAgIH1cbiAgICB0aGlzLnJlbmRlclRpdGxlQmVzdFNjb3JlKCk7XG5cbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgW1NUT1JBR0VfS0VZXToge1xuICAgICAgICAgIC4uLnRoaXMuc2F2ZWRTdGF0cyxcbiAgICAgICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZWRTdGF0cy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgICB9LFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH0sXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGVCZXN0U2NvcmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2F2ZWRTdGF0cy5iZXN0U2NvcmUgPiAwKSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdFNjb3JlLnRleHRDb250ZW50ID0gYEJlc3QgRWRpdG9yaWFsIFNjb3JlOiAke3RoaXMuc2F2ZWRTdGF0cy5iZXN0U2NvcmV9YDtcbiAgICAgIHRoaXMudGl0bGVCZXN0U2NvcmUuaGlkZGVuID0gZmFsc2U7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0U2NvcmUuaGlkZGVuID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNvbnRyb2xDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgaWYgKGlzVG91Y2gpIHtcbiAgICAgIHRoaXMubm90ZXNIaW50LnRleHRDb250ZW50ID0gJ1RhcCBhIGNhcmQgdG8gY3Jvc3Mgb3V0IGlycmVsZXZhbnQgZmFjdHMnO1xuICAgICAgdGhpcy50cmF5SGludC50ZXh0Q29udGVudCA9ICdUYXAgdGhlIDEgc2VudGVuY2UgdGhhdCBmdWxmaWxscyB0aGUgZXhhY3QgZ29hbCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubm90ZXNIaW50LnRleHRDb250ZW50ID0gJ0NsaWNrIGEgY2FyZCAob3Iga2V5cyAxXHUyMDEzNSkgdG8gY3Jvc3Mgb3V0IGlycmVsZXZhbnQgZmFjdHMnO1xuICAgICAgdGhpcy50cmF5SGludC50ZXh0Q29udGVudCA9ICdDbGljayBhIHNsaXAgKG9yIEFcdTIwMTNEKSBcdTIwMTQgYWxsIDQgYXJlIHRydWUsIG9ubHkgMSBmdWxmaWxscyB0aGUgZ29hbCc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGFwZXJfcnVzdGxlJyk7XG4gICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wbGF5QWdhaW5CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGFwZXJfcnVzdGxlJyk7XG4gICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5uZXh0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwYXBlcl9ydXN0bGUnKTtcbiAgICAgIHRoaXMuYWR2YW5jZVJvdW5kKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUljb24oKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmhhbmRsZUtleURvd24pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUgPSAoKTogdm9pZCA9PiB7XG4gICAgdGhpcy52ZngucmVzaXplKCk7XG4gICAgdGhpcy51cGRhdGVDb250cm9sQ29weSgpO1xuICB9O1xuXG4gIHByaXZhdGUgaGFuZGxlS2V5RG93biA9IChlOiBLZXlib2FyZEV2ZW50KTogdm9pZCA9PiB7XG4gICAgY29uc3Qga2V5ID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcbiAgICBpZiAoa2V5ID09PSAnbScpIHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlSWNvbigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgaWYgKGtleSA9PT0gJ2VudGVyJyB8fCBrZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BhcGVyX3J1c3RsZScpO1xuICAgICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgaWYgKGtleSA9PT0gJ2VudGVyJyB8fCBrZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BhcGVyX3J1c3RsZScpO1xuICAgICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFBsYXlpbmcgc2NyZWVuIHNob3J0Y3V0c1xuICAgIGlmICh0aGlzLnJvdW5kU29sdmVkKSB7XG4gICAgICBpZiAoa2V5ID09PSAnZW50ZXInIHx8IGtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwYXBlcl9ydXN0bGUnKTtcbiAgICAgICAgdGhpcy5hZHZhbmNlUm91bmQoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoa2V5ID09PSAnaCcpIHtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0VmVyYigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChrZXkgPj0gJzEnICYmIGtleSA8PSAnNScpIHtcbiAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihrZXkpIC0gMTtcbiAgICAgIGNvbnN0IGJyaWVmID0gdGhpcy5nZXRDdXJyZW50QnJpZWYoKTtcbiAgICAgIGNvbnN0IGNhcmQgPSBicmllZi5jYXJkc1tpZHhdO1xuICAgICAgaWYgKGNhcmQpIHtcbiAgICAgICAgdGhpcy50b2dnbGVDYXJkQ3Jvc3MoY2FyZC5pZCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGtleSA9PT0gJ2EnIHx8IGtleSA9PT0gJ2InIHx8IGtleSA9PT0gJ2MnIHx8IGtleSA9PT0gJ2QnKSB7XG4gICAgICBjb25zdCBvcHRJZCA9IGtleS50b1VwcGVyQ2FzZSgpIGFzICdBJyB8ICdCJyB8ICdDJyB8ICdEJztcbiAgICAgIHRoaXMuc3VibWl0T3B0aW9uKG9wdElkKTtcbiAgICB9XG4gIH07XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBsZXQgY29uZmlybVByZXNzZWQgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbOV0/LnByZXNzZWQpIHtcbiAgICAgICAgY29uZmlybVByZXNzZWQgPSB0cnVlO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGNvbmZpcm1QcmVzc2VkICYmICF0aGlzLmxhc3RHYW1lcGFkQ29uZmlybSkge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BhcGVyX3J1c3RsZScpO1xuICAgICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucm91bmRTb2x2ZWQpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwYXBlcl9ydXN0bGUnKTtcbiAgICAgICAgdGhpcy5hZHZhbmNlUm91bmQoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5sYXN0R2FtZXBhZENvbmZpcm0gPSBjb25maXJtUHJlc3NlZDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUljb24oKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm11dGVJY29uLmlubmVySFRNTCA9IG11dGVkXG4gICAgICA/IGA8c3ZnIHdpZHRoPVwiMThcIiBoZWlnaHQ9XCIxOFwiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiPjwvcG9seWdvbj48bGluZSB4MT1cIjIzXCIgeTE9XCI5XCIgeDI9XCIxN1wiIHkyPVwiMTVcIj48L2xpbmU+PGxpbmUgeDE9XCIxN1wiIHkxPVwiOVwiIHgyPVwiMjNcIiB5Mj1cIjE1XCI+PC9saW5lPjwvc3ZnPmBcbiAgICAgIDogYDxzdmcgd2lkdGg9XCIxOFwiIGhlaWdodD1cIjE4XCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCI+PHBvbHlnb24gcG9pbnRzPVwiMTEgNSA2IDkgMiA5IDIgMTUgNiAxNSAxMSAxOSAxMSA1XCI+PC9wb2x5Z29uPjxwYXRoIGQ9XCJNMTUuNTQgOC40NmE1IDUgMCAwIDEgMCA3LjA3XCI+PC9wYXRoPjxwYXRoIGQ9XCJNMTkuMDcgNC45M2ExMCAxMCAwIDAgMSAwIDE0LjE0XCI+PC9wYXRoPjwvc3ZnPmA7XG4gICAgdGhpcy5tdXRlQnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKG11dGVkKSk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRCcmllZigpOiBTeW50aGVzaXNCcmllZiB7XG4gICAgcmV0dXJuIFNZTlRIRVNJU19CUklFRlNbdGhpcy5yb3VuZEluZGV4XSA/PyBTWU5USEVTSVNfQlJJRUZTWzBdO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnJvdW5kSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSAwO1xuICAgIHRoaXMuZmlyc3RUcnlDb3VudCA9IDA7XG4gICAgdGhpcy52ZXJic0hpZ2hsaWdodGVkID0gMDtcbiAgICB0aGlzLmNsZWFuRmlsdGVycyA9IDA7XG5cbiAgICB0aGlzLnRpdGxlU2NyZWVuLmhpZGRlbiA9IHRydWU7XG4gICAgdGhpcy5zdW1tYXJ5U2NyZWVuLmhpZGRlbiA9IHRydWU7XG4gICAgdGhpcy5wbGF5U2NyZWVuLmhpZGRlbiA9IGZhbHNlO1xuXG4gICAgdGhpcy5sb2FkUm91bmQoMCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRSb3VuZChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gaW5kZXg7XG4gICAgdGhpcy52ZXJiSGlnaGxpZ2h0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNyb3NzZWRDYXJkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5zbXVkZ2VkT3B0aW9uSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5yb3VuZFNvbHZlZCA9IGZhbHNlO1xuICAgIHRoaXMucm91bmRIYWRNaXN0YWtlID0gZmFsc2U7XG5cbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgIHRoaXMucmVuZGVyR29hbENhcmQoKTtcbiAgICB0aGlzLnJlbmRlclJlc2VhcmNoQ2FyZHMoKTtcbiAgICB0aGlzLnJlbmRlclNlbnRlbmNlT3B0aW9ucygpO1xuICAgIHRoaXMuaGlkZUZlZWRiYWNrKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCB0b3RhbCA9IFNZTlRIRVNJU19CUklFRlMubGVuZ3RoO1xuICAgIHRoaXMuaHVkQnJpZWZDb3VudGVyLnRleHRDb250ZW50ID0gYEJyaWVmICR7dGhpcy5yb3VuZEluZGV4ICsgMX0gLyAke3RvdGFsfWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLmh1ZFN0cmVhay50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnN0cmVhayk7XG5cbiAgICB0aGlzLmh1ZFBpcHMuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0b3RhbDsgaSsrKSB7XG4gICAgICBjb25zdCBwaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBwaXAuY2xhc3NOYW1lID0gJ2h1ZC1waXAnO1xuICAgICAgaWYgKGkgPCB0aGlzLnJvdW5kSW5kZXggfHwgKGkgPT09IHRoaXMucm91bmRJbmRleCAmJiB0aGlzLnJvdW5kU29sdmVkKSkge1xuICAgICAgICBwaXAuY2xhc3NMaXN0LmFkZCgncGlwLWRvbmUnKTtcbiAgICAgIH0gZWxzZSBpZiAoaSA9PT0gdGhpcy5yb3VuZEluZGV4KSB7XG4gICAgICAgIHBpcC5jbGFzc0xpc3QuYWRkKCdwaXAtYWN0aXZlJyk7XG4gICAgICB9XG4gICAgICB0aGlzLmh1ZFBpcHMuYXBwZW5kQ2hpbGQocGlwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdvYWxDYXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IGJyaWVmID0gdGhpcy5nZXRDdXJyZW50QnJpZWYoKTtcbiAgICB0aGlzLnRvcGljQmFkZ2UudGV4dENvbnRlbnQgPSBicmllZi50b3BpYztcblxuICAgIHRoaXMuZ29hbFRleHQuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5nb2FsVGV4dC5hcHBlbmRDaGlsZChkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShicmllZi5nb2FsUHJlZml4KSk7XG5cbiAgICBjb25zdCB2ZXJiQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgdmVyYkJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgdmVyYkJ0bi5pZCA9ICdnb2FsLXZlcmItYnRuJztcbiAgICB2ZXJiQnRuLmNsYXNzTmFtZSA9ICdnb2FsLXZlcmItYnRuJztcbiAgICBpZiAodGhpcy52ZXJiSGlnaGxpZ2h0ZWQpIHtcbiAgICAgIHZlcmJCdG4uY2xhc3NMaXN0LmFkZCgnaXMtaGlnaGxpZ2h0ZWQnKTtcbiAgICB9XG4gICAgdmVyYkJ0bi50ZXh0Q29udGVudCA9IGJyaWVmLmFjdGlvblZlcmI7XG4gICAgdmVyYkJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsIFN0cmluZyh0aGlzLnZlcmJIaWdobGlnaHRlZCkpO1xuICAgIHZlcmJCdG4udGl0bGUgPSAnQ2xpY2sgdG8gaGlnaGxpZ2h0IHRoZSBrZXkgYWN0aW9uIHZlcmInO1xuICAgIHZlcmJCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZXYpID0+IHtcbiAgICAgIGV2LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5oaWdobGlnaHRWZXJiKHZlcmJCdG4pO1xuICAgIH0pO1xuICAgIHRoaXMuZ29hbFRleHQuYXBwZW5kQ2hpbGQodmVyYkJ0bik7XG4gICAgdGhpcy5nb2FsVGV4dC5hcHBlbmRDaGlsZChkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShicmllZi5nb2FsU3VmZml4KSk7XG5cbiAgICB0aGlzLnVwZGF0ZUNoZWNrbGlzdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWdobGlnaHRWZXJiKHRhcmdldEVsPzogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy52ZXJiSGlnaGxpZ2h0ZWQpIHJldHVybjtcbiAgICB0aGlzLnZlcmJIaWdobGlnaHRlZCA9IHRydWU7XG4gICAgdGhpcy52ZXJic0hpZ2hsaWdodGVkICs9IDE7XG5cbiAgICBjb25zdCBidG4gPSB0YXJnZXRFbCA/PyBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ29hbC12ZXJiLWJ0bicpO1xuICAgIGlmIChidG4pIHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdpcy1oaWdobGlnaHRlZCcpO1xuICAgICAgYnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgJ3RydWUnKTtcbiAgICAgIGNvbnN0IHJlY3QgPSBidG4uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICB0aGlzLnZmeC5zcGF3bkhpZ2hsaWdodFNwYXJrbGVzKHJlY3QubGVmdCArIHJlY3Qud2lkdGggKiAwLjUsIHJlY3QudG9wICsgcmVjdC5oZWlnaHQgKiAwLjUpO1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaGlnaGxpZ2h0ZXInKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEyKTtcbiAgICB0aGlzLnVwZGF0ZUNoZWNrbGlzdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDaGVja2xpc3QoKTogdm9pZCB7XG4gICAgY29uc3QgYnJpZWYgPSB0aGlzLmdldEN1cnJlbnRCcmllZigpO1xuICAgIHRoaXMuY2hrVmVyYkxhYmVsLnRleHRDb250ZW50ID0gYnJpZWYuY2hlY2tsaXN0VmVyYkxhYmVsO1xuICAgIHRoaXMuY2hrVmVyYi5jbGFzc0xpc3QudG9nZ2xlKCdpcy1kb25lJywgdGhpcy52ZXJiSGlnaGxpZ2h0ZWQpO1xuICAgIGNvbnN0IHZlcmJCb3ggPSB0aGlzLmNoa1ZlcmIucXVlcnlTZWxlY3RvcignLmNoZWNrLWJveCcpO1xuICAgIGlmICh2ZXJiQm94KSB2ZXJiQm94LnRleHRDb250ZW50ID0gdGhpcy52ZXJiSGlnaGxpZ2h0ZWQgPyAnXHUyNzEzJyA6ICdcdTI1Q0InO1xuXG4gICAgY29uc3QgY3Jvc3NlZENvdW50ID0gdGhpcy5jcm9zc2VkQ2FyZElkcy5zaXplO1xuICAgIHRoaXMuY2hrRmlsdGVyTGFiZWwudGV4dENvbnRlbnQgPVxuICAgICAgY3Jvc3NlZENvdW50ID4gMCA/IGBEaXN0cmFjdG9ycyBjcm9zc2VkICgke2Nyb3NzZWRDb3VudH0pYCA6ICdDcm9zcyBvdXQgaXJyZWxldmFudCBub3Rlcyc7XG4gICAgdGhpcy5jaGtGaWx0ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtZG9uZScsIGNyb3NzZWRDb3VudCA+IDApO1xuICAgIGNvbnN0IGZpbHRlckJveCA9IHRoaXMuY2hrRmlsdGVyLnF1ZXJ5U2VsZWN0b3IoJy5jaGVjay1ib3gnKTtcbiAgICBpZiAoZmlsdGVyQm94KSBmaWx0ZXJCb3gudGV4dENvbnRlbnQgPSBjcm9zc2VkQ291bnQgPiAwID8gJ1x1MjcxMycgOiAnXHUyNUNCJztcblxuICAgIHRoaXMuY2hrU3VibWl0LmNsYXNzTGlzdC50b2dnbGUoJ2lzLWRvbmUnLCB0aGlzLnJvdW5kU29sdmVkKTtcbiAgICBjb25zdCBzdWJtaXRCb3ggPSB0aGlzLmNoa1N1Ym1pdC5xdWVyeVNlbGVjdG9yKCcuY2hlY2stYm94Jyk7XG4gICAgaWYgKHN1Ym1pdEJveCkgc3VibWl0Qm94LnRleHRDb250ZW50ID0gdGhpcy5yb3VuZFNvbHZlZCA/ICdcdTI3MTMnIDogJ1x1MjVDQic7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJlc2VhcmNoQ2FyZHMoKTogdm9pZCB7XG4gICAgY29uc3QgYnJpZWYgPSB0aGlzLmdldEN1cnJlbnRCcmllZigpO1xuICAgIHRoaXMuY2FyZHNHcmlkLmlubmVySFRNTCA9ICcnO1xuXG4gICAgYnJpZWYuY2FyZHMuZm9yRWFjaCgoY2FyZCwgaW5kZXgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgcmVzZWFyY2gtY2FyZCBjYXJkLWNvbG9yLSR7Y2FyZC5jb2xvcn1gO1xuICAgICAgYnRuLmRhdGFzZXQuY2FyZElkID0gY2FyZC5pZDtcbiAgICAgIGJ0bi5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1jYXJkLXRpbHQnLCBgJHsoKGluZGV4ICUgMiA9PT0gMCA/IC0xIDogMSkgKiAoMC4zNSArIChpbmRleCAlIDMpICogMC4yKSkudG9GaXhlZCgyKX1kZWdgKTtcblxuICAgICAgY29uc3QgaXNDcm9zc2VkID0gdGhpcy5jcm9zc2VkQ2FyZElkcy5oYXMoY2FyZC5pZCk7XG4gICAgICBpZiAoaXNDcm9zc2VkKSBidG4uY2xhc3NMaXN0LmFkZCgnaXMtY3Jvc3NlZCcpO1xuICAgICAgaWYgKHRoaXMucm91bmRTb2x2ZWQgJiYgY2FyZC5yZWxldmFudCkge1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnaXMtcmVsZXZhbnQtcmV2ZWFsJyk7XG4gICAgICB9XG5cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLXRvcC1iYXJcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImNhcmQtaW5kZXgtbnVtXCI+JHtpbmRleCArIDF9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC10YWdcIj4ke2NhcmQudGFnfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImNhcmQtc3RhdHVzLWJhZGdlXCI+JHt0aGlzLnJvdW5kU29sdmVkICYmIGNhcmQucmVsZXZhbnQgPyAnS0VZIEZBQ1QnIDogaXNDcm9zc2VkID8gJ0NST1NTRUQnIDogJ05PVEUnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWJvZHlcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImNhcmQtYnVsbGV0XCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+XHUyMDIyPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1mYWN0XCI+JHtjYXJkLnRleHR9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJzdHJpa2UtbGluZVwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjwvc3Bhbj5cbiAgICAgIGA7XG5cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucm91bmRTb2x2ZWQpIHJldHVybjtcbiAgICAgICAgdGhpcy50b2dnbGVDYXJkQ3Jvc3MoY2FyZC5pZCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5jYXJkc0dyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlQ2FyZENyb3NzKGNhcmRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucm91bmRTb2x2ZWQpIHJldHVybjtcbiAgICBjb25zdCB3YXNDcm9zc2VkID0gdGhpcy5jcm9zc2VkQ2FyZElkcy5oYXMoY2FyZElkKTtcbiAgICBpZiAod2FzQ3Jvc3NlZCkge1xuICAgICAgdGhpcy5jcm9zc2VkQ2FyZElkcy5kZWxldGUoY2FyZElkKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGVuX3Vuc3RyaWtlJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY3Jvc3NlZENhcmRJZHMuYWRkKGNhcmRJZCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3Blbl9zdHJpa2UnKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTApO1xuICAgIH1cblxuICAgIGNvbnN0IGNhcmRFbCA9IHRoaXMuY2FyZHNHcmlkLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KGBbZGF0YS1jYXJkLWlkPVwiJHtjYXJkSWR9XCJdYCk7XG4gICAgaWYgKGNhcmRFbCkge1xuICAgICAgY2FyZEVsLmNsYXNzTGlzdC50b2dnbGUoJ2lzLWNyb3NzZWQnLCAhd2FzQ3Jvc3NlZCk7XG4gICAgICBjb25zdCBzdGF0dXMgPSBjYXJkRWwucXVlcnlTZWxlY3RvcignLmNhcmQtc3RhdHVzLWJhZGdlJyk7XG4gICAgICBpZiAoc3RhdHVzKSB7XG4gICAgICAgIHN0YXR1cy50ZXh0Q29udGVudCA9ICF3YXNDcm9zc2VkID8gJ0NST1NTRUQnIDogJ05PVEUnO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudXBkYXRlQ2hlY2tsaXN0KCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5Q2FyZEZsdXR0ZXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBjYXJkcyA9IHRoaXMuY2FyZHNHcmlkLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcucmVzZWFyY2gtY2FyZCcpO1xuICAgIGNhcmRzLmZvckVhY2goKGNhcmQsIGlkeCkgPT4ge1xuICAgICAgY2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdpcy1mbHV0dGVyaW5nJyk7XG4gICAgICAvLyBTdGFnZ2VyZWQgc3VidGxlIGJyZWV6ZSBmbHV0dGVyXG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnaXMtZmx1dHRlcmluZycpO1xuICAgICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgY2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdpcy1mbHV0dGVyaW5nJyk7XG4gICAgICAgIH0sIDkwMCk7XG4gICAgICB9LCBpZHggKiA4NSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNlbnRlbmNlT3B0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBicmllZiA9IHRoaXMuZ2V0Q3VycmVudEJyaWVmKCk7XG4gICAgdGhpcy5vcHRpb25zTGlzdC5pbm5lckhUTUwgPSAnJztcblxuICAgIGJyaWVmLm9wdGlvbnMuZm9yRWFjaCgob3B0KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3NlbnRlbmNlLXNsaXAnO1xuICAgICAgYnRuLmRhdGFzZXQub3B0aW9uSWQgPSBvcHQuaWQ7XG5cbiAgICAgIGNvbnN0IGlzU211ZGdlZCA9IHRoaXMuc211ZGdlZE9wdGlvbklkcy5oYXMob3B0LmlkKTtcbiAgICAgIGlmIChpc1NtdWRnZWQpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2lzLXNtdWRnZWQnKTtcbiAgICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIH1cblxuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlwLWxldHRlclwiPiR7b3B0LmlkfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlwLXRleHRcIj4ke29wdC50ZXh0fTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGFtcC1vdmVybGF5XCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+QVBQUk9WRUQ8L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwic211ZGdlLW92ZXJsYXlcIiBhcmlhLWhpZGRlbj1cInRydWVcIj48L3NwYW4+XG4gICAgICBgO1xuXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3VibWl0T3B0aW9uKG9wdC5pZCwgYnRuKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLm9wdGlvbnNMaXN0LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN1Ym1pdE9wdGlvbihvcHRpb25JZDogJ0EnIHwgJ0InIHwgJ0MnIHwgJ0QnLCBjbGlja2VkRWw/OiBIVE1MQnV0dG9uRWxlbWVudCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJvdW5kU29sdmVkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc211ZGdlZE9wdGlvbklkcy5oYXMob3B0aW9uSWQpKSByZXR1cm47XG5cbiAgICBjb25zdCBicmllZiA9IHRoaXMuZ2V0Q3VycmVudEJyaWVmKCk7XG4gICAgY29uc3Qgb3B0ID0gYnJpZWYub3B0aW9ucy5maW5kKChvKSA9PiBvLmlkID09PSBvcHRpb25JZCk7XG4gICAgaWYgKCFvcHQpIHJldHVybjtcblxuICAgIGNvbnN0IHNsaXBFbCA9XG4gICAgICBjbGlja2VkRWwgPz8gdGhpcy5vcHRpb25zTGlzdC5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PihgW2RhdGEtb3B0aW9uLWlkPVwiJHtvcHRpb25JZH1cIl1gKTtcbiAgICBjb25zdCByZWN0ID0gc2xpcEVsPy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBjeCA9IHJlY3QgPyByZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41IDogd2luZG93LmlubmVyV2lkdGggKiAwLjc7XG4gICAgY29uc3QgY3kgPSByZWN0ID8gcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNSA6IHdpbmRvdy5pbm5lckhlaWdodCAqIDAuNTtcblxuICAgIGlmIChvcHQuaXNDb3JyZWN0KSB7XG4gICAgICB0aGlzLnJvdW5kU29sdmVkID0gdHJ1ZTtcblxuICAgICAgLy8gQ2FsY3VsYXRlIHNjb3JlXG4gICAgICBsZXQgZ2FpbmVkID0gMTAwO1xuICAgICAgaWYgKCF0aGlzLnJvdW5kSGFkTWlzdGFrZSkge1xuICAgICAgICB0aGlzLmZpcnN0VHJ5Q291bnQgKz0gMTtcbiAgICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgICAgdGhpcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayk7XG4gICAgICAgIGdhaW5lZCArPSA1MCArIE1hdGgubWluKHRoaXMuc3RyZWFrLCA4KSAqIDIwO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy52ZXJiSGlnaGxpZ2h0ZWQpIHtcbiAgICAgICAgZ2FpbmVkICs9IDI1O1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBjbGVhbiBmaWx0ZXIgYm9udXM6IGNyb3NzZWQgb3V0ID49IDEgaXJyZWxldmFudCBjYXJkIGFuZCAwIHJlbGV2YW50IGNhcmRzXG4gICAgICBjb25zdCByZWxldmFudElkcyA9IG5ldyBTZXQoYnJpZWYuY2FyZHMuZmlsdGVyKChjKSA9PiBjLnJlbGV2YW50KS5tYXAoKGMpID0+IGMuaWQpKTtcbiAgICAgIGxldCBjcm9zc2VkSXJyZWxldmFudCA9IDA7XG4gICAgICBsZXQgY3Jvc3NlZFJlbGV2YW50ID0gMDtcbiAgICAgIGZvciAoY29uc3QgaWQgb2YgdGhpcy5jcm9zc2VkQ2FyZElkcykge1xuICAgICAgICBpZiAocmVsZXZhbnRJZHMuaGFzKGlkKSkgY3Jvc3NlZFJlbGV2YW50ICs9IDE7XG4gICAgICAgIGVsc2UgY3Jvc3NlZElycmVsZXZhbnQgKz0gMTtcbiAgICAgIH1cbiAgICAgIGlmIChjcm9zc2VkSXJyZWxldmFudCA+IDAgJiYgY3Jvc3NlZFJlbGV2YW50ID09PSAwKSB7XG4gICAgICAgIHRoaXMuY2xlYW5GaWx0ZXJzICs9IDE7XG4gICAgICAgIGdhaW5lZCArPSAyNTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5zY29yZSArPSBnYWluZWQ7XG4gICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuc2F2ZWRTdGF0cy5iZXN0U2NvcmUpIHtcbiAgICAgICAgdGhpcy5zYXZlZFN0YXRzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICAgIHZvaWQgc2F2ZVN0YXRlKFNUT1JBR0VfS0VZLCB0aGlzLnNhdmVkU3RhdHMpO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2xpcEVsKSB7XG4gICAgICAgIHNsaXBFbC5jbGFzc0xpc3QuYWRkKCdpcy1hcHByb3ZlZCcpO1xuICAgICAgfVxuXG4gICAgICAvLyBEaXNhYmxlIHJlbWFpbmluZyBvcHRpb25zXG4gICAgICB0aGlzLm9wdGlvbnNMaXN0LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuc2VudGVuY2Utc2xpcCcpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICAgIGlmIChlbC5kYXRhc2V0Lm9wdGlvbklkICE9PSBvcHRpb25JZCkge1xuICAgICAgICAgIGVsLmNsYXNzTGlzdC5hZGQoJ2lzLWRpbW1lZCcpO1xuICAgICAgICAgIGVsLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3RhbXBfdGh1ZCcsIHsgdm9sdW1lOiAwLjk1IH0pO1xuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NvbmZldHRpX2NoaW1lJywgeyB2b2x1bWU6IDAuNzggfSk7XG4gICAgICB9LCA5MCk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsxOCwgMzAsIDE0XSk7XG4gICAgICB0aGlzLnZmeC5zcGF3bkNvbmZldHRpQnVyc3QoY3gsIGN5KTtcblxuICAgICAgdGhpcy5yZW5kZXJIdWQoKTtcbiAgICAgIHRoaXMucmVuZGVyUmVzZWFyY2hDYXJkcygpO1xuICAgICAgdGhpcy51cGRhdGVDaGVja2xpc3QoKTtcblxuICAgICAgY29uc3QgaXNMYXN0ID0gdGhpcy5yb3VuZEluZGV4ID49IFNZTlRIRVNJU19CUklFRlMubGVuZ3RoIC0gMTtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdhcHByb3ZlZCcsIGArJHtnYWluZWR9IFBUU2AsIG9wdC5lZGl0b3JpYWxOb3RlLCBpc0xhc3QgPyAnVmlldyBTdW1tYXJ5IFx1MjE5MicgOiAnTmV4dCBCcmllZiBcdTIxOTInKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gSW5jb3JyZWN0IGNob2ljZTogaW5rIHNtdWRnZSBwZW5hbHR5XG4gICAgICB0aGlzLnJvdW5kSGFkTWlzdGFrZSA9IHRydWU7XG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLnNjb3JlID0gTWF0aC5tYXgoMCwgdGhpcy5zY29yZSAtIDE1KTtcbiAgICAgIHRoaXMuc211ZGdlZE9wdGlvbklkcy5hZGQob3B0aW9uSWQpO1xuXG4gICAgICBpZiAoc2xpcEVsKSB7XG4gICAgICAgIHNsaXBFbC5jbGFzc0xpc3QuYWRkKCdpcy1zbXVkZ2VkJywgJ2lzLXNoYWtpbmcnKTtcbiAgICAgICAgc2xpcEVsLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gc2xpcEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLXNoYWtpbmcnKSwgNDIwKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdpbmtfc211ZGdlJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDI1KTtcbiAgICAgIHRoaXMudmZ4LnNwYXduSW5rU211ZGdlKGN4LCBjeSk7XG5cbiAgICAgIHRoaXMucmVuZGVySHVkKCk7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjaygnc211ZGdlJywgJ0lOSyBTTVVER0UgKC0xNSknLCBvcHQuZWRpdG9yaWFsTm90ZSwgbnVsbCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmVlZGJhY2soXG4gICAga2luZDogJ2FwcHJvdmVkJyB8ICdzbXVkZ2UnLFxuICAgIGJhZGdlTGFiZWw6IHN0cmluZyxcbiAgICBtZXNzYWdlOiBzdHJpbmcsXG4gICAgbmV4dExhYmVsOiBzdHJpbmcgfCBudWxsLFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrQmFyLmhpZGRlbiA9IGZhbHNlO1xuICAgIHRoaXMuZmVlZGJhY2tCYXIuY2xhc3NMaXN0LnJlbW92ZSgnZmItYXBwcm92ZWQnLCAnZmItc211ZGdlJyk7XG4gICAgdGhpcy5mZWVkYmFja0Jhci5jbGFzc0xpc3QuYWRkKGtpbmQgPT09ICdhcHByb3ZlZCcgPyAnZmItYXBwcm92ZWQnIDogJ2ZiLXNtdWRnZScpO1xuICAgIHRoaXMuZmVlZGJhY2tCYWRnZS50ZXh0Q29udGVudCA9IGJhZGdlTGFiZWw7XG4gICAgdGhpcy5mZWVkYmFja1RleHQudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuXG4gICAgaWYgKG5leHRMYWJlbCkge1xuICAgICAgdGhpcy5uZXh0QnRuLnRleHRDb250ZW50ID0gbmV4dExhYmVsO1xuICAgICAgdGhpcy5uZXh0QnRuLmhpZGRlbiA9IGZhbHNlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm5leHRCdG4uaGlkZGVuID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhpZGVGZWVkYmFjaygpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrQmFyLmhpZGRlbiA9IHRydWU7XG4gICAgdGhpcy5uZXh0QnRuLmhpZGRlbiA9IHRydWU7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VSb3VuZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yb3VuZEluZGV4ICsgMSA8IFNZTlRIRVNJU19CUklFRlMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmxvYWRSb3VuZCh0aGlzLnJvdW5kSW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5maW5pc2hHYW1lKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnNhdmVkU3RhdHMuZ2FtZXNDb21wbGV0ZWQgKz0gMTtcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuc2F2ZWRTdGF0cy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuc2F2ZWRTdGF0cy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIH1cbiAgICB2b2lkIHNhdmVTdGF0ZShTVE9SQUdFX0tFWSwgdGhpcy5zYXZlZFN0YXRzKTtcblxuICAgIGNvbnN0IHRvdGFsID0gU1lOVEhFU0lTX0JSSUVGUy5sZW5ndGg7XG4gICAgY29uc3QgYWNjdXJhY3lQY3QgPSBNYXRoLnJvdW5kKCh0aGlzLmZpcnN0VHJ5Q291bnQgLyB0b3RhbCkgKiAxMDApO1xuXG4gICAgbGV0IHJhbmsgPSAnRWRpdG9yaWFsIEFzc2lzdGFudCc7XG4gICAgaWYgKGFjY3VyYWN5UGN0ID49IDk1ICYmIHRoaXMudmVyYnNIaWdobGlnaHRlZCA+PSB0b3RhbCAtIDEpIHtcbiAgICAgIHJhbmsgPSAnRWRpdG9yLWluLUNoaWVmJztcbiAgICB9IGVsc2UgaWYgKGFjY3VyYWN5UGN0ID49IDc1KSB7XG4gICAgICByYW5rID0gJ01hbmFnaW5nIEVkaXRvcic7XG4gICAgfSBlbHNlIGlmIChhY2N1cmFjeVBjdCA+PSA1MCkge1xuICAgICAgcmFuayA9ICdTZW5pb3IgQ29weSBFZGl0b3InO1xuICAgIH1cblxuICAgIHRoaXMuc3VtbWFyeVJhbmsudGV4dENvbnRlbnQgPSByYW5rO1xuICAgIHRoaXMuc3VtU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy5zdW1BY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke2FjY3VyYWN5UGN0fSUgKCR7dGhpcy5maXJzdFRyeUNvdW50fS8ke3RvdGFsfSlgO1xuICAgIHRoaXMuc3VtU3RyZWFrLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuYmVzdFN0cmVhayk7XG4gICAgdGhpcy5zdW1WZXJicy50ZXh0Q29udGVudCA9IGAke3RoaXMudmVyYnNIaWdobGlnaHRlZH0gLyAke3RvdGFsfWA7XG4gICAgdGhpcy5zdW1GaWx0ZXJzLnRleHRDb250ZW50ID0gYCR7dGhpcy5jbGVhbkZpbHRlcnN9IC8gJHt0b3RhbH1gO1xuICAgIHRoaXMuc3VtQmVzdC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNhdmVkU3RhdHMuYmVzdFNjb3JlKTtcblxuICAgIHRoaXMucGxheVNjcmVlbi5oaWRkZW4gPSB0cnVlO1xuICAgIHRoaXMuc3VtbWFyeVNjcmVlbi5oaWRkZW4gPSBmYWxzZTtcblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY29uZmV0dGlfY2hpbWUnLCB7IHZvbHVtZTogMC45IH0pO1xuICAgIHRoaXMudmZ4LnNwYXduQ29uZmV0dGlCdXJzdCh3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNSwgd2luZG93LmlubmVySGVpZ2h0ICogMC4zNSk7XG4gIH1cblxuICBwcml2YXRlIGxvb3AgPSAobm93OiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKChub3cgLSB0aGlzLmxhc3RUaW1lc3RhbXApIC8gMTAwMCwgMC4xKTtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBub3c7XG5cbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gICAgICB0aGlzLnZmeC5zdGVwKGR0KTtcbiAgICB9XG4gICAgdGhpcy52ZngucmVuZGVyKCk7XG5cbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH07XG5cbiAgcHVibGljIGdldEhhbmRsZSgpOiBHYW1lSGFuZGxlIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICByZXR1cm4ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzY3JlZW46IHNlbGYuc2NyZWVuLFxuICAgICAgICAgIHNjb3JlOiBzZWxmLnNjb3JlLFxuICAgICAgICAgIGxpdmVzOiAzLFxuICAgICAgICAgIHJvdW5kOiBzZWxmLnJvdW5kSW5kZXggKyAxLFxuICAgICAgICAgIHRvdGFsUm91bmRzOiBTWU5USEVTSVNfQlJJRUZTLmxlbmd0aCxcbiAgICAgICAgICBzdHJlYWs6IHNlbGYuc3RyZWFrLFxuICAgICAgICAgIGJlc3RTdHJlYWs6IHNlbGYuYmVzdFN0cmVhayxcbiAgICAgICAgICBmaXJzdFRyeUNvdW50OiBzZWxmLmZpcnN0VHJ5Q291bnQsXG4gICAgICAgICAgdmVyYnNIaWdobGlnaHRlZDogc2VsZi52ZXJic0hpZ2hsaWdodGVkLFxuICAgICAgICAgIGNsZWFuRmlsdGVyczogc2VsZi5jbGVhbkZpbHRlcnMsXG4gICAgICAgICAgdmVyYkhpZ2hsaWdodGVkOiBzZWxmLnZlcmJIaWdobGlnaHRlZCxcbiAgICAgICAgICBjcm9zc2VkQ2FyZElkczogQXJyYXkuZnJvbShzZWxmLmNyb3NzZWRDYXJkSWRzKSxcbiAgICAgICAgICBzbXVkZ2VkT3B0aW9uSWRzOiBBcnJheS5mcm9tKHNlbGYuc211ZGdlZE9wdGlvbklkcyksXG4gICAgICAgICAgc29sdmVkOiBzZWxmLnJvdW5kU29sdmVkLFxuICAgICAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgICAgIH07XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYudmZ4LnN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICAgIHNlbGYudmZ4LnJlbmRlcigpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzZWxmLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmhhbmRsZUtleURvd24pO1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZT8uKCk7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTeW50aGVzaXNEZXNrR2FtZSB9IGZyb20gJy4vZ2FtZS9TeW50aGVzaXNEZXNrR2FtZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rlc2stY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICBpZiAoIWNhbnZhcykge1xuICAgIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjZGVzay1jYW52YXMgZWxlbWVudCcpO1xuICB9XG4gIGNvbnN0IHZmeENhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2ZngtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgU3ludGhlc2lzRGVza0dhbWUoY2FudmFzLCB2ZnhDYW52YXMpO1xuICB3aW5kb3cuZ2FtZSA9IGdhbWUuZ2V0SGFuZGxlKCk7XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JlZm9yZXVubG9hZCcsICgpID0+IHtcbiAgICBnYW1lLmRpc3Bvc2UoKTtcbiAgfSk7XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdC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
