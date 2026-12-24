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
    bgm: "assets/audio/campus_lofi.mp3",
    paper_rustle: "assets/audio/paper_rustle.wav",
    pin_click: "assets/audio/pin_click.wav",
    rubric_chime: "assets/audio/rubric_chime.wav",
    mentor_nudge: "assets/audio/mentor_nudge.wav",
    stamp_thud: "assets/audio/stamp_thud.wav",
    star_sparkle: "assets/audio/star_sparkle.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var ClinicAudio = class {
    audio;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.72,
        muteStorageKey: "critique_clinic_muted",
        defaultSfxMinGapMs: 40
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load(TRACKS).then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 900 });
          }
        }).catch(() => {
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    playSfx(name, volume = 0.85, rate = 1) {
      if (!this.loaded) return;
      this.audio.playSfx(name, { volume, rate, jitter: 0.04 });
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/cases.ts
  var CRITERION_LABELS = {
    thesis: "Thesis",
    evidence: "Evidence",
    organization: "Organization",
    style: "Style"
  };
  var BAND_LABELS = {
    1: "Developing",
    2: "Approaching",
    3: "Proficient",
    4: "Exemplary"
  };
  var DRAFT_CASES = [
    {
      id: "case-thesis",
      studentName: "Maya Lin",
      grade: "Grade 10",
      genre: "Persuasive Essay",
      title: "Illuminating Our Municipal Parks",
      paragraphs: [
        {
          id: "p1",
          label: "\xB61",
          text: "Evening joggers and families frequently avoid Brookside Park once dusk settles at six o\u2019clock. Darkened walkways create blind spots near the community playground and transit stop. In this essay, I will talk about city parks and why lighting is an important topic for everyone.",
          flawSegment: "In this essay, I will talk about city parks and why lighting is an important topic for everyone."
        },
        {
          id: "p2",
          label: "\xB62",
          text: "Municipal safety audits from three neighboring towns show that low-glare solar pathway lights cut evening vandalism by 38 percent within one year. Because the fixtures charge during daylight hours, they deliver measurable safety gains without raising annual utility budgets."
        },
        {
          id: "p3",
          label: "\xB63",
          text: "Critics worry that bright floodlights might disturb nocturnal birds, yet shielded downward-facing LEDs direct illumination strictly onto paved trails. Adopting eco-shielded fixtures protects both neighborhood families and local wildlife."
        }
      ],
      initialRubric: {
        thesis: 2,
        evidence: 3,
        organization: 3,
        style: 3
      },
      flawParagraphId: "p1",
      flawCriterion: "thesis",
      correctOptionId: "opt-thesis-fix",
      pinLabel: "Sharpen Thesis Claim",
      revisedPreview: "\u201CThe city council should install shielded solar pathway lighting in Brookside Park to deter vandalism and extend safe evening access without increasing utility costs.\u201D",
      stampedSummary: "Thesis jumped from Approaching (2) to Proficient (3) by replacing a topic announcement with a defensible policy claim.",
      options: [
        {
          id: "opt-thesis-vague",
          text: "\u201CNice introduction! Just add a bit more detail so the reader gets more interested in your topic.\u201D",
          kind: "vague",
          mentorNudge: 'That comment is too vague \u2014 "add more detail" does not tell Maya how to turn her topic announcement into an arguable thesis.'
        },
        {
          id: "opt-thesis-fix",
          text: "\u201CReplace the announcement (\u2018I will talk about\u2026\u2019) with a specific, arguable thesis claiming that shielded solar lights improve park safety without raising utility costs.\u201D",
          kind: "actionable"
        },
        {
          id: "opt-thesis-surface",
          text: "\u201CChange \u2018six o\u2019clock\u2019 to \u20186:00 PM\u2019 and shorten the second sentence for tighter punctuation.\u201D",
          kind: "surface",
          mentorNudge: "Formatting time is a minor copyedit. Look for the suggestion that fixes the missing arguable claim at the end of \xB61."
        }
      ],
      hints: {
        wrongParagraph: {
          p1: "",
          p2: "\xB62 already backs up its point with concrete data and clear reasoning. Re-read the final sentence of \xB61 \u2014 does it make an arguable claim?",
          p3: "\xB63 handles a counterargument smoothly. Check \xB61 instead: how does the writer introduce their central claim?"
        },
        wrongCriterion: "You spotted the right paragraph! Look closely at the final sentence of \xB61 \u2014 announcing a topic instead of making a claim is a Thesis issue."
      }
    },
    {
      id: "case-evidence",
      studentName: "Devon Brooks",
      grade: "Grade 11",
      genre: "Argumentative Essay",
      title: "Rethinking Homework Load in High School",
      paragraphs: [
        {
          id: "p1",
          label: "\xB61",
          text: "High schools should cap nightly homework at ninety minutes because excessive after-school assignments erode student sleep and diminish long-term academic retention rather than reinforcing mastery."
        },
        {
          id: "p2",
          label: "\xB62",
          text: "Overloaded assignment schedules harm adolescent health across competitive schools. A Stanford study found that 56 percent of high school students identified homework as their primary source of stress. Meanwhile, many districts have also started experimenting with later morning bell schedules.",
          flawSegment: "A Stanford study found that 56 percent of high school students identified homework as their primary source of stress."
        },
        {
          id: "p3",
          label: "\xB63",
          text: "When schools instead prioritize targeted, twenty-minute practice sets, teachers still receive reliable formative feedback while students retain the rest needed to consolidate new concepts overnight."
        }
      ],
      initialRubric: {
        thesis: 3,
        evidence: 2,
        organization: 3,
        style: 3
      },
      flawParagraphId: "p2",
      flawCriterion: "evidence",
      correctOptionId: "opt-evidence-fix",
      pinLabel: "Add Missing Warrant",
      revisedPreview: "\u201CExplain how chronic homework stress impairs sleep and working memory, directly linking the 56% stress statistic to your claim about lower retention.\u201D",
      stampedSummary: "Evidence jumped from Approaching (2) to Proficient (3) by adding a clear warrant bridging the Stanford statistic to the thesis.",
      options: [
        {
          id: "opt-evidence-fix",
          text: "\u201CAdd a 1\u20132 sentence warrant right after the Stanford statistic explaining how chronic homework stress disrupts sleep and undermines retention, rather than jumping to bell schedules.\u201D",
          kind: "actionable"
        },
        {
          id: "opt-evidence-vague",
          text: "\u201CGreat quote! Try to explain your evidence a little better and maybe add one more fact.\u201D",
          kind: "vague",
          mentorNudge: 'Saying "explain it a little better" is vague. Point Devon to the exact logical link (warrant) missing between the statistic and his thesis.'
        },
        {
          id: "opt-evidence-surface",
          text: "\u201CSpell out \u2018fifty-six percent\u2019 as words to match standard MLA style guidelines.\u201D",
          kind: "surface",
          mentorNudge: "Number styling is cosmetic. The real gap in \xB62 is that the statistic is dropped in without a warrant explaining how it proves the claim."
        }
      ],
      hints: {
        wrongParagraph: {
          p1: "\xB61 actually states a sharp, arguable thesis with clear reasoning. Check \xB62 \u2014 does the writer explain how their evidence proves that claim?",
          p2: "",
          p3: "\xB63 presents a clear alternative solution. Look back at \xB62: notice how a statistic is dropped in without connecting it to the argument."
        },
        wrongCriterion: "Right paragraph! Notice that \xB62 cites a strong Stanford study but never explains how it proves the claim \u2014 that missing warrant is an Evidence flaw."
      }
    },
    {
      id: "case-organization",
      studentName: "Priya Patel",
      grade: "Grade 9",
      genre: "Literary Analysis",
      title: "Isolation in Mary Shelley\u2019s Frankenstein",
      paragraphs: [
        {
          id: "p1",
          label: "\xB61",
          text: "In Frankenstein, Mary Shelley reveals that social rejection\u2014not innate malice\u2014transforms the creature from a curious observer into a vengeful outcast."
        },
        {
          id: "p2",
          label: "\xB62",
          text: "Initially, the creature seeks warmth and language by quietly observing the De Lacey family from an adjoining hovel. His secret gifts of firewood demonstrate an instinct for empathy long before he experiences cruelty."
        },
        {
          id: "p3",
          label: "\xB63",
          text: "Switzerland has dramatic alpine glaciers that Victor\u2019s family admired during summer boat trips on Lake Geneva. After Felix violently drives the creature from the cottage, the creature declares, \u201CI am malicious because I am miserable,\u201D proving that rejection directly triggers his turn toward vengeance.",
          flawSegment: "Switzerland has dramatic alpine glaciers that Victor\u2019s family admired during summer boat trips on Lake Geneva."
        }
      ],
      initialRubric: {
        thesis: 3,
        evidence: 3,
        organization: 2,
        style: 3
      },
      flawParagraphId: "p3",
      flawCriterion: "organization",
      correctOptionId: "opt-org-fix",
      pinLabel: "Refocus Topic Sentence",
      revisedPreview: "\u201CYet when the De Laceys recoil in terror, the creature\u2019s empathy fractures into bitterness\u2014marking the turning point of his isolation.\u201D",
      stampedSummary: "Organization jumped from Approaching (2) to Proficient (3) by replacing a drifting scenery tangent with a thesis-linked topic sentence.",
      options: [
        {
          id: "opt-org-surface",
          text: "\u201CPut the book title in italics and double-check the comma before the quotation mark.\u201D",
          kind: "surface",
          mentorNudge: "Italics and punctuation are surface edits. Look at how \xB63 opens \u2014 that first sentence drifts completely off the paragraph\u2019s focus."
        },
        {
          id: "opt-org-vague",
          text: "\u201CGood analysis! The flow feels a little bumpy here, so try to make it transition better.\u201D",
          kind: "vague",
          mentorNudge: 'Saying "the flow feels bumpy" leaves Priya guessing. Give her a concrete instruction to replace the drifting opening sentence.'
        },
        {
          id: "opt-org-fix",
          text: "\u201CReplace the opening sentence about Swiss glaciers with a topic sentence connecting the De Laceys\u2019 rejection directly to the creature\u2019s shift toward vengeance.\u201D",
          kind: "actionable"
        }
      ],
      hints: {
        wrongParagraph: {
          p1: "\xB61 sets up a clear literary thesis. Look at \xB63 \u2014 does its opening sentence actually introduce what that paragraph argues?",
          p2: "\xB62 stays tightly focused on the creature\u2019s early empathy. Check \xB63: notice an abrupt detour right at the start.",
          p3: ""
        },
        wrongCriterion: "Spot-on paragraph! The opening sentence of \xB63 drifts into a random setting tangent instead of anchoring the paragraph \u2014 that is an Organization issue."
      }
    },
    {
      id: "case-style",
      studentName: "Mateo Cruz",
      grade: "Grade 12",
      genre: "Synthesis Essay",
      title: "Algorithmic Feeds and Civic Discourse",
      paragraphs: [
        {
          id: "p1",
          label: "\xB61",
          text: "Engagement-ranked social feeds fracture civic dialogue by rewarding moral outrage over deliberative exchange, turning public forums into self-reinforcing echo chambers."
        },
        {
          id: "p2",
          label: "\xB62",
          text: "Empirical audits of recommendation engines confirm that posts containing high-arousal anger travel nearly twice as far as nuanced policy summaries. Consequently, moderate voices lose algorithmic visibility before countervailing context can surface."
        },
        {
          id: "p3",
          label: "\xB63",
          text: "So basically, tech companies are totally messing with our brains and stuff just to keep eyeballs glued to screens, which is super bad for democracy. Mandating chronological feed defaults would restore user agency without censoring lawful speech.",
          flawSegment: "So basically, tech companies are totally messing with our brains and stuff just to keep eyeballs glued to screens, which is super bad for democracy."
        }
      ],
      initialRubric: {
        thesis: 4,
        evidence: 3,
        organization: 3,
        style: 2
      },
      flawParagraphId: "p3",
      flawCriterion: "style",
      correctOptionId: "opt-style-fix",
      pinLabel: "Elevate Academic Voice",
      revisedPreview: "\u201CBy monetizing prolonged attention, platform incentives systematically amplify polarization and erode democratic deliberation.\u201D",
      stampedSummary: "Style jumped from Approaching (2) to Proficient (3) by replacing casual filler with precise, formal analytical diction.",
      options: [
        {
          id: "opt-style-vague",
          text: "\u201CReally strong essay! Just make the last paragraph sound a bit more professional and polished.\u201D",
          kind: "vague",
          mentorNudge: "\u201CSound more professional\u201D is too general. Pinpoint the exact informal phrases in \xB63 and show Mateo what precise academic diction looks like."
        },
        {
          id: "opt-style-fix",
          text: "\u201CRevise the informal filler (\u2018basically\u2026 messing with our brains and stuff\u2026 super bad\u2019) into precise academic language explaining how attention-driven incentives erode democratic deliberation.\u201D",
          kind: "actionable"
        },
        {
          id: "opt-style-surface",
          text: "\u201CSplit \xB63 into two shorter paragraphs so the conclusion looks visually balanced on the page.\u201D",
          kind: "surface",
          mentorNudge: "Paragraph length isn\u2019t the core flaw here. Read the first sentence of \xB63 aloud \u2014 its slangy register clashes sharply with the rest of the essay."
        }
      ],
      hints: {
        wrongParagraph: {
          p1: "\xB61 already establishes an exemplary, authoritative thesis. Check \xB63 \u2014 notice a sudden shift in tone and word choice.",
          p2: "\xB62 uses crisp academic diction and clear cause-and-effect reasoning. Read \xB63 carefully for a jarring drop in formal voice.",
          p3: ""
        },
        wrongCriterion: 'Right paragraph! The sudden drop into casual slang ("basically\u2026 messing with our brains and stuff") breaks formal academic register \u2014 that is a Style flaw.'
      }
    }
  ];

  // src/deskCanvas.ts
  var DeskCanvas = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    elapsed = 0;
    deskImg = new Image();
    mugImg = new Image();
    penImg = new Image();
    deskLoaded = false;
    mugLoaded = false;
    penLoaded = false;
    dustMotes = [];
    steamWisps = [];
    sparkles = [];
    inkRings = [];
    steamTimer = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not acquire 2D context for desk canvas");
      }
      this.ctx = context;
      this.deskImg.onload = () => {
        this.deskLoaded = true;
      };
      this.deskImg.src = "assets/backgrounds/desk_bg.png";
      this.mugImg.onload = () => {
        this.mugLoaded = true;
      };
      this.mugImg.src = "assets/sprites/coffee_mug.png";
      this.penImg.onload = () => {
        this.penLoaded = true;
      };
      this.penImg.src = "assets/sprites/fountain_pen.png";
      this.resize();
      this.initDustMotes();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, window.innerWidth);
      this.height = Math.max(1, window.innerHeight);
      this.canvas.width = Math.round(this.width * dpr);
      this.canvas.height = Math.round(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    initDustMotes() {
      this.dustMotes = [];
      for (let i = 0; i < 24; i++) {
        this.dustMotes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: 4 + Math.random() * 8,
          vy: -2 + Math.random() * 6,
          r: 1.2 + Math.random() * 2.2,
          alpha: 0.16 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    triggerStampEffect(x, y) {
      this.inkRings.push({
        x,
        y,
        age: 0,
        life: 0.55,
        maxRadius: 96
      });
      for (let i = 0; i < 14; i++) {
        const angle = Math.PI * 2 * i / 14 + (Math.random() - 0.5) * 0.3;
        const speed = 55 + Math.random() * 90;
        this.sparkles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3 + Math.random() * 3.5,
          color: i % 2 === 0 ? "#9a2026" : "#d4942a",
          age: 0,
          life: 0.55 + Math.random() * 0.25,
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 6
        });
      }
    }
    triggerGoldStarBurst(x, y) {
      const colors = ["#ffd85c", "#f5b82e", "#fff4c2", "#5ca377"];
      for (let i = 0; i < 28; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 60 + Math.random() * 145;
        this.sparkles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          size: 4 + Math.random() * 5,
          color: colors[i % colors.length],
          age: 0,
          life: 0.8 + Math.random() * 0.5,
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 8
        });
      }
    }
    step(dt) {
      const clamped = Math.min(Math.max(dt, 0), 0.1);
      this.elapsed += clamped;
      for (const m of this.dustMotes) {
        m.x += m.vx * clamped;
        m.y += (m.vy + Math.sin(this.elapsed * 0.9 + m.phase) * 4) * clamped;
        if (m.x > this.width + 12) m.x = -12;
        if (m.y > this.height + 12) m.y = -12;
        if (m.y < -12) m.y = this.height + 12;
      }
      this.steamTimer += clamped;
      if (this.steamTimer >= 0.42) {
        this.steamTimer = 0;
        const mugX = this.width - 52;
        const mugY = Math.min(118, this.height * 0.22);
        this.steamWisps.push({
          x: mugX + (Math.random() - 0.5) * 18,
          y: mugY - 6,
          age: 0,
          life: 2.6,
          drift: (Math.random() - 0.5) * 16,
          radius: 10 + Math.random() * 10
        });
      }
      for (let i = this.steamWisps.length - 1; i >= 0; i--) {
        const w = this.steamWisps[i];
        w.age += clamped;
        w.y -= 18 * clamped;
        w.x += Math.sin(w.age * 2.2) * 8 * clamped + w.drift * 0.25 * clamped;
        w.radius += 6 * clamped;
        if (w.age >= w.life) {
          this.steamWisps.splice(i, 1);
        }
      }
      for (let i = this.inkRings.length - 1; i >= 0; i--) {
        const r = this.inkRings[i];
        r.age += clamped;
        if (r.age >= r.life) {
          this.inkRings.splice(i, 1);
        }
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const p = this.sparkles[i];
        p.age += clamped;
        p.x += p.vx * clamped;
        p.y += p.vy * clamped;
        p.vy += 120 * clamped;
        p.vx *= 0.985;
        p.rotation += p.vRot * clamped;
        if (p.age >= p.life) {
          this.sparkles.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      if (this.deskLoaded) {
        const imgRatio = this.deskImg.width / this.deskImg.height;
        const viewRatio = w / h;
        let drawW = w;
        let drawH = h;
        let ox = 0;
        let oy = 0;
        if (viewRatio > imgRatio) {
          drawW = w;
          drawH = w / imgRatio;
          oy = (h - drawH) * 0.5;
        } else {
          drawH = h;
          drawW = h * imgRatio;
          ox = (w - drawW) * 0.5;
        }
        ctx.drawImage(this.deskImg, ox, oy, drawW, drawH);
      } else {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#6a4228");
        grad.addColorStop(1, "#2c1b12");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      const propScale = Math.min(1, Math.max(0.62, w / 1280));
      if (this.mugLoaded && w > 640) {
        const mugSize = 112 * propScale;
        const mx = w - mugSize * 0.88;
        const my = Math.min(72, h * 0.14);
        ctx.save();
        ctx.shadowColor = "rgba(15, 7, 3, 0.45)";
        ctx.shadowBlur = 16;
        ctx.shadowOffsetX = 4;
        ctx.shadowOffsetY = 6;
        ctx.drawImage(this.mugImg, mx, my, mugSize, mugSize);
        ctx.restore();
      }
      if (this.penLoaded && w > 720) {
        const penSize = 128 * propScale;
        ctx.save();
        ctx.shadowColor = "rgba(15, 7, 3, 0.42)";
        ctx.shadowBlur = 12;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 5;
        ctx.drawImage(this.penImg, 8, h - penSize - 8, penSize, penSize);
        ctx.restore();
      }
      const lampPulse = 0.16 + Math.sin(this.elapsed * 0.85) * 0.025;
      const lampGrad = ctx.createRadialGradient(w * 0.08, h * 0.06, 20, w * 0.16, h * 0.16, Math.max(w, h) * 0.72);
      lampGrad.addColorStop(0, `rgba(255, 224, 152, ${lampPulse + 0.12})`);
      lampGrad.addColorStop(0.45, `rgba(240, 182, 92, ${lampPulse * 0.55})`);
      lampGrad.addColorStop(1, "rgba(30, 16, 8, 0.22)");
      ctx.fillStyle = lampGrad;
      ctx.fillRect(0, 0, w, h);
      if (w > 640) {
        for (const s of this.steamWisps) {
          const t = s.age / s.life;
          const alpha = Math.sin(t * Math.PI) * 0.16;
          ctx.fillStyle = `rgba(255, 248, 236, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      for (const m of this.dustMotes) {
        const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 1.8 + m.phase);
        ctx.fillStyle = `rgba(255, 232, 175, ${(m.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const r of this.inkRings) {
        const t = r.age / r.life;
        const radius = 14 + r.maxRadius * (1 - (1 - t) * (1 - t));
        const alpha = (1 - t) * 0.65;
        ctx.strokeStyle = `rgba(154, 32, 38, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 4 * (1 - t) + 1;
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const p of this.sparkles) {
        const t = p.age / p.life;
        const alpha = 1 - t;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        const s = p.size * (1 - t * 0.35);
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.45, -s * 0.45);
        ctx.lineTo(s, 0);
        ctx.lineTo(s * 0.45, s * 0.45);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.45, s * 0.45);
        ctx.lineTo(-s, 0);
        ctx.lineTo(-s * 0.45, -s * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  };

  // src/main.ts
  var DEFAULT_RECORD = {
    schemaVersion: 1,
    bestScore: 0,
    sessionsCompleted: 0,
    bestAccuracy: 0
  };
  var CRITERIA_ORDER = ["thesis", "evidence", "organization", "style"];
  function getEl(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required DOM element #${id}`);
    return el;
  }
  var CritiqueClinicGame = class {
    desk;
    audio;
    screen = "title";
    caseIndex = 0;
    phase = "diagnose";
    score = 0;
    starsEarned = 0;
    attemptsThisCase = 0;
    selectedParagraph = null;
    selectedCriterion = null;
    selectedOptionId = null;
    rubric = { thesis: 2, evidence: 3, organization: 3, style: 3 };
    upgradedCriterion = null;
    results = [];
    record = { ...DEFAULT_RECORD };
    paused = false;
    lastTime = 0;
    rafId = 0;
    // Stamp drag state
    draggingStamp = false;
    stampArmed = false;
    activePointerId = null;
    pointerX = 640;
    pointerY = 360;
    // DOM References
    hudBar = getEl("hud-bar");
    hudCaseCounter = getEl("hud-case-counter");
    hudScore = getEl("hud-score");
    hudStars = getEl("hud-stars");
    btnMute = getEl("btn-mute");
    muteIcon = getEl("mute-icon");
    titleScreen = getEl("title-screen");
    btnStart = getEl("btn-start");
    titleBestRecord = getEl("title-best-record");
    workspace = getEl("workspace");
    essayPaper = getEl("essay-paper");
    draftStudent = getEl("draft-student");
    draftGrade = getEl("draft-grade");
    draftGenre = getEl("draft-genre");
    draftTitle = getEl("draft-title");
    stepInstruction = getEl("step-instruction");
    paperBody = getEl("paper-body");
    stampDropZone = getEl("stamp-drop-zone");
    inkSeal = getEl("ink-seal");
    goldStarBadge = getEl("gold-star-badge");
    rubricOverall = getEl("rubric-overall");
    rubricList = getEl("rubric-list");
    diagTitle = getEl("diag-title");
    diagSelectedPara = getEl("diag-selected-para");
    diagEmptyState = getEl("diag-empty-state");
    diagForm = getEl("diag-form");
    criterionPills = getEl("criterion-pills");
    feedbackOptions = getEl("feedback-options");
    btnPinSuggestion = getEl("btn-pin-suggestion");
    stampTray = getEl("stamp-tray");
    stampPromptText = getEl("stamp-prompt-text");
    draggableStamp = getEl("draggable-stamp");
    stampDragGhost = getEl("stamp-drag-ghost");
    nextDraftTray = getEl("next-draft-tray");
    stampedNote = getEl("stamped-note");
    btnNextDraft = getEl("btn-next-draft");
    mentorCard = getEl("mentor-card");
    mentorMessage = getEl("mentor-message");
    btnDismissMentor = getEl("btn-dismiss-mentor");
    summaryScreen = getEl("summary-screen");
    statDrafts = getEl("stat-drafts");
    statAccuracy = getEl("stat-accuracy");
    statScore = getEl("stat-score");
    summaryCasesList = getEl("summary-cases-list");
    btnRestart = getEl("btn-restart");
    constructor() {
      const canvas = getEl("desk-canvas");
      this.desk = new DeskCanvas(canvas);
      this.audio = new ClinicAudio();
      this.bindEvents();
      this.syncMuteIcon();
      this.hydrateRecord();
      this.registerWindowHandle();
      this.startLoop();
    }
    async hydrateRecord() {
      try {
        const saved = await loadState("clinic_record_v1", DEFAULT_RECORD);
        if (saved && typeof saved === "object") {
          this.record = {
            schemaVersion: 1,
            bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : 0,
            sessionsCompleted: Number.isFinite(saved.sessionsCompleted) ? saved.sessionsCompleted : 0,
            bestAccuracy: Number.isFinite(saved.bestAccuracy) ? saved.bestAccuracy : 0
          };
        }
        this.renderBestRecord();
      } catch {
      }
    }
    renderBestRecord() {
      if (this.record.sessionsCompleted > 0) {
        this.titleBestRecord.textContent = `Best Shift: ${this.record.bestScore} pts \xB7 ${this.record.bestAccuracy}% first-try precision`;
        this.titleBestRecord.classList.remove("hidden");
      } else {
        this.titleBestRecord.classList.add("hidden");
      }
    }
    getCurrentCase() {
      return DRAFT_CASES[Math.min(this.caseIndex, DRAFT_CASES.length - 1)];
    }
    bindEvents() {
      window.addEventListener("resize", () => this.desk.resize());
      const unlockOnce = () => {
        this.audio.unlockAndStartBgm();
      };
      window.addEventListener("pointerdown", unlockOnce, { once: true });
      window.addEventListener("keydown", unlockOnce, { once: true });
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("paper_rustle", 0.8);
        this.startClinic();
      });
      this.btnRestart.addEventListener("click", () => {
        this.audio.playSfx("paper_rustle", 0.8);
        this.startClinic();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.syncMuteIcon();
        this.audio.playSfx("ui_click", 0.6);
      });
      this.btnDismissMentor.addEventListener("click", () => {
        this.hideMentor();
        this.audio.playSfx("ui_click", 0.5);
      });
      this.criterionPills.addEventListener("click", (e) => {
        const target = e.target.closest(".criterion-pill");
        if (!target || this.phase !== "diagnose") return;
        const criterion = target.dataset.criterion;
        if (criterion) {
          this.audio.playSfx("ui_click", 0.65);
          this.selectCriterion(criterion);
        }
      });
      this.btnPinSuggestion.addEventListener("click", () => {
        this.submitDiagnosis();
      });
      this.btnNextDraft.addEventListener("click", () => {
        this.nextDraft();
      });
      this.draggableStamp.addEventListener("pointerdown", (e) => {
        if (this.phase !== "stamp") return;
        e.preventDefault();
        this.audio.playSfx("ui_click", 0.7);
        this.draggingStamp = true;
        this.activePointerId = e.pointerId;
        this.pointerX = e.clientX;
        this.pointerY = e.clientY;
        this.stampDragGhost.classList.remove("hidden");
        this.updateDragGhostPosition(e.clientX, e.clientY);
        this.draggableStamp.style.opacity = "0.3";
      });
      this.draggableStamp.addEventListener("keydown", (e) => {
        if (this.phase === "stamp" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.applyStamp();
        }
      });
      window.addEventListener("pointermove", (e) => {
        if (!this.draggingStamp || e.pointerId !== this.activePointerId) return;
        this.pointerX = e.clientX;
        this.pointerY = e.clientY;
        this.updateDragGhostPosition(e.clientX, e.clientY);
        const overPaper = this.isPointOverPaper(e.clientX, e.clientY);
        this.essayPaper.classList.toggle("drop-hover", overPaper);
      });
      const endDrag = (e) => {
        if (!this.draggingStamp || e.pointerId !== this.activePointerId) return;
        this.draggingStamp = false;
        this.activePointerId = null;
        this.stampDragGhost.classList.add("hidden");
        this.draggableStamp.style.opacity = "1";
        this.essayPaper.classList.remove("drop-hover");
        if (this.isPointOverPaper(e.clientX, e.clientY)) {
          this.applyStamp(e.clientX, e.clientY);
        } else {
          this.stampArmed = true;
          this.draggableStamp.classList.add("armed");
          this.stampPromptText.textContent = "Stamp inked! Drag onto the paper or tap the dashed zone to approve.";
        }
      };
      window.addEventListener("pointerup", endDrag);
      window.addEventListener("pointercancel", endDrag);
      this.stampDropZone.addEventListener("click", (e) => {
        if (this.phase !== "stamp") return;
        this.applyStamp(e.clientX, e.clientY);
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.startClinic();
        }
      });
    }
    updateDragGhostPosition(x, y) {
      this.stampDragGhost.style.left = `${x}px`;
      this.stampDragGhost.style.top = `${y}px`;
    }
    isPointOverPaper(x, y) {
      const rect = this.essayPaper.getBoundingClientRect();
      return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    }
    syncMuteIcon() {
      const muted = this.audio.isMuted();
      this.muteIcon.innerHTML = muted ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>' : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>';
      this.btnMute.setAttribute("aria-pressed", String(muted));
    }
    startClinic() {
      this.screen = "playing";
      this.caseIndex = 0;
      this.score = 0;
      this.starsEarned = 0;
      this.results = [];
      this.titleScreen.classList.add("hidden");
      this.summaryScreen.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.workspace.classList.remove("hidden");
      this.loadCase(0);
    }
    loadCase(index) {
      this.caseIndex = index;
      const draft = this.getCurrentCase();
      this.phase = "diagnose";
      this.attemptsThisCase = 0;
      this.selectedParagraph = null;
      this.selectedCriterion = null;
      this.selectedOptionId = null;
      this.upgradedCriterion = null;
      this.stampArmed = false;
      this.rubric = { ...draft.initialRubric };
      this.hideMentor();
      this.inkSeal.classList.add("hidden");
      this.goldStarBadge.classList.add("hidden");
      this.stampDropZone.classList.add("hidden");
      this.draggableStamp.classList.remove("armed");
      this.draftStudent.textContent = draft.studentName;
      this.draftGrade.textContent = draft.grade;
      this.draftGenre.textContent = draft.genre;
      this.draftTitle.textContent = draft.title;
      this.stepInstruction.textContent = "Step 1: Click the paragraph with the highest-impact structural flaw.";
      this.renderHud();
      this.renderParagraphs();
      this.renderRubric();
      this.renderDiagnosticPanel();
    }
    renderHud() {
      this.hudCaseCounter.textContent = `Draft ${this.caseIndex + 1} / ${DRAFT_CASES.length}`;
      this.hudScore.textContent = `Score: ${this.score}`;
      this.hudStars.textContent = `\u2605 ${this.starsEarned} / ${DRAFT_CASES.length}`;
    }
    renderParagraphs() {
      const draft = this.getCurrentCase();
      this.paperBody.innerHTML = "";
      for (const para of draft.paragraphs) {
        const isSelected = this.selectedParagraph === para.id;
        const isPinned = this.phase !== "diagnose" && para.id === draft.flawParagraphId;
        const card = document.createElement("div");
        card.className = "essay-paragraph";
        if (isSelected && this.phase === "diagnose") card.classList.add("selected");
        if (isPinned) card.classList.add("pinned");
        card.dataset.paraId = para.id;
        card.setAttribute("role", "button");
        card.tabIndex = this.phase === "diagnose" ? 0 : -1;
        const tag = document.createElement("span");
        tag.className = "para-tag";
        tag.textContent = para.label;
        const content = document.createElement("div");
        content.className = "para-content";
        const p = document.createElement("p");
        p.className = "para-text";
        if (isPinned && para.flawSegment && para.text.includes(para.flawSegment)) {
          const parts = para.text.split(para.flawSegment);
          p.append(
            document.createTextNode(parts[0]),
            (() => {
              const mark = document.createElement("span");
              mark.className = "flaw-highlight";
              mark.textContent = para.flawSegment;
              return mark;
            })(),
            document.createTextNode(parts[1] ?? "")
          );
        } else {
          p.textContent = para.text;
        }
        content.appendChild(p);
        if (isPinned) {
          const pinNote = document.createElement("div");
          pinNote.className = "inline-pin-note";
          const pinIcon = document.createElement("img");
          pinIcon.className = "inline-pin-icon";
          pinIcon.src = "assets/sprites/comment_pin.png";
          pinIcon.alt = "Comment pin";
          const pinText = document.createElement("div");
          pinText.className = "inline-pin-text";
          const labelSpan = document.createElement("span");
          labelSpan.className = "inline-pin-label";
          labelSpan.textContent = `\u2713 ${draft.pinLabel}:`;
          pinText.append(labelSpan, document.createTextNode(draft.revisedPreview));
          pinNote.append(pinIcon, pinText);
          content.appendChild(pinNote);
        }
        card.append(tag, content);
        if (this.phase === "diagnose") {
          card.addEventListener("click", () => {
            this.audio.playSfx("ui_click", 0.65);
            this.selectParagraph(para.id);
          });
          card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              this.audio.playSfx("ui_click", 0.65);
              this.selectParagraph(para.id);
            }
          });
        }
        this.paperBody.appendChild(card);
      }
    }
    renderRubric() {
      this.rubricList.innerHTML = "";
      let total = 0;
      for (const crit of CRITERIA_ORDER) {
        const band = this.rubric[crit];
        total += band;
        const isUpgraded = this.upgradedCriterion === crit;
        const row = document.createElement("div");
        row.className = "rubric-row";
        const top = document.createElement("div");
        top.className = "rubric-row-top";
        const name = document.createElement("span");
        name.className = "rubric-name";
        name.textContent = CRITERION_LABELS[crit];
        const bandText = document.createElement("span");
        bandText.className = "rubric-band-text";
        bandText.textContent = `Band ${band} \xB7 ${BAND_LABELS[band]}`;
        if (isUpgraded) {
          const badge = document.createElement("span");
          badge.className = "band-jump-badge";
          badge.textContent = "+1 BAND";
          bandText.appendChild(badge);
        }
        top.append(name, bandText);
        const track = document.createElement("div");
        track.className = "rubric-track";
        const fill = document.createElement("div");
        fill.className = "rubric-fill";
        if (isUpgraded) fill.classList.add("upgraded");
        fill.style.width = `${band / 4 * 100}%`;
        track.appendChild(fill);
        row.append(top, track);
        this.rubricList.appendChild(row);
      }
      const avg = (total / 4).toFixed(2);
      this.rubricOverall.textContent = `Band Avg: ${avg}`;
    }
    renderDiagnosticPanel() {
      const draft = this.getCurrentCase();
      this.diagEmptyState.classList.add("hidden");
      this.diagForm.classList.add("hidden");
      this.stampTray.classList.add("hidden");
      this.nextDraftTray.classList.add("hidden");
      if (this.phase === "diagnose") {
        this.diagTitle.textContent = "Precision Diagnosis";
        if (!this.selectedParagraph) {
          this.diagSelectedPara.textContent = "Select a \xB6";
          this.diagEmptyState.classList.remove("hidden");
        } else {
          const paraLabel = draft.paragraphs.find((p) => p.id === this.selectedParagraph)?.label ?? "";
          this.diagSelectedPara.textContent = `Inspecting ${paraLabel}`;
          this.diagForm.classList.remove("hidden");
          this.stepInstruction.textContent = `Step 2: Choose the matching rubric criterion & actionable revision for ${paraLabel}.`;
          const pills = this.criterionPills.querySelectorAll(".criterion-pill");
          pills.forEach((pill) => {
            pill.classList.toggle("active", pill.dataset.criterion === this.selectedCriterion);
          });
          this.feedbackOptions.innerHTML = "";
          for (const opt of draft.options) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "feedback-option";
            if (this.selectedOptionId === opt.id) btn.classList.add("active");
            btn.textContent = opt.text;
            btn.addEventListener("click", () => {
              this.audio.playSfx("ui_click", 0.65);
              this.selectOption(opt.id);
            });
            this.feedbackOptions.appendChild(btn);
          }
          this.btnPinSuggestion.disabled = !(this.selectedCriterion && this.selectedOptionId);
        }
      } else if (this.phase === "stamp") {
        this.diagTitle.textContent = "Final Approval";
        this.diagSelectedPara.textContent = "Pin Attached";
        this.stampTray.classList.remove("hidden");
        const isTouch = window.matchMedia("(pointer: coarse)").matches;
        this.stampPromptText.textContent = isTouch ? "Drag the ink stamp onto the paper (or tap the dashed zone) to approve." : "Drag the wooden ink stamp onto the student\u2019s paper to approve this revision.";
        this.stepInstruction.textContent = "Step 3: Drag the ink stamp onto the essay paper to approve & award a gold star!";
        this.stampDropZone.classList.remove("hidden");
      } else if (this.phase === "stamped") {
        this.diagTitle.textContent = "Review Complete";
        this.diagSelectedPara.textContent = "\u2605 Approved";
        this.nextDraftTray.classList.remove("hidden");
        this.stampedNote.textContent = draft.stampedSummary;
        this.btnNextDraft.textContent = this.caseIndex < DRAFT_CASES.length - 1 ? "Next Student Draft \u2192" : "View Clinic Summary \u2192";
        this.stepInstruction.textContent = "Draft upgraded & stamped! Advance when ready.";
        this.stampDropZone.classList.add("hidden");
      }
    }
    selectParagraph(id) {
      if (this.screen !== "playing" || this.phase !== "diagnose") return;
      this.selectedParagraph = id;
      this.hideMentor();
      this.renderParagraphs();
      this.renderDiagnosticPanel();
    }
    selectCriterion(criterion) {
      if (this.screen !== "playing" || this.phase !== "diagnose") return;
      this.selectedCriterion = criterion;
      this.hideMentor();
      this.renderDiagnosticPanel();
    }
    selectOption(optionId) {
      if (this.screen !== "playing" || this.phase !== "diagnose") return;
      this.selectedOptionId = optionId;
      this.hideMentor();
      this.renderDiagnosticPanel();
    }
    submitDiagnosis() {
      if (this.screen !== "playing" || this.phase !== "diagnose") return false;
      if (!this.selectedParagraph || !this.selectedCriterion || !this.selectedOptionId) return false;
      const draft = this.getCurrentCase();
      this.attemptsThisCase += 1;
      if (this.selectedParagraph !== draft.flawParagraphId) {
        this.audio.playSfx("mentor_nudge", 0.8);
        this.showMentor(draft.hints.wrongParagraph[this.selectedParagraph]);
        return false;
      }
      if (this.selectedCriterion !== draft.flawCriterion) {
        this.audio.playSfx("mentor_nudge", 0.8);
        this.showMentor(draft.hints.wrongCriterion);
        return false;
      }
      if (this.selectedOptionId !== draft.correctOptionId) {
        const chosen = draft.options.find((o) => o.id === this.selectedOptionId);
        this.audio.playSfx("mentor_nudge", 0.8);
        this.showMentor(
          chosen?.mentorNudge ?? "Look for the most concrete, rubric-aligned revision suggestion rather than vague praise or a minor surface edit."
        );
        return false;
      }
      this.hideMentor();
      this.phase = "stamp";
      this.upgradedCriterion = draft.flawCriterion;
      this.rubric[draft.flawCriterion] = Math.min(4, this.rubric[draft.flawCriterion] + 1);
      const casePoints = this.attemptsThisCase === 1 ? 250 : Math.max(120, 250 - (this.attemptsThisCase - 1) * 45);
      this.score += casePoints;
      this.results.push({
        caseId: draft.id,
        title: draft.title,
        criterion: draft.flawCriterion,
        pinLabel: draft.pinLabel,
        attempts: this.attemptsThisCase,
        firstTry: this.attemptsThisCase === 1
      });
      this.audio.playSfx("pin_click", 0.9);
      setTimeout(() => this.audio.playSfx("rubric_chime", 0.8), 130);
      navigator.vibrate?.(15);
      this.renderHud();
      this.renderParagraphs();
      this.renderRubric();
      this.renderDiagnosticPanel();
      return true;
    }
    applyStamp(clientX, clientY) {
      if (this.screen !== "playing" || this.phase !== "stamp") return false;
      this.phase = "stamped";
      this.stampArmed = false;
      this.starsEarned += 1;
      this.score += 50;
      this.inkSeal.classList.remove("hidden");
      this.goldStarBadge.classList.remove("hidden");
      this.essayPaper.classList.remove("paper-shake");
      void this.essayPaper.offsetWidth;
      this.essayPaper.classList.add("paper-shake");
      const paperRect = this.essayPaper.getBoundingClientRect();
      const fxX = clientX ?? paperRect.right - 90;
      const fxY = clientY ?? paperRect.bottom - 55;
      this.desk.triggerStampEffect(fxX, fxY);
      this.desk.triggerGoldStarBurst(paperRect.right - 44, paperRect.top + 42);
      this.audio.playSfx("stamp_thud", 0.95);
      setTimeout(() => this.audio.playSfx("star_sparkle", 0.85), 160);
      navigator.vibrate?.([18, 30, 12]);
      this.renderHud();
      this.renderDiagnosticPanel();
      return true;
    }
    nextDraft() {
      if (this.screen !== "playing" || this.phase !== "stamped") return;
      this.audio.playSfx("paper_rustle", 0.85);
      if (this.caseIndex < DRAFT_CASES.length - 1) {
        this.loadCase(this.caseIndex + 1);
      } else {
        this.finishSession();
      }
    }
    finishSession() {
      this.screen = "gameover";
      this.workspace.classList.add("hidden");
      this.hideMentor();
      this.summaryScreen.classList.remove("hidden");
      const firstTryCount = this.results.filter((r) => r.firstTry).length;
      const accuracy = Math.round(firstTryCount / Math.max(1, DRAFT_CASES.length) * 100);
      this.statDrafts.textContent = `${this.starsEarned} / ${DRAFT_CASES.length}`;
      this.statAccuracy.textContent = `${accuracy}%`;
      this.statScore.textContent = String(this.score);
      this.summaryCasesList.innerHTML = "";
      for (const res of this.results) {
        const row = document.createElement("div");
        row.className = "summary-case-row";
        const meta = document.createElement("div");
        meta.className = "summary-case-meta";
        const t = document.createElement("span");
        t.className = "summary-case-title";
        t.textContent = res.title;
        const f = document.createElement("span");
        f.className = "summary-case-fix";
        f.textContent = `${CRITERION_LABELS[res.criterion]} +1 Band \xB7 ${res.pinLabel}`;
        meta.append(t, f);
        const badge = document.createElement("span");
        badge.className = "hud-pill";
        badge.style.background = "#fdf2d6";
        badge.style.color = "#7a4e0b";
        badge.textContent = res.firstTry ? "\u2605 First Try" : `\u2605 ${res.attempts} Tries`;
        row.append(meta, badge);
        this.summaryCasesList.appendChild(row);
      }
      this.record = {
        schemaVersion: 1,
        bestScore: Math.max(this.record.bestScore, this.score),
        sessionsCompleted: this.record.sessionsCompleted + 1,
        bestAccuracy: Math.max(this.record.bestAccuracy, accuracy)
      };
      this.renderBestRecord();
      void saveState("clinic_record_v1", this.record);
      this.desk.triggerGoldStarBurst(window.innerWidth * 0.5, window.innerHeight * 0.32);
      this.audio.playSfx("star_sparkle", 0.9);
    }
    showMentor(message) {
      this.mentorMessage.textContent = message;
      this.mentorCard.classList.remove("hidden");
    }
    hideMentor() {
      this.mentorCard.classList.add("hidden");
    }
    startLoop() {
      this.lastTime = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1e3));
        this.lastTime = now;
        if (!this.paused) {
          this.desk.step(dt);
        }
        this.desk.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.desk.step(dt);
      }
      this.desk.render();
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        caseIndex: this.caseIndex,
        totalCases: DRAFT_CASES.length,
        phase: this.phase,
        starsEarned: this.starsEarned,
        selectedParagraph: this.selectedParagraph,
        selectedCriterion: this.selectedCriterion,
        selectedOptionId: this.selectedOptionId,
        rubric: { ...this.rubric },
        player: {
          x: Math.round(this.pointerX),
          y: Math.round(this.pointerY),
          stampArmed: this.stampArmed
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          self.sim(seconds);
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startClinic() {
          self.startClinic();
        },
        selectParagraph(id) {
          self.selectParagraph(id);
        },
        selectCriterion(criterion) {
          self.selectCriterion(criterion);
        },
        selectOption(optionId) {
          self.selectOption(optionId);
        },
        submitDiagnosis() {
          return self.submitDiagnosis();
        },
        applyStamp() {
          return self.applyStamp();
        },
        nextDraft() {
          self.nextDraft();
        }
      };
    }
  };
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    new CritiqueClinicGame();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => void boot());
  } else {
    void boot();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2FzZXMudHMiLCAiLi4vc3JjL2Rlc2tDYW52YXMudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ3BhcGVyX3J1c3RsZSdcbiAgfCAncGluX2NsaWNrJ1xuICB8ICdydWJyaWNfY2hpbWUnXG4gIHwgJ21lbnRvcl9udWRnZSdcbiAgfCAnc3RhbXBfdGh1ZCdcbiAgfCAnc3Rhcl9zcGFya2xlJ1xuICB8ICd1aV9jbGljayc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2NhbXB1c19sb2ZpLm1wMycsXG4gIHBhcGVyX3J1c3RsZTogJ2Fzc2V0cy9hdWRpby9wYXBlcl9ydXN0bGUud2F2JyxcbiAgcGluX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3Bpbl9jbGljay53YXYnLFxuICBydWJyaWNfY2hpbWU6ICdhc3NldHMvYXVkaW8vcnVicmljX2NoaW1lLndhdicsXG4gIG1lbnRvcl9udWRnZTogJ2Fzc2V0cy9hdWRpby9tZW50b3JfbnVkZ2Uud2F2JyxcbiAgc3RhbXBfdGh1ZDogJ2Fzc2V0cy9hdWRpby9zdGFtcF90aHVkLndhdicsXG4gIHN0YXJfc3BhcmtsZTogJ2Fzc2V0cy9hdWRpby9zdGFyX3NwYXJrbGUud2F2JyxcbiAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBDbGluaWNBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkaW5nUHJvbWlzZTogUHJvbWlzZTx2b2lkPiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjcml0aXF1ZV9jbGluaWNfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkaW5nUHJvbWlzZSkge1xuICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMuYXVkaW8ubG9hZChUUkFDS1MpLnRoZW4oKCkgPT4ge1xuICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI4LCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgICAgfVxuICAgICAgfSkuY2F0Y2goKCkgPT4ge1xuICAgICAgICAvLyBJZ25vcmUgYXVkaW8gbG9hZCBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI4LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChuYW1lOiBTZnhOYW1lLCB2b2x1bWUgPSAwLjg1LCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChuYW1lLCB7IHZvbHVtZSwgcmF0ZSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IERyYWZ0Q2FzZSwgUnVicmljQ3JpdGVyaW9uIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDUklURVJJT05fTEFCRUxTOiBSZWNvcmQ8UnVicmljQ3JpdGVyaW9uLCBzdHJpbmc+ID0ge1xuICB0aGVzaXM6ICdUaGVzaXMnLFxuICBldmlkZW5jZTogJ0V2aWRlbmNlJyxcbiAgb3JnYW5pemF0aW9uOiAnT3JnYW5pemF0aW9uJyxcbiAgc3R5bGU6ICdTdHlsZScsXG59O1xuXG5leHBvcnQgY29uc3QgQkFORF9MQUJFTFM6IFJlY29yZDxudW1iZXIsIHN0cmluZz4gPSB7XG4gIDE6ICdEZXZlbG9waW5nJyxcbiAgMjogJ0FwcHJvYWNoaW5nJyxcbiAgMzogJ1Byb2ZpY2llbnQnLFxuICA0OiAnRXhlbXBsYXJ5Jyxcbn07XG5cbmV4cG9ydCBjb25zdCBEUkFGVF9DQVNFUzogRHJhZnRDYXNlW10gPSBbXG4gIHtcbiAgICBpZDogJ2Nhc2UtdGhlc2lzJyxcbiAgICBzdHVkZW50TmFtZTogJ01heWEgTGluJyxcbiAgICBncmFkZTogJ0dyYWRlIDEwJyxcbiAgICBnZW5yZTogJ1BlcnN1YXNpdmUgRXNzYXknLFxuICAgIHRpdGxlOiAnSWxsdW1pbmF0aW5nIE91ciBNdW5pY2lwYWwgUGFya3MnLFxuICAgIHBhcmFncmFwaHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwMScsXG4gICAgICAgIGxhYmVsOiAnXHUwMEI2MScsXG4gICAgICAgIHRleHQ6ICdFdmVuaW5nIGpvZ2dlcnMgYW5kIGZhbWlsaWVzIGZyZXF1ZW50bHkgYXZvaWQgQnJvb2tzaWRlIFBhcmsgb25jZSBkdXNrIHNldHRsZXMgYXQgc2l4IG9cdTIwMTljbG9jay4gRGFya2VuZWQgd2Fsa3dheXMgY3JlYXRlIGJsaW5kIHNwb3RzIG5lYXIgdGhlIGNvbW11bml0eSBwbGF5Z3JvdW5kIGFuZCB0cmFuc2l0IHN0b3AuIEluIHRoaXMgZXNzYXksIEkgd2lsbCB0YWxrIGFib3V0IGNpdHkgcGFya3MgYW5kIHdoeSBsaWdodGluZyBpcyBhbiBpbXBvcnRhbnQgdG9waWMgZm9yIGV2ZXJ5b25lLicsXG4gICAgICAgIGZsYXdTZWdtZW50OiAnSW4gdGhpcyBlc3NheSwgSSB3aWxsIHRhbGsgYWJvdXQgY2l0eSBwYXJrcyBhbmQgd2h5IGxpZ2h0aW5nIGlzIGFuIGltcG9ydGFudCB0b3BpYyBmb3IgZXZlcnlvbmUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDInLFxuICAgICAgICBsYWJlbDogJ1x1MDBCNjInLFxuICAgICAgICB0ZXh0OiAnTXVuaWNpcGFsIHNhZmV0eSBhdWRpdHMgZnJvbSB0aHJlZSBuZWlnaGJvcmluZyB0b3ducyBzaG93IHRoYXQgbG93LWdsYXJlIHNvbGFyIHBhdGh3YXkgbGlnaHRzIGN1dCBldmVuaW5nIHZhbmRhbGlzbSBieSAzOCBwZXJjZW50IHdpdGhpbiBvbmUgeWVhci4gQmVjYXVzZSB0aGUgZml4dHVyZXMgY2hhcmdlIGR1cmluZyBkYXlsaWdodCBob3VycywgdGhleSBkZWxpdmVyIG1lYXN1cmFibGUgc2FmZXR5IGdhaW5zIHdpdGhvdXQgcmFpc2luZyBhbm51YWwgdXRpbGl0eSBidWRnZXRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AzJyxcbiAgICAgICAgbGFiZWw6ICdcdTAwQjYzJyxcbiAgICAgICAgdGV4dDogJ0NyaXRpY3Mgd29ycnkgdGhhdCBicmlnaHQgZmxvb2RsaWdodHMgbWlnaHQgZGlzdHVyYiBub2N0dXJuYWwgYmlyZHMsIHlldCBzaGllbGRlZCBkb3dud2FyZC1mYWNpbmcgTEVEcyBkaXJlY3QgaWxsdW1pbmF0aW9uIHN0cmljdGx5IG9udG8gcGF2ZWQgdHJhaWxzLiBBZG9wdGluZyBlY28tc2hpZWxkZWQgZml4dHVyZXMgcHJvdGVjdHMgYm90aCBuZWlnaGJvcmhvb2QgZmFtaWxpZXMgYW5kIGxvY2FsIHdpbGRsaWZlLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaW5pdGlhbFJ1YnJpYzoge1xuICAgICAgdGhlc2lzOiAyLFxuICAgICAgZXZpZGVuY2U6IDMsXG4gICAgICBvcmdhbml6YXRpb246IDMsXG4gICAgICBzdHlsZTogMyxcbiAgICB9LFxuICAgIGZsYXdQYXJhZ3JhcGhJZDogJ3AxJyxcbiAgICBmbGF3Q3JpdGVyaW9uOiAndGhlc2lzJyxcbiAgICBjb3JyZWN0T3B0aW9uSWQ6ICdvcHQtdGhlc2lzLWZpeCcsXG4gICAgcGluTGFiZWw6ICdTaGFycGVuIFRoZXNpcyBDbGFpbScsXG4gICAgcmV2aXNlZFByZXZpZXc6ICdcdTIwMUNUaGUgY2l0eSBjb3VuY2lsIHNob3VsZCBpbnN0YWxsIHNoaWVsZGVkIHNvbGFyIHBhdGh3YXkgbGlnaHRpbmcgaW4gQnJvb2tzaWRlIFBhcmsgdG8gZGV0ZXIgdmFuZGFsaXNtIGFuZCBleHRlbmQgc2FmZSBldmVuaW5nIGFjY2VzcyB3aXRob3V0IGluY3JlYXNpbmcgdXRpbGl0eSBjb3N0cy5cdTIwMUQnLFxuICAgIHN0YW1wZWRTdW1tYXJ5OiAnVGhlc2lzIGp1bXBlZCBmcm9tIEFwcHJvYWNoaW5nICgyKSB0byBQcm9maWNpZW50ICgzKSBieSByZXBsYWNpbmcgYSB0b3BpYyBhbm5vdW5jZW1lbnQgd2l0aCBhIGRlZmVuc2libGUgcG9saWN5IGNsYWltLicsXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29wdC10aGVzaXMtdmFndWUnLFxuICAgICAgICB0ZXh0OiAnXHUyMDFDTmljZSBpbnRyb2R1Y3Rpb24hIEp1c3QgYWRkIGEgYml0IG1vcmUgZGV0YWlsIHNvIHRoZSByZWFkZXIgZ2V0cyBtb3JlIGludGVyZXN0ZWQgaW4geW91ciB0b3BpYy5cdTIwMUQnLFxuICAgICAgICBraW5kOiAndmFndWUnLFxuICAgICAgICBtZW50b3JOdWRnZTogJ1RoYXQgY29tbWVudCBpcyB0b28gdmFndWUgXHUyMDE0IFwiYWRkIG1vcmUgZGV0YWlsXCIgZG9lcyBub3QgdGVsbCBNYXlhIGhvdyB0byB0dXJuIGhlciB0b3BpYyBhbm5vdW5jZW1lbnQgaW50byBhbiBhcmd1YWJsZSB0aGVzaXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LXRoZXNpcy1maXgnLFxuICAgICAgICB0ZXh0OiAnXHUyMDFDUmVwbGFjZSB0aGUgYW5ub3VuY2VtZW50IChcdTIwMThJIHdpbGwgdGFsayBhYm91dFx1MjAyNlx1MjAxOSkgd2l0aCBhIHNwZWNpZmljLCBhcmd1YWJsZSB0aGVzaXMgY2xhaW1pbmcgdGhhdCBzaGllbGRlZCBzb2xhciBsaWdodHMgaW1wcm92ZSBwYXJrIHNhZmV0eSB3aXRob3V0IHJhaXNpbmcgdXRpbGl0eSBjb3N0cy5cdTIwMUQnLFxuICAgICAgICBraW5kOiAnYWN0aW9uYWJsZScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC10aGVzaXMtc3VyZmFjZScsXG4gICAgICAgIHRleHQ6ICdcdTIwMUNDaGFuZ2UgXHUyMDE4c2l4IG9cdTIwMTljbG9ja1x1MjAxOSB0byBcdTIwMTg2OjAwIFBNXHUyMDE5IGFuZCBzaG9ydGVuIHRoZSBzZWNvbmQgc2VudGVuY2UgZm9yIHRpZ2h0ZXIgcHVuY3R1YXRpb24uXHUyMDFEJyxcbiAgICAgICAga2luZDogJ3N1cmZhY2UnLFxuICAgICAgICBtZW50b3JOdWRnZTogJ0Zvcm1hdHRpbmcgdGltZSBpcyBhIG1pbm9yIGNvcHllZGl0LiBMb29rIGZvciB0aGUgc3VnZ2VzdGlvbiB0aGF0IGZpeGVzIHRoZSBtaXNzaW5nIGFyZ3VhYmxlIGNsYWltIGF0IHRoZSBlbmQgb2YgXHUwMEI2MS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGhpbnRzOiB7XG4gICAgICB3cm9uZ1BhcmFncmFwaDoge1xuICAgICAgICBwMTogJycsXG4gICAgICAgIHAyOiAnXHUwMEI2MiBhbHJlYWR5IGJhY2tzIHVwIGl0cyBwb2ludCB3aXRoIGNvbmNyZXRlIGRhdGEgYW5kIGNsZWFyIHJlYXNvbmluZy4gUmUtcmVhZCB0aGUgZmluYWwgc2VudGVuY2Ugb2YgXHUwMEI2MSBcdTIwMTQgZG9lcyBpdCBtYWtlIGFuIGFyZ3VhYmxlIGNsYWltPycsXG4gICAgICAgIHAzOiAnXHUwMEI2MyBoYW5kbGVzIGEgY291bnRlcmFyZ3VtZW50IHNtb290aGx5LiBDaGVjayBcdTAwQjYxIGluc3RlYWQ6IGhvdyBkb2VzIHRoZSB3cml0ZXIgaW50cm9kdWNlIHRoZWlyIGNlbnRyYWwgY2xhaW0/JyxcbiAgICAgIH0sXG4gICAgICB3cm9uZ0NyaXRlcmlvbjogJ1lvdSBzcG90dGVkIHRoZSByaWdodCBwYXJhZ3JhcGghIExvb2sgY2xvc2VseSBhdCB0aGUgZmluYWwgc2VudGVuY2Ugb2YgXHUwMEI2MSBcdTIwMTQgYW5ub3VuY2luZyBhIHRvcGljIGluc3RlYWQgb2YgbWFraW5nIGEgY2xhaW0gaXMgYSBUaGVzaXMgaXNzdWUuJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXNlLWV2aWRlbmNlJyxcbiAgICBzdHVkZW50TmFtZTogJ0Rldm9uIEJyb29rcycsXG4gICAgZ3JhZGU6ICdHcmFkZSAxMScsXG4gICAgZ2VucmU6ICdBcmd1bWVudGF0aXZlIEVzc2F5JyxcbiAgICB0aXRsZTogJ1JldGhpbmtpbmcgSG9tZXdvcmsgTG9hZCBpbiBIaWdoIFNjaG9vbCcsXG4gICAgcGFyYWdyYXBoczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3AxJyxcbiAgICAgICAgbGFiZWw6ICdcdTAwQjYxJyxcbiAgICAgICAgdGV4dDogJ0hpZ2ggc2Nob29scyBzaG91bGQgY2FwIG5pZ2h0bHkgaG9tZXdvcmsgYXQgbmluZXR5IG1pbnV0ZXMgYmVjYXVzZSBleGNlc3NpdmUgYWZ0ZXItc2Nob29sIGFzc2lnbm1lbnRzIGVyb2RlIHN0dWRlbnQgc2xlZXAgYW5kIGRpbWluaXNoIGxvbmctdGVybSBhY2FkZW1pYyByZXRlbnRpb24gcmF0aGVyIHRoYW4gcmVpbmZvcmNpbmcgbWFzdGVyeS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwMicsXG4gICAgICAgIGxhYmVsOiAnXHUwMEI2MicsXG4gICAgICAgIHRleHQ6ICdPdmVybG9hZGVkIGFzc2lnbm1lbnQgc2NoZWR1bGVzIGhhcm0gYWRvbGVzY2VudCBoZWFsdGggYWNyb3NzIGNvbXBldGl0aXZlIHNjaG9vbHMuIEEgU3RhbmZvcmQgc3R1ZHkgZm91bmQgdGhhdCA1NiBwZXJjZW50IG9mIGhpZ2ggc2Nob29sIHN0dWRlbnRzIGlkZW50aWZpZWQgaG9tZXdvcmsgYXMgdGhlaXIgcHJpbWFyeSBzb3VyY2Ugb2Ygc3RyZXNzLiBNZWFud2hpbGUsIG1hbnkgZGlzdHJpY3RzIGhhdmUgYWxzbyBzdGFydGVkIGV4cGVyaW1lbnRpbmcgd2l0aCBsYXRlciBtb3JuaW5nIGJlbGwgc2NoZWR1bGVzLicsXG4gICAgICAgIGZsYXdTZWdtZW50OiAnQSBTdGFuZm9yZCBzdHVkeSBmb3VuZCB0aGF0IDU2IHBlcmNlbnQgb2YgaGlnaCBzY2hvb2wgc3R1ZGVudHMgaWRlbnRpZmllZCBob21ld29yayBhcyB0aGVpciBwcmltYXJ5IHNvdXJjZSBvZiBzdHJlc3MuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDMnLFxuICAgICAgICBsYWJlbDogJ1x1MDBCNjMnLFxuICAgICAgICB0ZXh0OiAnV2hlbiBzY2hvb2xzIGluc3RlYWQgcHJpb3JpdGl6ZSB0YXJnZXRlZCwgdHdlbnR5LW1pbnV0ZSBwcmFjdGljZSBzZXRzLCB0ZWFjaGVycyBzdGlsbCByZWNlaXZlIHJlbGlhYmxlIGZvcm1hdGl2ZSBmZWVkYmFjayB3aGlsZSBzdHVkZW50cyByZXRhaW4gdGhlIHJlc3QgbmVlZGVkIHRvIGNvbnNvbGlkYXRlIG5ldyBjb25jZXB0cyBvdmVybmlnaHQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbml0aWFsUnVicmljOiB7XG4gICAgICB0aGVzaXM6IDMsXG4gICAgICBldmlkZW5jZTogMixcbiAgICAgIG9yZ2FuaXphdGlvbjogMyxcbiAgICAgIHN0eWxlOiAzLFxuICAgIH0sXG4gICAgZmxhd1BhcmFncmFwaElkOiAncDInLFxuICAgIGZsYXdDcml0ZXJpb246ICdldmlkZW5jZScsXG4gICAgY29ycmVjdE9wdGlvbklkOiAnb3B0LWV2aWRlbmNlLWZpeCcsXG4gICAgcGluTGFiZWw6ICdBZGQgTWlzc2luZyBXYXJyYW50JyxcbiAgICByZXZpc2VkUHJldmlldzogJ1x1MjAxQ0V4cGxhaW4gaG93IGNocm9uaWMgaG9tZXdvcmsgc3RyZXNzIGltcGFpcnMgc2xlZXAgYW5kIHdvcmtpbmcgbWVtb3J5LCBkaXJlY3RseSBsaW5raW5nIHRoZSA1NiUgc3RyZXNzIHN0YXRpc3RpYyB0byB5b3VyIGNsYWltIGFib3V0IGxvd2VyIHJldGVudGlvbi5cdTIwMUQnLFxuICAgIHN0YW1wZWRTdW1tYXJ5OiAnRXZpZGVuY2UganVtcGVkIGZyb20gQXBwcm9hY2hpbmcgKDIpIHRvIFByb2ZpY2llbnQgKDMpIGJ5IGFkZGluZyBhIGNsZWFyIHdhcnJhbnQgYnJpZGdpbmcgdGhlIFN0YW5mb3JkIHN0YXRpc3RpYyB0byB0aGUgdGhlc2lzLicsXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29wdC1ldmlkZW5jZS1maXgnLFxuICAgICAgICB0ZXh0OiAnXHUyMDFDQWRkIGEgMVx1MjAxMzIgc2VudGVuY2Ugd2FycmFudCByaWdodCBhZnRlciB0aGUgU3RhbmZvcmQgc3RhdGlzdGljIGV4cGxhaW5pbmcgaG93IGNocm9uaWMgaG9tZXdvcmsgc3RyZXNzIGRpc3J1cHRzIHNsZWVwIGFuZCB1bmRlcm1pbmVzIHJldGVudGlvbiwgcmF0aGVyIHRoYW4ganVtcGluZyB0byBiZWxsIHNjaGVkdWxlcy5cdTIwMUQnLFxuICAgICAgICBraW5kOiAnYWN0aW9uYWJsZScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1ldmlkZW5jZS12YWd1ZScsXG4gICAgICAgIHRleHQ6ICdcdTIwMUNHcmVhdCBxdW90ZSEgVHJ5IHRvIGV4cGxhaW4geW91ciBldmlkZW5jZSBhIGxpdHRsZSBiZXR0ZXIgYW5kIG1heWJlIGFkZCBvbmUgbW9yZSBmYWN0Llx1MjAxRCcsXG4gICAgICAgIGtpbmQ6ICd2YWd1ZScsXG4gICAgICAgIG1lbnRvck51ZGdlOiAnU2F5aW5nIFwiZXhwbGFpbiBpdCBhIGxpdHRsZSBiZXR0ZXJcIiBpcyB2YWd1ZS4gUG9pbnQgRGV2b24gdG8gdGhlIGV4YWN0IGxvZ2ljYWwgbGluayAod2FycmFudCkgbWlzc2luZyBiZXR3ZWVuIHRoZSBzdGF0aXN0aWMgYW5kIGhpcyB0aGVzaXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWV2aWRlbmNlLXN1cmZhY2UnLFxuICAgICAgICB0ZXh0OiAnXHUyMDFDU3BlbGwgb3V0IFx1MjAxOGZpZnR5LXNpeCBwZXJjZW50XHUyMDE5IGFzIHdvcmRzIHRvIG1hdGNoIHN0YW5kYXJkIE1MQSBzdHlsZSBndWlkZWxpbmVzLlx1MjAxRCcsXG4gICAgICAgIGtpbmQ6ICdzdXJmYWNlJyxcbiAgICAgICAgbWVudG9yTnVkZ2U6ICdOdW1iZXIgc3R5bGluZyBpcyBjb3NtZXRpYy4gVGhlIHJlYWwgZ2FwIGluIFx1MDBCNjIgaXMgdGhhdCB0aGUgc3RhdGlzdGljIGlzIGRyb3BwZWQgaW4gd2l0aG91dCBhIHdhcnJhbnQgZXhwbGFpbmluZyBob3cgaXQgcHJvdmVzIHRoZSBjbGFpbS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGhpbnRzOiB7XG4gICAgICB3cm9uZ1BhcmFncmFwaDoge1xuICAgICAgICBwMTogJ1x1MDBCNjEgYWN0dWFsbHkgc3RhdGVzIGEgc2hhcnAsIGFyZ3VhYmxlIHRoZXNpcyB3aXRoIGNsZWFyIHJlYXNvbmluZy4gQ2hlY2sgXHUwMEI2MiBcdTIwMTQgZG9lcyB0aGUgd3JpdGVyIGV4cGxhaW4gaG93IHRoZWlyIGV2aWRlbmNlIHByb3ZlcyB0aGF0IGNsYWltPycsXG4gICAgICAgIHAyOiAnJyxcbiAgICAgICAgcDM6ICdcdTAwQjYzIHByZXNlbnRzIGEgY2xlYXIgYWx0ZXJuYXRpdmUgc29sdXRpb24uIExvb2sgYmFjayBhdCBcdTAwQjYyOiBub3RpY2UgaG93IGEgc3RhdGlzdGljIGlzIGRyb3BwZWQgaW4gd2l0aG91dCBjb25uZWN0aW5nIGl0IHRvIHRoZSBhcmd1bWVudC4nLFxuICAgICAgfSxcbiAgICAgIHdyb25nQ3JpdGVyaW9uOiAnUmlnaHQgcGFyYWdyYXBoISBOb3RpY2UgdGhhdCBcdTAwQjYyIGNpdGVzIGEgc3Ryb25nIFN0YW5mb3JkIHN0dWR5IGJ1dCBuZXZlciBleHBsYWlucyBob3cgaXQgcHJvdmVzIHRoZSBjbGFpbSBcdTIwMTQgdGhhdCBtaXNzaW5nIHdhcnJhbnQgaXMgYW4gRXZpZGVuY2UgZmxhdy4nLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nhc2Utb3JnYW5pemF0aW9uJyxcbiAgICBzdHVkZW50TmFtZTogJ1ByaXlhIFBhdGVsJyxcbiAgICBncmFkZTogJ0dyYWRlIDknLFxuICAgIGdlbnJlOiAnTGl0ZXJhcnkgQW5hbHlzaXMnLFxuICAgIHRpdGxlOiAnSXNvbGF0aW9uIGluIE1hcnkgU2hlbGxleVx1MjAxOXMgRnJhbmtlbnN0ZWluJyxcbiAgICBwYXJhZ3JhcGhzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncDEnLFxuICAgICAgICBsYWJlbDogJ1x1MDBCNjEnLFxuICAgICAgICB0ZXh0OiAnSW4gRnJhbmtlbnN0ZWluLCBNYXJ5IFNoZWxsZXkgcmV2ZWFscyB0aGF0IHNvY2lhbCByZWplY3Rpb25cdTIwMTRub3QgaW5uYXRlIG1hbGljZVx1MjAxNHRyYW5zZm9ybXMgdGhlIGNyZWF0dXJlIGZyb20gYSBjdXJpb3VzIG9ic2VydmVyIGludG8gYSB2ZW5nZWZ1bCBvdXRjYXN0LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AyJyxcbiAgICAgICAgbGFiZWw6ICdcdTAwQjYyJyxcbiAgICAgICAgdGV4dDogJ0luaXRpYWxseSwgdGhlIGNyZWF0dXJlIHNlZWtzIHdhcm10aCBhbmQgbGFuZ3VhZ2UgYnkgcXVpZXRseSBvYnNlcnZpbmcgdGhlIERlIExhY2V5IGZhbWlseSBmcm9tIGFuIGFkam9pbmluZyBob3ZlbC4gSGlzIHNlY3JldCBnaWZ0cyBvZiBmaXJld29vZCBkZW1vbnN0cmF0ZSBhbiBpbnN0aW5jdCBmb3IgZW1wYXRoeSBsb25nIGJlZm9yZSBoZSBleHBlcmllbmNlcyBjcnVlbHR5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AzJyxcbiAgICAgICAgbGFiZWw6ICdcdTAwQjYzJyxcbiAgICAgICAgdGV4dDogJ1N3aXR6ZXJsYW5kIGhhcyBkcmFtYXRpYyBhbHBpbmUgZ2xhY2llcnMgdGhhdCBWaWN0b3JcdTIwMTlzIGZhbWlseSBhZG1pcmVkIGR1cmluZyBzdW1tZXIgYm9hdCB0cmlwcyBvbiBMYWtlIEdlbmV2YS4gQWZ0ZXIgRmVsaXggdmlvbGVudGx5IGRyaXZlcyB0aGUgY3JlYXR1cmUgZnJvbSB0aGUgY290dGFnZSwgdGhlIGNyZWF0dXJlIGRlY2xhcmVzLCBcdTIwMUNJIGFtIG1hbGljaW91cyBiZWNhdXNlIEkgYW0gbWlzZXJhYmxlLFx1MjAxRCBwcm92aW5nIHRoYXQgcmVqZWN0aW9uIGRpcmVjdGx5IHRyaWdnZXJzIGhpcyB0dXJuIHRvd2FyZCB2ZW5nZWFuY2UuJyxcbiAgICAgICAgZmxhd1NlZ21lbnQ6ICdTd2l0emVybGFuZCBoYXMgZHJhbWF0aWMgYWxwaW5lIGdsYWNpZXJzIHRoYXQgVmljdG9yXHUyMDE5cyBmYW1pbHkgYWRtaXJlZCBkdXJpbmcgc3VtbWVyIGJvYXQgdHJpcHMgb24gTGFrZSBHZW5ldmEuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbml0aWFsUnVicmljOiB7XG4gICAgICB0aGVzaXM6IDMsXG4gICAgICBldmlkZW5jZTogMyxcbiAgICAgIG9yZ2FuaXphdGlvbjogMixcbiAgICAgIHN0eWxlOiAzLFxuICAgIH0sXG4gICAgZmxhd1BhcmFncmFwaElkOiAncDMnLFxuICAgIGZsYXdDcml0ZXJpb246ICdvcmdhbml6YXRpb24nLFxuICAgIGNvcnJlY3RPcHRpb25JZDogJ29wdC1vcmctZml4JyxcbiAgICBwaW5MYWJlbDogJ1JlZm9jdXMgVG9waWMgU2VudGVuY2UnLFxuICAgIHJldmlzZWRQcmV2aWV3OiAnXHUyMDFDWWV0IHdoZW4gdGhlIERlIExhY2V5cyByZWNvaWwgaW4gdGVycm9yLCB0aGUgY3JlYXR1cmVcdTIwMTlzIGVtcGF0aHkgZnJhY3R1cmVzIGludG8gYml0dGVybmVzc1x1MjAxNG1hcmtpbmcgdGhlIHR1cm5pbmcgcG9pbnQgb2YgaGlzIGlzb2xhdGlvbi5cdTIwMUQnLFxuICAgIHN0YW1wZWRTdW1tYXJ5OiAnT3JnYW5pemF0aW9uIGp1bXBlZCBmcm9tIEFwcHJvYWNoaW5nICgyKSB0byBQcm9maWNpZW50ICgzKSBieSByZXBsYWNpbmcgYSBkcmlmdGluZyBzY2VuZXJ5IHRhbmdlbnQgd2l0aCBhIHRoZXNpcy1saW5rZWQgdG9waWMgc2VudGVuY2UuJyxcbiAgICBvcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LW9yZy1zdXJmYWNlJyxcbiAgICAgICAgdGV4dDogJ1x1MjAxQ1B1dCB0aGUgYm9vayB0aXRsZSBpbiBpdGFsaWNzIGFuZCBkb3VibGUtY2hlY2sgdGhlIGNvbW1hIGJlZm9yZSB0aGUgcXVvdGF0aW9uIG1hcmsuXHUyMDFEJyxcbiAgICAgICAga2luZDogJ3N1cmZhY2UnLFxuICAgICAgICBtZW50b3JOdWRnZTogJ0l0YWxpY3MgYW5kIHB1bmN0dWF0aW9uIGFyZSBzdXJmYWNlIGVkaXRzLiBMb29rIGF0IGhvdyBcdTAwQjYzIG9wZW5zIFx1MjAxNCB0aGF0IGZpcnN0IHNlbnRlbmNlIGRyaWZ0cyBjb21wbGV0ZWx5IG9mZiB0aGUgcGFyYWdyYXBoXHUyMDE5cyBmb2N1cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtb3JnLXZhZ3VlJyxcbiAgICAgICAgdGV4dDogJ1x1MjAxQ0dvb2QgYW5hbHlzaXMhIFRoZSBmbG93IGZlZWxzIGEgbGl0dGxlIGJ1bXB5IGhlcmUsIHNvIHRyeSB0byBtYWtlIGl0IHRyYW5zaXRpb24gYmV0dGVyLlx1MjAxRCcsXG4gICAgICAgIGtpbmQ6ICd2YWd1ZScsXG4gICAgICAgIG1lbnRvck51ZGdlOiAnU2F5aW5nIFwidGhlIGZsb3cgZmVlbHMgYnVtcHlcIiBsZWF2ZXMgUHJpeWEgZ3Vlc3NpbmcuIEdpdmUgaGVyIGEgY29uY3JldGUgaW5zdHJ1Y3Rpb24gdG8gcmVwbGFjZSB0aGUgZHJpZnRpbmcgb3BlbmluZyBzZW50ZW5jZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtb3JnLWZpeCcsXG4gICAgICAgIHRleHQ6ICdcdTIwMUNSZXBsYWNlIHRoZSBvcGVuaW5nIHNlbnRlbmNlIGFib3V0IFN3aXNzIGdsYWNpZXJzIHdpdGggYSB0b3BpYyBzZW50ZW5jZSBjb25uZWN0aW5nIHRoZSBEZSBMYWNleXNcdTIwMTkgcmVqZWN0aW9uIGRpcmVjdGx5IHRvIHRoZSBjcmVhdHVyZVx1MjAxOXMgc2hpZnQgdG93YXJkIHZlbmdlYW5jZS5cdTIwMUQnLFxuICAgICAgICBraW5kOiAnYWN0aW9uYWJsZScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaGludHM6IHtcbiAgICAgIHdyb25nUGFyYWdyYXBoOiB7XG4gICAgICAgIHAxOiAnXHUwMEI2MSBzZXRzIHVwIGEgY2xlYXIgbGl0ZXJhcnkgdGhlc2lzLiBMb29rIGF0IFx1MDBCNjMgXHUyMDE0IGRvZXMgaXRzIG9wZW5pbmcgc2VudGVuY2UgYWN0dWFsbHkgaW50cm9kdWNlIHdoYXQgdGhhdCBwYXJhZ3JhcGggYXJndWVzPycsXG4gICAgICAgIHAyOiAnXHUwMEI2MiBzdGF5cyB0aWdodGx5IGZvY3VzZWQgb24gdGhlIGNyZWF0dXJlXHUyMDE5cyBlYXJseSBlbXBhdGh5LiBDaGVjayBcdTAwQjYzOiBub3RpY2UgYW4gYWJydXB0IGRldG91ciByaWdodCBhdCB0aGUgc3RhcnQuJyxcbiAgICAgICAgcDM6ICcnLFxuICAgICAgfSxcbiAgICAgIHdyb25nQ3JpdGVyaW9uOiAnU3BvdC1vbiBwYXJhZ3JhcGghIFRoZSBvcGVuaW5nIHNlbnRlbmNlIG9mIFx1MDBCNjMgZHJpZnRzIGludG8gYSByYW5kb20gc2V0dGluZyB0YW5nZW50IGluc3RlYWQgb2YgYW5jaG9yaW5nIHRoZSBwYXJhZ3JhcGggXHUyMDE0IHRoYXQgaXMgYW4gT3JnYW5pemF0aW9uIGlzc3VlLicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FzZS1zdHlsZScsXG4gICAgc3R1ZGVudE5hbWU6ICdNYXRlbyBDcnV6JyxcbiAgICBncmFkZTogJ0dyYWRlIDEyJyxcbiAgICBnZW5yZTogJ1N5bnRoZXNpcyBFc3NheScsXG4gICAgdGl0bGU6ICdBbGdvcml0aG1pYyBGZWVkcyBhbmQgQ2l2aWMgRGlzY291cnNlJyxcbiAgICBwYXJhZ3JhcGhzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncDEnLFxuICAgICAgICBsYWJlbDogJ1x1MDBCNjEnLFxuICAgICAgICB0ZXh0OiAnRW5nYWdlbWVudC1yYW5rZWQgc29jaWFsIGZlZWRzIGZyYWN0dXJlIGNpdmljIGRpYWxvZ3VlIGJ5IHJld2FyZGluZyBtb3JhbCBvdXRyYWdlIG92ZXIgZGVsaWJlcmF0aXZlIGV4Y2hhbmdlLCB0dXJuaW5nIHB1YmxpYyBmb3J1bXMgaW50byBzZWxmLXJlaW5mb3JjaW5nIGVjaG8gY2hhbWJlcnMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDInLFxuICAgICAgICBsYWJlbDogJ1x1MDBCNjInLFxuICAgICAgICB0ZXh0OiAnRW1waXJpY2FsIGF1ZGl0cyBvZiByZWNvbW1lbmRhdGlvbiBlbmdpbmVzIGNvbmZpcm0gdGhhdCBwb3N0cyBjb250YWluaW5nIGhpZ2gtYXJvdXNhbCBhbmdlciB0cmF2ZWwgbmVhcmx5IHR3aWNlIGFzIGZhciBhcyBudWFuY2VkIHBvbGljeSBzdW1tYXJpZXMuIENvbnNlcXVlbnRseSwgbW9kZXJhdGUgdm9pY2VzIGxvc2UgYWxnb3JpdGhtaWMgdmlzaWJpbGl0eSBiZWZvcmUgY291bnRlcnZhaWxpbmcgY29udGV4dCBjYW4gc3VyZmFjZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwMycsXG4gICAgICAgIGxhYmVsOiAnXHUwMEI2MycsXG4gICAgICAgIHRleHQ6ICdTbyBiYXNpY2FsbHksIHRlY2ggY29tcGFuaWVzIGFyZSB0b3RhbGx5IG1lc3Npbmcgd2l0aCBvdXIgYnJhaW5zIGFuZCBzdHVmZiBqdXN0IHRvIGtlZXAgZXllYmFsbHMgZ2x1ZWQgdG8gc2NyZWVucywgd2hpY2ggaXMgc3VwZXIgYmFkIGZvciBkZW1vY3JhY3kuIE1hbmRhdGluZyBjaHJvbm9sb2dpY2FsIGZlZWQgZGVmYXVsdHMgd291bGQgcmVzdG9yZSB1c2VyIGFnZW5jeSB3aXRob3V0IGNlbnNvcmluZyBsYXdmdWwgc3BlZWNoLicsXG4gICAgICAgIGZsYXdTZWdtZW50OiAnU28gYmFzaWNhbGx5LCB0ZWNoIGNvbXBhbmllcyBhcmUgdG90YWxseSBtZXNzaW5nIHdpdGggb3VyIGJyYWlucyBhbmQgc3R1ZmYganVzdCB0byBrZWVwIGV5ZWJhbGxzIGdsdWVkIHRvIHNjcmVlbnMsIHdoaWNoIGlzIHN1cGVyIGJhZCBmb3IgZGVtb2NyYWN5LicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaW5pdGlhbFJ1YnJpYzoge1xuICAgICAgdGhlc2lzOiA0LFxuICAgICAgZXZpZGVuY2U6IDMsXG4gICAgICBvcmdhbml6YXRpb246IDMsXG4gICAgICBzdHlsZTogMixcbiAgICB9LFxuICAgIGZsYXdQYXJhZ3JhcGhJZDogJ3AzJyxcbiAgICBmbGF3Q3JpdGVyaW9uOiAnc3R5bGUnLFxuICAgIGNvcnJlY3RPcHRpb25JZDogJ29wdC1zdHlsZS1maXgnLFxuICAgIHBpbkxhYmVsOiAnRWxldmF0ZSBBY2FkZW1pYyBWb2ljZScsXG4gICAgcmV2aXNlZFByZXZpZXc6ICdcdTIwMUNCeSBtb25ldGl6aW5nIHByb2xvbmdlZCBhdHRlbnRpb24sIHBsYXRmb3JtIGluY2VudGl2ZXMgc3lzdGVtYXRpY2FsbHkgYW1wbGlmeSBwb2xhcml6YXRpb24gYW5kIGVyb2RlIGRlbW9jcmF0aWMgZGVsaWJlcmF0aW9uLlx1MjAxRCcsXG4gICAgc3RhbXBlZFN1bW1hcnk6ICdTdHlsZSBqdW1wZWQgZnJvbSBBcHByb2FjaGluZyAoMikgdG8gUHJvZmljaWVudCAoMykgYnkgcmVwbGFjaW5nIGNhc3VhbCBmaWxsZXIgd2l0aCBwcmVjaXNlLCBmb3JtYWwgYW5hbHl0aWNhbCBkaWN0aW9uLicsXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29wdC1zdHlsZS12YWd1ZScsXG4gICAgICAgIHRleHQ6ICdcdTIwMUNSZWFsbHkgc3Ryb25nIGVzc2F5ISBKdXN0IG1ha2UgdGhlIGxhc3QgcGFyYWdyYXBoIHNvdW5kIGEgYml0IG1vcmUgcHJvZmVzc2lvbmFsIGFuZCBwb2xpc2hlZC5cdTIwMUQnLFxuICAgICAgICBraW5kOiAndmFndWUnLFxuICAgICAgICBtZW50b3JOdWRnZTogJ1x1MjAxQ1NvdW5kIG1vcmUgcHJvZmVzc2lvbmFsXHUyMDFEIGlzIHRvbyBnZW5lcmFsLiBQaW5wb2ludCB0aGUgZXhhY3QgaW5mb3JtYWwgcGhyYXNlcyBpbiBcdTAwQjYzIGFuZCBzaG93IE1hdGVvIHdoYXQgcHJlY2lzZSBhY2FkZW1pYyBkaWN0aW9uIGxvb2tzIGxpa2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LXN0eWxlLWZpeCcsXG4gICAgICAgIHRleHQ6ICdcdTIwMUNSZXZpc2UgdGhlIGluZm9ybWFsIGZpbGxlciAoXHUyMDE4YmFzaWNhbGx5XHUyMDI2IG1lc3Npbmcgd2l0aCBvdXIgYnJhaW5zIGFuZCBzdHVmZlx1MjAyNiBzdXBlciBiYWRcdTIwMTkpIGludG8gcHJlY2lzZSBhY2FkZW1pYyBsYW5ndWFnZSBleHBsYWluaW5nIGhvdyBhdHRlbnRpb24tZHJpdmVuIGluY2VudGl2ZXMgZXJvZGUgZGVtb2NyYXRpYyBkZWxpYmVyYXRpb24uXHUyMDFEJyxcbiAgICAgICAga2luZDogJ2FjdGlvbmFibGUnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtc3R5bGUtc3VyZmFjZScsXG4gICAgICAgIHRleHQ6ICdcdTIwMUNTcGxpdCBcdTAwQjYzIGludG8gdHdvIHNob3J0ZXIgcGFyYWdyYXBocyBzbyB0aGUgY29uY2x1c2lvbiBsb29rcyB2aXN1YWxseSBiYWxhbmNlZCBvbiB0aGUgcGFnZS5cdTIwMUQnLFxuICAgICAgICBraW5kOiAnc3VyZmFjZScsXG4gICAgICAgIG1lbnRvck51ZGdlOiAnUGFyYWdyYXBoIGxlbmd0aCBpc25cdTIwMTl0IHRoZSBjb3JlIGZsYXcgaGVyZS4gUmVhZCB0aGUgZmlyc3Qgc2VudGVuY2Ugb2YgXHUwMEI2MyBhbG91ZCBcdTIwMTQgaXRzIHNsYW5neSByZWdpc3RlciBjbGFzaGVzIHNoYXJwbHkgd2l0aCB0aGUgcmVzdCBvZiB0aGUgZXNzYXkuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBoaW50czoge1xuICAgICAgd3JvbmdQYXJhZ3JhcGg6IHtcbiAgICAgICAgcDE6ICdcdTAwQjYxIGFscmVhZHkgZXN0YWJsaXNoZXMgYW4gZXhlbXBsYXJ5LCBhdXRob3JpdGF0aXZlIHRoZXNpcy4gQ2hlY2sgXHUwMEI2MyBcdTIwMTQgbm90aWNlIGEgc3VkZGVuIHNoaWZ0IGluIHRvbmUgYW5kIHdvcmQgY2hvaWNlLicsXG4gICAgICAgIHAyOiAnXHUwMEI2MiB1c2VzIGNyaXNwIGFjYWRlbWljIGRpY3Rpb24gYW5kIGNsZWFyIGNhdXNlLWFuZC1lZmZlY3QgcmVhc29uaW5nLiBSZWFkIFx1MDBCNjMgY2FyZWZ1bGx5IGZvciBhIGphcnJpbmcgZHJvcCBpbiBmb3JtYWwgdm9pY2UuJyxcbiAgICAgICAgcDM6ICcnLFxuICAgICAgfSxcbiAgICAgIHdyb25nQ3JpdGVyaW9uOiAnUmlnaHQgcGFyYWdyYXBoISBUaGUgc3VkZGVuIGRyb3AgaW50byBjYXN1YWwgc2xhbmcgKFwiYmFzaWNhbGx5XHUyMDI2IG1lc3Npbmcgd2l0aCBvdXIgYnJhaW5zIGFuZCBzdHVmZlwiKSBicmVha3MgZm9ybWFsIGFjYWRlbWljIHJlZ2lzdGVyIFx1MjAxNCB0aGF0IGlzIGEgU3R5bGUgZmxhdy4nLFxuICAgIH0sXG4gIH0sXG5dO1xuIiwgImludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTdGVhbVdpc3Age1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgZHJpZnQ6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFya2xlUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBhZ2U6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICByb3RhdGlvbjogbnVtYmVyO1xuICB2Um90OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBJbmtSaW5nIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRGVza0NhbnZhcyB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIHByaXZhdGUgZGVza0ltZyA9IG5ldyBJbWFnZSgpO1xuICBwcml2YXRlIG11Z0ltZyA9IG5ldyBJbWFnZSgpO1xuICBwcml2YXRlIHBlbkltZyA9IG5ldyBJbWFnZSgpO1xuICBwcml2YXRlIGRlc2tMb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdWdMb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwZW5Mb2FkZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIGR1c3RNb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHN0ZWFtV2lzcHM6IFN0ZWFtV2lzcFtdID0gW107XG4gIHByaXZhdGUgc3BhcmtsZXM6IFNwYXJrbGVQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgaW5rUmluZ3M6IElua1JpbmdbXSA9IFtdO1xuICBwcml2YXRlIHN0ZWFtVGltZXIgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjb250ZXh0ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjb250ZXh0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNvbnRleHQgZm9yIGRlc2sgY2FudmFzJyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY29udGV4dDtcblxuICAgIHRoaXMuZGVza0ltZy5vbmxvYWQgPSAoKSA9PiB7IHRoaXMuZGVza0xvYWRlZCA9IHRydWU7IH07XG4gICAgdGhpcy5kZXNrSW1nLnNyYyA9ICdhc3NldHMvYmFja2dyb3VuZHMvZGVza19iZy5wbmcnO1xuXG4gICAgdGhpcy5tdWdJbWcub25sb2FkID0gKCkgPT4geyB0aGlzLm11Z0xvYWRlZCA9IHRydWU7IH07XG4gICAgdGhpcy5tdWdJbWcuc3JjID0gJ2Fzc2V0cy9zcHJpdGVzL2NvZmZlZV9tdWcucG5nJztcblxuICAgIHRoaXMucGVuSW1nLm9ubG9hZCA9ICgpID0+IHsgdGhpcy5wZW5Mb2FkZWQgPSB0cnVlOyB9O1xuICAgIHRoaXMucGVuSW1nLnNyYyA9ICdhc3NldHMvc3ByaXRlcy9mb3VudGFpbl9wZW4ucG5nJztcblxuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5pbml0RHVzdE1vdGVzKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogZHByKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0RHVzdE1vdGVzKCk6IHZvaWQge1xuICAgIHRoaXMuZHVzdE1vdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICB0aGlzLmR1c3RNb3Rlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHRoaXMud2lkdGgsXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiB0aGlzLmhlaWdodCxcbiAgICAgICAgdng6IDQgKyBNYXRoLnJhbmRvbSgpICogOCxcbiAgICAgICAgdnk6IC0yICsgTWF0aC5yYW5kb20oKSAqIDYsXG4gICAgICAgIHI6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIGFscGhhOiAwLjE2ICsgTWF0aC5yYW5kb20oKSAqIDAuMjgsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclN0YW1wRWZmZWN0KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5pbmtSaW5ncy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgYWdlOiAwLFxuICAgICAgbGlmZTogMC41NSxcbiAgICAgIG1heFJhZGl1czogOTYsXG4gICAgfSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gMTQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM7XG4gICAgICBjb25zdCBzcGVlZCA9IDU1ICsgTWF0aC5yYW5kb20oKSAqIDkwO1xuICAgICAgdGhpcy5zcGFya2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHNpemU6IDMgKyBNYXRoLnJhbmRvbSgpICogMy41LFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAnIzlhMjAyNicgOiAnI2Q0OTQyYScsXG4gICAgICAgIGFnZTogMCxcbiAgICAgICAgbGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICByb3RhdGlvbjogTWF0aC5yYW5kb20oKSAqIE1hdGguUEksXG4gICAgICAgIHZSb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDYsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckdvbGRTdGFyQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb2xvcnMgPSBbJyNmZmQ4NWMnLCAnI2Y1YjgyZScsICcjZmZmNGMyJywgJyM1Y2EzNzcnXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BlZWQgPSA2MCArIE1hdGgucmFuZG9tKCkgKiAxNDU7XG4gICAgICB0aGlzLnNwYXJrbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDM1LFxuICAgICAgICBzaXplOiA0ICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgIGNvbG9yOiBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdLFxuICAgICAgICBhZ2U6IDAsXG4gICAgICAgIGxpZmU6IDAuOCArIE1hdGgucmFuZG9tKCkgKiAwLjUsXG4gICAgICAgIHJvdGF0aW9uOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSxcbiAgICAgICAgdlJvdDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjEpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBjbGFtcGVkO1xuXG4gICAgLy8gVXBkYXRlIGZsb2F0aW5nIGR1c3QgbW90ZXMgaW4gbGFtcGxpZ2h0XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdE1vdGVzKSB7XG4gICAgICBtLnggKz0gbS52eCAqIGNsYW1wZWQ7XG4gICAgICBtLnkgKz0gKG0udnkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjkgKyBtLnBoYXNlKSAqIDQpICogY2xhbXBlZDtcbiAgICAgIGlmIChtLnggPiB0aGlzLndpZHRoICsgMTIpIG0ueCA9IC0xMjtcbiAgICAgIGlmIChtLnkgPiB0aGlzLmhlaWdodCArIDEyKSBtLnkgPSAtMTI7XG4gICAgICBpZiAobS55IDwgLTEyKSBtLnkgPSB0aGlzLmhlaWdodCArIDEyO1xuICAgIH1cblxuICAgIC8vIFNwYXduIGdlbnRsZSBjb2ZmZWUgc3RlYW0gd2lzcHMgbmVhciB0b3AtcmlnaHQgbXVnXG4gICAgdGhpcy5zdGVhbVRpbWVyICs9IGNsYW1wZWQ7XG4gICAgaWYgKHRoaXMuc3RlYW1UaW1lciA+PSAwLjQyKSB7XG4gICAgICB0aGlzLnN0ZWFtVGltZXIgPSAwO1xuICAgICAgY29uc3QgbXVnWCA9IHRoaXMud2lkdGggLSA1MjtcbiAgICAgIGNvbnN0IG11Z1kgPSBNYXRoLm1pbigxMTgsIHRoaXMuaGVpZ2h0ICogMC4yMik7XG4gICAgICB0aGlzLnN0ZWFtV2lzcHMucHVzaCh7XG4gICAgICAgIHg6IG11Z1ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgeTogbXVnWSAtIDYsXG4gICAgICAgIGFnZTogMCxcbiAgICAgICAgbGlmZTogMi42LFxuICAgICAgICBkcmlmdDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTYsXG4gICAgICAgIHJhZGl1czogMTAgKyBNYXRoLnJhbmRvbSgpICogMTAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zdGVhbVdpc3BzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCB3ID0gdGhpcy5zdGVhbVdpc3BzW2ldO1xuICAgICAgdy5hZ2UgKz0gY2xhbXBlZDtcbiAgICAgIHcueSAtPSAxOCAqIGNsYW1wZWQ7XG4gICAgICB3LnggKz0gTWF0aC5zaW4ody5hZ2UgKiAyLjIpICogOCAqIGNsYW1wZWQgKyB3LmRyaWZ0ICogMC4yNSAqIGNsYW1wZWQ7XG4gICAgICB3LnJhZGl1cyArPSA2ICogY2xhbXBlZDtcbiAgICAgIGlmICh3LmFnZSA+PSB3LmxpZmUpIHtcbiAgICAgICAgdGhpcy5zdGVhbVdpc3BzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgaW5rIHJpbmdzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuaW5rUmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLmlua1JpbmdzW2ldO1xuICAgICAgci5hZ2UgKz0gY2xhbXBlZDtcbiAgICAgIGlmIChyLmFnZSA+PSByLmxpZmUpIHtcbiAgICAgICAgdGhpcy5pbmtSaW5ncy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHNwYXJrbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNwYXJrbGVzW2ldO1xuICAgICAgcC5hZ2UgKz0gY2xhbXBlZDtcbiAgICAgIHAueCArPSBwLnZ4ICogY2xhbXBlZDtcbiAgICAgIHAueSArPSBwLnZ5ICogY2xhbXBlZDtcbiAgICAgIHAudnkgKz0gMTIwICogY2xhbXBlZDtcbiAgICAgIHAudnggKj0gMC45ODU7XG4gICAgICBwLnJvdGF0aW9uICs9IHAudlJvdCAqIGNsYW1wZWQ7XG4gICAgICBpZiAocC5hZ2UgPj0gcC5saWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgLy8gMS4gRGVzayB3YWxudXQgd29vZCBiYWNrZHJvcCAoY292ZXItZml0KVxuICAgIGlmICh0aGlzLmRlc2tMb2FkZWQpIHtcbiAgICAgIGNvbnN0IGltZ1JhdGlvID0gdGhpcy5kZXNrSW1nLndpZHRoIC8gdGhpcy5kZXNrSW1nLmhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdSYXRpbyA9IHcgLyBoO1xuICAgICAgbGV0IGRyYXdXID0gdztcbiAgICAgIGxldCBkcmF3SCA9IGg7XG4gICAgICBsZXQgb3ggPSAwO1xuICAgICAgbGV0IG95ID0gMDtcbiAgICAgIGlmICh2aWV3UmF0aW8gPiBpbWdSYXRpbykge1xuICAgICAgICBkcmF3VyA9IHc7XG4gICAgICAgIGRyYXdIID0gdyAvIGltZ1JhdGlvO1xuICAgICAgICBveSA9IChoIC0gZHJhd0gpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd0ggPSBoO1xuICAgICAgICBkcmF3VyA9IGggKiBpbWdSYXRpbztcbiAgICAgICAgb3ggPSAodyAtIGRyYXdXKSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5kZXNrSW1nLCBveCwgb3ksIGRyYXdXLCBkcmF3SCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgdywgaCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzZhNDIyOCcpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMyYzFiMTInKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIDIuIENvenkgZGVzayBjb3JuZXIgcHJvcHMgKGNvZmZlZSBtdWcgdG9wLXJpZ2h0LCBmb3VudGFpbiBwZW4gYm90dG9tLWxlZnQpXG4gICAgY29uc3QgcHJvcFNjYWxlID0gTWF0aC5taW4oMSwgTWF0aC5tYXgoMC42MiwgdyAvIDEyODApKTtcbiAgICBpZiAodGhpcy5tdWdMb2FkZWQgJiYgdyA+IDY0MCkge1xuICAgICAgY29uc3QgbXVnU2l6ZSA9IDExMiAqIHByb3BTY2FsZTtcbiAgICAgIGNvbnN0IG14ID0gdyAtIG11Z1NpemUgKiAwLjg4O1xuICAgICAgY29uc3QgbXkgPSBNYXRoLm1pbig3MiwgaCAqIDAuMTQpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDE1LCA3LCAzLCAwLjQ1KSc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDE2O1xuICAgICAgY3R4LnNoYWRvd09mZnNldFggPSA0O1xuICAgICAgY3R4LnNoYWRvd09mZnNldFkgPSA2O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLm11Z0ltZywgbXgsIG15LCBtdWdTaXplLCBtdWdTaXplKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGVuTG9hZGVkICYmIHcgPiA3MjApIHtcbiAgICAgIGNvbnN0IHBlblNpemUgPSAxMjggKiBwcm9wU2NhbGU7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMTUsIDcsIDMsIDAuNDIpJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgICBjdHguc2hhZG93T2Zmc2V0WCA9IDM7XG4gICAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDU7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMucGVuSW1nLCA4LCBoIC0gcGVuU2l6ZSAtIDgsIHBlblNpemUsIHBlblNpemUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyAzLiBTb2Z0IGJyZWF0aGluZyBhbWJlciBkZXNrLWxhbXAgZ2xvdyBmcm9tIHRvcC1sZWZ0XG4gICAgY29uc3QgbGFtcFB1bHNlID0gMC4xNiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuODUpICogMC4wMjU7XG4gICAgY29uc3QgbGFtcEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuMDgsIGggKiAwLjA2LCAyMCwgdyAqIDAuMTYsIGggKiAwLjE2LCBNYXRoLm1heCh3LCBoKSAqIDAuNzIpO1xuICAgIGxhbXBHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDIyNCwgMTUyLCAke2xhbXBQdWxzZSArIDAuMTJ9KWApO1xuICAgIGxhbXBHcmFkLmFkZENvbG9yU3RvcCgwLjQ1LCBgcmdiYSgyNDAsIDE4MiwgOTIsICR7bGFtcFB1bHNlICogMC41NX0pYCk7XG4gICAgbGFtcEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDMwLCAxNiwgOCwgMC4yMiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbGFtcEdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gNC4gUmlzaW5nIGNvZmZlZSBzdGVhbSB3aXNwc1xuICAgIGlmICh3ID4gNjQwKSB7XG4gICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGVhbVdpc3BzKSB7XG4gICAgICAgIGNvbnN0IHQgPSBzLmFnZSAvIHMubGlmZTtcbiAgICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiAwLjE2O1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCAyNDgsIDIzNiwgJHthbHBoYS50b0ZpeGVkKDMpfSlgO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocy54LCBzLnksIHMucmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gRmxvYXRpbmcgd2FybSBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdE1vdGVzKSB7XG4gICAgICBjb25zdCB0d2lua2xlID0gMC42NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjggKyBtLnBoYXNlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDIzMiwgMTc1LCAkeyhtLmFscGhhICogdHdpbmtsZSkudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobS54LCBtLnksIG0uciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyA2LiBJbmsgc3RhbXAgc2hvY2t3YXZlIHJpbmdzXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMuaW5rUmluZ3MpIHtcbiAgICAgIGNvbnN0IHQgPSByLmFnZSAvIHIubGlmZTtcbiAgICAgIGNvbnN0IHJhZGl1cyA9IDE0ICsgci5tYXhSYWRpdXMgKiAoMSAtICgxIC0gdCkgKiAoMSAtIHQpKTtcbiAgICAgIGNvbnN0IGFscGhhID0gKDEgLSB0KSAqIDAuNjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgxNTQsIDMyLCAzOCwgJHthbHBoYS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQgKiAoMSAtIHQpICsgMTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoci54LCByLnksIHJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIDcuIENlbGVicmF0aW9uIHNwYXJrbGVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc3BhcmtsZXMpIHtcbiAgICAgIGNvbnN0IHQgPSBwLmFnZSAvIHAubGlmZTtcbiAgICAgIGNvbnN0IGFscGhhID0gMSAtIHQ7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICBjdHgucm90YXRlKHAucm90YXRpb24pO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgYWxwaGEpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAvLyA0LXBvaW50IGRpYW1vbmQgc3RhclxuICAgICAgY29uc3QgcyA9IHAuc2l6ZSAqICgxIC0gdCAqIDAuMzUpO1xuICAgICAgY3R4Lm1vdmVUbygwLCAtcyk7XG4gICAgICBjdHgubGluZVRvKHMgKiAwLjQ1LCAtcyAqIDAuNDUpO1xuICAgICAgY3R4LmxpbmVUbyhzLCAwKTtcbiAgICAgIGN0eC5saW5lVG8ocyAqIDAuNDUsIHMgKiAwLjQ1KTtcbiAgICAgIGN0eC5saW5lVG8oMCwgcyk7XG4gICAgICBjdHgubGluZVRvKC1zICogMC40NSwgcyAqIDAuNDUpO1xuICAgICAgY3R4LmxpbmVUbygtcywgMCk7XG4gICAgICBjdHgubGluZVRvKC1zICogMC40NSwgLXMgKiAwLjQ1KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBDbGluaWNBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQkFORF9MQUJFTFMsIENSSVRFUklPTl9MQUJFTFMsIERSQUZUX0NBU0VTIH0gZnJvbSAnLi9jYXNlcyc7XG5pbXBvcnQgeyBEZXNrQ2FudmFzIH0gZnJvbSAnLi9kZXNrQ2FudmFzJztcbmltcG9ydCB0eXBlIHtcbiAgQ2FzZVJlc3VsdCxcbiAgQ2xpbmljU2NyZWVuLFxuICBEcmFmdENhc2UsXG4gIERyYWZ0UGhhc2UsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBQYXJhZ3JhcGhJZCxcbiAgUGVyc2lzdGVkUmVjb3JkLFxuICBSdWJyaWNDcml0ZXJpb24sXG4gIFJ1YnJpY1Njb3Jlcyxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfUkVDT1JEOiBQZXJzaXN0ZWRSZWNvcmQgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJlc3RTY29yZTogMCxcbiAgc2Vzc2lvbnNDb21wbGV0ZWQ6IDAsXG4gIGJlc3RBY2N1cmFjeTogMCxcbn07XG5cbmNvbnN0IENSSVRFUklBX09SREVSOiBSdWJyaWNDcml0ZXJpb25bXSA9IFsndGhlc2lzJywgJ2V2aWRlbmNlJywgJ29yZ2FuaXphdGlvbicsICdzdHlsZSddO1xuXG5mdW5jdGlvbiBnZXRFbDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpOiBUIHtcbiAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyByZXF1aXJlZCBET00gZWxlbWVudCAjJHtpZH1gKTtcbiAgcmV0dXJuIGVsIGFzIFQ7XG59XG5cbmNsYXNzIENyaXRpcXVlQ2xpbmljR2FtZSB7XG4gIHByaXZhdGUgZGVzazogRGVza0NhbnZhcztcbiAgcHJpdmF0ZSBhdWRpbzogQ2xpbmljQXVkaW87XG5cbiAgcHJpdmF0ZSBzY3JlZW46IENsaW5pY1NjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgY2FzZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBwaGFzZTogRHJhZnRQaGFzZSA9ICdkaWFnbm9zZSc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHN0YXJzRWFybmVkID0gMDtcbiAgcHJpdmF0ZSBhdHRlbXB0c1RoaXNDYXNlID0gMDtcbiAgcHJpdmF0ZSBzZWxlY3RlZFBhcmFncmFwaDogUGFyYWdyYXBoSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3RlZENyaXRlcmlvbjogUnVicmljQ3JpdGVyaW9uIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRPcHRpb25JZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcnVicmljOiBSdWJyaWNTY29yZXMgPSB7IHRoZXNpczogMiwgZXZpZGVuY2U6IDMsIG9yZ2FuaXphdGlvbjogMywgc3R5bGU6IDMgfTtcbiAgcHJpdmF0ZSB1cGdyYWRlZENyaXRlcmlvbjogUnVicmljQ3JpdGVyaW9uIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcmVzdWx0czogQ2FzZVJlc3VsdFtdID0gW107XG4gIHByaXZhdGUgcmVjb3JkOiBQZXJzaXN0ZWRSZWNvcmQgPSB7IC4uLkRFRkFVTFRfUkVDT1JEIH07XG5cbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0VGltZSA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuXG4gIC8vIFN0YW1wIGRyYWcgc3RhdGVcbiAgcHJpdmF0ZSBkcmFnZ2luZ1N0YW1wID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhbXBBcm1lZCA9IGZhbHNlO1xuICBwcml2YXRlIGFjdGl2ZVBvaW50ZXJJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcG9pbnRlclggPSA2NDA7XG4gIHByaXZhdGUgcG9pbnRlclkgPSAzNjA7XG5cbiAgLy8gRE9NIFJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBodWRCYXIgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ2h1ZC1iYXInKTtcbiAgcHJpdmF0ZSBodWRDYXNlQ291bnRlciA9IGdldEVsPEhUTUxFbGVtZW50PignaHVkLWNhc2UtY291bnRlcicpO1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdodWQtc2NvcmUnKTtcbiAgcHJpdmF0ZSBodWRTdGFycyA9IGdldEVsPEhUTUxFbGVtZW50PignaHVkLXN0YXJzJyk7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGdldEVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcbiAgcHJpdmF0ZSBtdXRlSWNvbiA9IGdldEVsPEhUTUxFbGVtZW50PignbXV0ZS1pY29uJyk7XG5cbiAgcHJpdmF0ZSB0aXRsZVNjcmVlbiA9IGdldEVsPEhUTUxFbGVtZW50PigndGl0bGUtc2NyZWVuJyk7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBnZXRFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFydCcpO1xuICBwcml2YXRlIHRpdGxlQmVzdFJlY29yZCA9IGdldEVsPEhUTUxFbGVtZW50PigndGl0bGUtYmVzdC1yZWNvcmQnKTtcblxuICBwcml2YXRlIHdvcmtzcGFjZSA9IGdldEVsPEhUTUxFbGVtZW50Pignd29ya3NwYWNlJyk7XG4gIHByaXZhdGUgZXNzYXlQYXBlciA9IGdldEVsPEhUTUxFbGVtZW50PignZXNzYXktcGFwZXInKTtcbiAgcHJpdmF0ZSBkcmFmdFN0dWRlbnQgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ2RyYWZ0LXN0dWRlbnQnKTtcbiAgcHJpdmF0ZSBkcmFmdEdyYWRlID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdkcmFmdC1ncmFkZScpO1xuICBwcml2YXRlIGRyYWZ0R2VucmUgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ2RyYWZ0LWdlbnJlJyk7XG4gIHByaXZhdGUgZHJhZnRUaXRsZSA9IGdldEVsPEhUTUxFbGVtZW50PignZHJhZnQtdGl0bGUnKTtcbiAgcHJpdmF0ZSBzdGVwSW5zdHJ1Y3Rpb24gPSBnZXRFbDxIVE1MRWxlbWVudD4oJ3N0ZXAtaW5zdHJ1Y3Rpb24nKTtcbiAgcHJpdmF0ZSBwYXBlckJvZHkgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ3BhcGVyLWJvZHknKTtcbiAgcHJpdmF0ZSBzdGFtcERyb3Bab25lID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdzdGFtcC1kcm9wLXpvbmUnKTtcbiAgcHJpdmF0ZSBpbmtTZWFsID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdpbmstc2VhbCcpO1xuICBwcml2YXRlIGdvbGRTdGFyQmFkZ2UgPSBnZXRFbDxIVE1MSW1hZ2VFbGVtZW50PignZ29sZC1zdGFyLWJhZGdlJyk7XG5cbiAgcHJpdmF0ZSBydWJyaWNPdmVyYWxsID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdydWJyaWMtb3ZlcmFsbCcpO1xuICBwcml2YXRlIHJ1YnJpY0xpc3QgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ3J1YnJpYy1saXN0Jyk7XG5cbiAgcHJpdmF0ZSBkaWFnVGl0bGUgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ2RpYWctdGl0bGUnKTtcbiAgcHJpdmF0ZSBkaWFnU2VsZWN0ZWRQYXJhID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdkaWFnLXNlbGVjdGVkLXBhcmEnKTtcbiAgcHJpdmF0ZSBkaWFnRW1wdHlTdGF0ZSA9IGdldEVsPEhUTUxFbGVtZW50PignZGlhZy1lbXB0eS1zdGF0ZScpO1xuICBwcml2YXRlIGRpYWdGb3JtID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdkaWFnLWZvcm0nKTtcbiAgcHJpdmF0ZSBjcml0ZXJpb25QaWxscyA9IGdldEVsPEhUTUxFbGVtZW50PignY3JpdGVyaW9uLXBpbGxzJyk7XG4gIHByaXZhdGUgZmVlZGJhY2tPcHRpb25zID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdmZWVkYmFjay1vcHRpb25zJyk7XG4gIHByaXZhdGUgYnRuUGluU3VnZ2VzdGlvbiA9IGdldEVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXBpbi1zdWdnZXN0aW9uJyk7XG5cbiAgcHJpdmF0ZSBzdGFtcFRyYXkgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ3N0YW1wLXRyYXknKTtcbiAgcHJpdmF0ZSBzdGFtcFByb21wdFRleHQgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ3N0YW1wLXByb21wdC10ZXh0Jyk7XG4gIHByaXZhdGUgZHJhZ2dhYmxlU3RhbXAgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ2RyYWdnYWJsZS1zdGFtcCcpO1xuICBwcml2YXRlIHN0YW1wRHJhZ0dob3N0ID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdzdGFtcC1kcmFnLWdob3N0Jyk7XG5cbiAgcHJpdmF0ZSBuZXh0RHJhZnRUcmF5ID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCduZXh0LWRyYWZ0LXRyYXknKTtcbiAgcHJpdmF0ZSBzdGFtcGVkTm90ZSA9IGdldEVsPEhUTUxFbGVtZW50Pignc3RhbXBlZC1ub3RlJyk7XG4gIHByaXZhdGUgYnRuTmV4dERyYWZ0ID0gZ2V0RWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbmV4dC1kcmFmdCcpO1xuXG4gIHByaXZhdGUgbWVudG9yQ2FyZCA9IGdldEVsPEhUTUxFbGVtZW50PignbWVudG9yLWNhcmQnKTtcbiAgcHJpdmF0ZSBtZW50b3JNZXNzYWdlID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdtZW50b3ItbWVzc2FnZScpO1xuICBwcml2YXRlIGJ0bkRpc21pc3NNZW50b3IgPSBnZXRFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1kaXNtaXNzLW1lbnRvcicpO1xuXG4gIHByaXZhdGUgc3VtbWFyeVNjcmVlbiA9IGdldEVsPEhUTUxFbGVtZW50Pignc3VtbWFyeS1zY3JlZW4nKTtcbiAgcHJpdmF0ZSBzdGF0RHJhZnRzID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdzdGF0LWRyYWZ0cycpO1xuICBwcml2YXRlIHN0YXRBY2N1cmFjeSA9IGdldEVsPEhUTUxFbGVtZW50Pignc3RhdC1hY2N1cmFjeScpO1xuICBwcml2YXRlIHN0YXRTY29yZSA9IGdldEVsPEhUTUxFbGVtZW50Pignc3RhdC1zY29yZScpO1xuICBwcml2YXRlIHN1bW1hcnlDYXNlc0xpc3QgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ3N1bW1hcnktY2FzZXMtbGlzdCcpO1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBnZXRFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1yZXN0YXJ0Jyk7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZ2V0RWw8SFRNTENhbnZhc0VsZW1lbnQ+KCdkZXNrLWNhbnZhcycpO1xuICAgIHRoaXMuZGVzayA9IG5ldyBEZXNrQ2FudmFzKGNhbnZhcyk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBDbGluaWNBdWRpbygpO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5zeW5jTXV0ZUljb24oKTtcbiAgICB0aGlzLmh5ZHJhdGVSZWNvcmQoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5zdGFydExvb3AoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVJlY29yZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGVyc2lzdGVkUmVjb3JkPignY2xpbmljX3JlY29yZF92MScsIERFRkFVTFRfUkVDT1JEKTtcbiAgICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIHRoaXMucmVjb3JkID0ge1xuICAgICAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICAgICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuYmVzdFNjb3JlKSA/IHNhdmVkLmJlc3RTY29yZSA6IDAsXG4gICAgICAgICAgc2Vzc2lvbnNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShzYXZlZC5zZXNzaW9uc0NvbXBsZXRlZCkgPyBzYXZlZC5zZXNzaW9uc0NvbXBsZXRlZCA6IDAsXG4gICAgICAgICAgYmVzdEFjY3VyYWN5OiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuYmVzdEFjY3VyYWN5KSA/IHNhdmVkLmJlc3RBY2N1cmFjeSA6IDAsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlckJlc3RSZWNvcmQoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBzdG9yYWdlIGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQmVzdFJlY29yZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yZWNvcmQuc2Vzc2lvbnNDb21wbGV0ZWQgPiAwKSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdFJlY29yZC50ZXh0Q29udGVudCA9IGBCZXN0IFNoaWZ0OiAke3RoaXMucmVjb3JkLmJlc3RTY29yZX0gcHRzIFx1MDBCNyAke3RoaXMucmVjb3JkLmJlc3RBY2N1cmFjeX0lIGZpcnN0LXRyeSBwcmVjaXNpb25gO1xuICAgICAgdGhpcy50aXRsZUJlc3RSZWNvcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0UmVjb3JkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3VycmVudENhc2UoKTogRHJhZnRDYXNlIHtcbiAgICByZXR1cm4gRFJBRlRfQ0FTRVNbTWF0aC5taW4odGhpcy5jYXNlSW5kZXgsIERSQUZUX0NBU0VTLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5kZXNrLnJlc2l6ZSgpKTtcblxuICAgIC8vIEZpcnN0LWdlc3R1cmUgYXVkaW8gdW5sb2NrXG4gICAgY29uc3QgdW5sb2NrT25jZSA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHVubG9ja09uY2UsIHsgb25jZTogdHJ1ZSB9KTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UsIHsgb25jZTogdHJ1ZSB9KTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BhcGVyX3J1c3RsZScsIDAuOCk7XG4gICAgICB0aGlzLnN0YXJ0Q2xpbmljKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BhcGVyX3J1c3RsZScsIDAuOCk7XG4gICAgICB0aGlzLnN0YXJ0Q2xpbmljKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc3luY011dGVJY29uKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJywgMC42KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRGlzbWlzc01lbnRvci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZU1lbnRvcigpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNSk7XG4gICAgfSk7XG5cbiAgICAvLyBDcml0ZXJpb24gcGlsbHNcbiAgICB0aGlzLmNyaXRlcmlvblBpbGxzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IChlLnRhcmdldCBhcyBIVE1MRWxlbWVudCkuY2xvc2VzdDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jcml0ZXJpb24tcGlsbCcpO1xuICAgICAgaWYgKCF0YXJnZXQgfHwgdGhpcy5waGFzZSAhPT0gJ2RpYWdub3NlJykgcmV0dXJuO1xuICAgICAgY29uc3QgY3JpdGVyaW9uID0gdGFyZ2V0LmRhdGFzZXQuY3JpdGVyaW9uIGFzIFJ1YnJpY0NyaXRlcmlvbiB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChjcml0ZXJpb24pIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNjUpO1xuICAgICAgICB0aGlzLnNlbGVjdENyaXRlcmlvbihjcml0ZXJpb24pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU3VibWl0IGRpYWdub3Npc1xuICAgIHRoaXMuYnRuUGluU3VnZ2VzdGlvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3VibWl0RGlhZ25vc2lzKCk7XG4gICAgfSk7XG5cbiAgICAvLyBOZXh0IGRyYWZ0XG4gICAgdGhpcy5idG5OZXh0RHJhZnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm5leHREcmFmdCgpO1xuICAgIH0pO1xuXG4gICAgLy8gU3RhbXAgZHJhZy1hbmQtZHJvcCAmIHRhcC10by1zdGFtcCBzdXBwb3J0XG4gICAgdGhpcy5kcmFnZ2FibGVTdGFtcC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3N0YW1wJykgcmV0dXJuO1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNyk7XG4gICAgICB0aGlzLmRyYWdnaW5nU3RhbXAgPSB0cnVlO1xuICAgICAgdGhpcy5hY3RpdmVQb2ludGVySWQgPSBlLnBvaW50ZXJJZDtcbiAgICAgIHRoaXMucG9pbnRlclggPSBlLmNsaWVudFg7XG4gICAgICB0aGlzLnBvaW50ZXJZID0gZS5jbGllbnRZO1xuICAgICAgdGhpcy5zdGFtcERyYWdHaG9zdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudXBkYXRlRHJhZ0dob3N0UG9zaXRpb24oZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgdGhpcy5kcmFnZ2FibGVTdGFtcC5zdHlsZS5vcGFjaXR5ID0gJzAuMyc7XG4gICAgfSk7XG5cbiAgICB0aGlzLmRyYWdnYWJsZVN0YW1wLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdzdGFtcCcgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hcHBseVN0YW1wKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nU3RhbXAgfHwgZS5wb2ludGVySWQgIT09IHRoaXMuYWN0aXZlUG9pbnRlcklkKSByZXR1cm47XG4gICAgICB0aGlzLnBvaW50ZXJYID0gZS5jbGllbnRYO1xuICAgICAgdGhpcy5wb2ludGVyWSA9IGUuY2xpZW50WTtcbiAgICAgIHRoaXMudXBkYXRlRHJhZ0dob3N0UG9zaXRpb24oZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgY29uc3Qgb3ZlclBhcGVyID0gdGhpcy5pc1BvaW50T3ZlclBhcGVyKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIHRoaXMuZXNzYXlQYXBlci5jbGFzc0xpc3QudG9nZ2xlKCdkcm9wLWhvdmVyJywgb3ZlclBhcGVyKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGVuZERyYWcgPSAoZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdTdGFtcCB8fCBlLnBvaW50ZXJJZCAhPT0gdGhpcy5hY3RpdmVQb2ludGVySWQpIHJldHVybjtcbiAgICAgIHRoaXMuZHJhZ2dpbmdTdGFtcCA9IGZhbHNlO1xuICAgICAgdGhpcy5hY3RpdmVQb2ludGVySWQgPSBudWxsO1xuICAgICAgdGhpcy5zdGFtcERyYWdHaG9zdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZHJhZ2dhYmxlU3RhbXAuc3R5bGUub3BhY2l0eSA9ICcxJztcbiAgICAgIHRoaXMuZXNzYXlQYXBlci5jbGFzc0xpc3QucmVtb3ZlKCdkcm9wLWhvdmVyJyk7XG5cbiAgICAgIGlmICh0aGlzLmlzUG9pbnRPdmVyUGFwZXIoZS5jbGllbnRYLCBlLmNsaWVudFkpKSB7XG4gICAgICAgIHRoaXMuYXBwbHlTdGFtcChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBBcm0gc3RhbXAgb24gdGFwIHNvIHBsYXllcnMgY2FuIGFsc28gdGFwIHRoZSBwYXBlci9kcm9wIHpvbmUgY2xlYW5seVxuICAgICAgICB0aGlzLnN0YW1wQXJtZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmRyYWdnYWJsZVN0YW1wLmNsYXNzTGlzdC5hZGQoJ2FybWVkJyk7XG4gICAgICAgIHRoaXMuc3RhbXBQcm9tcHRUZXh0LnRleHRDb250ZW50ID0gJ1N0YW1wIGlua2VkISBEcmFnIG9udG8gdGhlIHBhcGVyIG9yIHRhcCB0aGUgZGFzaGVkIHpvbmUgdG8gYXBwcm92ZS4nO1xuICAgICAgfVxuICAgIH07XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kRHJhZyk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmREcmFnKTtcblxuICAgIC8vIERpcmVjdCB0YXAgb24gc3RhbXAgZHJvcCB6b25lIGFsc28gc3RhbXBzIGNsZWFubHlcbiAgICB0aGlzLnN0YW1wRHJvcFpvbmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICdzdGFtcCcpIHJldHVybjtcbiAgICAgIHRoaXMuYXBwbHlTdGFtcChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dDogRW50ZXIgb24gdGl0bGUgc2NyZWVuIHN0YXJ0cyBjbGluaWNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnN0YXJ0Q2xpbmljKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURyYWdHaG9zdFBvc2l0aW9uKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGFtcERyYWdHaG9zdC5zdHlsZS5sZWZ0ID0gYCR7eH1weGA7XG4gICAgdGhpcy5zdGFtcERyYWdHaG9zdC5zdHlsZS50b3AgPSBgJHt5fXB4YDtcbiAgfVxuXG4gIHByaXZhdGUgaXNQb2ludE92ZXJQYXBlcih4OiBudW1iZXIsIHk6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmVzc2F5UGFwZXIuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgcmV0dXJuIHggPj0gcmVjdC5sZWZ0ICYmIHggPD0gcmVjdC5yaWdodCAmJiB5ID49IHJlY3QudG9wICYmIHkgPD0gcmVjdC5ib3R0b207XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlSWNvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMubXV0ZUljb24uaW5uZXJIVE1MID0gbXV0ZWRcbiAgICAgID8gJzxzdmcgd2lkdGg9XCIxOFwiIGhlaWdodD1cIjE4XCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiPjwvcG9seWdvbj48bGluZSB4MT1cIjIzXCIgeTE9XCI5XCIgeDI9XCIxN1wiIHkyPVwiMTVcIj48L2xpbmU+PGxpbmUgeDE9XCIxN1wiIHkxPVwiOVwiIHgyPVwiMjNcIiB5Mj1cIjE1XCI+PC9saW5lPjwvc3ZnPidcbiAgICAgIDogJzxzdmcgd2lkdGg9XCIxOFwiIGhlaWdodD1cIjE4XCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiPjwvcG9seWdvbj48cGF0aCBkPVwiTTE1LjU0IDguNDZhNSA1IDAgMCAxIDAgNy4wN1wiPjwvcGF0aD48cGF0aCBkPVwiTTE5LjA3IDQuOTNhMTAgMTAgMCAwIDEgMCAxNC4xNFwiPjwvcGF0aD48L3N2Zz4nO1xuICAgIHRoaXMuYnRuTXV0ZS5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsIFN0cmluZyhtdXRlZCkpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0Q2xpbmljKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuY2FzZUluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0YXJzRWFybmVkID0gMDtcbiAgICB0aGlzLnJlc3VsdHMgPSBbXTtcblxuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdW1tYXJ5U2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMud29ya3NwYWNlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5sb2FkQ2FzZSgwKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZENhc2UoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2FzZUluZGV4ID0gaW5kZXg7XG4gICAgY29uc3QgZHJhZnQgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgdGhpcy5waGFzZSA9ICdkaWFnbm9zZSc7XG4gICAgdGhpcy5hdHRlbXB0c1RoaXNDYXNlID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkUGFyYWdyYXBoID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkQ3JpdGVyaW9uID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkT3B0aW9uSWQgPSBudWxsO1xuICAgIHRoaXMudXBncmFkZWRDcml0ZXJpb24gPSBudWxsO1xuICAgIHRoaXMuc3RhbXBBcm1lZCA9IGZhbHNlO1xuICAgIHRoaXMucnVicmljID0geyAuLi5kcmFmdC5pbml0aWFsUnVicmljIH07XG5cbiAgICB0aGlzLmhpZGVNZW50b3IoKTtcbiAgICB0aGlzLmlua1NlYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nb2xkU3RhckJhZGdlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3RhbXBEcm9wWm9uZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmRyYWdnYWJsZVN0YW1wLmNsYXNzTGlzdC5yZW1vdmUoJ2FybWVkJyk7XG5cbiAgICAvLyBVcGRhdGUgcGFwZXIgaGVhZGVyXG4gICAgdGhpcy5kcmFmdFN0dWRlbnQudGV4dENvbnRlbnQgPSBkcmFmdC5zdHVkZW50TmFtZTtcbiAgICB0aGlzLmRyYWZ0R3JhZGUudGV4dENvbnRlbnQgPSBkcmFmdC5ncmFkZTtcbiAgICB0aGlzLmRyYWZ0R2VucmUudGV4dENvbnRlbnQgPSBkcmFmdC5nZW5yZTtcbiAgICB0aGlzLmRyYWZ0VGl0bGUudGV4dENvbnRlbnQgPSBkcmFmdC50aXRsZTtcbiAgICB0aGlzLnN0ZXBJbnN0cnVjdGlvbi50ZXh0Q29udGVudCA9ICdTdGVwIDE6IENsaWNrIHRoZSBwYXJhZ3JhcGggd2l0aCB0aGUgaGlnaGVzdC1pbXBhY3Qgc3RydWN0dXJhbCBmbGF3Lic7XG5cbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgIHRoaXMucmVuZGVyUGFyYWdyYXBocygpO1xuICAgIHRoaXMucmVuZGVyUnVicmljKCk7XG4gICAgdGhpcy5yZW5kZXJEaWFnbm9zdGljUGFuZWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQ2FzZUNvdW50ZXIudGV4dENvbnRlbnQgPSBgRHJhZnQgJHt0aGlzLmNhc2VJbmRleCArIDF9IC8gJHtEUkFGVF9DQVNFUy5sZW5ndGh9YDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYFNjb3JlOiAke3RoaXMuc2NvcmV9YDtcbiAgICB0aGlzLmh1ZFN0YXJzLnRleHRDb250ZW50ID0gYFx1MjYwNSAke3RoaXMuc3RhcnNFYXJuZWR9IC8gJHtEUkFGVF9DQVNFUy5sZW5ndGh9YDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGFyYWdyYXBocygpOiB2b2lkIHtcbiAgICBjb25zdCBkcmFmdCA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcbiAgICB0aGlzLnBhcGVyQm9keS5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgcGFyYSBvZiBkcmFmdC5wYXJhZ3JhcGhzKSB7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZFBhcmFncmFwaCA9PT0gcGFyYS5pZDtcbiAgICAgIGNvbnN0IGlzUGlubmVkID0gdGhpcy5waGFzZSAhPT0gJ2RpYWdub3NlJyAmJiBwYXJhLmlkID09PSBkcmFmdC5mbGF3UGFyYWdyYXBoSWQ7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ2Vzc2F5LXBhcmFncmFwaCc7XG4gICAgICBpZiAoaXNTZWxlY3RlZCAmJiB0aGlzLnBoYXNlID09PSAnZGlhZ25vc2UnKSBjYXJkLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgICBpZiAoaXNQaW5uZWQpIGNhcmQuY2xhc3NMaXN0LmFkZCgncGlubmVkJyk7XG4gICAgICBjYXJkLmRhdGFzZXQucGFyYUlkID0gcGFyYS5pZDtcbiAgICAgIGNhcmQuc2V0QXR0cmlidXRlKCdyb2xlJywgJ2J1dHRvbicpO1xuICAgICAgY2FyZC50YWJJbmRleCA9IHRoaXMucGhhc2UgPT09ICdkaWFnbm9zZScgPyAwIDogLTE7XG5cbiAgICAgIGNvbnN0IHRhZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHRhZy5jbGFzc05hbWUgPSAncGFyYS10YWcnO1xuICAgICAgdGFnLnRleHRDb250ZW50ID0gcGFyYS5sYWJlbDtcblxuICAgICAgY29uc3QgY29udGVudCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY29udGVudC5jbGFzc05hbWUgPSAncGFyYS1jb250ZW50JztcblxuICAgICAgY29uc3QgcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3AnKTtcbiAgICAgIHAuY2xhc3NOYW1lID0gJ3BhcmEtdGV4dCc7XG4gICAgICBpZiAoaXNQaW5uZWQgJiYgcGFyYS5mbGF3U2VnbWVudCAmJiBwYXJhLnRleHQuaW5jbHVkZXMocGFyYS5mbGF3U2VnbWVudCkpIHtcbiAgICAgICAgY29uc3QgcGFydHMgPSBwYXJhLnRleHQuc3BsaXQocGFyYS5mbGF3U2VnbWVudCk7XG4gICAgICAgIHAuYXBwZW5kKFxuICAgICAgICAgIGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKHBhcnRzWzBdKSxcbiAgICAgICAgICAoKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgbWFyayA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgICAgIG1hcmsuY2xhc3NOYW1lID0gJ2ZsYXctaGlnaGxpZ2h0JztcbiAgICAgICAgICAgIG1hcmsudGV4dENvbnRlbnQgPSBwYXJhLmZsYXdTZWdtZW50ITtcbiAgICAgICAgICAgIHJldHVybiBtYXJrO1xuICAgICAgICAgIH0pKCksXG4gICAgICAgICAgZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUocGFydHNbMV0gPz8gJycpLFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcC50ZXh0Q29udGVudCA9IHBhcmEudGV4dDtcbiAgICAgIH1cbiAgICAgIGNvbnRlbnQuYXBwZW5kQ2hpbGQocCk7XG5cbiAgICAgIC8vIEF0dGFjaCBpbmxpbmUgY29tbWVudCBwaW4gYmFkZ2Ugb25jZSBkaWFnbm9zZWRcbiAgICAgIGlmIChpc1Bpbm5lZCkge1xuICAgICAgICBjb25zdCBwaW5Ob3RlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIHBpbk5vdGUuY2xhc3NOYW1lID0gJ2lubGluZS1waW4tbm90ZSc7XG5cbiAgICAgICAgY29uc3QgcGluSWNvbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2ltZycpO1xuICAgICAgICBwaW5JY29uLmNsYXNzTmFtZSA9ICdpbmxpbmUtcGluLWljb24nO1xuICAgICAgICBwaW5JY29uLnNyYyA9ICdhc3NldHMvc3ByaXRlcy9jb21tZW50X3Bpbi5wbmcnO1xuICAgICAgICBwaW5JY29uLmFsdCA9ICdDb21tZW50IHBpbic7XG5cbiAgICAgICAgY29uc3QgcGluVGV4dCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBwaW5UZXh0LmNsYXNzTmFtZSA9ICdpbmxpbmUtcGluLXRleHQnO1xuICAgICAgICBjb25zdCBsYWJlbFNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGxhYmVsU3Bhbi5jbGFzc05hbWUgPSAnaW5saW5lLXBpbi1sYWJlbCc7XG4gICAgICAgIGxhYmVsU3Bhbi50ZXh0Q29udGVudCA9IGBcdTI3MTMgJHtkcmFmdC5waW5MYWJlbH06YDtcbiAgICAgICAgcGluVGV4dC5hcHBlbmQobGFiZWxTcGFuLCBkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShkcmFmdC5yZXZpc2VkUHJldmlldykpO1xuXG4gICAgICAgIHBpbk5vdGUuYXBwZW5kKHBpbkljb24sIHBpblRleHQpO1xuICAgICAgICBjb250ZW50LmFwcGVuZENoaWxkKHBpbk5vdGUpO1xuICAgICAgfVxuXG4gICAgICBjYXJkLmFwcGVuZCh0YWcsIGNvbnRlbnQpO1xuXG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2RpYWdub3NlJykge1xuICAgICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snLCAwLjY1KTtcbiAgICAgICAgICB0aGlzLnNlbGVjdFBhcmFncmFwaChwYXJhLmlkKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snLCAwLjY1KTtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0UGFyYWdyYXBoKHBhcmEuaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMucGFwZXJCb2R5LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUnVicmljKCk6IHZvaWQge1xuICAgIHRoaXMucnVicmljTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBsZXQgdG90YWwgPSAwO1xuXG4gICAgZm9yIChjb25zdCBjcml0IG9mIENSSVRFUklBX09SREVSKSB7XG4gICAgICBjb25zdCBiYW5kID0gdGhpcy5ydWJyaWNbY3JpdF07XG4gICAgICB0b3RhbCArPSBiYW5kO1xuICAgICAgY29uc3QgaXNVcGdyYWRlZCA9IHRoaXMudXBncmFkZWRDcml0ZXJpb24gPT09IGNyaXQ7XG5cbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICdydWJyaWMtcm93JztcblxuICAgICAgY29uc3QgdG9wID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICB0b3AuY2xhc3NOYW1lID0gJ3J1YnJpYy1yb3ctdG9wJztcblxuICAgICAgY29uc3QgbmFtZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIG5hbWUuY2xhc3NOYW1lID0gJ3J1YnJpYy1uYW1lJztcbiAgICAgIG5hbWUudGV4dENvbnRlbnQgPSBDUklURVJJT05fTEFCRUxTW2NyaXRdO1xuXG4gICAgICBjb25zdCBiYW5kVGV4dCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGJhbmRUZXh0LmNsYXNzTmFtZSA9ICdydWJyaWMtYmFuZC10ZXh0JztcbiAgICAgIGJhbmRUZXh0LnRleHRDb250ZW50ID0gYEJhbmQgJHtiYW5kfSBcdTAwQjcgJHtCQU5EX0xBQkVMU1tiYW5kXX1gO1xuXG4gICAgICBpZiAoaXNVcGdyYWRlZCkge1xuICAgICAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgYmFkZ2UuY2xhc3NOYW1lID0gJ2JhbmQtanVtcC1iYWRnZSc7XG4gICAgICAgIGJhZGdlLnRleHRDb250ZW50ID0gJysxIEJBTkQnO1xuICAgICAgICBiYW5kVGV4dC5hcHBlbmRDaGlsZChiYWRnZSk7XG4gICAgICB9XG5cbiAgICAgIHRvcC5hcHBlbmQobmFtZSwgYmFuZFRleHQpO1xuXG4gICAgICBjb25zdCB0cmFjayA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgdHJhY2suY2xhc3NOYW1lID0gJ3J1YnJpYy10cmFjayc7XG5cbiAgICAgIGNvbnN0IGZpbGwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGZpbGwuY2xhc3NOYW1lID0gJ3J1YnJpYy1maWxsJztcbiAgICAgIGlmIChpc1VwZ3JhZGVkKSBmaWxsLmNsYXNzTGlzdC5hZGQoJ3VwZ3JhZGVkJyk7XG4gICAgICBmaWxsLnN0eWxlLndpZHRoID0gYCR7KGJhbmQgLyA0KSAqIDEwMH0lYDtcblxuICAgICAgdHJhY2suYXBwZW5kQ2hpbGQoZmlsbCk7XG4gICAgICByb3cuYXBwZW5kKHRvcCwgdHJhY2spO1xuICAgICAgdGhpcy5ydWJyaWNMaXN0LmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfVxuXG4gICAgY29uc3QgYXZnID0gKHRvdGFsIC8gNCkudG9GaXhlZCgyKTtcbiAgICB0aGlzLnJ1YnJpY092ZXJhbGwudGV4dENvbnRlbnQgPSBgQmFuZCBBdmc6ICR7YXZnfWA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRpYWdub3N0aWNQYW5lbCgpOiB2b2lkIHtcbiAgICBjb25zdCBkcmFmdCA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcblxuICAgIHRoaXMuZGlhZ0VtcHR5U3RhdGUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5kaWFnRm9ybS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN0YW1wVHJheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm5leHREcmFmdFRyYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2RpYWdub3NlJykge1xuICAgICAgdGhpcy5kaWFnVGl0bGUudGV4dENvbnRlbnQgPSAnUHJlY2lzaW9uIERpYWdub3Npcyc7XG4gICAgICBpZiAoIXRoaXMuc2VsZWN0ZWRQYXJhZ3JhcGgpIHtcbiAgICAgICAgdGhpcy5kaWFnU2VsZWN0ZWRQYXJhLnRleHRDb250ZW50ID0gJ1NlbGVjdCBhIFx1MDBCNic7XG4gICAgICAgIHRoaXMuZGlhZ0VtcHR5U3RhdGUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBwYXJhTGFiZWwgPSBkcmFmdC5wYXJhZ3JhcGhzLmZpbmQoKHApID0+IHAuaWQgPT09IHRoaXMuc2VsZWN0ZWRQYXJhZ3JhcGgpPy5sYWJlbCA/PyAnJztcbiAgICAgICAgdGhpcy5kaWFnU2VsZWN0ZWRQYXJhLnRleHRDb250ZW50ID0gYEluc3BlY3RpbmcgJHtwYXJhTGFiZWx9YDtcbiAgICAgICAgdGhpcy5kaWFnRm9ybS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5zdGVwSW5zdHJ1Y3Rpb24udGV4dENvbnRlbnQgPSBgU3RlcCAyOiBDaG9vc2UgdGhlIG1hdGNoaW5nIHJ1YnJpYyBjcml0ZXJpb24gJiBhY3Rpb25hYmxlIHJldmlzaW9uIGZvciAke3BhcmFMYWJlbH0uYDtcblxuICAgICAgICAvLyBVcGRhdGUgY3JpdGVyaW9uIHBpbGxzIGFjdGl2ZSBzdGF0ZVxuICAgICAgICBjb25zdCBwaWxscyA9IHRoaXMuY3JpdGVyaW9uUGlsbHMucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jcml0ZXJpb24tcGlsbCcpO1xuICAgICAgICBwaWxscy5mb3JFYWNoKChwaWxsKSA9PiB7XG4gICAgICAgICAgcGlsbC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBwaWxsLmRhdGFzZXQuY3JpdGVyaW9uID09PSB0aGlzLnNlbGVjdGVkQ3JpdGVyaW9uKTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgLy8gUmVuZGVyIGZlZWRiYWNrIG9wdGlvbnNcbiAgICAgICAgdGhpcy5mZWVkYmFja09wdGlvbnMuaW5uZXJIVE1MID0gJyc7XG4gICAgICAgIGZvciAoY29uc3Qgb3B0IG9mIGRyYWZ0Lm9wdGlvbnMpIHtcbiAgICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnZmVlZGJhY2stb3B0aW9uJztcbiAgICAgICAgICBpZiAodGhpcy5zZWxlY3RlZE9wdGlvbklkID09PSBvcHQuaWQpIGJ0bi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgICAgICBidG4udGV4dENvbnRlbnQgPSBvcHQudGV4dDtcbiAgICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJywgMC42NSk7XG4gICAgICAgICAgICB0aGlzLnNlbGVjdE9wdGlvbihvcHQuaWQpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIHRoaXMuZmVlZGJhY2tPcHRpb25zLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLmJ0blBpblN1Z2dlc3Rpb24uZGlzYWJsZWQgPSAhKHRoaXMuc2VsZWN0ZWRDcml0ZXJpb24gJiYgdGhpcy5zZWxlY3RlZE9wdGlvbklkKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdzdGFtcCcpIHtcbiAgICAgIHRoaXMuZGlhZ1RpdGxlLnRleHRDb250ZW50ID0gJ0ZpbmFsIEFwcHJvdmFsJztcbiAgICAgIHRoaXMuZGlhZ1NlbGVjdGVkUGFyYS50ZXh0Q29udGVudCA9ICdQaW4gQXR0YWNoZWQnO1xuICAgICAgdGhpcy5zdGFtcFRyYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICAgIHRoaXMuc3RhbXBQcm9tcHRUZXh0LnRleHRDb250ZW50ID0gaXNUb3VjaFxuICAgICAgICA/ICdEcmFnIHRoZSBpbmsgc3RhbXAgb250byB0aGUgcGFwZXIgKG9yIHRhcCB0aGUgZGFzaGVkIHpvbmUpIHRvIGFwcHJvdmUuJ1xuICAgICAgICA6ICdEcmFnIHRoZSB3b29kZW4gaW5rIHN0YW1wIG9udG8gdGhlIHN0dWRlbnRcdTIwMTlzIHBhcGVyIHRvIGFwcHJvdmUgdGhpcyByZXZpc2lvbi4nO1xuICAgICAgdGhpcy5zdGVwSW5zdHJ1Y3Rpb24udGV4dENvbnRlbnQgPSAnU3RlcCAzOiBEcmFnIHRoZSBpbmsgc3RhbXAgb250byB0aGUgZXNzYXkgcGFwZXIgdG8gYXBwcm92ZSAmIGF3YXJkIGEgZ29sZCBzdGFyISc7XG4gICAgICB0aGlzLnN0YW1wRHJvcFpvbmUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnc3RhbXBlZCcpIHtcbiAgICAgIHRoaXMuZGlhZ1RpdGxlLnRleHRDb250ZW50ID0gJ1JldmlldyBDb21wbGV0ZSc7XG4gICAgICB0aGlzLmRpYWdTZWxlY3RlZFBhcmEudGV4dENvbnRlbnQgPSAnXHUyNjA1IEFwcHJvdmVkJztcbiAgICAgIHRoaXMubmV4dERyYWZ0VHJheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3RhbXBlZE5vdGUudGV4dENvbnRlbnQgPSBkcmFmdC5zdGFtcGVkU3VtbWFyeTtcbiAgICAgIHRoaXMuYnRuTmV4dERyYWZ0LnRleHRDb250ZW50ID1cbiAgICAgICAgdGhpcy5jYXNlSW5kZXggPCBEUkFGVF9DQVNFUy5sZW5ndGggLSAxID8gJ05leHQgU3R1ZGVudCBEcmFmdCBcdTIxOTInIDogJ1ZpZXcgQ2xpbmljIFN1bW1hcnkgXHUyMTkyJztcbiAgICAgIHRoaXMuc3RlcEluc3RydWN0aW9uLnRleHRDb250ZW50ID0gJ0RyYWZ0IHVwZ3JhZGVkICYgc3RhbXBlZCEgQWR2YW5jZSB3aGVuIHJlYWR5Lic7XG4gICAgICB0aGlzLnN0YW1wRHJvcFpvbmUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNlbGVjdFBhcmFncmFwaChpZDogUGFyYWdyYXBoSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnZGlhZ25vc2UnKSByZXR1cm47XG4gICAgdGhpcy5zZWxlY3RlZFBhcmFncmFwaCA9IGlkO1xuICAgIHRoaXMuaGlkZU1lbnRvcigpO1xuICAgIHRoaXMucmVuZGVyUGFyYWdyYXBocygpO1xuICAgIHRoaXMucmVuZGVyRGlhZ25vc3RpY1BhbmVsKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0Q3JpdGVyaW9uKGNyaXRlcmlvbjogUnVicmljQ3JpdGVyaW9uKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2RpYWdub3NlJykgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWRDcml0ZXJpb24gPSBjcml0ZXJpb247XG4gICAgdGhpcy5oaWRlTWVudG9yKCk7XG4gICAgdGhpcy5yZW5kZXJEaWFnbm9zdGljUGFuZWwoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RPcHRpb24ob3B0aW9uSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdkaWFnbm9zZScpIHJldHVybjtcbiAgICB0aGlzLnNlbGVjdGVkT3B0aW9uSWQgPSBvcHRpb25JZDtcbiAgICB0aGlzLmhpZGVNZW50b3IoKTtcbiAgICB0aGlzLnJlbmRlckRpYWdub3N0aWNQYW5lbCgpO1xuICB9XG5cbiAgcHVibGljIHN1Ym1pdERpYWdub3NpcygpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnZGlhZ25vc2UnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKCF0aGlzLnNlbGVjdGVkUGFyYWdyYXBoIHx8ICF0aGlzLnNlbGVjdGVkQ3JpdGVyaW9uIHx8ICF0aGlzLnNlbGVjdGVkT3B0aW9uSWQpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGRyYWZ0ID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIHRoaXMuYXR0ZW1wdHNUaGlzQ2FzZSArPSAxO1xuXG4gICAgLy8gMS4gQ2hlY2sgcGFyYWdyYXBoXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRQYXJhZ3JhcGggIT09IGRyYWZ0LmZsYXdQYXJhZ3JhcGhJZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdtZW50b3JfbnVkZ2UnLCAwLjgpO1xuICAgICAgdGhpcy5zaG93TWVudG9yKGRyYWZ0LmhpbnRzLndyb25nUGFyYWdyYXBoW3RoaXMuc2VsZWN0ZWRQYXJhZ3JhcGhdKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyAyLiBDaGVjayBydWJyaWMgY3JpdGVyaW9uXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRDcml0ZXJpb24gIT09IGRyYWZ0LmZsYXdDcml0ZXJpb24pIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbWVudG9yX251ZGdlJywgMC44KTtcbiAgICAgIHRoaXMuc2hvd01lbnRvcihkcmFmdC5oaW50cy53cm9uZ0NyaXRlcmlvbik7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gMy4gQ2hlY2sgYWN0aW9uYWJsZSBmZWVkYmFjayBjaG9pY2VcbiAgICBpZiAodGhpcy5zZWxlY3RlZE9wdGlvbklkICE9PSBkcmFmdC5jb3JyZWN0T3B0aW9uSWQpIHtcbiAgICAgIGNvbnN0IGNob3NlbiA9IGRyYWZ0Lm9wdGlvbnMuZmluZCgobykgPT4gby5pZCA9PT0gdGhpcy5zZWxlY3RlZE9wdGlvbklkKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbWVudG9yX251ZGdlJywgMC44KTtcbiAgICAgIHRoaXMuc2hvd01lbnRvcihcbiAgICAgICAgY2hvc2VuPy5tZW50b3JOdWRnZSA/P1xuICAgICAgICAgICdMb29rIGZvciB0aGUgbW9zdCBjb25jcmV0ZSwgcnVicmljLWFsaWduZWQgcmV2aXNpb24gc3VnZ2VzdGlvbiByYXRoZXIgdGhhbiB2YWd1ZSBwcmFpc2Ugb3IgYSBtaW5vciBzdXJmYWNlIGVkaXQuJyxcbiAgICAgICk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gU3VjY2VzcyEgUGluIGNvbW1lbnQgJiBqdW1wIHJ1YnJpYyBiYW5kXG4gICAgdGhpcy5oaWRlTWVudG9yKCk7XG4gICAgdGhpcy5waGFzZSA9ICdzdGFtcCc7XG4gICAgdGhpcy51cGdyYWRlZENyaXRlcmlvbiA9IGRyYWZ0LmZsYXdDcml0ZXJpb247XG4gICAgdGhpcy5ydWJyaWNbZHJhZnQuZmxhd0NyaXRlcmlvbl0gPSBNYXRoLm1pbig0LCB0aGlzLnJ1YnJpY1tkcmFmdC5mbGF3Q3JpdGVyaW9uXSArIDEpO1xuXG4gICAgY29uc3QgY2FzZVBvaW50cyA9IHRoaXMuYXR0ZW1wdHNUaGlzQ2FzZSA9PT0gMSA/IDI1MCA6IE1hdGgubWF4KDEyMCwgMjUwIC0gKHRoaXMuYXR0ZW1wdHNUaGlzQ2FzZSAtIDEpICogNDUpO1xuICAgIHRoaXMuc2NvcmUgKz0gY2FzZVBvaW50cztcblxuICAgIHRoaXMucmVzdWx0cy5wdXNoKHtcbiAgICAgIGNhc2VJZDogZHJhZnQuaWQsXG4gICAgICB0aXRsZTogZHJhZnQudGl0bGUsXG4gICAgICBjcml0ZXJpb246IGRyYWZ0LmZsYXdDcml0ZXJpb24sXG4gICAgICBwaW5MYWJlbDogZHJhZnQucGluTGFiZWwsXG4gICAgICBhdHRlbXB0czogdGhpcy5hdHRlbXB0c1RoaXNDYXNlLFxuICAgICAgZmlyc3RUcnk6IHRoaXMuYXR0ZW1wdHNUaGlzQ2FzZSA9PT0gMSxcbiAgICB9KTtcblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGluX2NsaWNrJywgMC45KTtcbiAgICBzZXRUaW1lb3V0KCgpID0+IHRoaXMuYXVkaW8ucGxheVNmeCgncnVicmljX2NoaW1lJywgMC44KSwgMTMwKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE1KTtcblxuICAgIHRoaXMucmVuZGVySHVkKCk7XG4gICAgdGhpcy5yZW5kZXJQYXJhZ3JhcGhzKCk7XG4gICAgdGhpcy5yZW5kZXJSdWJyaWMoKTtcbiAgICB0aGlzLnJlbmRlckRpYWdub3N0aWNQYW5lbCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGFwcGx5U3RhbXAoY2xpZW50WD86IG51bWJlciwgY2xpZW50WT86IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdzdGFtcCcpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMucGhhc2UgPSAnc3RhbXBlZCc7XG4gICAgdGhpcy5zdGFtcEFybWVkID0gZmFsc2U7XG4gICAgdGhpcy5zdGFyc0Vhcm5lZCArPSAxO1xuICAgIHRoaXMuc2NvcmUgKz0gNTA7XG5cbiAgICB0aGlzLmlua1NlYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5nb2xkU3RhckJhZGdlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgLy8gUGFwZXIgbWljcm8tc2hha2VcbiAgICB0aGlzLmVzc2F5UGFwZXIuY2xhc3NMaXN0LnJlbW92ZSgncGFwZXItc2hha2UnKTtcbiAgICB2b2lkIHRoaXMuZXNzYXlQYXBlci5vZmZzZXRXaWR0aDtcbiAgICB0aGlzLmVzc2F5UGFwZXIuY2xhc3NMaXN0LmFkZCgncGFwZXItc2hha2UnKTtcblxuICAgIC8vIENhbnZhcyBpbmsgcmlwcGxlICsgZ29sZCBzdGFyIGJ1cnN0XG4gICAgY29uc3QgcGFwZXJSZWN0ID0gdGhpcy5lc3NheVBhcGVyLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGZ4WCA9IGNsaWVudFggPz8gcGFwZXJSZWN0LnJpZ2h0IC0gOTA7XG4gICAgY29uc3QgZnhZID0gY2xpZW50WSA/PyBwYXBlclJlY3QuYm90dG9tIC0gNTU7XG4gICAgdGhpcy5kZXNrLnRyaWdnZXJTdGFtcEVmZmVjdChmeFgsIGZ4WSk7XG4gICAgdGhpcy5kZXNrLnRyaWdnZXJHb2xkU3RhckJ1cnN0KHBhcGVyUmVjdC5yaWdodCAtIDQ0LCBwYXBlclJlY3QudG9wICsgNDIpO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzdGFtcF90aHVkJywgMC45NSk7XG4gICAgc2V0VGltZW91dCgoKSA9PiB0aGlzLmF1ZGlvLnBsYXlTZngoJ3N0YXJfc3BhcmtsZScsIDAuODUpLCAxNjApO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oWzE4LCAzMCwgMTJdKTtcblxuICAgIHRoaXMucmVuZGVySHVkKCk7XG4gICAgdGhpcy5yZW5kZXJEaWFnbm9zdGljUGFuZWwoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBuZXh0RHJhZnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ3N0YW1wZWQnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwYXBlcl9ydXN0bGUnLCAwLjg1KTtcblxuICAgIGlmICh0aGlzLmNhc2VJbmRleCA8IERSQUZUX0NBU0VTLmxlbmd0aCAtIDEpIHtcbiAgICAgIHRoaXMubG9hZENhc2UodGhpcy5jYXNlSW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5maW5pc2hTZXNzaW9uKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hTZXNzaW9uKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLndvcmtzcGFjZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmhpZGVNZW50b3IoKTtcbiAgICB0aGlzLnN1bW1hcnlTY3JlZW4uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCBmaXJzdFRyeUNvdW50ID0gdGhpcy5yZXN1bHRzLmZpbHRlcigocikgPT4gci5maXJzdFRyeSkubGVuZ3RoO1xuICAgIGNvbnN0IGFjY3VyYWN5ID0gTWF0aC5yb3VuZCgoZmlyc3RUcnlDb3VudCAvIE1hdGgubWF4KDEsIERSQUZUX0NBU0VTLmxlbmd0aCkpICogMTAwKTtcblxuICAgIHRoaXMuc3RhdERyYWZ0cy50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RhcnNFYXJuZWR9IC8gJHtEUkFGVF9DQVNFUy5sZW5ndGh9YDtcbiAgICB0aGlzLnN0YXRBY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke2FjY3VyYWN5fSVgO1xuICAgIHRoaXMuc3RhdFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuXG4gICAgdGhpcy5zdW1tYXJ5Q2FzZXNMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgcmVzIG9mIHRoaXMucmVzdWx0cykge1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ3N1bW1hcnktY2FzZS1yb3cnO1xuXG4gICAgICBjb25zdCBtZXRhID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBtZXRhLmNsYXNzTmFtZSA9ICdzdW1tYXJ5LWNhc2UtbWV0YSc7XG5cbiAgICAgIGNvbnN0IHQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICB0LmNsYXNzTmFtZSA9ICdzdW1tYXJ5LWNhc2UtdGl0bGUnO1xuICAgICAgdC50ZXh0Q29udGVudCA9IHJlcy50aXRsZTtcblxuICAgICAgY29uc3QgZiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGYuY2xhc3NOYW1lID0gJ3N1bW1hcnktY2FzZS1maXgnO1xuICAgICAgZi50ZXh0Q29udGVudCA9IGAke0NSSVRFUklPTl9MQUJFTFNbcmVzLmNyaXRlcmlvbl19ICsxIEJhbmQgXHUwMEI3ICR7cmVzLnBpbkxhYmVsfWA7XG5cbiAgICAgIG1ldGEuYXBwZW5kKHQsIGYpO1xuXG4gICAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGJhZGdlLmNsYXNzTmFtZSA9ICdodWQtcGlsbCc7XG4gICAgICBiYWRnZS5zdHlsZS5iYWNrZ3JvdW5kID0gJyNmZGYyZDYnO1xuICAgICAgYmFkZ2Uuc3R5bGUuY29sb3IgPSAnIzdhNGUwYic7XG4gICAgICBiYWRnZS50ZXh0Q29udGVudCA9IHJlcy5maXJzdFRyeSA/ICdcdTI2MDUgRmlyc3QgVHJ5JyA6IGBcdTI2MDUgJHtyZXMuYXR0ZW1wdHN9IFRyaWVzYDtcblxuICAgICAgcm93LmFwcGVuZChtZXRhLCBiYWRnZSk7XG4gICAgICB0aGlzLnN1bW1hcnlDYXNlc0xpc3QuYXBwZW5kQ2hpbGQocm93KTtcbiAgICB9XG5cbiAgICAvLyBQZXJzaXN0IGxpZmV0aW1lIHJlY29yZFxuICAgIHRoaXMucmVjb3JkID0ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5yZWNvcmQuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIHNlc3Npb25zQ29tcGxldGVkOiB0aGlzLnJlY29yZC5zZXNzaW9uc0NvbXBsZXRlZCArIDEsXG4gICAgICBiZXN0QWNjdXJhY3k6IE1hdGgubWF4KHRoaXMucmVjb3JkLmJlc3RBY2N1cmFjeSwgYWNjdXJhY3kpLFxuICAgIH07XG4gICAgdGhpcy5yZW5kZXJCZXN0UmVjb3JkKCk7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2NsaW5pY19yZWNvcmRfdjEnLCB0aGlzLnJlY29yZCk7XG5cbiAgICB0aGlzLmRlc2sudHJpZ2dlckdvbGRTdGFyQnVyc3Qod2luZG93LmlubmVyV2lkdGggKiAwLjUsIHdpbmRvdy5pbm5lckhlaWdodCAqIDAuMzIpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3Rhcl9zcGFya2xlJywgMC45KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd01lbnRvcihtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLm1lbnRvck1lc3NhZ2UudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMubWVudG9yQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgaGlkZU1lbnRvcigpOiB2b2lkIHtcbiAgICB0aGlzLm1lbnRvckNhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TG9vcCgpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgY29uc3QgdGljayA9IChub3c6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAobm93IC0gdGhpcy5sYXN0VGltZSkgLyAxMDAwKSk7XG4gICAgICB0aGlzLmxhc3RUaW1lID0gbm93O1xuICAgICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLmRlc2suc3RlcChkdCk7XG4gICAgICB9XG4gICAgICB0aGlzLmRlc2sucmVuZGVyKCk7XG4gICAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHB1YmxpYyBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgdGhpcy5kZXNrLnN0ZXAoZHQpO1xuICAgIH1cbiAgICB0aGlzLmRlc2sucmVuZGVyKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgY2FzZUluZGV4OiB0aGlzLmNhc2VJbmRleCxcbiAgICAgIHRvdGFsQ2FzZXM6IERSQUZUX0NBU0VTLmxlbmd0aCxcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgc3RhcnNFYXJuZWQ6IHRoaXMuc3RhcnNFYXJuZWQsXG4gICAgICBzZWxlY3RlZFBhcmFncmFwaDogdGhpcy5zZWxlY3RlZFBhcmFncmFwaCxcbiAgICAgIHNlbGVjdGVkQ3JpdGVyaW9uOiB0aGlzLnNlbGVjdGVkQ3JpdGVyaW9uLFxuICAgICAgc2VsZWN0ZWRPcHRpb25JZDogdGhpcy5zZWxlY3RlZE9wdGlvbklkLFxuICAgICAgcnVicmljOiB7IC4uLnRoaXMucnVicmljIH0sXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnBvaW50ZXJYKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnBvaW50ZXJZKSxcbiAgICAgICAgc3RhbXBBcm1lZDogdGhpcy5zdGFtcEFybWVkLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgc2VsZi5zaW0oc2Vjb25kcyk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRDbGluaWMoKSB7XG4gICAgICAgIHNlbGYuc3RhcnRDbGluaWMoKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RQYXJhZ3JhcGgoaWQ6IFBhcmFncmFwaElkKSB7XG4gICAgICAgIHNlbGYuc2VsZWN0UGFyYWdyYXBoKGlkKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RDcml0ZXJpb24oY3JpdGVyaW9uOiBSdWJyaWNDcml0ZXJpb24pIHtcbiAgICAgICAgc2VsZi5zZWxlY3RDcml0ZXJpb24oY3JpdGVyaW9uKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RPcHRpb24ob3B0aW9uSWQ6IHN0cmluZykge1xuICAgICAgICBzZWxmLnNlbGVjdE9wdGlvbihvcHRpb25JZCk7XG4gICAgICB9LFxuICAgICAgc3VibWl0RGlhZ25vc2lzKCkge1xuICAgICAgICByZXR1cm4gc2VsZi5zdWJtaXREaWFnbm9zaXMoKTtcbiAgICAgIH0sXG4gICAgICBhcHBseVN0YW1wKCkge1xuICAgICAgICByZXR1cm4gc2VsZi5hcHBseVN0YW1wKCk7XG4gICAgICB9LFxuICAgICAgbmV4dERyYWZ0KCkge1xuICAgICAgICBzZWxmLm5leHREcmFmdCgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgaWYgZm9udHMgQVBJIGlzIHVuYXZhaWxhYmxlXG4gIH1cbiAgbmV3IENyaXRpcXVlQ2xpbmljR2FtZSgpO1xufVxuXG5pZiAoZG9jdW1lbnQucmVhZHlTdGF0ZSA9PT0gJ2xvYWRpbmcnKSB7XG4gIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB2b2lkIGJvb3QoKSk7XG59IGVsc2Uge1xuICB2b2lkIGJvb3QoKTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1Ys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
