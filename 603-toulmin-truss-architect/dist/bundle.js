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
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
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

  // src/cases.ts
  var TOULMIN_CASES = [
    {
      id: "transit-zoning",
      code: "CASE 01 // MUN-402",
      title: "Urban Transit Corridor Zoning",
      brief: "Draft a municipal zoning argument permitting four-story mixed-use housing within half a mile of rapid transit stations.",
      rebuttal: "Rural towns and designated historic districts lack high-capacity transit and face severe infrastructure strain under blanket upzoning.",
      beamOptions: [
        {
          id: "c1-grounds",
          slot: "grounds",
          tag: "DATA BEAM",
          text: "Metro surveys show 74% of new transit-adjacent apartments cut household car trips by half while lowering commuter housing costs.",
          isCorrect: true
        },
        {
          id: "c1-claim",
          slot: "claim",
          tag: "POLICY BEAM",
          text: "The city council should authorize four-story mixed-use housing within half a mile of rapid transit hubs.",
          isCorrect: true
        },
        {
          id: "c1-distractor",
          slot: "grounds",
          tag: "OPINION BEAM",
          text: "Several downtown architects prefer modern glass facades over traditional suburban brick townhouses.",
          isCorrect: false,
          failureReason: "Aesthetic preference is not verifiable policy evidence. Grounds must supply empirical data directly supporting the Claim."
        }
      ],
      warrantOptions: [
        {
          id: "c1-w-ok",
          slot: "warrant",
          tag: "KEYSTONE A",
          text: "Policies that reliably cut traffic congestion and improve housing affordability merit zoning approval where transit capacity exists.",
          isCorrect: true
        },
        {
          id: "c1-w-bad1",
          slot: "warrant",
          tag: "KEYSTONE B",
          text: "Any building taller than three stories automatically eliminates all traffic across an entire metropolitan region.",
          isCorrect: false,
          failureReason: "Warrant Fracture (Overgeneralization): Tall buildings alone do not eliminate region-wide traffic without transit access."
        },
        {
          id: "c1-w-bad2",
          slot: "warrant",
          tag: "KEYSTONE C",
          text: "City councils must approve every private real estate proposal regardless of neighborhood infrastructure.",
          isCorrect: false,
          failureReason: "Warrant Fracture (Unrelated Premise): Rubber-stamping all private projects does not logically connect transit-trip data to zoning reform."
        }
      ],
      backingOptions: [
        {
          id: "c1-b-ok",
          slot: "backing",
          tag: "STATUTORY BACKING",
          text: "State Transit-Oriented Development Act \xA714 & a 10-year Regional Planning Board audit confirm ridership gains fund local utility upgrades.",
          isCorrect: true
        },
        {
          id: "c1-b-bad1",
          slot: "backing",
          tag: "ANECDOTAL BACKING",
          text: "A local blog post praised a caf\xE9 that opened beneath an apartment building last summer.",
          isCorrect: false,
          failureReason: "Backing Fracture (Weak Authority): A single informal blog post cannot substantiate a municipal zoning warrant under legal scrutiny."
        },
        {
          id: "c1-b-bad2",
          slot: "backing",
          tag: "UNRELATED BACKING",
          text: "The 1998 Highway Signage Manual specifies reflective green paint for interstate exit boards.",
          isCorrect: false,
          failureReason: "Backing Fracture (Off-Topic): Highway signage standards do not validate transit-oriented housing density."
        }
      ],
      qualifierOptions: [
        {
          id: "c1-q-ok",
          slot: "qualifier",
          tag: "SCOPE CLAMP A",
          text: "In most high-capacity urban transit corridors, excluding protected historic landmarks and rural zones.",
          isCorrect: true
        },
        {
          id: "c1-q-bad1",
          slot: "qualifier",
          tag: "SCOPE CLAMP B",
          text: "In every parcel across the entire state without exception or local infrastructure review.",
          isCorrect: false,
          failureReason: "Qualifier Fracture (Absolutist Overreach): Leaving zero exemptions lets the rural and historic-district rebuttal shatter your claim."
        },
        {
          id: "c1-q-bad2",
          slot: "qualifier",
          tag: "SCOPE CLAMP C",
          text: "Only on weekends when commuter trains operate on reduced holiday schedules.",
          isCorrect: false,
          failureReason: "Qualifier Fracture (Illogical Scope): Zoning housing by weekend train schedules fails to address the rural/historic rebuttal."
        }
      ],
      codifiedStandard: {
        code: "STD-402",
        title: "Transit-Corridor Density Standard",
        summary: "Authorizes mixed-use transit zoning where ridership data and infrastructure audits hold, carving out rural and historic protections."
      }
    },
    {
      id: "student-press",
      code: "CASE 02 // EDU-218",
      title: "Student Press Civic Protections",
      brief: "Construct a school district policy protecting student journalists who report on public school board budgets and campus governance.",
      rebuttal: "Courts allow narrow administrative restraint when speech causes material classroom disruption or constitutes defamation.",
      beamOptions: [
        {
          id: "c2-grounds",
          slot: "grounds",
          tag: "DATA BEAM",
          text: "A five-state civic education study found student-run papers with editorial independence raised voter readiness by 31% with no rise in campus discipline.",
          isCorrect: true
        },
        {
          id: "c2-claim",
          slot: "claim",
          tag: "POLICY BEAM",
          text: "The district should prohibit prior administrative censorship of student journalism covering public campus and board affairs.",
          isCorrect: true
        },
        {
          id: "c2-distractor",
          slot: "grounds",
          tag: "IRRELEVANT BEAM",
          text: "The high school yearbook committee ordered glossy hardcover bindings for the spring edition.",
          isCorrect: false,
          failureReason: "Yearbook printing choices provide no logical Grounds for editorial press protections."
        }
      ],
      warrantOptions: [
        {
          id: "c2-w-ok",
          slot: "warrant",
          tag: "KEYSTONE A",
          text: "Educational policies that measurably strengthen civic literacy without harming school order should be safeguarded from arbitrary censorship.",
          isCorrect: true
        },
        {
          id: "c2-w-bad1",
          slot: "warrant",
          tag: "KEYSTONE B",
          text: "Students should be legally exempt from all defamation and libel laws while on school grounds.",
          isCorrect: false,
          failureReason: "Warrant Fracture (False Premise): Press independence does not grant immunity from defamation or libel."
        },
        {
          id: "c2-w-bad2",
          slot: "warrant",
          tag: "KEYSTONE C",
          text: "Administrators are never allowed to read any printed material distributed inside a school.",
          isCorrect: false,
          failureReason: "Warrant Fracture (Strawman): Reading campus publications is not the same as prior censorship."
        }
      ],
      backingOptions: [
        {
          id: "c2-b-ok",
          slot: "backing",
          tag: "STATUTORY BACKING",
          text: "Fourteen state Student Free Expression Acts and appellate precedent affirm civic reporting is core educational speech.",
          isCorrect: true
        },
        {
          id: "c2-b-bad1",
          slot: "backing",
          tag: "WEAK BACKING",
          text: "Three seniors signed a petition saying they enjoy reading the sports column on Fridays.",
          isCorrect: false,
          failureReason: "Backing Fracture (Insufficient Support): A three-student petition about sports columns cannot anchor a constitutional speech warrant."
        },
        {
          id: "c2-b-bad2",
          slot: "backing",
          tag: "OFF-TOPIC BACKING",
          text: "District cafeteria guidelines require two servings of fruit during lunch periods.",
          isCorrect: false,
          failureReason: "Backing Fracture (Irrelevant Authority): Nutrition rules have no bearing on student journalism rights."
        }
      ],
      qualifierOptions: [
        {
          id: "c2-q-ok",
          slot: "qualifier",
          tag: "SCOPE CLAMP A",
          text: "Provided articles are non-libelous and do not incite material disruption of classroom instruction.",
          isCorrect: true
        },
        {
          id: "c2-q-bad1",
          slot: "qualifier",
          tag: "SCOPE CLAMP B",
          text: "Under all circumstances, even if an article publishes fabricated accusations or disrupts emergency drills.",
          isCorrect: false,
          failureReason: "Qualifier Fracture (Fails Rebuttal): Protecting defamation and material disruption fails judicial scrutiny."
        },
        {
          id: "c2-q-bad2",
          slot: "qualifier",
          tag: "SCOPE CLAMP C",
          text: "Only if the newspaper prints fewer than four pages per semester.",
          isCorrect: false,
          failureReason: "Qualifier Fracture (Arbitrary Limit): Page count does not address disruption or defamation exceptions."
        }
      ],
      codifiedStandard: {
        code: "STD-218",
        title: "Civic Student Press Charter",
        summary: "Protects independent student reporting on public affairs while preserving narrow safeguards against defamation and material disruption."
      }
    },
    {
      id: "water-standards",
      code: "CASE 03 // ENV-509",
      title: "Municipal Water Line Standards",
      brief: "Build a public-health ordinance accelerating replacement of aging lead water service lines in older residential corridors.",
      rebuttal: "Post-1986 copper-plumbed subdivisions show zero lead risk and would face unnecessary street excavation and rate hikes.",
      beamOptions: [
        {
          id: "c3-grounds",
          slot: "grounds",
          tag: "DATA BEAM",
          text: "Water utility sampling detected elevated lead levels in 42% of pre-1978 service lines, while copper replacements cut contamination by 96%.",
          isCorrect: true
        },
        {
          id: "c3-claim",
          slot: "claim",
          tag: "POLICY BEAM",
          text: "The utility board should enact a five-year mandatory replacement schedule for legacy lead service lines.",
          isCorrect: true
        },
        {
          id: "c3-distractor",
          slot: "grounds",
          tag: "FLAWED BEAM",
          text: "Bottled sparkling water sales rose 12% at neighborhood grocery stores last quarter.",
          isCorrect: false,
          failureReason: "Retail beverage trends do not establish municipal pipe contamination Grounds."
        }
      ],
      warrantOptions: [
        {
          id: "c3-w-ok",
          slot: "warrant",
          tag: "KEYSTONE A",
          text: "When municipal infrastructure poses a documented toxic health hazard with a proven engineering fix, targeted replacement is a core public duty.",
          isCorrect: true
        },
        {
          id: "c3-w-bad1",
          slot: "warrant",
          tag: "KEYSTONE B",
          text: "Every underground utility pipe must be dug up every five years regardless of material or safety.",
          isCorrect: false,
          failureReason: "Warrant Fracture (Excessive Premise): Replacing safe pipes every five years is fiscally indefensible and unsupported by the Grounds."
        },
        {
          id: "c3-w-bad2",
          slot: "warrant",
          tag: "KEYSTONE C",
          text: "Water utilities should prioritize cosmetic sidewalk paving over drinking-water chemistry.",
          isCorrect: false,
          failureReason: "Warrant Fracture (Contradiction): This reverses the public-health logic linking lead data to pipe replacement."
        }
      ],
      backingOptions: [
        {
          id: "c3-b-ok",
          slot: "backing",
          tag: "STATUTORY BACKING",
          text: "Federal Safe Drinking Water Act rules and EPA Lead-and-Copper engineering benchmarks verify full line replacement prevents neurological harm.",
          isCorrect: true
        },
        {
          id: "c3-b-bad1",
          slot: "backing",
          tag: "WEAK BACKING",
          text: "A contractor claimed his crew prefers excavating older neighborhoods in spring weather.",
          isCorrect: false,
          failureReason: "Backing Fracture (Self-Interested Anecdote): Contractor preference does not validate a public-health mandate."
        },
        {
          id: "c3-b-bad2",
          slot: "backing",
          tag: "OFF-TOPIC BACKING",
          text: "Municipal park ordinances close public fountains after 10 PM in winter.",
          isCorrect: false,
          failureReason: "Backing Fracture (Irrelevant): Park fountain hours do not substantiate residential water safety engineering."
        }
      ],
      qualifierOptions: [
        {
          id: "c3-q-ok",
          slot: "qualifier",
          tag: "SCOPE CLAMP A",
          text: "Targeted to verified pre-1986 lead-bearing corridors, exempting certified post-1986 copper subdivisions.",
          isCorrect: true
        },
        {
          id: "c3-q-bad1",
          slot: "qualifier",
          tag: "SCOPE CLAMP B",
          text: "Across every street in the city simultaneously, including newly built copper developments.",
          isCorrect: false,
          failureReason: "Qualifier Fracture (Ignores Rebuttal): Excavating verified safe post-1986 subdivisions wastes funds and triggers the rebuttal."
        },
        {
          id: "c3-q-bad2",
          slot: "qualifier",
          tag: "SCOPE CLAMP C",
          text: "Only on voluntary opt-in for commercial car washes.",
          isCorrect: false,
          failureReason: "Qualifier Fracture (Under-Scoped): Limiting to car washes abandons residential drinking-water protection."
        }
      ],
      codifiedStandard: {
        code: "STD-509",
        title: "Targeted Lead-Line Remediation Rule",
        summary: "Mandates accelerated replacement in verified pre-1986 corridors while exempting certified modern copper subdivisions."
      }
    },
    {
      id: "algo-hiring",
      code: "CASE 04 // LAB-714",
      title: "Algorithmic Hiring Audit Standard",
      brief: "Establish a labor transparency rule requiring independent bias audits for automated resume-screening software.",
      rebuttal: "Small family businesses hiring manually without automated software would be crippled by costly enterprise audit fees.",
      beamOptions: [
        {
          id: "c4-grounds",
          slot: "grounds",
          tag: "DATA BEAM",
          text: "Independent labor audits revealed unaudited hiring algorithms rejected qualified candidates from underrepresented ZIP codes at 2.4\xD7 the rate of manual review.",
          isCorrect: true
        },
        {
          id: "c4-claim",
          slot: "claim",
          tag: "POLICY BEAM",
          text: "Regulators should require annual independent bias audits and applicant notice for automated hiring tools.",
          isCorrect: true
        },
        {
          id: "c4-distractor",
          slot: "grounds",
          tag: "IRRELEVANT BEAM",
          text: "Most corporate offices upgraded their breakroom espresso machines to touchscreen models.",
          isCorrect: false,
          failureReason: "Office hardware preferences have zero evidentiary connection to hiring discrimination."
        }
      ],
      warrantOptions: [
        {
          id: "c4-w-ok",
          slot: "warrant",
          tag: "KEYSTONE A",
          text: "Automated screening systems that systematically replicate unlawful disparities require verifiable oversight to uphold equal employment opportunity.",
          isCorrect: true
        },
        {
          id: "c4-w-bad1",
          slot: "warrant",
          tag: "KEYSTONE B",
          text: "All computer software used in any workplace must be banned in favor of handwritten paper ledgers.",
          isCorrect: false,
          failureReason: "Warrant Fracture (False Dilemma): Auditing hiring algorithms does not require banning all workplace computers."
        },
        {
          id: "c4-w-bad2",
          slot: "warrant",
          tag: "KEYSTONE C",
          text: "Software vendors should be allowed to grade their own fairness in secret without data.",
          isCorrect: false,
          failureReason: "Warrant Fracture (Contradiction): Secret self-grading contradicts the Claim for independent audits."
        }
      ],
      backingOptions: [
        {
          id: "c4-b-ok",
          slot: "backing",
          tag: "STATUTORY BACKING",
          text: "Title VII disparate-impact doctrine and NYC Local Law 144 compliance benchmarks confirm external audits catch proxy bias early.",
          isCorrect: true
        },
        {
          id: "c4-b-bad1",
          slot: "backing",
          tag: "WEAK BACKING",
          text: "An anonymous forum comment speculated that robots dislike two-page resumes.",
          isCorrect: false,
          failureReason: "Backing Fracture (Unverified Rumor): Anonymous forum speculation cannot legally support a labor audit standard."
        },
        {
          id: "c4-b-bad2",
          slot: "backing",
          tag: "OFF-TOPIC BACKING",
          text: "Maritime shipping treaties regulate container weight limits at coastal ports.",
          isCorrect: false,
          failureReason: "Backing Fracture (Irrelevant): Maritime container rules do not support employment transparency."
        }
      ],
      qualifierOptions: [
        {
          id: "c4-q-ok",
          slot: "qualifier",
          tag: "SCOPE CLAMP A",
          text: "For mid-to-large employers deploying automated decision tools, exempting small businesses using manual hiring.",
          isCorrect: true
        },
        {
          id: "c4-q-bad1",
          slot: "qualifier",
          tag: "SCOPE CLAMP B",
          text: "For every employer with at least one employee, even neighborhood shops hiring purely by hand.",
          isCorrect: false,
          failureReason: "Qualifier Fracture (Fails Rebuttal): Forcing manual small businesses to pay enterprise software audit fees shatters proportionality."
        },
        {
          id: "c4-q-bad2",
          slot: "qualifier",
          tag: "SCOPE CLAMP C",
          text: "Only for unpaid summer internships lasting under two weeks.",
          isCorrect: false,
          failureReason: "Qualifier Fracture (Arbitrary Narrowing): Ignoring full-time automated hiring leaves the core harm unaddressed."
        }
      ],
      codifiedStandard: {
        code: "STD-714",
        title: "Algorithmic Employment Audit Standard",
        summary: "Requires annual external bias audits and notice for automated hiring tools while exempting manual small-business employers."
      }
    },
    {
      id: "civic-archives",
      code: "CASE 05 // CIV-881",
      title: "Public Digital Archive Access",
      brief: "Codify a civic open-access rule requiring publicly funded municipal research and environmental reports to be published in free digital libraries.",
      rebuttal: "Unredacted release of active private medical records or copyrighted third-party textbooks violates privacy and IP statutes.",
      beamOptions: [
        {
          id: "c5-grounds",
          slot: "grounds",
          tag: "DATA BEAM",
          text: "Library access logs show open-access municipal datasets doubled local STEM student research projects and cut small-firm compliance costs by 28%.",
          isCorrect: true
        },
        {
          id: "c5-claim",
          slot: "claim",
          tag: "POLICY BEAM",
          text: "The city should publish taxpayer-funded research and environmental datasets in a free, searchable public digital archive.",
          isCorrect: true
        },
        {
          id: "c5-distractor",
          slot: "grounds",
          tag: "OPINION BEAM",
          text: "Printed encyclopedias look distinguished on wooden bookshelves in city hall.",
          isCorrect: false,
          failureReason: "Decorative shelf appeal is not verifiable policy evidence for digital archive access."
        }
      ],
      warrantOptions: [
        {
          id: "c5-w-ok",
          slot: "warrant",
          tag: "KEYSTONE A",
          text: "Information produced with public tax dollars belongs to the public commons whenever open access advances civic education and transparency.",
          isCorrect: true
        },
        {
          id: "c5-w-bad1",
          slot: "warrant",
          tag: "KEYSTONE B",
          text: "All private citizens must upload their personal diaries and medical files to city servers.",
          isCorrect: false,
          failureReason: "Warrant Fracture (Extreme Overreach): Publicly funded reports are distinct from private personal or medical records."
        },
        {
          id: "c5-w-bad2",
          slot: "warrant",
          tag: "KEYSTONE C",
          text: "Paywalls are always illegal for private bookstores and independent novelists.",
          isCorrect: false,
          failureReason: "Warrant Fracture (Misplaced Scope): The Claim covers taxpayer-funded civic research, not private book sales."
        }
      ],
      backingOptions: [
        {
          id: "c5-b-ok",
          slot: "backing",
          tag: "STATUTORY BACKING",
          text: "Federal Open Government Data Act principles and state Freedom of Information statutes affirm machine-readable public records.",
          isCorrect: true
        },
        {
          id: "c5-b-bad1",
          slot: "backing",
          tag: "WEAK BACKING",
          text: "A newsletter joked that PDFs are easier to carry than filing cabinets.",
          isCorrect: false,
          failureReason: "Backing Fracture (Informal Joke): Casual humor cannot serve as statutory or empirical backing."
        },
        {
          id: "c5-b-bad2",
          slot: "backing",
          tag: "OFF-TOPIC BACKING",
          text: "Aviation regulations require pilots to log night-flight simulator hours.",
          isCorrect: false,
          failureReason: "Backing Fracture (Unrelated): Aviation rules have no connection to municipal digital archives."
        }
      ],
      qualifierOptions: [
        {
          id: "c5-q-ok",
          slot: "qualifier",
          tag: "SCOPE CLAMP A",
          text: "For taxpayer-funded civic datasets, subject to privacy redactions and active third-party copyright exclusions.",
          isCorrect: true
        },
        {
          id: "c5-q-bad1",
          slot: "qualifier",
          tag: "SCOPE CLAMP B",
          text: "Without redaction of personal health records or respect for copyrighted textbooks.",
          isCorrect: false,
          failureReason: "Qualifier Fracture (Statutory Violation): Ignoring privacy redactions and copyright triggers the adverse precedent rebuttal."
        },
        {
          id: "c5-q-bad2",
          slot: "qualifier",
          tag: "SCOPE CLAMP C",
          text: "Accessible only in person on a single desktop terminal during leap years.",
          isCorrect: false,
          failureReason: "Qualifier Fracture (Defeats Claim): Restricting access to leap years nullifies the open digital archive."
        }
      ],
      codifiedStandard: {
        code: "STD-881",
        title: "Civic Open-Archive Standard",
        summary: "Publishes taxpayer-funded research in free digital archives while enforcing strict personal privacy redactions and copyright boundaries."
      }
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

  // src/audio.ts
  var StudioAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.72,
        muteStorageKey: "toulmin_truss_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load({
          bgm: "assets/audio/blueprint_bgm.mp3",
          beamSnap: "assets/audio/sfx_beam_snap.wav",
          keystoneLock: "assets/audio/sfx_keystone_lock.wav",
          glassCrack: "assets/audio/sfx_glass_crack.wav",
          codifyStamp: "assets/audio/sfx_codify_stamp.wav",
          uiClick: "assets/audio/sfx_ui_click.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    playBeamSnap() {
      this.manager.playSfx("beamSnap", { volume: 0.75, jitter: 0.04 });
    }
    playKeystoneLock() {
      this.manager.playSfx("keystoneLock", { volume: 0.8 });
    }
    playGlassCrack() {
      this.manager.playSfx("glassCrack", { volume: 0.88 });
    }
    playCodifyStamp() {
      this.manager.playSfx("codifyStamp", { volume: 0.85 });
    }
    playUiClick() {
      this.manager.playSfx("uiClick", { volume: 0.55, jitter: 0.03 });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/trussCanvas.ts
  var TrussCanvasRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    bgImg = new Image();
    bgReady = false;
    keystoneImg = new Image();
    keystoneReady = false;
    sealImg = new Image();
    sealReady = false;
    slotCenters = {
      grounds: { x: 280, y: 360 },
      warrant: { x: 640, y: 360 },
      claim: { x: 1e3, y: 360 },
      backing: { x: 640, y: 500 },
      qualifier: { x: 960, y: 230 }
    };
    rebuttalOrigin = { x: 880, y: 120 };
    shards = [];
    cracks = [];
    crackOrigin = null;
    crackAlpha = 0;
    flashCrimson = 0;
    flashGold = 0;
    shakeTimer = 0;
    rings = [];
    sealPopTimer = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context for truss canvas");
      }
      this.ctx = ctx;
      this.bgImg.onload = () => {
        this.bgReady = true;
      };
      this.bgImg.src = "assets/backgrounds/blueprint_desk.png";
      this.keystoneImg.onload = () => {
        this.keystoneReady = true;
      };
      this.keystoneImg.src = "assets/sprites/keystone_emblem.png";
      this.sealImg.onload = () => {
        this.sealReady = true;
      };
      this.sealImg.src = "assets/sprites/codification_seal.png";
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth || 1280;
      this.height = window.innerHeight || 720;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    syncAnchors(slotEls, rebuttalEl) {
      const keys = ["grounds", "warrant", "claim", "backing", "qualifier"];
      for (const k of keys) {
        const rect = slotEls[k].getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          this.slotCenters[k] = {
            x: rect.left + rect.width * 0.5,
            y: rect.top + rect.height * 0.5
          };
        }
      }
      if (rebuttalEl) {
        const r = rebuttalEl.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          this.rebuttalOrigin = {
            x: r.left + r.width * 0.5,
            y: r.bottom
          };
        }
      }
    }
    triggerSnapPulse(slot, color = "#38d9ff") {
      const pt = this.slotCenters[slot];
      this.rings.push({
        x: pt.x,
        y: pt.y,
        radius: 18,
        maxRadius: 115,
        life: 0.45,
        maxLife: 0.45,
        color
      });
    }
    triggerFracture(slot) {
      const origin = this.slotCenters[slot];
      this.crackOrigin = { ...origin };
      this.crackAlpha = 1;
      this.flashCrimson = 0.85;
      this.shakeTimer = 0.42;
      this.cracks = [];
      const branchCount = 11;
      for (let i = 0; i < branchCount; i++) {
        const baseAngle = i / branchCount * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const pts = [{ x: origin.x, y: origin.y }];
        let cx = origin.x;
        let cy = origin.y;
        let angle = baseAngle;
        const segs = 4 + Math.floor(Math.random() * 3);
        for (let s = 0; s < segs; s++) {
          const len = 26 + Math.random() * 34;
          angle += (Math.random() - 0.5) * 0.52;
          cx += Math.cos(angle) * len;
          cy += Math.sin(angle) * len;
          pts.push({ x: cx, y: cy });
        }
        this.cracks.push({ points: pts });
      }
      for (let i = 0; i < 36; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 95 + Math.random() * 260;
        this.shards.push({
          x: origin.x + (Math.random() - 0.5) * 26,
          y: origin.y + (Math.random() - 0.5) * 26,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 5 + Math.random() * 9,
          angle: Math.random() * Math.PI * 2,
          vAngle: (Math.random() - 0.5) * 11,
          life: 0.65 + Math.random() * 0.45,
          maxLife: 1.1,
          color: i % 3 === 0 ? "#ff3b5c" : "#7ae8ff"
        });
      }
      this.rings.push({
        x: origin.x,
        y: origin.y,
        radius: 20,
        maxRadius: 210,
        life: 0.55,
        maxLife: 0.55,
        color: "#ff3b5c"
      });
    }
    clearFracture() {
      this.crackAlpha = 0;
      this.cracks = [];
      this.crackOrigin = null;
    }
    triggerCodify() {
      this.clearFracture();
      this.flashGold = 0.65;
      this.sealPopTimer = 1.4;
      const center = this.slotCenters.warrant;
      for (let i = 0; i < 3; i++) {
        this.rings.push({
          x: center.x,
          y: center.y,
          radius: 24 + i * 18,
          maxRadius: 340 + i * 60,
          life: 0.75 + i * 0.14,
          maxLife: 0.75 + i * 0.14,
          color: i % 2 === 0 ? "#f5b942" : "#38d9ff"
        });
      }
    }
    step(dt) {
      const safeDt = Math.min(Math.max(dt, 0), 0.1);
      this.time += safeDt;
      if (this.flashCrimson > 0) this.flashCrimson = Math.max(0, this.flashCrimson - safeDt * 1.9);
      if (this.flashGold > 0) this.flashGold = Math.max(0, this.flashGold - safeDt * 1.2);
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - safeDt);
      if (this.sealPopTimer > 0) this.sealPopTimer = Math.max(0, this.sealPopTimer - safeDt);
      if (this.crackAlpha > 0.35) {
        this.crackAlpha = Math.max(0.35, this.crackAlpha - safeDt * 0.25);
      }
      for (let i = this.shards.length - 1; i >= 0; i--) {
        const s = this.shards[i];
        s.x += s.vx * safeDt;
        s.y += s.vy * safeDt;
        s.vx *= 0.96;
        s.vy *= 0.96;
        s.angle += s.vAngle * safeDt;
        s.life -= safeDt;
        if (s.life <= 0) {
          this.shards.splice(i, 1);
        }
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life -= safeDt;
        const t = 1 - Math.max(0, r.life / r.maxLife);
        r.radius = 18 + (r.maxRadius - 18) * (1 - Math.pow(1 - t, 3));
        if (r.life <= 0) {
          this.rings.splice(i, 1);
        }
      }
    }
    render(state) {
      const ctx = this.ctx;
      ctx.save();
      if (this.shakeTimer > 0) {
        const mag = this.shakeTimer / 0.42 * 9;
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }
      this.drawBackground(ctx);
      this.drawBlueprintReticle(ctx, state);
      if (state.isTitle) {
        this.drawTitleShowcaseTruss(ctx);
      } else {
        this.drawActiveTruss(ctx, state);
      }
      for (const r of this.rings) {
        const alpha = Math.max(0, r.life / r.maxLife);
        ctx.save();
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = alpha * 0.8;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (this.crackOrigin && this.cracks.length > 0 && this.crackAlpha > 0) {
        this.drawGlassCracks(ctx);
      }
      for (const s of this.shards) {
        const alpha = Math.max(0, Math.min(1, s.life / (s.maxLife * 0.6)));
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.moveTo(0, -s.size);
        ctx.lineTo(s.size * 0.65, s.size * 0.5);
        ctx.lineTo(-s.size * 0.55, s.size * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (this.sealPopTimer > 0 && this.sealReady && !state.isTitle) {
        const center = this.slotCenters.warrant;
        const t = 1 - this.sealPopTimer / 1.4;
        const scale = t < 0.2 ? 1.5 - t * 2.5 : 1;
        const alpha = this.sealPopTimer < 0.35 ? this.sealPopTimer / 0.35 : 0.9;
        ctx.save();
        ctx.translate(center.x, center.y);
        ctx.scale(scale, scale);
        ctx.globalAlpha = alpha;
        ctx.drawImage(this.sealImg, -72, -72, 144, 144);
        ctx.restore();
      }
      if (this.flashCrimson > 0) {
        const grad = ctx.createRadialGradient(
          this.width * 0.5,
          this.height * 0.5,
          this.height * 0.15,
          this.width * 0.5,
          this.height * 0.5,
          this.width * 0.65
        );
        grad.addColorStop(0, `rgba(255, 59, 92, ${this.flashCrimson * 0.14})`);
        grad.addColorStop(1, `rgba(255, 24, 62, ${this.flashCrimson * 0.55})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      if (this.flashGold > 0) {
        const grad = ctx.createRadialGradient(
          this.width * 0.5,
          this.height * 0.5,
          40,
          this.width * 0.5,
          this.height * 0.5,
          this.width * 0.65
        );
        grad.addColorStop(0, `rgba(245, 185, 66, ${this.flashGold * 0.28})`);
        grad.addColorStop(1, "rgba(56, 217, 255, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      ctx.restore();
    }
    drawBackground(ctx) {
      ctx.fillStyle = "#06101d";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgReady) {
        const imgAspect = this.bgImg.width / this.bgImg.height;
        const viewAspect = this.width / this.height;
        let drawW = this.width;
        let drawH = this.height;
        let ox = 0;
        let oy = 0;
        if (viewAspect > imgAspect) {
          drawH = this.width / imgAspect;
          oy = (this.height - drawH) * 0.5;
        } else {
          drawW = this.height * imgAspect;
          ox = (this.width - drawW) * 0.5;
        }
        ctx.save();
        ctx.globalAlpha = 0.88;
        ctx.drawImage(this.bgImg, ox, oy, drawW, drawH);
        ctx.restore();
      }
      const vig = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.5,
        this.height * 0.2,
        this.width * 0.5,
        this.height * 0.5,
        this.width * 0.72
      );
      vig.addColorStop(0, "rgba(6, 16, 29, 0.12)");
      vig.addColorStop(1, "rgba(3, 9, 18, 0.58)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    drawBlueprintReticle(ctx, state) {
      const cx = state.isTitle ? this.width * 0.5 : this.slotCenters.warrant.x;
      const cy = state.isTitle ? this.height * 0.5 : this.slotCenters.warrant.y;
      const baseR = Math.min(this.width, this.height) * 0.24;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.time * 0.08);
      ctx.strokeStyle = state.phase === "codified" ? "rgba(245, 185, 66, 0.25)" : state.phase === "fractured" ? "rgba(255, 59, 92, 0.24)" : "rgba(56, 217, 255, 0.16)";
      ctx.lineWidth = 1.25;
      ctx.setLineDash([8, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, baseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(-this.time * 0.15);
      ctx.setLineDash([4, 16]);
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 0.74, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawTitleShowcaseTruss(ctx) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.5;
      const spanX = Math.min(340, this.width * 0.34);
      const spanY = Math.min(150, this.height * 0.22);
      const g = { x: cx - spanX, y: cy };
      const w = { x: cx, y: cy };
      const c = { x: cx + spanX, y: cy };
      const b = { x: cx, y: cy + spanY };
      const q = { x: cx + spanX * 0.65, y: cy - spanY };
      this.drawTrussMember(ctx, g, w, "#38d9ff", true, true);
      this.drawTrussMember(ctx, w, c, "#38d9ff", true, true);
      this.drawTrussMember(ctx, b, w, "#34e0a1", true, true);
      this.drawTrussMember(ctx, b, g, "rgba(56,217,255,0.45)", true, false);
      this.drawTrussMember(ctx, b, c, "rgba(56,217,255,0.45)", true, false);
      this.drawTrussMember(ctx, q, c, "#f5b942", true, true);
      this.drawTrussMember(ctx, q, w, "rgba(245,185,66,0.4)", true, false);
      if (this.keystoneReady) {
        ctx.save();
        ctx.globalAlpha = 0.28 + Math.sin(this.time * 2.2) * 0.08;
        ctx.drawImage(this.keystoneImg, cx - 58, cy - 58, 116, 116);
        ctx.restore();
      }
    }
    drawActiveTruss(ctx, state) {
      const g = this.slotCenters.grounds;
      const w = this.slotCenters.warrant;
      const c = this.slotCenters.claim;
      const b = this.slotCenters.backing;
      const q = this.slotCenters.qualifier;
      const isCodified = state.phase === "codified";
      const mainColor = isCodified ? "#f5b942" : "#38d9ff";
      const supportColor = isCodified ? "#f5b942" : "#34e0a1";
      this.drawTrussMember(
        ctx,
        g,
        b,
        state.filledSlots.grounds && state.filledSlots.backing ? supportColor : "rgba(56,217,255,0.2)",
        state.filledSlots.grounds && state.filledSlots.backing,
        false
      );
      this.drawTrussMember(
        ctx,
        c,
        b,
        state.filledSlots.claim && state.filledSlots.backing ? supportColor : "rgba(56,217,255,0.2)",
        state.filledSlots.claim && state.filledSlots.backing,
        false
      );
      this.drawTrussMember(
        ctx,
        g,
        w,
        state.fracturedSlot === "warrant" ? "#ff3b5c" : mainColor,
        state.filledSlots.grounds && state.filledSlots.warrant,
        state.filledSlots.grounds
      );
      this.drawTrussMember(
        ctx,
        w,
        c,
        state.fracturedSlot === "warrant" ? "#ff3b5c" : mainColor,
        state.filledSlots.warrant && state.filledSlots.claim,
        state.filledSlots.claim
      );
      this.drawTrussMember(
        ctx,
        b,
        w,
        state.fracturedSlot === "backing" ? "#ff3b5c" : supportColor,
        state.filledSlots.backing && state.filledSlots.warrant,
        state.filledSlots.backing
      );
      this.drawTrussMember(
        ctx,
        q,
        c,
        state.fracturedSlot === "qualifier" ? "#ff3b5c" : supportColor,
        state.filledSlots.qualifier && state.filledSlots.claim,
        state.filledSlots.qualifier
      );
      if (this.keystoneReady) {
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 3.2);
        const unlocked = state.filledSlots.grounds && state.filledSlots.claim;
        ctx.save();
        ctx.globalAlpha = state.filledSlots.warrant ? 0.34 : unlocked ? 0.22 + pulse * 0.14 : 0.09;
        ctx.drawImage(this.keystoneImg, w.x - 62, w.y - 62, 124, 124);
        ctx.restore();
      }
      const targetPt = {
        x: (w.x + c.x) * 0.5,
        y: w.y - 16
      };
      ctx.save();
      if (state.phase === "testing") {
        const p = state.testProgress;
        const curX = this.rebuttalOrigin.x + (targetPt.x - this.rebuttalOrigin.x) * p;
        const curY = this.rebuttalOrigin.y + (targetPt.y - this.rebuttalOrigin.y) * p;
        ctx.strokeStyle = "#ff3b5c";
        ctx.lineWidth = 4;
        ctx.shadowColor = "#ff3b5c";
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(this.rebuttalOrigin.x, this.rebuttalOrigin.y);
        ctx.lineTo(curX, curY);
        ctx.stroke();
        ctx.fillStyle = "#ffd1da";
        ctx.beginPath();
        ctx.arc(curX, curY, 7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = "rgba(255, 59, 92, 0.32)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 7]);
        ctx.beginPath();
        ctx.moveTo(this.rebuttalOrigin.x, this.rebuttalOrigin.y);
        ctx.lineTo(targetPt.x, targetPt.y);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawTrussMember(ctx, a, b, color, active, pulseFlow) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      if (len < 10) return;
      const nx = -dy / len;
      const ny = dx / len;
      const halfW = active ? 7 : 5;
      ctx.save();
      ctx.strokeStyle = active ? color : "rgba(56, 217, 255, 0.24)";
      ctx.lineWidth = active ? 2.2 : 1.2;
      if (active) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(a.x + nx * halfW, a.y + ny * halfW);
      ctx.lineTo(b.x + nx * halfW, b.y + ny * halfW);
      ctx.moveTo(a.x - nx * halfW, a.y - ny * halfW);
      ctx.lineTo(b.x - nx * halfW, b.y - ny * halfW);
      ctx.stroke();
      const steps = Math.max(4, Math.floor(len / 26));
      ctx.lineWidth = active ? 1.4 : 0.9;
      ctx.globalAlpha = active ? 0.72 : 0.3;
      ctx.beginPath();
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps;
        const t1 = (i + 1) / steps;
        const sign = i % 2 === 0 ? 1 : -1;
        const x0 = a.x + dx * t0 + nx * halfW * sign;
        const y0 = a.y + dy * t0 + ny * halfW * sign;
        const x1 = a.x + dx * t1 - nx * halfW * sign;
        const y1 = a.y + dy * t1 - ny * halfW * sign;
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
      }
      ctx.stroke();
      if (active && pulseFlow) {
        const p = this.time * 0.65 % 1;
        const px = a.x + dx * p;
        const py = a.y + dy * p;
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawGlassCracks(ctx) {
      ctx.save();
      ctx.globalAlpha = this.crackAlpha;
      for (const branch of this.cracks) {
        if (branch.points.length < 2) continue;
        ctx.strokeStyle = "#ff3b5c";
        ctx.lineWidth = 3.2;
        ctx.shadowColor = "#ff3b5c";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(branch.points[0].x, branch.points[0].y);
        for (let i = 1; i < branch.points.length; i++) {
          ctx.lineTo(branch.points[i].x, branch.points[i].y);
        }
        ctx.stroke();
        ctx.strokeStyle = "#e8fbff";
        ctx.lineWidth = 1.25;
        ctx.shadowBlur = 0;
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  // src/main.ts
  var SAVE_KEY = "toulmin_truss_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    currentCaseIndex: 0,
    codifiedIds: [],
    score: 0,
    totalIntegrity: 0,
    completedCasesCount: 0
  };
  function deterministicShuffle(items, seed) {
    const arr = [...items];
    let s = (seed + 1) * 9301 + 49297;
    for (let i = arr.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = Math.floor(s / 233280 * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  var ToulminTrussGame = class {
    audio = new StudioAudio();
    renderer;
    screen = "title";
    caseIndex = 0;
    phase = "beams";
    activeTrayTab = "beams";
    score = 0;
    caseIntegrity = 100;
    totalIntegrity = 0;
    completedCasesCount = 0;
    codifiedIds = [];
    placed = {
      grounds: null,
      claim: null,
      warrant: null,
      backing: null,
      qualifier: null
    };
    fracturedSlot = null;
    testTimer = 0;
    testDuration = 0.78;
    paused = false;
    // Drag & Selection state
    selectedOption = null;
    draggingOption = null;
    dragStartX = 0;
    dragStartY = 0;
    isDraggingActive = false;
    // DOM Elements
    elGameUi = document.getElementById("game-ui");
    elTitleOverlay = document.getElementById("title-overlay");
    elCodifiedModal = document.getElementById("codified-modal");
    elVictoryModal = document.getElementById("victory-modal");
    elHelpModal = document.getElementById("help-modal");
    elCaseCode = document.getElementById("case-code");
    elCaseProgress = document.getElementById("case-progress");
    elPhaseGuide = document.getElementById("phase-guide");
    elScoreVal = document.getElementById("score-val");
    elIntegrityVal = document.getElementById("integrity-val");
    elCaseTitle = document.getElementById("case-title");
    elCaseBrief = document.getElementById("case-brief");
    elRebuttalText = document.getElementById("rebuttal-text");
    elRebuttalBox = document.getElementById("rebuttal-box");
    elTrayLabel = document.getElementById("tray-label");
    elTrayHint = document.getElementById("tray-hint");
    elPartsTray = document.getElementById("parts-tray");
    elDragGhost = document.getElementById("drag-ghost");
    elFeedbackBanner = document.getElementById("feedback-banner");
    elFeedbackTitle = document.getElementById("feedback-title");
    elFeedbackText = document.getElementById("feedback-text");
    btnStart = document.getElementById("btn-start");
    btnContinue = document.getElementById("btn-continue");
    btnStressTest = document.getElementById("btn-stress-test");
    btnClearCase = document.getElementById("btn-clear-case");
    btnNextCase = document.getElementById("btn-next-case");
    btnReplay = document.getElementById("btn-replay");
    btnMute = document.getElementById("btn-mute");
    btnHelp = document.getElementById("btn-help");
    btnCloseHelp = document.getElementById("btn-close-help");
    btnDismissFeedback = document.getElementById("btn-dismiss-feedback");
    slotEls = {
      grounds: document.getElementById("slot-grounds"),
      claim: document.getElementById("slot-claim"),
      warrant: document.getElementById("slot-warrant"),
      backing: document.getElementById("slot-backing"),
      qualifier: document.getElementById("slot-qualifier")
    };
    slotBodies = {
      grounds: document.getElementById("slot-grounds-body"),
      claim: document.getElementById("slot-claim-body"),
      warrant: document.getElementById("slot-warrant-body"),
      backing: document.getElementById("slot-backing-body"),
      qualifier: document.getElementById("slot-qualifier-body")
    };
    lastFrameTime = 0;
    constructor() {
      const canvas = document.getElementById("truss-canvas");
      this.renderer = new TrussCanvasRenderer(canvas);
      this.bindEvents();
      this.registerWindowHandle();
      void this.bootstrap();
    }
    async bootstrap() {
      await Promise.all([
        this.audio.preload(),
        this.hydrateSave(),
        document.fonts?.ready ?? Promise.resolve()
      ]);
      this.updateMuteButton();
      registerAutoSave(() => ({ [SAVE_KEY]: this.buildSaveData() }), { intervalMs: 12e3 });
      this.lastFrameTime = performance.now();
      requestAnimationFrame((ts) => this.loop(ts));
    }
    async hydrateSave() {
      const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
      if (raw && typeof raw === "object") {
        const idx = Number.isFinite(raw.currentCaseIndex) ? Math.max(0, Math.min(TOULMIN_CASES.length - 1, Number(raw.currentCaseIndex))) : 0;
        const codified = Array.isArray(raw.codifiedIds) ? raw.codifiedIds.filter((id) => typeof id === "string") : [];
        this.caseIndex = idx;
        this.codifiedIds = codified;
        this.score = Number.isFinite(raw.score) ? Number(raw.score) : 0;
        this.totalIntegrity = Number.isFinite(raw.totalIntegrity) ? Number(raw.totalIntegrity) : 0;
        this.completedCasesCount = Number.isFinite(raw.completedCasesCount) ? Number(raw.completedCasesCount) : codified.length;
        if (this.codifiedIds.length > 0 && this.codifiedIds.length < TOULMIN_CASES.length) {
          this.btnContinue.classList.remove("hidden");
        }
      }
    }
    buildSaveData() {
      return {
        schemaVersion: 1,
        currentCaseIndex: this.caseIndex,
        codifiedIds: [...this.codifiedIds],
        score: this.score,
        totalIntegrity: this.totalIntegrity,
        completedCasesCount: this.completedCasesCount
      };
    }
    persistSave() {
      void saveState(SAVE_KEY, this.buildSaveData());
    }
    get currentCase() {
      return TOULMIN_CASES[this.caseIndex] ?? TOULMIN_CASES[0];
    }
    bindEvents() {
      window.addEventListener("resize", () => {
        this.renderer.resize();
        this.syncCanvasAnchors();
      });
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.startFreshDocket();
      });
      this.btnContinue.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.enterDeskAtCurrentCase();
      });
      this.btnStressTest.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.runScrutinyTest();
      });
      this.btnClearCase.addEventListener("click", () => {
        this.audio.playUiClick();
        this.resetCurrentCase();
      });
      this.btnNextCase.addEventListener("click", () => {
        this.audio.playUiClick();
        this.advanceToNextCase();
      });
      this.btnReplay.addEventListener("click", () => {
        this.audio.playUiClick();
        this.startFreshDocket();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.btnHelp.addEventListener("click", () => {
        this.audio.playUiClick();
        this.elHelpModal.classList.remove("hidden");
      });
      this.btnCloseHelp.addEventListener("click", () => {
        this.audio.playUiClick();
        this.elHelpModal.classList.add("hidden");
      });
      this.btnDismissFeedback.addEventListener("click", () => {
        this.audio.playUiClick();
        this.hideFeedback();
      });
      Object.keys(this.slotEls).forEach((slotId) => {
        this.slotEls[slotId].addEventListener("click", () => {
          if (this.screen !== "playing" || this.phase === "testing" || this.phase === "codified") return;
          if (this.selectedOption) {
            this.attemptPlaceOption(this.selectedOption, slotId);
            return;
          }
          if (slotId === "warrant" && this.placed.grounds && this.placed.claim) {
            this.activeTrayTab = "warrant";
            this.audio.playUiClick();
            this.renderTray();
          } else if (slotId === "backing" && this.placed.warrant) {
            this.activeTrayTab = "backing";
            this.audio.playUiClick();
            this.renderTray();
          } else if (slotId === "qualifier" && this.placed.warrant) {
            this.activeTrayTab = "qualifier";
            this.audio.playUiClick();
            this.renderTray();
          } else if (slotId === "grounds" || slotId === "claim") {
            this.activeTrayTab = "beams";
            this.audio.playUiClick();
            this.renderTray();
          }
        });
      });
      window.addEventListener("pointermove", (ev) => this.onPointerMove(ev));
      window.addEventListener("pointerup", (ev) => this.onPointerUp(ev));
      window.addEventListener("pointercancel", () => this.cancelDrag());
      window.addEventListener("keydown", (ev) => {
        if (ev.key === "m" || ev.key === "M") {
          this.audio.unlockAndStartBgm();
          this.audio.toggleMute();
          this.updateMuteButton();
        } else if (ev.key === "Escape") {
          this.selectedOption = null;
          this.cancelDrag();
          this.elHelpModal.classList.add("hidden");
          this.renderTray();
        } else if (ev.key === "Enter" || ev.key === " ") {
          if (this.screen === "title") {
            ev.preventDefault();
            this.audio.unlockAndStartBgm();
            this.audio.playUiClick();
            this.startFreshDocket();
          } else if (this.screen === "playing" && !this.btnStressTest.disabled && this.elCodifiedModal.classList.contains("hidden")) {
            ev.preventDefault();
            this.runScrutinyTest();
          }
        }
      });
    }
    startFreshDocket() {
      this.caseIndex = 0;
      this.codifiedIds = [];
      this.score = 0;
      this.totalIntegrity = 0;
      this.completedCasesCount = 0;
      void deleteState(SAVE_KEY);
      this.enterDeskAtCurrentCase();
    }
    enterDeskAtCurrentCase() {
      this.screen = "playing";
      this.elTitleOverlay.classList.add("hidden");
      this.elCodifiedModal.classList.add("hidden");
      this.elVictoryModal.classList.add("hidden");
      this.elGameUi.classList.remove("hidden");
      this.loadCase(this.caseIndex);
    }
    loadCase(index) {
      this.caseIndex = Math.max(0, Math.min(TOULMIN_CASES.length - 1, index));
      this.resetCurrentCase();
    }
    resetCurrentCase() {
      this.phase = "beams";
      this.activeTrayTab = "beams";
      this.caseIntegrity = 100;
      this.fracturedSlot = null;
      this.selectedOption = null;
      this.testTimer = 0;
      this.placed = {
        grounds: null,
        claim: null,
        warrant: null,
        backing: null,
        qualifier: null
      };
      this.renderer.clearFracture();
      this.hideFeedback();
      this.renderAll();
      requestAnimationFrame(() => this.syncCanvasAnchors());
    }
    syncCanvasAnchors() {
      if (this.screen === "playing") {
        this.renderer.syncAnchors(this.slotEls, this.elRebuttalBox);
      }
    }
    updateMuteButton() {
      const muted = this.audio.isMuted();
      this.btnMute.textContent = muted ? "MUTE" : "SFX";
      this.btnMute.style.opacity = muted ? "0.55" : "1";
    }
    showFeedback(title, text, isInfo = false) {
      this.elFeedbackTitle.textContent = title;
      this.elFeedbackText.textContent = text;
      this.elFeedbackBanner.classList.toggle("info-mode", isInfo);
      this.elFeedbackBanner.classList.remove("hidden");
    }
    hideFeedback() {
      this.elFeedbackBanner.classList.add("hidden");
    }
    getTrayOptions() {
      const c = this.currentCase;
      if (this.activeTrayTab === "beams") {
        return deterministicShuffle(c.beamOptions, this.caseIndex * 7 + 1);
      }
      if (this.activeTrayTab === "warrant") {
        return deterministicShuffle(c.warrantOptions, this.caseIndex * 11 + 2);
      }
      if (this.activeTrayTab === "backing") {
        return deterministicShuffle(c.backingOptions, this.caseIndex * 13 + 3);
      }
      return deterministicShuffle(c.qualifierOptions, this.caseIndex * 17 + 4);
    }
    attemptPlaceOption(option, targetSlot) {
      if (this.slotEls[targetSlot].classList.contains("locked")) {
        this.audio.playUiClick();
        this.showFeedback(
          "SLOT LOCKED",
          targetSlot === "warrant" ? "Anchor both the Grounds and Claim beams first to illuminate the Warrant keystone." : "Slot a Warrant keystone first before attaching Backing and Qualifier reinforcements.",
          true
        );
        return;
      }
      if (targetSlot === "grounds" || targetSlot === "claim") {
        if (!option.isCorrect) {
          this.caseIntegrity = Math.max(40, this.caseIntegrity - 10);
          this.audio.playGlassCrack();
          this.renderer.triggerFracture(targetSlot);
          this.showFeedback(
            "INVALID BEAM REJECTED",
            option.failureReason ?? "This beam does not provide valid policy evidence or conclusion."
          );
          this.selectedOption = null;
          this.renderHud();
          return;
        }
        if (option.slot !== targetSlot) {
          this.audio.playUiClick();
          this.showFeedback(
            "BEAM ROLE MISMATCH",
            option.slot === "grounds" ? "That beam is empirical evidence (GROUNDS), not the policy conclusion (CLAIM). Drop it on the left GROUNDS slot." : "That beam is the policy conclusion (CLAIM), not supporting data (GROUNDS). Drop it on the right CLAIM slot.",
            true
          );
          return;
        }
      } else if (option.slot !== targetSlot) {
        this.audio.playUiClick();
        this.showFeedback(
          "COMPONENT MISMATCH",
          `This component belongs in the ${option.slot.toUpperCase()} slot.`,
          true
        );
        return;
      }
      this.placed[targetSlot] = option;
      this.selectedOption = null;
      this.fracturedSlot = null;
      this.renderer.clearFracture();
      this.hideFeedback();
      if (targetSlot === "warrant") {
        this.audio.playKeystoneLock();
        this.renderer.triggerSnapPulse("warrant", "#f5b942");
      } else {
        this.audio.playBeamSnap();
        this.renderer.triggerSnapPulse(
          targetSlot,
          targetSlot === "backing" || targetSlot === "qualifier" ? "#34e0a1" : "#38d9ff"
        );
      }
      if (this.phase === "beams" && this.placed.grounds && this.placed.claim) {
        this.phase = "warrant";
        this.activeTrayTab = "warrant";
      } else if (this.phase === "warrant" && this.placed.warrant) {
        this.phase = "reinforce";
        this.activeTrayTab = "backing";
      } else if (this.phase === "reinforce" || this.phase === "fractured") {
        this.phase = "reinforce";
        if (targetSlot === "backing" && !this.placed.qualifier) {
          this.activeTrayTab = "qualifier";
        } else if (targetSlot === "qualifier" && !this.placed.backing) {
          this.activeTrayTab = "backing";
        }
      }
      this.renderAll();
    }
    runScrutinyTest() {
      if (!this.isTrussComplete() || this.phase === "testing" || this.phase === "codified") return;
      this.audio.playUiClick();
      this.hideFeedback();
      this.fracturedSlot = null;
      this.renderer.clearFracture();
      this.phase = "testing";
      this.testTimer = 0;
      this.elRebuttalBox.classList.add("firing");
      this.renderHud();
    }
    evaluateScrutinyTest() {
      this.elRebuttalBox.classList.remove("firing");
      const checkOrder = ["warrant", "backing", "qualifier"];
      for (const slotId of checkOrder) {
        const part = this.placed[slotId];
        if (!part || !part.isCorrect) {
          this.phase = "fractured";
          this.fracturedSlot = slotId;
          this.caseIntegrity = Math.max(40, this.caseIntegrity - 15);
          this.activeTrayTab = slotId;
          this.audio.playGlassCrack();
          this.renderer.triggerFracture(slotId);
          this.showFeedback(
            `STRUCTURAL FRACTURE AT ${slotId.toUpperCase()} JOINT`,
            part?.failureReason ?? "This structural element shattered under the adverse precedent stress load."
          );
          this.renderAll();
          return;
        }
      }
      this.phase = "codified";
      const casePoints = 150 + this.caseIntegrity;
      this.score += casePoints;
      this.totalIntegrity += this.caseIntegrity;
      this.completedCasesCount += 1;
      if (!this.codifiedIds.includes(this.currentCase.id)) {
        this.codifiedIds.push(this.currentCase.id);
      }
      this.audio.playCodifyStamp();
      this.renderer.triggerCodify();
      this.persistSave();
      this.renderAll();
      window.setTimeout(() => {
        if (this.phase !== "codified") return;
        this.openCodifiedModal(casePoints);
      }, 650);
    }
    openCodifiedModal(casePoints) {
      const std = this.currentCase.codifiedStandard;
      document.getElementById("codified-title").textContent = `${std.code}: ${std.title}`;
      document.getElementById("codified-summary").textContent = std.summary;
      document.getElementById("codified-score").textContent = `+${casePoints}`;
      document.getElementById("codified-count").textContent = `${this.codifiedIds.length} / ${TOULMIN_CASES.length}`;
      this.btnNextCase.textContent = this.caseIndex + 1 >= TOULMIN_CASES.length ? "VIEW CODIFICATION LEDGER" : "NEXT POLICY CASE";
      this.elCodifiedModal.classList.remove("hidden");
    }
    advanceToNextCase() {
      this.elCodifiedModal.classList.add("hidden");
      if (this.caseIndex + 1 >= TOULMIN_CASES.length) {
        this.openVictoryModal();
        return;
      }
      this.caseIndex += 1;
      this.persistSave();
      this.loadCase(this.caseIndex);
    }
    openVictoryModal() {
      this.screen = "gameover";
      const ledger = document.getElementById("codified-ledger");
      ledger.innerHTML = TOULMIN_CASES.map(
        (c) => `<div class="ledger-item"><span class="ledger-code">${c.codifiedStandard.code}</span><span><strong>${c.codifiedStandard.title}</strong> \u2014 ${c.codifiedStandard.summary}</span></div>`
      ).join("");
      document.getElementById("final-score").textContent = String(this.score);
      const avg = this.completedCasesCount > 0 ? Math.round(this.totalIntegrity / this.completedCasesCount) : 100;
      document.getElementById("final-integrity").textContent = `${avg}%`;
      this.elVictoryModal.classList.remove("hidden");
    }
    isTrussComplete() {
      return Boolean(
        this.placed.grounds && this.placed.claim && this.placed.warrant && this.placed.backing && this.placed.qualifier
      );
    }
    renderAll() {
      this.renderHud();
      this.renderSlots();
      this.renderTray();
      this.syncCanvasAnchors();
    }
    renderHud() {
      const c = this.currentCase;
      this.elCaseCode.textContent = c.code;
      this.elCaseTitle.textContent = c.title;
      this.elCaseBrief.textContent = c.brief;
      this.elRebuttalText.textContent = c.rebuttal;
      this.elScoreVal.textContent = String(this.score);
      this.elIntegrityVal.textContent = `${this.caseIntegrity}%`;
      this.elCaseProgress.innerHTML = TOULMIN_CASES.map((item, idx) => {
        const done = this.codifiedIds.includes(item.id);
        const active = idx === this.caseIndex;
        const cls = active ? "case-pip active" : done ? "case-pip done" : "case-pip";
        return `<span class="${cls}">0${idx + 1}</span>`;
      }).join("");
      if (this.phase === "beams") {
        this.elPhaseGuide.textContent = "STEP 1: DRAG GROUNDS & CLAIM BEAMS ONTO THE TRUSS";
      } else if (this.phase === "warrant") {
        this.elPhaseGuide.textContent = "STEP 2: SLOT THE ILLUMINATED WARRANT KEYSTONE";
      } else if (this.phase === "reinforce") {
        this.elPhaseGuide.textContent = this.isTrussComplete() ? "STEP 4: RUN SCRUTINY STRESS TEST AGAINST ADVERSE PRECEDENT" : "STEP 3: ATTACH BACKING & PRECISE QUALIFIER CLAMP";
      } else if (this.phase === "testing") {
        this.elPhaseGuide.textContent = "APPLYING ADVERSE PRECEDENT STRESS LOAD...";
      } else if (this.phase === "fractured") {
        this.elPhaseGuide.textContent = "FRACTURE DETECTED: REPLACE THE WEAK JOINT & RE-TEST";
      } else {
        this.elPhaseGuide.textContent = "TRUSS HELD \u2014 PRECEDENT CODIFIED";
      }
      this.btnStressTest.disabled = !this.isTrussComplete() || this.phase === "testing" || this.phase === "codified";
    }
    renderSlots() {
      const warrantUnlocked = Boolean(this.placed.grounds && this.placed.claim);
      const reinforceUnlocked = Boolean(warrantUnlocked && this.placed.warrant);
      const placeholders = {
        grounds: "Drop Grounds (evidence) beam here",
        claim: "Drop Claim (policy conclusion) beam here",
        warrant: warrantUnlocked ? "Slot the hidden Warrant keystone here" : "Place Grounds & Claim first",
        backing: reinforceUnlocked ? "Attach statutory/empirical Backing here" : "Slot Warrant keystone first",
        qualifier: reinforceUnlocked ? "Clamp precise Qualifier scope here" : "Slot Warrant keystone first"
      };
      const lockedMap = {
        grounds: false,
        claim: false,
        warrant: !warrantUnlocked,
        backing: !reinforceUnlocked,
        qualifier: !reinforceUnlocked
      };
      Object.keys(this.slotEls).forEach((slotId) => {
        const el = this.slotEls[slotId];
        const part = this.placed[slotId];
        el.classList.toggle("locked", lockedMap[slotId]);
        el.classList.toggle("filled", Boolean(part));
        el.classList.toggle("fractured", this.fracturedSlot === slotId);
        el.classList.toggle("codified", this.phase === "codified");
        this.slotBodies[slotId].textContent = part ? part.text : placeholders[slotId];
      });
    }
    renderTray() {
      const labels = {
        beams: {
          label: "BEAM TRAY \u2014 GROUNDS & CLAIM",
          hint: "Drag (or tap) empirical data to GROUNDS and the conclusion to CLAIM"
        },
        warrant: {
          label: "KEYSTONE TRAY \u2014 UNSTATED WARRANT",
          hint: "Select the logical principle that bridges Grounds to Claim"
        },
        backing: {
          label: "SUPPORT TRAY \u2014 STATUTORY BACKING",
          hint: "Attach authoritative legal or empirical backing for your Warrant (tap slots to switch)"
        },
        qualifier: {
          label: "CLAMP TRAY \u2014 PRECISION QUALIFIER",
          hint: "Choose a scope limit that neutralizes the Adverse Precedent rebuttal"
        }
      };
      const info = labels[this.activeTrayTab];
      this.elTrayLabel.textContent = info.label;
      this.elTrayHint.textContent = info.hint;
      const options = this.getTrayOptions();
      this.elPartsTray.innerHTML = "";
      for (const opt of options) {
        const isPlaced = Object.values(this.placed).some((p) => p?.id === opt.id);
        const isSelected = this.selectedOption?.id === opt.id;
        const card = document.createElement("div");
        card.className = `part-card kind-${opt.slot}${isPlaced ? " used" : ""}${isSelected ? " selected" : ""}`;
        card.innerHTML = `
        <div class="part-meta">
          <span>${opt.tag}</span>
          <span>${isPlaced ? "PLACED" : "DRAG / TAP"}</span>
        </div>
        <div class="part-text">${opt.text}</div>
      `;
        card.addEventListener("pointerdown", (ev) => {
          if (isPlaced || this.phase === "testing" || this.phase === "codified") return;
          this.audio.unlockAndStartBgm();
          this.startDragOrTap(ev, opt);
        });
        this.elPartsTray.appendChild(card);
      }
    }
    startDragOrTap(ev, opt) {
      this.draggingOption = opt;
      this.dragStartX = ev.clientX;
      this.dragStartY = ev.clientY;
      this.isDraggingActive = false;
    }
    onPointerMove(ev) {
      if (!this.draggingOption) return;
      const dist = Math.hypot(ev.clientX - this.dragStartX, ev.clientY - this.dragStartY);
      if (!this.isDraggingActive && dist > 8) {
        this.isDraggingActive = true;
        this.elDragGhost.innerHTML = `
        <div class="part-meta"><span>${this.draggingOption.tag}</span><span>DROP ON SLOT</span></div>
        <div class="part-text">${this.draggingOption.text}</div>
      `;
        this.elDragGhost.classList.remove("hidden");
      }
      if (this.isDraggingActive) {
        this.elDragGhost.style.left = `${ev.clientX}px`;
        this.elDragGhost.style.top = `${ev.clientY}px`;
        this.highlightHoveredSlot(ev.clientX, ev.clientY);
      }
    }
    onPointerUp(ev) {
      if (!this.draggingOption) return;
      const opt = this.draggingOption;
      if (this.isDraggingActive) {
        const hovered = this.findSlotAtPoint(ev.clientX, ev.clientY);
        this.cancelDrag();
        if (hovered) {
          this.attemptPlaceOption(opt, hovered);
        }
        return;
      }
      this.draggingOption = null;
      this.audio.playUiClick();
      if (this.activeTrayTab === "warrant" || this.activeTrayTab === "backing" || this.activeTrayTab === "qualifier") {
        this.attemptPlaceOption(opt, this.activeTrayTab);
        return;
      }
      this.selectedOption = this.selectedOption?.id === opt.id ? null : opt;
      this.renderTray();
    }
    cancelDrag() {
      this.draggingOption = null;
      this.isDraggingActive = false;
      this.elDragGhost.classList.add("hidden");
      Object.keys(this.slotEls).forEach((k) => {
        this.slotEls[k].classList.remove("drop-hover");
      });
    }
    findSlotAtPoint(x, y) {
      const keys = ["grounds", "claim", "warrant", "backing", "qualifier"];
      for (const k of keys) {
        const r = this.slotEls[k].getBoundingClientRect();
        if (x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 12 && y <= r.bottom + 12) {
          return k;
        }
      }
      return null;
    }
    highlightHoveredSlot(x, y) {
      const hovered = this.findSlotAtPoint(x, y);
      Object.keys(this.slotEls).forEach((k) => {
        this.slotEls[k].classList.toggle("drop-hover", k === hovered && !this.slotEls[k].classList.contains("locked"));
      });
    }
    stepSimulation(dt) {
      if (this.paused) return;
      this.renderer.step(dt);
      if (this.phase === "testing") {
        this.testTimer += dt;
        if (this.testTimer >= this.testDuration) {
          this.evaluateScrutinyTest();
        }
      }
      this.renderer.render({
        isTitle: this.screen === "title",
        phase: this.phase,
        filledSlots: {
          grounds: Boolean(this.placed.grounds),
          claim: Boolean(this.placed.claim),
          warrant: Boolean(this.placed.warrant),
          backing: Boolean(this.placed.backing),
          qualifier: Boolean(this.placed.qualifier)
        },
        fracturedSlot: this.fracturedSlot,
        testProgress: Math.min(1, this.testTimer / this.testDuration)
      });
    }
    loop(ts) {
      const dt = Math.min((ts - this.lastFrameTime) / 1e3, 0.1);
      this.lastFrameTime = ts;
      this.stepSimulation(dt);
      requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return {
            screen: self.screen,
            score: self.score,
            lives: Math.max(0, Math.round(self.caseIntegrity / 25)),
            player: {
              caseIndex: self.caseIndex,
              phase: self.phase,
              codifiedCount: self.codifiedIds.length,
              integrity: self.caseIntegrity
            },
            slots: {
              grounds: self.placed.grounds?.id ?? null,
              claim: self.placed.claim?.id ?? null,
              warrant: self.placed.warrant?.id ?? null,
              backing: self.placed.backing?.id ?? null,
              qualifier: self.placed.qualifier?.id ?? null
            }
          };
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
        startNewGame() {
          self.startFreshDocket();
        }
      };
    }
  };
  new ToulminTrussGame();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvY2FzZXMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3RydXNzQ2FudmFzLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFRvdWxtaW5DYXNlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUT1VMTUlOX0NBU0VTOiBUb3VsbWluQ2FzZVtdID0gW1xuICB7XG4gICAgaWQ6ICd0cmFuc2l0LXpvbmluZycsXG4gICAgY29kZTogJ0NBU0UgMDEgLy8gTVVOLTQwMicsXG4gICAgdGl0bGU6ICdVcmJhbiBUcmFuc2l0IENvcnJpZG9yIFpvbmluZycsXG4gICAgYnJpZWY6XG4gICAgICAnRHJhZnQgYSBtdW5pY2lwYWwgem9uaW5nIGFyZ3VtZW50IHBlcm1pdHRpbmcgZm91ci1zdG9yeSBtaXhlZC11c2UgaG91c2luZyB3aXRoaW4gaGFsZiBhIG1pbGUgb2YgcmFwaWQgdHJhbnNpdCBzdGF0aW9ucy4nLFxuICAgIHJlYnV0dGFsOlxuICAgICAgJ1J1cmFsIHRvd25zIGFuZCBkZXNpZ25hdGVkIGhpc3RvcmljIGRpc3RyaWN0cyBsYWNrIGhpZ2gtY2FwYWNpdHkgdHJhbnNpdCBhbmQgZmFjZSBzZXZlcmUgaW5mcmFzdHJ1Y3R1cmUgc3RyYWluIHVuZGVyIGJsYW5rZXQgdXB6b25pbmcuJyxcbiAgICBiZWFtT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2MxLWdyb3VuZHMnLFxuICAgICAgICBzbG90OiAnZ3JvdW5kcycsXG4gICAgICAgIHRhZzogJ0RBVEEgQkVBTScsXG4gICAgICAgIHRleHQ6ICdNZXRybyBzdXJ2ZXlzIHNob3cgNzQlIG9mIG5ldyB0cmFuc2l0LWFkamFjZW50IGFwYXJ0bWVudHMgY3V0IGhvdXNlaG9sZCBjYXIgdHJpcHMgYnkgaGFsZiB3aGlsZSBsb3dlcmluZyBjb21tdXRlciBob3VzaW5nIGNvc3RzLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzEtY2xhaW0nLFxuICAgICAgICBzbG90OiAnY2xhaW0nLFxuICAgICAgICB0YWc6ICdQT0xJQ1kgQkVBTScsXG4gICAgICAgIHRleHQ6ICdUaGUgY2l0eSBjb3VuY2lsIHNob3VsZCBhdXRob3JpemUgZm91ci1zdG9yeSBtaXhlZC11c2UgaG91c2luZyB3aXRoaW4gaGFsZiBhIG1pbGUgb2YgcmFwaWQgdHJhbnNpdCBodWJzLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzEtZGlzdHJhY3RvcicsXG4gICAgICAgIHNsb3Q6ICdncm91bmRzJyxcbiAgICAgICAgdGFnOiAnT1BJTklPTiBCRUFNJyxcbiAgICAgICAgdGV4dDogJ1NldmVyYWwgZG93bnRvd24gYXJjaGl0ZWN0cyBwcmVmZXIgbW9kZXJuIGdsYXNzIGZhY2FkZXMgb3ZlciB0cmFkaXRpb25hbCBzdWJ1cmJhbiBicmljayB0b3duaG91c2VzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZhaWx1cmVSZWFzb246XG4gICAgICAgICAgJ0Flc3RoZXRpYyBwcmVmZXJlbmNlIGlzIG5vdCB2ZXJpZmlhYmxlIHBvbGljeSBldmlkZW5jZS4gR3JvdW5kcyBtdXN0IHN1cHBseSBlbXBpcmljYWwgZGF0YSBkaXJlY3RseSBzdXBwb3J0aW5nIHRoZSBDbGFpbS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHdhcnJhbnRPcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzEtdy1vaycsXG4gICAgICAgIHNsb3Q6ICd3YXJyYW50JyxcbiAgICAgICAgdGFnOiAnS0VZU1RPTkUgQScsXG4gICAgICAgIHRleHQ6ICdQb2xpY2llcyB0aGF0IHJlbGlhYmx5IGN1dCB0cmFmZmljIGNvbmdlc3Rpb24gYW5kIGltcHJvdmUgaG91c2luZyBhZmZvcmRhYmlsaXR5IG1lcml0IHpvbmluZyBhcHByb3ZhbCB3aGVyZSB0cmFuc2l0IGNhcGFjaXR5IGV4aXN0cy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MxLXctYmFkMScsXG4gICAgICAgIHNsb3Q6ICd3YXJyYW50JyxcbiAgICAgICAgdGFnOiAnS0VZU1RPTkUgQicsXG4gICAgICAgIHRleHQ6ICdBbnkgYnVpbGRpbmcgdGFsbGVyIHRoYW4gdGhyZWUgc3RvcmllcyBhdXRvbWF0aWNhbGx5IGVsaW1pbmF0ZXMgYWxsIHRyYWZmaWMgYWNyb3NzIGFuIGVudGlyZSBtZXRyb3BvbGl0YW4gcmVnaW9uLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZhaWx1cmVSZWFzb246XG4gICAgICAgICAgJ1dhcnJhbnQgRnJhY3R1cmUgKE92ZXJnZW5lcmFsaXphdGlvbik6IFRhbGwgYnVpbGRpbmdzIGFsb25lIGRvIG5vdCBlbGltaW5hdGUgcmVnaW9uLXdpZGUgdHJhZmZpYyB3aXRob3V0IHRyYW5zaXQgYWNjZXNzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MxLXctYmFkMicsXG4gICAgICAgIHNsb3Q6ICd3YXJyYW50JyxcbiAgICAgICAgdGFnOiAnS0VZU1RPTkUgQycsXG4gICAgICAgIHRleHQ6ICdDaXR5IGNvdW5jaWxzIG11c3QgYXBwcm92ZSBldmVyeSBwcml2YXRlIHJlYWwgZXN0YXRlIHByb3Bvc2FsIHJlZ2FyZGxlc3Mgb2YgbmVpZ2hib3Job29kIGluZnJhc3RydWN0dXJlLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZhaWx1cmVSZWFzb246XG4gICAgICAgICAgJ1dhcnJhbnQgRnJhY3R1cmUgKFVucmVsYXRlZCBQcmVtaXNlKTogUnViYmVyLXN0YW1waW5nIGFsbCBwcml2YXRlIHByb2plY3RzIGRvZXMgbm90IGxvZ2ljYWxseSBjb25uZWN0IHRyYW5zaXQtdHJpcCBkYXRhIHRvIHpvbmluZyByZWZvcm0uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBiYWNraW5nT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2MxLWItb2snLFxuICAgICAgICBzbG90OiAnYmFja2luZycsXG4gICAgICAgIHRhZzogJ1NUQVRVVE9SWSBCQUNLSU5HJyxcbiAgICAgICAgdGV4dDogJ1N0YXRlIFRyYW5zaXQtT3JpZW50ZWQgRGV2ZWxvcG1lbnQgQWN0IFx1MDBBNzE0ICYgYSAxMC15ZWFyIFJlZ2lvbmFsIFBsYW5uaW5nIEJvYXJkIGF1ZGl0IGNvbmZpcm0gcmlkZXJzaGlwIGdhaW5zIGZ1bmQgbG9jYWwgdXRpbGl0eSB1cGdyYWRlcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MxLWItYmFkMScsXG4gICAgICAgIHNsb3Q6ICdiYWNraW5nJyxcbiAgICAgICAgdGFnOiAnQU5FQ0RPVEFMIEJBQ0tJTkcnLFxuICAgICAgICB0ZXh0OiAnQSBsb2NhbCBibG9nIHBvc3QgcHJhaXNlZCBhIGNhZlx1MDBFOSB0aGF0IG9wZW5lZCBiZW5lYXRoIGFuIGFwYXJ0bWVudCBidWlsZGluZyBsYXN0IHN1bW1lci4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmYWlsdXJlUmVhc29uOlxuICAgICAgICAgICdCYWNraW5nIEZyYWN0dXJlIChXZWFrIEF1dGhvcml0eSk6IEEgc2luZ2xlIGluZm9ybWFsIGJsb2cgcG9zdCBjYW5ub3Qgc3Vic3RhbnRpYXRlIGEgbXVuaWNpcGFsIHpvbmluZyB3YXJyYW50IHVuZGVyIGxlZ2FsIHNjcnV0aW55LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MxLWItYmFkMicsXG4gICAgICAgIHNsb3Q6ICdiYWNraW5nJyxcbiAgICAgICAgdGFnOiAnVU5SRUxBVEVEIEJBQ0tJTkcnLFxuICAgICAgICB0ZXh0OiAnVGhlIDE5OTggSGlnaHdheSBTaWduYWdlIE1hbnVhbCBzcGVjaWZpZXMgcmVmbGVjdGl2ZSBncmVlbiBwYWludCBmb3IgaW50ZXJzdGF0ZSBleGl0IGJvYXJkcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmYWlsdXJlUmVhc29uOlxuICAgICAgICAgICdCYWNraW5nIEZyYWN0dXJlIChPZmYtVG9waWMpOiBIaWdod2F5IHNpZ25hZ2Ugc3RhbmRhcmRzIGRvIG5vdCB2YWxpZGF0ZSB0cmFuc2l0LW9yaWVudGVkIGhvdXNpbmcgZGVuc2l0eS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHF1YWxpZmllck9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMS1xLW9rJyxcbiAgICAgICAgc2xvdDogJ3F1YWxpZmllcicsXG4gICAgICAgIHRhZzogJ1NDT1BFIENMQU1QIEEnLFxuICAgICAgICB0ZXh0OiAnSW4gbW9zdCBoaWdoLWNhcGFjaXR5IHVyYmFuIHRyYW5zaXQgY29ycmlkb3JzLCBleGNsdWRpbmcgcHJvdGVjdGVkIGhpc3RvcmljIGxhbmRtYXJrcyBhbmQgcnVyYWwgem9uZXMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMS1xLWJhZDEnLFxuICAgICAgICBzbG90OiAncXVhbGlmaWVyJyxcbiAgICAgICAgdGFnOiAnU0NPUEUgQ0xBTVAgQicsXG4gICAgICAgIHRleHQ6ICdJbiBldmVyeSBwYXJjZWwgYWNyb3NzIHRoZSBlbnRpcmUgc3RhdGUgd2l0aG91dCBleGNlcHRpb24gb3IgbG9jYWwgaW5mcmFzdHJ1Y3R1cmUgcmV2aWV3LicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZhaWx1cmVSZWFzb246XG4gICAgICAgICAgJ1F1YWxpZmllciBGcmFjdHVyZSAoQWJzb2x1dGlzdCBPdmVycmVhY2gpOiBMZWF2aW5nIHplcm8gZXhlbXB0aW9ucyBsZXRzIHRoZSBydXJhbCBhbmQgaGlzdG9yaWMtZGlzdHJpY3QgcmVidXR0YWwgc2hhdHRlciB5b3VyIGNsYWltLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MxLXEtYmFkMicsXG4gICAgICAgIHNsb3Q6ICdxdWFsaWZpZXInLFxuICAgICAgICB0YWc6ICdTQ09QRSBDTEFNUCBDJyxcbiAgICAgICAgdGV4dDogJ09ubHkgb24gd2Vla2VuZHMgd2hlbiBjb21tdXRlciB0cmFpbnMgb3BlcmF0ZSBvbiByZWR1Y2VkIGhvbGlkYXkgc2NoZWR1bGVzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZhaWx1cmVSZWFzb246XG4gICAgICAgICAgJ1F1YWxpZmllciBGcmFjdHVyZSAoSWxsb2dpY2FsIFNjb3BlKTogWm9uaW5nIGhvdXNpbmcgYnkgd2Vla2VuZCB0cmFpbiBzY2hlZHVsZXMgZmFpbHMgdG8gYWRkcmVzcyB0aGUgcnVyYWwvaGlzdG9yaWMgcmVidXR0YWwuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjb2RpZmllZFN0YW5kYXJkOiB7XG4gICAgICBjb2RlOiAnU1RELTQwMicsXG4gICAgICB0aXRsZTogJ1RyYW5zaXQtQ29ycmlkb3IgRGVuc2l0eSBTdGFuZGFyZCcsXG4gICAgICBzdW1tYXJ5OlxuICAgICAgICAnQXV0aG9yaXplcyBtaXhlZC11c2UgdHJhbnNpdCB6b25pbmcgd2hlcmUgcmlkZXJzaGlwIGRhdGEgYW5kIGluZnJhc3RydWN0dXJlIGF1ZGl0cyBob2xkLCBjYXJ2aW5nIG91dCBydXJhbCBhbmQgaGlzdG9yaWMgcHJvdGVjdGlvbnMuJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdHVkZW50LXByZXNzJyxcbiAgICBjb2RlOiAnQ0FTRSAwMiAvLyBFRFUtMjE4JyxcbiAgICB0aXRsZTogJ1N0dWRlbnQgUHJlc3MgQ2l2aWMgUHJvdGVjdGlvbnMnLFxuICAgIGJyaWVmOlxuICAgICAgJ0NvbnN0cnVjdCBhIHNjaG9vbCBkaXN0cmljdCBwb2xpY3kgcHJvdGVjdGluZyBzdHVkZW50IGpvdXJuYWxpc3RzIHdobyByZXBvcnQgb24gcHVibGljIHNjaG9vbCBib2FyZCBidWRnZXRzIGFuZCBjYW1wdXMgZ292ZXJuYW5jZS4nLFxuICAgIHJlYnV0dGFsOlxuICAgICAgJ0NvdXJ0cyBhbGxvdyBuYXJyb3cgYWRtaW5pc3RyYXRpdmUgcmVzdHJhaW50IHdoZW4gc3BlZWNoIGNhdXNlcyBtYXRlcmlhbCBjbGFzc3Jvb20gZGlzcnVwdGlvbiBvciBjb25zdGl0dXRlcyBkZWZhbWF0aW9uLicsXG4gICAgYmVhbU9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMi1ncm91bmRzJyxcbiAgICAgICAgc2xvdDogJ2dyb3VuZHMnLFxuICAgICAgICB0YWc6ICdEQVRBIEJFQU0nLFxuICAgICAgICB0ZXh0OiAnQSBmaXZlLXN0YXRlIGNpdmljIGVkdWNhdGlvbiBzdHVkeSBmb3VuZCBzdHVkZW50LXJ1biBwYXBlcnMgd2l0aCBlZGl0b3JpYWwgaW5kZXBlbmRlbmNlIHJhaXNlZCB2b3RlciByZWFkaW5lc3MgYnkgMzElIHdpdGggbm8gcmlzZSBpbiBjYW1wdXMgZGlzY2lwbGluZS4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyLWNsYWltJyxcbiAgICAgICAgc2xvdDogJ2NsYWltJyxcbiAgICAgICAgdGFnOiAnUE9MSUNZIEJFQU0nLFxuICAgICAgICB0ZXh0OiAnVGhlIGRpc3RyaWN0IHNob3VsZCBwcm9oaWJpdCBwcmlvciBhZG1pbmlzdHJhdGl2ZSBjZW5zb3JzaGlwIG9mIHN0dWRlbnQgam91cm5hbGlzbSBjb3ZlcmluZyBwdWJsaWMgY2FtcHVzIGFuZCBib2FyZCBhZmZhaXJzLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzItZGlzdHJhY3RvcicsXG4gICAgICAgIHNsb3Q6ICdncm91bmRzJyxcbiAgICAgICAgdGFnOiAnSVJSRUxFVkFOVCBCRUFNJyxcbiAgICAgICAgdGV4dDogJ1RoZSBoaWdoIHNjaG9vbCB5ZWFyYm9vayBjb21taXR0ZWUgb3JkZXJlZCBnbG9zc3kgaGFyZGNvdmVyIGJpbmRpbmdzIGZvciB0aGUgc3ByaW5nIGVkaXRpb24uJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmFpbHVyZVJlYXNvbjpcbiAgICAgICAgICAnWWVhcmJvb2sgcHJpbnRpbmcgY2hvaWNlcyBwcm92aWRlIG5vIGxvZ2ljYWwgR3JvdW5kcyBmb3IgZWRpdG9yaWFsIHByZXNzIHByb3RlY3Rpb25zLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgd2FycmFudE9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMi13LW9rJyxcbiAgICAgICAgc2xvdDogJ3dhcnJhbnQnLFxuICAgICAgICB0YWc6ICdLRVlTVE9ORSBBJyxcbiAgICAgICAgdGV4dDogJ0VkdWNhdGlvbmFsIHBvbGljaWVzIHRoYXQgbWVhc3VyYWJseSBzdHJlbmd0aGVuIGNpdmljIGxpdGVyYWN5IHdpdGhvdXQgaGFybWluZyBzY2hvb2wgb3JkZXIgc2hvdWxkIGJlIHNhZmVndWFyZGVkIGZyb20gYXJiaXRyYXJ5IGNlbnNvcnNoaXAuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMi13LWJhZDEnLFxuICAgICAgICBzbG90OiAnd2FycmFudCcsXG4gICAgICAgIHRhZzogJ0tFWVNUT05FIEInLFxuICAgICAgICB0ZXh0OiAnU3R1ZGVudHMgc2hvdWxkIGJlIGxlZ2FsbHkgZXhlbXB0IGZyb20gYWxsIGRlZmFtYXRpb24gYW5kIGxpYmVsIGxhd3Mgd2hpbGUgb24gc2Nob29sIGdyb3VuZHMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmFpbHVyZVJlYXNvbjpcbiAgICAgICAgICAnV2FycmFudCBGcmFjdHVyZSAoRmFsc2UgUHJlbWlzZSk6IFByZXNzIGluZGVwZW5kZW5jZSBkb2VzIG5vdCBncmFudCBpbW11bml0eSBmcm9tIGRlZmFtYXRpb24gb3IgbGliZWwuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzItdy1iYWQyJyxcbiAgICAgICAgc2xvdDogJ3dhcnJhbnQnLFxuICAgICAgICB0YWc6ICdLRVlTVE9ORSBDJyxcbiAgICAgICAgdGV4dDogJ0FkbWluaXN0cmF0b3JzIGFyZSBuZXZlciBhbGxvd2VkIHRvIHJlYWQgYW55IHByaW50ZWQgbWF0ZXJpYWwgZGlzdHJpYnV0ZWQgaW5zaWRlIGEgc2Nob29sLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZhaWx1cmVSZWFzb246XG4gICAgICAgICAgJ1dhcnJhbnQgRnJhY3R1cmUgKFN0cmF3bWFuKTogUmVhZGluZyBjYW1wdXMgcHVibGljYXRpb25zIGlzIG5vdCB0aGUgc2FtZSBhcyBwcmlvciBjZW5zb3JzaGlwLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgYmFja2luZ09wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMi1iLW9rJyxcbiAgICAgICAgc2xvdDogJ2JhY2tpbmcnLFxuICAgICAgICB0YWc6ICdTVEFUVVRPUlkgQkFDS0lORycsXG4gICAgICAgIHRleHQ6ICdGb3VydGVlbiBzdGF0ZSBTdHVkZW50IEZyZWUgRXhwcmVzc2lvbiBBY3RzIGFuZCBhcHBlbGxhdGUgcHJlY2VkZW50IGFmZmlybSBjaXZpYyByZXBvcnRpbmcgaXMgY29yZSBlZHVjYXRpb25hbCBzcGVlY2guJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMi1iLWJhZDEnLFxuICAgICAgICBzbG90OiAnYmFja2luZycsXG4gICAgICAgIHRhZzogJ1dFQUsgQkFDS0lORycsXG4gICAgICAgIHRleHQ6ICdUaHJlZSBzZW5pb3JzIHNpZ25lZCBhIHBldGl0aW9uIHNheWluZyB0aGV5IGVuam95IHJlYWRpbmcgdGhlIHNwb3J0cyBjb2x1bW4gb24gRnJpZGF5cy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmYWlsdXJlUmVhc29uOlxuICAgICAgICAgICdCYWNraW5nIEZyYWN0dXJlIChJbnN1ZmZpY2llbnQgU3VwcG9ydCk6IEEgdGhyZWUtc3R1ZGVudCBwZXRpdGlvbiBhYm91dCBzcG9ydHMgY29sdW1ucyBjYW5ub3QgYW5jaG9yIGEgY29uc3RpdHV0aW9uYWwgc3BlZWNoIHdhcnJhbnQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzItYi1iYWQyJyxcbiAgICAgICAgc2xvdDogJ2JhY2tpbmcnLFxuICAgICAgICB0YWc6ICdPRkYtVE9QSUMgQkFDS0lORycsXG4gICAgICAgIHRleHQ6ICdEaXN0cmljdCBjYWZldGVyaWEgZ3VpZGVsaW5lcyByZXF1aXJlIHR3byBzZXJ2aW5ncyBvZiBmcnVpdCBkdXJpbmcgbHVuY2ggcGVyaW9kcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmYWlsdXJlUmVhc29uOlxuICAgICAgICAgICdCYWNraW5nIEZyYWN0dXJlIChJcnJlbGV2YW50IEF1dGhvcml0eSk6IE51dHJpdGlvbiBydWxlcyBoYXZlIG5vIGJlYXJpbmcgb24gc3R1ZGVudCBqb3VybmFsaXNtIHJpZ2h0cy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHF1YWxpZmllck9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMi1xLW9rJyxcbiAgICAgICAgc2xvdDogJ3F1YWxpZmllcicsXG4gICAgICAgIHRhZzogJ1NDT1BFIENMQU1QIEEnLFxuICAgICAgICB0ZXh0OiAnUHJvdmlkZWQgYXJ0aWNsZXMgYXJlIG5vbi1saWJlbG91cyBhbmQgZG8gbm90IGluY2l0ZSBtYXRlcmlhbCBkaXNydXB0aW9uIG9mIGNsYXNzcm9vbSBpbnN0cnVjdGlvbi4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyLXEtYmFkMScsXG4gICAgICAgIHNsb3Q6ICdxdWFsaWZpZXInLFxuICAgICAgICB0YWc6ICdTQ09QRSBDTEFNUCBCJyxcbiAgICAgICAgdGV4dDogJ1VuZGVyIGFsbCBjaXJjdW1zdGFuY2VzLCBldmVuIGlmIGFuIGFydGljbGUgcHVibGlzaGVzIGZhYnJpY2F0ZWQgYWNjdXNhdGlvbnMgb3IgZGlzcnVwdHMgZW1lcmdlbmN5IGRyaWxscy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmYWlsdXJlUmVhc29uOlxuICAgICAgICAgICdRdWFsaWZpZXIgRnJhY3R1cmUgKEZhaWxzIFJlYnV0dGFsKTogUHJvdGVjdGluZyBkZWZhbWF0aW9uIGFuZCBtYXRlcmlhbCBkaXNydXB0aW9uIGZhaWxzIGp1ZGljaWFsIHNjcnV0aW55LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyLXEtYmFkMicsXG4gICAgICAgIHNsb3Q6ICdxdWFsaWZpZXInLFxuICAgICAgICB0YWc6ICdTQ09QRSBDTEFNUCBDJyxcbiAgICAgICAgdGV4dDogJ09ubHkgaWYgdGhlIG5ld3NwYXBlciBwcmludHMgZmV3ZXIgdGhhbiBmb3VyIHBhZ2VzIHBlciBzZW1lc3Rlci4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmYWlsdXJlUmVhc29uOlxuICAgICAgICAgICdRdWFsaWZpZXIgRnJhY3R1cmUgKEFyYml0cmFyeSBMaW1pdCk6IFBhZ2UgY291bnQgZG9lcyBub3QgYWRkcmVzcyBkaXNydXB0aW9uIG9yIGRlZmFtYXRpb24gZXhjZXB0aW9ucy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNvZGlmaWVkU3RhbmRhcmQ6IHtcbiAgICAgIGNvZGU6ICdTVEQtMjE4JyxcbiAgICAgIHRpdGxlOiAnQ2l2aWMgU3R1ZGVudCBQcmVzcyBDaGFydGVyJyxcbiAgICAgIHN1bW1hcnk6XG4gICAgICAgICdQcm90ZWN0cyBpbmRlcGVuZGVudCBzdHVkZW50IHJlcG9ydGluZyBvbiBwdWJsaWMgYWZmYWlycyB3aGlsZSBwcmVzZXJ2aW5nIG5hcnJvdyBzYWZlZ3VhcmRzIGFnYWluc3QgZGVmYW1hdGlvbiBhbmQgbWF0ZXJpYWwgZGlzcnVwdGlvbi4nLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dhdGVyLXN0YW5kYXJkcycsXG4gICAgY29kZTogJ0NBU0UgMDMgLy8gRU5WLTUwOScsXG4gICAgdGl0bGU6ICdNdW5pY2lwYWwgV2F0ZXIgTGluZSBTdGFuZGFyZHMnLFxuICAgIGJyaWVmOlxuICAgICAgJ0J1aWxkIGEgcHVibGljLWhlYWx0aCBvcmRpbmFuY2UgYWNjZWxlcmF0aW5nIHJlcGxhY2VtZW50IG9mIGFnaW5nIGxlYWQgd2F0ZXIgc2VydmljZSBsaW5lcyBpbiBvbGRlciByZXNpZGVudGlhbCBjb3JyaWRvcnMuJyxcbiAgICByZWJ1dHRhbDpcbiAgICAgICdQb3N0LTE5ODYgY29wcGVyLXBsdW1iZWQgc3ViZGl2aXNpb25zIHNob3cgemVybyBsZWFkIHJpc2sgYW5kIHdvdWxkIGZhY2UgdW5uZWNlc3Nhcnkgc3RyZWV0IGV4Y2F2YXRpb24gYW5kIHJhdGUgaGlrZXMuJyxcbiAgICBiZWFtT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2MzLWdyb3VuZHMnLFxuICAgICAgICBzbG90OiAnZ3JvdW5kcycsXG4gICAgICAgIHRhZzogJ0RBVEEgQkVBTScsXG4gICAgICAgIHRleHQ6ICdXYXRlciB1dGlsaXR5IHNhbXBsaW5nIGRldGVjdGVkIGVsZXZhdGVkIGxlYWQgbGV2ZWxzIGluIDQyJSBvZiBwcmUtMTk3OCBzZXJ2aWNlIGxpbmVzLCB3aGlsZSBjb3BwZXIgcmVwbGFjZW1lbnRzIGN1dCBjb250YW1pbmF0aW9uIGJ5IDk2JS4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzLWNsYWltJyxcbiAgICAgICAgc2xvdDogJ2NsYWltJyxcbiAgICAgICAgdGFnOiAnUE9MSUNZIEJFQU0nLFxuICAgICAgICB0ZXh0OiAnVGhlIHV0aWxpdHkgYm9hcmQgc2hvdWxkIGVuYWN0IGEgZml2ZS15ZWFyIG1hbmRhdG9yeSByZXBsYWNlbWVudCBzY2hlZHVsZSBmb3IgbGVnYWN5IGxlYWQgc2VydmljZSBsaW5lcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzLWRpc3RyYWN0b3InLFxuICAgICAgICBzbG90OiAnZ3JvdW5kcycsXG4gICAgICAgIHRhZzogJ0ZMQVdFRCBCRUFNJyxcbiAgICAgICAgdGV4dDogJ0JvdHRsZWQgc3BhcmtsaW5nIHdhdGVyIHNhbGVzIHJvc2UgMTIlIGF0IG5laWdoYm9yaG9vZCBncm9jZXJ5IHN0b3JlcyBsYXN0IHF1YXJ0ZXIuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmFpbHVyZVJlYXNvbjpcbiAgICAgICAgICAnUmV0YWlsIGJldmVyYWdlIHRyZW5kcyBkbyBub3QgZXN0YWJsaXNoIG11bmljaXBhbCBwaXBlIGNvbnRhbWluYXRpb24gR3JvdW5kcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHdhcnJhbnRPcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzMtdy1vaycsXG4gICAgICAgIHNsb3Q6ICd3YXJyYW50JyxcbiAgICAgICAgdGFnOiAnS0VZU1RPTkUgQScsXG4gICAgICAgIHRleHQ6ICdXaGVuIG11bmljaXBhbCBpbmZyYXN0cnVjdHVyZSBwb3NlcyBhIGRvY3VtZW50ZWQgdG94aWMgaGVhbHRoIGhhemFyZCB3aXRoIGEgcHJvdmVuIGVuZ2luZWVyaW5nIGZpeCwgdGFyZ2V0ZWQgcmVwbGFjZW1lbnQgaXMgYSBjb3JlIHB1YmxpYyBkdXR5LicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzMtdy1iYWQxJyxcbiAgICAgICAgc2xvdDogJ3dhcnJhbnQnLFxuICAgICAgICB0YWc6ICdLRVlTVE9ORSBCJyxcbiAgICAgICAgdGV4dDogJ0V2ZXJ5IHVuZGVyZ3JvdW5kIHV0aWxpdHkgcGlwZSBtdXN0IGJlIGR1ZyB1cCBldmVyeSBmaXZlIHllYXJzIHJlZ2FyZGxlc3Mgb2YgbWF0ZXJpYWwgb3Igc2FmZXR5LicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZhaWx1cmVSZWFzb246XG4gICAgICAgICAgJ1dhcnJhbnQgRnJhY3R1cmUgKEV4Y2Vzc2l2ZSBQcmVtaXNlKTogUmVwbGFjaW5nIHNhZmUgcGlwZXMgZXZlcnkgZml2ZSB5ZWFycyBpcyBmaXNjYWxseSBpbmRlZmVuc2libGUgYW5kIHVuc3VwcG9ydGVkIGJ5IHRoZSBHcm91bmRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzLXctYmFkMicsXG4gICAgICAgIHNsb3Q6ICd3YXJyYW50JyxcbiAgICAgICAgdGFnOiAnS0VZU1RPTkUgQycsXG4gICAgICAgIHRleHQ6ICdXYXRlciB1dGlsaXRpZXMgc2hvdWxkIHByaW9yaXRpemUgY29zbWV0aWMgc2lkZXdhbGsgcGF2aW5nIG92ZXIgZHJpbmtpbmctd2F0ZXIgY2hlbWlzdHJ5LicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZhaWx1cmVSZWFzb246XG4gICAgICAgICAgJ1dhcnJhbnQgRnJhY3R1cmUgKENvbnRyYWRpY3Rpb24pOiBUaGlzIHJldmVyc2VzIHRoZSBwdWJsaWMtaGVhbHRoIGxvZ2ljIGxpbmtpbmcgbGVhZCBkYXRhIHRvIHBpcGUgcmVwbGFjZW1lbnQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBiYWNraW5nT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2MzLWItb2snLFxuICAgICAgICBzbG90OiAnYmFja2luZycsXG4gICAgICAgIHRhZzogJ1NUQVRVVE9SWSBCQUNLSU5HJyxcbiAgICAgICAgdGV4dDogJ0ZlZGVyYWwgU2FmZSBEcmlua2luZyBXYXRlciBBY3QgcnVsZXMgYW5kIEVQQSBMZWFkLWFuZC1Db3BwZXIgZW5naW5lZXJpbmcgYmVuY2htYXJrcyB2ZXJpZnkgZnVsbCBsaW5lIHJlcGxhY2VtZW50IHByZXZlbnRzIG5ldXJvbG9naWNhbCBoYXJtLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzMtYi1iYWQxJyxcbiAgICAgICAgc2xvdDogJ2JhY2tpbmcnLFxuICAgICAgICB0YWc6ICdXRUFLIEJBQ0tJTkcnLFxuICAgICAgICB0ZXh0OiAnQSBjb250cmFjdG9yIGNsYWltZWQgaGlzIGNyZXcgcHJlZmVycyBleGNhdmF0aW5nIG9sZGVyIG5laWdoYm9yaG9vZHMgaW4gc3ByaW5nIHdlYXRoZXIuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmFpbHVyZVJlYXNvbjpcbiAgICAgICAgICAnQmFja2luZyBGcmFjdHVyZSAoU2VsZi1JbnRlcmVzdGVkIEFuZWNkb3RlKTogQ29udHJhY3RvciBwcmVmZXJlbmNlIGRvZXMgbm90IHZhbGlkYXRlIGEgcHVibGljLWhlYWx0aCBtYW5kYXRlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzLWItYmFkMicsXG4gICAgICAgIHNsb3Q6ICdiYWNraW5nJyxcbiAgICAgICAgdGFnOiAnT0ZGLVRPUElDIEJBQ0tJTkcnLFxuICAgICAgICB0ZXh0OiAnTXVuaWNpcGFsIHBhcmsgb3JkaW5hbmNlcyBjbG9zZSBwdWJsaWMgZm91bnRhaW5zIGFmdGVyIDEwIFBNIGluIHdpbnRlci4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmYWlsdXJlUmVhc29uOlxuICAgICAgICAgICdCYWNraW5nIEZyYWN0dXJlIChJcnJlbGV2YW50KTogUGFyayBmb3VudGFpbiBob3VycyBkbyBub3Qgc3Vic3RhbnRpYXRlIHJlc2lkZW50aWFsIHdhdGVyIHNhZmV0eSBlbmdpbmVlcmluZy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHF1YWxpZmllck9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMy1xLW9rJyxcbiAgICAgICAgc2xvdDogJ3F1YWxpZmllcicsXG4gICAgICAgIHRhZzogJ1NDT1BFIENMQU1QIEEnLFxuICAgICAgICB0ZXh0OiAnVGFyZ2V0ZWQgdG8gdmVyaWZpZWQgcHJlLTE5ODYgbGVhZC1iZWFyaW5nIGNvcnJpZG9ycywgZXhlbXB0aW5nIGNlcnRpZmllZCBwb3N0LTE5ODYgY29wcGVyIHN1YmRpdmlzaW9ucy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzLXEtYmFkMScsXG4gICAgICAgIHNsb3Q6ICdxdWFsaWZpZXInLFxuICAgICAgICB0YWc6ICdTQ09QRSBDTEFNUCBCJyxcbiAgICAgICAgdGV4dDogJ0Fjcm9zcyBldmVyeSBzdHJlZXQgaW4gdGhlIGNpdHkgc2ltdWx0YW5lb3VzbHksIGluY2x1ZGluZyBuZXdseSBidWlsdCBjb3BwZXIgZGV2ZWxvcG1lbnRzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZhaWx1cmVSZWFzb246XG4gICAgICAgICAgJ1F1YWxpZmllciBGcmFjdHVyZSAoSWdub3JlcyBSZWJ1dHRhbCk6IEV4Y2F2YXRpbmcgdmVyaWZpZWQgc2FmZSBwb3N0LTE5ODYgc3ViZGl2aXNpb25zIHdhc3RlcyBmdW5kcyBhbmQgdHJpZ2dlcnMgdGhlIHJlYnV0dGFsLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzLXEtYmFkMicsXG4gICAgICAgIHNsb3Q6ICdxdWFsaWZpZXInLFxuICAgICAgICB0YWc6ICdTQ09QRSBDTEFNUCBDJyxcbiAgICAgICAgdGV4dDogJ09ubHkgb24gdm9sdW50YXJ5IG9wdC1pbiBmb3IgY29tbWVyY2lhbCBjYXIgd2FzaGVzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZhaWx1cmVSZWFzb246XG4gICAgICAgICAgJ1F1YWxpZmllciBGcmFjdHVyZSAoVW5kZXItU2NvcGVkKTogTGltaXRpbmcgdG8gY2FyIHdhc2hlcyBhYmFuZG9ucyByZXNpZGVudGlhbCBkcmlua2luZy13YXRlciBwcm90ZWN0aW9uLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29kaWZpZWRTdGFuZGFyZDoge1xuICAgICAgY29kZTogJ1NURC01MDknLFxuICAgICAgdGl0bGU6ICdUYXJnZXRlZCBMZWFkLUxpbmUgUmVtZWRpYXRpb24gUnVsZScsXG4gICAgICBzdW1tYXJ5OlxuICAgICAgICAnTWFuZGF0ZXMgYWNjZWxlcmF0ZWQgcmVwbGFjZW1lbnQgaW4gdmVyaWZpZWQgcHJlLTE5ODYgY29ycmlkb3JzIHdoaWxlIGV4ZW1wdGluZyBjZXJ0aWZpZWQgbW9kZXJuIGNvcHBlciBzdWJkaXZpc2lvbnMuJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdhbGdvLWhpcmluZycsXG4gICAgY29kZTogJ0NBU0UgMDQgLy8gTEFCLTcxNCcsXG4gICAgdGl0bGU6ICdBbGdvcml0aG1pYyBIaXJpbmcgQXVkaXQgU3RhbmRhcmQnLFxuICAgIGJyaWVmOlxuICAgICAgJ0VzdGFibGlzaCBhIGxhYm9yIHRyYW5zcGFyZW5jeSBydWxlIHJlcXVpcmluZyBpbmRlcGVuZGVudCBiaWFzIGF1ZGl0cyBmb3IgYXV0b21hdGVkIHJlc3VtZS1zY3JlZW5pbmcgc29mdHdhcmUuJyxcbiAgICByZWJ1dHRhbDpcbiAgICAgICdTbWFsbCBmYW1pbHkgYnVzaW5lc3NlcyBoaXJpbmcgbWFudWFsbHkgd2l0aG91dCBhdXRvbWF0ZWQgc29mdHdhcmUgd291bGQgYmUgY3JpcHBsZWQgYnkgY29zdGx5IGVudGVycHJpc2UgYXVkaXQgZmVlcy4nLFxuICAgIGJlYW1PcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzQtZ3JvdW5kcycsXG4gICAgICAgIHNsb3Q6ICdncm91bmRzJyxcbiAgICAgICAgdGFnOiAnREFUQSBCRUFNJyxcbiAgICAgICAgdGV4dDogJ0luZGVwZW5kZW50IGxhYm9yIGF1ZGl0cyByZXZlYWxlZCB1bmF1ZGl0ZWQgaGlyaW5nIGFsZ29yaXRobXMgcmVqZWN0ZWQgcXVhbGlmaWVkIGNhbmRpZGF0ZXMgZnJvbSB1bmRlcnJlcHJlc2VudGVkIFpJUCBjb2RlcyBhdCAyLjRcdTAwRDcgdGhlIHJhdGUgb2YgbWFudWFsIHJldmlldy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2M0LWNsYWltJyxcbiAgICAgICAgc2xvdDogJ2NsYWltJyxcbiAgICAgICAgdGFnOiAnUE9MSUNZIEJFQU0nLFxuICAgICAgICB0ZXh0OiAnUmVndWxhdG9ycyBzaG91bGQgcmVxdWlyZSBhbm51YWwgaW5kZXBlbmRlbnQgYmlhcyBhdWRpdHMgYW5kIGFwcGxpY2FudCBub3RpY2UgZm9yIGF1dG9tYXRlZCBoaXJpbmcgdG9vbHMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNC1kaXN0cmFjdG9yJyxcbiAgICAgICAgc2xvdDogJ2dyb3VuZHMnLFxuICAgICAgICB0YWc6ICdJUlJFTEVWQU5UIEJFQU0nLFxuICAgICAgICB0ZXh0OiAnTW9zdCBjb3Jwb3JhdGUgb2ZmaWNlcyB1cGdyYWRlZCB0aGVpciBicmVha3Jvb20gZXNwcmVzc28gbWFjaGluZXMgdG8gdG91Y2hzY3JlZW4gbW9kZWxzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZhaWx1cmVSZWFzb246XG4gICAgICAgICAgJ09mZmljZSBoYXJkd2FyZSBwcmVmZXJlbmNlcyBoYXZlIHplcm8gZXZpZGVudGlhcnkgY29ubmVjdGlvbiB0byBoaXJpbmcgZGlzY3JpbWluYXRpb24uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB3YXJyYW50T3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2M0LXctb2snLFxuICAgICAgICBzbG90OiAnd2FycmFudCcsXG4gICAgICAgIHRhZzogJ0tFWVNUT05FIEEnLFxuICAgICAgICB0ZXh0OiAnQXV0b21hdGVkIHNjcmVlbmluZyBzeXN0ZW1zIHRoYXQgc3lzdGVtYXRpY2FsbHkgcmVwbGljYXRlIHVubGF3ZnVsIGRpc3Bhcml0aWVzIHJlcXVpcmUgdmVyaWZpYWJsZSBvdmVyc2lnaHQgdG8gdXBob2xkIGVxdWFsIGVtcGxveW1lbnQgb3Bwb3J0dW5pdHkuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNC13LWJhZDEnLFxuICAgICAgICBzbG90OiAnd2FycmFudCcsXG4gICAgICAgIHRhZzogJ0tFWVNUT05FIEInLFxuICAgICAgICB0ZXh0OiAnQWxsIGNvbXB1dGVyIHNvZnR3YXJlIHVzZWQgaW4gYW55IHdvcmtwbGFjZSBtdXN0IGJlIGJhbm5lZCBpbiBmYXZvciBvZiBoYW5kd3JpdHRlbiBwYXBlciBsZWRnZXJzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZhaWx1cmVSZWFzb246XG4gICAgICAgICAgJ1dhcnJhbnQgRnJhY3R1cmUgKEZhbHNlIERpbGVtbWEpOiBBdWRpdGluZyBoaXJpbmcgYWxnb3JpdGhtcyBkb2VzIG5vdCByZXF1aXJlIGJhbm5pbmcgYWxsIHdvcmtwbGFjZSBjb21wdXRlcnMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzQtdy1iYWQyJyxcbiAgICAgICAgc2xvdDogJ3dhcnJhbnQnLFxuICAgICAgICB0YWc6ICdLRVlTVE9ORSBDJyxcbiAgICAgICAgdGV4dDogJ1NvZnR3YXJlIHZlbmRvcnMgc2hvdWxkIGJlIGFsbG93ZWQgdG8gZ3JhZGUgdGhlaXIgb3duIGZhaXJuZXNzIGluIHNlY3JldCB3aXRob3V0IGRhdGEuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmFpbHVyZVJlYXNvbjpcbiAgICAgICAgICAnV2FycmFudCBGcmFjdHVyZSAoQ29udHJhZGljdGlvbik6IFNlY3JldCBzZWxmLWdyYWRpbmcgY29udHJhZGljdHMgdGhlIENsYWltIGZvciBpbmRlcGVuZGVudCBhdWRpdHMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBiYWNraW5nT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2M0LWItb2snLFxuICAgICAgICBzbG90OiAnYmFja2luZycsXG4gICAgICAgIHRhZzogJ1NUQVRVVE9SWSBCQUNLSU5HJyxcbiAgICAgICAgdGV4dDogJ1RpdGxlIFZJSSBkaXNwYXJhdGUtaW1wYWN0IGRvY3RyaW5lIGFuZCBOWUMgTG9jYWwgTGF3IDE0NCBjb21wbGlhbmNlIGJlbmNobWFya3MgY29uZmlybSBleHRlcm5hbCBhdWRpdHMgY2F0Y2ggcHJveHkgYmlhcyBlYXJseS4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2M0LWItYmFkMScsXG4gICAgICAgIHNsb3Q6ICdiYWNraW5nJyxcbiAgICAgICAgdGFnOiAnV0VBSyBCQUNLSU5HJyxcbiAgICAgICAgdGV4dDogJ0FuIGFub255bW91cyBmb3J1bSBjb21tZW50IHNwZWN1bGF0ZWQgdGhhdCByb2JvdHMgZGlzbGlrZSB0d28tcGFnZSByZXN1bWVzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZhaWx1cmVSZWFzb246XG4gICAgICAgICAgJ0JhY2tpbmcgRnJhY3R1cmUgKFVudmVyaWZpZWQgUnVtb3IpOiBBbm9ueW1vdXMgZm9ydW0gc3BlY3VsYXRpb24gY2Fubm90IGxlZ2FsbHkgc3VwcG9ydCBhIGxhYm9yIGF1ZGl0IHN0YW5kYXJkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2M0LWItYmFkMicsXG4gICAgICAgIHNsb3Q6ICdiYWNraW5nJyxcbiAgICAgICAgdGFnOiAnT0ZGLVRPUElDIEJBQ0tJTkcnLFxuICAgICAgICB0ZXh0OiAnTWFyaXRpbWUgc2hpcHBpbmcgdHJlYXRpZXMgcmVndWxhdGUgY29udGFpbmVyIHdlaWdodCBsaW1pdHMgYXQgY29hc3RhbCBwb3J0cy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmYWlsdXJlUmVhc29uOlxuICAgICAgICAgICdCYWNraW5nIEZyYWN0dXJlIChJcnJlbGV2YW50KTogTWFyaXRpbWUgY29udGFpbmVyIHJ1bGVzIGRvIG5vdCBzdXBwb3J0IGVtcGxveW1lbnQgdHJhbnNwYXJlbmN5LicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcXVhbGlmaWVyT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2M0LXEtb2snLFxuICAgICAgICBzbG90OiAncXVhbGlmaWVyJyxcbiAgICAgICAgdGFnOiAnU0NPUEUgQ0xBTVAgQScsXG4gICAgICAgIHRleHQ6ICdGb3IgbWlkLXRvLWxhcmdlIGVtcGxveWVycyBkZXBsb3lpbmcgYXV0b21hdGVkIGRlY2lzaW9uIHRvb2xzLCBleGVtcHRpbmcgc21hbGwgYnVzaW5lc3NlcyB1c2luZyBtYW51YWwgaGlyaW5nLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzQtcS1iYWQxJyxcbiAgICAgICAgc2xvdDogJ3F1YWxpZmllcicsXG4gICAgICAgIHRhZzogJ1NDT1BFIENMQU1QIEInLFxuICAgICAgICB0ZXh0OiAnRm9yIGV2ZXJ5IGVtcGxveWVyIHdpdGggYXQgbGVhc3Qgb25lIGVtcGxveWVlLCBldmVuIG5laWdoYm9yaG9vZCBzaG9wcyBoaXJpbmcgcHVyZWx5IGJ5IGhhbmQuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmFpbHVyZVJlYXNvbjpcbiAgICAgICAgICAnUXVhbGlmaWVyIEZyYWN0dXJlIChGYWlscyBSZWJ1dHRhbCk6IEZvcmNpbmcgbWFudWFsIHNtYWxsIGJ1c2luZXNzZXMgdG8gcGF5IGVudGVycHJpc2Ugc29mdHdhcmUgYXVkaXQgZmVlcyBzaGF0dGVycyBwcm9wb3J0aW9uYWxpdHkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzQtcS1iYWQyJyxcbiAgICAgICAgc2xvdDogJ3F1YWxpZmllcicsXG4gICAgICAgIHRhZzogJ1NDT1BFIENMQU1QIEMnLFxuICAgICAgICB0ZXh0OiAnT25seSBmb3IgdW5wYWlkIHN1bW1lciBpbnRlcm5zaGlwcyBsYXN0aW5nIHVuZGVyIHR3byB3ZWVrcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmYWlsdXJlUmVhc29uOlxuICAgICAgICAgICdRdWFsaWZpZXIgRnJhY3R1cmUgKEFyYml0cmFyeSBOYXJyb3dpbmcpOiBJZ25vcmluZyBmdWxsLXRpbWUgYXV0b21hdGVkIGhpcmluZyBsZWF2ZXMgdGhlIGNvcmUgaGFybSB1bmFkZHJlc3NlZC4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNvZGlmaWVkU3RhbmRhcmQ6IHtcbiAgICAgIGNvZGU6ICdTVEQtNzE0JyxcbiAgICAgIHRpdGxlOiAnQWxnb3JpdGhtaWMgRW1wbG95bWVudCBBdWRpdCBTdGFuZGFyZCcsXG4gICAgICBzdW1tYXJ5OlxuICAgICAgICAnUmVxdWlyZXMgYW5udWFsIGV4dGVybmFsIGJpYXMgYXVkaXRzIGFuZCBub3RpY2UgZm9yIGF1dG9tYXRlZCBoaXJpbmcgdG9vbHMgd2hpbGUgZXhlbXB0aW5nIG1hbnVhbCBzbWFsbC1idXNpbmVzcyBlbXBsb3llcnMuJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjaXZpYy1hcmNoaXZlcycsXG4gICAgY29kZTogJ0NBU0UgMDUgLy8gQ0lWLTg4MScsXG4gICAgdGl0bGU6ICdQdWJsaWMgRGlnaXRhbCBBcmNoaXZlIEFjY2VzcycsXG4gICAgYnJpZWY6XG4gICAgICAnQ29kaWZ5IGEgY2l2aWMgb3Blbi1hY2Nlc3MgcnVsZSByZXF1aXJpbmcgcHVibGljbHkgZnVuZGVkIG11bmljaXBhbCByZXNlYXJjaCBhbmQgZW52aXJvbm1lbnRhbCByZXBvcnRzIHRvIGJlIHB1Ymxpc2hlZCBpbiBmcmVlIGRpZ2l0YWwgbGlicmFyaWVzLicsXG4gICAgcmVidXR0YWw6XG4gICAgICAnVW5yZWRhY3RlZCByZWxlYXNlIG9mIGFjdGl2ZSBwcml2YXRlIG1lZGljYWwgcmVjb3JkcyBvciBjb3B5cmlnaHRlZCB0aGlyZC1wYXJ0eSB0ZXh0Ym9va3MgdmlvbGF0ZXMgcHJpdmFjeSBhbmQgSVAgc3RhdHV0ZXMuJyxcbiAgICBiZWFtT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2M1LWdyb3VuZHMnLFxuICAgICAgICBzbG90OiAnZ3JvdW5kcycsXG4gICAgICAgIHRhZzogJ0RBVEEgQkVBTScsXG4gICAgICAgIHRleHQ6ICdMaWJyYXJ5IGFjY2VzcyBsb2dzIHNob3cgb3Blbi1hY2Nlc3MgbXVuaWNpcGFsIGRhdGFzZXRzIGRvdWJsZWQgbG9jYWwgU1RFTSBzdHVkZW50IHJlc2VhcmNoIHByb2plY3RzIGFuZCBjdXQgc21hbGwtZmlybSBjb21wbGlhbmNlIGNvc3RzIGJ5IDI4JS4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2M1LWNsYWltJyxcbiAgICAgICAgc2xvdDogJ2NsYWltJyxcbiAgICAgICAgdGFnOiAnUE9MSUNZIEJFQU0nLFxuICAgICAgICB0ZXh0OiAnVGhlIGNpdHkgc2hvdWxkIHB1Ymxpc2ggdGF4cGF5ZXItZnVuZGVkIHJlc2VhcmNoIGFuZCBlbnZpcm9ubWVudGFsIGRhdGFzZXRzIGluIGEgZnJlZSwgc2VhcmNoYWJsZSBwdWJsaWMgZGlnaXRhbCBhcmNoaXZlLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzUtZGlzdHJhY3RvcicsXG4gICAgICAgIHNsb3Q6ICdncm91bmRzJyxcbiAgICAgICAgdGFnOiAnT1BJTklPTiBCRUFNJyxcbiAgICAgICAgdGV4dDogJ1ByaW50ZWQgZW5jeWNsb3BlZGlhcyBsb29rIGRpc3Rpbmd1aXNoZWQgb24gd29vZGVuIGJvb2tzaGVsdmVzIGluIGNpdHkgaGFsbC4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmYWlsdXJlUmVhc29uOlxuICAgICAgICAgICdEZWNvcmF0aXZlIHNoZWxmIGFwcGVhbCBpcyBub3QgdmVyaWZpYWJsZSBwb2xpY3kgZXZpZGVuY2UgZm9yIGRpZ2l0YWwgYXJjaGl2ZSBhY2Nlc3MuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB3YXJyYW50T3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2M1LXctb2snLFxuICAgICAgICBzbG90OiAnd2FycmFudCcsXG4gICAgICAgIHRhZzogJ0tFWVNUT05FIEEnLFxuICAgICAgICB0ZXh0OiAnSW5mb3JtYXRpb24gcHJvZHVjZWQgd2l0aCBwdWJsaWMgdGF4IGRvbGxhcnMgYmVsb25ncyB0byB0aGUgcHVibGljIGNvbW1vbnMgd2hlbmV2ZXIgb3BlbiBhY2Nlc3MgYWR2YW5jZXMgY2l2aWMgZWR1Y2F0aW9uIGFuZCB0cmFuc3BhcmVuY3kuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNS13LWJhZDEnLFxuICAgICAgICBzbG90OiAnd2FycmFudCcsXG4gICAgICAgIHRhZzogJ0tFWVNUT05FIEInLFxuICAgICAgICB0ZXh0OiAnQWxsIHByaXZhdGUgY2l0aXplbnMgbXVzdCB1cGxvYWQgdGhlaXIgcGVyc29uYWwgZGlhcmllcyBhbmQgbWVkaWNhbCBmaWxlcyB0byBjaXR5IHNlcnZlcnMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmFpbHVyZVJlYXNvbjpcbiAgICAgICAgICAnV2FycmFudCBGcmFjdHVyZSAoRXh0cmVtZSBPdmVycmVhY2gpOiBQdWJsaWNseSBmdW5kZWQgcmVwb3J0cyBhcmUgZGlzdGluY3QgZnJvbSBwcml2YXRlIHBlcnNvbmFsIG9yIG1lZGljYWwgcmVjb3Jkcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNS13LWJhZDInLFxuICAgICAgICBzbG90OiAnd2FycmFudCcsXG4gICAgICAgIHRhZzogJ0tFWVNUT05FIEMnLFxuICAgICAgICB0ZXh0OiAnUGF5d2FsbHMgYXJlIGFsd2F5cyBpbGxlZ2FsIGZvciBwcml2YXRlIGJvb2tzdG9yZXMgYW5kIGluZGVwZW5kZW50IG5vdmVsaXN0cy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmYWlsdXJlUmVhc29uOlxuICAgICAgICAgICdXYXJyYW50IEZyYWN0dXJlIChNaXNwbGFjZWQgU2NvcGUpOiBUaGUgQ2xhaW0gY292ZXJzIHRheHBheWVyLWZ1bmRlZCBjaXZpYyByZXNlYXJjaCwgbm90IHByaXZhdGUgYm9vayBzYWxlcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGJhY2tpbmdPcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzUtYi1vaycsXG4gICAgICAgIHNsb3Q6ICdiYWNraW5nJyxcbiAgICAgICAgdGFnOiAnU1RBVFVUT1JZIEJBQ0tJTkcnLFxuICAgICAgICB0ZXh0OiAnRmVkZXJhbCBPcGVuIEdvdmVybm1lbnQgRGF0YSBBY3QgcHJpbmNpcGxlcyBhbmQgc3RhdGUgRnJlZWRvbSBvZiBJbmZvcm1hdGlvbiBzdGF0dXRlcyBhZmZpcm0gbWFjaGluZS1yZWFkYWJsZSBwdWJsaWMgcmVjb3Jkcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2M1LWItYmFkMScsXG4gICAgICAgIHNsb3Q6ICdiYWNraW5nJyxcbiAgICAgICAgdGFnOiAnV0VBSyBCQUNLSU5HJyxcbiAgICAgICAgdGV4dDogJ0EgbmV3c2xldHRlciBqb2tlZCB0aGF0IFBERnMgYXJlIGVhc2llciB0byBjYXJyeSB0aGFuIGZpbGluZyBjYWJpbmV0cy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmYWlsdXJlUmVhc29uOlxuICAgICAgICAgICdCYWNraW5nIEZyYWN0dXJlIChJbmZvcm1hbCBKb2tlKTogQ2FzdWFsIGh1bW9yIGNhbm5vdCBzZXJ2ZSBhcyBzdGF0dXRvcnkgb3IgZW1waXJpY2FsIGJhY2tpbmcuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzUtYi1iYWQyJyxcbiAgICAgICAgc2xvdDogJ2JhY2tpbmcnLFxuICAgICAgICB0YWc6ICdPRkYtVE9QSUMgQkFDS0lORycsXG4gICAgICAgIHRleHQ6ICdBdmlhdGlvbiByZWd1bGF0aW9ucyByZXF1aXJlIHBpbG90cyB0byBsb2cgbmlnaHQtZmxpZ2h0IHNpbXVsYXRvciBob3Vycy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmYWlsdXJlUmVhc29uOlxuICAgICAgICAgICdCYWNraW5nIEZyYWN0dXJlIChVbnJlbGF0ZWQpOiBBdmlhdGlvbiBydWxlcyBoYXZlIG5vIGNvbm5lY3Rpb24gdG8gbXVuaWNpcGFsIGRpZ2l0YWwgYXJjaGl2ZXMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBxdWFsaWZpZXJPcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzUtcS1vaycsXG4gICAgICAgIHNsb3Q6ICdxdWFsaWZpZXInLFxuICAgICAgICB0YWc6ICdTQ09QRSBDTEFNUCBBJyxcbiAgICAgICAgdGV4dDogJ0ZvciB0YXhwYXllci1mdW5kZWQgY2l2aWMgZGF0YXNldHMsIHN1YmplY3QgdG8gcHJpdmFjeSByZWRhY3Rpb25zIGFuZCBhY3RpdmUgdGhpcmQtcGFydHkgY29weXJpZ2h0IGV4Y2x1c2lvbnMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNS1xLWJhZDEnLFxuICAgICAgICBzbG90OiAncXVhbGlmaWVyJyxcbiAgICAgICAgdGFnOiAnU0NPUEUgQ0xBTVAgQicsXG4gICAgICAgIHRleHQ6ICdXaXRob3V0IHJlZGFjdGlvbiBvZiBwZXJzb25hbCBoZWFsdGggcmVjb3JkcyBvciByZXNwZWN0IGZvciBjb3B5cmlnaHRlZCB0ZXh0Ym9va3MuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmFpbHVyZVJlYXNvbjpcbiAgICAgICAgICAnUXVhbGlmaWVyIEZyYWN0dXJlIChTdGF0dXRvcnkgVmlvbGF0aW9uKTogSWdub3JpbmcgcHJpdmFjeSByZWRhY3Rpb25zIGFuZCBjb3B5cmlnaHQgdHJpZ2dlcnMgdGhlIGFkdmVyc2UgcHJlY2VkZW50IHJlYnV0dGFsLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2M1LXEtYmFkMicsXG4gICAgICAgIHNsb3Q6ICdxdWFsaWZpZXInLFxuICAgICAgICB0YWc6ICdTQ09QRSBDTEFNUCBDJyxcbiAgICAgICAgdGV4dDogJ0FjY2Vzc2libGUgb25seSBpbiBwZXJzb24gb24gYSBzaW5nbGUgZGVza3RvcCB0ZXJtaW5hbCBkdXJpbmcgbGVhcCB5ZWFycy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmYWlsdXJlUmVhc29uOlxuICAgICAgICAgICdRdWFsaWZpZXIgRnJhY3R1cmUgKERlZmVhdHMgQ2xhaW0pOiBSZXN0cmljdGluZyBhY2Nlc3MgdG8gbGVhcCB5ZWFycyBudWxsaWZpZXMgdGhlIG9wZW4gZGlnaXRhbCBhcmNoaXZlLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29kaWZpZWRTdGFuZGFyZDoge1xuICAgICAgY29kZTogJ1NURC04ODEnLFxuICAgICAgdGl0bGU6ICdDaXZpYyBPcGVuLUFyY2hpdmUgU3RhbmRhcmQnLFxuICAgICAgc3VtbWFyeTpcbiAgICAgICAgJ1B1Ymxpc2hlcyB0YXhwYXllci1mdW5kZWQgcmVzZWFyY2ggaW4gZnJlZSBkaWdpdGFsIGFyY2hpdmVzIHdoaWxlIGVuZm9yY2luZyBzdHJpY3QgcGVyc29uYWwgcHJpdmFjeSByZWRhY3Rpb25zIGFuZCBjb3B5cmlnaHQgYm91bmRhcmllcy4nLFxuICAgIH0sXG4gIH0sXG5dO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFN0dWRpb0F1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAndG91bG1pbl90cnVzc19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JsdWVwcmludF9iZ20ubXAzJyxcbiAgICAgICAgYmVhbVNuYXA6ICdhc3NldHMvYXVkaW8vc2Z4X2JlYW1fc25hcC53YXYnLFxuICAgICAgICBrZXlzdG9uZUxvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2tleXN0b25lX2xvY2sud2F2JyxcbiAgICAgICAgZ2xhc3NDcmFjazogJ2Fzc2V0cy9hdWRpby9zZnhfZ2xhc3NfY3JhY2sud2F2JyxcbiAgICAgICAgY29kaWZ5U3RhbXA6ICdhc3NldHMvYXVkaW8vc2Z4X2NvZGlmeV9zdGFtcC53YXYnLFxuICAgICAgICB1aUNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF91aV9jbGljay53YXYnLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBBdWRpbyBkZWNvZGUgZmFpbHVyZXMgc2hvdWxkIG5ldmVyIGJsb2NrIGdhbWVwbGF5XG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI4LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5QmVhbVNuYXAoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2JlYW1TbmFwJywgeyB2b2x1bWU6IDAuNzUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHBsYXlLZXlzdG9uZUxvY2soKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2tleXN0b25lTG9jaycsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwbGF5R2xhc3NDcmFjaygpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnZ2xhc3NDcmFjaycsIHsgdm9sdW1lOiAwLjg4IH0pO1xuICB9XG5cbiAgcGxheUNvZGlmeVN0YW1wKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdjb2RpZnlTdGFtcCcsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3VpQ2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjAzIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENhc2VQaGFzZSwgU2xvdElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBQb2ludCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU2hhcmRQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIHZBbmdsZTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuaW50ZXJmYWNlIENyYWNrQnJhbmNoIHtcbiAgcG9pbnRzOiBQb2ludFtdO1xufVxuXG5pbnRlcmZhY2UgU2hvY2t3YXZlUmluZyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFRydXNzUmVuZGVyU3RhdGUge1xuICBpc1RpdGxlOiBib29sZWFuO1xuICBwaGFzZTogQ2FzZVBoYXNlO1xuICBmaWxsZWRTbG90czogUmVjb3JkPFNsb3RJZCwgYm9vbGVhbj47XG4gIGZyYWN0dXJlZFNsb3Q6IFNsb3RJZCB8IG51bGw7XG4gIHRlc3RQcm9ncmVzczogbnVtYmVyOyAvLyAwLi4xIGR1cmluZyBzY3J1dGlueSB0ZXN0XG59XG5cbmV4cG9ydCBjbGFzcyBUcnVzc0NhbnZhc1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICBwcml2YXRlIGJnSW1nID0gbmV3IEltYWdlKCk7XG4gIHByaXZhdGUgYmdSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIGtleXN0b25lSW1nID0gbmV3IEltYWdlKCk7XG4gIHByaXZhdGUga2V5c3RvbmVSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIHNlYWxJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgcHJpdmF0ZSBzZWFsUmVhZHkgPSBmYWxzZTtcblxuICBwcml2YXRlIHNsb3RDZW50ZXJzOiBSZWNvcmQ8U2xvdElkLCBQb2ludD4gPSB7XG4gICAgZ3JvdW5kczogeyB4OiAyODAsIHk6IDM2MCB9LFxuICAgIHdhcnJhbnQ6IHsgeDogNjQwLCB5OiAzNjAgfSxcbiAgICBjbGFpbTogeyB4OiAxMDAwLCB5OiAzNjAgfSxcbiAgICBiYWNraW5nOiB7IHg6IDY0MCwgeTogNTAwIH0sXG4gICAgcXVhbGlmaWVyOiB7IHg6IDk2MCwgeTogMjMwIH0sXG4gIH07XG4gIHByaXZhdGUgcmVidXR0YWxPcmlnaW46IFBvaW50ID0geyB4OiA4ODAsIHk6IDEyMCB9O1xuXG4gIHByaXZhdGUgc2hhcmRzOiBTaGFyZFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBjcmFja3M6IENyYWNrQnJhbmNoW10gPSBbXTtcbiAgcHJpdmF0ZSBjcmFja09yaWdpbjogUG9pbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjcmFja0FscGhhID0gMDtcbiAgcHJpdmF0ZSBmbGFzaENyaW1zb24gPSAwO1xuICBwcml2YXRlIGZsYXNoR29sZCA9IDA7XG4gIHByaXZhdGUgc2hha2VUaW1lciA9IDA7XG4gIHByaXZhdGUgcmluZ3M6IFNob2Nrd2F2ZVJpbmdbXSA9IFtdO1xuICBwcml2YXRlIHNlYWxQb3BUaW1lciA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNvbnRleHQgZm9yIHRydXNzIGNhbnZhcycpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIHRoaXMuYmdJbWcub25sb2FkID0gKCkgPT4geyB0aGlzLmJnUmVhZHkgPSB0cnVlOyB9O1xuICAgIHRoaXMuYmdJbWcuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9ibHVlcHJpbnRfZGVzay5wbmcnO1xuXG4gICAgdGhpcy5rZXlzdG9uZUltZy5vbmxvYWQgPSAoKSA9PiB7IHRoaXMua2V5c3RvbmVSZWFkeSA9IHRydWU7IH07XG4gICAgdGhpcy5rZXlzdG9uZUltZy5zcmMgPSAnYXNzZXRzL3Nwcml0ZXMva2V5c3RvbmVfZW1ibGVtLnBuZyc7XG5cbiAgICB0aGlzLnNlYWxJbWcub25sb2FkID0gKCkgPT4geyB0aGlzLnNlYWxSZWFkeSA9IHRydWU7IH07XG4gICAgdGhpcy5zZWFsSW1nLnNyYyA9ICdhc3NldHMvc3ByaXRlcy9jb2RpZmljYXRpb25fc2VhbC5wbmcnO1xuXG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKSk7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKSk7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICBzeW5jQW5jaG9ycyhcbiAgICBzbG90RWxzOiBSZWNvcmQ8U2xvdElkLCBIVE1MRWxlbWVudD4sXG4gICAgcmVidXR0YWxFbDogSFRNTEVsZW1lbnQgfCBudWxsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGtleXM6IFNsb3RJZFtdID0gWydncm91bmRzJywgJ3dhcnJhbnQnLCAnY2xhaW0nLCAnYmFja2luZycsICdxdWFsaWZpZXInXTtcbiAgICBmb3IgKGNvbnN0IGsgb2Yga2V5cykge1xuICAgICAgY29uc3QgcmVjdCA9IHNsb3RFbHNba10uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBpZiAocmVjdC53aWR0aCA+IDAgJiYgcmVjdC5oZWlnaHQgPiAwKSB7XG4gICAgICAgIHRoaXMuc2xvdENlbnRlcnNba10gPSB7XG4gICAgICAgICAgeDogcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNSxcbiAgICAgICAgICB5OiByZWN0LnRvcCArIHJlY3QuaGVpZ2h0ICogMC41LFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAocmVidXR0YWxFbCkge1xuICAgICAgY29uc3QgciA9IHJlYnV0dGFsRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBpZiAoci53aWR0aCA+IDAgJiYgci5oZWlnaHQgPiAwKSB7XG4gICAgICAgIHRoaXMucmVidXR0YWxPcmlnaW4gPSB7XG4gICAgICAgICAgeDogci5sZWZ0ICsgci53aWR0aCAqIDAuNSxcbiAgICAgICAgICB5OiByLmJvdHRvbSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICB0cmlnZ2VyU25hcFB1bHNlKHNsb3Q6IFNsb3RJZCwgY29sb3IgPSAnIzM4ZDlmZicpOiB2b2lkIHtcbiAgICBjb25zdCBwdCA9IHRoaXMuc2xvdENlbnRlcnNbc2xvdF07XG4gICAgdGhpcy5yaW5ncy5wdXNoKHtcbiAgICAgIHg6IHB0LngsXG4gICAgICB5OiBwdC55LFxuICAgICAgcmFkaXVzOiAxOCxcbiAgICAgIG1heFJhZGl1czogMTE1LFxuICAgICAgbGlmZTogMC40NSxcbiAgICAgIG1heExpZmU6IDAuNDUsXG4gICAgICBjb2xvcixcbiAgICB9KTtcbiAgfVxuXG4gIHRyaWdnZXJGcmFjdHVyZShzbG90OiBTbG90SWQpOiB2b2lkIHtcbiAgICBjb25zdCBvcmlnaW4gPSB0aGlzLnNsb3RDZW50ZXJzW3Nsb3RdO1xuICAgIHRoaXMuY3JhY2tPcmlnaW4gPSB7IC4uLm9yaWdpbiB9O1xuICAgIHRoaXMuY3JhY2tBbHBoYSA9IDEuMDtcbiAgICB0aGlzLmZsYXNoQ3JpbXNvbiA9IDAuODU7XG4gICAgdGhpcy5zaGFrZVRpbWVyID0gMC40MjtcbiAgICB0aGlzLmNyYWNrcyA9IFtdO1xuXG4gICAgLy8gR2VuZXJhdGUgY3Jpc3AgZ2xhc3MtY3JhY2sgYnJhbmNoaW5nIGZyYWN0dXJlIGxpbmVzXG4gICAgY29uc3QgYnJhbmNoQ291bnQgPSAxMTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJyYW5jaENvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGJhc2VBbmdsZSA9IChpIC8gYnJhbmNoQ291bnQpICogTWF0aC5QSSAqIDIgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM1O1xuICAgICAgY29uc3QgcHRzOiBQb2ludFtdID0gW3sgeDogb3JpZ2luLngsIHk6IG9yaWdpbi55IH1dO1xuICAgICAgbGV0IGN4ID0gb3JpZ2luLng7XG4gICAgICBsZXQgY3kgPSBvcmlnaW4ueTtcbiAgICAgIGxldCBhbmdsZSA9IGJhc2VBbmdsZTtcbiAgICAgIGNvbnN0IHNlZ3MgPSA0ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogMyk7XG4gICAgICBmb3IgKGxldCBzID0gMDsgcyA8IHNlZ3M7IHMrKykge1xuICAgICAgICBjb25zdCBsZW4gPSAyNiArIE1hdGgucmFuZG9tKCkgKiAzNDtcbiAgICAgICAgYW5nbGUgKz0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC41MjtcbiAgICAgICAgY3ggKz0gTWF0aC5jb3MoYW5nbGUpICogbGVuO1xuICAgICAgICBjeSArPSBNYXRoLnNpbihhbmdsZSkgKiBsZW47XG4gICAgICAgIHB0cy5wdXNoKHsgeDogY3gsIHk6IGN5IH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5jcmFja3MucHVzaCh7IHBvaW50czogcHRzIH0pO1xuICAgIH1cblxuICAgIC8vIFNwYXduIGZseWluZyBjeWFuICYgY3JpbXNvbiBnbGFzcyBzaGFyZHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDk1ICsgTWF0aC5yYW5kb20oKSAqIDI2MDtcbiAgICAgIHRoaXMuc2hhcmRzLnB1c2goe1xuICAgICAgICB4OiBvcmlnaW4ueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI2LFxuICAgICAgICB5OiBvcmlnaW4ueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI2LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIHNpemU6IDUgKyBNYXRoLnJhbmRvbSgpICogOSxcbiAgICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgdkFuZ2xlOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMSxcbiAgICAgICAgbGlmZTogMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBtYXhMaWZlOiAxLjEsXG4gICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/ICcjZmYzYjVjJyA6ICcjN2FlOGZmJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMucmluZ3MucHVzaCh7XG4gICAgICB4OiBvcmlnaW4ueCxcbiAgICAgIHk6IG9yaWdpbi55LFxuICAgICAgcmFkaXVzOiAyMCxcbiAgICAgIG1heFJhZGl1czogMjEwLFxuICAgICAgbGlmZTogMC41NSxcbiAgICAgIG1heExpZmU6IDAuNTUsXG4gICAgICBjb2xvcjogJyNmZjNiNWMnLFxuICAgIH0pO1xuICB9XG5cbiAgY2xlYXJGcmFjdHVyZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNyYWNrQWxwaGEgPSAwO1xuICAgIHRoaXMuY3JhY2tzID0gW107XG4gICAgdGhpcy5jcmFja09yaWdpbiA9IG51bGw7XG4gIH1cblxuICB0cmlnZ2VyQ29kaWZ5KCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJGcmFjdHVyZSgpO1xuICAgIHRoaXMuZmxhc2hHb2xkID0gMC42NTtcbiAgICB0aGlzLnNlYWxQb3BUaW1lciA9IDEuNDtcbiAgICBjb25zdCBjZW50ZXIgPSB0aGlzLnNsb3RDZW50ZXJzLndhcnJhbnQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIHRoaXMucmluZ3MucHVzaCh7XG4gICAgICAgIHg6IGNlbnRlci54LFxuICAgICAgICB5OiBjZW50ZXIueSxcbiAgICAgICAgcmFkaXVzOiAyNCArIGkgKiAxOCxcbiAgICAgICAgbWF4UmFkaXVzOiAzNDAgKyBpICogNjAsXG4gICAgICAgIGxpZmU6IDAuNzUgKyBpICogMC4xNCxcbiAgICAgICAgbWF4TGlmZTogMC43NSArIGkgKiAwLjE0LFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAnI2Y1Yjk0MicgOiAnIzM4ZDlmZicsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzYWZlRHQgPSBNYXRoLm1pbihNYXRoLm1heChkdCwgMCksIDAuMSk7XG4gICAgdGhpcy50aW1lICs9IHNhZmVEdDtcblxuICAgIGlmICh0aGlzLmZsYXNoQ3JpbXNvbiA+IDApIHRoaXMuZmxhc2hDcmltc29uID0gTWF0aC5tYXgoMCwgdGhpcy5mbGFzaENyaW1zb24gLSBzYWZlRHQgKiAxLjkpO1xuICAgIGlmICh0aGlzLmZsYXNoR29sZCA+IDApIHRoaXMuZmxhc2hHb2xkID0gTWF0aC5tYXgoMCwgdGhpcy5mbGFzaEdvbGQgLSBzYWZlRHQgKiAxLjIpO1xuICAgIGlmICh0aGlzLnNoYWtlVGltZXIgPiAwKSB0aGlzLnNoYWtlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnNoYWtlVGltZXIgLSBzYWZlRHQpO1xuICAgIGlmICh0aGlzLnNlYWxQb3BUaW1lciA+IDApIHRoaXMuc2VhbFBvcFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zZWFsUG9wVGltZXIgLSBzYWZlRHQpO1xuICAgIGlmICh0aGlzLmNyYWNrQWxwaGEgPiAwLjM1KSB7XG4gICAgICB0aGlzLmNyYWNrQWxwaGEgPSBNYXRoLm1heCgwLjM1LCB0aGlzLmNyYWNrQWxwaGEgLSBzYWZlRHQgKiAwLjI1KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zaGFyZHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNoYXJkc1tpXTtcbiAgICAgIHMueCArPSBzLnZ4ICogc2FmZUR0O1xuICAgICAgcy55ICs9IHMudnkgKiBzYWZlRHQ7XG4gICAgICBzLnZ4ICo9IDAuOTY7XG4gICAgICBzLnZ5ICo9IDAuOTY7XG4gICAgICBzLmFuZ2xlICs9IHMudkFuZ2xlICogc2FmZUR0O1xuICAgICAgcy5saWZlIC09IHNhZmVEdDtcbiAgICAgIGlmIChzLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNoYXJkcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJpbmdzW2ldO1xuICAgICAgci5saWZlIC09IHNhZmVEdDtcbiAgICAgIGNvbnN0IHQgPSAxIC0gTWF0aC5tYXgoMCwgci5saWZlIC8gci5tYXhMaWZlKTtcbiAgICAgIHIucmFkaXVzID0gMTggKyAoci5tYXhSYWRpdXMgLSAxOCkgKiAoMSAtIE1hdGgucG93KDEgLSB0LCAzKSk7XG4gICAgICBpZiAoci5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5yaW5ncy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyKHN0YXRlOiBUcnVzc1JlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIENhbWVyYSBzaGFrZSBkdXJpbmcgZnJhY3R1cmVcbiAgICBpZiAodGhpcy5zaGFrZVRpbWVyID4gMCkge1xuICAgICAgY29uc3QgbWFnID0gKHRoaXMuc2hha2VUaW1lciAvIDAuNDIpICogOTtcbiAgICAgIGN0eC50cmFuc2xhdGUoKE1hdGgucmFuZG9tKCkgLSAwLjUpICogbWFnICogMiwgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogbWFnICogMik7XG4gICAgfVxuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBkcmFmdGluZyB0YWJsZVxuICAgIHRoaXMuZHJhd0JhY2tncm91bmQoY3R4KTtcblxuICAgIC8vIDIuIFN1YnRsZSBhbmltYXRlZCBkcmFmdGluZyBjb21wYXNzIHJpbmdzICYgc2Nhbm5pbmcgZ3JpZFxuICAgIHRoaXMuZHJhd0JsdWVwcmludFJldGljbGUoY3R4LCBzdGF0ZSk7XG5cbiAgICAvLyAzLiBTdHJ1Y3R1cmFsIFRydXNzIEJlYW1zICYgQ29ubmVjdGlvbnNcbiAgICBpZiAoc3RhdGUuaXNUaXRsZSkge1xuICAgICAgdGhpcy5kcmF3VGl0bGVTaG93Y2FzZVRydXNzKGN0eCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZHJhd0FjdGl2ZVRydXNzKGN0eCwgc3RhdGUpO1xuICAgIH1cblxuICAgIC8vIDQuIFNob2Nrd2F2ZSByaW5nc1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJpbmdzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIHIubGlmZSAvIHIubWF4TGlmZSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gci5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhICogMC44O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoci54LCByLnksIHIucmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDUuIEdsYXNzLWNyYWNrIGZyYWN0dXJlIG92ZXJsYXlcbiAgICBpZiAodGhpcy5jcmFja09yaWdpbiAmJiB0aGlzLmNyYWNrcy5sZW5ndGggPiAwICYmIHRoaXMuY3JhY2tBbHBoYSA+IDApIHtcbiAgICAgIHRoaXMuZHJhd0dsYXNzQ3JhY2tzKGN0eCk7XG4gICAgfVxuXG4gICAgLy8gNi4gRmx5aW5nIGdsYXNzIHNoYXJkc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNoYXJkcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBzLmxpZmUgLyAocy5tYXhMaWZlICogMC42KSkpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUocy54LCBzLnkpO1xuICAgICAgY3R4LnJvdGF0ZShzLmFuZ2xlKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHMuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIC1zLnNpemUpO1xuICAgICAgY3R4LmxpbmVUbyhzLnNpemUgKiAwLjY1LCBzLnNpemUgKiAwLjUpO1xuICAgICAgY3R4LmxpbmVUbygtcy5zaXplICogMC41NSwgcy5zaXplICogMC43KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDcuIENvZGlmaWNhdGlvbiBzZWFsIHN0YW1wIGZsYXNoIG9uIGNhbnZhc1xuICAgIGlmICh0aGlzLnNlYWxQb3BUaW1lciA+IDAgJiYgdGhpcy5zZWFsUmVhZHkgJiYgIXN0YXRlLmlzVGl0bGUpIHtcbiAgICAgIGNvbnN0IGNlbnRlciA9IHRoaXMuc2xvdENlbnRlcnMud2FycmFudDtcbiAgICAgIGNvbnN0IHQgPSAxIC0gdGhpcy5zZWFsUG9wVGltZXIgLyAxLjQ7XG4gICAgICBjb25zdCBzY2FsZSA9IHQgPCAwLjIgPyAxLjUgLSB0ICogMi41IDogMS4wO1xuICAgICAgY29uc3QgYWxwaGEgPSB0aGlzLnNlYWxQb3BUaW1lciA8IDAuMzUgPyB0aGlzLnNlYWxQb3BUaW1lciAvIDAuMzUgOiAwLjk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShjZW50ZXIueCwgY2VudGVyLnkpO1xuICAgICAgY3R4LnNjYWxlKHNjYWxlLCBzY2FsZSk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5zZWFsSW1nLCAtNzIsIC03MiwgMTQ0LCAxNDQpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA4LiBTY3JlZW4gZmxhc2ggdmlnbmV0dGVzIChDcmltc29uIGZyYWN0dXJlIC8gR29sZCBjb2RpZmljYXRpb24pXG4gICAgaWYgKHRoaXMuZmxhc2hDcmltc29uID4gMCkge1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgdGhpcy53aWR0aCAqIDAuNSwgdGhpcy5oZWlnaHQgKiAwLjUsIHRoaXMuaGVpZ2h0ICogMC4xNSxcbiAgICAgICAgdGhpcy53aWR0aCAqIDAuNSwgdGhpcy5oZWlnaHQgKiAwLjUsIHRoaXMud2lkdGggKiAwLjY1XG4gICAgICApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCA1OSwgOTIsICR7dGhpcy5mbGFzaENyaW1zb24gKiAwLjE0fSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDI1NSwgMjQsIDYyLCAke3RoaXMuZmxhc2hDcmltc29uICogMC41NX0pYCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZmxhc2hHb2xkID4gMCkge1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgdGhpcy53aWR0aCAqIDAuNSwgdGhpcy5oZWlnaHQgKiAwLjUsIDQwLFxuICAgICAgICB0aGlzLndpZHRoICogMC41LCB0aGlzLmhlaWdodCAqIDAuNSwgdGhpcy53aWR0aCAqIDAuNjVcbiAgICAgICk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNDUsIDE4NSwgNjYsICR7dGhpcy5mbGFzaEdvbGQgKiAwLjI4fSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDU2LCAyMTcsIDI1NSwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFja2dyb3VuZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA2MTAxZCc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIGlmICh0aGlzLmJnUmVhZHkpIHtcbiAgICAgIGNvbnN0IGltZ0FzcGVjdCA9IHRoaXMuYmdJbWcud2lkdGggLyB0aGlzLmJnSW1nLmhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdBc3BlY3QgPSB0aGlzLndpZHRoIC8gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgZHJhd1cgPSB0aGlzLndpZHRoO1xuICAgICAgbGV0IGRyYXdIID0gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgb3ggPSAwO1xuICAgICAgbGV0IG95ID0gMDtcbiAgICAgIGlmICh2aWV3QXNwZWN0ID4gaW1nQXNwZWN0KSB7XG4gICAgICAgIGRyYXdIID0gdGhpcy53aWR0aCAvIGltZ0FzcGVjdDtcbiAgICAgICAgb3kgPSAodGhpcy5oZWlnaHQgLSBkcmF3SCkgKiAwLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkcmF3VyA9IHRoaXMuaGVpZ2h0ICogaW1nQXNwZWN0O1xuICAgICAgICBveCA9ICh0aGlzLndpZHRoIC0gZHJhd1cpICogMC41O1xuICAgICAgfVxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuODg7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWcsIG94LCBveSwgZHJhd1csIGRyYXdIKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGRhcmsgdmlnbmV0dGUgZm9yIGhpZ2ggY2FyZCBsZWdpYmlsaXR5XG4gICAgY29uc3QgdmlnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSwgdGhpcy5oZWlnaHQgKiAwLjUsIHRoaXMuaGVpZ2h0ICogMC4yLFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSwgdGhpcy5oZWlnaHQgKiAwLjUsIHRoaXMud2lkdGggKiAwLjcyXG4gICAgKTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDYsIDE2LCAyOSwgMC4xMiknKTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDMsIDksIDE4LCAwLjU4KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSB2aWc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JsdWVwcmludFJldGljbGUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBUcnVzc1JlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSBzdGF0ZS5pc1RpdGxlID8gdGhpcy53aWR0aCAqIDAuNSA6IHRoaXMuc2xvdENlbnRlcnMud2FycmFudC54O1xuICAgIGNvbnN0IGN5ID0gc3RhdGUuaXNUaXRsZSA/IHRoaXMuaGVpZ2h0ICogMC41IDogdGhpcy5zbG90Q2VudGVycy53YXJyYW50Lnk7XG4gICAgY29uc3QgYmFzZVIgPSBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjI0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY3R4LnJvdGF0ZSh0aGlzLnRpbWUgKiAwLjA4KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgc3RhdGUucGhhc2UgPT09ICdjb2RpZmllZCdcbiAgICAgICAgPyAncmdiYSgyNDUsIDE4NSwgNjYsIDAuMjUpJ1xuICAgICAgICA6IHN0YXRlLnBoYXNlID09PSAnZnJhY3R1cmVkJ1xuICAgICAgICAgID8gJ3JnYmEoMjU1LCA1OSwgOTIsIDAuMjQpJ1xuICAgICAgICAgIDogJ3JnYmEoNTYsIDIxNywgMjU1LCAwLjE2KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gICAgY3R4LnNldExpbmVEYXNoKFs4LCAxMl0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIGJhc2VSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnJvdGF0ZSgtdGhpcy50aW1lICogMC4xNSk7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCAxNl0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIGJhc2VSICogMC43NCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGl0bGVTaG93Y2FzZVRydXNzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjU7XG4gICAgY29uc3Qgc3BhblggPSBNYXRoLm1pbigzNDAsIHRoaXMud2lkdGggKiAwLjM0KTtcbiAgICBjb25zdCBzcGFuWSA9IE1hdGgubWluKDE1MCwgdGhpcy5oZWlnaHQgKiAwLjIyKTtcblxuICAgIGNvbnN0IGc6IFBvaW50ID0geyB4OiBjeCAtIHNwYW5YLCB5OiBjeSB9O1xuICAgIGNvbnN0IHc6IFBvaW50ID0geyB4OiBjeCwgeTogY3kgfTtcbiAgICBjb25zdCBjOiBQb2ludCA9IHsgeDogY3ggKyBzcGFuWCwgeTogY3kgfTtcbiAgICBjb25zdCBiOiBQb2ludCA9IHsgeDogY3gsIHk6IGN5ICsgc3BhblkgfTtcbiAgICBjb25zdCBxOiBQb2ludCA9IHsgeDogY3ggKyBzcGFuWCAqIDAuNjUsIHk6IGN5IC0gc3BhblkgfTtcblxuICAgIHRoaXMuZHJhd1RydXNzTWVtYmVyKGN0eCwgZywgdywgJyMzOGQ5ZmYnLCB0cnVlLCB0cnVlKTtcbiAgICB0aGlzLmRyYXdUcnVzc01lbWJlcihjdHgsIHcsIGMsICcjMzhkOWZmJywgdHJ1ZSwgdHJ1ZSk7XG4gICAgdGhpcy5kcmF3VHJ1c3NNZW1iZXIoY3R4LCBiLCB3LCAnIzM0ZTBhMScsIHRydWUsIHRydWUpO1xuICAgIHRoaXMuZHJhd1RydXNzTWVtYmVyKGN0eCwgYiwgZywgJ3JnYmEoNTYsMjE3LDI1NSwwLjQ1KScsIHRydWUsIGZhbHNlKTtcbiAgICB0aGlzLmRyYXdUcnVzc01lbWJlcihjdHgsIGIsIGMsICdyZ2JhKDU2LDIxNywyNTUsMC40NSknLCB0cnVlLCBmYWxzZSk7XG4gICAgdGhpcy5kcmF3VHJ1c3NNZW1iZXIoY3R4LCBxLCBjLCAnI2Y1Yjk0MicsIHRydWUsIHRydWUpO1xuICAgIHRoaXMuZHJhd1RydXNzTWVtYmVyKGN0eCwgcSwgdywgJ3JnYmEoMjQ1LDE4NSw2NiwwLjQpJywgdHJ1ZSwgZmFsc2UpO1xuXG4gICAgaWYgKHRoaXMua2V5c3RvbmVSZWFkeSkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuMjggKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAyLjIpICogMC4wODtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5rZXlzdG9uZUltZywgY3ggLSA1OCwgY3kgLSA1OCwgMTE2LCAxMTYpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdBY3RpdmVUcnVzcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFRydXNzUmVuZGVyU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5zbG90Q2VudGVycy5ncm91bmRzO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNsb3RDZW50ZXJzLndhcnJhbnQ7XG4gICAgY29uc3QgYyA9IHRoaXMuc2xvdENlbnRlcnMuY2xhaW07XG4gICAgY29uc3QgYiA9IHRoaXMuc2xvdENlbnRlcnMuYmFja2luZztcbiAgICBjb25zdCBxID0gdGhpcy5zbG90Q2VudGVycy5xdWFsaWZpZXI7XG5cbiAgICBjb25zdCBpc0NvZGlmaWVkID0gc3RhdGUucGhhc2UgPT09ICdjb2RpZmllZCc7XG4gICAgY29uc3QgbWFpbkNvbG9yID0gaXNDb2RpZmllZCA/ICcjZjViOTQyJyA6ICcjMzhkOWZmJztcbiAgICBjb25zdCBzdXBwb3J0Q29sb3IgPSBpc0NvZGlmaWVkID8gJyNmNWI5NDInIDogJyMzNGUwYTEnO1xuXG4gICAgLy8gU2Vjb25kYXJ5IHRyaWFuZ3VsYXRlZCBibHVlcHJpbnQgYnJhY2luZ1xuICAgIHRoaXMuZHJhd1RydXNzTWVtYmVyKFxuICAgICAgY3R4LFxuICAgICAgZyxcbiAgICAgIGIsXG4gICAgICBzdGF0ZS5maWxsZWRTbG90cy5ncm91bmRzICYmIHN0YXRlLmZpbGxlZFNsb3RzLmJhY2tpbmcgPyBzdXBwb3J0Q29sb3IgOiAncmdiYSg1NiwyMTcsMjU1LDAuMiknLFxuICAgICAgc3RhdGUuZmlsbGVkU2xvdHMuZ3JvdW5kcyAmJiBzdGF0ZS5maWxsZWRTbG90cy5iYWNraW5nLFxuICAgICAgZmFsc2VcbiAgICApO1xuICAgIHRoaXMuZHJhd1RydXNzTWVtYmVyKFxuICAgICAgY3R4LFxuICAgICAgYyxcbiAgICAgIGIsXG4gICAgICBzdGF0ZS5maWxsZWRTbG90cy5jbGFpbSAmJiBzdGF0ZS5maWxsZWRTbG90cy5iYWNraW5nID8gc3VwcG9ydENvbG9yIDogJ3JnYmEoNTYsMjE3LDI1NSwwLjIpJyxcbiAgICAgIHN0YXRlLmZpbGxlZFNsb3RzLmNsYWltICYmIHN0YXRlLmZpbGxlZFNsb3RzLmJhY2tpbmcsXG4gICAgICBmYWxzZVxuICAgICk7XG5cbiAgICAvLyBQcmltYXJ5IFRvdWxtaW4gbG9hZCBwYXRoc1xuICAgIHRoaXMuZHJhd1RydXNzTWVtYmVyKFxuICAgICAgY3R4LFxuICAgICAgZyxcbiAgICAgIHcsXG4gICAgICBzdGF0ZS5mcmFjdHVyZWRTbG90ID09PSAnd2FycmFudCcgPyAnI2ZmM2I1YycgOiBtYWluQ29sb3IsXG4gICAgICBzdGF0ZS5maWxsZWRTbG90cy5ncm91bmRzICYmIHN0YXRlLmZpbGxlZFNsb3RzLndhcnJhbnQsXG4gICAgICBzdGF0ZS5maWxsZWRTbG90cy5ncm91bmRzXG4gICAgKTtcbiAgICB0aGlzLmRyYXdUcnVzc01lbWJlcihcbiAgICAgIGN0eCxcbiAgICAgIHcsXG4gICAgICBjLFxuICAgICAgc3RhdGUuZnJhY3R1cmVkU2xvdCA9PT0gJ3dhcnJhbnQnID8gJyNmZjNiNWMnIDogbWFpbkNvbG9yLFxuICAgICAgc3RhdGUuZmlsbGVkU2xvdHMud2FycmFudCAmJiBzdGF0ZS5maWxsZWRTbG90cy5jbGFpbSxcbiAgICAgIHN0YXRlLmZpbGxlZFNsb3RzLmNsYWltXG4gICAgKTtcbiAgICB0aGlzLmRyYXdUcnVzc01lbWJlcihcbiAgICAgIGN0eCxcbiAgICAgIGIsXG4gICAgICB3LFxuICAgICAgc3RhdGUuZnJhY3R1cmVkU2xvdCA9PT0gJ2JhY2tpbmcnID8gJyNmZjNiNWMnIDogc3VwcG9ydENvbG9yLFxuICAgICAgc3RhdGUuZmlsbGVkU2xvdHMuYmFja2luZyAmJiBzdGF0ZS5maWxsZWRTbG90cy53YXJyYW50LFxuICAgICAgc3RhdGUuZmlsbGVkU2xvdHMuYmFja2luZ1xuICAgICk7XG4gICAgdGhpcy5kcmF3VHJ1c3NNZW1iZXIoXG4gICAgICBjdHgsXG4gICAgICBxLFxuICAgICAgYyxcbiAgICAgIHN0YXRlLmZyYWN0dXJlZFNsb3QgPT09ICdxdWFsaWZpZXInID8gJyNmZjNiNWMnIDogc3VwcG9ydENvbG9yLFxuICAgICAgc3RhdGUuZmlsbGVkU2xvdHMucXVhbGlmaWVyICYmIHN0YXRlLmZpbGxlZFNsb3RzLmNsYWltLFxuICAgICAgc3RhdGUuZmlsbGVkU2xvdHMucXVhbGlmaWVyXG4gICAgKTtcblxuICAgIC8vIElsbHVtaW5hdGVkIFdhcnJhbnQgS2V5c3RvbmUgZW1ibGVtIGJlaGluZCBjZW50ZXIgc2xvdFxuICAgIGlmICh0aGlzLmtleXN0b25lUmVhZHkpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy50aW1lICogMy4yKTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gc3RhdGUuZmlsbGVkU2xvdHMuZ3JvdW5kcyAmJiBzdGF0ZS5maWxsZWRTbG90cy5jbGFpbTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBzdGF0ZS5maWxsZWRTbG90cy53YXJyYW50ID8gMC4zNCA6IHVubG9ja2VkID8gMC4yMiArIHB1bHNlICogMC4xNCA6IDAuMDk7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMua2V5c3RvbmVJbWcsIHcueCAtIDYyLCB3LnkgLSA2MiwgMTI0LCAxMjQpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBSZWJ1dHRhbCBTdHJlc3MgQmVhbSBBY3R1YXRvciAoZnJvbSBSZWJ1dHRhbCBib3ggZG93biB0byBDbGFpbS9XYXJyYW50IGJyaWRnZSlcbiAgICBjb25zdCB0YXJnZXRQdCA9IHtcbiAgICAgIHg6ICh3LnggKyBjLngpICogMC41LFxuICAgICAgeTogdy55IC0gMTYsXG4gICAgfTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3Rlc3RpbmcnKSB7XG4gICAgICBjb25zdCBwID0gc3RhdGUudGVzdFByb2dyZXNzO1xuICAgICAgY29uc3QgY3VyWCA9IHRoaXMucmVidXR0YWxPcmlnaW4ueCArICh0YXJnZXRQdC54IC0gdGhpcy5yZWJ1dHRhbE9yaWdpbi54KSAqIHA7XG4gICAgICBjb25zdCBjdXJZID0gdGhpcy5yZWJ1dHRhbE9yaWdpbi55ICsgKHRhcmdldFB0LnkgLSB0aGlzLnJlYnV0dGFsT3JpZ2luLnkpICogcDtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZjNiNWMnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAnI2ZmM2I1Yyc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDE2O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh0aGlzLnJlYnV0dGFsT3JpZ2luLngsIHRoaXMucmVidXR0YWxPcmlnaW4ueSk7XG4gICAgICBjdHgubGluZVRvKGN1clgsIGN1clkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQxZGEnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjdXJYLCBjdXJZLCA3LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDU5LCA5MiwgMC4zMiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgN10pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh0aGlzLnJlYnV0dGFsT3JpZ2luLngsIHRoaXMucmVidXR0YWxPcmlnaW4ueSk7XG4gICAgICBjdHgubGluZVRvKHRhcmdldFB0LngsIHRhcmdldFB0LnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHJ1c3NNZW1iZXIoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgYTogUG9pbnQsXG4gICAgYjogUG9pbnQsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICBhY3RpdmU6IGJvb2xlYW4sXG4gICAgcHVsc2VGbG93OiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGR4ID0gYi54IC0gYS54O1xuICAgIGNvbnN0IGR5ID0gYi55IC0gYS55O1xuICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBpZiAobGVuIDwgMTApIHJldHVybjtcblxuICAgIGNvbnN0IG54ID0gLWR5IC8gbGVuO1xuICAgIGNvbnN0IG55ID0gZHggLyBsZW47XG4gICAgY29uc3QgaGFsZlcgPSBhY3RpdmUgPyA3IDogNTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gUGFyYWxsZWwgY2hvcmQgcmFpbHMgKEktYmVhbSB0cnVzcyBzaWxob3VldHRlKVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGFjdGl2ZSA/IGNvbG9yIDogJ3JnYmEoNTYsIDIxNywgMjU1LCAwLjI0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGFjdGl2ZSA/IDIuMiA6IDEuMjtcbiAgICBpZiAoYWN0aXZlKSB7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBjb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgfVxuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oYS54ICsgbnggKiBoYWxmVywgYS55ICsgbnkgKiBoYWxmVyk7XG4gICAgY3R4LmxpbmVUbyhiLnggKyBueCAqIGhhbGZXLCBiLnkgKyBueSAqIGhhbGZXKTtcbiAgICBjdHgubW92ZVRvKGEueCAtIG54ICogaGFsZlcsIGEueSAtIG55ICogaGFsZlcpO1xuICAgIGN0eC5saW5lVG8oYi54IC0gbnggKiBoYWxmVywgYi55IC0gbnkgKiBoYWxmVyk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRGlhZ29uYWwgV2FycmVuIHRydXNzIHppZy16YWcgYnJhY2luZ1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoNCwgTWF0aC5mbG9vcihsZW4gLyAyNikpO1xuICAgIGN0eC5saW5lV2lkdGggPSBhY3RpdmUgPyAxLjQgOiAwLjk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gYWN0aXZlID8gMC43MiA6IDAuMztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB0MCA9IGkgLyBzdGVwcztcbiAgICAgIGNvbnN0IHQxID0gKGkgKyAxKSAvIHN0ZXBzO1xuICAgICAgY29uc3Qgc2lnbiA9IGkgJSAyID09PSAwID8gMSA6IC0xO1xuICAgICAgY29uc3QgeDAgPSBhLnggKyBkeCAqIHQwICsgbnggKiBoYWxmVyAqIHNpZ247XG4gICAgICBjb25zdCB5MCA9IGEueSArIGR5ICogdDAgKyBueSAqIGhhbGZXICogc2lnbjtcbiAgICAgIGNvbnN0IHgxID0gYS54ICsgZHggKiB0MSAtIG54ICogaGFsZlcgKiBzaWduO1xuICAgICAgY29uc3QgeTEgPSBhLnkgKyBkeSAqIHQxIC0gbnkgKiBoYWxmVyAqIHNpZ247XG4gICAgICBjdHgubW92ZVRvKHgwLCB5MCk7XG4gICAgICBjdHgubGluZVRvKHgxLCB5MSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEFuaW1hdGVkIHNpZ25hbCBwdWxzZSB0cmF2ZWxpbmcgYWxvbmcgYWN0aXZlIGJlYW1zXG4gICAgaWYgKGFjdGl2ZSAmJiBwdWxzZUZsb3cpIHtcbiAgICAgIGNvbnN0IHAgPSAodGhpcy50aW1lICogMC42NSkgJSAxO1xuICAgICAgY29uc3QgcHggPSBhLnggKyBkeCAqIHA7XG4gICAgICBjb25zdCBweSA9IGEueSArIGR5ICogcDtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuOTU7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gY29sb3I7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIDMuNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R2xhc3NDcmFja3MoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IHRoaXMuY3JhY2tBbHBoYTtcbiAgICBmb3IgKGNvbnN0IGJyYW5jaCBvZiB0aGlzLmNyYWNrcykge1xuICAgICAgaWYgKGJyYW5jaC5wb2ludHMubGVuZ3RoIDwgMikgY29udGludWU7XG4gICAgICAvLyBDcmltc29uIGdsb3cgdW5kZXJsYXlcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmYzYjVjJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjI7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAnI2ZmM2I1Yyc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhicmFuY2gucG9pbnRzWzBdLngsIGJyYW5jaC5wb2ludHNbMF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IGJyYW5jaC5wb2ludHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY3R4LmxpbmVUbyhicmFuY2gucG9pbnRzW2ldLngsIGJyYW5jaC5wb2ludHNbaV0ueSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIENyaXNwIHdoaXRlLWN5YW4gZ2xhc3MgY3JhY2sgY29yZVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNlOGZiZmYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgZGVsZXRlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFRPVUxNSU5fQ0FTRVMgfSBmcm9tICcuL2Nhc2VzJztcbmltcG9ydCB7IFN0dWRpb0F1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBUcnVzc0NhbnZhc1JlbmRlcmVyIH0gZnJvbSAnLi90cnVzc0NhbnZhcyc7XG5pbXBvcnQgdHlwZSB7IENhc2VQaGFzZSwgR2FtZVNjcmVlbiwgU2F2ZURhdGEsIFNsb3RJZCwgVG91bG1pbkNhc2UsIFRvdWxtaW5PcHRpb24gfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAndG91bG1pbl90cnVzc19zYXZlX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgY3VycmVudENhc2VJbmRleDogMCxcbiAgY29kaWZpZWRJZHM6IFtdLFxuICBzY29yZTogMCxcbiAgdG90YWxJbnRlZ3JpdHk6IDAsXG4gIGNvbXBsZXRlZENhc2VzQ291bnQ6IDAsXG59O1xuXG5mdW5jdGlvbiBkZXRlcm1pbmlzdGljU2h1ZmZsZTxUPihpdGVtczogVFtdLCBzZWVkOiBudW1iZXIpOiBUW10ge1xuICBjb25zdCBhcnIgPSBbLi4uaXRlbXNdO1xuICBsZXQgcyA9IChzZWVkICsgMSkgKiA5MzAxICsgNDkyOTc7XG4gIGZvciAobGV0IGkgPSBhcnIubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIHMgPSAocyAqIDkzMDEgKyA0OTI5NykgJSAyMzMyODA7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IoKHMgLyAyMzMyODApICogKGkgKyAxKSk7XG4gICAgW2FycltpXSwgYXJyW2pdXSA9IFthcnJbal0sIGFycltpXV07XG4gIH1cbiAgcmV0dXJuIGFycjtcbn1cblxuY2xhc3MgVG91bG1pblRydXNzR2FtZSB7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgU3R1ZGlvQXVkaW8oKTtcbiAgcHJpdmF0ZSByZW5kZXJlcjogVHJ1c3NDYW52YXNSZW5kZXJlcjtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgY2FzZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBwaGFzZTogQ2FzZVBoYXNlID0gJ2JlYW1zJztcbiAgcHJpdmF0ZSBhY3RpdmVUcmF5VGFiOiAnYmVhbXMnIHwgJ3dhcnJhbnQnIHwgJ2JhY2tpbmcnIHwgJ3F1YWxpZmllcicgPSAnYmVhbXMnO1xuXG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGNhc2VJbnRlZ3JpdHkgPSAxMDA7XG4gIHByaXZhdGUgdG90YWxJbnRlZ3JpdHkgPSAwO1xuICBwcml2YXRlIGNvbXBsZXRlZENhc2VzQ291bnQgPSAwO1xuICBwcml2YXRlIGNvZGlmaWVkSWRzOiBzdHJpbmdbXSA9IFtdO1xuXG4gIHByaXZhdGUgcGxhY2VkOiBSZWNvcmQ8U2xvdElkLCBUb3VsbWluT3B0aW9uIHwgbnVsbD4gPSB7XG4gICAgZ3JvdW5kczogbnVsbCxcbiAgICBjbGFpbTogbnVsbCxcbiAgICB3YXJyYW50OiBudWxsLFxuICAgIGJhY2tpbmc6IG51bGwsXG4gICAgcXVhbGlmaWVyOiBudWxsLFxuICB9O1xuICBwcml2YXRlIGZyYWN0dXJlZFNsb3Q6IFNsb3RJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHRlc3RUaW1lciA9IDA7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGVzdER1cmF0aW9uID0gMC43ODtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBEcmFnICYgU2VsZWN0aW9uIHN0YXRlXG4gIHByaXZhdGUgc2VsZWN0ZWRPcHRpb246IFRvdWxtaW5PcHRpb24gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnZ2luZ09wdGlvbjogVG91bG1pbk9wdGlvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdTdGFydFggPSAwO1xuICBwcml2YXRlIGRyYWdTdGFydFkgPSAwO1xuICBwcml2YXRlIGlzRHJhZ2dpbmdBY3RpdmUgPSBmYWxzZTtcblxuICAvLyBET00gRWxlbWVudHNcbiAgcHJpdmF0ZSBlbEdhbWVVaSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLXVpJykhO1xuICBwcml2YXRlIGVsVGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZWxDb2RpZmllZE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvZGlmaWVkLW1vZGFsJykhO1xuICBwcml2YXRlIGVsVmljdG9yeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgZWxIZWxwTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGVscC1tb2RhbCcpITtcblxuICBwcml2YXRlIGVsQ2FzZUNvZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FzZS1jb2RlJykhO1xuICBwcml2YXRlIGVsQ2FzZVByb2dyZXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nhc2UtcHJvZ3Jlc3MnKSE7XG4gIHByaXZhdGUgZWxQaGFzZUd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlLWd1aWRlJykhO1xuICBwcml2YXRlIGVsU2NvcmVWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUtdmFsJykhO1xuICBwcml2YXRlIGVsSW50ZWdyaXR5VmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ludGVncml0eS12YWwnKSE7XG4gIHByaXZhdGUgZWxDYXNlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FzZS10aXRsZScpITtcbiAgcHJpdmF0ZSBlbENhc2VCcmllZiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXNlLWJyaWVmJykhO1xuICBwcml2YXRlIGVsUmVidXR0YWxUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYnV0dGFsLXRleHQnKSE7XG4gIHByaXZhdGUgZWxSZWJ1dHRhbEJveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWJ1dHRhbC1ib3gnKSE7XG5cbiAgcHJpdmF0ZSBlbFRyYXlMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmF5LWxhYmVsJykhO1xuICBwcml2YXRlIGVsVHJheUhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJheS1oaW50JykhO1xuICBwcml2YXRlIGVsUGFydHNUcmF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhcnRzLXRyYXknKSE7XG4gIHByaXZhdGUgZWxEcmFnR2hvc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhZy1naG9zdCcpITtcblxuICBwcml2YXRlIGVsRmVlZGJhY2tCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYmFubmVyJykhO1xuICBwcml2YXRlIGVsRmVlZGJhY2tUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay10aXRsZScpITtcbiAgcHJpdmF0ZSBlbEZlZWRiYWNrVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay10ZXh0JykhO1xuXG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ29udGludWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbnRpbnVlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RyZXNzVGVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RyZXNzLXRlc3QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DbGVhckNhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsZWFyLWNhc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OZXh0Q2FzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1jYXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSGVscCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGVscCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNsb3NlSGVscCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtaGVscCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkRpc21pc3NGZWVkYmFjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGlzbWlzcy1mZWVkYmFjaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc2xvdEVsczogUmVjb3JkPFNsb3RJZCwgSFRNTEVsZW1lbnQ+ID0ge1xuICAgIGdyb3VuZHM6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbG90LWdyb3VuZHMnKSEsXG4gICAgY2xhaW06IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbG90LWNsYWltJykhLFxuICAgIHdhcnJhbnQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbG90LXdhcnJhbnQnKSEsXG4gICAgYmFja2luZzogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nsb3QtYmFja2luZycpISxcbiAgICBxdWFsaWZpZXI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbG90LXF1YWxpZmllcicpISxcbiAgfTtcblxuICBwcml2YXRlIHNsb3RCb2RpZXM6IFJlY29yZDxTbG90SWQsIEhUTUxFbGVtZW50PiA9IHtcbiAgICBncm91bmRzOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xvdC1ncm91bmRzLWJvZHknKSEsXG4gICAgY2xhaW06IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbG90LWNsYWltLWJvZHknKSEsXG4gICAgd2FycmFudDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nsb3Qtd2FycmFudC1ib2R5JykhLFxuICAgIGJhY2tpbmc6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbG90LWJhY2tpbmctYm9keScpISxcbiAgICBxdWFsaWZpZXI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbG90LXF1YWxpZmllci1ib2R5JykhLFxuICB9O1xuXG4gIHByaXZhdGUgbGFzdEZyYW1lVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RydXNzLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgVHJ1c3NDYW52YXNSZW5kZXJlcihjYW52YXMpO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHZvaWQgdGhpcy5ib290c3RyYXAoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICAgIHRoaXMuYXVkaW8ucHJlbG9hZCgpLFxuICAgICAgdGhpcy5oeWRyYXRlU2F2ZSgpLFxuICAgICAgZG9jdW1lbnQuZm9udHM/LnJlYWR5ID8/IFByb21pc2UucmVzb2x2ZSgpLFxuICAgIF0pO1xuXG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IHRoaXMuYnVpbGRTYXZlRGF0YSgpIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuXG4gICAgdGhpcy5sYXN0RnJhbWVUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0cykgPT4gdGhpcy5sb29wKHRzKSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgaWYgKHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0Jykge1xuICAgICAgY29uc3QgaWR4ID0gTnVtYmVyLmlzRmluaXRlKHJhdy5jdXJyZW50Q2FzZUluZGV4KVxuICAgICAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKFRPVUxNSU5fQ0FTRVMubGVuZ3RoIC0gMSwgTnVtYmVyKHJhdy5jdXJyZW50Q2FzZUluZGV4KSkpXG4gICAgICAgIDogMDtcbiAgICAgIGNvbnN0IGNvZGlmaWVkID0gQXJyYXkuaXNBcnJheShyYXcuY29kaWZpZWRJZHMpXG4gICAgICAgID8gcmF3LmNvZGlmaWVkSWRzLmZpbHRlcigoaWQpOiBpZCBpcyBzdHJpbmcgPT4gdHlwZW9mIGlkID09PSAnc3RyaW5nJylcbiAgICAgICAgOiBbXTtcbiAgICAgIHRoaXMuY2FzZUluZGV4ID0gaWR4O1xuICAgICAgdGhpcy5jb2RpZmllZElkcyA9IGNvZGlmaWVkO1xuICAgICAgdGhpcy5zY29yZSA9IE51bWJlci5pc0Zpbml0ZShyYXcuc2NvcmUpID8gTnVtYmVyKHJhdy5zY29yZSkgOiAwO1xuICAgICAgdGhpcy50b3RhbEludGVncml0eSA9IE51bWJlci5pc0Zpbml0ZShyYXcudG90YWxJbnRlZ3JpdHkpID8gTnVtYmVyKHJhdy50b3RhbEludGVncml0eSkgOiAwO1xuICAgICAgdGhpcy5jb21wbGV0ZWRDYXNlc0NvdW50ID0gTnVtYmVyLmlzRmluaXRlKHJhdy5jb21wbGV0ZWRDYXNlc0NvdW50KVxuICAgICAgICA/IE51bWJlcihyYXcuY29tcGxldGVkQ2FzZXNDb3VudClcbiAgICAgICAgOiBjb2RpZmllZC5sZW5ndGg7XG5cbiAgICAgIGlmICh0aGlzLmNvZGlmaWVkSWRzLmxlbmd0aCA+IDAgJiYgdGhpcy5jb2RpZmllZElkcy5sZW5ndGggPCBUT1VMTUlOX0NBU0VTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLmJ0bkNvbnRpbnVlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTYXZlRGF0YSgpOiBTYXZlRGF0YSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBjdXJyZW50Q2FzZUluZGV4OiB0aGlzLmNhc2VJbmRleCxcbiAgICAgIGNvZGlmaWVkSWRzOiBbLi4udGhpcy5jb2RpZmllZElkc10sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHRvdGFsSW50ZWdyaXR5OiB0aGlzLnRvdGFsSW50ZWdyaXR5LFxuICAgICAgY29tcGxldGVkQ2FzZXNDb3VudDogdGhpcy5jb21wbGV0ZWRDYXNlc0NvdW50LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLmJ1aWxkU2F2ZURhdGEoKSk7XG4gIH1cblxuICBwcml2YXRlIGdldCBjdXJyZW50Q2FzZSgpOiBUb3VsbWluQ2FzZSB7XG4gICAgcmV0dXJuIFRPVUxNSU5fQ0FTRVNbdGhpcy5jYXNlSW5kZXhdID8/IFRPVUxNSU5fQ0FTRVNbMF07XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHtcbiAgICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gICAgICB0aGlzLnN5bmNDYW52YXNBbmNob3JzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5zdGFydEZyZXNoRG9ja2V0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNvbnRpbnVlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5lbnRlckRlc2tBdEN1cnJlbnRDYXNlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blN0cmVzc1Rlc3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnJ1blNjcnV0aW55VGVzdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5DbGVhckNhc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLnJlc2V0Q3VycmVudENhc2UoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV4dENhc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmFkdmFuY2VUb05leHRDYXNlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRGcmVzaERvY2tldCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSGVscC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZWxIZWxwTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsb3NlSGVscC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZWxIZWxwTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkRpc21pc3NGZWVkYmFjay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuaGlkZUZlZWRiYWNrKCk7XG4gICAgfSk7XG5cbiAgICAvLyBDbGlja2luZyBvbiBhIHRydXNzIHNsb3QgZWl0aGVyIHBsYWNlcyB0aGUgc2VsZWN0ZWQgY2FyZCBPUiBzd2l0Y2hlcyB0cmF5IHRhYiB0byBhZGp1c3QgdGhhdCBzbG90XG4gICAgKE9iamVjdC5rZXlzKHRoaXMuc2xvdEVscykgYXMgU2xvdElkW10pLmZvckVhY2goKHNsb3RJZCkgPT4ge1xuICAgICAgdGhpcy5zbG90RWxzW3Nsb3RJZF0uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgPT09ICd0ZXN0aW5nJyB8fCB0aGlzLnBoYXNlID09PSAnY29kaWZpZWQnKSByZXR1cm47XG5cbiAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRPcHRpb24pIHtcbiAgICAgICAgICB0aGlzLmF0dGVtcHRQbGFjZU9wdGlvbih0aGlzLnNlbGVjdGVkT3B0aW9uLCBzbG90SWQpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIElmIHVzZXIgY2xpY2tzIGEgZmlsbGVkIG9yIHVubG9ja2VkIHNsb3Qgd2l0aG91dCBhIHNlbGVjdGlvbiwgb3BlbiB0aGF0IHNsb3QncyB0cmF5IHRhYiBmb3IgZWFzeSBzd2FwcGluZ1xuICAgICAgICBpZiAoc2xvdElkID09PSAnd2FycmFudCcgJiYgdGhpcy5wbGFjZWQuZ3JvdW5kcyAmJiB0aGlzLnBsYWNlZC5jbGFpbSkge1xuICAgICAgICAgIHRoaXMuYWN0aXZlVHJheVRhYiA9ICd3YXJyYW50JztcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJUcmF5KCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2xvdElkID09PSAnYmFja2luZycgJiYgdGhpcy5wbGFjZWQud2FycmFudCkge1xuICAgICAgICAgIHRoaXMuYWN0aXZlVHJheVRhYiA9ICdiYWNraW5nJztcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJUcmF5KCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2xvdElkID09PSAncXVhbGlmaWVyJyAmJiB0aGlzLnBsYWNlZC53YXJyYW50KSB7XG4gICAgICAgICAgdGhpcy5hY3RpdmVUcmF5VGFiID0gJ3F1YWxpZmllcic7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICAgIHRoaXMucmVuZGVyVHJheSgpO1xuICAgICAgICB9IGVsc2UgaWYgKHNsb3RJZCA9PT0gJ2dyb3VuZHMnIHx8IHNsb3RJZCA9PT0gJ2NsYWltJykge1xuICAgICAgICAgIHRoaXMuYWN0aXZlVHJheVRhYiA9ICdiZWFtcyc7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICAgIHRoaXMucmVuZGVyVHJheSgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIEdsb2JhbCBwb2ludGVyIG1vdmUgLyB1cCBmb3Igc21vb3RoIGRyYWctYW5kLWRyb3BcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZXYpID0+IHRoaXMub25Qb2ludGVyTW92ZShldikpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoZXYpID0+IHRoaXMub25Qb2ludGVyVXAoZXYpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsICgpID0+IHRoaXMuY2FuY2VsRHJhZygpKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGV2KSA9PiB7XG4gICAgICBpZiAoZXYua2V5ID09PSAnbScgfHwgZXYua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZE9wdGlvbiA9IG51bGw7XG4gICAgICAgIHRoaXMuY2FuY2VsRHJhZygpO1xuICAgICAgICB0aGlzLmVsSGVscE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnJlbmRlclRyYXkoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnRW50ZXInIHx8IGV2LmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0RnJlc2hEb2NrZXQoKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmJ0blN0cmVzc1Rlc3QuZGlzYWJsZWQgJiYgdGhpcy5lbENvZGlmaWVkTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5ydW5TY3J1dGlueVRlc3QoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEZyZXNoRG9ja2V0KCk6IHZvaWQge1xuICAgIHRoaXMuY2FzZUluZGV4ID0gMDtcbiAgICB0aGlzLmNvZGlmaWVkSWRzID0gW107XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy50b3RhbEludGVncml0eSA9IDA7XG4gICAgdGhpcy5jb21wbGV0ZWRDYXNlc0NvdW50ID0gMDtcbiAgICB2b2lkIGRlbGV0ZVN0YXRlKFNBVkVfS0VZKTtcbiAgICB0aGlzLmVudGVyRGVza0F0Q3VycmVudENhc2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJEZXNrQXRDdXJyZW50Q2FzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmVsVGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxDb2RpZmllZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxWaWN0b3J5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbEdhbWVVaS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmxvYWRDYXNlKHRoaXMuY2FzZUluZGV4KTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZENhc2UoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2FzZUluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oVE9VTE1JTl9DQVNFUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIHRoaXMucmVzZXRDdXJyZW50Q2FzZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldEN1cnJlbnRDYXNlKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnYmVhbXMnO1xuICAgIHRoaXMuYWN0aXZlVHJheVRhYiA9ICdiZWFtcyc7XG4gICAgdGhpcy5jYXNlSW50ZWdyaXR5ID0gMTAwO1xuICAgIHRoaXMuZnJhY3R1cmVkU2xvdCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZE9wdGlvbiA9IG51bGw7XG4gICAgdGhpcy50ZXN0VGltZXIgPSAwO1xuICAgIHRoaXMucGxhY2VkID0ge1xuICAgICAgZ3JvdW5kczogbnVsbCxcbiAgICAgIGNsYWltOiBudWxsLFxuICAgICAgd2FycmFudDogbnVsbCxcbiAgICAgIGJhY2tpbmc6IG51bGwsXG4gICAgICBxdWFsaWZpZXI6IG51bGwsXG4gICAgfTtcbiAgICB0aGlzLnJlbmRlcmVyLmNsZWFyRnJhY3R1cmUoKTtcbiAgICB0aGlzLmhpZGVGZWVkYmFjaygpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHRoaXMuc3luY0NhbnZhc0FuY2hvcnMoKSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNDYW52YXNBbmNob3JzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnN5bmNBbmNob3JzKHRoaXMuc2xvdEVscywgdGhpcy5lbFJlYnV0dGFsQm94KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFJyA6ICdTRlgnO1xuICAgIHRoaXMuYnRuTXV0ZS5zdHlsZS5vcGFjaXR5ID0gbXV0ZWQgPyAnMC41NScgOiAnMSc7XG4gIH1cblxuICBwcml2YXRlIHNob3dGZWVkYmFjayh0aXRsZTogc3RyaW5nLCB0ZXh0OiBzdHJpbmcsIGlzSW5mbyA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5lbEZlZWRiYWNrVGl0bGUudGV4dENvbnRlbnQgPSB0aXRsZTtcbiAgICB0aGlzLmVsRmVlZGJhY2tUZXh0LnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLmVsRmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaW5mby1tb2RlJywgaXNJbmZvKTtcbiAgICB0aGlzLmVsRmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGhpZGVGZWVkYmFjaygpOiB2b2lkIHtcbiAgICB0aGlzLmVsRmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGdldFRyYXlPcHRpb25zKCk6IFRvdWxtaW5PcHRpb25bXSB7XG4gICAgY29uc3QgYyA9IHRoaXMuY3VycmVudENhc2U7XG4gICAgaWYgKHRoaXMuYWN0aXZlVHJheVRhYiA9PT0gJ2JlYW1zJykge1xuICAgICAgcmV0dXJuIGRldGVybWluaXN0aWNTaHVmZmxlKGMuYmVhbU9wdGlvbnMsIHRoaXMuY2FzZUluZGV4ICogNyArIDEpO1xuICAgIH1cbiAgICBpZiAodGhpcy5hY3RpdmVUcmF5VGFiID09PSAnd2FycmFudCcpIHtcbiAgICAgIHJldHVybiBkZXRlcm1pbmlzdGljU2h1ZmZsZShjLndhcnJhbnRPcHRpb25zLCB0aGlzLmNhc2VJbmRleCAqIDExICsgMik7XG4gICAgfVxuICAgIGlmICh0aGlzLmFjdGl2ZVRyYXlUYWIgPT09ICdiYWNraW5nJykge1xuICAgICAgcmV0dXJuIGRldGVybWluaXN0aWNTaHVmZmxlKGMuYmFja2luZ09wdGlvbnMsIHRoaXMuY2FzZUluZGV4ICogMTMgKyAzKTtcbiAgICB9XG4gICAgcmV0dXJuIGRldGVybWluaXN0aWNTaHVmZmxlKGMucXVhbGlmaWVyT3B0aW9ucywgdGhpcy5jYXNlSW5kZXggKiAxNyArIDQpO1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRlbXB0UGxhY2VPcHRpb24ob3B0aW9uOiBUb3VsbWluT3B0aW9uLCB0YXJnZXRTbG90OiBTbG90SWQpOiB2b2lkIHtcbiAgICAvLyBSZWplY3QgcGxhY2luZyBpbnRvIGxvY2tlZCBzbG90c1xuICAgIGlmICh0aGlzLnNsb3RFbHNbdGFyZ2V0U2xvdF0uY2xhc3NMaXN0LmNvbnRhaW5zKCdsb2NrZWQnKSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICAgICdTTE9UIExPQ0tFRCcsXG4gICAgICAgIHRhcmdldFNsb3QgPT09ICd3YXJyYW50J1xuICAgICAgICAgID8gJ0FuY2hvciBib3RoIHRoZSBHcm91bmRzIGFuZCBDbGFpbSBiZWFtcyBmaXJzdCB0byBpbGx1bWluYXRlIHRoZSBXYXJyYW50IGtleXN0b25lLidcbiAgICAgICAgICA6ICdTbG90IGEgV2FycmFudCBrZXlzdG9uZSBmaXJzdCBiZWZvcmUgYXR0YWNoaW5nIEJhY2tpbmcgYW5kIFF1YWxpZmllciByZWluZm9yY2VtZW50cy4nLFxuICAgICAgICB0cnVlXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFBoYXNlIDEgYmVhbSB2YWxpZGF0aW9uOiBjYXRjaCBkaXN0cmFjdG9ycyBvciBzd2FwcGVkIEdyb3VuZHMvQ2xhaW0gaW1tZWRpYXRlbHlcbiAgICBpZiAodGFyZ2V0U2xvdCA9PT0gJ2dyb3VuZHMnIHx8IHRhcmdldFNsb3QgPT09ICdjbGFpbScpIHtcbiAgICAgIGlmICghb3B0aW9uLmlzQ29ycmVjdCkge1xuICAgICAgICB0aGlzLmNhc2VJbnRlZ3JpdHkgPSBNYXRoLm1heCg0MCwgdGhpcy5jYXNlSW50ZWdyaXR5IC0gMTApO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlHbGFzc0NyYWNrKCk7XG4gICAgICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlckZyYWN0dXJlKHRhcmdldFNsb3QpO1xuICAgICAgICB0aGlzLnNob3dGZWVkYmFjayhcbiAgICAgICAgICAnSU5WQUxJRCBCRUFNIFJFSkVDVEVEJyxcbiAgICAgICAgICBvcHRpb24uZmFpbHVyZVJlYXNvbiA/PyAnVGhpcyBiZWFtIGRvZXMgbm90IHByb3ZpZGUgdmFsaWQgcG9saWN5IGV2aWRlbmNlIG9yIGNvbmNsdXNpb24uJ1xuICAgICAgICApO1xuICAgICAgICB0aGlzLnNlbGVjdGVkT3B0aW9uID0gbnVsbDtcbiAgICAgICAgdGhpcy5yZW5kZXJIdWQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKG9wdGlvbi5zbG90ICE9PSB0YXJnZXRTbG90KSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICAgICAgJ0JFQU0gUk9MRSBNSVNNQVRDSCcsXG4gICAgICAgICAgb3B0aW9uLnNsb3QgPT09ICdncm91bmRzJ1xuICAgICAgICAgICAgPyAnVGhhdCBiZWFtIGlzIGVtcGlyaWNhbCBldmlkZW5jZSAoR1JPVU5EUyksIG5vdCB0aGUgcG9saWN5IGNvbmNsdXNpb24gKENMQUlNKS4gRHJvcCBpdCBvbiB0aGUgbGVmdCBHUk9VTkRTIHNsb3QuJ1xuICAgICAgICAgICAgOiAnVGhhdCBiZWFtIGlzIHRoZSBwb2xpY3kgY29uY2x1c2lvbiAoQ0xBSU0pLCBub3Qgc3VwcG9ydGluZyBkYXRhIChHUk9VTkRTKS4gRHJvcCBpdCBvbiB0aGUgcmlnaHQgQ0xBSU0gc2xvdC4nLFxuICAgICAgICAgIHRydWVcbiAgICAgICAgKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAob3B0aW9uLnNsb3QgIT09IHRhcmdldFNsb3QpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKFxuICAgICAgICAnQ09NUE9ORU5UIE1JU01BVENIJyxcbiAgICAgICAgYFRoaXMgY29tcG9uZW50IGJlbG9uZ3MgaW4gdGhlICR7b3B0aW9uLnNsb3QudG9VcHBlckNhc2UoKX0gc2xvdC5gLFxuICAgICAgICB0cnVlXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFBsYWNlIHZhbGlkIGNvbXBvbmVudFxuICAgIHRoaXMucGxhY2VkW3RhcmdldFNsb3RdID0gb3B0aW9uO1xuICAgIHRoaXMuc2VsZWN0ZWRPcHRpb24gPSBudWxsO1xuICAgIHRoaXMuZnJhY3R1cmVkU2xvdCA9IG51bGw7XG4gICAgdGhpcy5yZW5kZXJlci5jbGVhckZyYWN0dXJlKCk7XG4gICAgdGhpcy5oaWRlRmVlZGJhY2soKTtcblxuICAgIGlmICh0YXJnZXRTbG90ID09PSAnd2FycmFudCcpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUtleXN0b25lTG9jaygpO1xuICAgICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyU25hcFB1bHNlKCd3YXJyYW50JywgJyNmNWI5NDInKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmVhbVNuYXAoKTtcbiAgICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlclNuYXBQdWxzZShcbiAgICAgICAgdGFyZ2V0U2xvdCxcbiAgICAgICAgdGFyZ2V0U2xvdCA9PT0gJ2JhY2tpbmcnIHx8IHRhcmdldFNsb3QgPT09ICdxdWFsaWZpZXInID8gJyMzNGUwYTEnIDogJyMzOGQ5ZmYnXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIEF1dG8tYWR2YW5jZSBwaGFzZSAmIHRyYXkgc21vb3RobHlcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2JlYW1zJyAmJiB0aGlzLnBsYWNlZC5ncm91bmRzICYmIHRoaXMucGxhY2VkLmNsYWltKSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ3dhcnJhbnQnO1xuICAgICAgdGhpcy5hY3RpdmVUcmF5VGFiID0gJ3dhcnJhbnQnO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3dhcnJhbnQnICYmIHRoaXMucGxhY2VkLndhcnJhbnQpIHtcbiAgICAgIHRoaXMucGhhc2UgPSAncmVpbmZvcmNlJztcbiAgICAgIHRoaXMuYWN0aXZlVHJheVRhYiA9ICdiYWNraW5nJztcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdyZWluZm9yY2UnIHx8IHRoaXMucGhhc2UgPT09ICdmcmFjdHVyZWQnKSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ3JlaW5mb3JjZSc7XG4gICAgICBpZiAodGFyZ2V0U2xvdCA9PT0gJ2JhY2tpbmcnICYmICF0aGlzLnBsYWNlZC5xdWFsaWZpZXIpIHtcbiAgICAgICAgdGhpcy5hY3RpdmVUcmF5VGFiID0gJ3F1YWxpZmllcic7XG4gICAgICB9IGVsc2UgaWYgKHRhcmdldFNsb3QgPT09ICdxdWFsaWZpZXInICYmICF0aGlzLnBsYWNlZC5iYWNraW5nKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlVHJheVRhYiA9ICdiYWNraW5nJztcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBydW5TY3J1dGlueVRlc3QoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmlzVHJ1c3NDb21wbGV0ZSgpIHx8IHRoaXMucGhhc2UgPT09ICd0ZXN0aW5nJyB8fCB0aGlzLnBoYXNlID09PSAnY29kaWZpZWQnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgIHRoaXMuaGlkZUZlZWRiYWNrKCk7XG4gICAgdGhpcy5mcmFjdHVyZWRTbG90ID0gbnVsbDtcbiAgICB0aGlzLnJlbmRlcmVyLmNsZWFyRnJhY3R1cmUoKTtcbiAgICB0aGlzLnBoYXNlID0gJ3Rlc3RpbmcnO1xuICAgIHRoaXMudGVzdFRpbWVyID0gMDtcbiAgICB0aGlzLmVsUmVidXR0YWxCb3guY2xhc3NMaXN0LmFkZCgnZmlyaW5nJyk7XG4gICAgdGhpcy5yZW5kZXJIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZXZhbHVhdGVTY3J1dGlueVRlc3QoKTogdm9pZCB7XG4gICAgdGhpcy5lbFJlYnV0dGFsQm94LmNsYXNzTGlzdC5yZW1vdmUoJ2ZpcmluZycpO1xuXG4gICAgLy8gQ2hlY2sgV2FycmFudCAtPiBCYWNraW5nIC0+IFF1YWxpZmllciBpbiBzdHJ1Y3R1cmFsIGxvYWQgb3JkZXJcbiAgICBjb25zdCBjaGVja09yZGVyOiBTbG90SWRbXSA9IFsnd2FycmFudCcsICdiYWNraW5nJywgJ3F1YWxpZmllciddO1xuICAgIGZvciAoY29uc3Qgc2xvdElkIG9mIGNoZWNrT3JkZXIpIHtcbiAgICAgIGNvbnN0IHBhcnQgPSB0aGlzLnBsYWNlZFtzbG90SWRdO1xuICAgICAgaWYgKCFwYXJ0IHx8ICFwYXJ0LmlzQ29ycmVjdCkge1xuICAgICAgICB0aGlzLnBoYXNlID0gJ2ZyYWN0dXJlZCc7XG4gICAgICAgIHRoaXMuZnJhY3R1cmVkU2xvdCA9IHNsb3RJZDtcbiAgICAgICAgdGhpcy5jYXNlSW50ZWdyaXR5ID0gTWF0aC5tYXgoNDAsIHRoaXMuY2FzZUludGVncml0eSAtIDE1KTtcbiAgICAgICAgdGhpcy5hY3RpdmVUcmF5VGFiID0gc2xvdElkIGFzICd3YXJyYW50JyB8ICdiYWNraW5nJyB8ICdxdWFsaWZpZXInO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlHbGFzc0NyYWNrKCk7XG4gICAgICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlckZyYWN0dXJlKHNsb3RJZCk7XG4gICAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKFxuICAgICAgICAgIGBTVFJVQ1RVUkFMIEZSQUNUVVJFIEFUICR7c2xvdElkLnRvVXBwZXJDYXNlKCl9IEpPSU5UYCxcbiAgICAgICAgICBwYXJ0Py5mYWlsdXJlUmVhc29uID8/ICdUaGlzIHN0cnVjdHVyYWwgZWxlbWVudCBzaGF0dGVyZWQgdW5kZXIgdGhlIGFkdmVyc2UgcHJlY2VkZW50IHN0cmVzcyBsb2FkLidcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRydXNzIGhlbGQhIENvZGlmeSBwcmVjZWRlbnRcbiAgICB0aGlzLnBoYXNlID0gJ2NvZGlmaWVkJztcbiAgICBjb25zdCBjYXNlUG9pbnRzID0gMTUwICsgdGhpcy5jYXNlSW50ZWdyaXR5O1xuICAgIHRoaXMuc2NvcmUgKz0gY2FzZVBvaW50cztcbiAgICB0aGlzLnRvdGFsSW50ZWdyaXR5ICs9IHRoaXMuY2FzZUludGVncml0eTtcbiAgICB0aGlzLmNvbXBsZXRlZENhc2VzQ291bnQgKz0gMTtcblxuICAgIGlmICghdGhpcy5jb2RpZmllZElkcy5pbmNsdWRlcyh0aGlzLmN1cnJlbnRDYXNlLmlkKSkge1xuICAgICAgdGhpcy5jb2RpZmllZElkcy5wdXNoKHRoaXMuY3VycmVudENhc2UuaWQpO1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8ucGxheUNvZGlmeVN0YW1wKCk7XG4gICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyQ29kaWZ5KCk7XG4gICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG5cbiAgICAvLyBTaG93IENvZGlmaWVkIG1vZGFsIHNob3J0bHkgYWZ0ZXIgdGhlIGdvbGRlbiBzZWFsIHBvcFxuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlICE9PSAnY29kaWZpZWQnKSByZXR1cm47XG4gICAgICB0aGlzLm9wZW5Db2RpZmllZE1vZGFsKGNhc2VQb2ludHMpO1xuICAgIH0sIDY1MCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Db2RpZmllZE1vZGFsKGNhc2VQb2ludHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZCA9IHRoaXMuY3VycmVudENhc2UuY29kaWZpZWRTdGFuZGFyZDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29kaWZpZWQtdGl0bGUnKSEudGV4dENvbnRlbnQgPSBgJHtzdGQuY29kZX06ICR7c3RkLnRpdGxlfWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvZGlmaWVkLXN1bW1hcnknKSEudGV4dENvbnRlbnQgPSBzdGQuc3VtbWFyeTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29kaWZpZWQtc2NvcmUnKSEudGV4dENvbnRlbnQgPSBgKyR7Y2FzZVBvaW50c31gO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb2RpZmllZC1jb3VudCcpIS50ZXh0Q29udGVudCA9IGAke3RoaXMuY29kaWZpZWRJZHMubGVuZ3RofSAvICR7VE9VTE1JTl9DQVNFUy5sZW5ndGh9YDtcbiAgICB0aGlzLmJ0bk5leHRDYXNlLnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMuY2FzZUluZGV4ICsgMSA+PSBUT1VMTUlOX0NBU0VTLmxlbmd0aCA/ICdWSUVXIENPRElGSUNBVElPTiBMRURHRVInIDogJ05FWFQgUE9MSUNZIENBU0UnO1xuICAgIHRoaXMuZWxDb2RpZmllZE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVG9OZXh0Q2FzZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsQ29kaWZpZWRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy5jYXNlSW5kZXggKyAxID49IFRPVUxNSU5fQ0FTRVMubGVuZ3RoKSB7XG4gICAgICB0aGlzLm9wZW5WaWN0b3J5TW9kYWwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5jYXNlSW5kZXggKz0gMTtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgdGhpcy5sb2FkQ2FzZSh0aGlzLmNhc2VJbmRleCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5WaWN0b3J5TW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIGNvbnN0IGxlZGdlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb2RpZmllZC1sZWRnZXInKSE7XG4gICAgbGVkZ2VyLmlubmVySFRNTCA9IFRPVUxNSU5fQ0FTRVMubWFwKFxuICAgICAgKGMpID0+XG4gICAgICAgIGA8ZGl2IGNsYXNzPVwibGVkZ2VyLWl0ZW1cIj48c3BhbiBjbGFzcz1cImxlZGdlci1jb2RlXCI+JHtjLmNvZGlmaWVkU3RhbmRhcmQuY29kZX08L3NwYW4+PHNwYW4+PHN0cm9uZz4ke2MuY29kaWZpZWRTdGFuZGFyZC50aXRsZX08L3N0cm9uZz4gXHUyMDE0ICR7Yy5jb2RpZmllZFN0YW5kYXJkLnN1bW1hcnl9PC9zcGFuPjwvZGl2PmBcbiAgICApLmpvaW4oJycpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaW5hbC1zY29yZScpIS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICBjb25zdCBhdmcgPVxuICAgICAgdGhpcy5jb21wbGV0ZWRDYXNlc0NvdW50ID4gMCA/IE1hdGgucm91bmQodGhpcy50b3RhbEludGVncml0eSAvIHRoaXMuY29tcGxldGVkQ2FzZXNDb3VudCkgOiAxMDA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsLWludGVncml0eScpIS50ZXh0Q29udGVudCA9IGAke2F2Z30lYDtcbiAgICB0aGlzLmVsVmljdG9yeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBpc1RydXNzQ29tcGxldGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIEJvb2xlYW4oXG4gICAgICB0aGlzLnBsYWNlZC5ncm91bmRzICYmXG4gICAgICAgIHRoaXMucGxhY2VkLmNsYWltICYmXG4gICAgICAgIHRoaXMucGxhY2VkLndhcnJhbnQgJiZcbiAgICAgICAgdGhpcy5wbGFjZWQuYmFja2luZyAmJlxuICAgICAgICB0aGlzLnBsYWNlZC5xdWFsaWZpZXJcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJBbGwoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJIdWQoKTtcbiAgICB0aGlzLnJlbmRlclNsb3RzKCk7XG4gICAgdGhpcy5yZW5kZXJUcmF5KCk7XG4gICAgdGhpcy5zeW5jQ2FudmFzQW5jaG9ycygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IHRoaXMuY3VycmVudENhc2U7XG4gICAgdGhpcy5lbENhc2VDb2RlLnRleHRDb250ZW50ID0gYy5jb2RlO1xuICAgIHRoaXMuZWxDYXNlVGl0bGUudGV4dENvbnRlbnQgPSBjLnRpdGxlO1xuICAgIHRoaXMuZWxDYXNlQnJpZWYudGV4dENvbnRlbnQgPSBjLmJyaWVmO1xuICAgIHRoaXMuZWxSZWJ1dHRhbFRleHQudGV4dENvbnRlbnQgPSBjLnJlYnV0dGFsO1xuICAgIHRoaXMuZWxTY29yZVZhbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLmVsSW50ZWdyaXR5VmFsLnRleHRDb250ZW50ID0gYCR7dGhpcy5jYXNlSW50ZWdyaXR5fSVgO1xuXG4gICAgdGhpcy5lbENhc2VQcm9ncmVzcy5pbm5lckhUTUwgPSBUT1VMTUlOX0NBU0VTLm1hcCgoaXRlbSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBkb25lID0gdGhpcy5jb2RpZmllZElkcy5pbmNsdWRlcyhpdGVtLmlkKTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IGlkeCA9PT0gdGhpcy5jYXNlSW5kZXg7XG4gICAgICBjb25zdCBjbHMgPSBhY3RpdmUgPyAnY2FzZS1waXAgYWN0aXZlJyA6IGRvbmUgPyAnY2FzZS1waXAgZG9uZScgOiAnY2FzZS1waXAnO1xuICAgICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cIiR7Y2xzfVwiPjAke2lkeCArIDF9PC9zcGFuPmA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2JlYW1zJykge1xuICAgICAgdGhpcy5lbFBoYXNlR3VpZGUudGV4dENvbnRlbnQgPSAnU1RFUCAxOiBEUkFHIEdST1VORFMgJiBDTEFJTSBCRUFNUyBPTlRPIFRIRSBUUlVTUyc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnd2FycmFudCcpIHtcbiAgICAgIHRoaXMuZWxQaGFzZUd1aWRlLnRleHRDb250ZW50ID0gJ1NURVAgMjogU0xPVCBUSEUgSUxMVU1JTkFURUQgV0FSUkFOVCBLRVlTVE9ORSc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAncmVpbmZvcmNlJykge1xuICAgICAgdGhpcy5lbFBoYXNlR3VpZGUudGV4dENvbnRlbnQgPSB0aGlzLmlzVHJ1c3NDb21wbGV0ZSgpXG4gICAgICAgID8gJ1NURVAgNDogUlVOIFNDUlVUSU5ZIFNUUkVTUyBURVNUIEFHQUlOU1QgQURWRVJTRSBQUkVDRURFTlQnXG4gICAgICAgIDogJ1NURVAgMzogQVRUQUNIIEJBQ0tJTkcgJiBQUkVDSVNFIFFVQUxJRklFUiBDTEFNUCc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAndGVzdGluZycpIHtcbiAgICAgIHRoaXMuZWxQaGFzZUd1aWRlLnRleHRDb250ZW50ID0gJ0FQUExZSU5HIEFEVkVSU0UgUFJFQ0VERU5UIFNUUkVTUyBMT0FELi4uJztcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdmcmFjdHVyZWQnKSB7XG4gICAgICB0aGlzLmVsUGhhc2VHdWlkZS50ZXh0Q29udGVudCA9ICdGUkFDVFVSRSBERVRFQ1RFRDogUkVQTEFDRSBUSEUgV0VBSyBKT0lOVCAmIFJFLVRFU1QnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsUGhhc2VHdWlkZS50ZXh0Q29udGVudCA9ICdUUlVTUyBIRUxEIFx1MjAxNCBQUkVDRURFTlQgQ09ESUZJRUQnO1xuICAgIH1cblxuICAgIHRoaXMuYnRuU3RyZXNzVGVzdC5kaXNhYmxlZCA9ICF0aGlzLmlzVHJ1c3NDb21wbGV0ZSgpIHx8IHRoaXMucGhhc2UgPT09ICd0ZXN0aW5nJyB8fCB0aGlzLnBoYXNlID09PSAnY29kaWZpZWQnO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTbG90cygpOiB2b2lkIHtcbiAgICBjb25zdCB3YXJyYW50VW5sb2NrZWQgPSBCb29sZWFuKHRoaXMucGxhY2VkLmdyb3VuZHMgJiYgdGhpcy5wbGFjZWQuY2xhaW0pO1xuICAgIGNvbnN0IHJlaW5mb3JjZVVubG9ja2VkID0gQm9vbGVhbih3YXJyYW50VW5sb2NrZWQgJiYgdGhpcy5wbGFjZWQud2FycmFudCk7XG5cbiAgICBjb25zdCBwbGFjZWhvbGRlcnM6IFJlY29yZDxTbG90SWQsIHN0cmluZz4gPSB7XG4gICAgICBncm91bmRzOiAnRHJvcCBHcm91bmRzIChldmlkZW5jZSkgYmVhbSBoZXJlJyxcbiAgICAgIGNsYWltOiAnRHJvcCBDbGFpbSAocG9saWN5IGNvbmNsdXNpb24pIGJlYW0gaGVyZScsXG4gICAgICB3YXJyYW50OiB3YXJyYW50VW5sb2NrZWQgPyAnU2xvdCB0aGUgaGlkZGVuIFdhcnJhbnQga2V5c3RvbmUgaGVyZScgOiAnUGxhY2UgR3JvdW5kcyAmIENsYWltIGZpcnN0JyxcbiAgICAgIGJhY2tpbmc6IHJlaW5mb3JjZVVubG9ja2VkID8gJ0F0dGFjaCBzdGF0dXRvcnkvZW1waXJpY2FsIEJhY2tpbmcgaGVyZScgOiAnU2xvdCBXYXJyYW50IGtleXN0b25lIGZpcnN0JyxcbiAgICAgIHF1YWxpZmllcjogcmVpbmZvcmNlVW5sb2NrZWQgPyAnQ2xhbXAgcHJlY2lzZSBRdWFsaWZpZXIgc2NvcGUgaGVyZScgOiAnU2xvdCBXYXJyYW50IGtleXN0b25lIGZpcnN0JyxcbiAgICB9O1xuXG4gICAgY29uc3QgbG9ja2VkTWFwOiBSZWNvcmQ8U2xvdElkLCBib29sZWFuPiA9IHtcbiAgICAgIGdyb3VuZHM6IGZhbHNlLFxuICAgICAgY2xhaW06IGZhbHNlLFxuICAgICAgd2FycmFudDogIXdhcnJhbnRVbmxvY2tlZCxcbiAgICAgIGJhY2tpbmc6ICFyZWluZm9yY2VVbmxvY2tlZCxcbiAgICAgIHF1YWxpZmllcjogIXJlaW5mb3JjZVVubG9ja2VkLFxuICAgIH07XG5cbiAgICAoT2JqZWN0LmtleXModGhpcy5zbG90RWxzKSBhcyBTbG90SWRbXSkuZm9yRWFjaCgoc2xvdElkKSA9PiB7XG4gICAgICBjb25zdCBlbCA9IHRoaXMuc2xvdEVsc1tzbG90SWRdO1xuICAgICAgY29uc3QgcGFydCA9IHRoaXMucGxhY2VkW3Nsb3RJZF07XG4gICAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCBsb2NrZWRNYXBbc2xvdElkXSk7XG4gICAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKCdmaWxsZWQnLCBCb29sZWFuKHBhcnQpKTtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2ZyYWN0dXJlZCcsIHRoaXMuZnJhY3R1cmVkU2xvdCA9PT0gc2xvdElkKTtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2NvZGlmaWVkJywgdGhpcy5waGFzZSA9PT0gJ2NvZGlmaWVkJyk7XG4gICAgICB0aGlzLnNsb3RCb2RpZXNbc2xvdElkXS50ZXh0Q29udGVudCA9IHBhcnQgPyBwYXJ0LnRleHQgOiBwbGFjZWhvbGRlcnNbc2xvdElkXTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHJheSgpOiB2b2lkIHtcbiAgICBjb25zdCBsYWJlbHM6IFJlY29yZDx0eXBlb2YgdGhpcy5hY3RpdmVUcmF5VGFiLCB7IGxhYmVsOiBzdHJpbmc7IGhpbnQ6IHN0cmluZyB9PiA9IHtcbiAgICAgIGJlYW1zOiB7XG4gICAgICAgIGxhYmVsOiAnQkVBTSBUUkFZIFx1MjAxNCBHUk9VTkRTICYgQ0xBSU0nLFxuICAgICAgICBoaW50OiAnRHJhZyAob3IgdGFwKSBlbXBpcmljYWwgZGF0YSB0byBHUk9VTkRTIGFuZCB0aGUgY29uY2x1c2lvbiB0byBDTEFJTScsXG4gICAgICB9LFxuICAgICAgd2FycmFudDoge1xuICAgICAgICBsYWJlbDogJ0tFWVNUT05FIFRSQVkgXHUyMDE0IFVOU1RBVEVEIFdBUlJBTlQnLFxuICAgICAgICBoaW50OiAnU2VsZWN0IHRoZSBsb2dpY2FsIHByaW5jaXBsZSB0aGF0IGJyaWRnZXMgR3JvdW5kcyB0byBDbGFpbScsXG4gICAgICB9LFxuICAgICAgYmFja2luZzoge1xuICAgICAgICBsYWJlbDogJ1NVUFBPUlQgVFJBWSBcdTIwMTQgU1RBVFVUT1JZIEJBQ0tJTkcnLFxuICAgICAgICBoaW50OiAnQXR0YWNoIGF1dGhvcml0YXRpdmUgbGVnYWwgb3IgZW1waXJpY2FsIGJhY2tpbmcgZm9yIHlvdXIgV2FycmFudCAodGFwIHNsb3RzIHRvIHN3aXRjaCknLFxuICAgICAgfSxcbiAgICAgIHF1YWxpZmllcjoge1xuICAgICAgICBsYWJlbDogJ0NMQU1QIFRSQVkgXHUyMDE0IFBSRUNJU0lPTiBRVUFMSUZJRVInLFxuICAgICAgICBoaW50OiAnQ2hvb3NlIGEgc2NvcGUgbGltaXQgdGhhdCBuZXV0cmFsaXplcyB0aGUgQWR2ZXJzZSBQcmVjZWRlbnQgcmVidXR0YWwnLFxuICAgICAgfSxcbiAgICB9O1xuXG4gICAgY29uc3QgaW5mbyA9IGxhYmVsc1t0aGlzLmFjdGl2ZVRyYXlUYWJdO1xuICAgIHRoaXMuZWxUcmF5TGFiZWwudGV4dENvbnRlbnQgPSBpbmZvLmxhYmVsO1xuICAgIHRoaXMuZWxUcmF5SGludC50ZXh0Q29udGVudCA9IGluZm8uaGludDtcblxuICAgIGNvbnN0IG9wdGlvbnMgPSB0aGlzLmdldFRyYXlPcHRpb25zKCk7XG4gICAgdGhpcy5lbFBhcnRzVHJheS5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3Qgb3B0IG9mIG9wdGlvbnMpIHtcbiAgICAgIGNvbnN0IGlzUGxhY2VkID0gT2JqZWN0LnZhbHVlcyh0aGlzLnBsYWNlZCkuc29tZSgocCkgPT4gcD8uaWQgPT09IG9wdC5pZCk7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZE9wdGlvbj8uaWQgPT09IG9wdC5pZDtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYHBhcnQtY2FyZCBraW5kLSR7b3B0LnNsb3R9JHtpc1BsYWNlZCA/ICcgdXNlZCcgOiAnJ30ke2lzU2VsZWN0ZWQgPyAnIHNlbGVjdGVkJyA6ICcnfWA7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInBhcnQtbWV0YVwiPlxuICAgICAgICAgIDxzcGFuPiR7b3B0LnRhZ308L3NwYW4+XG4gICAgICAgICAgPHNwYW4+JHtpc1BsYWNlZCA/ICdQTEFDRUQnIDogJ0RSQUcgLyBUQVAnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJwYXJ0LXRleHRcIj4ke29wdC50ZXh0fTwvZGl2PlxuICAgICAgYDtcblxuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChldikgPT4ge1xuICAgICAgICBpZiAoaXNQbGFjZWQgfHwgdGhpcy5waGFzZSA9PT0gJ3Rlc3RpbmcnIHx8IHRoaXMucGhhc2UgPT09ICdjb2RpZmllZCcpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnN0YXJ0RHJhZ09yVGFwKGV2LCBvcHQpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZWxQYXJ0c1RyYXkuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydERyYWdPclRhcChldjogUG9pbnRlckV2ZW50LCBvcHQ6IFRvdWxtaW5PcHRpb24pOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdnaW5nT3B0aW9uID0gb3B0O1xuICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IGV2LmNsaWVudFg7XG4gICAgdGhpcy5kcmFnU3RhcnRZID0gZXYuY2xpZW50WTtcbiAgICB0aGlzLmlzRHJhZ2dpbmdBY3RpdmUgPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyTW92ZShldjogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nT3B0aW9uKSByZXR1cm47XG5cbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChldi5jbGllbnRYIC0gdGhpcy5kcmFnU3RhcnRYLCBldi5jbGllbnRZIC0gdGhpcy5kcmFnU3RhcnRZKTtcbiAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ0FjdGl2ZSAmJiBkaXN0ID4gOCkge1xuICAgICAgdGhpcy5pc0RyYWdnaW5nQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuZWxEcmFnR2hvc3QuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwicGFydC1tZXRhXCI+PHNwYW4+JHt0aGlzLmRyYWdnaW5nT3B0aW9uLnRhZ308L3NwYW4+PHNwYW4+RFJPUCBPTiBTTE9UPC9zcGFuPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicGFydC10ZXh0XCI+JHt0aGlzLmRyYWdnaW5nT3B0aW9uLnRleHR9PC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5lbERyYWdHaG9zdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5pc0RyYWdnaW5nQWN0aXZlKSB7XG4gICAgICB0aGlzLmVsRHJhZ0dob3N0LnN0eWxlLmxlZnQgPSBgJHtldi5jbGllbnRYfXB4YDtcbiAgICAgIHRoaXMuZWxEcmFnR2hvc3Quc3R5bGUudG9wID0gYCR7ZXYuY2xpZW50WX1weGA7XG4gICAgICB0aGlzLmhpZ2hsaWdodEhvdmVyZWRTbG90KGV2LmNsaWVudFgsIGV2LmNsaWVudFkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyVXAoZXY6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZ09wdGlvbikgcmV0dXJuO1xuICAgIGNvbnN0IG9wdCA9IHRoaXMuZHJhZ2dpbmdPcHRpb247XG5cbiAgICBpZiAodGhpcy5pc0RyYWdnaW5nQWN0aXZlKSB7XG4gICAgICBjb25zdCBob3ZlcmVkID0gdGhpcy5maW5kU2xvdEF0UG9pbnQoZXYuY2xpZW50WCwgZXYuY2xpZW50WSk7XG4gICAgICB0aGlzLmNhbmNlbERyYWcoKTtcbiAgICAgIGlmIChob3ZlcmVkKSB7XG4gICAgICAgIHRoaXMuYXR0ZW1wdFBsYWNlT3B0aW9uKG9wdCwgaG92ZXJlZCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gVHJlYXRlZCBhcyBhIGNyaXNwIHRhcC9jbGljayFcbiAgICB0aGlzLmRyYWdnaW5nT3B0aW9uID0gbnVsbDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG5cbiAgICAvLyBGb3Igc2luZ2xlLXNsb3QgdGFicyAod2FycmFudCwgYmFja2luZywgcXVhbGlmaWVyKSwgdGFwcGluZyBpbW1lZGlhdGVseSBzbG90cyB0aGUgcGllY2UgZm9yIGVmZm9ydGxlc3MgVVghXG4gICAgaWYgKHRoaXMuYWN0aXZlVHJheVRhYiA9PT0gJ3dhcnJhbnQnIHx8IHRoaXMuYWN0aXZlVHJheVRhYiA9PT0gJ2JhY2tpbmcnIHx8IHRoaXMuYWN0aXZlVHJheVRhYiA9PT0gJ3F1YWxpZmllcicpIHtcbiAgICAgIHRoaXMuYXR0ZW1wdFBsYWNlT3B0aW9uKG9wdCwgdGhpcy5hY3RpdmVUcmF5VGFiKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBGb3IgUGhhc2UgMSBiZWFtcywgdGFwcGluZyBzZWxlY3RzIHRoZSBjYXJkIHNvIHBsYXllciBjYW4gdGFwIEdyb3VuZHMgb3IgQ2xhaW1cbiAgICB0aGlzLnNlbGVjdGVkT3B0aW9uID0gdGhpcy5zZWxlY3RlZE9wdGlvbj8uaWQgPT09IG9wdC5pZCA/IG51bGwgOiBvcHQ7XG4gICAgdGhpcy5yZW5kZXJUcmF5KCk7XG4gIH1cblxuICBwcml2YXRlIGNhbmNlbERyYWcoKTogdm9pZCB7XG4gICAgdGhpcy5kcmFnZ2luZ09wdGlvbiA9IG51bGw7XG4gICAgdGhpcy5pc0RyYWdnaW5nQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5lbERyYWdHaG9zdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAoT2JqZWN0LmtleXModGhpcy5zbG90RWxzKSBhcyBTbG90SWRbXSkuZm9yRWFjaCgoaykgPT4ge1xuICAgICAgdGhpcy5zbG90RWxzW2tdLmNsYXNzTGlzdC5yZW1vdmUoJ2Ryb3AtaG92ZXInKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZFNsb3RBdFBvaW50KHg6IG51bWJlciwgeTogbnVtYmVyKTogU2xvdElkIHwgbnVsbCB7XG4gICAgY29uc3Qga2V5czogU2xvdElkW10gPSBbJ2dyb3VuZHMnLCAnY2xhaW0nLCAnd2FycmFudCcsICdiYWNraW5nJywgJ3F1YWxpZmllciddO1xuICAgIGZvciAoY29uc3QgayBvZiBrZXlzKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5zbG90RWxzW2tdLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKHggPj0gci5sZWZ0IC0gMTIgJiYgeCA8PSByLnJpZ2h0ICsgMTIgJiYgeSA+PSByLnRvcCAtIDEyICYmIHkgPD0gci5ib3R0b20gKyAxMikge1xuICAgICAgICByZXR1cm4gaztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIGhpZ2hsaWdodEhvdmVyZWRTbG90KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaG92ZXJlZCA9IHRoaXMuZmluZFNsb3RBdFBvaW50KHgsIHkpO1xuICAgIChPYmplY3Qua2V5cyh0aGlzLnNsb3RFbHMpIGFzIFNsb3RJZFtdKS5mb3JFYWNoKChrKSA9PiB7XG4gICAgICB0aGlzLnNsb3RFbHNba10uY2xhc3NMaXN0LnRvZ2dsZSgnZHJvcC1ob3ZlcicsIGsgPT09IGhvdmVyZWQgJiYgIXRoaXMuc2xvdEVsc1trXS5jbGFzc0xpc3QuY29udGFpbnMoJ2xvY2tlZCcpKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgdGhpcy5yZW5kZXJlci5zdGVwKGR0KTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAndGVzdGluZycpIHtcbiAgICAgIHRoaXMudGVzdFRpbWVyICs9IGR0O1xuICAgICAgaWYgKHRoaXMudGVzdFRpbWVyID49IHRoaXMudGVzdER1cmF0aW9uKSB7XG4gICAgICAgIHRoaXMuZXZhbHVhdGVTY3J1dGlueVRlc3QoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih7XG4gICAgICBpc1RpdGxlOiB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyxcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgZmlsbGVkU2xvdHM6IHtcbiAgICAgICAgZ3JvdW5kczogQm9vbGVhbih0aGlzLnBsYWNlZC5ncm91bmRzKSxcbiAgICAgICAgY2xhaW06IEJvb2xlYW4odGhpcy5wbGFjZWQuY2xhaW0pLFxuICAgICAgICB3YXJyYW50OiBCb29sZWFuKHRoaXMucGxhY2VkLndhcnJhbnQpLFxuICAgICAgICBiYWNraW5nOiBCb29sZWFuKHRoaXMucGxhY2VkLmJhY2tpbmcpLFxuICAgICAgICBxdWFsaWZpZXI6IEJvb2xlYW4odGhpcy5wbGFjZWQucXVhbGlmaWVyKSxcbiAgICAgIH0sXG4gICAgICBmcmFjdHVyZWRTbG90OiB0aGlzLmZyYWN0dXJlZFNsb3QsXG4gICAgICB0ZXN0UHJvZ3Jlc3M6IE1hdGgubWluKDEsIHRoaXMudGVzdFRpbWVyIC8gdGhpcy50ZXN0RHVyYXRpb24pLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wKHRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKCh0cyAtIHRoaXMubGFzdEZyYW1lVGltZSkgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMubGFzdEZyYW1lVGltZSA9IHRzO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgobmV4dFRzKSA9PiB0aGlzLmxvb3AobmV4dFRzKSk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHNjcmVlbjogc2VsZi5zY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IHNlbGYuc2NvcmUsXG4gICAgICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1hdGgucm91bmQoc2VsZi5jYXNlSW50ZWdyaXR5IC8gMjUpKSxcbiAgICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICAgIGNhc2VJbmRleDogc2VsZi5jYXNlSW5kZXgsXG4gICAgICAgICAgICBwaGFzZTogc2VsZi5waGFzZSxcbiAgICAgICAgICAgIGNvZGlmaWVkQ291bnQ6IHNlbGYuY29kaWZpZWRJZHMubGVuZ3RoLFxuICAgICAgICAgICAgaW50ZWdyaXR5OiBzZWxmLmNhc2VJbnRlZ3JpdHksXG4gICAgICAgICAgfSxcbiAgICAgICAgICBzbG90czoge1xuICAgICAgICAgICAgZ3JvdW5kczogc2VsZi5wbGFjZWQuZ3JvdW5kcz8uaWQgPz8gbnVsbCxcbiAgICAgICAgICAgIGNsYWltOiBzZWxmLnBsYWNlZC5jbGFpbT8uaWQgPz8gbnVsbCxcbiAgICAgICAgICAgIHdhcnJhbnQ6IHNlbGYucGxhY2VkLndhcnJhbnQ/LmlkID8/IG51bGwsXG4gICAgICAgICAgICBiYWNraW5nOiBzZWxmLnBsYWNlZC5iYWNraW5nPy5pZCA/PyBudWxsLFxuICAgICAgICAgICAgcXVhbGlmaWVyOiBzZWxmLnBsYWNlZC5xdWFsaWZpZXI/LmlkID8/IG51bGwsXG4gICAgICAgICAgfSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydE5ld0dhbWUoKSB7XG4gICAgICAgIHNlbGYuc3RhcnRGcmVzaERvY2tldCgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbm5ldyBUb3VsbWluVHJ1c3NHYW1lKCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJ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
