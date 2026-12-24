(() => {
  // src/data/rehearsals.ts
  var SCHEMES = {
    anaphora: {
      id: "anaphora",
      name: "Anaphora",
      shortLabel: "ANAPHORA",
      cue: "Repeated openings",
      color: "#f5c542",
      accent: "#ffe38a",
      lensSummary: "Identical opening phrase anchors rhythmic momentum"
    },
    antithesis: {
      id: "antithesis",
      name: "Antithesis",
      shortLabel: "ANTITHESIS",
      cue: "Sharp contrast",
      color: "#5ce1e6",
      accent: "#b4f8fc",
      lensSummary: "Opposing ideas placed in balanced grammatical tension"
    },
    parallelism: {
      id: "parallelism",
      name: "Parallelism",
      shortLabel: "PARALLELISM",
      cue: "Balanced structure",
      color: "#a78bfa",
      accent: "#ddd6fe",
      lensSummary: "Matching grammatical cadence aligns consecutive clauses"
    },
    chiasmus: {
      id: "chiasmus",
      name: "Chiasmus",
      shortLabel: "CHIASMUS",
      cue: "Mirrored reversal",
      color: "#fb923c",
      accent: "#fed7aa",
      lensSummary: "AB -> BA inverted mirror locks an unforgettable symmetry"
    },
    rhetorical_question: {
      id: "rhetorical_question",
      name: "Rhetorical Question",
      shortLabel: "RHETORICAL Q.",
      cue: "Persuasive inquiry",
      color: "#4ade80",
      accent: "#bbf7d0",
      lensSummary: "Unanswered question invites the audience to supply the verdict"
    }
  };
  var SCHEME_ORDER = [
    "anaphora",
    "antithesis",
    "parallelism",
    "chiasmus",
    "rhetorical_question"
  ];
  var REHEARSALS = [
    {
      id: "civic-renewal",
      title: "Civic Renewal Keynote",
      venue: "Grand Civic Hall",
      subtitle: "Foundational Cadence: Anaphora, Antithesis & Chiasmus",
      difficulty: "Intro",
      excerpts: [
        {
          id: "civic-1",
          speakerRole: "Keynote Orator",
          contextLabel: "Opening Pledge",
          scheme: "anaphora",
          segments: [
            {
              id: "s1",
              text: "We build for the neighbors who share our dawn,",
              isTarget: true,
              lensTag: "OPENING [1]"
            },
            {
              id: "s2",
              text: "we build for the students who inherit our work,",
              isTarget: true,
              lensTag: "OPENING [2]",
              scrambleText: "[SYNERGIZE_PIPELINE_ERR]"
            },
            {
              id: "s3",
              text: "and we build for a city that keeps its promise.",
              isTarget: true,
              lensTag: "OPENING [3]"
            }
          ],
          flatLine: "Our town should fix roads, improve parks, and also keep libraries open later.",
          revisions: [
            {
              id: "r1",
              text: "Let every bridge hold firm, let every park bloom wide, and let every library shine past dusk.",
              quality: "peak",
              feedback: 'Repeated "let every" openings create a surging triadic cadence that locks audience attention.',
              resonanceDelta: 22
            },
            {
              id: "r2",
              text: "Fixing our bridges and parks while keeping libraries open is an important civic priority.",
              quality: "weak",
              feedback: "Clearer phrasing, yet it lacks the repeated opening cadence needed for anaphoric lift.",
              resonanceDelta: 6
            },
            {
              id: "r3",
              text: "Municipal infrastructure optimization requires multi-departmental alignment across public amenities.",
              quality: "flat",
              feedback: "Dense bureaucratic jargon flattens the waveform and disconnects the auditorium.",
              resonanceDelta: -6
            }
          ],
          peakSummary: 'Triadic anaphora ("we build for..." / "let every...") builds rhythmic inevitability.',
          staticEligible: false
        },
        {
          id: "civic-2",
          speakerRole: "Keynote Orator",
          contextLabel: "Turning Point",
          scheme: "antithesis",
          segments: [
            {
              id: "s1",
              text: "True stewardship is measured",
              isTarget: false
            },
            {
              id: "s2",
              text: "not by the height of our towers,",
              isTarget: true,
              lensTag: "CONTRAST [\u2212]",
              scrambleText: "[VERTICAL_KPI_STATIC]"
            },
            {
              id: "s3",
              text: "but by the strength of our foundations.",
              isTarget: true,
              lensTag: "CONTRAST [+]",
              scrambleText: "[BASELINE_NOISE_404]"
            }
          ],
          flatLine: "We should care more about helping regular people than about showing off big projects.",
          revisions: [
            {
              id: "r1",
              text: "Choose quiet endurance over loud applause; choose lasting shelter over fleeting spectacle.",
              quality: "peak",
              feedback: 'Crisp opposing pairs ("quiet endurance / loud applause") carve sharp symmetry into the wave.',
              resonanceDelta: 22
            },
            {
              id: "r2",
              text: "Helping ordinary residents matters much more to our future than flashy announcements.",
              quality: "weak",
              feedback: "Sincere contrast in meaning, but the sentence structure is uneven and prosaic.",
              resonanceDelta: 7
            },
            {
              id: "r3",
              text: "Stakeholder-centric service delivery outperforms high-visibility branding initiatives.",
              quality: "flat",
              feedback: "Abstract corporate language drains emotional contrast and spikes dissonance.",
              resonanceDelta: -7
            }
          ],
          peakSummary: "Balanced antithesis sharpens moral clarity by pairing opposing poles.",
          staticEligible: true
        },
        {
          id: "civic-3",
          speakerRole: "Keynote Orator",
          contextLabel: "Closing Maxim",
          scheme: "chiasmus",
          segments: [
            {
              id: "s1",
              text: "Tonight we remember a simple civic law:",
              isTarget: false
            },
            {
              id: "s2",
              text: "a city shapes its citizens,",
              isTarget: true,
              lensTag: "MIRROR [A \u2192 B]",
              scrambleText: "[METRO_MODALITY_ERR]"
            },
            {
              id: "s3",
              text: "and citizens reshape their city.",
              isTarget: true,
              lensTag: "MIRROR [B \u2192 A]"
            }
          ],
          flatLine: "If people participate more in local affairs, then the neighborhood becomes better for everyone.",
          revisions: [
            {
              id: "r1",
              text: "Do not wait for hope to summon action; summon action to awaken hope.",
              quality: "peak",
              feedback: 'Mirrored AB-BA reversal ("hope -> action / action -> hope") rings like a golden tuning fork.',
              resonanceDelta: 24
            },
            {
              id: "r2",
              text: "Active participation always brings new hope to our community over time.",
              quality: "weak",
              feedback: "Positive sentiment, but without the inverted mirror structure the line fades quickly.",
              resonanceDelta: 6
            },
            {
              id: "r3",
              text: "Grassroots engagement metrics correlate positively with neighborhood sentiment indices.",
              quality: "flat",
              feedback: "Clinical phrasing shatters oratorical warmth and drops audience engagement.",
              resonanceDelta: -7
            }
          ],
          peakSummary: "Chiasmus inverts key terms (AB -> BA) to forge a memorable closing maxim.",
          staticEligible: true
        }
      ]
    },
    {
      id: "commencement",
      title: "Commencement Address",
      venue: "Founders Amphitheater",
      subtitle: "Momentum & Inquiry: Parallelism, Rhetorical Question & Anaphora",
      difficulty: "Standard",
      excerpts: [
        {
          id: "comm-1",
          speakerRole: "Dean of Letters",
          contextLabel: "Charge to Graduates",
          scheme: "parallelism",
          segments: [
            {
              id: "s1",
              text: "Step beyond these gates",
              isTarget: false
            },
            {
              id: "s2",
              text: "to question with rigor,",
              isTarget: true,
              lensTag: "PARALLEL [INF 1]",
              scrambleText: "[QUERY_BANDWIDTH_ERR]"
            },
            {
              id: "s3",
              text: "to listen with humility,",
              isTarget: true,
              lensTag: "PARALLEL [INF 2]"
            },
            {
              id: "s4",
              text: "and to lead with courage.",
              isTarget: true,
              lensTag: "PARALLEL [INF 3]"
            }
          ],
          flatLine: "You should keep learning new things, be generous to others, and staying curious every day.",
          revisions: [
            {
              id: "r1",
              text: "Carry curiosity in your craft, compassion in your counsel, and conviction in your voice.",
              quality: "peak",
              feedback: "Three aligned noun-preposition-noun clauses lock the waveform into harmonious balance.",
              resonanceDelta: 22
            },
            {
              id: "r2",
              text: "Stay curious in your work, show kindness to others, and always speak with conviction.",
              quality: "weak",
              feedback: "Readable advice, though the shifting verb forms loosen the parallel symmetry.",
              resonanceDelta: 7
            },
            {
              id: "r3",
              text: "Lifelong upskilling alongside empathetic interpersonal collaboration optimizes post-grad outcomes.",
              quality: "flat",
              feedback: "Buzzword clutter breaks the rhythm and leaves the amphitheater cold.",
              resonanceDelta: -7
            }
          ],
          peakSummary: "Parallel grammatical frames give multi-part advice effortless flow and authority.",
          staticEligible: true
        },
        {
          id: "comm-2",
          speakerRole: "Dean of Letters",
          contextLabel: "The Challenge",
          scheme: "rhetorical_question",
          segments: [
            {
              id: "s1",
              text: "Every generation inherits unfinished work.",
              isTarget: false
            },
            {
              id: "s2",
              text: "If the lanterns we lit tonight are not carried into the dark,",
              isTarget: true,
              lensTag: "INQUIRY [PREMISE]",
              scrambleText: "[LUMINANCE_DROPOUT]"
            },
            {
              id: "s3",
              text: "then for whom did we kindle the flame?",
              isTarget: true,
              lensTag: "INQUIRY [?]"
            }
          ],
          flatLine: "You need to use your education to help solve real problems in the world.",
          revisions: [
            {
              id: "r1",
              text: "What good is a compass kept locked in a drawer when the horizon calls for a voyage?",
              quality: "peak",
              feedback: "A vivid rhetorical question draws the audience inward to answer with silent conviction.",
              resonanceDelta: 22
            },
            {
              id: "r2",
              text: "A compass only helps you when you actually take it out and begin your journey.",
              quality: "weak",
              feedback: "Good metaphor, but stating it flatly loses the rising interactive pull of a question.",
              resonanceDelta: 7
            },
            {
              id: "r3",
              text: "Graduates are expected to operationalize acquired competencies in real-world contexts.",
              quality: "flat",
              feedback: "Dry institutional phrasing kills the dramatic tension.",
              resonanceDelta: -7
            }
          ],
          peakSummary: "Rhetorical questions turn passive listeners into active co-authors of the conclusion.",
          staticEligible: true
        },
        {
          id: "comm-3",
          speakerRole: "Dean of Letters",
          contextLabel: "Benediction",
          scheme: "anaphora",
          segments: [
            {
              id: "s1",
              text: "When the path narrows, remember your discipline;",
              isTarget: true,
              lensTag: "OPENING [1]"
            },
            {
              id: "s2",
              text: "when the storm rises, remember your companions;",
              isTarget: true,
              lensTag: "OPENING [2]",
              scrambleText: "[WEATHER_PACKET_LOSS]"
            },
            {
              id: "s3",
              text: "when the summit clears, remember your purpose.",
              isTarget: true,
              lensTag: "OPENING [3]"
            }
          ],
          flatLine: "Go out there and work hard, stay honest, and never forget where you started.",
          revisions: [
            {
              id: "r1",
              text: "May your curiosity outlast your doubts, may your kindness outlast your haste, and may your work outlast your name.",
              quality: "peak",
              feedback: 'Recurring "may your..." openings lift the cadence into a resonant standing-ovation close.',
              resonanceDelta: 24
            },
            {
              id: "r2",
              text: "Keep being curious, stay kind even when busy, and try to leave a lasting legacy.",
              quality: "weak",
              feedback: "Warm message, yet it lacks the cascading rhythmic repetition of anaphora.",
              resonanceDelta: 6
            },
            {
              id: "r3",
              text: "Sustained curiosity and ethical conduct remain key drivers of long-term career impact.",
              quality: "flat",
              feedback: "Flat summary prose collapses the celebratory finale.",
              resonanceDelta: -7
            }
          ],
          peakSummary: "Closing anaphora amplifies emotional elevation and leaves a lasting rhythmic echo.",
          staticEligible: true
        }
      ]
    },
    {
      id: "orbital-horizon",
      title: "Orbital Horizon Dedication",
      venue: "Meridian Broadcast Dome",
      subtitle: "Precision Symmetry: Chiasmus, Antithesis & Parallelism",
      difficulty: "Advanced",
      excerpts: [
        {
          id: "orb-1",
          speakerRole: "Mission Director",
          contextLabel: "Launch Manifesto",
          scheme: "chiasmus",
          segments: [
            {
              id: "s1",
              text: "Beyond the blue edge of our atmosphere,",
              isTarget: false
            },
            {
              id: "s2",
              text: "we chart the stars to understand the heavens,",
              isTarget: true,
              lensTag: "MIRROR [A \u2192 B]",
              scrambleText: "[TELEMETRY_SCRAMBLE]"
            },
            {
              id: "s3",
              text: "yet the heavens teach us to cherish our star.",
              isTarget: true,
              lensTag: "MIRROR [B \u2192 A]"
            }
          ],
          flatLine: "Exploring outer space helps scientists learn more about how to protect Earth too.",
          revisions: [
            {
              id: "r1",
              text: "We leave our home to discover the cosmos, and discover the cosmos to protect our home.",
              quality: "peak",
              feedback: 'Clean AB-BA inversion ("home -> cosmos / cosmos -> home") snaps the wave into golden symmetry.',
              resonanceDelta: 23
            },
            {
              id: "r2",
              text: "Journeying into deep space gives us crucial insight into preserving our own planet.",
              quality: "weak",
              feedback: "Accurate idea, but straight linear phrasing misses the chiastic mirror.",
              resonanceDelta: 7
            },
            {
              id: "r3",
              text: "Extra-atmospheric reconnaissance yields actionable telemetry for terrestrial ecosystem stewardship.",
              quality: "flat",
              feedback: "Overloaded technical jargon creates jagged static across the broadcast.",
              resonanceDelta: -7
            }
          ],
          peakSummary: "Chiastic reversal binds exploration and stewardship into one indivisible thought.",
          staticEligible: true
        },
        {
          id: "orb-2",
          speakerRole: "Mission Director",
          contextLabel: "Engineering Ethos",
          scheme: "antithesis",
          segments: [
            {
              id: "s1",
              text: "This observatory was forged",
              isTarget: false
            },
            {
              id: "s2",
              text: "to turn distant wonder into measured truth,",
              isTarget: true,
              lensTag: "CONTRAST [A]"
            },
            {
              id: "s3",
              text: "and fearful guesswork into shared discovery.",
              isTarget: true,
              lensTag: "CONTRAST [B]",
              scrambleText: "[SIGNAL_CORRUPT_99]"
            }
          ],
          flatLine: "Science is better when people work together instead of competing in secret.",
          revisions: [
            {
              id: "r1",
              text: "Rivalry guards a spark in the dark; collaboration lights a beacon for the world.",
              quality: "peak",
              feedback: "Vivid antithesis contrasts secrecy and openness with crisp, symmetrical cadence.",
              resonanceDelta: 22
            },
            {
              id: "r2",
              text: "Working together openly achieves far more for humanity than keeping secrets.",
              quality: "weak",
              feedback: "True statement, but lacks the crisp mirrored clauses of antithesis.",
              resonanceDelta: 6
            },
            {
              id: "r3",
              text: "Cross-institutional data sharing minimizes redundant R&D expenditure.",
              quality: "flat",
              feedback: "Dry administrative copy drains wonder from the dedication.",
              resonanceDelta: -7
            }
          ],
          peakSummary: "Antithesis frames scientific purpose through stark, memorable contrasts.",
          staticEligible: true
        },
        {
          id: "orb-3",
          speakerRole: "Mission Director",
          contextLabel: "Final Countdown",
          scheme: "parallelism",
          segments: [
            {
              id: "s1",
              text: "Every mirror polished by patient hands,",
              isTarget: true,
              lensTag: "PARALLEL [1]"
            },
            {
              id: "s2",
              text: "every orbit calculated by tireless minds,",
              isTarget: true,
              lensTag: "PARALLEL [2]",
              scrambleText: "[ORBIT_BUFFER_NOISE]"
            },
            {
              id: "s3",
              text: "every signal awaited by hopeful hearts\u2014",
              isTarget: true,
              lensTag: "PARALLEL [3]"
            },
            {
              id: "s4",
              text: "all converge in this single breath.",
              isTarget: false
            }
          ],
          flatLine: "Now the engines ignite, the telescope rises, and we are all watching it fly.",
          revisions: [
            {
              id: "r1",
              text: "Ignite the thrusters, pierce the cloudline, and open the sky.",
              quality: "peak",
              feedback: "Three crisp imperative verb-noun phrases launch the resonance straight into the Peak Zone.",
              resonanceDelta: 24
            },
            {
              id: "r2",
              text: "The thrusters are firing now so the telescope can climb above the clouds into space.",
              quality: "weak",
              feedback: "Clear narration, yet it lacks the punchy parallel cadence of the launch moment.",
              resonanceDelta: 7
            },
            {
              id: "r3",
              text: "Propulsion initiation has commenced nominal ascent toward orbital insertion parameters.",
              quality: "flat",
              feedback: "Robotic status jargon flattens the emotional climax.",
              resonanceDelta: -7
            }
          ],
          peakSummary: "Tight parallel imperatives deliver exhilarating velocity at a speech climax.",
          staticEligible: true
        }
      ]
    },
    {
      id: "press-trust",
      title: "Press & Public Trust Lecture",
      venue: "Atrium Forum",
      subtitle: "Dialectical Clarity: Rhetorical Question, Chiasmus & Antithesis",
      difficulty: "Advanced",
      excerpts: [
        {
          id: "press-1",
          speakerRole: "Editorial Fellow",
          contextLabel: "Opening Inquiry",
          scheme: "rhetorical_question",
          segments: [
            {
              id: "s1",
              text: "A rumor circles the globe before sunrise.",
              isTarget: false
            },
            {
              id: "s2",
              text: "If speed is the only measure of a headline,",
              isTarget: true,
              lensTag: "INQUIRY [IF]",
              scrambleText: "[CLICKRATE_STATIC]"
            },
            {
              id: "s3",
              text: "what becomes of the quiet work of verification?",
              isTarget: true,
              lensTag: "INQUIRY [?]"
            }
          ],
          flatLine: "Reporters should check their facts carefully even if it takes extra time.",
          revisions: [
            {
              id: "r1",
              text: "Who trusts a clock that runs fast if it never tells the true hour?",
              quality: "peak",
              feedback: "Sharp analogical rhetorical question makes the audience feel the absurdity of reckless speed.",
              resonanceDelta: 23
            },
            {
              id: "r2",
              text: "Being accurate is always more valuable than publishing the very first alert.",
              quality: "weak",
              feedback: "Sound principle, though declarative phrasing misses the arresting question hook.",
              resonanceDelta: 6
            },
            {
              id: "r3",
              text: "Editorial quality assurance workflows must supersede latency-driven publishing KPIs.",
              quality: "flat",
              feedback: "Corporate jargon obscures the human stakes of journalism.",
              resonanceDelta: -7
            }
          ],
          peakSummary: "An incisive rhetorical question reframes a debate in a single memorable image.",
          staticEligible: true
        },
        {
          id: "press-2",
          speakerRole: "Editorial Fellow",
          contextLabel: "Core Principle",
          scheme: "chiasmus",
          segments: [
            {
              id: "s1",
              text: "In a noisy age, remember the difference:",
              isTarget: false
            },
            {
              id: "s2",
              text: "loud voices demand our attention,",
              isTarget: true,
              lensTag: "MIRROR [A \u2192 B]"
            },
            {
              id: "s3",
              text: "but attentive listening earns a lasting voice.",
              isTarget: true,
              lensTag: "MIRROR [B \u2192 A]",
              scrambleText: "[ENGAGEMENT_NOISE]"
            }
          ],
          flatLine: "People who actually listen to facts end up speaking more convincingly.",
          revisions: [
            {
              id: "r1",
              text: "Do not bend the evidence to fit your story; shape your story to honor the evidence.",
              quality: "peak",
              feedback: 'Inverted mirror ("evidence -> story / story -> evidence") delivers airtight rhetorical weight.',
              resonanceDelta: 24
            },
            {
              id: "r2",
              text: "Good writers always change their drafts whenever new facts come to light.",
              quality: "weak",
              feedback: "Accurate advice, but lacks the crisp chiastic reversal.",
              resonanceDelta: 7
            },
            {
              id: "r3",
              text: "Narrative frameworks should be iteratively recalibrated against empirical datasets.",
              quality: "flat",
              feedback: "Dense academic buzzwords break the studio cadence.",
              resonanceDelta: -7
            }
          ],
          peakSummary: "Chiasmus turns ethical principles into aphorisms audiences quote long afterward.",
          staticEligible: true
        },
        {
          id: "press-3",
          speakerRole: "Editorial Fellow",
          contextLabel: "Closing Charge",
          scheme: "antithesis",
          segments: [
            {
              id: "s1",
              text: "Our craft exists",
              isTarget: false
            },
            {
              id: "s2",
              text: "not to flatter the powerful in their comfort,",
              isTarget: true,
              lensTag: "CONTRAST [\u2212]",
              scrambleText: "[BRAND_SAFETY_ERR]"
            },
            {
              id: "s3",
              text: "but to illuminate the truth for the public.",
              isTarget: true,
              lensTag: "CONTRAST [+]"
            }
          ],
          flatLine: "Let us write clearly and fairly so readers can make informed decisions.",
          revisions: [
            {
              id: "r1",
              text: "Trade heat for light, trade rumor for record, and trade cynicism for clarity.",
              quality: "peak",
              feedback: "Three razor-sharp antithetical swaps drive the oscilloscope into radiant harmony.",
              resonanceDelta: 24
            },
            {
              id: "r2",
              text: "Let us stay calm, verify every record, and write clearly for all our readers.",
              quality: "weak",
              feedback: "Good intent, yet softer without the direct contrasting pairs.",
              resonanceDelta: 7
            },
            {
              id: "r3",
              text: "Balanced content curation mitigates polarization across digital distribution channels.",
              quality: "flat",
              feedback: "Jargon-heavy prose drains the closing ovation.",
              resonanceDelta: -7
            }
          ],
          peakSummary: "Layered antithesis crystallizes mission and contrast in a single sweep.",
          staticEligible: true
        }
      ]
    }
  ];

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

  // src/systems/audio.ts
  var StudioAudio = class {
    audio;
    loaded = false;
    unlocked = false;
    bgmStarted = false;
    constructor(initialMuted = false) {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.72,
        muted: initialMuted,
        muteStorageKey: "cadence_wave_lab_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/studio_bgm.mp3",
          click: "assets/audio/sfx_click.wav",
          chime: "assets/audio/sfx_chime.wav",
          ripple: "assets/audio/sfx_ripple.wav",
          static: "assets/audio/sfx_static.wav",
          sweep: "assets/audio/sfx_sweep.wav",
          lens: "assets/audio/sfx_lens.wav",
          error: "assets/audio/sfx_error.wav",
          ovation: "assets/audio/sfx_ovation.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      if (!this.unlocked) {
        this.unlocked = true;
        this.audio.unlock();
        void this.preload().then(() => {
          this.startBgmIfReady();
        });
      } else {
        this.startBgmIfReady();
      }
    }
    startBgmIfReady() {
      if (this.bgmStarted) return;
      this.bgmStarted = true;
      try {
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 650 });
      } catch {
        this.bgmStarted = false;
      }
    }
    playSfx(name, rate = 1) {
      if (!this.unlocked) return;
      try {
        this.audio.playSfx(name, { rate, jitter: 0.03 });
      } catch {
      }
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      return next;
    }
    setMuted(muted) {
      this.audio.setMuted(muted);
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/systems/oscilloscope.ts
  var OscilloscopeRenderer = class {
    canvas;
    ctx;
    backdrop = null;
    backdropLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    harmony = 0.25;
    staticIntensity = 0;
    ovationRise = 0;
    sweepBeamX = -0.2;
    sweepActive = false;
    particles = [];
    ripples = [];
    audienceSeeds = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context for OscilloscopeRenderer");
      }
      this.ctx = ctx;
      let seed = 1337;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let row = 0; row < 3; row++) {
        const count = 26 + row * 6;
        for (let i = 0; i < count; i++) {
          this.audienceSeeds.push({
            xNorm: (i + 0.5 + (rand() - 0.5) * 0.45) / count,
            row,
            heightVar: 0.85 + rand() * 0.35,
            phase: rand() * Math.PI * 2
          });
        }
      }
      const img = new Image();
      img.src = "assets/backgrounds/studio_backdrop.png";
      img.onload = () => {
        this.backdrop = img;
        this.backdropLoaded = true;
      };
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    triggerRipple(color = "#f5c542", burstCount = 28) {
      this.ripples.push({ progress: 0, color });
      const scope = this.getScopeRect();
      const cx = scope.x + scope.w * 0.5;
      const cy = scope.y + scope.h * 0.5;
      for (let i = 0; i < burstCount; i++) {
        const angle = Math.PI * 2 * i / burstCount + (Math.random() - 0.5) * 0.3;
        const speed = 55 + Math.random() * 140;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * scope.w * 0.5,
          y: cy + (Math.random() - 0.5) * 28,
          vx: Math.cos(angle) * speed * 0.65,
          vy: Math.sin(angle) * speed * 0.45 - 25,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.65,
          size: 1.8 + Math.random() * 2.8,
          color
        });
      }
    }
    triggerSweep(startNormX = 0) {
      this.sweepActive = true;
      this.sweepBeamX = Math.max(-0.05, Math.min(0.35, startNormX));
      const scope = this.getScopeRect();
      for (let i = 0; i < 24; i++) {
        this.particles.push({
          x: scope.x + Math.random() * scope.w,
          y: scope.y + Math.random() * scope.h,
          vx: 120 + Math.random() * 140,
          vy: (Math.random() - 0.5) * 50,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          size: 2 + Math.random() * 2.4,
          color: "#ffe38a"
        });
      }
    }
    spawnOvationBurst() {
      const scope = this.getScopeRect();
      for (let i = 0; i < 48; i++) {
        this.particles.push({
          x: Math.random() * this.width,
          y: scope.y + scope.h + Math.random() * 80,
          vx: (Math.random() - 0.5) * 60,
          vy: -70 - Math.random() * 120,
          life: 0,
          maxLife: 1.4 + Math.random() * 1.2,
          size: 2.2 + Math.random() * 3.2,
          color: i % 3 === 0 ? "#fff2b2" : "#f5c542"
        });
      }
    }
    getScopeRect() {
      const isShort = this.height < 480;
      const topMargin = isShort ? 50 : 68;
      const bottomReserve = isShort ? this.height * 0.48 : Math.min(330, this.height * 0.46);
      const availH = Math.max(96, this.height - topMargin - bottomReserve);
      const rightReserve = this.width < 760 ? 64 : 108;
      const leftMargin = this.width < 760 ? 14 : 28;
      return {
        x: leftMargin,
        y: topMargin,
        w: Math.max(220, this.width - leftMargin - rightReserve),
        h: availH
      };
    }
    step(dt, params) {
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      this.time += clampedDt;
      const harmonyRate = 4.2;
      this.harmony += (params.harmonyTarget - this.harmony) * Math.min(1, clampedDt * harmonyRate);
      const staticTarget = params.staticActive ? 1 : 0;
      this.staticIntensity += (staticTarget - this.staticIntensity) * Math.min(1, clampedDt * 8.5);
      const ovationTarget = params.ovationActive ? 1 : 0;
      this.ovationRise += (ovationTarget - this.ovationRise) * Math.min(1, clampedDt * 2.4);
      if (this.sweepActive) {
        this.sweepBeamX += clampedDt * 2.4;
        if (this.sweepBeamX > 1.15) {
          this.sweepActive = false;
        }
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        this.ripples[i].progress += clampedDt * 1.25;
        if (this.ripples[i].progress >= 1) {
          this.ripples.splice(i, 1);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += clampedDt;
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.vx *= 0.985;
        p.vy *= 0.985;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
      if ((params.ovationActive || params.resonance >= 80) && this.particles.length < 70 && Math.random() < clampedDt * 14) {
        const scope = this.getScopeRect();
        this.particles.push({
          x: scope.x + Math.random() * scope.w,
          y: scope.y + scope.h * (0.65 + Math.random() * 0.35),
          vx: (Math.random() - 0.5) * 24,
          vy: -28 - Math.random() * 44,
          life: 0,
          maxLife: 1.5 + Math.random() * 1.2,
          size: 1.5 + Math.random() * 2.2,
          color: "#f5c542"
        });
      }
    }
    render(params) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      if (this.backdropLoaded && this.backdrop) {
        const img = this.backdrop;
        const scale = Math.max(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, "#0c111b");
        grad.addColorStop(1, "#141c2b");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      const bgOverlay = ctx.createLinearGradient(0, 0, 0, h);
      bgOverlay.addColorStop(0, "rgba(9, 13, 22, 0.58)");
      bgOverlay.addColorStop(0.5, "rgba(10, 15, 25, 0.48)");
      bgOverlay.addColorStop(1, "rgba(7, 10, 18, 0.84)");
      ctx.fillStyle = bgOverlay;
      ctx.fillRect(0, 0, w, h);
      const scope = this.getScopeRect();
      ctx.save();
      this.roundRect(ctx, scope.x, scope.y, scope.w, scope.h, 14);
      ctx.fillStyle = "rgba(8, 13, 22, 0.72)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = params.staticActive ? "rgba(244, 63, 94, 0.75)" : params.resonance >= 80 ? "rgba(245, 197, 66, 0.78)" : "rgba(148, 163, 184, 0.28)";
      ctx.stroke();
      ctx.clip();
      const glowAlpha = 0.06 + params.resonance / 100 * 0.2 + this.ovationRise * 0.16;
      const rad = ctx.createRadialGradient(
        scope.x + scope.w * 0.5,
        scope.y + scope.h * 0.5,
        10,
        scope.x + scope.w * 0.5,
        scope.y + scope.h * 0.5,
        scope.w * 0.58
      );
      rad.addColorStop(0, `rgba(245, 197, 66, ${glowAlpha.toFixed(3)})`);
      rad.addColorStop(1, "rgba(245, 197, 66, 0)");
      ctx.fillStyle = rad;
      ctx.fillRect(scope.x, scope.y, scope.w, scope.h);
      this.drawAudience(ctx, scope, params);
      this.drawGrid(ctx, scope);
      for (const r of this.ripples) {
        const rx = scope.x + scope.w * 0.5;
        const ry = scope.y + scope.h * 0.5;
        const radiusX = scope.w * 0.56 * r.progress;
        const radiusY = scope.h * 0.55 * r.progress;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(rx, ry, Math.max(1, radiusX), Math.max(1, radiusY), 0, 0, Math.PI * 2);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = (1 - r.progress) * 0.65;
        ctx.lineWidth = 3 * (1 - r.progress) + 1;
        ctx.stroke();
        ctx.restore();
      }
      this.drawWaveforms(ctx, scope, params);
      if (this.staticIntensity > 0.02) {
        this.drawStaticInterference(ctx, scope, this.staticIntensity);
      }
      if (this.sweepActive) {
        const bx = scope.x + this.sweepBeamX * scope.w;
        const beamW = Math.max(54, scope.w * 0.12);
        const beamGrad = ctx.createLinearGradient(bx - beamW, 0, bx + beamW * 0.4, 0);
        beamGrad.addColorStop(0, "rgba(245, 197, 66, 0)");
        beamGrad.addColorStop(0.65, "rgba(245, 197, 66, 0.35)");
        beamGrad.addColorStop(0.88, "rgba(255, 245, 196, 0.85)");
        beamGrad.addColorStop(1, "rgba(245, 197, 66, 0)");
        ctx.fillStyle = beamGrad;
        ctx.fillRect(bx - beamW, scope.y, beamW * 1.4, scope.h);
      }
      if (params.lensActive) {
        const lx = scope.x + Math.max(0.1, Math.min(0.9, params.pointerX)) * scope.w;
        const ly = scope.y + scope.h * 0.5;
        const lr = Math.min(scope.h * 0.42, 68);
        ctx.save();
        ctx.strokeStyle = "rgba(255, 227, 138, 0.72)";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(lx, ly, lr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(lx - lr - 10, ly);
        ctx.lineTo(lx - lr + 6, ly);
        ctx.moveTo(lx + lr - 6, ly);
        ctx.lineTo(lx + lr + 10, ly);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      for (const p of this.particles) {
        const alpha = Math.sin(p.life / p.maxLife * Math.PI);
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha * 0.9);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    drawAudience(ctx, scope, params) {
      const baseBottom = scope.y + scope.h;
      const resNorm = params.resonance / 100;
      if (resNorm > 0.55 || this.ovationRise > 0.05) {
        const spotAlpha = Math.max(0, (resNorm - 0.55) * 0.22 + this.ovationRise * 0.24);
        for (let s = 0; s < 3; s++) {
          const originX = scope.x + scope.w * (0.2 + s * 0.3);
          const sway = Math.sin(this.time * (0.7 + s * 0.2) + s) * scope.w * 0.12;
          const grad = ctx.createLinearGradient(originX, scope.y, originX + sway, baseBottom);
          grad.addColorStop(0, `rgba(255, 224, 130, ${spotAlpha.toFixed(3)})`);
          grad.addColorStop(1, "rgba(255, 224, 130, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(originX - 12, scope.y);
          ctx.lineTo(originX + 12, scope.y);
          ctx.lineTo(originX + sway + 70, baseBottom);
          ctx.lineTo(originX + sway - 70, baseBottom);
          ctx.closePath();
          ctx.fill();
        }
      }
      for (const person of this.audienceSeeds) {
        const px = scope.x + person.xNorm * scope.w;
        const rowOffset = (2 - person.row) * 8;
        const waveDelay = Math.max(0, Math.min(1, this.ovationRise * 1.45 - person.xNorm * 0.45));
        const cheerBounce = waveDelay > 0.2 ? Math.abs(Math.sin(this.time * 6.5 + person.phase)) * 4 * waveDelay : 0;
        const sway = Math.sin(this.time * 1.6 + person.phase) * (1.2 + resNorm * 1.6);
        const standLift = waveDelay * 16 * person.heightVar;
        const shoulderH = (12 + person.row * 3) * person.heightVar + standLift;
        const headR = (3.4 + person.row * 0.7) * person.heightVar;
        const py = baseBottom - rowOffset - cheerBounce;
        const shade = 12 + person.row * 5;
        ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 11})`;
        ctx.beginPath();
        ctx.ellipse(px + sway, py, headR * 2.1, shoulderH * 0.65, 0, Math.PI, 0);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px + sway, py - shoulderH * 0.65 - headR * 0.5, headR, 0, Math.PI * 2);
        ctx.fill();
        if (resNorm > 0.35 || waveDelay > 0.1) {
          const rimAlpha = Math.min(0.85, (resNorm - 0.3) * 0.55 + waveDelay * 0.55);
          ctx.strokeStyle = `rgba(245, 197, 66, ${rimAlpha.toFixed(2)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(px + sway, py - shoulderH * 0.65 - headR * 0.5, headR, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
        }
      }
    }
    drawGrid(ctx, scope) {
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.11)";
      ctx.lineWidth = 1;
      const cols = 10;
      for (let i = 1; i < cols; i++) {
        const gx = scope.x + scope.w * i / cols;
        ctx.beginPath();
        ctx.moveTo(gx, scope.y);
        ctx.lineTo(gx, scope.y + scope.h);
        ctx.stroke();
      }
      const rows = 4;
      for (let j = 1; j < rows; j++) {
        const gy = scope.y + scope.h * j / rows;
        ctx.beginPath();
        ctx.moveTo(scope.x, gy);
        ctx.lineTo(scope.x + scope.w, gy);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(245, 197, 66, 0.22)";
      ctx.beginPath();
      ctx.moveTo(scope.x, scope.y + scope.h * 0.5);
      ctx.lineTo(scope.x + scope.w, scope.y + scope.h * 0.5);
      ctx.stroke();
      ctx.fillStyle = "rgba(148, 163, 184, 0.45)";
      ctx.font = '10px "Space Mono", monospace';
      ctx.fillText("CH-1 CADENCE", scope.x + 12, scope.y + 16);
      ctx.fillText("SYMMETRY LOCK", scope.x + scope.w - 94, scope.y + 16);
      ctx.restore();
    }
    drawWaveforms(ctx, scope, params) {
      const midY = scope.y + scope.h * 0.46;
      const amp = scope.h * (0.16 + this.harmony * 0.17 + this.ovationRise * 0.06);
      const schemeMeta = SCHEMES[params.scheme];
      const samples = 140;
      const evalWave = (u, trackOffset) => {
        const envelope = Math.sin(u * Math.PI);
        const t = this.time;
        const jagged = (Math.sin(u * 29 + t * 4.2) * 0.32 + Math.sin(u * 61 - t * 6.5) * 0.22 + Math.cos(u * 103 + t * 9.1) * 0.16 + (Math.sin(u * 19 + t * 2.1) > 0 ? 1 : -1) * 0.14) * amp * 0.72;
        let pure = 0;
        switch (params.scheme) {
          case "anaphora": {
            const beat = Math.pow(Math.abs(Math.sin(u * Math.PI * 3 - t * 1.4)), 0.75);
            pure = Math.sin(u * Math.PI * 6 - t * 3 + trackOffset) * beat * amp;
            break;
          }
          case "antithesis": {
            const sign = u < 0.5 ? 1 : -1;
            pure = Math.sin(u * Math.PI * 4 - t * 2.6 + trackOffset) * amp * (0.85 + 0.15 * sign);
            break;
          }
          case "parallelism": {
            pure = Math.sin(u * Math.PI * 5 - t * 2.8) * amp * 0.85 + trackOffset * amp * 0.28;
            break;
          }
          case "chiasmus": {
            const distFromCenter = Math.abs(u - 0.5) * 2;
            pure = Math.cos(distFromCenter * Math.PI * 3 - t * 2.6 + trackOffset) * amp;
            break;
          }
          case "rhetorical_question": {
            const rise = (u - 0.5) * amp * 0.55;
            pure = Math.sin(u * Math.PI * 4 - t * 2.5 + trackOffset) * amp * 0.75 - rise;
            break;
          }
        }
        const staticNoise = this.staticIntensity > 0.01 ? Math.sin(u * 147 + t * 28) * Math.cos(u * 83 - t * 19) * amp * 0.95 * this.staticIntensity : 0;
        return midY + (jagged * (1 - this.harmony) + pure * this.harmony) * envelope + staticNoise;
      };
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const x = scope.x + u * scope.w;
        const y = evalWave(u, Math.PI * 0.55);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = params.staticActive ? "rgba(56, 189, 248, 0.55)" : schemeMeta.color;
      ctx.globalAlpha = 0.25 + this.harmony * 0.45;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const x = scope.x + u * scope.w;
        const y = evalWave(u, 0);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      const waveColor = params.staticActive ? "#fb7185" : this.harmony > 0.55 ? "#f5c542" : "#cbd5e1";
      ctx.shadowColor = params.staticActive ? "rgba(244, 63, 94, 0.85)" : "rgba(245, 197, 66, 0.85)";
      ctx.shadowBlur = 10 + this.harmony * 14;
      ctx.strokeStyle = waveColor;
      ctx.lineWidth = 2.6 + this.harmony * 1.4;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = params.staticActive ? "#ffe4e6" : "#fff8dc";
      ctx.globalAlpha = 0.55 + this.harmony * 0.35;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    }
    drawStaticInterference(ctx, scope, intensity) {
      ctx.save();
      const bars = 9;
      for (let i = 0; i < bars; i++) {
        const phase = Math.sin(this.time * 19 + i * 7.3);
        if (phase > 0.15) {
          const y = scope.y + (i + 0.5) / bars * scope.h + Math.sin(this.time * 40 + i) * 6;
          const barH = 2 + i % 3 * 2;
          ctx.fillStyle = i % 2 === 0 ? `rgba(244, 63, 94, ${(0.28 * intensity).toFixed(2)})` : `rgba(56, 189, 248, ${(0.24 * intensity).toFixed(2)})`;
          ctx.fillRect(scope.x, y, scope.w, barH);
        }
      }
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  };

  // src/systems/storage.ts
  var STORAGE_KEY = "cadence_wave_lab_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestResonance: 0,
    completedRehearsalIds: [],
    masterclasses: [],
    muted: false
  };
  function sanitizeMasterclass(raw) {
    if (!raw || typeof raw !== "object") return null;
    const obj = raw;
    if (typeof obj.id !== "string" || typeof obj.title !== "string") return null;
    return {
      id: obj.id,
      rehearsalId: typeof obj.rehearsalId === "string" ? obj.rehearsalId : "unknown",
      title: obj.title,
      venue: typeof obj.venue === "string" ? obj.venue : "Broadcast Studio",
      resonance: Number.isFinite(obj.resonance) ? Math.max(0, Math.min(100, Number(obj.resonance))) : 80,
      score: Number.isFinite(obj.score) ? Math.max(0, Number(obj.score)) : 0,
      devices: Array.isArray(obj.devices) ? obj.devices.filter((d) => typeof d === "string") : [],
      transcriptLines: Array.isArray(obj.transcriptLines) ? obj.transcriptLines.filter((l) => typeof l === "string") : [],
      archivedAt: Number.isFinite(obj.archivedAt) ? Number(obj.archivedAt) : Date.now()
    };
  }
  async function loadLabSave() {
    try {
      const raw = await loadState(STORAGE_KEY, null);
      if (!raw || typeof raw !== "object") {
        return structuredClone(DEFAULT_SAVE);
      }
      const masterclasses = Array.isArray(raw.masterclasses) ? raw.masterclasses.map(sanitizeMasterclass).filter((m) => m !== null).slice(0, 20) : [];
      return {
        schemaVersion: 1,
        highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
        bestResonance: Number.isFinite(raw.bestResonance) ? Math.max(0, Math.min(100, Number(raw.bestResonance))) : 0,
        completedRehearsalIds: Array.isArray(raw.completedRehearsalIds) ? raw.completedRehearsalIds.filter((x) => typeof x === "string") : [],
        masterclasses,
        muted: Boolean(raw.muted)
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  async function persistLabSave(data) {
    try {
      await saveState(STORAGE_KEY, data);
    } catch {
    }
  }
  function bindLabAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [STORAGE_KEY]: getSnapshot() }), {
      intervalMs: 12e3,
      key: STORAGE_KEY
    });
  }

  // src/main.ts
  var CadenceWaveLab = class {
    canvas;
    renderer;
    audio;
    saveData = structuredClone(DEFAULT_SAVE);
    unsubscribeAutoSave = null;
    // Game State
    screen = "title";
    paused = false;
    rehearsalIndex = 0;
    excerptIndex = 0;
    step = "highlight_classify";
    score = 0;
    streak = 0;
    lives = 3;
    resonance = 46;
    harmonyTarget = 0.25;
    lensActive = false;
    staticActive = false;
    staticTimer = 0;
    staticScheduled = false;
    selectedSegmentIds = /* @__PURE__ */ new Set();
    tunedLines = [];
    lastFeedback = "";
    lastChosenRevision = "";
    pointerX = 0.5;
    pointerY = 0.5;
    // Swipe gesture state for Acoustic Sweep
    swipeDown = false;
    swipeStartX = 0;
    swipeStartY = 0;
    // Toast timer
    toastTimeout = null;
    // Animation loop
    rafId = 0;
    lastFrameMs = 0;
    gamepadCooldown = 0;
    // DOM Elements
    elTopBar = document.getElementById("top-bar");
    elStageRow = document.getElementById("stage-row");
    elConsoleDeck = document.getElementById("console-deck");
    elTitleOverlay = document.getElementById("title-overlay");
    elOvationOverlay = document.getElementById("ovation-overlay");
    elArchiveOverlay = document.getElementById("archive-overlay");
    elGuideOverlay = document.getElementById("guide-overlay");
    elOnAirPill = document.getElementById("on-air-pill");
    elOnAirText = document.getElementById("on-air-text");
    elRehearsalTitle = document.getElementById("rehearsal-title");
    elExcerptBadge = document.getElementById("excerpt-badge");
    elScoreVal = document.getElementById("score-val");
    elStreakVal = document.getElementById("streak-val");
    elVuFill = document.getElementById("vu-fill");
    elVuValue = document.getElementById("vu-value");
    elStaticBanner = document.getElementById("static-banner");
    elToastBanner = document.getElementById("toast-banner");
    elTranscriptKicker = document.getElementById("transcript-kicker");
    elStepInstruction = document.getElementById("step-instruction");
    elTranscriptBox = document.getElementById("transcript-box");
    elFlatLineBox = document.getElementById("flat-line-box");
    elFlatLineLabel = document.getElementById("flat-line-label");
    elFlatLineText = document.getElementById("flat-line-text");
    elDeckKicker = document.getElementById("deck-kicker");
    elDeckSub = document.getElementById("deck-sub");
    elDeckBody = document.getElementById("deck-body");
    elBtnLens = document.getElementById("btn-lens");
    elBtnSweep = document.getElementById("btn-sweep");
    elBtnArchive = document.getElementById("btn-archive");
    elBtnGuide = document.getElementById("btn-guide");
    elBtnMute = document.getElementById("btn-mute");
    elBtnStart = document.getElementById("btn-start");
    elBtnTitleArchive = document.getElementById("btn-title-archive");
    elOvKicker = document.getElementById("ovation-kicker");
    elOvTitle = document.getElementById("ovation-title");
    elOvSubtitle = document.getElementById("ovation-subtitle");
    elOvResonance = document.getElementById("ov-resonance");
    elOvScore = document.getElementById("ov-score");
    elOvStatus = document.getElementById("ov-status");
    elOvTranscript = document.getElementById("ov-transcript");
    elArchiveList = document.getElementById("archive-list");
    constructor() {
      this.canvas = document.getElementById("scope-canvas");
      this.renderer = new OscilloscopeRenderer(this.canvas);
      this.audio = new StudioAudio(false);
      this.bindEvents();
      this.registerWindowHandle();
      void this.initAsync();
    }
    async initAsync() {
      try {
        await document.fonts.ready;
      } catch {
      }
      this.saveData = await loadLabSave();
      this.audio.setMuted(this.saveData.muted);
      this.updateMuteButton();
      this.updateArchiveCountBadges();
      this.unsubscribeAutoSave = bindLabAutoSave(() => this.saveData);
      this.lastFrameMs = performance.now();
      this.loop(this.lastFrameMs);
    }
    currentRehearsal() {
      return REHEARSALS[this.rehearsalIndex % REHEARSALS.length];
    }
    currentExcerpt() {
      const reh = this.currentRehearsal();
      return reh.excerpts[Math.min(this.excerptIndex, reh.excerpts.length - 1)];
    }
    bindEvents() {
      window.addEventListener("resize", () => this.renderer.resize());
      window.addEventListener("beforeunload", () => {
        this.unsubscribeAutoSave?.();
      });
      this.elBtnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("chime");
        this.startRehearsal(0);
      });
      this.elBtnTitleArchive.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.openArchiveModal();
      });
      this.elBtnArchive.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.openArchiveModal();
      });
      document.getElementById("btn-ov-archive").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.openArchiveModal();
      });
      document.getElementById("btn-close-archive").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.elArchiveOverlay.classList.add("hidden");
      });
      this.elBtnGuide.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.elGuideOverlay.classList.remove("hidden");
      });
      document.getElementById("btn-close-guide").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.elGuideOverlay.classList.add("hidden");
      });
      this.elBtnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        this.updateMuteButton();
        void persistLabSave(this.saveData);
      });
      this.elBtnLens.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.toggleLens();
      });
      this.elBtnSweep.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.performAcousticSweep(0);
      });
      this.elStaticBanner.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.performAcousticSweep(0);
      });
      document.getElementById("btn-next-rehearsal").addEventListener("click", () => {
        this.audio.playSfx("chime");
        const nextIdx = (this.rehearsalIndex + 1) % REHEARSALS.length;
        this.startRehearsal(nextIdx);
      });
      document.getElementById("btn-replay-rehearsal").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.startRehearsal(this.rehearsalIndex);
      });
      window.addEventListener("pointerdown", (e) => {
        this.pointerX = e.clientX / Math.max(1, window.innerWidth);
        this.pointerY = e.clientY / Math.max(1, window.innerHeight);
        if (this.screen === "playing") {
          this.swipeDown = true;
          this.swipeStartX = e.clientX;
          this.swipeStartY = e.clientY;
        }
      });
      window.addEventListener("pointermove", (e) => {
        this.pointerX = e.clientX / Math.max(1, window.innerWidth);
        this.pointerY = e.clientY / Math.max(1, window.innerHeight);
        if (this.swipeDown && this.screen === "playing" && this.staticActive) {
          const dx = Math.abs(e.clientX - this.swipeStartX);
          const dy = Math.abs(e.clientY - this.swipeStartY);
          if (dx > 64 && dx > dy * 1.15) {
            this.swipeDown = false;
            const startNorm = Math.min(this.swipeStartX, e.clientX) / Math.max(1, window.innerWidth);
            this.performAcousticSweep(startNorm);
          }
        }
      });
      window.addEventListener("pointerup", () => {
        this.swipeDown = false;
      });
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("chime");
          this.startRehearsal(0);
          return;
        }
        if (this.screen !== "playing") return;
        const key = e.key.toLowerCase();
        if (key === "l") {
          this.toggleLens();
        } else if (key === " ") {
          e.preventDefault();
          this.performAcousticSweep(0);
        } else if (key === "m") {
          const muted = this.audio.toggleMute();
          this.saveData.muted = muted;
          this.updateMuteButton();
          void persistLabSave(this.saveData);
        } else if (this.step === "highlight_classify" && ["1", "2", "3", "4", "5"].includes(key)) {
          const idx = Number(key) - 1;
          if (SCHEME_ORDER[idx]) {
            this.handleSchemeSelection(SCHEME_ORDER[idx]);
          }
        } else if (this.step === "revise" && ["1", "2", "3"].includes(key)) {
          const idx = Number(key) - 1;
          const ex = this.currentExcerpt();
          const orderOffset = (this.rehearsalIndex + this.excerptIndex) % ex.revisions.length;
          const rotated = [...ex.revisions.slice(orderOffset), ...ex.revisions.slice(0, orderOffset)];
          const rev = rotated[idx];
          if (rev) {
            this.handleRevisionChoice(rev);
          }
        } else if (this.step === "resolved" && e.key === "Enter") {
          this.advanceExcerpt();
        }
      });
    }
    startRehearsal(index = 0) {
      this.rehearsalIndex = (index % REHEARSALS.length + REHEARSALS.length) % REHEARSALS.length;
      this.excerptIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.lives = 3;
      this.resonance = 46;
      this.tunedLines = [];
      this.screen = "playing";
      this.elTitleOverlay.classList.add("hidden");
      this.elOvationOverlay.classList.add("hidden");
      this.elArchiveOverlay.classList.add("hidden");
      this.elTopBar.classList.remove("hidden");
      this.elStageRow.classList.remove("hidden");
      this.elConsoleDeck.classList.remove("hidden");
      this.loadExcerpt(0);
      this.renderer.triggerRipple("#f5c542", 18);
    }
    loadExcerpt(idx) {
      this.excerptIndex = idx;
      this.step = "highlight_classify";
      this.selectedSegmentIds.clear();
      this.harmonyTarget = 0.25;
      this.staticActive = false;
      this.lastFeedback = "";
      const excerpt = this.currentExcerpt();
      this.staticScheduled = excerpt.staticEligible;
      this.staticTimer = excerpt.staticEligible ? 3.2 : 0;
      this.renderHud();
    }
    toggleLens() {
      this.lensActive = !this.lensActive;
      this.audio.playSfx("lens");
      this.elBtnLens.classList.toggle("active", this.lensActive);
      this.showToast(
        this.lensActive ? `ORATOR LENS ON \u2014 ${SCHEMES[this.currentExcerpt().scheme].lensSummary}` : "ORATOR LENS OFF"
      );
      this.renderTranscript();
    }
    triggerJargonStatic() {
      if (this.staticActive || this.screen !== "playing" || this.step === "resolved") return;
      this.staticActive = true;
      this.audio.playSfx("static");
      this.showToast("JARGON STATIC DETECTED \u2014 SWIPE ACROSS OR TAP SWEEP!");
      this.renderHud();
    }
    performAcousticSweep(startNormX = 0) {
      this.renderer.triggerSweep(startNormX);
      this.audio.playSfx("sweep");
      if (this.staticActive) {
        this.staticActive = false;
        this.resonance = Math.min(100, this.resonance + 5);
        this.score += 75;
        this.showToast("ACOUSTIC SWEEP CLEAR! +5% CLARITY BONUS");
        this.renderHud();
      } else {
        this.showToast("ACOUSTIC SWEEP \u2014 SIGNAL CLEAN");
      }
    }
    handleSegmentClick(segId) {
      this.audio.unlockAndStartBgm();
      if (this.step !== "highlight_classify") return;
      if (this.staticActive) {
        this.showToast("CLEAR JARGON STATIC FIRST (SWIPE OR TAP SWEEP)");
        this.audio.playSfx("error");
        return;
      }
      if (this.selectedSegmentIds.has(segId)) {
        this.selectedSegmentIds.delete(segId);
        this.audio.playSfx("click", 0.92);
      } else {
        this.selectedSegmentIds.add(segId);
        this.audio.playSfx("click", 1.08);
      }
      this.renderTranscript();
    }
    handleSchemeSelection(scheme) {
      this.audio.unlockAndStartBgm();
      if (this.step !== "highlight_classify") return;
      if (this.staticActive) {
        this.showToast("SWEEP AWAY JARGON STATIC BEFORE TUNING!");
        this.audio.playSfx("error");
        return;
      }
      const excerpt = this.currentExcerpt();
      const targetIds = excerpt.segments.filter((s) => s.isTarget).map((s) => s.id);
      const hasSomeTarget = targetIds.some((id) => this.selectedSegmentIds.has(id));
      if (scheme === excerpt.scheme) {
        const exactHighlight = targetIds.length === this.selectedSegmentIds.size && targetIds.every((id) => this.selectedSegmentIds.has(id));
        this.selectedSegmentIds = new Set(targetIds);
        const bonusRes = exactHighlight ? 11 : hasSomeTarget ? 8 : 6;
        const bonusScore = exactHighlight ? 220 : hasSomeTarget ? 160 : 120;
        this.streak += 1;
        this.score += bonusScore + this.streak * 20;
        this.resonance = Math.min(100, this.resonance + bonusRes);
        this.harmonyTarget = 0.62;
        this.step = "revise";
        this.audio.playSfx("chime");
        this.renderer.triggerRipple(SCHEMES[scheme].color, 22);
        this.showToast(
          exactHighlight ? `EXACT PATTERN + ${SCHEMES[scheme].name.toUpperCase()} LOCKED! +${bonusRes}%` : `${SCHEMES[scheme].name.toUpperCase()} IDENTIFIED! +${bonusRes}%`
        );
        this.renderHud();
      } else {
        this.streak = 0;
        this.resonance = Math.max(12, this.resonance - 5);
        this.audio.playSfx("error");
        this.showToast(`NOT ${SCHEMES[scheme].name.toUpperCase()} \u2014 USE ORATOR LENS FOR A STRUCTURAL CLUE`);
        this.renderHud();
      }
    }
    handleRevisionChoice(rev) {
      this.audio.unlockAndStartBgm();
      if (this.step !== "revise") return;
      if (this.staticActive) {
        this.showToast("SWEEP AWAY JARGON STATIC FIRST!");
        this.audio.playSfx("error");
        return;
      }
      const excerpt = this.currentExcerpt();
      this.resonance = Math.max(10, Math.min(100, this.resonance + rev.resonanceDelta));
      this.lastFeedback = rev.feedback;
      if (rev.quality === "peak") {
        this.streak += 1;
        this.score += 320 + this.streak * 35;
        this.harmonyTarget = 1;
        this.audio.playSfx("ripple");
        this.renderer.triggerRipple("#f5c542", 36);
        this.showToast(`HARMONIC RIPPLE! +${rev.resonanceDelta}% AUDIENCE RESONANCE`);
      } else if (rev.quality === "weak") {
        this.score += 110;
        this.harmonyTarget = 0.68;
        this.audio.playSfx("chime", 0.88);
        this.renderer.triggerRipple("#5ce1e6", 14);
        this.showToast(`MODEST LIFT (+${rev.resonanceDelta}%) \u2014 STRONGER SYMMETRY AVAILABLE`);
      } else {
        this.streak = 0;
        this.harmonyTarget = 0.22;
        this.audio.playSfx("error");
        this.showToast(`WAVEFORM FLATTENED (${rev.resonanceDelta}%) \u2014 AVOID JARGON`);
      }
      const fullLine = `${excerpt.segments.map((s) => s.text).join(" ")} ${rev.text}`;
      this.tunedLines.push(fullLine);
      this.lastChosenRevision = rev.text;
      this.step = "resolved";
      this.renderHud();
    }
    advanceExcerpt() {
      this.audio.playSfx("click");
      const reh = this.currentRehearsal();
      if (this.excerptIndex + 1 < reh.excerpts.length) {
        this.loadExcerpt(this.excerptIndex + 1);
      } else {
        this.finishRehearsal();
      }
    }
    finishRehearsal() {
      const reh = this.currentRehearsal();
      const isOvation = this.resonance >= 80;
      this.screen = "ovation";
      this.staticActive = false;
      this.harmonyTarget = isOvation ? 1 : 0.72;
      if (isOvation) {
        this.audio.playSfx("ovation");
        this.renderer.spawnOvationBurst();
        this.renderer.triggerRipple("#f5c542", 44);
      } else {
        this.audio.playSfx("chime");
      }
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      this.saveData.bestResonance = Math.max(this.saveData.bestResonance, Math.round(this.resonance));
      if (!this.saveData.completedRehearsalIds.includes(reh.id)) {
        this.saveData.completedRehearsalIds.push(reh.id);
      }
      if (isOvation) {
        const entry = {
          id: `${reh.id}-${Date.now()}`,
          rehearsalId: reh.id,
          title: reh.title,
          venue: reh.venue,
          resonance: Math.round(this.resonance),
          score: this.score,
          devices: reh.excerpts.map((e) => e.scheme),
          transcriptLines: [...this.tunedLines],
          archivedAt: Date.now()
        };
        this.saveData.masterclasses.unshift(entry);
        this.saveData.masterclasses = this.saveData.masterclasses.slice(0, 16);
      }
      this.updateArchiveCountBadges();
      void persistLabSave(this.saveData);
      this.elOvKicker.textContent = isOvation ? `PEAK ZONE ACHIEVED \u2014 STANDING OVATION AT ${reh.venue.toUpperCase()}` : `BROADCAST COMPLETE \u2014 ${reh.venue.toUpperCase()}`;
      this.elOvTitle.textContent = isOvation ? "MASTERCLASS ARCHIVED" : "SOLID REHEARSAL TAKE";
      this.elOvSubtitle.textContent = isOvation ? "The stadium audience rises to its feet as your golden symmetry waves echo through the hall." : "Reach 80%+ Audience Resonance to trigger a Standing Ovation and archive this transcript as a Masterclass.";
      this.elOvResonance.textContent = `${Math.round(this.resonance)}%`;
      this.elOvScore.textContent = this.score.toLocaleString();
      this.elOvStatus.textContent = isOvation ? "MASTERCLASS" : "GOOD TAKE";
      this.elOvTranscript.innerHTML = "";
      const previewCard = document.createElement("div");
      previewCard.className = "archive-item";
      previewCard.innerHTML = `
      <div class="archive-item-head">
        <span class="archive-item-title">${reh.title}</span>
        <span class="archive-item-meta">${reh.excerpts.map((e) => SCHEMES[e.scheme].shortLabel).join(" \u2022 ")}</span>
      </div>
      <div class="archive-lines">
        ${this.tunedLines.map((line) => `<p>\u201C${line}\u201D</p>`).join("")}
      </div>
    `;
      this.elOvTranscript.appendChild(previewCard);
      this.elOvationOverlay.classList.remove("hidden");
    }
    openArchiveModal() {
      this.elArchiveList.innerHTML = "";
      if (this.saveData.masterclasses.length === 0) {
        const empty = document.createElement("div");
        empty.className = "archive-item";
        empty.innerHTML = `
        <div class="archive-item-title">No Masterclasses Archived Yet</div>
        <div class="archive-lines"><p>Finish any rehearsal at 80%+ Audience Resonance to earn a Standing Ovation and archive your tuned speech here.</p></div>
      `;
        this.elArchiveList.appendChild(empty);
      } else {
        for (const mc of this.saveData.masterclasses) {
          const item = document.createElement("div");
          item.className = "archive-item";
          const tags = mc.devices.map((d) => SCHEMES[d]?.shortLabel ?? d).join(" \u2022 ");
          item.innerHTML = `
          <div class="archive-item-head">
            <span class="archive-item-title">${mc.title} (${mc.venue})</span>
            <span class="archive-item-meta">${mc.resonance}% RESONANCE \u2022 ${mc.score.toLocaleString()} PTS</span>
          </div>
          <div style="font-family: var(--font-mono); font-size: 10px; color: var(--gold); margin-bottom: 6px;">${tags}</div>
          <div class="archive-lines">
            ${mc.transcriptLines.map((l) => `<p>\u201C${l}\u201D</p>`).join("")}
          </div>
        `;
          this.elArchiveList.appendChild(item);
        }
      }
      this.elArchiveOverlay.classList.remove("hidden");
    }
    updateArchiveCountBadges() {
      const count = this.saveData.masterclasses.length;
      this.elBtnTitleArchive.textContent = `MASTERCLASS ARCHIVE (${count})`;
      this.elBtnArchive.textContent = `\u2605 ARCHIVE (${count})`;
    }
    updateMuteButton() {
      this.elBtnMute.textContent = this.audio.isMuted() ? "\u266A OFF" : "\u266A ON";
    }
    showToast(msg) {
      this.elToastBanner.textContent = msg;
      this.elToastBanner.classList.remove("hidden");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.elToastBanner.classList.add("hidden");
      }, 2800);
    }
    renderHud() {
      const reh = this.currentRehearsal();
      const excerpt = this.currentExcerpt();
      this.elRehearsalTitle.textContent = reh.title;
      this.elExcerptBadge.textContent = `EXCERPT ${this.excerptIndex + 1}/${reh.excerpts.length}`;
      this.elScoreVal.textContent = this.score.toLocaleString();
      this.elStreakVal.textContent = String(this.streak);
      const resPct = Math.round(this.resonance);
      this.elVuFill.style.height = `${resPct}%`;
      this.elVuValue.textContent = `${resPct}%`;
      this.elOnAirPill.classList.toggle("static-alert", this.staticActive);
      this.elOnAirText.textContent = this.staticActive ? "STATIC" : "ON AIR";
      this.elStaticBanner.classList.toggle("hidden", !this.staticActive);
      this.elBtnSweep.classList.toggle("sweep-urgent", this.staticActive);
      this.elBtnLens.classList.toggle("active", this.lensActive);
      this.elTranscriptKicker.textContent = `${excerpt.speakerRole.toUpperCase()} \u2014 ${excerpt.contextLabel.toUpperCase()}`;
      if (this.step === "highlight_classify") {
        this.elStepInstruction.textContent = "1. Highlight the rhetorical pattern  2. Press its Scheme Pad";
      } else if (this.step === "revise") {
        this.elStepInstruction.textContent = `Swap the flat line for a ${SCHEMES[excerpt.scheme].name} revision`;
      } else {
        this.elStepInstruction.textContent = "Harmonic wave locked \u2014 ready for next movement";
      }
      this.renderTranscript();
      this.renderDeck();
    }
    renderTranscript() {
      const excerpt = this.currentExcerpt();
      this.elTranscriptBox.innerHTML = "";
      for (const seg of excerpt.segments) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "seg-btn";
        const isScrambled = this.staticActive && Boolean(seg.scrambleText);
        const isSelected = this.selectedSegmentIds.has(seg.id);
        if (isScrambled) {
          btn.classList.add("scrambled");
          btn.textContent = seg.scrambleText;
        } else {
          const textSpan = document.createElement("span");
          textSpan.textContent = seg.text;
          btn.appendChild(textSpan);
          if (this.step === "highlight_classify" && isSelected) {
            btn.classList.add("selected");
          } else if (this.step !== "highlight_classify" && seg.isTarget) {
            btn.classList.add("locked-correct");
          }
          if (this.lensActive && seg.lensTag) {
            const tag = document.createElement("span");
            tag.className = "lens-tag";
            tag.textContent = seg.lensTag;
            btn.appendChild(tag);
          }
        }
        btn.addEventListener("click", () => this.handleSegmentClick(seg.id));
        this.elTranscriptBox.appendChild(btn);
      }
      if (this.step === "revise") {
        this.elFlatLineBox.classList.remove("hidden", "upgraded");
        this.elFlatLineLabel.textContent = "FLAT LINE (JAGGED WAVEFORM) \u2014 CHOOSE A REVISION";
        this.elFlatLineText.textContent = `\u201C${excerpt.flatLine}\u201D`;
      } else if (this.step === "resolved") {
        const chosenLine = this.lastChosenRevision || this.tunedLines[this.tunedLines.length - 1] || "";
        this.elFlatLineBox.classList.remove("hidden");
        this.elFlatLineBox.classList.add("upgraded");
        this.elFlatLineLabel.textContent = `UPGRADED CADENCE \u2014 ${SCHEMES[excerpt.scheme].name.toUpperCase()}`;
        this.elFlatLineText.textContent = `\u201C${chosenLine}\u201D`;
      } else {
        this.elFlatLineBox.classList.add("hidden");
      }
    }
    renderDeck() {
      const excerpt = this.currentExcerpt();
      this.elDeckBody.innerHTML = "";
      if (this.step === "highlight_classify") {
        this.elDeckKicker.textContent = "RHETORICAL SCHEME PADS";
        this.elDeckSub.textContent = "Keys 1\u20135 or Tap";
        const grid = document.createElement("div");
        grid.className = "scheme-grid";
        SCHEME_ORDER.forEach((schemeId, idx) => {
          const meta = SCHEMES[schemeId];
          const pad = document.createElement("button");
          pad.type = "button";
          pad.className = "scheme-pad";
          pad.innerHTML = `
          <span class="pad-name" style="color:${meta.accent}">${idx + 1}. ${meta.shortLabel}</span>
          <span class="pad-cue">${meta.cue}</span>
        `;
          pad.addEventListener("click", () => this.handleSchemeSelection(schemeId));
          grid.appendChild(pad);
        });
        this.elDeckBody.appendChild(grid);
      } else if (this.step === "revise") {
        this.elDeckKicker.textContent = "RHYTHMIC REVISION FADER";
        this.elDeckSub.textContent = "Pick the strongest cadence (Keys 1\u20133)";
        const list = document.createElement("div");
        list.className = "revision-list";
        const orderOffset = (this.rehearsalIndex + this.excerptIndex) % excerpt.revisions.length;
        const rotated = [
          ...excerpt.revisions.slice(orderOffset),
          ...excerpt.revisions.slice(0, orderOffset)
        ];
        rotated.forEach((rev, i) => {
          const card = document.createElement("button");
          card.type = "button";
          card.className = "revision-card";
          card.textContent = `${i + 1}. \u201C${rev.text}\u201D`;
          card.addEventListener("click", () => this.handleRevisionChoice(rev));
          list.appendChild(card);
        });
        this.elDeckBody.appendChild(list);
      } else {
        this.elDeckKicker.textContent = "HARMONIC ANALYSIS";
        this.elDeckSub.textContent = SCHEMES[excerpt.scheme].name;
        const box = document.createElement("div");
        box.className = "resolved-box";
        const p1 = document.createElement("p");
        p1.className = "feedback-copy";
        p1.textContent = this.lastFeedback;
        const p2 = document.createElement("p");
        p2.className = "feedback-copy";
        p2.style.color = "#ffe38a";
        p2.textContent = excerpt.peakSummary;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "primary-cta";
        const isLast = this.excerptIndex + 1 >= this.currentRehearsal().excerpts.length;
        btn.textContent = isLast ? "COMPLETE BROADCAST" : "NEXT EXCERPT \u2192";
        btn.addEventListener("click", () => this.advanceExcerpt());
        box.append(p1, p2, btn);
        this.elDeckBody.appendChild(box);
      }
    }
    pollGamepad(dt) {
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
        return;
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = pads?.[0];
      if (!gp) return;
      const pressed = (idx) => Boolean(gp.buttons[idx]?.pressed);
      if (this.screen === "title" && (pressed(0) || pressed(9))) {
        this.gamepadCooldown = 0.35;
        this.audio.unlockAndStartBgm();
        this.startRehearsal(0);
      } else if (this.screen === "playing") {
        if (pressed(2)) {
          this.gamepadCooldown = 0.3;
          this.toggleLens();
        } else if (pressed(1) || pressed(5)) {
          this.gamepadCooldown = 0.3;
          this.performAcousticSweep(0);
        } else if (pressed(0) && this.step === "resolved") {
          this.gamepadCooldown = 0.35;
          this.advanceExcerpt();
        }
      }
    }
    tick(dt) {
      if (this.paused) return;
      this.pollGamepad(dt);
      if (this.screen === "playing") {
        if (this.staticScheduled && !this.staticActive && this.step !== "resolved") {
          this.staticTimer -= dt;
          if (this.staticTimer <= 0) {
            this.staticScheduled = false;
            this.triggerJargonStatic();
          }
        }
        if (this.staticActive) {
          this.resonance = Math.max(10, this.resonance - dt * 1.4);
          const resPct = Math.round(this.resonance);
          this.elVuFill.style.height = `${resPct}%`;
          this.elVuValue.textContent = `${resPct}%`;
        }
      }
      const excerpt = this.currentExcerpt();
      this.renderer.step(dt, {
        resonance: this.screen === "title" ? 76 : this.resonance,
        harmonyTarget: this.screen === "title" ? 0.88 : this.harmonyTarget,
        scheme: this.screen === "title" ? "chiasmus" : excerpt.scheme,
        staticActive: this.staticActive,
        lensActive: this.lensActive,
        ovationActive: this.screen === "ovation" && this.resonance >= 80,
        pointerX: this.pointerX,
        pointerY: this.pointerY
      });
    }
    renderFrame() {
      const excerpt = this.currentExcerpt();
      this.renderer.render({
        resonance: this.screen === "title" ? 76 : this.resonance,
        harmonyTarget: this.screen === "title" ? 0.88 : this.harmonyTarget,
        scheme: this.screen === "title" ? "chiasmus" : excerpt.scheme,
        staticActive: this.staticActive,
        lensActive: this.lensActive,
        ovationActive: this.screen === "ovation" && this.resonance >= 80,
        pointerX: this.pointerX,
        pointerY: this.pointerY
      });
    }
    loop = (nowMs) => {
      const dt = Math.min(0.05, Math.max(0, (nowMs - this.lastFrameMs) / 1e3));
      this.lastFrameMs = nowMs;
      this.tick(dt);
      this.renderFrame();
      this.rafId = requestAnimationFrame(this.loop);
    };
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        resonance: Math.round(this.resonance),
        rehearsalIndex: this.rehearsalIndex,
        excerptIndex: this.excerptIndex,
        step: this.step,
        staticActive: this.staticActive,
        lensActive: this.lensActive,
        masterclassCount: this.saveData.masterclasses.length,
        player: {
          x: Math.round(this.pointerX * 1e3) / 1e3,
          y: Math.round(this.pointerY * 1e3) / 1e3,
          resonance: Math.round(this.resonance),
          streak: this.streak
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
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.tick(stepDt);
          }
          self.renderFrame();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startRehearsal(index = 0) {
          self.startRehearsal(index);
        },
        triggerStaticForTest() {
          self.triggerJargonStatic();
        }
      };
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.unsubscribeAutoSave?.();
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new CadenceWaveLab();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2RhdGEvcmVoZWFyc2Fscy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvb3NjaWxsb3Njb3BlLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3N0b3JhZ2UudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImltcG9ydCB0eXBlIHsgUmVoZWFyc2FsLCBSaGV0b3JpY2FsU2NoZW1lLCBTY2hlbWVNZXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU0NIRU1FUzogUmVjb3JkPFJoZXRvcmljYWxTY2hlbWUsIFNjaGVtZU1ldGE+ID0ge1xuICBhbmFwaG9yYToge1xuICAgIGlkOiAnYW5hcGhvcmEnLFxuICAgIG5hbWU6ICdBbmFwaG9yYScsXG4gICAgc2hvcnRMYWJlbDogJ0FOQVBIT1JBJyxcbiAgICBjdWU6ICdSZXBlYXRlZCBvcGVuaW5ncycsXG4gICAgY29sb3I6ICcjZjVjNTQyJyxcbiAgICBhY2NlbnQ6ICcjZmZlMzhhJyxcbiAgICBsZW5zU3VtbWFyeTogJ0lkZW50aWNhbCBvcGVuaW5nIHBocmFzZSBhbmNob3JzIHJoeXRobWljIG1vbWVudHVtJyxcbiAgfSxcbiAgYW50aXRoZXNpczoge1xuICAgIGlkOiAnYW50aXRoZXNpcycsXG4gICAgbmFtZTogJ0FudGl0aGVzaXMnLFxuICAgIHNob3J0TGFiZWw6ICdBTlRJVEhFU0lTJyxcbiAgICBjdWU6ICdTaGFycCBjb250cmFzdCcsXG4gICAgY29sb3I6ICcjNWNlMWU2JyxcbiAgICBhY2NlbnQ6ICcjYjRmOGZjJyxcbiAgICBsZW5zU3VtbWFyeTogJ09wcG9zaW5nIGlkZWFzIHBsYWNlZCBpbiBiYWxhbmNlZCBncmFtbWF0aWNhbCB0ZW5zaW9uJyxcbiAgfSxcbiAgcGFyYWxsZWxpc206IHtcbiAgICBpZDogJ3BhcmFsbGVsaXNtJyxcbiAgICBuYW1lOiAnUGFyYWxsZWxpc20nLFxuICAgIHNob3J0TGFiZWw6ICdQQVJBTExFTElTTScsXG4gICAgY3VlOiAnQmFsYW5jZWQgc3RydWN0dXJlJyxcbiAgICBjb2xvcjogJyNhNzhiZmEnLFxuICAgIGFjY2VudDogJyNkZGQ2ZmUnLFxuICAgIGxlbnNTdW1tYXJ5OiAnTWF0Y2hpbmcgZ3JhbW1hdGljYWwgY2FkZW5jZSBhbGlnbnMgY29uc2VjdXRpdmUgY2xhdXNlcycsXG4gIH0sXG4gIGNoaWFzbXVzOiB7XG4gICAgaWQ6ICdjaGlhc211cycsXG4gICAgbmFtZTogJ0NoaWFzbXVzJyxcbiAgICBzaG9ydExhYmVsOiAnQ0hJQVNNVVMnLFxuICAgIGN1ZTogJ01pcnJvcmVkIHJldmVyc2FsJyxcbiAgICBjb2xvcjogJyNmYjkyM2MnLFxuICAgIGFjY2VudDogJyNmZWQ3YWEnLFxuICAgIGxlbnNTdW1tYXJ5OiAnQUIgLT4gQkEgaW52ZXJ0ZWQgbWlycm9yIGxvY2tzIGFuIHVuZm9yZ2V0dGFibGUgc3ltbWV0cnknLFxuICB9LFxuICByaGV0b3JpY2FsX3F1ZXN0aW9uOiB7XG4gICAgaWQ6ICdyaGV0b3JpY2FsX3F1ZXN0aW9uJyxcbiAgICBuYW1lOiAnUmhldG9yaWNhbCBRdWVzdGlvbicsXG4gICAgc2hvcnRMYWJlbDogJ1JIRVRPUklDQUwgUS4nLFxuICAgIGN1ZTogJ1BlcnN1YXNpdmUgaW5xdWlyeScsXG4gICAgY29sb3I6ICcjNGFkZTgwJyxcbiAgICBhY2NlbnQ6ICcjYmJmN2QwJyxcbiAgICBsZW5zU3VtbWFyeTogJ1VuYW5zd2VyZWQgcXVlc3Rpb24gaW52aXRlcyB0aGUgYXVkaWVuY2UgdG8gc3VwcGx5IHRoZSB2ZXJkaWN0JyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBTQ0hFTUVfT1JERVI6IFJoZXRvcmljYWxTY2hlbWVbXSA9IFtcbiAgJ2FuYXBob3JhJyxcbiAgJ2FudGl0aGVzaXMnLFxuICAncGFyYWxsZWxpc20nLFxuICAnY2hpYXNtdXMnLFxuICAncmhldG9yaWNhbF9xdWVzdGlvbicsXG5dO1xuXG5leHBvcnQgY29uc3QgUkVIRUFSU0FMUzogUmVoZWFyc2FsW10gPSBbXG4gIHtcbiAgICBpZDogJ2NpdmljLXJlbmV3YWwnLFxuICAgIHRpdGxlOiAnQ2l2aWMgUmVuZXdhbCBLZXlub3RlJyxcbiAgICB2ZW51ZTogJ0dyYW5kIENpdmljIEhhbGwnLFxuICAgIHN1YnRpdGxlOiAnRm91bmRhdGlvbmFsIENhZGVuY2U6IEFuYXBob3JhLCBBbnRpdGhlc2lzICYgQ2hpYXNtdXMnLFxuICAgIGRpZmZpY3VsdHk6ICdJbnRybycsXG4gICAgZXhjZXJwdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaXZpYy0xJyxcbiAgICAgICAgc3BlYWtlclJvbGU6ICdLZXlub3RlIE9yYXRvcicsXG4gICAgICAgIGNvbnRleHRMYWJlbDogJ09wZW5pbmcgUGxlZGdlJyxcbiAgICAgICAgc2NoZW1lOiAnYW5hcGhvcmEnLFxuICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczEnLFxuICAgICAgICAgICAgdGV4dDogJ1dlIGJ1aWxkIGZvciB0aGUgbmVpZ2hib3JzIHdobyBzaGFyZSBvdXIgZGF3biwnLFxuICAgICAgICAgICAgaXNUYXJnZXQ6IHRydWUsXG4gICAgICAgICAgICBsZW5zVGFnOiAnT1BFTklORyBbMV0nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMicsXG4gICAgICAgICAgICB0ZXh0OiAnd2UgYnVpbGQgZm9yIHRoZSBzdHVkZW50cyB3aG8gaW5oZXJpdCBvdXIgd29yaywnLFxuICAgICAgICAgICAgaXNUYXJnZXQ6IHRydWUsXG4gICAgICAgICAgICBsZW5zVGFnOiAnT1BFTklORyBbMl0nLFxuICAgICAgICAgICAgc2NyYW1ibGVUZXh0OiAnW1NZTkVSR0laRV9QSVBFTElORV9FUlJdJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczMnLFxuICAgICAgICAgICAgdGV4dDogJ2FuZCB3ZSBidWlsZCBmb3IgYSBjaXR5IHRoYXQga2VlcHMgaXRzIHByb21pc2UuJyxcbiAgICAgICAgICAgIGlzVGFyZ2V0OiB0cnVlLFxuICAgICAgICAgICAgbGVuc1RhZzogJ09QRU5JTkcgWzNdJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBmbGF0TGluZTogJ091ciB0b3duIHNob3VsZCBmaXggcm9hZHMsIGltcHJvdmUgcGFya3MsIGFuZCBhbHNvIGtlZXAgbGlicmFyaWVzIG9wZW4gbGF0ZXIuJyxcbiAgICAgICAgcmV2aXNpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyMScsXG4gICAgICAgICAgICB0ZXh0OiAnTGV0IGV2ZXJ5IGJyaWRnZSBob2xkIGZpcm0sIGxldCBldmVyeSBwYXJrIGJsb29tIHdpZGUsIGFuZCBsZXQgZXZlcnkgbGlicmFyeSBzaGluZSBwYXN0IGR1c2suJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdwZWFrJyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnUmVwZWF0ZWQgXCJsZXQgZXZlcnlcIiBvcGVuaW5ncyBjcmVhdGUgYSBzdXJnaW5nIHRyaWFkaWMgY2FkZW5jZSB0aGF0IGxvY2tzIGF1ZGllbmNlIGF0dGVudGlvbi4nLFxuICAgICAgICAgICAgcmVzb25hbmNlRGVsdGE6IDIyLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyMicsXG4gICAgICAgICAgICB0ZXh0OiAnRml4aW5nIG91ciBicmlkZ2VzIGFuZCBwYXJrcyB3aGlsZSBrZWVwaW5nIGxpYnJhcmllcyBvcGVuIGlzIGFuIGltcG9ydGFudCBjaXZpYyBwcmlvcml0eS4nLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3dlYWsnLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdDbGVhcmVyIHBocmFzaW5nLCB5ZXQgaXQgbGFja3MgdGhlIHJlcGVhdGVkIG9wZW5pbmcgY2FkZW5jZSBuZWVkZWQgZm9yIGFuYXBob3JpYyBsaWZ0LicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogNixcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncjMnLFxuICAgICAgICAgICAgdGV4dDogJ011bmljaXBhbCBpbmZyYXN0cnVjdHVyZSBvcHRpbWl6YXRpb24gcmVxdWlyZXMgbXVsdGktZGVwYXJ0bWVudGFsIGFsaWdubWVudCBhY3Jvc3MgcHVibGljIGFtZW5pdGllcy4nLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2ZsYXQnLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdEZW5zZSBidXJlYXVjcmF0aWMgamFyZ29uIGZsYXR0ZW5zIHRoZSB3YXZlZm9ybSBhbmQgZGlzY29ubmVjdHMgdGhlIGF1ZGl0b3JpdW0uJyxcbiAgICAgICAgICAgIHJlc29uYW5jZURlbHRhOiAtNixcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBwZWFrU3VtbWFyeTogJ1RyaWFkaWMgYW5hcGhvcmEgKFwid2UgYnVpbGQgZm9yLi4uXCIgLyBcImxldCBldmVyeS4uLlwiKSBidWlsZHMgcmh5dGhtaWMgaW5ldml0YWJpbGl0eS4nLFxuICAgICAgICBzdGF0aWNFbGlnaWJsZTogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NpdmljLTInLFxuICAgICAgICBzcGVha2VyUm9sZTogJ0tleW5vdGUgT3JhdG9yJyxcbiAgICAgICAgY29udGV4dExhYmVsOiAnVHVybmluZyBQb2ludCcsXG4gICAgICAgIHNjaGVtZTogJ2FudGl0aGVzaXMnLFxuICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczEnLFxuICAgICAgICAgICAgdGV4dDogJ1RydWUgc3Rld2FyZHNoaXAgaXMgbWVhc3VyZWQnLFxuICAgICAgICAgICAgaXNUYXJnZXQ6IGZhbHNlLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMicsXG4gICAgICAgICAgICB0ZXh0OiAnbm90IGJ5IHRoZSBoZWlnaHQgb2Ygb3VyIHRvd2VycywnLFxuICAgICAgICAgICAgaXNUYXJnZXQ6IHRydWUsXG4gICAgICAgICAgICBsZW5zVGFnOiAnQ09OVFJBU1QgW1x1MjIxMl0nLFxuICAgICAgICAgICAgc2NyYW1ibGVUZXh0OiAnW1ZFUlRJQ0FMX0tQSV9TVEFUSUNdJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczMnLFxuICAgICAgICAgICAgdGV4dDogJ2J1dCBieSB0aGUgc3RyZW5ndGggb2Ygb3VyIGZvdW5kYXRpb25zLicsXG4gICAgICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgICAgIGxlbnNUYWc6ICdDT05UUkFTVCBbK10nLFxuICAgICAgICAgICAgc2NyYW1ibGVUZXh0OiAnW0JBU0VMSU5FX05PSVNFXzQwNF0nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGZsYXRMaW5lOiAnV2Ugc2hvdWxkIGNhcmUgbW9yZSBhYm91dCBoZWxwaW5nIHJlZ3VsYXIgcGVvcGxlIHRoYW4gYWJvdXQgc2hvd2luZyBvZmYgYmlnIHByb2plY3RzLicsXG4gICAgICAgIHJldmlzaW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncjEnLFxuICAgICAgICAgICAgdGV4dDogJ0Nob29zZSBxdWlldCBlbmR1cmFuY2Ugb3ZlciBsb3VkIGFwcGxhdXNlOyBjaG9vc2UgbGFzdGluZyBzaGVsdGVyIG92ZXIgZmxlZXRpbmcgc3BlY3RhY2xlLicsXG4gICAgICAgICAgICBxdWFsaXR5OiAncGVhaycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0NyaXNwIG9wcG9zaW5nIHBhaXJzIChcInF1aWV0IGVuZHVyYW5jZSAvIGxvdWQgYXBwbGF1c2VcIikgY2FydmUgc2hhcnAgc3ltbWV0cnkgaW50byB0aGUgd2F2ZS4nLFxuICAgICAgICAgICAgcmVzb25hbmNlRGVsdGE6IDIyLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyMicsXG4gICAgICAgICAgICB0ZXh0OiAnSGVscGluZyBvcmRpbmFyeSByZXNpZGVudHMgbWF0dGVycyBtdWNoIG1vcmUgdG8gb3VyIGZ1dHVyZSB0aGFuIGZsYXNoeSBhbm5vdW5jZW1lbnRzLicsXG4gICAgICAgICAgICBxdWFsaXR5OiAnd2VhaycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1NpbmNlcmUgY29udHJhc3QgaW4gbWVhbmluZywgYnV0IHRoZSBzZW50ZW5jZSBzdHJ1Y3R1cmUgaXMgdW5ldmVuIGFuZCBwcm9zYWljLicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogNyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncjMnLFxuICAgICAgICAgICAgdGV4dDogJ1N0YWtlaG9sZGVyLWNlbnRyaWMgc2VydmljZSBkZWxpdmVyeSBvdXRwZXJmb3JtcyBoaWdoLXZpc2liaWxpdHkgYnJhbmRpbmcgaW5pdGlhdGl2ZXMuJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdmbGF0JyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnQWJzdHJhY3QgY29ycG9yYXRlIGxhbmd1YWdlIGRyYWlucyBlbW90aW9uYWwgY29udHJhc3QgYW5kIHNwaWtlcyBkaXNzb25hbmNlLicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogLTcsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgcGVha1N1bW1hcnk6ICdCYWxhbmNlZCBhbnRpdGhlc2lzIHNoYXJwZW5zIG1vcmFsIGNsYXJpdHkgYnkgcGFpcmluZyBvcHBvc2luZyBwb2xlcy4nLFxuICAgICAgICBzdGF0aWNFbGlnaWJsZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2l2aWMtMycsXG4gICAgICAgIHNwZWFrZXJSb2xlOiAnS2V5bm90ZSBPcmF0b3InLFxuICAgICAgICBjb250ZXh0TGFiZWw6ICdDbG9zaW5nIE1heGltJyxcbiAgICAgICAgc2NoZW1lOiAnY2hpYXNtdXMnLFxuICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczEnLFxuICAgICAgICAgICAgdGV4dDogJ1RvbmlnaHQgd2UgcmVtZW1iZXIgYSBzaW1wbGUgY2l2aWMgbGF3OicsXG4gICAgICAgICAgICBpc1RhcmdldDogZmFsc2UsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyJyxcbiAgICAgICAgICAgIHRleHQ6ICdhIGNpdHkgc2hhcGVzIGl0cyBjaXRpemVucywnLFxuICAgICAgICAgICAgaXNUYXJnZXQ6IHRydWUsXG4gICAgICAgICAgICBsZW5zVGFnOiAnTUlSUk9SIFtBIFx1MjE5MiBCXScsXG4gICAgICAgICAgICBzY3JhbWJsZVRleHQ6ICdbTUVUUk9fTU9EQUxJVFlfRVJSXScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MzJyxcbiAgICAgICAgICAgIHRleHQ6ICdhbmQgY2l0aXplbnMgcmVzaGFwZSB0aGVpciBjaXR5LicsXG4gICAgICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgICAgIGxlbnNUYWc6ICdNSVJST1IgW0IgXHUyMTkyIEFdJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBmbGF0TGluZTogJ0lmIHBlb3BsZSBwYXJ0aWNpcGF0ZSBtb3JlIGluIGxvY2FsIGFmZmFpcnMsIHRoZW4gdGhlIG5laWdoYm9yaG9vZCBiZWNvbWVzIGJldHRlciBmb3IgZXZlcnlvbmUuJyxcbiAgICAgICAgcmV2aXNpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyMScsXG4gICAgICAgICAgICB0ZXh0OiAnRG8gbm90IHdhaXQgZm9yIGhvcGUgdG8gc3VtbW9uIGFjdGlvbjsgc3VtbW9uIGFjdGlvbiB0byBhd2FrZW4gaG9wZS4nLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3BlYWsnLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdNaXJyb3JlZCBBQi1CQSByZXZlcnNhbCAoXCJob3BlIC0+IGFjdGlvbiAvIGFjdGlvbiAtPiBob3BlXCIpIHJpbmdzIGxpa2UgYSBnb2xkZW4gdHVuaW5nIGZvcmsuJyxcbiAgICAgICAgICAgIHJlc29uYW5jZURlbHRhOiAyNCxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncjInLFxuICAgICAgICAgICAgdGV4dDogJ0FjdGl2ZSBwYXJ0aWNpcGF0aW9uIGFsd2F5cyBicmluZ3MgbmV3IGhvcGUgdG8gb3VyIGNvbW11bml0eSBvdmVyIHRpbWUuJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICd3ZWFrJyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnUG9zaXRpdmUgc2VudGltZW50LCBidXQgd2l0aG91dCB0aGUgaW52ZXJ0ZWQgbWlycm9yIHN0cnVjdHVyZSB0aGUgbGluZSBmYWRlcyBxdWlja2x5LicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogNixcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncjMnLFxuICAgICAgICAgICAgdGV4dDogJ0dyYXNzcm9vdHMgZW5nYWdlbWVudCBtZXRyaWNzIGNvcnJlbGF0ZSBwb3NpdGl2ZWx5IHdpdGggbmVpZ2hib3Job29kIHNlbnRpbWVudCBpbmRpY2VzLicsXG4gICAgICAgICAgICBxdWFsaXR5OiAnZmxhdCcsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0NsaW5pY2FsIHBocmFzaW5nIHNoYXR0ZXJzIG9yYXRvcmljYWwgd2FybXRoIGFuZCBkcm9wcyBhdWRpZW5jZSBlbmdhZ2VtZW50LicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogLTcsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgcGVha1N1bW1hcnk6ICdDaGlhc211cyBpbnZlcnRzIGtleSB0ZXJtcyAoQUIgLT4gQkEpIHRvIGZvcmdlIGEgbWVtb3JhYmxlIGNsb3NpbmcgbWF4aW0uJyxcbiAgICAgICAgc3RhdGljRWxpZ2libGU6IHRydWUsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbW1lbmNlbWVudCcsXG4gICAgdGl0bGU6ICdDb21tZW5jZW1lbnQgQWRkcmVzcycsXG4gICAgdmVudWU6ICdGb3VuZGVycyBBbXBoaXRoZWF0ZXInLFxuICAgIHN1YnRpdGxlOiAnTW9tZW50dW0gJiBJbnF1aXJ5OiBQYXJhbGxlbGlzbSwgUmhldG9yaWNhbCBRdWVzdGlvbiAmIEFuYXBob3JhJyxcbiAgICBkaWZmaWN1bHR5OiAnU3RhbmRhcmQnLFxuICAgIGV4Y2VycHRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29tbS0xJyxcbiAgICAgICAgc3BlYWtlclJvbGU6ICdEZWFuIG9mIExldHRlcnMnLFxuICAgICAgICBjb250ZXh0TGFiZWw6ICdDaGFyZ2UgdG8gR3JhZHVhdGVzJyxcbiAgICAgICAgc2NoZW1lOiAncGFyYWxsZWxpc20nLFxuICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczEnLFxuICAgICAgICAgICAgdGV4dDogJ1N0ZXAgYmV5b25kIHRoZXNlIGdhdGVzJyxcbiAgICAgICAgICAgIGlzVGFyZ2V0OiBmYWxzZSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczInLFxuICAgICAgICAgICAgdGV4dDogJ3RvIHF1ZXN0aW9uIHdpdGggcmlnb3IsJyxcbiAgICAgICAgICAgIGlzVGFyZ2V0OiB0cnVlLFxuICAgICAgICAgICAgbGVuc1RhZzogJ1BBUkFMTEVMIFtJTkYgMV0nLFxuICAgICAgICAgICAgc2NyYW1ibGVUZXh0OiAnW1FVRVJZX0JBTkRXSURUSF9FUlJdJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczMnLFxuICAgICAgICAgICAgdGV4dDogJ3RvIGxpc3RlbiB3aXRoIGh1bWlsaXR5LCcsXG4gICAgICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgICAgIGxlbnNUYWc6ICdQQVJBTExFTCBbSU5GIDJdJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczQnLFxuICAgICAgICAgICAgdGV4dDogJ2FuZCB0byBsZWFkIHdpdGggY291cmFnZS4nLFxuICAgICAgICAgICAgaXNUYXJnZXQ6IHRydWUsXG4gICAgICAgICAgICBsZW5zVGFnOiAnUEFSQUxMRUwgW0lORiAzXScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZmxhdExpbmU6ICdZb3Ugc2hvdWxkIGtlZXAgbGVhcm5pbmcgbmV3IHRoaW5ncywgYmUgZ2VuZXJvdXMgdG8gb3RoZXJzLCBhbmQgc3RheWluZyBjdXJpb3VzIGV2ZXJ5IGRheS4nLFxuICAgICAgICByZXZpc2lvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3IxJyxcbiAgICAgICAgICAgIHRleHQ6ICdDYXJyeSBjdXJpb3NpdHkgaW4geW91ciBjcmFmdCwgY29tcGFzc2lvbiBpbiB5b3VyIGNvdW5zZWwsIGFuZCBjb252aWN0aW9uIGluIHlvdXIgdm9pY2UuJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdwZWFrJyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVGhyZWUgYWxpZ25lZCBub3VuLXByZXBvc2l0aW9uLW5vdW4gY2xhdXNlcyBsb2NrIHRoZSB3YXZlZm9ybSBpbnRvIGhhcm1vbmlvdXMgYmFsYW5jZS4nLFxuICAgICAgICAgICAgcmVzb25hbmNlRGVsdGE6IDIyLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyMicsXG4gICAgICAgICAgICB0ZXh0OiAnU3RheSBjdXJpb3VzIGluIHlvdXIgd29yaywgc2hvdyBraW5kbmVzcyB0byBvdGhlcnMsIGFuZCBhbHdheXMgc3BlYWsgd2l0aCBjb252aWN0aW9uLicsXG4gICAgICAgICAgICBxdWFsaXR5OiAnd2VhaycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1JlYWRhYmxlIGFkdmljZSwgdGhvdWdoIHRoZSBzaGlmdGluZyB2ZXJiIGZvcm1zIGxvb3NlbiB0aGUgcGFyYWxsZWwgc3ltbWV0cnkuJyxcbiAgICAgICAgICAgIHJlc29uYW5jZURlbHRhOiA3LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyMycsXG4gICAgICAgICAgICB0ZXh0OiAnTGlmZWxvbmcgdXBza2lsbGluZyBhbG9uZ3NpZGUgZW1wYXRoZXRpYyBpbnRlcnBlcnNvbmFsIGNvbGxhYm9yYXRpb24gb3B0aW1pemVzIHBvc3QtZ3JhZCBvdXRjb21lcy4nLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2ZsYXQnLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdCdXp6d29yZCBjbHV0dGVyIGJyZWFrcyB0aGUgcmh5dGhtIGFuZCBsZWF2ZXMgdGhlIGFtcGhpdGhlYXRlciBjb2xkLicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogLTcsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgcGVha1N1bW1hcnk6ICdQYXJhbGxlbCBncmFtbWF0aWNhbCBmcmFtZXMgZ2l2ZSBtdWx0aS1wYXJ0IGFkdmljZSBlZmZvcnRsZXNzIGZsb3cgYW5kIGF1dGhvcml0eS4nLFxuICAgICAgICBzdGF0aWNFbGlnaWJsZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29tbS0yJyxcbiAgICAgICAgc3BlYWtlclJvbGU6ICdEZWFuIG9mIExldHRlcnMnLFxuICAgICAgICBjb250ZXh0TGFiZWw6ICdUaGUgQ2hhbGxlbmdlJyxcbiAgICAgICAgc2NoZW1lOiAncmhldG9yaWNhbF9xdWVzdGlvbicsXG4gICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMScsXG4gICAgICAgICAgICB0ZXh0OiAnRXZlcnkgZ2VuZXJhdGlvbiBpbmhlcml0cyB1bmZpbmlzaGVkIHdvcmsuJyxcbiAgICAgICAgICAgIGlzVGFyZ2V0OiBmYWxzZSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczInLFxuICAgICAgICAgICAgdGV4dDogJ0lmIHRoZSBsYW50ZXJucyB3ZSBsaXQgdG9uaWdodCBhcmUgbm90IGNhcnJpZWQgaW50byB0aGUgZGFyaywnLFxuICAgICAgICAgICAgaXNUYXJnZXQ6IHRydWUsXG4gICAgICAgICAgICBsZW5zVGFnOiAnSU5RVUlSWSBbUFJFTUlTRV0nLFxuICAgICAgICAgICAgc2NyYW1ibGVUZXh0OiAnW0xVTUlOQU5DRV9EUk9QT1VUXScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MzJyxcbiAgICAgICAgICAgIHRleHQ6ICd0aGVuIGZvciB3aG9tIGRpZCB3ZSBraW5kbGUgdGhlIGZsYW1lPycsXG4gICAgICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgICAgIGxlbnNUYWc6ICdJTlFVSVJZIFs/XScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZmxhdExpbmU6ICdZb3UgbmVlZCB0byB1c2UgeW91ciBlZHVjYXRpb24gdG8gaGVscCBzb2x2ZSByZWFsIHByb2JsZW1zIGluIHRoZSB3b3JsZC4nLFxuICAgICAgICByZXZpc2lvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3IxJyxcbiAgICAgICAgICAgIHRleHQ6ICdXaGF0IGdvb2QgaXMgYSBjb21wYXNzIGtlcHQgbG9ja2VkIGluIGEgZHJhd2VyIHdoZW4gdGhlIGhvcml6b24gY2FsbHMgZm9yIGEgdm95YWdlPycsXG4gICAgICAgICAgICBxdWFsaXR5OiAncGVhaycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0Egdml2aWQgcmhldG9yaWNhbCBxdWVzdGlvbiBkcmF3cyB0aGUgYXVkaWVuY2UgaW53YXJkIHRvIGFuc3dlciB3aXRoIHNpbGVudCBjb252aWN0aW9uLicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogMjIsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3IyJyxcbiAgICAgICAgICAgIHRleHQ6ICdBIGNvbXBhc3Mgb25seSBoZWxwcyB5b3Ugd2hlbiB5b3UgYWN0dWFsbHkgdGFrZSBpdCBvdXQgYW5kIGJlZ2luIHlvdXIgam91cm5leS4nLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3dlYWsnLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdHb29kIG1ldGFwaG9yLCBidXQgc3RhdGluZyBpdCBmbGF0bHkgbG9zZXMgdGhlIHJpc2luZyBpbnRlcmFjdGl2ZSBwdWxsIG9mIGEgcXVlc3Rpb24uJyxcbiAgICAgICAgICAgIHJlc29uYW5jZURlbHRhOiA3LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyMycsXG4gICAgICAgICAgICB0ZXh0OiAnR3JhZHVhdGVzIGFyZSBleHBlY3RlZCB0byBvcGVyYXRpb25hbGl6ZSBhY3F1aXJlZCBjb21wZXRlbmNpZXMgaW4gcmVhbC13b3JsZCBjb250ZXh0cy4nLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2ZsYXQnLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdEcnkgaW5zdGl0dXRpb25hbCBwaHJhc2luZyBraWxscyB0aGUgZHJhbWF0aWMgdGVuc2lvbi4nLFxuICAgICAgICAgICAgcmVzb25hbmNlRGVsdGE6IC03LFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHBlYWtTdW1tYXJ5OiAnUmhldG9yaWNhbCBxdWVzdGlvbnMgdHVybiBwYXNzaXZlIGxpc3RlbmVycyBpbnRvIGFjdGl2ZSBjby1hdXRob3JzIG9mIHRoZSBjb25jbHVzaW9uLicsXG4gICAgICAgIHN0YXRpY0VsaWdpYmxlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb21tLTMnLFxuICAgICAgICBzcGVha2VyUm9sZTogJ0RlYW4gb2YgTGV0dGVycycsXG4gICAgICAgIGNvbnRleHRMYWJlbDogJ0JlbmVkaWN0aW9uJyxcbiAgICAgICAgc2NoZW1lOiAnYW5hcGhvcmEnLFxuICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczEnLFxuICAgICAgICAgICAgdGV4dDogJ1doZW4gdGhlIHBhdGggbmFycm93cywgcmVtZW1iZXIgeW91ciBkaXNjaXBsaW5lOycsXG4gICAgICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgICAgIGxlbnNUYWc6ICdPUEVOSU5HIFsxXScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyJyxcbiAgICAgICAgICAgIHRleHQ6ICd3aGVuIHRoZSBzdG9ybSByaXNlcywgcmVtZW1iZXIgeW91ciBjb21wYW5pb25zOycsXG4gICAgICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgICAgIGxlbnNUYWc6ICdPUEVOSU5HIFsyXScsXG4gICAgICAgICAgICBzY3JhbWJsZVRleHQ6ICdbV0VBVEhFUl9QQUNLRVRfTE9TU10nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMycsXG4gICAgICAgICAgICB0ZXh0OiAnd2hlbiB0aGUgc3VtbWl0IGNsZWFycywgcmVtZW1iZXIgeW91ciBwdXJwb3NlLicsXG4gICAgICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgICAgIGxlbnNUYWc6ICdPUEVOSU5HIFszXScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZmxhdExpbmU6ICdHbyBvdXQgdGhlcmUgYW5kIHdvcmsgaGFyZCwgc3RheSBob25lc3QsIGFuZCBuZXZlciBmb3JnZXQgd2hlcmUgeW91IHN0YXJ0ZWQuJyxcbiAgICAgICAgcmV2aXNpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyMScsXG4gICAgICAgICAgICB0ZXh0OiAnTWF5IHlvdXIgY3VyaW9zaXR5IG91dGxhc3QgeW91ciBkb3VidHMsIG1heSB5b3VyIGtpbmRuZXNzIG91dGxhc3QgeW91ciBoYXN0ZSwgYW5kIG1heSB5b3VyIHdvcmsgb3V0bGFzdCB5b3VyIG5hbWUuJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdwZWFrJyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnUmVjdXJyaW5nIFwibWF5IHlvdXIuLi5cIiBvcGVuaW5ncyBsaWZ0IHRoZSBjYWRlbmNlIGludG8gYSByZXNvbmFudCBzdGFuZGluZy1vdmF0aW9uIGNsb3NlLicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogMjQsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3IyJyxcbiAgICAgICAgICAgIHRleHQ6ICdLZWVwIGJlaW5nIGN1cmlvdXMsIHN0YXkga2luZCBldmVuIHdoZW4gYnVzeSwgYW5kIHRyeSB0byBsZWF2ZSBhIGxhc3RpbmcgbGVnYWN5LicsXG4gICAgICAgICAgICBxdWFsaXR5OiAnd2VhaycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1dhcm0gbWVzc2FnZSwgeWV0IGl0IGxhY2tzIHRoZSBjYXNjYWRpbmcgcmh5dGhtaWMgcmVwZXRpdGlvbiBvZiBhbmFwaG9yYS4nLFxuICAgICAgICAgICAgcmVzb25hbmNlRGVsdGE6IDYsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3IzJyxcbiAgICAgICAgICAgIHRleHQ6ICdTdXN0YWluZWQgY3VyaW9zaXR5IGFuZCBldGhpY2FsIGNvbmR1Y3QgcmVtYWluIGtleSBkcml2ZXJzIG9mIGxvbmctdGVybSBjYXJlZXIgaW1wYWN0LicsXG4gICAgICAgICAgICBxdWFsaXR5OiAnZmxhdCcsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0ZsYXQgc3VtbWFyeSBwcm9zZSBjb2xsYXBzZXMgdGhlIGNlbGVicmF0b3J5IGZpbmFsZS4nLFxuICAgICAgICAgICAgcmVzb25hbmNlRGVsdGE6IC03LFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHBlYWtTdW1tYXJ5OiAnQ2xvc2luZyBhbmFwaG9yYSBhbXBsaWZpZXMgZW1vdGlvbmFsIGVsZXZhdGlvbiBhbmQgbGVhdmVzIGEgbGFzdGluZyByaHl0aG1pYyBlY2hvLicsXG4gICAgICAgIHN0YXRpY0VsaWdpYmxlOiB0cnVlLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvcmJpdGFsLWhvcml6b24nLFxuICAgIHRpdGxlOiAnT3JiaXRhbCBIb3Jpem9uIERlZGljYXRpb24nLFxuICAgIHZlbnVlOiAnTWVyaWRpYW4gQnJvYWRjYXN0IERvbWUnLFxuICAgIHN1YnRpdGxlOiAnUHJlY2lzaW9uIFN5bW1ldHJ5OiBDaGlhc211cywgQW50aXRoZXNpcyAmIFBhcmFsbGVsaXNtJyxcbiAgICBkaWZmaWN1bHR5OiAnQWR2YW5jZWQnLFxuICAgIGV4Y2VycHRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3JiLTEnLFxuICAgICAgICBzcGVha2VyUm9sZTogJ01pc3Npb24gRGlyZWN0b3InLFxuICAgICAgICBjb250ZXh0TGFiZWw6ICdMYXVuY2ggTWFuaWZlc3RvJyxcbiAgICAgICAgc2NoZW1lOiAnY2hpYXNtdXMnLFxuICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczEnLFxuICAgICAgICAgICAgdGV4dDogJ0JleW9uZCB0aGUgYmx1ZSBlZGdlIG9mIG91ciBhdG1vc3BoZXJlLCcsXG4gICAgICAgICAgICBpc1RhcmdldDogZmFsc2UsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyJyxcbiAgICAgICAgICAgIHRleHQ6ICd3ZSBjaGFydCB0aGUgc3RhcnMgdG8gdW5kZXJzdGFuZCB0aGUgaGVhdmVucywnLFxuICAgICAgICAgICAgaXNUYXJnZXQ6IHRydWUsXG4gICAgICAgICAgICBsZW5zVGFnOiAnTUlSUk9SIFtBIFx1MjE5MiBCXScsXG4gICAgICAgICAgICBzY3JhbWJsZVRleHQ6ICdbVEVMRU1FVFJZX1NDUkFNQkxFXScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MzJyxcbiAgICAgICAgICAgIHRleHQ6ICd5ZXQgdGhlIGhlYXZlbnMgdGVhY2ggdXMgdG8gY2hlcmlzaCBvdXIgc3Rhci4nLFxuICAgICAgICAgICAgaXNUYXJnZXQ6IHRydWUsXG4gICAgICAgICAgICBsZW5zVGFnOiAnTUlSUk9SIFtCIFx1MjE5MiBBXScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZmxhdExpbmU6ICdFeHBsb3Jpbmcgb3V0ZXIgc3BhY2UgaGVscHMgc2NpZW50aXN0cyBsZWFybiBtb3JlIGFib3V0IGhvdyB0byBwcm90ZWN0IEVhcnRoIHRvby4nLFxuICAgICAgICByZXZpc2lvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3IxJyxcbiAgICAgICAgICAgIHRleHQ6ICdXZSBsZWF2ZSBvdXIgaG9tZSB0byBkaXNjb3ZlciB0aGUgY29zbW9zLCBhbmQgZGlzY292ZXIgdGhlIGNvc21vcyB0byBwcm90ZWN0IG91ciBob21lLicsXG4gICAgICAgICAgICBxdWFsaXR5OiAncGVhaycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0NsZWFuIEFCLUJBIGludmVyc2lvbiAoXCJob21lIC0+IGNvc21vcyAvIGNvc21vcyAtPiBob21lXCIpIHNuYXBzIHRoZSB3YXZlIGludG8gZ29sZGVuIHN5bW1ldHJ5LicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogMjMsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3IyJyxcbiAgICAgICAgICAgIHRleHQ6ICdKb3VybmV5aW5nIGludG8gZGVlcCBzcGFjZSBnaXZlcyB1cyBjcnVjaWFsIGluc2lnaHQgaW50byBwcmVzZXJ2aW5nIG91ciBvd24gcGxhbmV0LicsXG4gICAgICAgICAgICBxdWFsaXR5OiAnd2VhaycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0FjY3VyYXRlIGlkZWEsIGJ1dCBzdHJhaWdodCBsaW5lYXIgcGhyYXNpbmcgbWlzc2VzIHRoZSBjaGlhc3RpYyBtaXJyb3IuJyxcbiAgICAgICAgICAgIHJlc29uYW5jZURlbHRhOiA3LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyMycsXG4gICAgICAgICAgICB0ZXh0OiAnRXh0cmEtYXRtb3NwaGVyaWMgcmVjb25uYWlzc2FuY2UgeWllbGRzIGFjdGlvbmFibGUgdGVsZW1ldHJ5IGZvciB0ZXJyZXN0cmlhbCBlY29zeXN0ZW0gc3Rld2FyZHNoaXAuJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdmbGF0JyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnT3ZlcmxvYWRlZCB0ZWNobmljYWwgamFyZ29uIGNyZWF0ZXMgamFnZ2VkIHN0YXRpYyBhY3Jvc3MgdGhlIGJyb2FkY2FzdC4nLFxuICAgICAgICAgICAgcmVzb25hbmNlRGVsdGE6IC03LFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHBlYWtTdW1tYXJ5OiAnQ2hpYXN0aWMgcmV2ZXJzYWwgYmluZHMgZXhwbG9yYXRpb24gYW5kIHN0ZXdhcmRzaGlwIGludG8gb25lIGluZGl2aXNpYmxlIHRob3VnaHQuJyxcbiAgICAgICAgc3RhdGljRWxpZ2libGU6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29yYi0yJyxcbiAgICAgICAgc3BlYWtlclJvbGU6ICdNaXNzaW9uIERpcmVjdG9yJyxcbiAgICAgICAgY29udGV4dExhYmVsOiAnRW5naW5lZXJpbmcgRXRob3MnLFxuICAgICAgICBzY2hlbWU6ICdhbnRpdGhlc2lzJyxcbiAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MxJyxcbiAgICAgICAgICAgIHRleHQ6ICdUaGlzIG9ic2VydmF0b3J5IHdhcyBmb3JnZWQnLFxuICAgICAgICAgICAgaXNUYXJnZXQ6IGZhbHNlLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMicsXG4gICAgICAgICAgICB0ZXh0OiAndG8gdHVybiBkaXN0YW50IHdvbmRlciBpbnRvIG1lYXN1cmVkIHRydXRoLCcsXG4gICAgICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgICAgIGxlbnNUYWc6ICdDT05UUkFTVCBbQV0nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMycsXG4gICAgICAgICAgICB0ZXh0OiAnYW5kIGZlYXJmdWwgZ3Vlc3N3b3JrIGludG8gc2hhcmVkIGRpc2NvdmVyeS4nLFxuICAgICAgICAgICAgaXNUYXJnZXQ6IHRydWUsXG4gICAgICAgICAgICBsZW5zVGFnOiAnQ09OVFJBU1QgW0JdJyxcbiAgICAgICAgICAgIHNjcmFtYmxlVGV4dDogJ1tTSUdOQUxfQ09SUlVQVF85OV0nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGZsYXRMaW5lOiAnU2NpZW5jZSBpcyBiZXR0ZXIgd2hlbiBwZW9wbGUgd29yayB0b2dldGhlciBpbnN0ZWFkIG9mIGNvbXBldGluZyBpbiBzZWNyZXQuJyxcbiAgICAgICAgcmV2aXNpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyMScsXG4gICAgICAgICAgICB0ZXh0OiAnUml2YWxyeSBndWFyZHMgYSBzcGFyayBpbiB0aGUgZGFyazsgY29sbGFib3JhdGlvbiBsaWdodHMgYSBiZWFjb24gZm9yIHRoZSB3b3JsZC4nLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3BlYWsnLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdWaXZpZCBhbnRpdGhlc2lzIGNvbnRyYXN0cyBzZWNyZWN5IGFuZCBvcGVubmVzcyB3aXRoIGNyaXNwLCBzeW1tZXRyaWNhbCBjYWRlbmNlLicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogMjIsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3IyJyxcbiAgICAgICAgICAgIHRleHQ6ICdXb3JraW5nIHRvZ2V0aGVyIG9wZW5seSBhY2hpZXZlcyBmYXIgbW9yZSBmb3IgaHVtYW5pdHkgdGhhbiBrZWVwaW5nIHNlY3JldHMuJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICd3ZWFrJyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVHJ1ZSBzdGF0ZW1lbnQsIGJ1dCBsYWNrcyB0aGUgY3Jpc3AgbWlycm9yZWQgY2xhdXNlcyBvZiBhbnRpdGhlc2lzLicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogNixcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncjMnLFxuICAgICAgICAgICAgdGV4dDogJ0Nyb3NzLWluc3RpdHV0aW9uYWwgZGF0YSBzaGFyaW5nIG1pbmltaXplcyByZWR1bmRhbnQgUiZEIGV4cGVuZGl0dXJlLicsXG4gICAgICAgICAgICBxdWFsaXR5OiAnZmxhdCcsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0RyeSBhZG1pbmlzdHJhdGl2ZSBjb3B5IGRyYWlucyB3b25kZXIgZnJvbSB0aGUgZGVkaWNhdGlvbi4nLFxuICAgICAgICAgICAgcmVzb25hbmNlRGVsdGE6IC03LFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHBlYWtTdW1tYXJ5OiAnQW50aXRoZXNpcyBmcmFtZXMgc2NpZW50aWZpYyBwdXJwb3NlIHRocm91Z2ggc3RhcmssIG1lbW9yYWJsZSBjb250cmFzdHMuJyxcbiAgICAgICAgc3RhdGljRWxpZ2libGU6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29yYi0zJyxcbiAgICAgICAgc3BlYWtlclJvbGU6ICdNaXNzaW9uIERpcmVjdG9yJyxcbiAgICAgICAgY29udGV4dExhYmVsOiAnRmluYWwgQ291bnRkb3duJyxcbiAgICAgICAgc2NoZW1lOiAncGFyYWxsZWxpc20nLFxuICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczEnLFxuICAgICAgICAgICAgdGV4dDogJ0V2ZXJ5IG1pcnJvciBwb2xpc2hlZCBieSBwYXRpZW50IGhhbmRzLCcsXG4gICAgICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgICAgIGxlbnNUYWc6ICdQQVJBTExFTCBbMV0nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMicsXG4gICAgICAgICAgICB0ZXh0OiAnZXZlcnkgb3JiaXQgY2FsY3VsYXRlZCBieSB0aXJlbGVzcyBtaW5kcywnLFxuICAgICAgICAgICAgaXNUYXJnZXQ6IHRydWUsXG4gICAgICAgICAgICBsZW5zVGFnOiAnUEFSQUxMRUwgWzJdJyxcbiAgICAgICAgICAgIHNjcmFtYmxlVGV4dDogJ1tPUkJJVF9CVUZGRVJfTk9JU0VdJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczMnLFxuICAgICAgICAgICAgdGV4dDogJ2V2ZXJ5IHNpZ25hbCBhd2FpdGVkIGJ5IGhvcGVmdWwgaGVhcnRzXHUyMDE0JyxcbiAgICAgICAgICAgIGlzVGFyZ2V0OiB0cnVlLFxuICAgICAgICAgICAgbGVuc1RhZzogJ1BBUkFMTEVMIFszXScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3M0JyxcbiAgICAgICAgICAgIHRleHQ6ICdhbGwgY29udmVyZ2UgaW4gdGhpcyBzaW5nbGUgYnJlYXRoLicsXG4gICAgICAgICAgICBpc1RhcmdldDogZmFsc2UsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZmxhdExpbmU6ICdOb3cgdGhlIGVuZ2luZXMgaWduaXRlLCB0aGUgdGVsZXNjb3BlIHJpc2VzLCBhbmQgd2UgYXJlIGFsbCB3YXRjaGluZyBpdCBmbHkuJyxcbiAgICAgICAgcmV2aXNpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyMScsXG4gICAgICAgICAgICB0ZXh0OiAnSWduaXRlIHRoZSB0aHJ1c3RlcnMsIHBpZXJjZSB0aGUgY2xvdWRsaW5lLCBhbmQgb3BlbiB0aGUgc2t5LicsXG4gICAgICAgICAgICBxdWFsaXR5OiAncGVhaycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1RocmVlIGNyaXNwIGltcGVyYXRpdmUgdmVyYi1ub3VuIHBocmFzZXMgbGF1bmNoIHRoZSByZXNvbmFuY2Ugc3RyYWlnaHQgaW50byB0aGUgUGVhayBab25lLicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogMjQsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3IyJyxcbiAgICAgICAgICAgIHRleHQ6ICdUaGUgdGhydXN0ZXJzIGFyZSBmaXJpbmcgbm93IHNvIHRoZSB0ZWxlc2NvcGUgY2FuIGNsaW1iIGFib3ZlIHRoZSBjbG91ZHMgaW50byBzcGFjZS4nLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3dlYWsnLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdDbGVhciBuYXJyYXRpb24sIHlldCBpdCBsYWNrcyB0aGUgcHVuY2h5IHBhcmFsbGVsIGNhZGVuY2Ugb2YgdGhlIGxhdW5jaCBtb21lbnQuJyxcbiAgICAgICAgICAgIHJlc29uYW5jZURlbHRhOiA3LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyMycsXG4gICAgICAgICAgICB0ZXh0OiAnUHJvcHVsc2lvbiBpbml0aWF0aW9uIGhhcyBjb21tZW5jZWQgbm9taW5hbCBhc2NlbnQgdG93YXJkIG9yYml0YWwgaW5zZXJ0aW9uIHBhcmFtZXRlcnMuJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdmbGF0JyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnUm9ib3RpYyBzdGF0dXMgamFyZ29uIGZsYXR0ZW5zIHRoZSBlbW90aW9uYWwgY2xpbWF4LicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogLTcsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgcGVha1N1bW1hcnk6ICdUaWdodCBwYXJhbGxlbCBpbXBlcmF0aXZlcyBkZWxpdmVyIGV4aGlsYXJhdGluZyB2ZWxvY2l0eSBhdCBhIHNwZWVjaCBjbGltYXguJyxcbiAgICAgICAgc3RhdGljRWxpZ2libGU6IHRydWUsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ByZXNzLXRydXN0JyxcbiAgICB0aXRsZTogJ1ByZXNzICYgUHVibGljIFRydXN0IExlY3R1cmUnLFxuICAgIHZlbnVlOiAnQXRyaXVtIEZvcnVtJyxcbiAgICBzdWJ0aXRsZTogJ0RpYWxlY3RpY2FsIENsYXJpdHk6IFJoZXRvcmljYWwgUXVlc3Rpb24sIENoaWFzbXVzICYgQW50aXRoZXNpcycsXG4gICAgZGlmZmljdWx0eTogJ0FkdmFuY2VkJyxcbiAgICBleGNlcnB0czogW1xuICAgICAge1xuICAgICAgICBpZDogJ3ByZXNzLTEnLFxuICAgICAgICBzcGVha2VyUm9sZTogJ0VkaXRvcmlhbCBGZWxsb3cnLFxuICAgICAgICBjb250ZXh0TGFiZWw6ICdPcGVuaW5nIElucXVpcnknLFxuICAgICAgICBzY2hlbWU6ICdyaGV0b3JpY2FsX3F1ZXN0aW9uJyxcbiAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MxJyxcbiAgICAgICAgICAgIHRleHQ6ICdBIHJ1bW9yIGNpcmNsZXMgdGhlIGdsb2JlIGJlZm9yZSBzdW5yaXNlLicsXG4gICAgICAgICAgICBpc1RhcmdldDogZmFsc2UsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyJyxcbiAgICAgICAgICAgIHRleHQ6ICdJZiBzcGVlZCBpcyB0aGUgb25seSBtZWFzdXJlIG9mIGEgaGVhZGxpbmUsJyxcbiAgICAgICAgICAgIGlzVGFyZ2V0OiB0cnVlLFxuICAgICAgICAgICAgbGVuc1RhZzogJ0lOUVVJUlkgW0lGXScsXG4gICAgICAgICAgICBzY3JhbWJsZVRleHQ6ICdbQ0xJQ0tSQVRFX1NUQVRJQ10nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMycsXG4gICAgICAgICAgICB0ZXh0OiAnd2hhdCBiZWNvbWVzIG9mIHRoZSBxdWlldCB3b3JrIG9mIHZlcmlmaWNhdGlvbj8nLFxuICAgICAgICAgICAgaXNUYXJnZXQ6IHRydWUsXG4gICAgICAgICAgICBsZW5zVGFnOiAnSU5RVUlSWSBbP10nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGZsYXRMaW5lOiAnUmVwb3J0ZXJzIHNob3VsZCBjaGVjayB0aGVpciBmYWN0cyBjYXJlZnVsbHkgZXZlbiBpZiBpdCB0YWtlcyBleHRyYSB0aW1lLicsXG4gICAgICAgIHJldmlzaW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncjEnLFxuICAgICAgICAgICAgdGV4dDogJ1dobyB0cnVzdHMgYSBjbG9jayB0aGF0IHJ1bnMgZmFzdCBpZiBpdCBuZXZlciB0ZWxscyB0aGUgdHJ1ZSBob3VyPycsXG4gICAgICAgICAgICBxdWFsaXR5OiAncGVhaycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1NoYXJwIGFuYWxvZ2ljYWwgcmhldG9yaWNhbCBxdWVzdGlvbiBtYWtlcyB0aGUgYXVkaWVuY2UgZmVlbCB0aGUgYWJzdXJkaXR5IG9mIHJlY2tsZXNzIHNwZWVkLicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogMjMsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3IyJyxcbiAgICAgICAgICAgIHRleHQ6ICdCZWluZyBhY2N1cmF0ZSBpcyBhbHdheXMgbW9yZSB2YWx1YWJsZSB0aGFuIHB1Ymxpc2hpbmcgdGhlIHZlcnkgZmlyc3QgYWxlcnQuJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICd3ZWFrJyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnU291bmQgcHJpbmNpcGxlLCB0aG91Z2ggZGVjbGFyYXRpdmUgcGhyYXNpbmcgbWlzc2VzIHRoZSBhcnJlc3RpbmcgcXVlc3Rpb24gaG9vay4nLFxuICAgICAgICAgICAgcmVzb25hbmNlRGVsdGE6IDYsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3IzJyxcbiAgICAgICAgICAgIHRleHQ6ICdFZGl0b3JpYWwgcXVhbGl0eSBhc3N1cmFuY2Ugd29ya2Zsb3dzIG11c3Qgc3VwZXJzZWRlIGxhdGVuY3ktZHJpdmVuIHB1Ymxpc2hpbmcgS1BJcy4nLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2ZsYXQnLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdDb3Jwb3JhdGUgamFyZ29uIG9ic2N1cmVzIHRoZSBodW1hbiBzdGFrZXMgb2Ygam91cm5hbGlzbS4nLFxuICAgICAgICAgICAgcmVzb25hbmNlRGVsdGE6IC03LFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHBlYWtTdW1tYXJ5OiAnQW4gaW5jaXNpdmUgcmhldG9yaWNhbCBxdWVzdGlvbiByZWZyYW1lcyBhIGRlYmF0ZSBpbiBhIHNpbmdsZSBtZW1vcmFibGUgaW1hZ2UuJyxcbiAgICAgICAgc3RhdGljRWxpZ2libGU6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3ByZXNzLTInLFxuICAgICAgICBzcGVha2VyUm9sZTogJ0VkaXRvcmlhbCBGZWxsb3cnLFxuICAgICAgICBjb250ZXh0TGFiZWw6ICdDb3JlIFByaW5jaXBsZScsXG4gICAgICAgIHNjaGVtZTogJ2NoaWFzbXVzJyxcbiAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MxJyxcbiAgICAgICAgICAgIHRleHQ6ICdJbiBhIG5vaXN5IGFnZSwgcmVtZW1iZXIgdGhlIGRpZmZlcmVuY2U6JyxcbiAgICAgICAgICAgIGlzVGFyZ2V0OiBmYWxzZSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczInLFxuICAgICAgICAgICAgdGV4dDogJ2xvdWQgdm9pY2VzIGRlbWFuZCBvdXIgYXR0ZW50aW9uLCcsXG4gICAgICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgICAgIGxlbnNUYWc6ICdNSVJST1IgW0EgXHUyMTkyIEJdJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczMnLFxuICAgICAgICAgICAgdGV4dDogJ2J1dCBhdHRlbnRpdmUgbGlzdGVuaW5nIGVhcm5zIGEgbGFzdGluZyB2b2ljZS4nLFxuICAgICAgICAgICAgaXNUYXJnZXQ6IHRydWUsXG4gICAgICAgICAgICBsZW5zVGFnOiAnTUlSUk9SIFtCIFx1MjE5MiBBXScsXG4gICAgICAgICAgICBzY3JhbWJsZVRleHQ6ICdbRU5HQUdFTUVOVF9OT0lTRV0nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGZsYXRMaW5lOiAnUGVvcGxlIHdobyBhY3R1YWxseSBsaXN0ZW4gdG8gZmFjdHMgZW5kIHVwIHNwZWFraW5nIG1vcmUgY29udmluY2luZ2x5LicsXG4gICAgICAgIHJldmlzaW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncjEnLFxuICAgICAgICAgICAgdGV4dDogJ0RvIG5vdCBiZW5kIHRoZSBldmlkZW5jZSB0byBmaXQgeW91ciBzdG9yeTsgc2hhcGUgeW91ciBzdG9yeSB0byBob25vciB0aGUgZXZpZGVuY2UuJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdwZWFrJyxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnSW52ZXJ0ZWQgbWlycm9yIChcImV2aWRlbmNlIC0+IHN0b3J5IC8gc3RvcnkgLT4gZXZpZGVuY2VcIikgZGVsaXZlcnMgYWlydGlnaHQgcmhldG9yaWNhbCB3ZWlnaHQuJyxcbiAgICAgICAgICAgIHJlc29uYW5jZURlbHRhOiAyNCxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncjInLFxuICAgICAgICAgICAgdGV4dDogJ0dvb2Qgd3JpdGVycyBhbHdheXMgY2hhbmdlIHRoZWlyIGRyYWZ0cyB3aGVuZXZlciBuZXcgZmFjdHMgY29tZSB0byBsaWdodC4nLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3dlYWsnLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdBY2N1cmF0ZSBhZHZpY2UsIGJ1dCBsYWNrcyB0aGUgY3Jpc3AgY2hpYXN0aWMgcmV2ZXJzYWwuJyxcbiAgICAgICAgICAgIHJlc29uYW5jZURlbHRhOiA3LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyMycsXG4gICAgICAgICAgICB0ZXh0OiAnTmFycmF0aXZlIGZyYW1ld29ya3Mgc2hvdWxkIGJlIGl0ZXJhdGl2ZWx5IHJlY2FsaWJyYXRlZCBhZ2FpbnN0IGVtcGlyaWNhbCBkYXRhc2V0cy4nLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2ZsYXQnLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdEZW5zZSBhY2FkZW1pYyBidXp6d29yZHMgYnJlYWsgdGhlIHN0dWRpbyBjYWRlbmNlLicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogLTcsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgcGVha1N1bW1hcnk6ICdDaGlhc211cyB0dXJucyBldGhpY2FsIHByaW5jaXBsZXMgaW50byBhcGhvcmlzbXMgYXVkaWVuY2VzIHF1b3RlIGxvbmcgYWZ0ZXJ3YXJkLicsXG4gICAgICAgIHN0YXRpY0VsaWdpYmxlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwcmVzcy0zJyxcbiAgICAgICAgc3BlYWtlclJvbGU6ICdFZGl0b3JpYWwgRmVsbG93JyxcbiAgICAgICAgY29udGV4dExhYmVsOiAnQ2xvc2luZyBDaGFyZ2UnLFxuICAgICAgICBzY2hlbWU6ICdhbnRpdGhlc2lzJyxcbiAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MxJyxcbiAgICAgICAgICAgIHRleHQ6ICdPdXIgY3JhZnQgZXhpc3RzJyxcbiAgICAgICAgICAgIGlzVGFyZ2V0OiBmYWxzZSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczInLFxuICAgICAgICAgICAgdGV4dDogJ25vdCB0byBmbGF0dGVyIHRoZSBwb3dlcmZ1bCBpbiB0aGVpciBjb21mb3J0LCcsXG4gICAgICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgICAgIGxlbnNUYWc6ICdDT05UUkFTVCBbXHUyMjEyXScsXG4gICAgICAgICAgICBzY3JhbWJsZVRleHQ6ICdbQlJBTkRfU0FGRVRZX0VSUl0nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMycsXG4gICAgICAgICAgICB0ZXh0OiAnYnV0IHRvIGlsbHVtaW5hdGUgdGhlIHRydXRoIGZvciB0aGUgcHVibGljLicsXG4gICAgICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgICAgIGxlbnNUYWc6ICdDT05UUkFTVCBbK10nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGZsYXRMaW5lOiAnTGV0IHVzIHdyaXRlIGNsZWFybHkgYW5kIGZhaXJseSBzbyByZWFkZXJzIGNhbiBtYWtlIGluZm9ybWVkIGRlY2lzaW9ucy4nLFxuICAgICAgICByZXZpc2lvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3IxJyxcbiAgICAgICAgICAgIHRleHQ6ICdUcmFkZSBoZWF0IGZvciBsaWdodCwgdHJhZGUgcnVtb3IgZm9yIHJlY29yZCwgYW5kIHRyYWRlIGN5bmljaXNtIGZvciBjbGFyaXR5LicsXG4gICAgICAgICAgICBxdWFsaXR5OiAncGVhaycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1RocmVlIHJhem9yLXNoYXJwIGFudGl0aGV0aWNhbCBzd2FwcyBkcml2ZSB0aGUgb3NjaWxsb3Njb3BlIGludG8gcmFkaWFudCBoYXJtb255LicsXG4gICAgICAgICAgICByZXNvbmFuY2VEZWx0YTogMjQsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3IyJyxcbiAgICAgICAgICAgIHRleHQ6ICdMZXQgdXMgc3RheSBjYWxtLCB2ZXJpZnkgZXZlcnkgcmVjb3JkLCBhbmQgd3JpdGUgY2xlYXJseSBmb3IgYWxsIG91ciByZWFkZXJzLicsXG4gICAgICAgICAgICBxdWFsaXR5OiAnd2VhaycsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0dvb2QgaW50ZW50LCB5ZXQgc29mdGVyIHdpdGhvdXQgdGhlIGRpcmVjdCBjb250cmFzdGluZyBwYWlycy4nLFxuICAgICAgICAgICAgcmVzb25hbmNlRGVsdGE6IDcsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3IzJyxcbiAgICAgICAgICAgIHRleHQ6ICdCYWxhbmNlZCBjb250ZW50IGN1cmF0aW9uIG1pdGlnYXRlcyBwb2xhcml6YXRpb24gYWNyb3NzIGRpZ2l0YWwgZGlzdHJpYnV0aW9uIGNoYW5uZWxzLicsXG4gICAgICAgICAgICBxdWFsaXR5OiAnZmxhdCcsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0phcmdvbi1oZWF2eSBwcm9zZSBkcmFpbnMgdGhlIGNsb3Npbmcgb3ZhdGlvbi4nLFxuICAgICAgICAgICAgcmVzb25hbmNlRGVsdGE6IC03LFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHBlYWtTdW1tYXJ5OiAnTGF5ZXJlZCBhbnRpdGhlc2lzIGNyeXN0YWxsaXplcyBtaXNzaW9uIGFuZCBjb250cmFzdCBpbiBhIHNpbmdsZSBzd2VlcC4nLFxuICAgICAgICBzdGF0aWNFbGlnaWJsZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhOYW1lID1cbiAgfCAnY2xpY2snXG4gIHwgJ2NoaW1lJ1xuICB8ICdyaXBwbGUnXG4gIHwgJ3N0YXRpYydcbiAgfCAnc3dlZXAnXG4gIHwgJ2xlbnMnXG4gIHwgJ2Vycm9yJ1xuICB8ICdvdmF0aW9uJztcblxuZXhwb3J0IGNsYXNzIFN0dWRpb0F1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVkOiBpbml0aWFsTXV0ZWQsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NhZGVuY2Vfd2F2ZV9sYWJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL3N0dWRpb19iZ20ubXAzJyxcbiAgICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICAgIGNoaW1lOiAnYXNzZXRzL2F1ZGlvL3NmeF9jaGltZS53YXYnLFxuICAgICAgICByaXBwbGU6ICdhc3NldHMvYXVkaW8vc2Z4X3JpcHBsZS53YXYnLFxuICAgICAgICBzdGF0aWM6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YXRpYy53YXYnLFxuICAgICAgICBzd2VlcDogJ2Fzc2V0cy9hdWRpby9zZnhfc3dlZXAud2F2JyxcbiAgICAgICAgbGVuczogJ2Fzc2V0cy9hdWRpby9zZnhfbGVucy53YXYnLFxuICAgICAgICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9zZnhfZXJyb3Iud2F2JyxcbiAgICAgICAgb3ZhdGlvbjogJ2Fzc2V0cy9hdWRpby9zZnhfb3ZhdGlvbi53YXYnLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBBdWRpbyBkZWNvZGUgY2FuIGRlZmVyIHVudGlsIHVzZXIgZ2VzdHVyZSBvbiBzdHJpY3QgYnJvd3NlcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB2b2lkIHRoaXMucHJlbG9hZCgpLnRoZW4oKCkgPT4ge1xuICAgICAgICB0aGlzLnN0YXJ0QmdtSWZSZWFkeSgpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhcnRCZ21JZlJlYWR5KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEJnbUlmUmVhZHkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtU3RhcnRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjgsIGZhZGVNczogNjUwIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngobmFtZTogU2Z4TmFtZSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngobmFtZSwgeyByYXRlLCBqaXR0ZXI6IDAuMDMgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5zZXRNdXRlZChtdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFJoZXRvcmljYWxTY2hlbWUgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBTQ0hFTUVTIH0gZnJvbSAnLi4vZGF0YS9yZWhlYXJzYWxzJztcblxuZXhwb3J0IGludGVyZmFjZSBPc2NpbGxvc2NvcGVQYXJhbXMge1xuICByZXNvbmFuY2U6IG51bWJlcjsgLy8gMC4uMTAwXG4gIGhhcm1vbnlUYXJnZXQ6IG51bWJlcjsgLy8gMCAoamFnZ2VkIGZsYXQpIC4uIDEgKHB1cmUgZ29sZGVuIHN5bW1ldHJ5KVxuICBzY2hlbWU6IFJoZXRvcmljYWxTY2hlbWU7XG4gIHN0YXRpY0FjdGl2ZTogYm9vbGVhbjtcbiAgbGVuc0FjdGl2ZTogYm9vbGVhbjtcbiAgb3ZhdGlvbkFjdGl2ZTogYm9vbGVhbjtcbiAgcG9pbnRlclg6IG51bWJlcjsgLy8gbm9ybWFsaXplZCAwLi4xXG4gIHBvaW50ZXJZOiBudW1iZXI7IC8vIG5vcm1hbGl6ZWQgMC4uMVxufVxuXG5pbnRlcmZhY2UgUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuaW50ZXJmYWNlIFJpcHBsZVdhdmUge1xuICBwcm9ncmVzczogbnVtYmVyOyAvLyAwLi4xXG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjbGFzcyBPc2NpbGxvc2NvcGVSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBiYWNrZHJvcDogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJhY2tkcm9wTG9hZGVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG5cbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBoYXJtb255ID0gMC4yNTtcbiAgcHJpdmF0ZSBzdGF0aWNJbnRlbnNpdHkgPSAwO1xuICBwcml2YXRlIG92YXRpb25SaXNlID0gMDtcbiAgcHJpdmF0ZSBzd2VlcEJlYW1YID0gLTAuMjtcbiAgcHJpdmF0ZSBzd2VlcEFjdGl2ZSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgcmlwcGxlczogUmlwcGxlV2F2ZVtdID0gW107XG4gIHByaXZhdGUgYXVkaWVuY2VTZWVkczogQXJyYXk8eyB4Tm9ybTogbnVtYmVyOyByb3c6IG51bWJlcjsgaGVpZ2h0VmFyOiBudW1iZXI7IHBoYXNlOiBudW1iZXIgfT4gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY29udGV4dCBmb3IgT3NjaWxsb3Njb3BlUmVuZGVyZXInKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICAvLyBTZWVkIHN0eWxpemVkIGF1ZGl0b3JpdW0gYXVkaWVuY2Ugc2lsaG91ZXR0ZXMgKDMgcm93cylcbiAgICBsZXQgc2VlZCA9IDEzMzc7XG4gICAgY29uc3QgcmFuZCA9ICgpID0+IHtcbiAgICAgIHNlZWQgPSAoc2VlZCAqIDE2ODA3KSAlIDIxNDc0ODM2NDc7XG4gICAgICByZXR1cm4gKHNlZWQgLSAxKSAvIDIxNDc0ODM2NDY7XG4gICAgfTtcbiAgICBmb3IgKGxldCByb3cgPSAwOyByb3cgPCAzOyByb3crKykge1xuICAgICAgY29uc3QgY291bnQgPSAyNiArIHJvdyAqIDY7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgdGhpcy5hdWRpZW5jZVNlZWRzLnB1c2goe1xuICAgICAgICAgIHhOb3JtOiAoaSArIDAuNSArIChyYW5kKCkgLSAwLjUpICogMC40NSkgLyBjb3VudCxcbiAgICAgICAgICByb3csXG4gICAgICAgICAgaGVpZ2h0VmFyOiAwLjg1ICsgcmFuZCgpICogMC4zNSxcbiAgICAgICAgICBwaGFzZTogcmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGltZyA9IG5ldyBJbWFnZSgpO1xuICAgIGltZy5zcmMgPSAnYXNzZXRzL2JhY2tncm91bmRzL3N0dWRpb19iYWNrZHJvcC5wbmcnO1xuICAgIGltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJhY2tkcm9wID0gaW1nO1xuICAgICAgdGhpcy5iYWNrZHJvcExvYWRlZCA9IHRydWU7XG4gICAgfTtcblxuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMjQwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclJpcHBsZShjb2xvciA9ICcjZjVjNTQyJywgYnVyc3RDb3VudCA9IDI4KTogdm9pZCB7XG4gICAgdGhpcy5yaXBwbGVzLnB1c2goeyBwcm9ncmVzczogMCwgY29sb3IgfSk7XG4gICAgY29uc3Qgc2NvcGUgPSB0aGlzLmdldFNjb3BlUmVjdCgpO1xuICAgIGNvbnN0IGN4ID0gc2NvcGUueCArIHNjb3BlLncgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBzY29wZS55ICsgc2NvcGUuaCAqIDAuNTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1cnN0Q291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGJ1cnN0Q291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM7XG4gICAgICBjb25zdCBzcGVlZCA9IDU1ICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHNjb3BlLncgKiAwLjUsXG4gICAgICAgIHk6IGN5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjgsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCAqIDAuNjUsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAqIDAuNDUgLSAyNSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjY1LFxuICAgICAgICBzaXplOiAxLjggKyBNYXRoLnJhbmRvbSgpICogMi44LFxuICAgICAgICBjb2xvcixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU3dlZXAoc3RhcnROb3JtWCA9IDApOiB2b2lkIHtcbiAgICB0aGlzLnN3ZWVwQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnN3ZWVwQmVhbVggPSBNYXRoLm1heCgtMC4wNSwgTWF0aC5taW4oMC4zNSwgc3RhcnROb3JtWCkpO1xuICAgIGNvbnN0IHNjb3BlID0gdGhpcy5nZXRTY29wZVJlY3QoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBzY29wZS54ICsgTWF0aC5yYW5kb20oKSAqIHNjb3BlLncsXG4gICAgICAgIHk6IHNjb3BlLnkgKyBNYXRoLnJhbmRvbSgpICogc2NvcGUuaCxcbiAgICAgICAgdng6IDEyMCArIE1hdGgucmFuZG9tKCkgKiAxNDAsXG4gICAgICAgIHZ5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA1MCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBzaXplOiAyICsgTWF0aC5yYW5kb20oKSAqIDIuNCxcbiAgICAgICAgY29sb3I6ICcjZmZlMzhhJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzcGF3bk92YXRpb25CdXJzdCgpOiB2b2lkIHtcbiAgICBjb25zdCBzY29wZSA9IHRoaXMuZ2V0U2NvcGVSZWN0KCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0ODsgaSsrKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHRoaXMud2lkdGgsXG4gICAgICAgIHk6IHNjb3BlLnkgKyBzY29wZS5oICsgTWF0aC5yYW5kb20oKSAqIDgwLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNjAsXG4gICAgICAgIHZ5OiAtNzAgLSBNYXRoLnJhbmRvbSgpICogMTIwLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjQgKyBNYXRoLnJhbmRvbSgpICogMS4yLFxuICAgICAgICBzaXplOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMy4yLFxuICAgICAgICBjb2xvcjogaSAlIDMgPT09IDAgPyAnI2ZmZjJiMicgOiAnI2Y1YzU0MicsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0U2NvcGVSZWN0KCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGlzU2hvcnQgPSB0aGlzLmhlaWdodCA8IDQ4MDtcbiAgICBjb25zdCB0b3BNYXJnaW4gPSBpc1Nob3J0ID8gNTAgOiA2ODtcbiAgICBjb25zdCBib3R0b21SZXNlcnZlID0gaXNTaG9ydCA/IHRoaXMuaGVpZ2h0ICogMC40OCA6IE1hdGgubWluKDMzMCwgdGhpcy5oZWlnaHQgKiAwLjQ2KTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCg5NiwgdGhpcy5oZWlnaHQgLSB0b3BNYXJnaW4gLSBib3R0b21SZXNlcnZlKTtcbiAgICBjb25zdCByaWdodFJlc2VydmUgPSB0aGlzLndpZHRoIDwgNzYwID8gNjQgOiAxMDg7XG4gICAgY29uc3QgbGVmdE1hcmdpbiA9IHRoaXMud2lkdGggPCA3NjAgPyAxNCA6IDI4O1xuICAgIHJldHVybiB7XG4gICAgICB4OiBsZWZ0TWFyZ2luLFxuICAgICAgeTogdG9wTWFyZ2luLFxuICAgICAgdzogTWF0aC5tYXgoMjIwLCB0aGlzLndpZHRoIC0gbGVmdE1hcmdpbiAtIHJpZ2h0UmVzZXJ2ZSksXG4gICAgICBoOiBhdmFpbEgsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIsIHBhcmFtczogT3NjaWxsb3Njb3BlUGFyYW1zKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjEpO1xuICAgIHRoaXMudGltZSArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyBTbW9vdGhseSB0cmFjayBoYXJtb255ICYgc3RhdGljICYgb3ZhdGlvbiByaXNlXG4gICAgY29uc3QgaGFybW9ueVJhdGUgPSA0LjI7XG4gICAgdGhpcy5oYXJtb255ICs9IChwYXJhbXMuaGFybW9ueVRhcmdldCAtIHRoaXMuaGFybW9ueSkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiBoYXJtb255UmF0ZSk7XG5cbiAgICBjb25zdCBzdGF0aWNUYXJnZXQgPSBwYXJhbXMuc3RhdGljQWN0aXZlID8gMSA6IDA7XG4gICAgdGhpcy5zdGF0aWNJbnRlbnNpdHkgKz0gKHN0YXRpY1RhcmdldCAtIHRoaXMuc3RhdGljSW50ZW5zaXR5KSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDguNSk7XG5cbiAgICBjb25zdCBvdmF0aW9uVGFyZ2V0ID0gcGFyYW1zLm92YXRpb25BY3RpdmUgPyAxIDogMDtcbiAgICB0aGlzLm92YXRpb25SaXNlICs9IChvdmF0aW9uVGFyZ2V0IC0gdGhpcy5vdmF0aW9uUmlzZSkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiAyLjQpO1xuXG4gICAgaWYgKHRoaXMuc3dlZXBBY3RpdmUpIHtcbiAgICAgIHRoaXMuc3dlZXBCZWFtWCArPSBjbGFtcGVkRHQgKiAyLjQ7XG4gICAgICBpZiAodGhpcy5zd2VlcEJlYW1YID4gMS4xNSkge1xuICAgICAgICB0aGlzLnN3ZWVwQWN0aXZlID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHJpcHBsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yaXBwbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLnJpcHBsZXNbaV0ucHJvZ3Jlc3MgKz0gY2xhbXBlZER0ICogMS4yNTtcbiAgICAgIGlmICh0aGlzLnJpcHBsZXNbaV0ucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICB0aGlzLnJpcHBsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBjbGFtcGVkRHQ7XG4gICAgICBwLnggKz0gcC52eCAqIGNsYW1wZWREdDtcbiAgICAgIHAueSArPSBwLnZ5ICogY2xhbXBlZER0O1xuICAgICAgcC52eCAqPSAwLjk4NTtcbiAgICAgIHAudnkgKj0gMC45ODU7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQW1iaWVudCBnb2xkZW4gbW90ZXMgZHVyaW5nIG92YXRpb24gb3IgaGlnaCByZXNvbmFuY2VcbiAgICBpZiAoKHBhcmFtcy5vdmF0aW9uQWN0aXZlIHx8IHBhcmFtcy5yZXNvbmFuY2UgPj0gODApICYmIHRoaXMucGFydGljbGVzLmxlbmd0aCA8IDcwICYmIE1hdGgucmFuZG9tKCkgPCBjbGFtcGVkRHQgKiAxNCkge1xuICAgICAgY29uc3Qgc2NvcGUgPSB0aGlzLmdldFNjb3BlUmVjdCgpO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHNjb3BlLnggKyBNYXRoLnJhbmRvbSgpICogc2NvcGUudyxcbiAgICAgICAgeTogc2NvcGUueSArIHNjb3BlLmggKiAoMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1KSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI0LFxuICAgICAgICB2eTogLTI4IC0gTWF0aC5yYW5kb20oKSAqIDQ0LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMS4yLFxuICAgICAgICBzaXplOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICBjb2xvcjogJyNmNWM1NDInLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcihwYXJhbXM6IE9zY2lsbG9zY29wZVBhcmFtcyk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyAxLiBTdHVkaW8gQmFja2Ryb3BcbiAgICBpZiAodGhpcy5iYWNrZHJvcExvYWRlZCAmJiB0aGlzLmJhY2tkcm9wKSB7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLmJhY2tkcm9wO1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gaW1nLndpZHRoLCBoIC8gaW1nLmhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IGltZy53aWR0aCAqIHNjYWxlO1xuICAgICAgY29uc3QgZGggPSBpbWcuaGVpZ2h0ICogc2NhbGU7XG4gICAgICBjdHguZHJhd0ltYWdlKGltZywgKHcgLSBkdykgKiAwLjUsIChoIC0gZGgpICogMC41LCBkdywgZGgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIDAsIGgpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwYzExMWInKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMTQxYzJiJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyBEYXJrIGF0bW9zcGhlcmljIHRpbnQgc28gd2F2ZWZvcm1zICYgVUkgcmVtYWluIHVsdHJhLWxlZ2libGVcbiAgICBjb25zdCBiZ092ZXJsYXkgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgaCk7XG4gICAgYmdPdmVybGF5LmFkZENvbG9yU3RvcCgwLCAncmdiYSg5LCAxMywgMjIsIDAuNTgpJyk7XG4gICAgYmdPdmVybGF5LmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDEwLCAxNSwgMjUsIDAuNDgpJyk7XG4gICAgYmdPdmVybGF5LmFkZENvbG9yU3RvcCgxLCAncmdiYSg3LCAxMCwgMTgsIDAuODQpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnT3ZlcmxheTtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBjb25zdCBzY29wZSA9IHRoaXMuZ2V0U2NvcGVSZWN0KCk7XG5cbiAgICAvLyAyLiBPc2NpbGxvc2NvcGUgR2xhc3MgRnJhbWVcbiAgICBjdHguc2F2ZSgpO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgc2NvcGUueCwgc2NvcGUueSwgc2NvcGUudywgc2NvcGUuaCwgMTQpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg4LCAxMywgMjIsIDAuNzIpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcGFyYW1zLnN0YXRpY0FjdGl2ZVxuICAgICAgPyAncmdiYSgyNDQsIDYzLCA5NCwgMC43NSknXG4gICAgICA6IHBhcmFtcy5yZXNvbmFuY2UgPj0gODBcbiAgICAgICAgPyAncmdiYSgyNDUsIDE5NywgNjYsIDAuNzgpJ1xuICAgICAgICA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMjgpJztcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIC8vIFdhcm0gZ29sZGVuIGFtYmllbnQgZ2xvdyBpbnNpZGUgb3NjaWxsb3Njb3BlIGFzIHJlc29uYW5jZSByaXNlc1xuICAgIGNvbnN0IGdsb3dBbHBoYSA9IDAuMDYgKyAocGFyYW1zLnJlc29uYW5jZSAvIDEwMCkgKiAwLjIgKyB0aGlzLm92YXRpb25SaXNlICogMC4xNjtcbiAgICBjb25zdCByYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICBzY29wZS54ICsgc2NvcGUudyAqIDAuNSxcbiAgICAgIHNjb3BlLnkgKyBzY29wZS5oICogMC41LFxuICAgICAgMTAsXG4gICAgICBzY29wZS54ICsgc2NvcGUudyAqIDAuNSxcbiAgICAgIHNjb3BlLnkgKyBzY29wZS5oICogMC41LFxuICAgICAgc2NvcGUudyAqIDAuNTgsXG4gICAgKTtcbiAgICByYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI0NSwgMTk3LCA2NiwgJHtnbG93QWxwaGEudG9GaXhlZCgzKX0pYCk7XG4gICAgcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDUsIDE5NywgNjYsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHJhZDtcbiAgICBjdHguZmlsbFJlY3Qoc2NvcGUueCwgc2NvcGUueSwgc2NvcGUudywgc2NvcGUuaCk7XG5cbiAgICAvLyAzLiBTdGFkaXVtIEF1ZGllbmNlIFNpbGhvdWV0dGVzIGF0IGJvdHRvbSBvZiBvYnNlcnZhdGlvbiB3aW5kb3dcbiAgICB0aGlzLmRyYXdBdWRpZW5jZShjdHgsIHNjb3BlLCBwYXJhbXMpO1xuXG4gICAgLy8gNC4gUHJlY2lzaW9uIE9zY2lsbG9zY29wZSBHcmlkXG4gICAgdGhpcy5kcmF3R3JpZChjdHgsIHNjb3BlKTtcblxuICAgIC8vIDUuIEhhcm1vbmljIFJpcHBsZXNcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yaXBwbGVzKSB7XG4gICAgICBjb25zdCByeCA9IHNjb3BlLnggKyBzY29wZS53ICogMC41O1xuICAgICAgY29uc3QgcnkgPSBzY29wZS55ICsgc2NvcGUuaCAqIDAuNTtcbiAgICAgIGNvbnN0IHJhZGl1c1ggPSBzY29wZS53ICogMC41NiAqIHIucHJvZ3Jlc3M7XG4gICAgICBjb25zdCByYWRpdXNZID0gc2NvcGUuaCAqIDAuNTUgKiByLnByb2dyZXNzO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKHJ4LCByeSwgTWF0aC5tYXgoMSwgcmFkaXVzWCksIE1hdGgubWF4KDEsIHJhZGl1c1kpLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSByLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gKDEgLSByLnByb2dyZXNzKSAqIDAuNjU7XG4gICAgICBjdHgubGluZVdpZHRoID0gMyAqICgxIC0gci5wcm9ncmVzcykgKyAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA2LiBQcmltYXJ5ICYgU2Vjb25kYXJ5IENhZGVuY2UgV2F2ZWZvcm1zXG4gICAgdGhpcy5kcmF3V2F2ZWZvcm1zKGN0eCwgc2NvcGUsIHBhcmFtcyk7XG5cbiAgICAvLyA3LiBKYXJnb24gU3RhdGljIEludGVyZmVyZW5jZSBMYXllclxuICAgIGlmICh0aGlzLnN0YXRpY0ludGVuc2l0eSA+IDAuMDIpIHtcbiAgICAgIHRoaXMuZHJhd1N0YXRpY0ludGVyZmVyZW5jZShjdHgsIHNjb3BlLCB0aGlzLnN0YXRpY0ludGVuc2l0eSk7XG4gICAgfVxuXG4gICAgLy8gOC4gQWNvdXN0aWMgU3dlZXAgQmVhbVxuICAgIGlmICh0aGlzLnN3ZWVwQWN0aXZlKSB7XG4gICAgICBjb25zdCBieCA9IHNjb3BlLnggKyB0aGlzLnN3ZWVwQmVhbVggKiBzY29wZS53O1xuICAgICAgY29uc3QgYmVhbVcgPSBNYXRoLm1heCg1NCwgc2NvcGUudyAqIDAuMTIpO1xuICAgICAgY29uc3QgYmVhbUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoYnggLSBiZWFtVywgMCwgYnggKyBiZWFtVyAqIDAuNCwgMCk7XG4gICAgICBiZWFtR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjQ1LCAxOTcsIDY2LCAwKScpO1xuICAgICAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDAuNjUsICdyZ2JhKDI0NSwgMTk3LCA2NiwgMC4zNSknKTtcbiAgICAgIGJlYW1HcmFkLmFkZENvbG9yU3RvcCgwLjg4LCAncmdiYSgyNTUsIDI0NSwgMTk2LCAwLjg1KScpO1xuICAgICAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI0NSwgMTk3LCA2NiwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBiZWFtR3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdChieCAtIGJlYW1XLCBzY29wZS55LCBiZWFtVyAqIDEuNCwgc2NvcGUuaCk7XG4gICAgfVxuXG4gICAgLy8gOS4gT3JhdG9yIExlbnMgT3B0aWNhbCBSZXRpY2xlIGluc2lkZSBzY29wZVxuICAgIGlmIChwYXJhbXMubGVuc0FjdGl2ZSkge1xuICAgICAgY29uc3QgbHggPSBzY29wZS54ICsgTWF0aC5tYXgoMC4xLCBNYXRoLm1pbigwLjksIHBhcmFtcy5wb2ludGVyWCkpICogc2NvcGUudztcbiAgICAgIGNvbnN0IGx5ID0gc2NvcGUueSArIHNjb3BlLmggKiAwLjU7XG4gICAgICBjb25zdCBsciA9IE1hdGgubWluKHNjb3BlLmggKiAwLjQyLCA2OCk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyMjcsIDEzOCwgMC43MiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNF0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhseCwgbHksIGxyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhseCAtIGxyIC0gMTAsIGx5KTtcbiAgICAgIGN0eC5saW5lVG8obHggLSBsciArIDYsIGx5KTtcbiAgICAgIGN0eC5tb3ZlVG8obHggKyBsciAtIDYsIGx5KTtcbiAgICAgIGN0eC5saW5lVG8obHggKyBsciArIDEwLCBseSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAxMC4gRmxvYXRpbmcgR29sZGVuIFBhcnRpY2xlcyAocmVuZGVyZWQgYWJvdmUgZnJhbWUpXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGguc2luKChwLmxpZmUgLyBwLm1heExpZmUpICogTWF0aC5QSSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgYWxwaGEgKiAwLjkpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0F1ZGllbmNlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNjb3BlOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB3OiBudW1iZXI7IGg6IG51bWJlciB9LFxuICAgIHBhcmFtczogT3NjaWxsb3Njb3BlUGFyYW1zLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlQm90dG9tID0gc2NvcGUueSArIHNjb3BlLmg7XG4gICAgY29uc3QgcmVzTm9ybSA9IHBhcmFtcy5yZXNvbmFuY2UgLyAxMDA7XG5cbiAgICAvLyBTdWJ0bGUgc3RhZGl1bSBzcG90bGlnaHRzIHN3ZWVwaW5nIGR1cmluZyBoaWdoIHJlc29uYW5jZSBvciBvdmF0aW9uXG4gICAgaWYgKHJlc05vcm0gPiAwLjU1IHx8IHRoaXMub3ZhdGlvblJpc2UgPiAwLjA1KSB7XG4gICAgICBjb25zdCBzcG90QWxwaGEgPSBNYXRoLm1heCgwLCAocmVzTm9ybSAtIDAuNTUpICogMC4yMiArIHRoaXMub3ZhdGlvblJpc2UgKiAwLjI0KTtcbiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgMzsgcysrKSB7XG4gICAgICAgIGNvbnN0IG9yaWdpblggPSBzY29wZS54ICsgc2NvcGUudyAqICgwLjIgKyBzICogMC4zKTtcbiAgICAgICAgY29uc3Qgc3dheSA9IE1hdGguc2luKHRoaXMudGltZSAqICgwLjcgKyBzICogMC4yKSArIHMpICogc2NvcGUudyAqIDAuMTI7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQob3JpZ2luWCwgc2NvcGUueSwgb3JpZ2luWCArIHN3YXksIGJhc2VCb3R0b20pO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDIyNCwgMTMwLCAke3Nwb3RBbHBoYS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAyMjQsIDEzMCwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhvcmlnaW5YIC0gMTIsIHNjb3BlLnkpO1xuICAgICAgICBjdHgubGluZVRvKG9yaWdpblggKyAxMiwgc2NvcGUueSk7XG4gICAgICAgIGN0eC5saW5lVG8ob3JpZ2luWCArIHN3YXkgKyA3MCwgYmFzZUJvdHRvbSk7XG4gICAgICAgIGN0eC5saW5lVG8ob3JpZ2luWCArIHN3YXkgLSA3MCwgYmFzZUJvdHRvbSk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEcmF3IDMgcm93cyBvZiBhdWRpZW5jZSBzaWxob3VldHRlc1xuICAgIGZvciAoY29uc3QgcGVyc29uIG9mIHRoaXMuYXVkaWVuY2VTZWVkcykge1xuICAgICAgY29uc3QgcHggPSBzY29wZS54ICsgcGVyc29uLnhOb3JtICogc2NvcGUudztcbiAgICAgIGNvbnN0IHJvd09mZnNldCA9ICgyIC0gcGVyc29uLnJvdykgKiA4O1xuICAgICAgLy8gU3RhbmRpbmcgd2F2ZSByaXNlcyBsZWZ0LXRvLXJpZ2h0IGR1cmluZyBvdmF0aW9uXG4gICAgICBjb25zdCB3YXZlRGVsYXkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0aGlzLm92YXRpb25SaXNlICogMS40NSAtIHBlcnNvbi54Tm9ybSAqIDAuNDUpKTtcbiAgICAgIGNvbnN0IGNoZWVyQm91bmNlID0gd2F2ZURlbGF5ID4gMC4yID8gTWF0aC5hYnMoTWF0aC5zaW4odGhpcy50aW1lICogNi41ICsgcGVyc29uLnBoYXNlKSkgKiA0ICogd2F2ZURlbGF5IDogMDtcbiAgICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiAxLjYgKyBwZXJzb24ucGhhc2UpICogKDEuMiArIHJlc05vcm0gKiAxLjYpO1xuXG4gICAgICBjb25zdCBzdGFuZExpZnQgPSB3YXZlRGVsYXkgKiAxNiAqIHBlcnNvbi5oZWlnaHRWYXI7XG4gICAgICBjb25zdCBzaG91bGRlckggPSAoMTIgKyBwZXJzb24ucm93ICogMykgKiBwZXJzb24uaGVpZ2h0VmFyICsgc3RhbmRMaWZ0O1xuICAgICAgY29uc3QgaGVhZFIgPSAoMy40ICsgcGVyc29uLnJvdyAqIDAuNykgKiBwZXJzb24uaGVpZ2h0VmFyO1xuICAgICAgY29uc3QgcHkgPSBiYXNlQm90dG9tIC0gcm93T2Zmc2V0IC0gY2hlZXJCb3VuY2U7XG5cbiAgICAgIC8vIFNpbGhvdWV0dGUgYm9keVxuICAgICAgY29uc3Qgc2hhZGUgPSAxMiArIHBlcnNvbi5yb3cgKiA1O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2IoJHtzaGFkZX0sICR7c2hhZGUgKyA0fSwgJHtzaGFkZSArIDExfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UocHggKyBzd2F5LCBweSwgaGVhZFIgKiAyLjEsIHNob3VsZGVySCAqIDAuNjUsIDAsIE1hdGguUEksIDApO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gSGVhZFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCArIHN3YXksIHB5IC0gc2hvdWxkZXJIICogMC42NSAtIGhlYWRSICogMC41LCBoZWFkUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gV2FybSBnb2xkZW4gcmltIGxpZ2h0IG9uIHNob3VsZGVycy9oZWFkIGFzIHJlc29uYW5jZSBjbGltYnNcbiAgICAgIGlmIChyZXNOb3JtID4gMC4zNSB8fCB3YXZlRGVsYXkgPiAwLjEpIHtcbiAgICAgICAgY29uc3QgcmltQWxwaGEgPSBNYXRoLm1pbigwLjg1LCAocmVzTm9ybSAtIDAuMykgKiAwLjU1ICsgd2F2ZURlbGF5ICogMC41NSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI0NSwgMTk3LCA2NiwgJHtyaW1BbHBoYS50b0ZpeGVkKDIpfSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS4xO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHggKyBzd2F5LCBweSAtIHNob3VsZGVySCAqIDAuNjUgLSBoZWFkUiAqIDAuNSwgaGVhZFIsIE1hdGguUEkgKiAxLjEsIE1hdGguUEkgKiAxLjkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R3JpZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2NvcGU6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMTEpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcblxuICAgIGNvbnN0IGNvbHMgPSAxMDtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IGNvbHM7IGkrKykge1xuICAgICAgY29uc3QgZ3ggPSBzY29wZS54ICsgKHNjb3BlLncgKiBpKSAvIGNvbHM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGd4LCBzY29wZS55KTtcbiAgICAgIGN0eC5saW5lVG8oZ3gsIHNjb3BlLnkgKyBzY29wZS5oKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjb25zdCByb3dzID0gNDtcbiAgICBmb3IgKGxldCBqID0gMTsgaiA8IHJvd3M7IGorKykge1xuICAgICAgY29uc3QgZ3kgPSBzY29wZS55ICsgKHNjb3BlLmggKiBqKSAvIHJvd3M7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHNjb3BlLngsIGd5KTtcbiAgICAgIGN0eC5saW5lVG8oc2NvcGUueCArIHNjb3BlLncsIGd5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBDZW50ZXIgemVyby1heGlzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ1LCAxOTcsIDY2LCAwLjIyKSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oc2NvcGUueCwgc2NvcGUueSArIHNjb3BlLmggKiAwLjUpO1xuICAgIGN0eC5saW5lVG8oc2NvcGUueCArIHNjb3BlLncsIHNjb3BlLnkgKyBzY29wZS5oICogMC41KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTdWJ0bGUgdGVjaG5pY2FsIGNhbGlicmF0aW9uIGxhYmVsc1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjQ1KSc7XG4gICAgY3R4LmZvbnQgPSAnMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFRleHQoJ0NILTEgQ0FERU5DRScsIHNjb3BlLnggKyAxMiwgc2NvcGUueSArIDE2KTtcbiAgICBjdHguZmlsbFRleHQoJ1NZTU1FVFJZIExPQ0snLCBzY29wZS54ICsgc2NvcGUudyAtIDk0LCBzY29wZS55ICsgMTYpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdXYXZlZm9ybXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2NvcGU6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyIH0sXG4gICAgcGFyYW1zOiBPc2NpbGxvc2NvcGVQYXJhbXMsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG1pZFkgPSBzY29wZS55ICsgc2NvcGUuaCAqIDAuNDY7XG4gICAgY29uc3QgYW1wID0gc2NvcGUuaCAqICgwLjE2ICsgdGhpcy5oYXJtb255ICogMC4xNyArIHRoaXMub3ZhdGlvblJpc2UgKiAwLjA2KTtcbiAgICBjb25zdCBzY2hlbWVNZXRhID0gU0NIRU1FU1twYXJhbXMuc2NoZW1lXTtcbiAgICBjb25zdCBzYW1wbGVzID0gMTQwO1xuXG4gICAgLy8gQ29tcHV0ZSBoYXJtb25pYyB2cyBqYWdnZWQgd2F2ZSBwb2ludFxuICAgIGNvbnN0IGV2YWxXYXZlID0gKHU6IG51bWJlciwgdHJhY2tPZmZzZXQ6IG51bWJlcik6IG51bWJlciA9PiB7XG4gICAgICBjb25zdCBlbnZlbG9wZSA9IE1hdGguc2luKHUgKiBNYXRoLlBJKTsgLy8gc21vb3RoIHRhcGVyIGF0IGVkZ2VzXG4gICAgICBjb25zdCB0ID0gdGhpcy50aW1lO1xuXG4gICAgICAvLyBNZXNzeSBqYWdnZWQgZmxhdC1saW5lIHdhdmVmb3JtXG4gICAgICBjb25zdCBqYWdnZWQgPVxuICAgICAgICAoTWF0aC5zaW4odSAqIDI5ICsgdCAqIDQuMikgKiAwLjMyICtcbiAgICAgICAgICBNYXRoLnNpbih1ICogNjEgLSB0ICogNi41KSAqIDAuMjIgK1xuICAgICAgICAgIE1hdGguY29zKHUgKiAxMDMgKyB0ICogOS4xKSAqIDAuMTYgK1xuICAgICAgICAgICgoTWF0aC5zaW4odSAqIDE5ICsgdCAqIDIuMSkgPiAwID8gMSA6IC0xKSAqIDAuMTQpKSAqXG4gICAgICAgIGFtcCAqXG4gICAgICAgIDAuNzI7XG5cbiAgICAgIC8vIFNtb290aCBnb2xkZW4gc3ltbWV0cnkgd2F2ZSB0YWlsb3JlZCB0byByaGV0b3JpY2FsIHNjaGVtZVxuICAgICAgbGV0IHB1cmUgPSAwO1xuICAgICAgc3dpdGNoIChwYXJhbXMuc2NoZW1lKSB7XG4gICAgICAgIGNhc2UgJ2FuYXBob3JhJzoge1xuICAgICAgICAgIC8vIDMgcmVwZWF0aW5nIGdvbGRlbiBwdWxzZSBjcmVzdHNcbiAgICAgICAgICBjb25zdCBiZWF0ID0gTWF0aC5wb3coTWF0aC5hYnMoTWF0aC5zaW4odSAqIE1hdGguUEkgKiAzIC0gdCAqIDEuNCkpLCAwLjc1KTtcbiAgICAgICAgICBwdXJlID0gTWF0aC5zaW4odSAqIE1hdGguUEkgKiA2IC0gdCAqIDMuMCArIHRyYWNrT2Zmc2V0KSAqIGJlYXQgKiBhbXA7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgICAgY2FzZSAnYW50aXRoZXNpcyc6IHtcbiAgICAgICAgICAvLyBPcHBvc2luZyBtaXJyb3JlZCBsb2Jlc1xuICAgICAgICAgIGNvbnN0IHNpZ24gPSB1IDwgMC41ID8gMSA6IC0xO1xuICAgICAgICAgIHB1cmUgPSBNYXRoLnNpbih1ICogTWF0aC5QSSAqIDQgLSB0ICogMi42ICsgdHJhY2tPZmZzZXQpICogYW1wICogKDAuODUgKyAwLjE1ICogc2lnbik7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgICAgY2FzZSAncGFyYWxsZWxpc20nOiB7XG4gICAgICAgICAgLy8gVHdpbiBzeW5jaHJvbml6ZWQgY2FycmllciB3YXZlc1xuICAgICAgICAgIHB1cmUgPSBNYXRoLnNpbih1ICogTWF0aC5QSSAqIDUgLSB0ICogMi44KSAqIGFtcCAqIDAuODUgKyB0cmFja09mZnNldCAqIGFtcCAqIDAuMjg7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgICAgY2FzZSAnY2hpYXNtdXMnOiB7XG4gICAgICAgICAgLy8gQUIgLT4gQkEgc3ltbWV0cmljIG1pcnJvciBlbnZlbG9wZSBhcm91bmQgdSA9IDAuNVxuICAgICAgICAgIGNvbnN0IGRpc3RGcm9tQ2VudGVyID0gTWF0aC5hYnModSAtIDAuNSkgKiAyO1xuICAgICAgICAgIHB1cmUgPSBNYXRoLmNvcyhkaXN0RnJvbUNlbnRlciAqIE1hdGguUEkgKiAzIC0gdCAqIDIuNiArIHRyYWNrT2Zmc2V0KSAqIGFtcDtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgICBjYXNlICdyaGV0b3JpY2FsX3F1ZXN0aW9uJzoge1xuICAgICAgICAgIC8vIFJpc2luZyBpbmZsZWN0aW9uIGN1cnZlIHRvd2FyZCByaWdodFxuICAgICAgICAgIGNvbnN0IHJpc2UgPSAodSAtIDAuNSkgKiBhbXAgKiAwLjU1O1xuICAgICAgICAgIHB1cmUgPSBNYXRoLnNpbih1ICogTWF0aC5QSSAqIDQgLSB0ICogMi41ICsgdHJhY2tPZmZzZXQpICogYW1wICogMC43NSAtIHJpc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQWRkIHN0YXRpYyBub2lzZSBzcGlrZXMgaWYgSmFyZ29uIFN0YXRpYyBpcyBhY3RpdmVcbiAgICAgIGNvbnN0IHN0YXRpY05vaXNlID1cbiAgICAgICAgdGhpcy5zdGF0aWNJbnRlbnNpdHkgPiAwLjAxXG4gICAgICAgICAgPyAoTWF0aC5zaW4odSAqIDE0NyArIHQgKiAyOCkgKiBNYXRoLmNvcyh1ICogODMgLSB0ICogMTkpKSAqIGFtcCAqIDAuOTUgKiB0aGlzLnN0YXRpY0ludGVuc2l0eVxuICAgICAgICAgIDogMDtcblxuICAgICAgcmV0dXJuIG1pZFkgKyAoamFnZ2VkICogKDEgLSB0aGlzLmhhcm1vbnkpICsgcHVyZSAqIHRoaXMuaGFybW9ueSkgKiBlbnZlbG9wZSArIHN0YXRpY05vaXNlO1xuICAgIH07XG5cbiAgICAvLyBEcmF3IHNlY29uZGFyeSBoYXJtb25pYyBlY2hvIHdhdmUgKGdsb3dpbmcgc2NoZW1lIGNvbG9yKVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNhbXBsZXM7IGkrKykge1xuICAgICAgY29uc3QgdSA9IGkgLyBzYW1wbGVzO1xuICAgICAgY29uc3QgeCA9IHNjb3BlLnggKyB1ICogc2NvcGUudztcbiAgICAgIGNvbnN0IHkgPSBldmFsV2F2ZSh1LCBNYXRoLlBJICogMC41NSk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcGFyYW1zLnN0YXRpY0FjdGl2ZSA/ICdyZ2JhKDU2LCAxODksIDI0OCwgMC41NSknIDogc2NoZW1lTWV0YS5jb2xvcjtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjI1ICsgdGhpcy5oYXJtb255ICogMC40NTtcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIERyYXcgcHJpbWFyeSBnbG93aW5nIGdvbGRlbiBjYWRlbmNlIHdhdmVcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHUgPSBpIC8gc2FtcGxlcztcbiAgICAgIGNvbnN0IHggPSBzY29wZS54ICsgdSAqIHNjb3BlLnc7XG4gICAgICBjb25zdCB5ID0gZXZhbFdhdmUodSwgMCk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY29uc3Qgd2F2ZUNvbG9yID0gcGFyYW1zLnN0YXRpY0FjdGl2ZVxuICAgICAgPyAnI2ZiNzE4NSdcbiAgICAgIDogdGhpcy5oYXJtb255ID4gMC41NVxuICAgICAgICA/ICcjZjVjNTQyJ1xuICAgICAgICA6ICcjY2JkNWUxJztcblxuICAgIGN0eC5zaGFkb3dDb2xvciA9IHBhcmFtcy5zdGF0aWNBY3RpdmUgPyAncmdiYSgyNDQsIDYzLCA5NCwgMC44NSknIDogJ3JnYmEoMjQ1LCAxOTcsIDY2LCAwLjg1KSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMCArIHRoaXMuaGFybW9ueSAqIDE0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHdhdmVDb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi42ICsgdGhpcy5oYXJtb255ICogMS40O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENyaXNwIGJyaWdodCBpbm5lciBjb3JlIGxpbmVcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcGFyYW1zLnN0YXRpY0FjdGl2ZSA/ICcjZmZlNGU2JyA6ICcjZmZmOGRjJztcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjU1ICsgdGhpcy5oYXJtb255ICogMC4zNTtcbiAgICBjdHgubGluZVdpZHRoID0gMS4xO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhdGljSW50ZXJmZXJlbmNlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNjb3BlOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB3OiBudW1iZXI7IGg6IG51bWJlciB9LFxuICAgIGludGVuc2l0eTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGJhcnMgPSA5O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYmFyczsgaSsrKSB7XG4gICAgICBjb25zdCBwaGFzZSA9IE1hdGguc2luKHRoaXMudGltZSAqIDE5ICsgaSAqIDcuMyk7XG4gICAgICBpZiAocGhhc2UgPiAwLjE1KSB7XG4gICAgICAgIGNvbnN0IHkgPSBzY29wZS55ICsgKChpICsgMC41KSAvIGJhcnMpICogc2NvcGUuaCArIE1hdGguc2luKHRoaXMudGltZSAqIDQwICsgaSkgKiA2O1xuICAgICAgICBjb25zdCBiYXJIID0gMiArIChpICUgMykgKiAyO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gaSAlIDIgPT09IDBcbiAgICAgICAgICA/IGByZ2JhKDI0NCwgNjMsIDk0LCAkeygwLjI4ICogaW50ZW5zaXR5KS50b0ZpeGVkKDIpfSlgXG4gICAgICAgICAgOiBgcmdiYSg1NiwgMTg5LCAyNDgsICR7KDAuMjQgKiBpbnRlbnNpdHkpLnRvRml4ZWQoMil9KWA7XG4gICAgICAgIGN0eC5maWxsUmVjdChzY29wZS54LCB5LCBzY29wZS53LCBiYXJIKTtcbiAgICAgIH1cbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHgubGluZVRvKHggKyB3IC0gciwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcik7XG4gICAgY3R4LmxpbmVUbyh4ICsgdywgeSArIGggLSByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSArIGgsIHggKyB3IC0gciwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHIsIHkgKyBoKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5ICsgaCwgeCwgeSArIGggLSByKTtcbiAgICBjdHgubGluZVRvKHgsIHkgKyByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgciwgeSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgTWFzdGVyY2xhc3NFbnRyeSwgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2NhZGVuY2Vfd2F2ZV9sYWJfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RSZXNvbmFuY2U6IDAsXG4gIGNvbXBsZXRlZFJlaGVhcnNhbElkczogW10sXG4gIG1hc3RlcmNsYXNzZXM6IFtdLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBzYW5pdGl6ZU1hc3RlcmNsYXNzKHJhdzogdW5rbm93bik6IE1hc3RlcmNsYXNzRW50cnkgfCBudWxsIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHJldHVybiBudWxsO1xuICBjb25zdCBvYmogPSByYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIGlmICh0eXBlb2Ygb2JqLmlkICE9PSAnc3RyaW5nJyB8fCB0eXBlb2Ygb2JqLnRpdGxlICE9PSAnc3RyaW5nJykgcmV0dXJuIG51bGw7XG4gIHJldHVybiB7XG4gICAgaWQ6IG9iai5pZCxcbiAgICByZWhlYXJzYWxJZDogdHlwZW9mIG9iai5yZWhlYXJzYWxJZCA9PT0gJ3N0cmluZycgPyBvYmoucmVoZWFyc2FsSWQgOiAndW5rbm93bicsXG4gICAgdGl0bGU6IG9iai50aXRsZSxcbiAgICB2ZW51ZTogdHlwZW9mIG9iai52ZW51ZSA9PT0gJ3N0cmluZycgPyBvYmoudmVudWUgOiAnQnJvYWRjYXN0IFN0dWRpbycsXG4gICAgcmVzb25hbmNlOiBOdW1iZXIuaXNGaW5pdGUob2JqLnJlc29uYW5jZSkgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE51bWJlcihvYmoucmVzb25hbmNlKSkpIDogODAsXG4gICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShvYmouc2NvcmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKG9iai5zY29yZSkpIDogMCxcbiAgICBkZXZpY2VzOiBBcnJheS5pc0FycmF5KG9iai5kZXZpY2VzKSA/IG9iai5kZXZpY2VzLmZpbHRlcigoZCk6IGQgaXMgTWFzdGVyY2xhc3NFbnRyeVsnZGV2aWNlcyddW251bWJlcl0gPT4gdHlwZW9mIGQgPT09ICdzdHJpbmcnKSA6IFtdLFxuICAgIHRyYW5zY3JpcHRMaW5lczogQXJyYXkuaXNBcnJheShvYmoudHJhbnNjcmlwdExpbmVzKVxuICAgICAgPyBvYmoudHJhbnNjcmlwdExpbmVzLmZpbHRlcigobCk6IGwgaXMgc3RyaW5nID0+IHR5cGVvZiBsID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gICAgYXJjaGl2ZWRBdDogTnVtYmVyLmlzRmluaXRlKG9iai5hcmNoaXZlZEF0KSA/IE51bWJlcihvYmouYXJjaGl2ZWRBdCkgOiBEYXRlLm5vdygpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZExhYlNhdmUoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPiB8IG51bGw+KFNUT1JBR0VfS0VZLCBudWxsKTtcbiAgICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cbiAgICBjb25zdCBtYXN0ZXJjbGFzc2VzID0gQXJyYXkuaXNBcnJheShyYXcubWFzdGVyY2xhc3NlcylcbiAgICAgID8gcmF3Lm1hc3RlcmNsYXNzZXMubWFwKHNhbml0aXplTWFzdGVyY2xhc3MpLmZpbHRlcigobSk6IG0gaXMgTWFzdGVyY2xhc3NFbnRyeSA9PiBtICE9PSBudWxsKS5zbGljZSgwLCAyMClcbiAgICAgIDogW107XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcuaGlnaFNjb3JlKSkgOiAwLFxuICAgICAgYmVzdFJlc29uYW5jZTogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0UmVzb25hbmNlKVxuICAgICAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTnVtYmVyKHJhdy5iZXN0UmVzb25hbmNlKSkpXG4gICAgICAgIDogMCxcbiAgICAgIGNvbXBsZXRlZFJlaGVhcnNhbElkczogQXJyYXkuaXNBcnJheShyYXcuY29tcGxldGVkUmVoZWFyc2FsSWRzKVxuICAgICAgICA/IHJhdy5jb21wbGV0ZWRSZWhlYXJzYWxJZHMuZmlsdGVyKCh4KTogeCBpcyBzdHJpbmcgPT4gdHlwZW9mIHggPT09ICdzdHJpbmcnKVxuICAgICAgICA6IFtdLFxuICAgICAgbWFzdGVyY2xhc3NlcyxcbiAgICAgIG11dGVkOiBCb29sZWFuKHJhdy5tdXRlZCksXG4gICAgfTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0TGFiU2F2ZShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShTVE9SQUdFX0tFWSwgZGF0YSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIE5vbi1mYXRhbCBpbiBzYW5kYm94ZWQgcHJldmlld1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kTGFiQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTVE9SQUdFX0tFWV06IGdldFNuYXBzaG90KCkgfSksIHtcbiAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICBrZXk6IFNUT1JBR0VfS0VZLFxuICB9KTtcbn1cbiIsICJpbXBvcnQgeyBSRUhFQVJTQUxTLCBTQ0hFTUVTLCBTQ0hFTUVfT1JERVIgfSBmcm9tICcuL2RhdGEvcmVoZWFyc2Fscyc7XG5pbXBvcnQgeyBTdHVkaW9BdWRpbyB9IGZyb20gJy4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBPc2NpbGxvc2NvcGVSZW5kZXJlciB9IGZyb20gJy4vc3lzdGVtcy9vc2NpbGxvc2NvcGUnO1xuaW1wb3J0IHsgYmluZExhYkF1dG9TYXZlLCBERUZBVUxUX1NBVkUsIGxvYWRMYWJTYXZlLCBwZXJzaXN0TGFiU2F2ZSB9IGZyb20gJy4vc3lzdGVtcy9zdG9yYWdlJztcbmltcG9ydCB0eXBlIHtcbiAgRXhjZXJwdFN0ZXAsXG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBNYXN0ZXJjbGFzc0VudHJ5LFxuICBSZWhlYXJzYWwsXG4gIFJldmlzaW9uT3B0aW9uLFxuICBSaGV0b3JpY2FsU2NoZW1lLFxuICBTYXZlRGF0YSxcbiAgU3BlZWNoRXhjZXJwdCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNsYXNzIENhZGVuY2VXYXZlTGFiIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHJlbmRlcmVyOiBPc2NpbGxvc2NvcGVSZW5kZXJlcjtcbiAgcHJpdmF0ZSBhdWRpbzogU3R1ZGlvQXVkaW87XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gR2FtZSBTdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcmVoZWFyc2FsSW5kZXggPSAwO1xuICBwcml2YXRlIGV4Y2VycHRJbmRleCA9IDA7XG4gIHByaXZhdGUgc3RlcDogRXhjZXJwdFN0ZXAgPSAnaGlnaGxpZ2h0X2NsYXNzaWZ5JztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgcmVzb25hbmNlID0gNDY7XG4gIHByaXZhdGUgaGFybW9ueVRhcmdldCA9IDAuMjU7XG4gIHByaXZhdGUgbGVuc0FjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHN0YXRpY0FjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHN0YXRpY1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBzdGF0aWNTY2hlZHVsZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzZWxlY3RlZFNlZ21lbnRJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSB0dW5lZExpbmVzOiBzdHJpbmdbXSA9IFtdO1xuICBwcml2YXRlIGxhc3RGZWVkYmFjayA9ICcnO1xuICBwcml2YXRlIGxhc3RDaG9zZW5SZXZpc2lvbiA9ICcnO1xuICBwcml2YXRlIHBvaW50ZXJYID0gMC41O1xuICBwcml2YXRlIHBvaW50ZXJZID0gMC41O1xuXG4gIC8vIFN3aXBlIGdlc3R1cmUgc3RhdGUgZm9yIEFjb3VzdGljIFN3ZWVwXG4gIHByaXZhdGUgc3dpcGVEb3duID0gZmFsc2U7XG4gIHByaXZhdGUgc3dpcGVTdGFydFggPSAwO1xuICBwcml2YXRlIHN3aXBlU3RhcnRZID0gMDtcblxuICAvLyBUb2FzdCB0aW1lclxuICBwcml2YXRlIHRvYXN0VGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQW5pbWF0aW9uIGxvb3BcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdEZyYW1lTXMgPSAwO1xuICBwcml2YXRlIGdhbWVwYWRDb29sZG93biA9IDA7XG5cbiAgLy8gRE9NIEVsZW1lbnRzXG4gIHByaXZhdGUgZWxUb3BCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWJhcicpITtcbiAgcHJpdmF0ZSBlbFN0YWdlUm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlLXJvdycpITtcbiAgcHJpdmF0ZSBlbENvbnNvbGVEZWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnNvbGUtZGVjaycpITtcbiAgcHJpdmF0ZSBlbFRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGVsT3ZhdGlvbk92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZhdGlvbi1vdmVybGF5JykhO1xuICBwcml2YXRlIGVsQXJjaGl2ZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXJjaGl2ZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGVsR3VpZGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLW92ZXJsYXknKSE7XG5cbiAgcHJpdmF0ZSBlbE9uQWlyUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvbi1haXItcGlsbCcpITtcbiAgcHJpdmF0ZSBlbE9uQWlyVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvbi1haXItdGV4dCcpITtcbiAgcHJpdmF0ZSBlbFJlaGVhcnNhbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlaGVhcnNhbC10aXRsZScpITtcbiAgcHJpdmF0ZSBlbEV4Y2VycHRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdleGNlcnB0LWJhZGdlJykhO1xuICBwcml2YXRlIGVsU2NvcmVWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUtdmFsJykhO1xuICBwcml2YXRlIGVsU3RyZWFrVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0cmVhay12YWwnKSE7XG4gIHByaXZhdGUgZWxWdUZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndnUtZmlsbCcpITtcbiAgcHJpdmF0ZSBlbFZ1VmFsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndnUtdmFsdWUnKSE7XG4gIHByaXZhdGUgZWxTdGF0aWNCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdGljLWJhbm5lcicpITtcbiAgcHJpdmF0ZSBlbFRvYXN0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWJhbm5lcicpITtcblxuICBwcml2YXRlIGVsVHJhbnNjcmlwdEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmFuc2NyaXB0LWtpY2tlcicpITtcbiAgcHJpdmF0ZSBlbFN0ZXBJbnN0cnVjdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGVwLWluc3RydWN0aW9uJykhO1xuICBwcml2YXRlIGVsVHJhbnNjcmlwdEJveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmFuc2NyaXB0LWJveCcpITtcbiAgcHJpdmF0ZSBlbEZsYXRMaW5lQm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZsYXQtbGluZS1ib3gnKSE7XG4gIHByaXZhdGUgZWxGbGF0TGluZUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZsYXQtbGluZS1sYWJlbCcpITtcbiAgcHJpdmF0ZSBlbEZsYXRMaW5lVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmbGF0LWxpbmUtdGV4dCcpITtcbiAgcHJpdmF0ZSBlbERlY2tLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVjay1raWNrZXInKSE7XG4gIHByaXZhdGUgZWxEZWNrU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlY2stc3ViJykhO1xuICBwcml2YXRlIGVsRGVja0JvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVjay1ib2R5JykhO1xuXG4gIHByaXZhdGUgZWxCdG5MZW5zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sZW5zJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5Td2VlcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3dlZXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bkFyY2hpdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFyY2hpdmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bkd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5UaXRsZUFyY2hpdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWFyY2hpdmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsT3ZLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZhdGlvbi1raWNrZXInKSE7XG4gIHByaXZhdGUgZWxPdlRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292YXRpb24tdGl0bGUnKSE7XG4gIHByaXZhdGUgZWxPdlN1YnRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292YXRpb24tc3VidGl0bGUnKSE7XG4gIHByaXZhdGUgZWxPdlJlc29uYW5jZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdi1yZXNvbmFuY2UnKSE7XG4gIHByaXZhdGUgZWxPdlNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292LXNjb3JlJykhO1xuICBwcml2YXRlIGVsT3ZTdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3Ytc3RhdHVzJykhO1xuICBwcml2YXRlIGVsT3ZUcmFuc2NyaXB0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292LXRyYW5zY3JpcHQnKSE7XG4gIHByaXZhdGUgZWxBcmNoaXZlTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcmNoaXZlLWxpc3QnKSE7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcGUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBPc2NpbGxvc2NvcGVSZW5kZXJlcih0aGlzLmNhbnZhcyk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBTdHVkaW9BdWRpbyhmYWxzZSk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdm9pZCB0aGlzLmluaXRBc3luYygpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBpbml0QXN5bmMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICAgIHRoaXMuc2F2ZURhdGEgPSBhd2FpdCBsb2FkTGFiU2F2ZSgpO1xuICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQodGhpcy5zYXZlRGF0YS5tdXRlZCk7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgdGhpcy51cGRhdGVBcmNoaXZlQ291bnRCYWRnZXMoKTtcbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBiaW5kTGFiQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlRGF0YSk7XG5cbiAgICB0aGlzLmxhc3RGcmFtZU1zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5sb29wKHRoaXMubGFzdEZyYW1lTXMpO1xuICB9XG5cbiAgcHJpdmF0ZSBjdXJyZW50UmVoZWFyc2FsKCk6IFJlaGVhcnNhbCB7XG4gICAgcmV0dXJuIFJFSEVBUlNBTFNbdGhpcy5yZWhlYXJzYWxJbmRleCAlIFJFSEVBUlNBTFMubGVuZ3RoXTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudEV4Y2VycHQoKTogU3BlZWNoRXhjZXJwdCB7XG4gICAgY29uc3QgcmVoID0gdGhpcy5jdXJyZW50UmVoZWFyc2FsKCk7XG4gICAgcmV0dXJuIHJlaC5leGNlcnB0c1tNYXRoLm1pbih0aGlzLmV4Y2VycHRJbmRleCwgcmVoLmV4Y2VycHRzLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5yZW5kZXJlci5yZXNpemUoKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JlZm9yZXVubG9hZCcsICgpID0+IHtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZT8uKCk7XG4gICAgfSk7XG5cbiAgICAvLyBQcmltYXJ5IGJ1dHRvbnNcbiAgICB0aGlzLmVsQnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NoaW1lJyk7XG4gICAgICB0aGlzLnN0YXJ0UmVoZWFyc2FsKDApO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0blRpdGxlQXJjaGl2ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkFyY2hpdmVNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bkFyY2hpdmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5BcmNoaXZlTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tb3YtYXJjaGl2ZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkFyY2hpdmVNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1hcmNoaXZlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5lbEFyY2hpdmVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bkd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5lbEd1aWRlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtZ3VpZGUnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmVsR3VpZGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgICB2b2lkIHBlcnNpc3RMYWJTYXZlKHRoaXMuc2F2ZURhdGEpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bkxlbnMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnRvZ2dsZUxlbnMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5Td2VlcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMucGVyZm9ybUFjb3VzdGljU3dlZXAoMCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsU3RhdGljQmFubmVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5wZXJmb3JtQWNvdXN0aWNTd2VlcCgwKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1yZWhlYXJzYWwnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NoaW1lJyk7XG4gICAgICBjb25zdCBuZXh0SWR4ID0gKHRoaXMucmVoZWFyc2FsSW5kZXggKyAxKSAlIFJFSEVBUlNBTFMubGVuZ3RoO1xuICAgICAgdGhpcy5zdGFydFJlaGVhcnNhbChuZXh0SWR4KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5LXJlaGVhcnNhbCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnRSZWhlYXJzYWwodGhpcy5yZWhlYXJzYWxJbmRleCk7XG4gICAgfSk7XG5cbiAgICAvLyBQb2ludGVyIHRyYWNraW5nIChPcmF0b3IgTGVucyArIEFjb3VzdGljIFN3ZWVwIGRyYWcgZ2VzdHVyZSlcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyWCA9IGUuY2xpZW50WCAvIE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICAgIHRoaXMucG9pbnRlclkgPSBlLmNsaWVudFkgLyBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zd2lwZURvd24gPSB0cnVlO1xuICAgICAgICB0aGlzLnN3aXBlU3RhcnRYID0gZS5jbGllbnRYO1xuICAgICAgICB0aGlzLnN3aXBlU3RhcnRZID0gZS5jbGllbnRZO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlclggPSBlLmNsaWVudFggLyBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgICB0aGlzLnBvaW50ZXJZID0gZS5jbGllbnRZIC8gTWF0aC5tYXgoMSwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICAgIGlmICh0aGlzLnN3aXBlRG93biAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuc3RhdGljQWN0aXZlKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gTWF0aC5hYnMoZS5jbGllbnRYIC0gdGhpcy5zd2lwZVN0YXJ0WCk7XG4gICAgICAgIGNvbnN0IGR5ID0gTWF0aC5hYnMoZS5jbGllbnRZIC0gdGhpcy5zd2lwZVN0YXJ0WSk7XG4gICAgICAgIGlmIChkeCA+IDY0ICYmIGR4ID4gZHkgKiAxLjE1KSB7XG4gICAgICAgICAgdGhpcy5zd2lwZURvd24gPSBmYWxzZTtcbiAgICAgICAgICBjb25zdCBzdGFydE5vcm0gPSBNYXRoLm1pbih0aGlzLnN3aXBlU3RhcnRYLCBlLmNsaWVudFgpIC8gTWF0aC5tYXgoMSwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgICAgICAgIHRoaXMucGVyZm9ybUFjb3VzdGljU3dlZXAoc3RhcnROb3JtKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuc3dpcGVEb3duID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5yZXBlYXQpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2hpbWUnKTtcbiAgICAgICAgdGhpcy5zdGFydFJlaGVhcnNhbCgwKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgY29uc3Qga2V5ID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcbiAgICAgIGlmIChrZXkgPT09ICdsJykge1xuICAgICAgICB0aGlzLnRvZ2dsZUxlbnMoKTtcbiAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnICcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnBlcmZvcm1BY291c3RpY1N3ZWVwKDApO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdtJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbXV0ZWQ7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgICAgICB2b2lkIHBlcnNpc3RMYWJTYXZlKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0ZXAgPT09ICdoaWdobGlnaHRfY2xhc3NpZnknICYmIFsnMScsICcyJywgJzMnLCAnNCcsICc1J10uaW5jbHVkZXMoa2V5KSkge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoa2V5KSAtIDE7XG4gICAgICAgIGlmIChTQ0hFTUVfT1JERVJbaWR4XSkge1xuICAgICAgICAgIHRoaXMuaGFuZGxlU2NoZW1lU2VsZWN0aW9uKFNDSEVNRV9PUkRFUltpZHhdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0ZXAgPT09ICdyZXZpc2UnICYmIFsnMScsICcyJywgJzMnXS5pbmNsdWRlcyhrZXkpKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihrZXkpIC0gMTtcbiAgICAgICAgY29uc3QgZXggPSB0aGlzLmN1cnJlbnRFeGNlcnB0KCk7XG4gICAgICAgIGNvbnN0IG9yZGVyT2Zmc2V0ID0gKHRoaXMucmVoZWFyc2FsSW5kZXggKyB0aGlzLmV4Y2VycHRJbmRleCkgJSBleC5yZXZpc2lvbnMubGVuZ3RoO1xuICAgICAgICBjb25zdCByb3RhdGVkID0gWy4uLmV4LnJldmlzaW9ucy5zbGljZShvcmRlck9mZnNldCksIC4uLmV4LnJldmlzaW9ucy5zbGljZSgwLCBvcmRlck9mZnNldCldO1xuICAgICAgICBjb25zdCByZXYgPSByb3RhdGVkW2lkeF07XG4gICAgICAgIGlmIChyZXYpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZVJldmlzaW9uQ2hvaWNlKHJldik7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGVwID09PSAncmVzb2x2ZWQnICYmIGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIHRoaXMuYWR2YW5jZUV4Y2VycHQoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFJlaGVhcnNhbChpbmRleCA9IDApOiB2b2lkIHtcbiAgICB0aGlzLnJlaGVhcnNhbEluZGV4ID0gKChpbmRleCAlIFJFSEVBUlNBTFMubGVuZ3RoKSArIFJFSEVBUlNBTFMubGVuZ3RoKSAlIFJFSEVBUlNBTFMubGVuZ3RoO1xuICAgIHRoaXMuZXhjZXJwdEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5yZXNvbmFuY2UgPSA0NjtcbiAgICB0aGlzLnR1bmVkTGluZXMgPSBbXTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcblxuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbE92YXRpb25PdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxBcmNoaXZlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsVG9wQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxTdGFnZVJvdy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsQ29uc29sZURlY2suY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLmxvYWRFeGNlcnB0KDApO1xuICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlclJpcHBsZSgnI2Y1YzU0MicsIDE4KTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEV4Y2VycHQoaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmV4Y2VycHRJbmRleCA9IGlkeDtcbiAgICB0aGlzLnN0ZXAgPSAnaGlnaGxpZ2h0X2NsYXNzaWZ5JztcbiAgICB0aGlzLnNlbGVjdGVkU2VnbWVudElkcy5jbGVhcigpO1xuICAgIHRoaXMuaGFybW9ueVRhcmdldCA9IDAuMjU7XG4gICAgdGhpcy5zdGF0aWNBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmxhc3RGZWVkYmFjayA9ICcnO1xuXG4gICAgY29uc3QgZXhjZXJwdCA9IHRoaXMuY3VycmVudEV4Y2VycHQoKTtcbiAgICB0aGlzLnN0YXRpY1NjaGVkdWxlZCA9IGV4Y2VycHQuc3RhdGljRWxpZ2libGU7XG4gICAgdGhpcy5zdGF0aWNUaW1lciA9IGV4Y2VycHQuc3RhdGljRWxpZ2libGUgPyAzLjIgOiAwO1xuXG4gICAgdGhpcy5yZW5kZXJIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTGVucygpOiB2b2lkIHtcbiAgICB0aGlzLmxlbnNBY3RpdmUgPSAhdGhpcy5sZW5zQWN0aXZlO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbGVucycpO1xuICAgIHRoaXMuZWxCdG5MZW5zLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMubGVuc0FjdGl2ZSk7XG4gICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICB0aGlzLmxlbnNBY3RpdmVcbiAgICAgICAgPyBgT1JBVE9SIExFTlMgT04gXHUyMDE0ICR7U0NIRU1FU1t0aGlzLmN1cnJlbnRFeGNlcnB0KCkuc2NoZW1lXS5sZW5zU3VtbWFyeX1gXG4gICAgICAgIDogJ09SQVRPUiBMRU5TIE9GRicsXG4gICAgKTtcbiAgICB0aGlzLnJlbmRlclRyYW5zY3JpcHQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckphcmdvblN0YXRpYygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0aWNBY3RpdmUgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0ZXAgPT09ICdyZXNvbHZlZCcpIHJldHVybjtcbiAgICB0aGlzLnN0YXRpY0FjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzdGF0aWMnKTtcbiAgICB0aGlzLnNob3dUb2FzdCgnSkFSR09OIFNUQVRJQyBERVRFQ1RFRCBcdTIwMTQgU1dJUEUgQUNST1NTIE9SIFRBUCBTV0VFUCEnKTtcbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJmb3JtQWNvdXN0aWNTd2VlcChzdGFydE5vcm1YID0gMCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlclN3ZWVwKHN0YXJ0Tm9ybVgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3dlZXAnKTtcbiAgICBpZiAodGhpcy5zdGF0aWNBY3RpdmUpIHtcbiAgICAgIHRoaXMuc3RhdGljQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnJlc29uYW5jZSA9IE1hdGgubWluKDEwMCwgdGhpcy5yZXNvbmFuY2UgKyA1KTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNzU7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnQUNPVVNUSUMgU1dFRVAgQ0xFQVIhICs1JSBDTEFSSVRZIEJPTlVTJyk7XG4gICAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnQUNPVVNUSUMgU1dFRVAgXHUyMDE0IFNJR05BTCBDTEVBTicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2VnbWVudENsaWNrKHNlZ0lkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuc3RlcCAhPT0gJ2hpZ2hsaWdodF9jbGFzc2lmeScpIHJldHVybjtcbiAgICBpZiAodGhpcy5zdGF0aWNBY3RpdmUpIHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdDTEVBUiBKQVJHT04gU1RBVElDIEZJUlNUIChTV0lQRSBPUiBUQVAgU1dFRVApJyk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Vycm9yJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRTZWdtZW50SWRzLmhhcyhzZWdJZCkpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRTZWdtZW50SWRzLmRlbGV0ZShzZWdJZCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgMC45Mik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRTZWdtZW50SWRzLmFkZChzZWdJZCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgMS4wOCk7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyVHJhbnNjcmlwdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTY2hlbWVTZWxlY3Rpb24oc2NoZW1lOiBSaGV0b3JpY2FsU2NoZW1lKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnN0ZXAgIT09ICdoaWdobGlnaHRfY2xhc3NpZnknKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc3RhdGljQWN0aXZlKSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnU1dFRVAgQVdBWSBKQVJHT04gU1RBVElDIEJFRk9SRSBUVU5JTkchJyk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Vycm9yJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZXhjZXJwdCA9IHRoaXMuY3VycmVudEV4Y2VycHQoKTtcbiAgICBjb25zdCB0YXJnZXRJZHMgPSBleGNlcnB0LnNlZ21lbnRzLmZpbHRlcigocykgPT4gcy5pc1RhcmdldCkubWFwKChzKSA9PiBzLmlkKTtcbiAgICBjb25zdCBoYXNTb21lVGFyZ2V0ID0gdGFyZ2V0SWRzLnNvbWUoKGlkKSA9PiB0aGlzLnNlbGVjdGVkU2VnbWVudElkcy5oYXMoaWQpKTtcblxuICAgIGlmIChzY2hlbWUgPT09IGV4Y2VycHQuc2NoZW1lKSB7XG4gICAgICAvLyBCb251cyBpZiBwbGF5ZXIgaGlnaGxpZ2h0ZWQgdGhlIGV4YWN0IHRhcmdldCBzZWdtZW50c1xuICAgICAgY29uc3QgZXhhY3RIaWdobGlnaHQgPVxuICAgICAgICB0YXJnZXRJZHMubGVuZ3RoID09PSB0aGlzLnNlbGVjdGVkU2VnbWVudElkcy5zaXplICYmXG4gICAgICAgIHRhcmdldElkcy5ldmVyeSgoaWQpID0+IHRoaXMuc2VsZWN0ZWRTZWdtZW50SWRzLmhhcyhpZCkpO1xuXG4gICAgICAvLyBBdXRvLWxvY2sgYWxsIHRhcmdldCBzZWdtZW50cyBzbyB0aGUgdmlzdWFsIHBhdHRlcm4gc2hpbmVzIGNsZWFubHlcbiAgICAgIHRoaXMuc2VsZWN0ZWRTZWdtZW50SWRzID0gbmV3IFNldCh0YXJnZXRJZHMpO1xuXG4gICAgICBjb25zdCBib251c1JlcyA9IGV4YWN0SGlnaGxpZ2h0ID8gMTEgOiBoYXNTb21lVGFyZ2V0ID8gOCA6IDY7XG4gICAgICBjb25zdCBib251c1Njb3JlID0gZXhhY3RIaWdobGlnaHQgPyAyMjAgOiBoYXNTb21lVGFyZ2V0ID8gMTYwIDogMTIwO1xuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gYm9udXNTY29yZSArIHRoaXMuc3RyZWFrICogMjA7XG4gICAgICB0aGlzLnJlc29uYW5jZSA9IE1hdGgubWluKDEwMCwgdGhpcy5yZXNvbmFuY2UgKyBib251c1Jlcyk7XG4gICAgICB0aGlzLmhhcm1vbnlUYXJnZXQgPSAwLjYyO1xuICAgICAgdGhpcy5zdGVwID0gJ3JldmlzZSc7XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2hpbWUnKTtcbiAgICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlclJpcHBsZShTQ0hFTUVTW3NjaGVtZV0uY29sb3IsIDIyKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICBleGFjdEhpZ2hsaWdodFxuICAgICAgICAgID8gYEVYQUNUIFBBVFRFUk4gKyAke1NDSEVNRVNbc2NoZW1lXS5uYW1lLnRvVXBwZXJDYXNlKCl9IExPQ0tFRCEgKyR7Ym9udXNSZXN9JWBcbiAgICAgICAgICA6IGAke1NDSEVNRVNbc2NoZW1lXS5uYW1lLnRvVXBwZXJDYXNlKCl9IElERU5USUZJRUQhICske2JvbnVzUmVzfSVgLFxuICAgICAgKTtcbiAgICAgIHRoaXMucmVuZGVySHVkKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMucmVzb25hbmNlID0gTWF0aC5tYXgoMTIsIHRoaXMucmVzb25hbmNlIC0gNSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Vycm9yJyk7XG4gICAgICB0aGlzLnNob3dUb2FzdChgTk9UICR7U0NIRU1FU1tzY2hlbWVdLm5hbWUudG9VcHBlckNhc2UoKX0gXHUyMDE0IFVTRSBPUkFUT1IgTEVOUyBGT1IgQSBTVFJVQ1RVUkFMIENMVUVgKTtcbiAgICAgIHRoaXMucmVuZGVySHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXZpc2lvbkNob2ljZShyZXY6IFJldmlzaW9uT3B0aW9uKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnN0ZXAgIT09ICdyZXZpc2UnKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc3RhdGljQWN0aXZlKSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnU1dFRVAgQVdBWSBKQVJHT04gU1RBVElDIEZJUlNUIScpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdlcnJvcicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGV4Y2VycHQgPSB0aGlzLmN1cnJlbnRFeGNlcnB0KCk7XG4gICAgdGhpcy5yZXNvbmFuY2UgPSBNYXRoLm1heCgxMCwgTWF0aC5taW4oMTAwLCB0aGlzLnJlc29uYW5jZSArIHJldi5yZXNvbmFuY2VEZWx0YSkpO1xuICAgIHRoaXMubGFzdEZlZWRiYWNrID0gcmV2LmZlZWRiYWNrO1xuXG4gICAgaWYgKHJldi5xdWFsaXR5ID09PSAncGVhaycpIHtcbiAgICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgICB0aGlzLnNjb3JlICs9IDMyMCArIHRoaXMuc3RyZWFrICogMzU7XG4gICAgICB0aGlzLmhhcm1vbnlUYXJnZXQgPSAxLjA7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3JpcHBsZScpO1xuICAgICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyUmlwcGxlKCcjZjVjNTQyJywgMzYpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYEhBUk1PTklDIFJJUFBMRSEgKyR7cmV2LnJlc29uYW5jZURlbHRhfSUgQVVESUVOQ0UgUkVTT05BTkNFYCk7XG4gICAgfSBlbHNlIGlmIChyZXYucXVhbGl0eSA9PT0gJ3dlYWsnKSB7XG4gICAgICB0aGlzLnNjb3JlICs9IDExMDtcbiAgICAgIHRoaXMuaGFybW9ueVRhcmdldCA9IDAuNjg7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NoaW1lJywgMC44OCk7XG4gICAgICB0aGlzLnJlbmRlcmVyLnRyaWdnZXJSaXBwbGUoJyM1Y2UxZTYnLCAxNCk7XG4gICAgICB0aGlzLnNob3dUb2FzdChgTU9ERVNUIExJRlQgKCske3Jldi5yZXNvbmFuY2VEZWx0YX0lKSBcdTIwMTQgU1RST05HRVIgU1lNTUVUUlkgQVZBSUxBQkxFYCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuaGFybW9ueVRhcmdldCA9IDAuMjI7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Vycm9yJyk7XG4gICAgICB0aGlzLnNob3dUb2FzdChgV0FWRUZPUk0gRkxBVFRFTkVEICgke3Jldi5yZXNvbmFuY2VEZWx0YX0lKSBcdTIwMTQgQVZPSUQgSkFSR09OYCk7XG4gICAgfVxuXG4gICAgY29uc3QgZnVsbExpbmUgPSBgJHtleGNlcnB0LnNlZ21lbnRzLm1hcCgocykgPT4gcy50ZXh0KS5qb2luKCcgJyl9ICR7cmV2LnRleHR9YDtcbiAgICB0aGlzLnR1bmVkTGluZXMucHVzaChmdWxsTGluZSk7XG4gICAgdGhpcy5sYXN0Q2hvc2VuUmV2aXNpb24gPSByZXYudGV4dDtcbiAgICB0aGlzLnN0ZXAgPSAncmVzb2x2ZWQnO1xuICAgIHRoaXMucmVuZGVySHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VFeGNlcnB0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICBjb25zdCByZWggPSB0aGlzLmN1cnJlbnRSZWhlYXJzYWwoKTtcbiAgICBpZiAodGhpcy5leGNlcnB0SW5kZXggKyAxIDwgcmVoLmV4Y2VycHRzLmxlbmd0aCkge1xuICAgICAgdGhpcy5sb2FkRXhjZXJwdCh0aGlzLmV4Y2VycHRJbmRleCArIDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZpbmlzaFJlaGVhcnNhbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoUmVoZWFyc2FsKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlaCA9IHRoaXMuY3VycmVudFJlaGVhcnNhbCgpO1xuICAgIGNvbnN0IGlzT3ZhdGlvbiA9IHRoaXMucmVzb25hbmNlID49IDgwO1xuICAgIHRoaXMuc2NyZWVuID0gJ292YXRpb24nO1xuICAgIHRoaXMuc3RhdGljQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5oYXJtb255VGFyZ2V0ID0gaXNPdmF0aW9uID8gMS4wIDogMC43MjtcblxuICAgIGlmIChpc092YXRpb24pIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnb3ZhdGlvbicpO1xuICAgICAgdGhpcy5yZW5kZXJlci5zcGF3bk92YXRpb25CdXJzdCgpO1xuICAgICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyUmlwcGxlKCcjZjVjNTQyJywgNDQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NoaW1lJyk7XG4gICAgfVxuXG4gICAgLy8gU2F2ZSBsaWZldGltZSBzdGF0cyAmIE1hc3RlcmNsYXNzIEFyY2hpdmUgZW50cnkgaWYgUGVhayBab25lIHJlYWNoZWRcbiAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnNhdmVEYXRhLmJlc3RSZXNvbmFuY2UgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RSZXNvbmFuY2UsIE1hdGgucm91bmQodGhpcy5yZXNvbmFuY2UpKTtcbiAgICBpZiAoIXRoaXMuc2F2ZURhdGEuY29tcGxldGVkUmVoZWFyc2FsSWRzLmluY2x1ZGVzKHJlaC5pZCkpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkUmVoZWFyc2FsSWRzLnB1c2gocmVoLmlkKTtcbiAgICB9XG5cbiAgICBpZiAoaXNPdmF0aW9uKSB7XG4gICAgICBjb25zdCBlbnRyeTogTWFzdGVyY2xhc3NFbnRyeSA9IHtcbiAgICAgICAgaWQ6IGAke3JlaC5pZH0tJHtEYXRlLm5vdygpfWAsXG4gICAgICAgIHJlaGVhcnNhbElkOiByZWguaWQsXG4gICAgICAgIHRpdGxlOiByZWgudGl0bGUsXG4gICAgICAgIHZlbnVlOiByZWgudmVudWUsXG4gICAgICAgIHJlc29uYW5jZTogTWF0aC5yb3VuZCh0aGlzLnJlc29uYW5jZSksXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBkZXZpY2VzOiByZWguZXhjZXJwdHMubWFwKChlKSA9PiBlLnNjaGVtZSksXG4gICAgICAgIHRyYW5zY3JpcHRMaW5lczogWy4uLnRoaXMudHVuZWRMaW5lc10sXG4gICAgICAgIGFyY2hpdmVkQXQ6IERhdGUubm93KCksXG4gICAgICB9O1xuICAgICAgdGhpcy5zYXZlRGF0YS5tYXN0ZXJjbGFzc2VzLnVuc2hpZnQoZW50cnkpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5tYXN0ZXJjbGFzc2VzID0gdGhpcy5zYXZlRGF0YS5tYXN0ZXJjbGFzc2VzLnNsaWNlKDAsIDE2KTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVBcmNoaXZlQ291bnRCYWRnZXMoKTtcbiAgICB2b2lkIHBlcnNpc3RMYWJTYXZlKHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgLy8gUG9wdWxhdGUgT3ZhdGlvbiBPdmVybGF5XG4gICAgdGhpcy5lbE92S2lja2VyLnRleHRDb250ZW50ID0gaXNPdmF0aW9uXG4gICAgICA/IGBQRUFLIFpPTkUgQUNISUVWRUQgXHUyMDE0IFNUQU5ESU5HIE9WQVRJT04gQVQgJHtyZWgudmVudWUudG9VcHBlckNhc2UoKX1gXG4gICAgICA6IGBCUk9BRENBU1QgQ09NUExFVEUgXHUyMDE0ICR7cmVoLnZlbnVlLnRvVXBwZXJDYXNlKCl9YDtcbiAgICB0aGlzLmVsT3ZUaXRsZS50ZXh0Q29udGVudCA9IGlzT3ZhdGlvbiA/ICdNQVNURVJDTEFTUyBBUkNISVZFRCcgOiAnU09MSUQgUkVIRUFSU0FMIFRBS0UnO1xuICAgIHRoaXMuZWxPdlN1YnRpdGxlLnRleHRDb250ZW50ID0gaXNPdmF0aW9uXG4gICAgICA/ICdUaGUgc3RhZGl1bSBhdWRpZW5jZSByaXNlcyB0byBpdHMgZmVldCBhcyB5b3VyIGdvbGRlbiBzeW1tZXRyeSB3YXZlcyBlY2hvIHRocm91Z2ggdGhlIGhhbGwuJ1xuICAgICAgOiAnUmVhY2ggODAlKyBBdWRpZW5jZSBSZXNvbmFuY2UgdG8gdHJpZ2dlciBhIFN0YW5kaW5nIE92YXRpb24gYW5kIGFyY2hpdmUgdGhpcyB0cmFuc2NyaXB0IGFzIGEgTWFzdGVyY2xhc3MuJztcbiAgICB0aGlzLmVsT3ZSZXNvbmFuY2UudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHRoaXMucmVzb25hbmNlKX0lYDtcbiAgICB0aGlzLmVsT3ZTY29yZS50ZXh0Q29udGVudCA9IHRoaXMuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKTtcbiAgICB0aGlzLmVsT3ZTdGF0dXMudGV4dENvbnRlbnQgPSBpc092YXRpb24gPyAnTUFTVEVSQ0xBU1MnIDogJ0dPT0QgVEFLRSc7XG5cbiAgICB0aGlzLmVsT3ZUcmFuc2NyaXB0LmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IHByZXZpZXdDYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgcHJldmlld0NhcmQuY2xhc3NOYW1lID0gJ2FyY2hpdmUtaXRlbSc7XG4gICAgcHJldmlld0NhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImFyY2hpdmUtaXRlbS1oZWFkXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiYXJjaGl2ZS1pdGVtLXRpdGxlXCI+JHtyZWgudGl0bGV9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImFyY2hpdmUtaXRlbS1tZXRhXCI+JHtyZWguZXhjZXJwdHMubWFwKChlKSA9PiBTQ0hFTUVTW2Uuc2NoZW1lXS5zaG9ydExhYmVsKS5qb2luKCcgXHUyMDIyICcpfTwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImFyY2hpdmUtbGluZXNcIj5cbiAgICAgICAgJHt0aGlzLnR1bmVkTGluZXMubWFwKChsaW5lKSA9PiBgPHA+XHUyMDFDJHtsaW5lfVx1MjAxRDwvcD5gKS5qb2luKCcnKX1cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5lbE92VHJhbnNjcmlwdC5hcHBlbmRDaGlsZChwcmV2aWV3Q2FyZCk7XG4gICAgdGhpcy5lbE92YXRpb25PdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuQXJjaGl2ZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuZWxBcmNoaXZlTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAodGhpcy5zYXZlRGF0YS5tYXN0ZXJjbGFzc2VzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc3QgZW1wdHkgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGVtcHR5LmNsYXNzTmFtZSA9ICdhcmNoaXZlLWl0ZW0nO1xuICAgICAgZW1wdHkuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiYXJjaGl2ZS1pdGVtLXRpdGxlXCI+Tm8gTWFzdGVyY2xhc3NlcyBBcmNoaXZlZCBZZXQ8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImFyY2hpdmUtbGluZXNcIj48cD5GaW5pc2ggYW55IHJlaGVhcnNhbCBhdCA4MCUrIEF1ZGllbmNlIFJlc29uYW5jZSB0byBlYXJuIGEgU3RhbmRpbmcgT3ZhdGlvbiBhbmQgYXJjaGl2ZSB5b3VyIHR1bmVkIHNwZWVjaCBoZXJlLjwvcD48L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLmVsQXJjaGl2ZUxpc3QuYXBwZW5kQ2hpbGQoZW1wdHkpO1xuICAgIH0gZWxzZSB7XG4gICAgICBmb3IgKGNvbnN0IG1jIG9mIHRoaXMuc2F2ZURhdGEubWFzdGVyY2xhc3Nlcykge1xuICAgICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGl0ZW0uY2xhc3NOYW1lID0gJ2FyY2hpdmUtaXRlbSc7XG4gICAgICAgIGNvbnN0IHRhZ3MgPSBtYy5kZXZpY2VzLm1hcCgoZCkgPT4gU0NIRU1FU1tkXT8uc2hvcnRMYWJlbCA/PyBkKS5qb2luKCcgXHUyMDIyICcpO1xuICAgICAgICBpdGVtLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYXJjaGl2ZS1pdGVtLWhlYWRcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYXJjaGl2ZS1pdGVtLXRpdGxlXCI+JHttYy50aXRsZX0gKCR7bWMudmVudWV9KTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYXJjaGl2ZS1pdGVtLW1ldGFcIj4ke21jLnJlc29uYW5jZX0lIFJFU09OQU5DRSBcdTIwMjIgJHttYy5zY29yZS50b0xvY2FsZVN0cmluZygpfSBQVFM8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtZmFtaWx5OiB2YXIoLS1mb250LW1vbm8pOyBmb250LXNpemU6IDEwcHg7IGNvbG9yOiB2YXIoLS1nb2xkKTsgbWFyZ2luLWJvdHRvbTogNnB4O1wiPiR7dGFnc308L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYXJjaGl2ZS1saW5lc1wiPlxuICAgICAgICAgICAgJHttYy50cmFuc2NyaXB0TGluZXMubWFwKChsKSA9PiBgPHA+XHUyMDFDJHtsfVx1MjAxRDwvcD5gKS5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgICAgdGhpcy5lbEFyY2hpdmVMaXN0LmFwcGVuZENoaWxkKGl0ZW0pO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmVsQXJjaGl2ZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFyY2hpdmVDb3VudEJhZGdlcygpOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudCA9IHRoaXMuc2F2ZURhdGEubWFzdGVyY2xhc3Nlcy5sZW5ndGg7XG4gICAgdGhpcy5lbEJ0blRpdGxlQXJjaGl2ZS50ZXh0Q29udGVudCA9IGBNQVNURVJDTEFTUyBBUkNISVZFICgke2NvdW50fSlgO1xuICAgIHRoaXMuZWxCdG5BcmNoaXZlLnRleHRDb250ZW50ID0gYFx1MjYwNSBBUkNISVZFICgke2NvdW50fSlgO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIHRoaXMuZWxCdG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnXHUyNjZBIE9GRicgOiAnXHUyNjZBIE9OJztcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1zZzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5lbFRvYXN0QmFubmVyLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMuZWxUb2FzdEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZWxUb2FzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9LCAyODAwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlaCA9IHRoaXMuY3VycmVudFJlaGVhcnNhbCgpO1xuICAgIGNvbnN0IGV4Y2VycHQgPSB0aGlzLmN1cnJlbnRFeGNlcnB0KCk7XG5cbiAgICB0aGlzLmVsUmVoZWFyc2FsVGl0bGUudGV4dENvbnRlbnQgPSByZWgudGl0bGU7XG4gICAgdGhpcy5lbEV4Y2VycHRCYWRnZS50ZXh0Q29udGVudCA9IGBFWENFUlBUICR7dGhpcy5leGNlcnB0SW5kZXggKyAxfS8ke3JlaC5leGNlcnB0cy5sZW5ndGh9YDtcbiAgICB0aGlzLmVsU2NvcmVWYWwudGV4dENvbnRlbnQgPSB0aGlzLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG4gICAgdGhpcy5lbFN0cmVha1ZhbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnN0cmVhayk7XG5cbiAgICBjb25zdCByZXNQY3QgPSBNYXRoLnJvdW5kKHRoaXMucmVzb25hbmNlKTtcbiAgICB0aGlzLmVsVnVGaWxsLnN0eWxlLmhlaWdodCA9IGAke3Jlc1BjdH0lYDtcbiAgICB0aGlzLmVsVnVWYWx1ZS50ZXh0Q29udGVudCA9IGAke3Jlc1BjdH0lYDtcblxuICAgIHRoaXMuZWxPbkFpclBpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnc3RhdGljLWFsZXJ0JywgdGhpcy5zdGF0aWNBY3RpdmUpO1xuICAgIHRoaXMuZWxPbkFpclRleHQudGV4dENvbnRlbnQgPSB0aGlzLnN0YXRpY0FjdGl2ZSA/ICdTVEFUSUMnIDogJ09OIEFJUic7XG4gICAgdGhpcy5lbFN0YXRpY0Jhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdGhpcy5zdGF0aWNBY3RpdmUpO1xuICAgIHRoaXMuZWxCdG5Td2VlcC5jbGFzc0xpc3QudG9nZ2xlKCdzd2VlcC11cmdlbnQnLCB0aGlzLnN0YXRpY0FjdGl2ZSk7XG4gICAgdGhpcy5lbEJ0bkxlbnMuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5sZW5zQWN0aXZlKTtcblxuICAgIHRoaXMuZWxUcmFuc2NyaXB0S2lja2VyLnRleHRDb250ZW50ID0gYCR7ZXhjZXJwdC5zcGVha2VyUm9sZS50b1VwcGVyQ2FzZSgpfSBcdTIwMTQgJHtleGNlcnB0LmNvbnRleHRMYWJlbC50b1VwcGVyQ2FzZSgpfWA7XG5cbiAgICBpZiAodGhpcy5zdGVwID09PSAnaGlnaGxpZ2h0X2NsYXNzaWZ5Jykge1xuICAgICAgdGhpcy5lbFN0ZXBJbnN0cnVjdGlvbi50ZXh0Q29udGVudCA9ICcxLiBIaWdobGlnaHQgdGhlIHJoZXRvcmljYWwgcGF0dGVybiAgMi4gUHJlc3MgaXRzIFNjaGVtZSBQYWQnO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdGVwID09PSAncmV2aXNlJykge1xuICAgICAgdGhpcy5lbFN0ZXBJbnN0cnVjdGlvbi50ZXh0Q29udGVudCA9IGBTd2FwIHRoZSBmbGF0IGxpbmUgZm9yIGEgJHtTQ0hFTUVTW2V4Y2VycHQuc2NoZW1lXS5uYW1lfSByZXZpc2lvbmA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxTdGVwSW5zdHJ1Y3Rpb24udGV4dENvbnRlbnQgPSAnSGFybW9uaWMgd2F2ZSBsb2NrZWQgXHUyMDE0IHJlYWR5IGZvciBuZXh0IG1vdmVtZW50JztcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclRyYW5zY3JpcHQoKTtcbiAgICB0aGlzLnJlbmRlckRlY2soKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHJhbnNjcmlwdCgpOiB2b2lkIHtcbiAgICBjb25zdCBleGNlcnB0ID0gdGhpcy5jdXJyZW50RXhjZXJwdCgpO1xuICAgIHRoaXMuZWxUcmFuc2NyaXB0Qm94LmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBzZWcgb2YgZXhjZXJwdC5zZWdtZW50cykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdzZWctYnRuJztcblxuICAgICAgY29uc3QgaXNTY3JhbWJsZWQgPSB0aGlzLnN0YXRpY0FjdGl2ZSAmJiBCb29sZWFuKHNlZy5zY3JhbWJsZVRleHQpO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuc2VsZWN0ZWRTZWdtZW50SWRzLmhhcyhzZWcuaWQpO1xuXG4gICAgICBpZiAoaXNTY3JhbWJsZWQpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3NjcmFtYmxlZCcpO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBzZWcuc2NyYW1ibGVUZXh0ITtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHRleHRTcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICB0ZXh0U3Bhbi50ZXh0Q29udGVudCA9IHNlZy50ZXh0O1xuICAgICAgICBidG4uYXBwZW5kQ2hpbGQodGV4dFNwYW4pO1xuXG4gICAgICAgIGlmICh0aGlzLnN0ZXAgPT09ICdoaWdobGlnaHRfY2xhc3NpZnknICYmIGlzU2VsZWN0ZWQpIHtcbiAgICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnN0ZXAgIT09ICdoaWdobGlnaHRfY2xhc3NpZnknICYmIHNlZy5pc1RhcmdldCkge1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdsb2NrZWQtY29ycmVjdCcpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRoaXMubGVuc0FjdGl2ZSAmJiBzZWcubGVuc1RhZykge1xuICAgICAgICAgIGNvbnN0IHRhZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgICB0YWcuY2xhc3NOYW1lID0gJ2xlbnMtdGFnJztcbiAgICAgICAgICB0YWcudGV4dENvbnRlbnQgPSBzZWcubGVuc1RhZztcbiAgICAgICAgICBidG4uYXBwZW5kQ2hpbGQodGFnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZVNlZ21lbnRDbGljayhzZWcuaWQpKTtcbiAgICAgIHRoaXMuZWxUcmFuc2NyaXB0Qm94LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgLy8gRmxhdCBsaW5lIC8gVXBncmFkZWQgbGluZSBib3hcbiAgICBpZiAodGhpcy5zdGVwID09PSAncmV2aXNlJykge1xuICAgICAgdGhpcy5lbEZsYXRMaW5lQm94LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicsICd1cGdyYWRlZCcpO1xuICAgICAgdGhpcy5lbEZsYXRMaW5lTGFiZWwudGV4dENvbnRlbnQgPSAnRkxBVCBMSU5FIChKQUdHRUQgV0FWRUZPUk0pIFx1MjAxNCBDSE9PU0UgQSBSRVZJU0lPTic7XG4gICAgICB0aGlzLmVsRmxhdExpbmVUZXh0LnRleHRDb250ZW50ID0gYFx1MjAxQyR7ZXhjZXJwdC5mbGF0TGluZX1cdTIwMURgO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdGVwID09PSAncmVzb2x2ZWQnKSB7XG4gICAgICBjb25zdCBjaG9zZW5MaW5lID0gdGhpcy5sYXN0Q2hvc2VuUmV2aXNpb24gfHwgdGhpcy50dW5lZExpbmVzW3RoaXMudHVuZWRMaW5lcy5sZW5ndGggLSAxXSB8fCAnJztcbiAgICAgIHRoaXMuZWxGbGF0TGluZUJveC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZWxGbGF0TGluZUJveC5jbGFzc0xpc3QuYWRkKCd1cGdyYWRlZCcpO1xuICAgICAgdGhpcy5lbEZsYXRMaW5lTGFiZWwudGV4dENvbnRlbnQgPSBgVVBHUkFERUQgQ0FERU5DRSBcdTIwMTQgJHtTQ0hFTUVTW2V4Y2VycHQuc2NoZW1lXS5uYW1lLnRvVXBwZXJDYXNlKCl9YDtcbiAgICAgIHRoaXMuZWxGbGF0TGluZVRleHQudGV4dENvbnRlbnQgPSBgXHUyMDFDJHtjaG9zZW5MaW5lfVx1MjAxRGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxGbGF0TGluZUJveC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRlY2soKTogdm9pZCB7XG4gICAgY29uc3QgZXhjZXJwdCA9IHRoaXMuY3VycmVudEV4Y2VycHQoKTtcbiAgICB0aGlzLmVsRGVja0JvZHkuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBpZiAodGhpcy5zdGVwID09PSAnaGlnaGxpZ2h0X2NsYXNzaWZ5Jykge1xuICAgICAgdGhpcy5lbERlY2tLaWNrZXIudGV4dENvbnRlbnQgPSAnUkhFVE9SSUNBTCBTQ0hFTUUgUEFEUyc7XG4gICAgICB0aGlzLmVsRGVja1N1Yi50ZXh0Q29udGVudCA9ICdLZXlzIDFcdTIwMTM1IG9yIFRhcCc7XG4gICAgICBjb25zdCBncmlkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBncmlkLmNsYXNzTmFtZSA9ICdzY2hlbWUtZ3JpZCc7XG5cbiAgICAgIFNDSEVNRV9PUkRFUi5mb3JFYWNoKChzY2hlbWVJZCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IG1ldGEgPSBTQ0hFTUVTW3NjaGVtZUlkXTtcbiAgICAgICAgY29uc3QgcGFkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIHBhZC50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIHBhZC5jbGFzc05hbWUgPSAnc2NoZW1lLXBhZCc7XG4gICAgICAgIHBhZC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJwYWQtbmFtZVwiIHN0eWxlPVwiY29sb3I6JHttZXRhLmFjY2VudH1cIj4ke2lkeCArIDF9LiAke21ldGEuc2hvcnRMYWJlbH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJwYWQtY3VlXCI+JHttZXRhLmN1ZX08L3NwYW4+XG4gICAgICAgIGA7XG4gICAgICAgIHBhZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlU2NoZW1lU2VsZWN0aW9uKHNjaGVtZUlkKSk7XG4gICAgICAgIGdyaWQuYXBwZW5kQ2hpbGQocGFkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbERlY2tCb2R5LmFwcGVuZENoaWxkKGdyaWQpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdGVwID09PSAncmV2aXNlJykge1xuICAgICAgdGhpcy5lbERlY2tLaWNrZXIudGV4dENvbnRlbnQgPSAnUkhZVEhNSUMgUkVWSVNJT04gRkFERVInO1xuICAgICAgdGhpcy5lbERlY2tTdWIudGV4dENvbnRlbnQgPSAnUGljayB0aGUgc3Ryb25nZXN0IGNhZGVuY2UgKEtleXMgMVx1MjAxMzMpJztcbiAgICAgIGNvbnN0IGxpc3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGxpc3QuY2xhc3NOYW1lID0gJ3JldmlzaW9uLWxpc3QnO1xuXG4gICAgICAvLyBEZXRlcm1pbmlzdGljIG9yZGVyIHBlciBleGNlcnB0IHNvIHBlYWsgaXNuJ3QgYWx3YXlzIGZpcnN0XG4gICAgICBjb25zdCBvcmRlck9mZnNldCA9ICh0aGlzLnJlaGVhcnNhbEluZGV4ICsgdGhpcy5leGNlcnB0SW5kZXgpICUgZXhjZXJwdC5yZXZpc2lvbnMubGVuZ3RoO1xuICAgICAgY29uc3Qgcm90YXRlZCA9IFtcbiAgICAgICAgLi4uZXhjZXJwdC5yZXZpc2lvbnMuc2xpY2Uob3JkZXJPZmZzZXQpLFxuICAgICAgICAuLi5leGNlcnB0LnJldmlzaW9ucy5zbGljZSgwLCBvcmRlck9mZnNldCksXG4gICAgICBdO1xuXG4gICAgICByb3RhdGVkLmZvckVhY2goKHJldiwgaSkgPT4ge1xuICAgICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgICBjYXJkLmNsYXNzTmFtZSA9ICdyZXZpc2lvbi1jYXJkJztcbiAgICAgICAgY2FyZC50ZXh0Q29udGVudCA9IGAke2kgKyAxfS4gXHUyMDFDJHtyZXYudGV4dH1cdTIwMURgO1xuICAgICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVSZXZpc2lvbkNob2ljZShyZXYpKTtcbiAgICAgICAgbGlzdC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbERlY2tCb2R5LmFwcGVuZENoaWxkKGxpc3QpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsRGVja0tpY2tlci50ZXh0Q29udGVudCA9ICdIQVJNT05JQyBBTkFMWVNJUyc7XG4gICAgICB0aGlzLmVsRGVja1N1Yi50ZXh0Q29udGVudCA9IFNDSEVNRVNbZXhjZXJwdC5zY2hlbWVdLm5hbWU7XG4gICAgICBjb25zdCBib3ggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGJveC5jbGFzc05hbWUgPSAncmVzb2x2ZWQtYm94JztcblxuICAgICAgY29uc3QgcDEgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdwJyk7XG4gICAgICBwMS5jbGFzc05hbWUgPSAnZmVlZGJhY2stY29weSc7XG4gICAgICBwMS50ZXh0Q29udGVudCA9IHRoaXMubGFzdEZlZWRiYWNrO1xuXG4gICAgICBjb25zdCBwMiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3AnKTtcbiAgICAgIHAyLmNsYXNzTmFtZSA9ICdmZWVkYmFjay1jb3B5JztcbiAgICAgIHAyLnN0eWxlLmNvbG9yID0gJyNmZmUzOGEnO1xuICAgICAgcDIudGV4dENvbnRlbnQgPSBleGNlcnB0LnBlYWtTdW1tYXJ5O1xuXG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3ByaW1hcnktY3RhJztcbiAgICAgIGNvbnN0IGlzTGFzdCA9IHRoaXMuZXhjZXJwdEluZGV4ICsgMSA+PSB0aGlzLmN1cnJlbnRSZWhlYXJzYWwoKS5leGNlcnB0cy5sZW5ndGg7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBpc0xhc3QgPyAnQ09NUExFVEUgQlJPQURDQVNUJyA6ICdORVhUIEVYQ0VSUFQgXHUyMTkyJztcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWR2YW5jZUV4Y2VycHQoKSk7XG5cbiAgICAgIGJveC5hcHBlbmQocDEsIHAyLCBidG4pO1xuICAgICAgdGhpcy5lbERlY2tCb2R5LmFwcGVuZENoaWxkKGJveCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmdhbWVwYWRDb29sZG93biAtIGR0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgZ3AgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFncCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihncC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAocHJlc3NlZCgwKSB8fCBwcmVzc2VkKDkpKSkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjM1O1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGFydFJlaGVhcnNhbCgwKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmIChwcmVzc2VkKDIpKSB7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zO1xuICAgICAgICB0aGlzLnRvZ2dsZUxlbnMoKTtcbiAgICAgIH0gZWxzZSBpZiAocHJlc3NlZCgxKSB8fCBwcmVzc2VkKDUpKSB7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zO1xuICAgICAgICB0aGlzLnBlcmZvcm1BY291c3RpY1N3ZWVwKDApO1xuICAgICAgfSBlbHNlIGlmIChwcmVzc2VkKDApICYmIHRoaXMuc3RlcCA9PT0gJ3Jlc29sdmVkJykge1xuICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMzU7XG4gICAgICAgIHRoaXMuYWR2YW5jZUV4Y2VycHQoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRpY2soZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgLy8gU2NoZWR1bGVkIEphcmdvbiBTdGF0aWMgZXZlbnRcbiAgICAgIGlmICh0aGlzLnN0YXRpY1NjaGVkdWxlZCAmJiAhdGhpcy5zdGF0aWNBY3RpdmUgJiYgdGhpcy5zdGVwICE9PSAncmVzb2x2ZWQnKSB7XG4gICAgICAgIHRoaXMuc3RhdGljVGltZXIgLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLnN0YXRpY1RpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnN0YXRpY1NjaGVkdWxlZCA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMudHJpZ2dlckphcmdvblN0YXRpYygpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdlbnRsZSByZXNvbmFuY2UgZHJhaW4gd2hpbGUgSmFyZ29uIFN0YXRpYyBpcyBhY3RpdmVcbiAgICAgIGlmICh0aGlzLnN0YXRpY0FjdGl2ZSkge1xuICAgICAgICB0aGlzLnJlc29uYW5jZSA9IE1hdGgubWF4KDEwLCB0aGlzLnJlc29uYW5jZSAtIGR0ICogMS40KTtcbiAgICAgICAgY29uc3QgcmVzUGN0ID0gTWF0aC5yb3VuZCh0aGlzLnJlc29uYW5jZSk7XG4gICAgICAgIHRoaXMuZWxWdUZpbGwuc3R5bGUuaGVpZ2h0ID0gYCR7cmVzUGN0fSVgO1xuICAgICAgICB0aGlzLmVsVnVWYWx1ZS50ZXh0Q29udGVudCA9IGAke3Jlc1BjdH0lYDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBleGNlcnB0ID0gdGhpcy5jdXJyZW50RXhjZXJwdCgpO1xuICAgIHRoaXMucmVuZGVyZXIuc3RlcChkdCwge1xuICAgICAgcmVzb25hbmNlOiB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IDc2IDogdGhpcy5yZXNvbmFuY2UsXG4gICAgICBoYXJtb255VGFyZ2V0OiB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IDAuODggOiB0aGlzLmhhcm1vbnlUYXJnZXQsXG4gICAgICBzY2hlbWU6IHRoaXMuc2NyZWVuID09PSAndGl0bGUnID8gJ2NoaWFzbXVzJyA6IGV4Y2VycHQuc2NoZW1lLFxuICAgICAgc3RhdGljQWN0aXZlOiB0aGlzLnN0YXRpY0FjdGl2ZSxcbiAgICAgIGxlbnNBY3RpdmU6IHRoaXMubGVuc0FjdGl2ZSxcbiAgICAgIG92YXRpb25BY3RpdmU6IHRoaXMuc2NyZWVuID09PSAnb3ZhdGlvbicgJiYgdGhpcy5yZXNvbmFuY2UgPj0gODAsXG4gICAgICBwb2ludGVyWDogdGhpcy5wb2ludGVyWCxcbiAgICAgIHBvaW50ZXJZOiB0aGlzLnBvaW50ZXJZLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGcmFtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBleGNlcnB0ID0gdGhpcy5jdXJyZW50RXhjZXJwdCgpO1xuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHtcbiAgICAgIHJlc29uYW5jZTogdGhpcy5zY3JlZW4gPT09ICd0aXRsZScgPyA3NiA6IHRoaXMucmVzb25hbmNlLFxuICAgICAgaGFybW9ueVRhcmdldDogdGhpcy5zY3JlZW4gPT09ICd0aXRsZScgPyAwLjg4IDogdGhpcy5oYXJtb255VGFyZ2V0LFxuICAgICAgc2NoZW1lOiB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyA/ICdjaGlhc211cycgOiBleGNlcnB0LnNjaGVtZSxcbiAgICAgIHN0YXRpY0FjdGl2ZTogdGhpcy5zdGF0aWNBY3RpdmUsXG4gICAgICBsZW5zQWN0aXZlOiB0aGlzLmxlbnNBY3RpdmUsXG4gICAgICBvdmF0aW9uQWN0aXZlOiB0aGlzLnNjcmVlbiA9PT0gJ292YXRpb24nICYmIHRoaXMucmVzb25hbmNlID49IDgwLFxuICAgICAgcG9pbnRlclg6IHRoaXMucG9pbnRlclgsXG4gICAgICBwb2ludGVyWTogdGhpcy5wb2ludGVyWSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9IChub3dNczogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAobm93TXMgLSB0aGlzLmxhc3RGcmFtZU1zKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RGcmFtZU1zID0gbm93TXM7XG4gICAgdGhpcy50aWNrKGR0KTtcbiAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9O1xuXG4gIHByaXZhdGUgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgcmVzb25hbmNlOiBNYXRoLnJvdW5kKHRoaXMucmVzb25hbmNlKSxcbiAgICAgIHJlaGVhcnNhbEluZGV4OiB0aGlzLnJlaGVhcnNhbEluZGV4LFxuICAgICAgZXhjZXJwdEluZGV4OiB0aGlzLmV4Y2VycHRJbmRleCxcbiAgICAgIHN0ZXA6IHRoaXMuc3RlcCxcbiAgICAgIHN0YXRpY0FjdGl2ZTogdGhpcy5zdGF0aWNBY3RpdmUsXG4gICAgICBsZW5zQWN0aXZlOiB0aGlzLmxlbnNBY3RpdmUsXG4gICAgICBtYXN0ZXJjbGFzc0NvdW50OiB0aGlzLnNhdmVEYXRhLm1hc3RlcmNsYXNzZXMubGVuZ3RoLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wb2ludGVyWCAqIDEwMDApIC8gMTAwMCxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnBvaW50ZXJZICogMTAwMCkgLyAxMDAwLFxuICAgICAgICByZXNvbmFuY2U6IE1hdGgucm91bmQodGhpcy5yZXNvbmFuY2UpLFxuICAgICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnRpY2soc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLnJlbmRlckZyYW1lKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRSZWhlYXJzYWwoaW5kZXggPSAwKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc3RhcnRSZWhlYXJzYWwoaW5kZXgpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJTdGF0aWNGb3JUZXN0KCk6IHZvaWQge1xuICAgICAgICBzZWxmLnRyaWdnZXJKYXJnb25TdGF0aWMoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZT8uKCk7XG4gIH1cbn1cblxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB7XG4gIG5ldyBDYWRlbmNlV2F2ZUxhYigpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQUVPLE1BQU0sVUFBZ0Q7QUFBQSxJQUMzRCxVQUFVO0FBQUEsTUFDUixJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixLQUFLO0FBQUEsTUFDTCxPQUFPO0FBQUEsTUFDUCxRQUFRO0FBQUEsTUFDUixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0EsWUFBWTtBQUFBLE1BQ1YsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osS0FBSztBQUFBLE1BQ0wsT0FBTztBQUFBLE1BQ1AsUUFBUTtBQUFBLE1BQ1IsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBLGFBQWE7QUFBQSxNQUNYLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLEtBQUs7QUFBQSxNQUNMLE9BQU87QUFBQSxNQUNQLFFBQVE7QUFBQSxNQUNSLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQSxVQUFVO0FBQUEsTUFDUixJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixLQUFLO0FBQUEsTUFDTCxPQUFPO0FBQUEsTUFDUCxRQUFRO0FBQUEsTUFDUixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0EscUJBQXFCO0FBQUEsTUFDbkIsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osS0FBSztBQUFBLE1BQ0wsT0FBTztBQUFBLE1BQ1AsUUFBUTtBQUFBLE1BQ1IsYUFBYTtBQUFBLElBQ2Y7QUFBQSxFQUNGO0FBRU8sTUFBTSxlQUFtQztBQUFBLElBQzlDO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLEVBQ0Y7QUFFTyxNQUFNLGFBQTBCO0FBQUEsSUFDckM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxRQUNSO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixhQUFhO0FBQUEsVUFDYixjQUFjO0FBQUEsVUFDZCxRQUFRO0FBQUEsVUFDUixVQUFVO0FBQUEsWUFDUjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sVUFBVTtBQUFBLGNBQ1YsU0FBUztBQUFBLFlBQ1g7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixVQUFVO0FBQUEsY0FDVixTQUFTO0FBQUEsY0FDVCxjQUFjO0FBQUEsWUFDaEI7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixVQUFVO0FBQUEsY0FDVixTQUFTO0FBQUEsWUFDWDtBQUFBLFVBQ0Y7QUFBQSxVQUNBLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxZQUNUO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixTQUFTO0FBQUEsY0FDVCxVQUFVO0FBQUEsY0FDVixnQkFBZ0I7QUFBQSxZQUNsQjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFNBQVM7QUFBQSxjQUNULFVBQVU7QUFBQSxjQUNWLGdCQUFnQjtBQUFBLFlBQ2xCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sU0FBUztBQUFBLGNBQ1QsVUFBVTtBQUFBLGNBQ1YsZ0JBQWdCO0FBQUEsWUFDbEI7QUFBQSxVQUNGO0FBQUEsVUFDQSxhQUFhO0FBQUEsVUFDYixnQkFBZ0I7QUFBQSxRQUNsQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLGFBQWE7QUFBQSxVQUNiLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLFVBQVU7QUFBQSxZQUNSO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixVQUFVO0FBQUEsWUFDWjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFVBQVU7QUFBQSxjQUNWLFNBQVM7QUFBQSxjQUNULGNBQWM7QUFBQSxZQUNoQjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFVBQVU7QUFBQSxjQUNWLFNBQVM7QUFBQSxjQUNULGNBQWM7QUFBQSxZQUNoQjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxZQUNUO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixTQUFTO0FBQUEsY0FDVCxVQUFVO0FBQUEsY0FDVixnQkFBZ0I7QUFBQSxZQUNsQjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFNBQVM7QUFBQSxjQUNULFVBQVU7QUFBQSxjQUNWLGdCQUFnQjtBQUFBLFlBQ2xCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sU0FBUztBQUFBLGNBQ1QsVUFBVTtBQUFBLGNBQ1YsZ0JBQWdCO0FBQUEsWUFDbEI7QUFBQSxVQUNGO0FBQUEsVUFDQSxhQUFhO0FBQUEsVUFDYixnQkFBZ0I7QUFBQSxRQUNsQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLGFBQWE7QUFBQSxVQUNiLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLFVBQVU7QUFBQSxZQUNSO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixVQUFVO0FBQUEsWUFDWjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFVBQVU7QUFBQSxjQUNWLFNBQVM7QUFBQSxjQUNULGNBQWM7QUFBQSxZQUNoQjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFVBQVU7QUFBQSxjQUNWLFNBQVM7QUFBQSxZQUNYO0FBQUEsVUFDRjtBQUFBLFVBQ0EsVUFBVTtBQUFBLFVBQ1YsV0FBVztBQUFBLFlBQ1Q7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFNBQVM7QUFBQSxjQUNULFVBQVU7QUFBQSxjQUNWLGdCQUFnQjtBQUFBLFlBQ2xCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sU0FBUztBQUFBLGNBQ1QsVUFBVTtBQUFBLGNBQ1YsZ0JBQWdCO0FBQUEsWUFDbEI7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixTQUFTO0FBQUEsY0FDVCxVQUFVO0FBQUEsY0FDVixnQkFBZ0I7QUFBQSxZQUNsQjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLGFBQWE7QUFBQSxVQUNiLGdCQUFnQjtBQUFBLFFBQ2xCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixVQUFVO0FBQUEsUUFDUjtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osYUFBYTtBQUFBLFVBQ2IsY0FBYztBQUFBLFVBQ2QsUUFBUTtBQUFBLFVBQ1IsVUFBVTtBQUFBLFlBQ1I7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFVBQVU7QUFBQSxZQUNaO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sVUFBVTtBQUFBLGNBQ1YsU0FBUztBQUFBLGNBQ1QsY0FBYztBQUFBLFlBQ2hCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sVUFBVTtBQUFBLGNBQ1YsU0FBUztBQUFBLFlBQ1g7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixVQUFVO0FBQUEsY0FDVixTQUFTO0FBQUEsWUFDWDtBQUFBLFVBQ0Y7QUFBQSxVQUNBLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxZQUNUO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixTQUFTO0FBQUEsY0FDVCxVQUFVO0FBQUEsY0FDVixnQkFBZ0I7QUFBQSxZQUNsQjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFNBQVM7QUFBQSxjQUNULFVBQVU7QUFBQSxjQUNWLGdCQUFnQjtBQUFBLFlBQ2xCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sU0FBUztBQUFBLGNBQ1QsVUFBVTtBQUFBLGNBQ1YsZ0JBQWdCO0FBQUEsWUFDbEI7QUFBQSxVQUNGO0FBQUEsVUFDQSxhQUFhO0FBQUEsVUFDYixnQkFBZ0I7QUFBQSxRQUNsQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLGFBQWE7QUFBQSxVQUNiLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLFVBQVU7QUFBQSxZQUNSO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixVQUFVO0FBQUEsWUFDWjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFVBQVU7QUFBQSxjQUNWLFNBQVM7QUFBQSxjQUNULGNBQWM7QUFBQSxZQUNoQjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFVBQVU7QUFBQSxjQUNWLFNBQVM7QUFBQSxZQUNYO0FBQUEsVUFDRjtBQUFBLFVBQ0EsVUFBVTtBQUFBLFVBQ1YsV0FBVztBQUFBLFlBQ1Q7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFNBQVM7QUFBQSxjQUNULFVBQVU7QUFBQSxjQUNWLGdCQUFnQjtBQUFBLFlBQ2xCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sU0FBUztBQUFBLGNBQ1QsVUFBVTtBQUFBLGNBQ1YsZ0JBQWdCO0FBQUEsWUFDbEI7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixTQUFTO0FBQUEsY0FDVCxVQUFVO0FBQUEsY0FDVixnQkFBZ0I7QUFBQSxZQUNsQjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLGFBQWE7QUFBQSxVQUNiLGdCQUFnQjtBQUFBLFFBQ2xCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osYUFBYTtBQUFBLFVBQ2IsY0FBYztBQUFBLFVBQ2QsUUFBUTtBQUFBLFVBQ1IsVUFBVTtBQUFBLFlBQ1I7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFVBQVU7QUFBQSxjQUNWLFNBQVM7QUFBQSxZQUNYO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sVUFBVTtBQUFBLGNBQ1YsU0FBUztBQUFBLGNBQ1QsY0FBYztBQUFBLFlBQ2hCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sVUFBVTtBQUFBLGNBQ1YsU0FBUztBQUFBLFlBQ1g7QUFBQSxVQUNGO0FBQUEsVUFDQSxVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsWUFDVDtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sU0FBUztBQUFBLGNBQ1QsVUFBVTtBQUFBLGNBQ1YsZ0JBQWdCO0FBQUEsWUFDbEI7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixTQUFTO0FBQUEsY0FDVCxVQUFVO0FBQUEsY0FDVixnQkFBZ0I7QUFBQSxZQUNsQjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFNBQVM7QUFBQSxjQUNULFVBQVU7QUFBQSxjQUNWLGdCQUFnQjtBQUFBLFlBQ2xCO0FBQUEsVUFDRjtBQUFBLFVBQ0EsYUFBYTtBQUFBLFVBQ2IsZ0JBQWdCO0FBQUEsUUFDbEI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxRQUNSO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixhQUFhO0FBQUEsVUFDYixjQUFjO0FBQUEsVUFDZCxRQUFRO0FBQUEsVUFDUixVQUFVO0FBQUEsWUFDUjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sVUFBVTtBQUFBLFlBQ1o7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixVQUFVO0FBQUEsY0FDVixTQUFTO0FBQUEsY0FDVCxjQUFjO0FBQUEsWUFDaEI7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixVQUFVO0FBQUEsY0FDVixTQUFTO0FBQUEsWUFDWDtBQUFBLFVBQ0Y7QUFBQSxVQUNBLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxZQUNUO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixTQUFTO0FBQUEsY0FDVCxVQUFVO0FBQUEsY0FDVixnQkFBZ0I7QUFBQSxZQUNsQjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFNBQVM7QUFBQSxjQUNULFVBQVU7QUFBQSxjQUNWLGdCQUFnQjtBQUFBLFlBQ2xCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sU0FBUztBQUFBLGNBQ1QsVUFBVTtBQUFBLGNBQ1YsZ0JBQWdCO0FBQUEsWUFDbEI7QUFBQSxVQUNGO0FBQUEsVUFDQSxhQUFhO0FBQUEsVUFDYixnQkFBZ0I7QUFBQSxRQUNsQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLGFBQWE7QUFBQSxVQUNiLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLFVBQVU7QUFBQSxZQUNSO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixVQUFVO0FBQUEsWUFDWjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFVBQVU7QUFBQSxjQUNWLFNBQVM7QUFBQSxZQUNYO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sVUFBVTtBQUFBLGNBQ1YsU0FBUztBQUFBLGNBQ1QsY0FBYztBQUFBLFlBQ2hCO0FBQUEsVUFDRjtBQUFBLFVBQ0EsVUFBVTtBQUFBLFVBQ1YsV0FBVztBQUFBLFlBQ1Q7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFNBQVM7QUFBQSxjQUNULFVBQVU7QUFBQSxjQUNWLGdCQUFnQjtBQUFBLFlBQ2xCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sU0FBUztBQUFBLGNBQ1QsVUFBVTtBQUFBLGNBQ1YsZ0JBQWdCO0FBQUEsWUFDbEI7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixTQUFTO0FBQUEsY0FDVCxVQUFVO0FBQUEsY0FDVixnQkFBZ0I7QUFBQSxZQUNsQjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLGFBQWE7QUFBQSxVQUNiLGdCQUFnQjtBQUFBLFFBQ2xCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osYUFBYTtBQUFBLFVBQ2IsY0FBYztBQUFBLFVBQ2QsUUFBUTtBQUFBLFVBQ1IsVUFBVTtBQUFBLFlBQ1I7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFVBQVU7QUFBQSxjQUNWLFNBQVM7QUFBQSxZQUNYO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sVUFBVTtBQUFBLGNBQ1YsU0FBUztBQUFBLGNBQ1QsY0FBYztBQUFBLFlBQ2hCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sVUFBVTtBQUFBLGNBQ1YsU0FBUztBQUFBLFlBQ1g7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixVQUFVO0FBQUEsWUFDWjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxZQUNUO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixTQUFTO0FBQUEsY0FDVCxVQUFVO0FBQUEsY0FDVixnQkFBZ0I7QUFBQSxZQUNsQjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFNBQVM7QUFBQSxjQUNULFVBQVU7QUFBQSxjQUNWLGdCQUFnQjtBQUFBLFlBQ2xCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sU0FBUztBQUFBLGNBQ1QsVUFBVTtBQUFBLGNBQ1YsZ0JBQWdCO0FBQUEsWUFDbEI7QUFBQSxVQUNGO0FBQUEsVUFDQSxhQUFhO0FBQUEsVUFDYixnQkFBZ0I7QUFBQSxRQUNsQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osVUFBVTtBQUFBLFFBQ1I7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLGFBQWE7QUFBQSxVQUNiLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLFVBQVU7QUFBQSxZQUNSO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixVQUFVO0FBQUEsWUFDWjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFVBQVU7QUFBQSxjQUNWLFNBQVM7QUFBQSxjQUNULGNBQWM7QUFBQSxZQUNoQjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFVBQVU7QUFBQSxjQUNWLFNBQVM7QUFBQSxZQUNYO0FBQUEsVUFDRjtBQUFBLFVBQ0EsVUFBVTtBQUFBLFVBQ1YsV0FBVztBQUFBLFlBQ1Q7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFNBQVM7QUFBQSxjQUNULFVBQVU7QUFBQSxjQUNWLGdCQUFnQjtBQUFBLFlBQ2xCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sU0FBUztBQUFBLGNBQ1QsVUFBVTtBQUFBLGNBQ1YsZ0JBQWdCO0FBQUEsWUFDbEI7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixTQUFTO0FBQUEsY0FDVCxVQUFVO0FBQUEsY0FDVixnQkFBZ0I7QUFBQSxZQUNsQjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLGFBQWE7QUFBQSxVQUNiLGdCQUFnQjtBQUFBLFFBQ2xCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osYUFBYTtBQUFBLFVBQ2IsY0FBYztBQUFBLFVBQ2QsUUFBUTtBQUFBLFVBQ1IsVUFBVTtBQUFBLFlBQ1I7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFVBQVU7QUFBQSxZQUNaO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sVUFBVTtBQUFBLGNBQ1YsU0FBUztBQUFBLFlBQ1g7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixVQUFVO0FBQUEsY0FDVixTQUFTO0FBQUEsY0FDVCxjQUFjO0FBQUEsWUFDaEI7QUFBQSxVQUNGO0FBQUEsVUFDQSxVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsWUFDVDtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sU0FBUztBQUFBLGNBQ1QsVUFBVTtBQUFBLGNBQ1YsZ0JBQWdCO0FBQUEsWUFDbEI7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixTQUFTO0FBQUEsY0FDVCxVQUFVO0FBQUEsY0FDVixnQkFBZ0I7QUFBQSxZQUNsQjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFNBQVM7QUFBQSxjQUNULFVBQVU7QUFBQSxjQUNWLGdCQUFnQjtBQUFBLFlBQ2xCO0FBQUEsVUFDRjtBQUFBLFVBQ0EsYUFBYTtBQUFBLFVBQ2IsZ0JBQWdCO0FBQUEsUUFDbEI7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixhQUFhO0FBQUEsVUFDYixjQUFjO0FBQUEsVUFDZCxRQUFRO0FBQUEsVUFDUixVQUFVO0FBQUEsWUFDUjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sVUFBVTtBQUFBLFlBQ1o7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixVQUFVO0FBQUEsY0FDVixTQUFTO0FBQUEsY0FDVCxjQUFjO0FBQUEsWUFDaEI7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixVQUFVO0FBQUEsY0FDVixTQUFTO0FBQUEsWUFDWDtBQUFBLFVBQ0Y7QUFBQSxVQUNBLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxZQUNUO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixTQUFTO0FBQUEsY0FDVCxVQUFVO0FBQUEsY0FDVixnQkFBZ0I7QUFBQSxZQUNsQjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFNBQVM7QUFBQSxjQUNULFVBQVU7QUFBQSxjQUNWLGdCQUFnQjtBQUFBLFlBQ2xCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sU0FBUztBQUFBLGNBQ1QsVUFBVTtBQUFBLGNBQ1YsZ0JBQWdCO0FBQUEsWUFDbEI7QUFBQSxVQUNGO0FBQUEsVUFDQSxhQUFhO0FBQUEsVUFDYixnQkFBZ0I7QUFBQSxRQUNsQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDbHFCQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDtBQW9CQSxXQUFTLDZCQUNQLE1BQ0EsU0FDTTtBQUNOLFFBQUksU0FBUyxVQUFhLFNBQVMsS0FBTTtBQUN6QyxRQUFJLFFBQVEsS0FBSztBQUNmLHdCQUFrQixRQUFRLEtBQUssSUFBSTtBQUFBLElBQ3JDLFdBQVcsT0FBTyxTQUFTLFlBQVksQ0FBQyxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQzNELGlCQUFXLENBQUMsR0FBRyxDQUFDLEtBQUssT0FBTyxRQUFRLElBQStCLEdBQUc7QUFDcEUsWUFBSSxNQUFNLE9BQVcsbUJBQWtCLEdBQUcsQ0FBQztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxzQkFDYixNQUNBLFNBQ2U7QUFDZixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZixZQUFNLFVBQVUsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNuQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxZQUFNLFFBQVE7QUFBQSxRQUNaLE9BQU8sUUFBUSxJQUErQixFQUMzQyxPQUFPLENBQUMsQ0FBQyxFQUFFLENBQUMsTUFBTSxNQUFNLE1BQVMsRUFDakMsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLE1BQU0sVUFBVSxHQUFHLENBQUMsQ0FBQztBQUFBLE1BQ3BDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFPTyxXQUFTLGlCQUNkLFVBQ0EsVUFBMkIsQ0FBQyxHQUNoQjtBQUNaLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLGNBQWMsQ0FBQyxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDekQsYUFBTyxRQUFRLFdBQVcsT0FBTyxXQUFXO0FBQzFDLGNBQU0sT0FBTyxNQUFNLFNBQVMsTUFBTTtBQUNsQyxZQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxnQkFBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQ3pDLGlCQUFPO0FBQUEsUUFDVDtBQUlBLHFDQUE2QixNQUFNLE9BQU87QUFDMUMsZUFBTztBQUFBLE1BQ1QsR0FBRyxPQUFPO0FBQUEsSUFDWjtBQUVBLFFBQUksV0FBVztBQUNmLFVBQU0sTUFBTSxPQUFPLFdBQW1CO0FBQ3BDLFVBQUksU0FBVTtBQUNkLFVBQUk7QUFDRixjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsY0FBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQUEsTUFDM0MsU0FBUyxPQUFPO0FBQ2QsZ0JBQVEsTUFBTSx3QkFBd0IsS0FBSztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLGVBQWUsRUFBQyxRQUFRLE1BQU0sT0FBTTtBQUMxQyxVQUFNLE1BQU8sV0FBcUM7QUFDbEQsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFNBQUs7QUFBQSxNQUNIO0FBQUEsTUFDQSxNQUFNO0FBQ0osWUFBSSxLQUFLLG9CQUFvQixTQUFVLE1BQUssSUFBSSxrQkFBa0I7QUFBQSxNQUNwRTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQ0EsU0FBSyxpQkFBaUIsWUFBWSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsWUFBWTtBQUUxRSxVQUFNLGNBQWMsUUFBUSxjQUFjO0FBQzFDLFFBQUksUUFBK0M7QUFDbkQsUUFBSSxPQUFPLFNBQVMsV0FBVyxLQUFLLGNBQWMsR0FBRztBQUNuRCxZQUFNLFlBQVksS0FBSyxJQUFJLEtBQU0sV0FBVztBQUM1QyxjQUFRLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFNBQVM7QUFBQSxJQUMzRDtBQUVBLFdBQU8sTUFBTTtBQUNYLGlCQUFXO0FBQ1gsWUFBTSxNQUFNO0FBQ1osVUFBSSxVQUFVLEtBQU0sZUFBYyxLQUFLO0FBQUEsSUFDekM7QUFBQSxFQUNGOzs7QUN2TUEsV0FBUyxRQUFRLEdBQW1CO0FBQ2xDLFdBQU8sT0FBTyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSTtBQUFBLEVBQzVEO0FBRUEsaUJBQWUsY0FBYyxLQUFzQztBQUNqRSxVQUFNLE1BQU0sTUFBTSxVQUEwQixLQUFLLElBQUk7QUFDckQsV0FBTyxPQUFPLFFBQVEsWUFBWSxNQUFNO0FBQUEsRUFDMUM7QUFFQSxXQUFTLGVBQWUsS0FBYSxPQUFzQjtBQUN6RCxTQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsRUFDM0I7QUFHTyxXQUFTLFlBQVksVUFBd0IsQ0FBQyxHQUFpQjtBQUNwRSxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFFBQVEsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUMxQyxVQUFNLGlCQUFpQixRQUFRO0FBQy9CLFVBQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLFFBQVEsc0JBQXNCLEVBQUU7QUFDdkUsVUFBTSxNQUFNLFFBQVEsUUFBUSxNQUFNLFlBQVksSUFBSTtBQUVsRCxRQUFJLE1BQTJCO0FBQy9CLFFBQUksYUFBOEI7QUFDbEMsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFVBQTJCO0FBQy9CLFFBQUksV0FBVztBQUNmLFFBQUksb0JBQW9CO0FBRXhCLFVBQU0sV0FBVyxvQkFBSSxJQUF5QjtBQUM5QyxVQUFNLFVBQVUsb0JBQUksSUFBeUI7QUFDN0MsVUFBTSxlQUFlLG9CQUFJLElBQTJCO0FBQ3BELFVBQU0saUJBQWlCLG9CQUFJLElBQVk7QUFDdkMsVUFBTSxpQkFBaUIsb0JBQUksSUFBeUM7QUFDcEUsVUFBTSxZQUFZLG9CQUFJLElBQW9CO0FBRTFDLFFBQUksYUFJTztBQUNYLFFBQUksYUFBeUQ7QUFDN0QsUUFBSSxnQkFBK0I7QUFDbkMsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxnQkFBZ0I7QUFDbEIsV0FBSyxjQUFjLGNBQWMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNqRCxZQUFJLENBQUMsWUFBWSxDQUFDLHFCQUFxQixVQUFVLE1BQU07QUFDckQsa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxZQUFrQjtBQUN6QixVQUFJLFdBQVksWUFBVyxLQUFLLFFBQVEsUUFBUSxJQUFJO0FBQ3BELFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUNsQyxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFBQSxJQUNwQztBQUVBLGFBQVMsZ0JBQXFDO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFVBQUksSUFBSyxRQUFPO0FBQ2hCLFlBQU0sT0FDSixRQUFRLGtCQUNQLE1BQU07QUFDTCxjQUFNLFdBQ0osV0FBVyxnQkFDVixXQUNFO0FBQ0wsWUFBSSxDQUFDLFNBQVUsT0FBTSxJQUFJLE1BQU0sMEJBQTBCO0FBQ3pELGVBQU8sSUFBSSxTQUFTO0FBQUEsTUFDdEI7QUFDRixVQUFJO0FBQ0YsY0FBTSxLQUFLO0FBQ1gscUJBQWEsSUFBSSxXQUFXO0FBQzVCLGtCQUFVLElBQUksV0FBVztBQUN6QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixtQkFBVyxRQUFRLElBQUksV0FBVztBQUNsQyxrQkFBVTtBQUNWLGVBQU87QUFBQSxNQUNULFFBQVE7QUFDTixjQUFNO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsV0FBVyxLQUFnRDtBQUN4RSxVQUFJO0FBRUYsY0FBTSxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUNuQyxZQUFJLENBQUMsSUFBSSxHQUFJLFFBQU87QUFDcEIsZUFBTyxNQUFNLElBQUksWUFBWTtBQUFBLE1BQy9CLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxjQUFjLFVBQStDO0FBQzFFLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFlBQU0sU0FBUyxRQUFRLElBQUksUUFBUTtBQUNuQyxVQUFJLE9BQVEsUUFBTztBQUNuQixZQUFNLFdBQVcsZUFBZSxJQUFJLFFBQVE7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFFckIsWUFBTSxRQUFRLFlBQVk7QUFDeEIsWUFBSTtBQUNGLGdCQUFNLGNBQWMsYUFBYSxJQUFJLFFBQVE7QUFDN0MsY0FBSSxhQUFhO0FBQ2Ysa0JBQU07QUFDTixnQkFBSSxTQUFVLFFBQU87QUFDckIsa0JBQU0sWUFBWSxRQUFRLElBQUksUUFBUTtBQUN0QyxnQkFBSSxVQUFXLFFBQU87QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFdBQVcsY0FBYztBQUMvQixjQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLGNBQUksUUFBUSxTQUFTLElBQUksUUFBUTtBQUNqQyxjQUFJLENBQUMsT0FBTztBQUNWLGdCQUFJLGVBQWUsSUFBSSxRQUFRLEVBQUcsUUFBTztBQUN6QyxrQkFBTSxVQUFVLE1BQU0sV0FBVyxRQUFRO0FBQ3pDLGdCQUFJLENBQUMsV0FBVyxTQUFVLFFBQU87QUFDakMsb0JBQVE7QUFBQSxVQUNWO0FBRUEsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDekQsY0FBSSxTQUFVLFFBQU87QUFDckIsbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGtCQUFRLElBQUksVUFBVSxHQUFHO0FBQ3pCLGlCQUFPO0FBQUEsUUFDVCxRQUFRO0FBQ04sbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGlCQUFPO0FBQUEsUUFDVCxVQUFFO0FBQ0EseUJBQWUsT0FBTyxRQUFRO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEdBQUc7QUFDSCxxQkFBZSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxhQUFPO0FBQUEsSUFDVDtBQUVBLGFBQVMsUUFBUSxTQUFTLEdBQVM7QUFDakM7QUFDQSxtQkFBYTtBQUNiLHNCQUFnQjtBQUNoQixVQUFJLENBQUMsV0FBWTtBQUNqQixZQUFNLFNBQVM7QUFDZixtQkFBYTtBQUNiLFVBQUk7QUFDRixZQUFJLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxLQUFLLHlCQUF5QjtBQUNqRSxnQkFBTSxJQUFJLElBQUk7QUFDZCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLENBQUM7QUFDMUMsaUJBQU8sS0FBSyxLQUFLLGlCQUFpQixPQUFPLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDM0QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQzdELGlCQUFPLE9BQU8sS0FBSyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ3RDLE9BQU87QUFDTCxpQkFBTyxPQUFPLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsYUFBUyxZQUFZLEtBQWEsTUFBc0IsS0FBbUI7QUFDekUsc0JBQWdCO0FBQ2hCLFdBQUssY0FBYyxHQUFHLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdkMsWUFBSSxRQUFRLGlCQUFpQixrQkFBa0IsS0FBSztBQUNsRCwwQkFBZ0I7QUFBQSxRQUNsQjtBQUNBLFlBQUksWUFBWSxRQUFRLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUztBQUNwRTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLHVCQUFhLEVBQUMsS0FBSyxLQUFJO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQU0sWUFBWSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGVBQU8sU0FBUztBQUNoQixlQUFPLE9BQU8sS0FBSyxRQUFRO0FBQzNCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGNBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsQ0FBQztBQUMzQyxZQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQ25ELGdCQUFNLElBQUksSUFBSTtBQUNkLGVBQUssS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9CLGVBQUssS0FBSyx3QkFBd0IsV0FBVyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ2hFLE9BQU87QUFDTCxlQUFLLEtBQUssUUFBUTtBQUFBLFFBQ3BCO0FBQ0EsZUFBTyxVQUFVLE1BQU07QUFDckIsY0FBSSxZQUFZLFdBQVcsUUFBUTtBQUNqQyx5QkFBYTtBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQ0EsZUFBTyxNQUFNO0FBQ2IscUJBQWEsRUFBQyxLQUFLLFFBQVEsS0FBSTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxRQUFRLFVBQWtCLE9BQXVCLENBQUMsR0FBUztBQUNsRSxVQUFJLFNBQVU7QUFDZCxVQUFJLFlBQVksUUFBUSxZQUFZLGtCQUFrQixTQUFVO0FBQ2hFLGNBQVEsS0FBSyxVQUFVLENBQUM7QUFDeEIsWUFBTSxNQUFNLEVBQUU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsYUFBYTtBQUMvQyxxQkFBYSxFQUFDLEtBQUssVUFBVSxLQUFJO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLGtCQUFZLFVBQVUsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFFQSxtQkFBZSxTQUF3QjtBQUNyQyxVQUFJLFNBQVU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsU0FBVTtBQUNmLFVBQUksU0FBUyxVQUFVLGFBQWE7QUFDbEMsWUFBSTtBQUNGLGdCQUFNLFNBQVMsT0FBTztBQUFBLFFBQ3hCLFFBQVE7QUFDTjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLFVBQVUsV0FBVztBQUNoQyxjQUFNLE1BQU07QUFDWixZQUFJLGNBQWMsQ0FBQyxVQUFVO0FBQzNCLGdCQUFNLEVBQUMsS0FBSyxLQUFJLElBQUk7QUFDcEIsdUJBQWE7QUFDYixzQkFBWSxLQUFLLE1BQU0sYUFBYTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFFBQUksS0FBSyxrQkFBa0I7QUFDekIsWUFBTSxZQUFZLE1BQU07QUFDdEIsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUNBLFVBQUksaUJBQWlCLGVBQWUsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFDckUsVUFBSSxpQkFBaUIsV0FBVyxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUFBLElBQ25FO0FBRUEsV0FBTztBQUFBLE1BQ0wsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU0sS0FBSyxRQUFRO0FBQ2pCLFlBQUksU0FBVSxRQUFPLEVBQUMsUUFBUSxDQUFDLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxFQUFDO0FBQzdELGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIscUJBQU8sS0FBSyxHQUFHO0FBQUEsWUFDakIsR0FBRztBQUNILGtCQUFNLFVBQVUsS0FBSyxRQUFRLE1BQU07QUFDakMsa0JBQUksYUFBYSxJQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3JDLDZCQUFhLE9BQU8sR0FBRztBQUFBLGNBQ3pCO0FBQUEsWUFDRixDQUFDO0FBQ0QseUJBQWEsSUFBSSxLQUFLLE9BQU87QUFDN0IsbUJBQU87QUFBQSxVQUNULENBQUM7QUFBQSxRQUNIO0FBQ0EsZUFBTyxFQUFDLFFBQVEsT0FBTTtBQUFBLE1BQ3hCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVEsVUFBVSxPQUFPLENBQUMsR0FBRztBQUMzQixZQUFJLFlBQVksTUFBTztBQUN2QixjQUFNLFdBQVcsY0FBYztBQUMvQixZQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsZUFBZSxDQUFDLFFBQVM7QUFDN0QsY0FBTSxTQUFTLEtBQUssWUFBWTtBQUNoQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sT0FBTyxVQUFVLElBQUksUUFBUTtBQUNuQyxZQUFJLFNBQVMsS0FBSyxTQUFTLFVBQWEsSUFBSSxPQUFPLE9BQVE7QUFDM0Qsa0JBQVUsSUFBSSxVQUFVLENBQUM7QUFFekIsYUFBSyxjQUFjLFFBQVEsRUFBRSxLQUFLLENBQUMsV0FBVztBQUM1QyxjQUFJLFlBQVksU0FBUyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsUUFBUztBQUN0RCxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGlCQUFPLFNBQVM7QUFDaEIsZ0JBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsZ0JBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsY0FBSSxPQUFPLGNBQWM7QUFDdkIsbUJBQU8sYUFBYSxRQUNsQixTQUFTLElBQ0wsS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUMxRDtBQUFBLFVBQ1I7QUFDQSxlQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBTyxNQUFNO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQ2IsNEJBQW9CO0FBQ3BCLGdCQUFRLFFBQVEsSUFBSTtBQUNwQixrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFBQSxNQUMxRDtBQUFBLE1BQ0EsYUFBYTtBQUNYLDRCQUFvQjtBQUNwQixnQkFBUSxDQUFDO0FBQ1Qsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQ3hELGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFBQSxNQUNmLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsVUFBVTtBQUNSLG1CQUFXO0FBQ1gsZ0JBQVE7QUFDUixjQUFNLE1BQU07QUFDWixjQUFNLFVBQVU7QUFDaEIsY0FBTTtBQUNOLHFCQUFhO0FBQ2Isa0JBQVU7QUFDVixrQkFBVTtBQUNWLGFBQUssU0FBUyxRQUFRLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDaGJPLE1BQU0sY0FBTixNQUFrQjtBQUFBLElBQ2Y7QUFBQSxJQUNBLFNBQVM7QUFBQSxJQUNULFdBQVc7QUFBQSxJQUNYLGFBQWE7QUFBQSxJQUVyQixZQUFZLGVBQWUsT0FBTztBQUNoQyxXQUFLLFFBQVEsWUFBWTtBQUFBLFFBQ3ZCLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLGdCQUFnQjtBQUFBLFFBQ2hCLG9CQUFvQjtBQUFBLE1BQ3RCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFQSxNQUFhLFVBQXlCO0FBQ3BDLFVBQUksS0FBSyxPQUFRO0FBQ2pCLFdBQUssU0FBUztBQUNkLFVBQUk7QUFDRixjQUFNLEtBQUssTUFBTSxLQUFLO0FBQUEsVUFDcEIsS0FBSztBQUFBLFVBQ0wsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFVBQ04sT0FBTztBQUFBLFVBQ1AsU0FBUztBQUFBLFFBQ1gsQ0FBQztBQUFBLE1BQ0gsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQUEsSUFFTyxvQkFBMEI7QUFDL0IsVUFBSSxDQUFDLEtBQUssVUFBVTtBQUNsQixhQUFLLFdBQVc7QUFDaEIsYUFBSyxNQUFNLE9BQU87QUFDbEIsYUFBSyxLQUFLLFFBQVEsRUFBRSxLQUFLLE1BQU07QUFDN0IsZUFBSyxnQkFBZ0I7QUFBQSxRQUN2QixDQUFDO0FBQUEsTUFDSCxPQUFPO0FBQ0wsYUFBSyxnQkFBZ0I7QUFBQSxNQUN2QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixVQUFJLEtBQUssV0FBWTtBQUNyQixXQUFLLGFBQWE7QUFDbEIsVUFBSTtBQUNGLGFBQUssTUFBTSxRQUFRLE9BQU8sRUFBRSxNQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUNOLGFBQUssYUFBYTtBQUFBLE1BQ3BCO0FBQUEsSUFDRjtBQUFBLElBRU8sUUFBUSxNQUFlLE9BQU8sR0FBVztBQUM5QyxVQUFJLENBQUMsS0FBSyxTQUFVO0FBQ3BCLFVBQUk7QUFDRixhQUFLLE1BQU0sUUFBUSxNQUFNLEVBQUUsTUFBTSxRQUFRLEtBQUssQ0FBQztBQUFBLE1BQ2pELFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUFBLElBRU8sYUFBc0I7QUFDM0IsWUFBTSxPQUFPLEtBQUssTUFBTSxXQUFXO0FBQ25DLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyxTQUFTLE9BQXNCO0FBQ3BDLFdBQUssTUFBTSxTQUFTLEtBQUs7QUFBQSxJQUMzQjtBQUFBLElBRU8sVUFBbUI7QUFDeEIsYUFBTyxLQUFLLE1BQU0sUUFBUTtBQUFBLElBQzVCO0FBQUEsRUFDRjs7O0FDN0RPLE1BQU0sdUJBQU4sTUFBMkI7QUFBQSxJQUN4QjtBQUFBLElBQ0E7QUFBQSxJQUNBLFdBQW9DO0FBQUEsSUFDcEMsaUJBQWlCO0FBQUEsSUFFakIsUUFBUTtBQUFBLElBQ1IsU0FBUztBQUFBLElBQ1QsTUFBTTtBQUFBLElBRU4sT0FBTztBQUFBLElBQ1AsVUFBVTtBQUFBLElBQ1Ysa0JBQWtCO0FBQUEsSUFDbEIsY0FBYztBQUFBLElBQ2QsYUFBYTtBQUFBLElBQ2IsY0FBYztBQUFBLElBRWQsWUFBd0IsQ0FBQztBQUFBLElBQ3pCLFVBQXdCLENBQUM7QUFBQSxJQUN6QixnQkFBeUYsQ0FBQztBQUFBLElBRWxHLFlBQVksUUFBMkI7QUFDckMsV0FBSyxTQUFTO0FBQ2QsWUFBTSxNQUFNLE9BQU8sV0FBVyxJQUFJO0FBQ2xDLFVBQUksQ0FBQyxLQUFLO0FBQ1IsY0FBTSxJQUFJLE1BQU0sMERBQTBEO0FBQUEsTUFDNUU7QUFDQSxXQUFLLE1BQU07QUFHWCxVQUFJLE9BQU87QUFDWCxZQUFNLE9BQU8sTUFBTTtBQUNqQixlQUFRLE9BQU8sUUFBUztBQUN4QixnQkFBUSxPQUFPLEtBQUs7QUFBQSxNQUN0QjtBQUNBLGVBQVMsTUFBTSxHQUFHLE1BQU0sR0FBRyxPQUFPO0FBQ2hDLGNBQU0sUUFBUSxLQUFLLE1BQU07QUFDekIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGVBQUssY0FBYyxLQUFLO0FBQUEsWUFDdEIsUUFBUSxJQUFJLE9BQU8sS0FBSyxJQUFJLE9BQU8sUUFBUTtBQUFBLFlBQzNDO0FBQUEsWUFDQSxXQUFXLE9BQU8sS0FBSyxJQUFJO0FBQUEsWUFDM0IsT0FBTyxLQUFLLElBQUksS0FBSyxLQUFLO0FBQUEsVUFDNUIsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBRUEsWUFBTSxNQUFNLElBQUksTUFBTTtBQUN0QixVQUFJLE1BQU07QUFDVixVQUFJLFNBQVMsTUFBTTtBQUNqQixhQUFLLFdBQVc7QUFDaEIsYUFBSyxpQkFBaUI7QUFBQSxNQUN4QjtBQUVBLFdBQUssT0FBTztBQUFBLElBQ2Q7QUFBQSxJQUVPLFNBQWU7QUFDcEIsV0FBSyxNQUFNLEtBQUssSUFBSSxPQUFPLG9CQUFvQixHQUFHLENBQUM7QUFDbkQsV0FBSyxRQUFRLEtBQUssSUFBSSxLQUFLLE9BQU8sVUFBVTtBQUM1QyxXQUFLLFNBQVMsS0FBSyxJQUFJLEtBQUssT0FBTyxXQUFXO0FBQzlDLFdBQUssT0FBTyxRQUFRLEtBQUssTUFBTSxLQUFLLFFBQVEsS0FBSyxHQUFHO0FBQ3BELFdBQUssT0FBTyxTQUFTLEtBQUssTUFBTSxLQUFLLFNBQVMsS0FBSyxHQUFHO0FBQ3RELFdBQUssSUFBSSxhQUFhLEtBQUssS0FBSyxHQUFHLEdBQUcsS0FBSyxLQUFLLEdBQUcsQ0FBQztBQUFBLElBQ3REO0FBQUEsSUFFTyxjQUFjLFFBQVEsV0FBVyxhQUFhLElBQVU7QUFDN0QsV0FBSyxRQUFRLEtBQUssRUFBRSxVQUFVLEdBQUcsTUFBTSxDQUFDO0FBQ3hDLFlBQU0sUUFBUSxLQUFLLGFBQWE7QUFDaEMsWUFBTSxLQUFLLE1BQU0sSUFBSSxNQUFNLElBQUk7QUFDL0IsWUFBTSxLQUFLLE1BQU0sSUFBSSxNQUFNLElBQUk7QUFDL0IsZUFBUyxJQUFJLEdBQUcsSUFBSSxZQUFZLEtBQUs7QUFDbkMsY0FBTSxRQUFTLEtBQUssS0FBSyxJQUFJLElBQUssY0FBYyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQ3ZFLGNBQU0sUUFBUSxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQ25DLGFBQUssVUFBVSxLQUFLO0FBQUEsVUFDbEIsR0FBRyxNQUFNLEtBQUssT0FBTyxJQUFJLE9BQU8sTUFBTSxJQUFJO0FBQUEsVUFDMUMsR0FBRyxNQUFNLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUNoQyxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksUUFBUTtBQUFBLFVBQzlCLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxRQUFRLE9BQU87QUFBQSxVQUNyQyxNQUFNO0FBQUEsVUFDTixTQUFTLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUNoQyxNQUFNLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM1QjtBQUFBLFFBQ0YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFTyxhQUFhLGFBQWEsR0FBUztBQUN4QyxXQUFLLGNBQWM7QUFDbkIsV0FBSyxhQUFhLEtBQUssSUFBSSxPQUFPLEtBQUssSUFBSSxNQUFNLFVBQVUsQ0FBQztBQUM1RCxZQUFNLFFBQVEsS0FBSyxhQUFhO0FBQ2hDLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGFBQUssVUFBVSxLQUFLO0FBQUEsVUFDbEIsR0FBRyxNQUFNLElBQUksS0FBSyxPQUFPLElBQUksTUFBTTtBQUFBLFVBQ25DLEdBQUcsTUFBTSxJQUFJLEtBQUssT0FBTyxJQUFJLE1BQU07QUFBQSxVQUNuQyxJQUFJLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMxQixLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUM1QixNQUFNO0FBQUEsVUFDTixTQUFTLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUNoQyxNQUFNLElBQUksS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMxQixPQUFPO0FBQUEsUUFDVCxDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVPLG9CQUEwQjtBQUMvQixZQUFNLFFBQVEsS0FBSyxhQUFhO0FBQ2hDLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGFBQUssVUFBVSxLQUFLO0FBQUEsVUFDbEIsR0FBRyxLQUFLLE9BQU8sSUFBSSxLQUFLO0FBQUEsVUFDeEIsR0FBRyxNQUFNLElBQUksTUFBTSxJQUFJLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDdkMsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDNUIsSUFBSSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDMUIsTUFBTTtBQUFBLFVBQ04sU0FBUyxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDL0IsTUFBTSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDNUIsT0FBTyxJQUFJLE1BQU0sSUFBSSxZQUFZO0FBQUEsUUFDbkMsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFTyxlQUErRDtBQUNwRSxZQUFNLFVBQVUsS0FBSyxTQUFTO0FBQzlCLFlBQU0sWUFBWSxVQUFVLEtBQUs7QUFDakMsWUFBTSxnQkFBZ0IsVUFBVSxLQUFLLFNBQVMsT0FBTyxLQUFLLElBQUksS0FBSyxLQUFLLFNBQVMsSUFBSTtBQUNyRixZQUFNLFNBQVMsS0FBSyxJQUFJLElBQUksS0FBSyxTQUFTLFlBQVksYUFBYTtBQUNuRSxZQUFNLGVBQWUsS0FBSyxRQUFRLE1BQU0sS0FBSztBQUM3QyxZQUFNLGFBQWEsS0FBSyxRQUFRLE1BQU0sS0FBSztBQUMzQyxhQUFPO0FBQUEsUUFDTCxHQUFHO0FBQUEsUUFDSCxHQUFHO0FBQUEsUUFDSCxHQUFHLEtBQUssSUFBSSxLQUFLLEtBQUssUUFBUSxhQUFhLFlBQVk7QUFBQSxRQUN2RCxHQUFHO0FBQUEsTUFDTDtBQUFBLElBQ0Y7QUFBQSxJQUVPLEtBQUssSUFBWSxRQUFrQztBQUN4RCxZQUFNLFlBQVksS0FBSyxJQUFJLEtBQUssSUFBSSxJQUFJLENBQUMsR0FBRyxHQUFHO0FBQy9DLFdBQUssUUFBUTtBQUdiLFlBQU0sY0FBYztBQUNwQixXQUFLLFlBQVksT0FBTyxnQkFBZ0IsS0FBSyxXQUFXLEtBQUssSUFBSSxHQUFHLFlBQVksV0FBVztBQUUzRixZQUFNLGVBQWUsT0FBTyxlQUFlLElBQUk7QUFDL0MsV0FBSyxvQkFBb0IsZUFBZSxLQUFLLG1CQUFtQixLQUFLLElBQUksR0FBRyxZQUFZLEdBQUc7QUFFM0YsWUFBTSxnQkFBZ0IsT0FBTyxnQkFBZ0IsSUFBSTtBQUNqRCxXQUFLLGdCQUFnQixnQkFBZ0IsS0FBSyxlQUFlLEtBQUssSUFBSSxHQUFHLFlBQVksR0FBRztBQUVwRixVQUFJLEtBQUssYUFBYTtBQUNwQixhQUFLLGNBQWMsWUFBWTtBQUMvQixZQUFJLEtBQUssYUFBYSxNQUFNO0FBQzFCLGVBQUssY0FBYztBQUFBLFFBQ3JCO0FBQUEsTUFDRjtBQUdBLGVBQVMsSUFBSSxLQUFLLFFBQVEsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ2pELGFBQUssUUFBUSxDQUFDLEVBQUUsWUFBWSxZQUFZO0FBQ3hDLFlBQUksS0FBSyxRQUFRLENBQUMsRUFBRSxZQUFZLEdBQUc7QUFDakMsZUFBSyxRQUFRLE9BQU8sR0FBRyxDQUFDO0FBQUEsUUFDMUI7QUFBQSxNQUNGO0FBR0EsZUFBUyxJQUFJLEtBQUssVUFBVSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDbkQsY0FBTSxJQUFJLEtBQUssVUFBVSxDQUFDO0FBQzFCLFVBQUUsUUFBUTtBQUNWLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxNQUFNO0FBQ1IsVUFBRSxNQUFNO0FBQ1IsWUFBSSxFQUFFLFFBQVEsRUFBRSxTQUFTO0FBQ3ZCLGVBQUssVUFBVSxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQzVCO0FBQUEsTUFDRjtBQUdBLFdBQUssT0FBTyxpQkFBaUIsT0FBTyxhQUFhLE9BQU8sS0FBSyxVQUFVLFNBQVMsTUFBTSxLQUFLLE9BQU8sSUFBSSxZQUFZLElBQUk7QUFDcEgsY0FBTSxRQUFRLEtBQUssYUFBYTtBQUNoQyxhQUFLLFVBQVUsS0FBSztBQUFBLFVBQ2xCLEdBQUcsTUFBTSxJQUFJLEtBQUssT0FBTyxJQUFJLE1BQU07QUFBQSxVQUNuQyxHQUFHLE1BQU0sSUFBSSxNQUFNLEtBQUssT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQy9DLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQzVCLElBQUksTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzFCLE1BQU07QUFBQSxVQUNOLFNBQVMsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQy9CLE1BQU0sTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzVCLE9BQU87QUFBQSxRQUNULENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRU8sT0FBTyxRQUFrQztBQUM5QyxZQUFNLE1BQU0sS0FBSztBQUNqQixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sSUFBSSxLQUFLO0FBRWYsVUFBSSxVQUFVLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFHeEIsVUFBSSxLQUFLLGtCQUFrQixLQUFLLFVBQVU7QUFDeEMsY0FBTSxNQUFNLEtBQUs7QUFDakIsY0FBTSxRQUFRLEtBQUssSUFBSSxJQUFJLElBQUksT0FBTyxJQUFJLElBQUksTUFBTTtBQUNwRCxjQUFNLEtBQUssSUFBSSxRQUFRO0FBQ3ZCLGNBQU0sS0FBSyxJQUFJLFNBQVM7QUFDeEIsWUFBSSxVQUFVLE1BQU0sSUFBSSxNQUFNLE1BQU0sSUFBSSxNQUFNLEtBQUssSUFBSSxFQUFFO0FBQUEsTUFDM0QsT0FBTztBQUNMLGNBQU0sT0FBTyxJQUFJLHFCQUFxQixHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ2hELGFBQUssYUFBYSxHQUFHLFNBQVM7QUFDOUIsYUFBSyxhQUFhLEdBQUcsU0FBUztBQUM5QixZQUFJLFlBQVk7QUFDaEIsWUFBSSxTQUFTLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFBQSxNQUN6QjtBQUdBLFlBQU0sWUFBWSxJQUFJLHFCQUFxQixHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ3JELGdCQUFVLGFBQWEsR0FBRyx1QkFBdUI7QUFDakQsZ0JBQVUsYUFBYSxLQUFLLHdCQUF3QjtBQUNwRCxnQkFBVSxhQUFhLEdBQUcsdUJBQXVCO0FBQ2pELFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUV2QixZQUFNLFFBQVEsS0FBSyxhQUFhO0FBR2hDLFVBQUksS0FBSztBQUNULFdBQUssVUFBVSxLQUFLLE1BQU0sR0FBRyxNQUFNLEdBQUcsTUFBTSxHQUFHLE1BQU0sR0FBRyxFQUFFO0FBQzFELFVBQUksWUFBWTtBQUNoQixVQUFJLEtBQUs7QUFDVCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxjQUFjLE9BQU8sZUFDckIsNEJBQ0EsT0FBTyxhQUFhLEtBQ2xCLDZCQUNBO0FBQ04sVUFBSSxPQUFPO0FBQ1gsVUFBSSxLQUFLO0FBR1QsWUFBTSxZQUFZLE9BQVEsT0FBTyxZQUFZLE1BQU8sTUFBTSxLQUFLLGNBQWM7QUFDN0UsWUFBTSxNQUFNLElBQUk7QUFBQSxRQUNkLE1BQU0sSUFBSSxNQUFNLElBQUk7QUFBQSxRQUNwQixNQUFNLElBQUksTUFBTSxJQUFJO0FBQUEsUUFDcEI7QUFBQSxRQUNBLE1BQU0sSUFBSSxNQUFNLElBQUk7QUFBQSxRQUNwQixNQUFNLElBQUksTUFBTSxJQUFJO0FBQUEsUUFDcEIsTUFBTSxJQUFJO0FBQUEsTUFDWjtBQUNBLFVBQUksYUFBYSxHQUFHLHNCQUFzQixVQUFVLFFBQVEsQ0FBQyxDQUFDLEdBQUc7QUFDakUsVUFBSSxhQUFhLEdBQUcsdUJBQXVCO0FBQzNDLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsTUFBTSxHQUFHLE1BQU0sR0FBRyxNQUFNLEdBQUcsTUFBTSxDQUFDO0FBRy9DLFdBQUssYUFBYSxLQUFLLE9BQU8sTUFBTTtBQUdwQyxXQUFLLFNBQVMsS0FBSyxLQUFLO0FBR3hCLGlCQUFXLEtBQUssS0FBSyxTQUFTO0FBQzVCLGNBQU0sS0FBSyxNQUFNLElBQUksTUFBTSxJQUFJO0FBQy9CLGNBQU0sS0FBSyxNQUFNLElBQUksTUFBTSxJQUFJO0FBQy9CLGNBQU0sVUFBVSxNQUFNLElBQUksT0FBTyxFQUFFO0FBQ25DLGNBQU0sVUFBVSxNQUFNLElBQUksT0FBTyxFQUFFO0FBQ25DLFlBQUksS0FBSztBQUNULFlBQUksVUFBVTtBQUNkLFlBQUksUUFBUSxJQUFJLElBQUksS0FBSyxJQUFJLEdBQUcsT0FBTyxHQUFHLEtBQUssSUFBSSxHQUFHLE9BQU8sR0FBRyxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDakYsWUFBSSxjQUFjLEVBQUU7QUFDcEIsWUFBSSxlQUFlLElBQUksRUFBRSxZQUFZO0FBQ3JDLFlBQUksWUFBWSxLQUFLLElBQUksRUFBRSxZQUFZO0FBQ3ZDLFlBQUksT0FBTztBQUNYLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFHQSxXQUFLLGNBQWMsS0FBSyxPQUFPLE1BQU07QUFHckMsVUFBSSxLQUFLLGtCQUFrQixNQUFNO0FBQy9CLGFBQUssdUJBQXVCLEtBQUssT0FBTyxLQUFLLGVBQWU7QUFBQSxNQUM5RDtBQUdBLFVBQUksS0FBSyxhQUFhO0FBQ3BCLGNBQU0sS0FBSyxNQUFNLElBQUksS0FBSyxhQUFhLE1BQU07QUFDN0MsY0FBTSxRQUFRLEtBQUssSUFBSSxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQ3pDLGNBQU0sV0FBVyxJQUFJLHFCQUFxQixLQUFLLE9BQU8sR0FBRyxLQUFLLFFBQVEsS0FBSyxDQUFDO0FBQzVFLGlCQUFTLGFBQWEsR0FBRyx1QkFBdUI7QUFDaEQsaUJBQVMsYUFBYSxNQUFNLDBCQUEwQjtBQUN0RCxpQkFBUyxhQUFhLE1BQU0sMkJBQTJCO0FBQ3ZELGlCQUFTLGFBQWEsR0FBRyx1QkFBdUI7QUFDaEQsWUFBSSxZQUFZO0FBQ2hCLFlBQUksU0FBUyxLQUFLLE9BQU8sTUFBTSxHQUFHLFFBQVEsS0FBSyxNQUFNLENBQUM7QUFBQSxNQUN4RDtBQUdBLFVBQUksT0FBTyxZQUFZO0FBQ3JCLGNBQU0sS0FBSyxNQUFNLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUssT0FBTyxRQUFRLENBQUMsSUFBSSxNQUFNO0FBQzNFLGNBQU0sS0FBSyxNQUFNLElBQUksTUFBTSxJQUFJO0FBQy9CLGNBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxJQUFJLE1BQU0sRUFBRTtBQUN0QyxZQUFJLEtBQUs7QUFDVCxZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0FBQ3RCLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ2xDLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWSxDQUFDLENBQUM7QUFDbEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLEtBQUssS0FBSyxJQUFJLEVBQUU7QUFDM0IsWUFBSSxPQUFPLEtBQUssS0FBSyxHQUFHLEVBQUU7QUFDMUIsWUFBSSxPQUFPLEtBQUssS0FBSyxHQUFHLEVBQUU7QUFDMUIsWUFBSSxPQUFPLEtBQUssS0FBSyxJQUFJLEVBQUU7QUFDM0IsWUFBSSxPQUFPO0FBQ1gsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUVBLFVBQUksUUFBUTtBQUdaLGlCQUFXLEtBQUssS0FBSyxXQUFXO0FBQzlCLGNBQU0sUUFBUSxLQUFLLElBQUssRUFBRSxPQUFPLEVBQUUsVUFBVyxLQUFLLEVBQUU7QUFDckQsWUFBSSxLQUFLO0FBQ1QsWUFBSSxjQUFjLEtBQUssSUFBSSxHQUFHLFFBQVEsR0FBRztBQUN6QyxZQUFJLFlBQVksRUFBRTtBQUNsQixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLE1BQU0sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN4QyxZQUFJLEtBQUs7QUFDVCxZQUFJLFFBQVE7QUFBQSxNQUNkO0FBQUEsSUFDRjtBQUFBLElBRVEsYUFDTixLQUNBLE9BQ0EsUUFDTTtBQUNOLFlBQU0sYUFBYSxNQUFNLElBQUksTUFBTTtBQUNuQyxZQUFNLFVBQVUsT0FBTyxZQUFZO0FBR25DLFVBQUksVUFBVSxRQUFRLEtBQUssY0FBYyxNQUFNO0FBQzdDLGNBQU0sWUFBWSxLQUFLLElBQUksSUFBSSxVQUFVLFFBQVEsT0FBTyxLQUFLLGNBQWMsSUFBSTtBQUMvRSxpQkFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsZ0JBQU0sVUFBVSxNQUFNLElBQUksTUFBTSxLQUFLLE1BQU0sSUFBSTtBQUMvQyxnQkFBTSxPQUFPLEtBQUssSUFBSSxLQUFLLFFBQVEsTUFBTSxJQUFJLE9BQU8sQ0FBQyxJQUFJLE1BQU0sSUFBSTtBQUNuRSxnQkFBTSxPQUFPLElBQUkscUJBQXFCLFNBQVMsTUFBTSxHQUFHLFVBQVUsTUFBTSxVQUFVO0FBQ2xGLGVBQUssYUFBYSxHQUFHLHVCQUF1QixVQUFVLFFBQVEsQ0FBQyxDQUFDLEdBQUc7QUFDbkUsZUFBSyxhQUFhLEdBQUcsd0JBQXdCO0FBQzdDLGNBQUksWUFBWTtBQUNoQixjQUFJLFVBQVU7QUFDZCxjQUFJLE9BQU8sVUFBVSxJQUFJLE1BQU0sQ0FBQztBQUNoQyxjQUFJLE9BQU8sVUFBVSxJQUFJLE1BQU0sQ0FBQztBQUNoQyxjQUFJLE9BQU8sVUFBVSxPQUFPLElBQUksVUFBVTtBQUMxQyxjQUFJLE9BQU8sVUFBVSxPQUFPLElBQUksVUFBVTtBQUMxQyxjQUFJLFVBQVU7QUFDZCxjQUFJLEtBQUs7QUFBQSxRQUNYO0FBQUEsTUFDRjtBQUdBLGlCQUFXLFVBQVUsS0FBSyxlQUFlO0FBQ3ZDLGNBQU0sS0FBSyxNQUFNLElBQUksT0FBTyxRQUFRLE1BQU07QUFDMUMsY0FBTSxhQUFhLElBQUksT0FBTyxPQUFPO0FBRXJDLGNBQU0sWUFBWSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxLQUFLLGNBQWMsT0FBTyxPQUFPLFFBQVEsSUFBSSxDQUFDO0FBQ3hGLGNBQU0sY0FBYyxZQUFZLE1BQU0sS0FBSyxJQUFJLEtBQUssSUFBSSxLQUFLLE9BQU8sTUFBTSxPQUFPLEtBQUssQ0FBQyxJQUFJLElBQUksWUFBWTtBQUMzRyxjQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssT0FBTyxNQUFNLE9BQU8sS0FBSyxLQUFLLE1BQU0sVUFBVTtBQUV6RSxjQUFNLFlBQVksWUFBWSxLQUFLLE9BQU87QUFDMUMsY0FBTSxhQUFhLEtBQUssT0FBTyxNQUFNLEtBQUssT0FBTyxZQUFZO0FBQzdELGNBQU0sU0FBUyxNQUFNLE9BQU8sTUFBTSxPQUFPLE9BQU87QUFDaEQsY0FBTSxLQUFLLGFBQWEsWUFBWTtBQUdwQyxjQUFNLFFBQVEsS0FBSyxPQUFPLE1BQU07QUFDaEMsWUFBSSxZQUFZLE9BQU8sS0FBSyxLQUFLLFFBQVEsQ0FBQyxLQUFLLFFBQVEsRUFBRTtBQUN6RCxZQUFJLFVBQVU7QUFDZCxZQUFJLFFBQVEsS0FBSyxNQUFNLElBQUksUUFBUSxLQUFLLFlBQVksTUFBTSxHQUFHLEtBQUssSUFBSSxDQUFDO0FBQ3ZFLFlBQUksS0FBSztBQUdULFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxLQUFLLE1BQU0sS0FBSyxZQUFZLE9BQU8sUUFBUSxLQUFLLE9BQU8sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUM3RSxZQUFJLEtBQUs7QUFHVCxZQUFJLFVBQVUsUUFBUSxZQUFZLEtBQUs7QUFDckMsZ0JBQU0sV0FBVyxLQUFLLElBQUksT0FBTyxVQUFVLE9BQU8sT0FBTyxZQUFZLElBQUk7QUFDekUsY0FBSSxjQUFjLHNCQUFzQixTQUFTLFFBQVEsQ0FBQyxDQUFDO0FBQzNELGNBQUksWUFBWTtBQUNoQixjQUFJLFVBQVU7QUFDZCxjQUFJLElBQUksS0FBSyxNQUFNLEtBQUssWUFBWSxPQUFPLFFBQVEsS0FBSyxPQUFPLEtBQUssS0FBSyxLQUFLLEtBQUssS0FBSyxHQUFHO0FBQzNGLGNBQUksT0FBTztBQUFBLFFBQ2I7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsU0FBUyxLQUErQixPQUE2RDtBQUMzRyxVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBRWhCLFlBQU0sT0FBTztBQUNiLGVBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxLQUFLO0FBQzdCLGNBQU0sS0FBSyxNQUFNLElBQUssTUFBTSxJQUFJLElBQUs7QUFDckMsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLElBQUksTUFBTSxDQUFDO0FBQ3RCLFlBQUksT0FBTyxJQUFJLE1BQU0sSUFBSSxNQUFNLENBQUM7QUFDaEMsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUVBLFlBQU0sT0FBTztBQUNiLGVBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxLQUFLO0FBQzdCLGNBQU0sS0FBSyxNQUFNLElBQUssTUFBTSxJQUFJLElBQUs7QUFDckMsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLE1BQU0sR0FBRyxFQUFFO0FBQ3RCLFlBQUksT0FBTyxNQUFNLElBQUksTUFBTSxHQUFHLEVBQUU7QUFDaEMsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUdBLFVBQUksY0FBYztBQUNsQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sTUFBTSxHQUFHLE1BQU0sSUFBSSxNQUFNLElBQUksR0FBRztBQUMzQyxVQUFJLE9BQU8sTUFBTSxJQUFJLE1BQU0sR0FBRyxNQUFNLElBQUksTUFBTSxJQUFJLEdBQUc7QUFDckQsVUFBSSxPQUFPO0FBR1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksT0FBTztBQUNYLFVBQUksU0FBUyxnQkFBZ0IsTUFBTSxJQUFJLElBQUksTUFBTSxJQUFJLEVBQUU7QUFDdkQsVUFBSSxTQUFTLGlCQUFpQixNQUFNLElBQUksTUFBTSxJQUFJLElBQUksTUFBTSxJQUFJLEVBQUU7QUFDbEUsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsY0FDTixLQUNBLE9BQ0EsUUFDTTtBQUNOLFlBQU0sT0FBTyxNQUFNLElBQUksTUFBTSxJQUFJO0FBQ2pDLFlBQU0sTUFBTSxNQUFNLEtBQUssT0FBTyxLQUFLLFVBQVUsT0FBTyxLQUFLLGNBQWM7QUFDdkUsWUFBTSxhQUFhLFFBQVEsT0FBTyxNQUFNO0FBQ3hDLFlBQU0sVUFBVTtBQUdoQixZQUFNLFdBQVcsQ0FBQyxHQUFXLGdCQUFnQztBQUMzRCxjQUFNLFdBQVcsS0FBSyxJQUFJLElBQUksS0FBSyxFQUFFO0FBQ3JDLGNBQU0sSUFBSSxLQUFLO0FBR2YsY0FBTSxVQUNILEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxHQUFHLElBQUksT0FDNUIsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSSxPQUM3QixLQUFLLElBQUksSUFBSSxNQUFNLElBQUksR0FBRyxJQUFJLFFBQzVCLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLE1BQU0sUUFDL0MsTUFDQTtBQUdGLFlBQUksT0FBTztBQUNYLGdCQUFRLE9BQU8sUUFBUTtBQUFBLFVBQ3JCLEtBQUssWUFBWTtBQUVmLGtCQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLEdBQUcsQ0FBQyxHQUFHLElBQUk7QUFDekUsbUJBQU8sS0FBSyxJQUFJLElBQUksS0FBSyxLQUFLLElBQUksSUFBSSxJQUFNLFdBQVcsSUFBSSxPQUFPO0FBQ2xFO0FBQUEsVUFDRjtBQUFBLFVBQ0EsS0FBSyxjQUFjO0FBRWpCLGtCQUFNLE9BQU8sSUFBSSxNQUFNLElBQUk7QUFDM0IsbUJBQU8sS0FBSyxJQUFJLElBQUksS0FBSyxLQUFLLElBQUksSUFBSSxNQUFNLFdBQVcsSUFBSSxPQUFPLE9BQU8sT0FBTztBQUNoRjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLEtBQUssZUFBZTtBQUVsQixtQkFBTyxLQUFLLElBQUksSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLEdBQUcsSUFBSSxNQUFNLE9BQU8sY0FBYyxNQUFNO0FBQzlFO0FBQUEsVUFDRjtBQUFBLFVBQ0EsS0FBSyxZQUFZO0FBRWYsa0JBQU0saUJBQWlCLEtBQUssSUFBSSxJQUFJLEdBQUcsSUFBSTtBQUMzQyxtQkFBTyxLQUFLLElBQUksaUJBQWlCLEtBQUssS0FBSyxJQUFJLElBQUksTUFBTSxXQUFXLElBQUk7QUFDeEU7QUFBQSxVQUNGO0FBQUEsVUFDQSxLQUFLLHVCQUF1QjtBQUUxQixrQkFBTSxRQUFRLElBQUksT0FBTyxNQUFNO0FBQy9CLG1CQUFPLEtBQUssSUFBSSxJQUFJLEtBQUssS0FBSyxJQUFJLElBQUksTUFBTSxXQUFXLElBQUksTUFBTSxPQUFPO0FBQ3hFO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFHQSxjQUFNLGNBQ0osS0FBSyxrQkFBa0IsT0FDbEIsS0FBSyxJQUFJLElBQUksTUFBTSxJQUFJLEVBQUUsSUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksRUFBRSxJQUFLLE1BQU0sT0FBTyxLQUFLLGtCQUM3RTtBQUVOLGVBQU8sUUFBUSxVQUFVLElBQUksS0FBSyxXQUFXLE9BQU8sS0FBSyxXQUFXLFdBQVc7QUFBQSxNQUNqRjtBQUdBLFVBQUksS0FBSztBQUNULFVBQUksVUFBVTtBQUNkLGVBQVMsSUFBSSxHQUFHLEtBQUssU0FBUyxLQUFLO0FBQ2pDLGNBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBTSxJQUFJLE1BQU0sSUFBSSxJQUFJLE1BQU07QUFDOUIsY0FBTSxJQUFJLFNBQVMsR0FBRyxLQUFLLEtBQUssSUFBSTtBQUNwQyxZQUFJLE1BQU0sRUFBRyxLQUFJLE9BQU8sR0FBRyxDQUFDO0FBQUEsWUFDdkIsS0FBSSxPQUFPLEdBQUcsQ0FBQztBQUFBLE1BQ3RCO0FBQ0EsVUFBSSxjQUFjLE9BQU8sZUFBZSw2QkFBNkIsV0FBVztBQUNoRixVQUFJLGNBQWMsT0FBTyxLQUFLLFVBQVU7QUFDeEMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksT0FBTztBQUNYLFVBQUksUUFBUTtBQUdaLFVBQUksS0FBSztBQUNULFVBQUksVUFBVTtBQUNkLGVBQVMsSUFBSSxHQUFHLEtBQUssU0FBUyxLQUFLO0FBQ2pDLGNBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBTSxJQUFJLE1BQU0sSUFBSSxJQUFJLE1BQU07QUFDOUIsY0FBTSxJQUFJLFNBQVMsR0FBRyxDQUFDO0FBQ3ZCLFlBQUksTUFBTSxFQUFHLEtBQUksT0FBTyxHQUFHLENBQUM7QUFBQSxZQUN2QixLQUFJLE9BQU8sR0FBRyxDQUFDO0FBQUEsTUFDdEI7QUFDQSxZQUFNLFlBQVksT0FBTyxlQUNyQixZQUNBLEtBQUssVUFBVSxPQUNiLFlBQ0E7QUFFTixVQUFJLGNBQWMsT0FBTyxlQUFlLDRCQUE0QjtBQUNwRSxVQUFJLGFBQWEsS0FBSyxLQUFLLFVBQVU7QUFDckMsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWSxNQUFNLEtBQUssVUFBVTtBQUNyQyxVQUFJLE9BQU87QUFHWCxVQUFJLGFBQWE7QUFDakIsVUFBSSxjQUFjLE9BQU8sZUFBZSxZQUFZO0FBQ3BELFVBQUksY0FBYyxPQUFPLEtBQUssVUFBVTtBQUN4QyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsdUJBQ04sS0FDQSxPQUNBLFdBQ007QUFDTixVQUFJLEtBQUs7QUFDVCxZQUFNLE9BQU87QUFDYixlQUFTLElBQUksR0FBRyxJQUFJLE1BQU0sS0FBSztBQUM3QixjQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUssT0FBTyxLQUFLLElBQUksR0FBRztBQUMvQyxZQUFJLFFBQVEsTUFBTTtBQUNoQixnQkFBTSxJQUFJLE1BQU0sS0FBTSxJQUFJLE9BQU8sT0FBUSxNQUFNLElBQUksS0FBSyxJQUFJLEtBQUssT0FBTyxLQUFLLENBQUMsSUFBSTtBQUNsRixnQkFBTSxPQUFPLElBQUssSUFBSSxJQUFLO0FBQzNCLGNBQUksWUFBWSxJQUFJLE1BQU0sSUFDdEIsc0JBQXNCLE9BQU8sV0FBVyxRQUFRLENBQUMsQ0FBQyxNQUNsRCx1QkFBdUIsT0FBTyxXQUFXLFFBQVEsQ0FBQyxDQUFDO0FBQ3ZELGNBQUksU0FBUyxNQUFNLEdBQUcsR0FBRyxNQUFNLEdBQUcsSUFBSTtBQUFBLFFBQ3hDO0FBQUEsTUFDRjtBQUNBLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLFVBQ04sS0FDQSxHQUNBLEdBQ0EsR0FDQSxHQUNBLEdBQ007QUFDTixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sSUFBSSxHQUFHLENBQUM7QUFDbkIsVUFBSSxPQUFPLElBQUksSUFBSSxHQUFHLENBQUM7QUFDdkIsVUFBSSxpQkFBaUIsSUFBSSxHQUFHLEdBQUcsSUFBSSxHQUFHLElBQUksQ0FBQztBQUMzQyxVQUFJLE9BQU8sSUFBSSxHQUFHLElBQUksSUFBSSxDQUFDO0FBQzNCLFVBQUksaUJBQWlCLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxJQUFJLEdBQUcsSUFBSSxDQUFDO0FBQ25ELFVBQUksT0FBTyxJQUFJLEdBQUcsSUFBSSxDQUFDO0FBQ3ZCLFVBQUksaUJBQWlCLEdBQUcsSUFBSSxHQUFHLEdBQUcsSUFBSSxJQUFJLENBQUM7QUFDM0MsVUFBSSxPQUFPLEdBQUcsSUFBSSxDQUFDO0FBQ25CLFVBQUksaUJBQWlCLEdBQUcsR0FBRyxJQUFJLEdBQUcsQ0FBQztBQUNuQyxVQUFJLFVBQVU7QUFBQSxJQUNoQjtBQUFBLEVBQ0Y7OztBQzdtQkEsTUFBTSxjQUFjO0FBRWIsTUFBTSxlQUF5QjtBQUFBLElBQ3BDLGVBQWU7QUFBQSxJQUNmLFdBQVc7QUFBQSxJQUNYLGVBQWU7QUFBQSxJQUNmLHVCQUF1QixDQUFDO0FBQUEsSUFDeEIsZUFBZSxDQUFDO0FBQUEsSUFDaEIsT0FBTztBQUFBLEVBQ1Q7QUFFQSxXQUFTLG9CQUFvQixLQUF1QztBQUNsRSxRQUFJLENBQUMsT0FBTyxPQUFPLFFBQVEsU0FBVSxRQUFPO0FBQzVDLFVBQU0sTUFBTTtBQUNaLFFBQUksT0FBTyxJQUFJLE9BQU8sWUFBWSxPQUFPLElBQUksVUFBVSxTQUFVLFFBQU87QUFDeEUsV0FBTztBQUFBLE1BQ0wsSUFBSSxJQUFJO0FBQUEsTUFDUixhQUFhLE9BQU8sSUFBSSxnQkFBZ0IsV0FBVyxJQUFJLGNBQWM7QUFBQSxNQUNyRSxPQUFPLElBQUk7QUFBQSxNQUNYLE9BQU8sT0FBTyxJQUFJLFVBQVUsV0FBVyxJQUFJLFFBQVE7QUFBQSxNQUNuRCxXQUFXLE9BQU8sU0FBUyxJQUFJLFNBQVMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksS0FBSyxPQUFPLElBQUksU0FBUyxDQUFDLENBQUMsSUFBSTtBQUFBLE1BQ2hHLE9BQU8sT0FBTyxTQUFTLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxLQUFLLENBQUMsSUFBSTtBQUFBLE1BQ3JFLFNBQVMsTUFBTSxRQUFRLElBQUksT0FBTyxJQUFJLElBQUksUUFBUSxPQUFPLENBQUMsTUFBZ0QsT0FBTyxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQUEsTUFDcEksaUJBQWlCLE1BQU0sUUFBUSxJQUFJLGVBQWUsSUFDOUMsSUFBSSxnQkFBZ0IsT0FBTyxDQUFDLE1BQW1CLE9BQU8sTUFBTSxRQUFRLElBQ3BFLENBQUM7QUFBQSxNQUNMLFlBQVksT0FBTyxTQUFTLElBQUksVUFBVSxJQUFJLE9BQU8sSUFBSSxVQUFVLElBQUksS0FBSyxJQUFJO0FBQUEsSUFDbEY7QUFBQSxFQUNGO0FBRUEsaUJBQXNCLGNBQWlDO0FBQ3JELFFBQUk7QUFDRixZQUFNLE1BQU0sTUFBTSxVQUFvQyxhQUFhLElBQUk7QUFDdkUsVUFBSSxDQUFDLE9BQU8sT0FBTyxRQUFRLFVBQVU7QUFDbkMsZUFBTyxnQkFBZ0IsWUFBWTtBQUFBLE1BQ3JDO0FBQ0EsWUFBTSxnQkFBZ0IsTUFBTSxRQUFRLElBQUksYUFBYSxJQUNqRCxJQUFJLGNBQWMsSUFBSSxtQkFBbUIsRUFBRSxPQUFPLENBQUMsTUFBNkIsTUFBTSxJQUFJLEVBQUUsTUFBTSxHQUFHLEVBQUUsSUFDdkcsQ0FBQztBQUNMLGFBQU87QUFBQSxRQUNMLGVBQWU7QUFBQSxRQUNmLFdBQVcsT0FBTyxTQUFTLElBQUksU0FBUyxJQUFJLEtBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxTQUFTLENBQUMsSUFBSTtBQUFBLFFBQ2pGLGVBQWUsT0FBTyxTQUFTLElBQUksYUFBYSxJQUM1QyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksS0FBSyxPQUFPLElBQUksYUFBYSxDQUFDLENBQUMsSUFDcEQ7QUFBQSxRQUNKLHVCQUF1QixNQUFNLFFBQVEsSUFBSSxxQkFBcUIsSUFDMUQsSUFBSSxzQkFBc0IsT0FBTyxDQUFDLE1BQW1CLE9BQU8sTUFBTSxRQUFRLElBQzFFLENBQUM7QUFBQSxRQUNMO0FBQUEsUUFDQSxPQUFPLFFBQVEsSUFBSSxLQUFLO0FBQUEsTUFDMUI7QUFBQSxJQUNGLFFBQVE7QUFDTixhQUFPLGdCQUFnQixZQUFZO0FBQUEsSUFDckM7QUFBQSxFQUNGO0FBRUEsaUJBQXNCLGVBQWUsTUFBK0I7QUFDbEUsUUFBSTtBQUNGLFlBQU0sVUFBVSxhQUFhLElBQUk7QUFBQSxJQUNuQyxRQUFRO0FBQUEsSUFFUjtBQUFBLEVBQ0Y7QUFFTyxXQUFTLGdCQUFnQixhQUF5QztBQUN2RSxXQUFPLGlCQUFpQixPQUFPLEVBQUUsQ0FBQyxXQUFXLEdBQUcsWUFBWSxFQUFFLElBQUk7QUFBQSxNQUNoRSxZQUFZO0FBQUEsTUFDWixLQUFLO0FBQUEsSUFDUCxDQUFDO0FBQUEsRUFDSDs7O0FDeERBLE1BQU0saUJBQU4sTUFBcUI7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLFdBQXFCLGdCQUFnQixZQUFZO0FBQUEsSUFDakQsc0JBQTJDO0FBQUE7QUFBQSxJQUczQyxTQUFxQjtBQUFBLElBQ3JCLFNBQVM7QUFBQSxJQUNULGlCQUFpQjtBQUFBLElBQ2pCLGVBQWU7QUFBQSxJQUNmLE9BQW9CO0FBQUEsSUFDcEIsUUFBUTtBQUFBLElBQ1IsU0FBUztBQUFBLElBQ1QsUUFBUTtBQUFBLElBQ1IsWUFBWTtBQUFBLElBQ1osZ0JBQWdCO0FBQUEsSUFDaEIsYUFBYTtBQUFBLElBQ2IsZUFBZTtBQUFBLElBQ2YsY0FBYztBQUFBLElBQ2Qsa0JBQWtCO0FBQUEsSUFDbEIscUJBQXFCLG9CQUFJLElBQVk7QUFBQSxJQUNyQyxhQUF1QixDQUFDO0FBQUEsSUFDeEIsZUFBZTtBQUFBLElBQ2YscUJBQXFCO0FBQUEsSUFDckIsV0FBVztBQUFBLElBQ1gsV0FBVztBQUFBO0FBQUEsSUFHWCxZQUFZO0FBQUEsSUFDWixjQUFjO0FBQUEsSUFDZCxjQUFjO0FBQUE7QUFBQSxJQUdkLGVBQThCO0FBQUE7QUFBQSxJQUc5QixRQUFRO0FBQUEsSUFDUixjQUFjO0FBQUEsSUFDZCxrQkFBa0I7QUFBQTtBQUFBLElBR2xCLFdBQVcsU0FBUyxlQUFlLFNBQVM7QUFBQSxJQUM1QyxhQUFhLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDaEQsZ0JBQWdCLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDdEQsaUJBQWlCLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDeEQsbUJBQW1CLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUM1RCxtQkFBbUIsU0FBUyxlQUFlLGlCQUFpQjtBQUFBLElBQzVELGlCQUFpQixTQUFTLGVBQWUsZUFBZTtBQUFBLElBRXhELGNBQWMsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNuRCxjQUFjLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbkQsbUJBQW1CLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUM1RCxpQkFBaUIsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN4RCxhQUFhLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDaEQsY0FBYyxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2xELFdBQVcsU0FBUyxlQUFlLFNBQVM7QUFBQSxJQUM1QyxZQUFZLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDOUMsaUJBQWlCLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDeEQsZ0JBQWdCLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFFdEQscUJBQXFCLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUNoRSxvQkFBb0IsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBQzlELGtCQUFrQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDMUQsZ0JBQWdCLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDdkQsa0JBQWtCLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUMzRCxpQkFBaUIsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3pELGVBQWUsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNwRCxZQUFZLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDOUMsYUFBYSxTQUFTLGVBQWUsV0FBVztBQUFBLElBRWhELFlBQVksU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM5QyxhQUFhLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDaEQsZUFBZSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ3BELGFBQWEsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUNoRCxZQUFZLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDOUMsYUFBYSxTQUFTLGVBQWUsV0FBVztBQUFBLElBQ2hELG9CQUFvQixTQUFTLGVBQWUsbUJBQW1CO0FBQUEsSUFFL0QsYUFBYSxTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDckQsWUFBWSxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ25ELGVBQWUsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBQ3pELGdCQUFnQixTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3RELFlBQVksU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM5QyxhQUFhLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDaEQsaUJBQWlCLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDeEQsZ0JBQWdCLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFFOUQsY0FBYztBQUNaLFdBQUssU0FBUyxTQUFTLGVBQWUsY0FBYztBQUNwRCxXQUFLLFdBQVcsSUFBSSxxQkFBcUIsS0FBSyxNQUFNO0FBQ3BELFdBQUssUUFBUSxJQUFJLFlBQVksS0FBSztBQUVsQyxXQUFLLFdBQVc7QUFDaEIsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxLQUFLLFVBQVU7QUFBQSxJQUN0QjtBQUFBLElBRUEsTUFBYyxZQUEyQjtBQUN2QyxVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU07QUFBQSxNQUN2QixRQUFRO0FBQUEsTUFFUjtBQUNBLFdBQUssV0FBVyxNQUFNLFlBQVk7QUFDbEMsV0FBSyxNQUFNLFNBQVMsS0FBSyxTQUFTLEtBQUs7QUFDdkMsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyx5QkFBeUI7QUFDOUIsV0FBSyxzQkFBc0IsZ0JBQWdCLE1BQU0sS0FBSyxRQUFRO0FBRTlELFdBQUssY0FBYyxZQUFZLElBQUk7QUFDbkMsV0FBSyxLQUFLLEtBQUssV0FBVztBQUFBLElBQzVCO0FBQUEsSUFFUSxtQkFBOEI7QUFDcEMsYUFBTyxXQUFXLEtBQUssaUJBQWlCLFdBQVcsTUFBTTtBQUFBLElBQzNEO0FBQUEsSUFFUSxpQkFBZ0M7QUFDdEMsWUFBTSxNQUFNLEtBQUssaUJBQWlCO0FBQ2xDLGFBQU8sSUFBSSxTQUFTLEtBQUssSUFBSSxLQUFLLGNBQWMsSUFBSSxTQUFTLFNBQVMsQ0FBQyxDQUFDO0FBQUEsSUFDMUU7QUFBQSxJQUVRLGFBQW1CO0FBQ3pCLGFBQU8saUJBQWlCLFVBQVUsTUFBTSxLQUFLLFNBQVMsT0FBTyxDQUFDO0FBQzlELGFBQU8saUJBQWlCLGdCQUFnQixNQUFNO0FBQzVDLGFBQUssc0JBQXNCO0FBQUEsTUFDN0IsQ0FBQztBQUdELFdBQUssV0FBVyxpQkFBaUIsU0FBUyxNQUFNO0FBQzlDLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixhQUFLLGVBQWUsQ0FBQztBQUFBLE1BQ3ZCLENBQUM7QUFFRCxXQUFLLGtCQUFrQixpQkFBaUIsU0FBUyxNQUFNO0FBQ3JELGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixhQUFLLGlCQUFpQjtBQUFBLE1BQ3hCLENBQUM7QUFFRCxXQUFLLGFBQWEsaUJBQWlCLFNBQVMsTUFBTTtBQUNoRCxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssTUFBTSxRQUFRLE9BQU87QUFDMUIsYUFBSyxpQkFBaUI7QUFBQSxNQUN4QixDQUFDO0FBRUQsZUFBUyxlQUFlLGdCQUFnQixFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDekUsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixhQUFLLGlCQUFpQjtBQUFBLE1BQ3hCLENBQUM7QUFFRCxlQUFTLGVBQWUsbUJBQW1CLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUM1RSxhQUFLLE1BQU0sUUFBUSxPQUFPO0FBQzFCLGFBQUssaUJBQWlCLFVBQVUsSUFBSSxRQUFRO0FBQUEsTUFDOUMsQ0FBQztBQUVELFdBQUssV0FBVyxpQkFBaUIsU0FBUyxNQUFNO0FBQzlDLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixhQUFLLGVBQWUsVUFBVSxPQUFPLFFBQVE7QUFBQSxNQUMvQyxDQUFDO0FBRUQsZUFBUyxlQUFlLGlCQUFpQixFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDMUUsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixhQUFLLGVBQWUsVUFBVSxJQUFJLFFBQVE7QUFBQSxNQUM1QyxDQUFDO0FBRUQsV0FBSyxVQUFVLGlCQUFpQixTQUFTLE1BQU07QUFDN0MsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixjQUFNLFFBQVEsS0FBSyxNQUFNLFdBQVc7QUFDcEMsYUFBSyxTQUFTLFFBQVE7QUFDdEIsYUFBSyxpQkFBaUI7QUFDdEIsYUFBSyxlQUFlLEtBQUssUUFBUTtBQUFBLE1BQ25DLENBQUM7QUFFRCxXQUFLLFVBQVUsaUJBQWlCLFNBQVMsTUFBTTtBQUM3QyxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssV0FBVztBQUFBLE1BQ2xCLENBQUM7QUFFRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUM5QyxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUsscUJBQXFCLENBQUM7QUFBQSxNQUM3QixDQUFDO0FBRUQsV0FBSyxlQUFlLGlCQUFpQixTQUFTLE1BQU07QUFDbEQsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLHFCQUFxQixDQUFDO0FBQUEsTUFDN0IsQ0FBQztBQUVELGVBQVMsZUFBZSxvQkFBb0IsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzdFLGFBQUssTUFBTSxRQUFRLE9BQU87QUFDMUIsY0FBTSxXQUFXLEtBQUssaUJBQWlCLEtBQUssV0FBVztBQUN2RCxhQUFLLGVBQWUsT0FBTztBQUFBLE1BQzdCLENBQUM7QUFFRCxlQUFTLGVBQWUsc0JBQXNCLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUMvRSxhQUFLLE1BQU0sUUFBUSxPQUFPO0FBQzFCLGFBQUssZUFBZSxLQUFLLGNBQWM7QUFBQSxNQUN6QyxDQUFDO0FBR0QsYUFBTyxpQkFBaUIsZUFBZSxDQUFDLE1BQU07QUFDNUMsYUFBSyxXQUFXLEVBQUUsVUFBVSxLQUFLLElBQUksR0FBRyxPQUFPLFVBQVU7QUFDekQsYUFBSyxXQUFXLEVBQUUsVUFBVSxLQUFLLElBQUksR0FBRyxPQUFPLFdBQVc7QUFDMUQsWUFBSSxLQUFLLFdBQVcsV0FBVztBQUM3QixlQUFLLFlBQVk7QUFDakIsZUFBSyxjQUFjLEVBQUU7QUFDckIsZUFBSyxjQUFjLEVBQUU7QUFBQSxRQUN2QjtBQUFBLE1BQ0YsQ0FBQztBQUVELGFBQU8saUJBQWlCLGVBQWUsQ0FBQyxNQUFNO0FBQzVDLGFBQUssV0FBVyxFQUFFLFVBQVUsS0FBSyxJQUFJLEdBQUcsT0FBTyxVQUFVO0FBQ3pELGFBQUssV0FBVyxFQUFFLFVBQVUsS0FBSyxJQUFJLEdBQUcsT0FBTyxXQUFXO0FBQzFELFlBQUksS0FBSyxhQUFhLEtBQUssV0FBVyxhQUFhLEtBQUssY0FBYztBQUNwRSxnQkFBTSxLQUFLLEtBQUssSUFBSSxFQUFFLFVBQVUsS0FBSyxXQUFXO0FBQ2hELGdCQUFNLEtBQUssS0FBSyxJQUFJLEVBQUUsVUFBVSxLQUFLLFdBQVc7QUFDaEQsY0FBSSxLQUFLLE1BQU0sS0FBSyxLQUFLLE1BQU07QUFDN0IsaUJBQUssWUFBWTtBQUNqQixrQkFBTSxZQUFZLEtBQUssSUFBSSxLQUFLLGFBQWEsRUFBRSxPQUFPLElBQUksS0FBSyxJQUFJLEdBQUcsT0FBTyxVQUFVO0FBQ3ZGLGlCQUFLLHFCQUFxQixTQUFTO0FBQUEsVUFDckM7QUFBQSxRQUNGO0FBQUEsTUFDRixDQUFDO0FBRUQsYUFBTyxpQkFBaUIsYUFBYSxNQUFNO0FBQ3pDLGFBQUssWUFBWTtBQUFBLE1BQ25CLENBQUM7QUFHRCxhQUFPLGlCQUFpQixXQUFXLENBQUMsTUFBTTtBQUN4QyxZQUFJLEVBQUUsT0FBUTtBQUNkLFlBQUksS0FBSyxXQUFXLFlBQVksRUFBRSxRQUFRLFdBQVcsRUFBRSxRQUFRLE1BQU07QUFDbkUsWUFBRSxlQUFlO0FBQ2pCLGVBQUssTUFBTSxrQkFBa0I7QUFDN0IsZUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixlQUFLLGVBQWUsQ0FBQztBQUNyQjtBQUFBLFFBQ0Y7QUFDQSxZQUFJLEtBQUssV0FBVyxVQUFXO0FBRS9CLGNBQU0sTUFBTSxFQUFFLElBQUksWUFBWTtBQUM5QixZQUFJLFFBQVEsS0FBSztBQUNmLGVBQUssV0FBVztBQUFBLFFBQ2xCLFdBQVcsUUFBUSxLQUFLO0FBQ3RCLFlBQUUsZUFBZTtBQUNqQixlQUFLLHFCQUFxQixDQUFDO0FBQUEsUUFDN0IsV0FBVyxRQUFRLEtBQUs7QUFDdEIsZ0JBQU0sUUFBUSxLQUFLLE1BQU0sV0FBVztBQUNwQyxlQUFLLFNBQVMsUUFBUTtBQUN0QixlQUFLLGlCQUFpQjtBQUN0QixlQUFLLGVBQWUsS0FBSyxRQUFRO0FBQUEsUUFDbkMsV0FBVyxLQUFLLFNBQVMsd0JBQXdCLENBQUMsS0FBSyxLQUFLLEtBQUssS0FBSyxHQUFHLEVBQUUsU0FBUyxHQUFHLEdBQUc7QUFDeEYsZ0JBQU0sTUFBTSxPQUFPLEdBQUcsSUFBSTtBQUMxQixjQUFJLGFBQWEsR0FBRyxHQUFHO0FBQ3JCLGlCQUFLLHNCQUFzQixhQUFhLEdBQUcsQ0FBQztBQUFBLFVBQzlDO0FBQUEsUUFDRixXQUFXLEtBQUssU0FBUyxZQUFZLENBQUMsS0FBSyxLQUFLLEdBQUcsRUFBRSxTQUFTLEdBQUcsR0FBRztBQUNsRSxnQkFBTSxNQUFNLE9BQU8sR0FBRyxJQUFJO0FBQzFCLGdCQUFNLEtBQUssS0FBSyxlQUFlO0FBQy9CLGdCQUFNLGVBQWUsS0FBSyxpQkFBaUIsS0FBSyxnQkFBZ0IsR0FBRyxVQUFVO0FBQzdFLGdCQUFNLFVBQVUsQ0FBQyxHQUFHLEdBQUcsVUFBVSxNQUFNLFdBQVcsR0FBRyxHQUFHLEdBQUcsVUFBVSxNQUFNLEdBQUcsV0FBVyxDQUFDO0FBQzFGLGdCQUFNLE1BQU0sUUFBUSxHQUFHO0FBQ3ZCLGNBQUksS0FBSztBQUNQLGlCQUFLLHFCQUFxQixHQUFHO0FBQUEsVUFDL0I7QUFBQSxRQUNGLFdBQVcsS0FBSyxTQUFTLGNBQWMsRUFBRSxRQUFRLFNBQVM7QUFDeEQsZUFBSyxlQUFlO0FBQUEsUUFDdEI7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxlQUFlLFFBQVEsR0FBUztBQUNyQyxXQUFLLGtCQUFtQixRQUFRLFdBQVcsU0FBVSxXQUFXLFVBQVUsV0FBVztBQUNyRixXQUFLLGVBQWU7QUFDcEIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxTQUFTO0FBQ2QsV0FBSyxRQUFRO0FBQ2IsV0FBSyxZQUFZO0FBQ2pCLFdBQUssYUFBYSxDQUFDO0FBQ25CLFdBQUssU0FBUztBQUVkLFdBQUssZUFBZSxVQUFVLElBQUksUUFBUTtBQUMxQyxXQUFLLGlCQUFpQixVQUFVLElBQUksUUFBUTtBQUM1QyxXQUFLLGlCQUFpQixVQUFVLElBQUksUUFBUTtBQUM1QyxXQUFLLFNBQVMsVUFBVSxPQUFPLFFBQVE7QUFDdkMsV0FBSyxXQUFXLFVBQVUsT0FBTyxRQUFRO0FBQ3pDLFdBQUssY0FBYyxVQUFVLE9BQU8sUUFBUTtBQUU1QyxXQUFLLFlBQVksQ0FBQztBQUNsQixXQUFLLFNBQVMsY0FBYyxXQUFXLEVBQUU7QUFBQSxJQUMzQztBQUFBLElBRVEsWUFBWSxLQUFtQjtBQUNyQyxXQUFLLGVBQWU7QUFDcEIsV0FBSyxPQUFPO0FBQ1osV0FBSyxtQkFBbUIsTUFBTTtBQUM5QixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxlQUFlO0FBRXBCLFlBQU0sVUFBVSxLQUFLLGVBQWU7QUFDcEMsV0FBSyxrQkFBa0IsUUFBUTtBQUMvQixXQUFLLGNBQWMsUUFBUSxpQkFBaUIsTUFBTTtBQUVsRCxXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRVEsYUFBbUI7QUFDekIsV0FBSyxhQUFhLENBQUMsS0FBSztBQUN4QixXQUFLLE1BQU0sUUFBUSxNQUFNO0FBQ3pCLFdBQUssVUFBVSxVQUFVLE9BQU8sVUFBVSxLQUFLLFVBQVU7QUFDekQsV0FBSztBQUFBLFFBQ0gsS0FBSyxhQUNELHlCQUFvQixRQUFRLEtBQUssZUFBZSxFQUFFLE1BQU0sRUFBRSxXQUFXLEtBQ3JFO0FBQUEsTUFDTjtBQUNBLFdBQUssaUJBQWlCO0FBQUEsSUFDeEI7QUFBQSxJQUVRLHNCQUE0QjtBQUNsQyxVQUFJLEtBQUssZ0JBQWdCLEtBQUssV0FBVyxhQUFhLEtBQUssU0FBUyxXQUFZO0FBQ2hGLFdBQUssZUFBZTtBQUNwQixXQUFLLE1BQU0sUUFBUSxRQUFRO0FBQzNCLFdBQUssVUFBVSwwREFBcUQ7QUFDcEUsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVRLHFCQUFxQixhQUFhLEdBQVM7QUFDakQsV0FBSyxTQUFTLGFBQWEsVUFBVTtBQUNyQyxXQUFLLE1BQU0sUUFBUSxPQUFPO0FBQzFCLFVBQUksS0FBSyxjQUFjO0FBQ3JCLGFBQUssZUFBZTtBQUNwQixhQUFLLFlBQVksS0FBSyxJQUFJLEtBQUssS0FBSyxZQUFZLENBQUM7QUFDakQsYUFBSyxTQUFTO0FBQ2QsYUFBSyxVQUFVLHlDQUF5QztBQUN4RCxhQUFLLFVBQVU7QUFBQSxNQUNqQixPQUFPO0FBQ0wsYUFBSyxVQUFVLG9DQUErQjtBQUFBLE1BQ2hEO0FBQUEsSUFDRjtBQUFBLElBRVEsbUJBQW1CLE9BQXFCO0FBQzlDLFdBQUssTUFBTSxrQkFBa0I7QUFDN0IsVUFBSSxLQUFLLFNBQVMscUJBQXNCO0FBQ3hDLFVBQUksS0FBSyxjQUFjO0FBQ3JCLGFBQUssVUFBVSxnREFBZ0Q7QUFDL0QsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssbUJBQW1CLElBQUksS0FBSyxHQUFHO0FBQ3RDLGFBQUssbUJBQW1CLE9BQU8sS0FBSztBQUNwQyxhQUFLLE1BQU0sUUFBUSxTQUFTLElBQUk7QUFBQSxNQUNsQyxPQUFPO0FBQ0wsYUFBSyxtQkFBbUIsSUFBSSxLQUFLO0FBQ2pDLGFBQUssTUFBTSxRQUFRLFNBQVMsSUFBSTtBQUFBLE1BQ2xDO0FBQ0EsV0FBSyxpQkFBaUI7QUFBQSxJQUN4QjtBQUFBLElBRVEsc0JBQXNCLFFBQWdDO0FBQzVELFdBQUssTUFBTSxrQkFBa0I7QUFDN0IsVUFBSSxLQUFLLFNBQVMscUJBQXNCO0FBQ3hDLFVBQUksS0FBSyxjQUFjO0FBQ3JCLGFBQUssVUFBVSx5Q0FBeUM7QUFDeEQsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQjtBQUFBLE1BQ0Y7QUFFQSxZQUFNLFVBQVUsS0FBSyxlQUFlO0FBQ3BDLFlBQU0sWUFBWSxRQUFRLFNBQVMsT0FBTyxDQUFDLE1BQU0sRUFBRSxRQUFRLEVBQUUsSUFBSSxDQUFDLE1BQU0sRUFBRSxFQUFFO0FBQzVFLFlBQU0sZ0JBQWdCLFVBQVUsS0FBSyxDQUFDLE9BQU8sS0FBSyxtQkFBbUIsSUFBSSxFQUFFLENBQUM7QUFFNUUsVUFBSSxXQUFXLFFBQVEsUUFBUTtBQUU3QixjQUFNLGlCQUNKLFVBQVUsV0FBVyxLQUFLLG1CQUFtQixRQUM3QyxVQUFVLE1BQU0sQ0FBQyxPQUFPLEtBQUssbUJBQW1CLElBQUksRUFBRSxDQUFDO0FBR3pELGFBQUsscUJBQXFCLElBQUksSUFBSSxTQUFTO0FBRTNDLGNBQU0sV0FBVyxpQkFBaUIsS0FBSyxnQkFBZ0IsSUFBSTtBQUMzRCxjQUFNLGFBQWEsaUJBQWlCLE1BQU0sZ0JBQWdCLE1BQU07QUFDaEUsYUFBSyxVQUFVO0FBQ2YsYUFBSyxTQUFTLGFBQWEsS0FBSyxTQUFTO0FBQ3pDLGFBQUssWUFBWSxLQUFLLElBQUksS0FBSyxLQUFLLFlBQVksUUFBUTtBQUN4RCxhQUFLLGdCQUFnQjtBQUNyQixhQUFLLE9BQU87QUFFWixhQUFLLE1BQU0sUUFBUSxPQUFPO0FBQzFCLGFBQUssU0FBUyxjQUFjLFFBQVEsTUFBTSxFQUFFLE9BQU8sRUFBRTtBQUNyRCxhQUFLO0FBQUEsVUFDSCxpQkFDSSxtQkFBbUIsUUFBUSxNQUFNLEVBQUUsS0FBSyxZQUFZLENBQUMsYUFBYSxRQUFRLE1BQzFFLEdBQUcsUUFBUSxNQUFNLEVBQUUsS0FBSyxZQUFZLENBQUMsaUJBQWlCLFFBQVE7QUFBQSxRQUNwRTtBQUNBLGFBQUssVUFBVTtBQUFBLE1BQ2pCLE9BQU87QUFDTCxhQUFLLFNBQVM7QUFDZCxhQUFLLFlBQVksS0FBSyxJQUFJLElBQUksS0FBSyxZQUFZLENBQUM7QUFDaEQsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixhQUFLLFVBQVUsT0FBTyxRQUFRLE1BQU0sRUFBRSxLQUFLLFlBQVksQ0FBQywrQ0FBMEM7QUFDbEcsYUFBSyxVQUFVO0FBQUEsTUFDakI7QUFBQSxJQUNGO0FBQUEsSUFFUSxxQkFBcUIsS0FBMkI7QUFDdEQsV0FBSyxNQUFNLGtCQUFrQjtBQUM3QixVQUFJLEtBQUssU0FBUyxTQUFVO0FBQzVCLFVBQUksS0FBSyxjQUFjO0FBQ3JCLGFBQUssVUFBVSxpQ0FBaUM7QUFDaEQsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQjtBQUFBLE1BQ0Y7QUFFQSxZQUFNLFVBQVUsS0FBSyxlQUFlO0FBQ3BDLFdBQUssWUFBWSxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksS0FBSyxLQUFLLFlBQVksSUFBSSxjQUFjLENBQUM7QUFDaEYsV0FBSyxlQUFlLElBQUk7QUFFeEIsVUFBSSxJQUFJLFlBQVksUUFBUTtBQUMxQixhQUFLLFVBQVU7QUFDZixhQUFLLFNBQVMsTUFBTSxLQUFLLFNBQVM7QUFDbEMsYUFBSyxnQkFBZ0I7QUFDckIsYUFBSyxNQUFNLFFBQVEsUUFBUTtBQUMzQixhQUFLLFNBQVMsY0FBYyxXQUFXLEVBQUU7QUFDekMsYUFBSyxVQUFVLHFCQUFxQixJQUFJLGNBQWMsc0JBQXNCO0FBQUEsTUFDOUUsV0FBVyxJQUFJLFlBQVksUUFBUTtBQUNqQyxhQUFLLFNBQVM7QUFDZCxhQUFLLGdCQUFnQjtBQUNyQixhQUFLLE1BQU0sUUFBUSxTQUFTLElBQUk7QUFDaEMsYUFBSyxTQUFTLGNBQWMsV0FBVyxFQUFFO0FBQ3pDLGFBQUssVUFBVSxpQkFBaUIsSUFBSSxjQUFjLHVDQUFrQztBQUFBLE1BQ3RGLE9BQU87QUFDTCxhQUFLLFNBQVM7QUFDZCxhQUFLLGdCQUFnQjtBQUNyQixhQUFLLE1BQU0sUUFBUSxPQUFPO0FBQzFCLGFBQUssVUFBVSx1QkFBdUIsSUFBSSxjQUFjLHdCQUFtQjtBQUFBLE1BQzdFO0FBRUEsWUFBTSxXQUFXLEdBQUcsUUFBUSxTQUFTLElBQUksQ0FBQyxNQUFNLEVBQUUsSUFBSSxFQUFFLEtBQUssR0FBRyxDQUFDLElBQUksSUFBSSxJQUFJO0FBQzdFLFdBQUssV0FBVyxLQUFLLFFBQVE7QUFDN0IsV0FBSyxxQkFBcUIsSUFBSTtBQUM5QixXQUFLLE9BQU87QUFDWixXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFdBQUssTUFBTSxRQUFRLE9BQU87QUFDMUIsWUFBTSxNQUFNLEtBQUssaUJBQWlCO0FBQ2xDLFVBQUksS0FBSyxlQUFlLElBQUksSUFBSSxTQUFTLFFBQVE7QUFDL0MsYUFBSyxZQUFZLEtBQUssZUFBZSxDQUFDO0FBQUEsTUFDeEMsT0FBTztBQUNMLGFBQUssZ0JBQWdCO0FBQUEsTUFDdkI7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsWUFBTSxNQUFNLEtBQUssaUJBQWlCO0FBQ2xDLFlBQU0sWUFBWSxLQUFLLGFBQWE7QUFDcEMsV0FBSyxTQUFTO0FBQ2QsV0FBSyxlQUFlO0FBQ3BCLFdBQUssZ0JBQWdCLFlBQVksSUFBTTtBQUV2QyxVQUFJLFdBQVc7QUFDYixhQUFLLE1BQU0sUUFBUSxTQUFTO0FBQzVCLGFBQUssU0FBUyxrQkFBa0I7QUFDaEMsYUFBSyxTQUFTLGNBQWMsV0FBVyxFQUFFO0FBQUEsTUFDM0MsT0FBTztBQUNMLGFBQUssTUFBTSxRQUFRLE9BQU87QUFBQSxNQUM1QjtBQUdBLFdBQUssU0FBUyxZQUFZLEtBQUssSUFBSSxLQUFLLFNBQVMsV0FBVyxLQUFLLEtBQUs7QUFDdEUsV0FBSyxTQUFTLGdCQUFnQixLQUFLLElBQUksS0FBSyxTQUFTLGVBQWUsS0FBSyxNQUFNLEtBQUssU0FBUyxDQUFDO0FBQzlGLFVBQUksQ0FBQyxLQUFLLFNBQVMsc0JBQXNCLFNBQVMsSUFBSSxFQUFFLEdBQUc7QUFDekQsYUFBSyxTQUFTLHNCQUFzQixLQUFLLElBQUksRUFBRTtBQUFBLE1BQ2pEO0FBRUEsVUFBSSxXQUFXO0FBQ2IsY0FBTSxRQUEwQjtBQUFBLFVBQzlCLElBQUksR0FBRyxJQUFJLEVBQUUsSUFBSSxLQUFLLElBQUksQ0FBQztBQUFBLFVBQzNCLGFBQWEsSUFBSTtBQUFBLFVBQ2pCLE9BQU8sSUFBSTtBQUFBLFVBQ1gsT0FBTyxJQUFJO0FBQUEsVUFDWCxXQUFXLEtBQUssTUFBTSxLQUFLLFNBQVM7QUFBQSxVQUNwQyxPQUFPLEtBQUs7QUFBQSxVQUNaLFNBQVMsSUFBSSxTQUFTLElBQUksQ0FBQyxNQUFNLEVBQUUsTUFBTTtBQUFBLFVBQ3pDLGlCQUFpQixDQUFDLEdBQUcsS0FBSyxVQUFVO0FBQUEsVUFDcEMsWUFBWSxLQUFLLElBQUk7QUFBQSxRQUN2QjtBQUNBLGFBQUssU0FBUyxjQUFjLFFBQVEsS0FBSztBQUN6QyxhQUFLLFNBQVMsZ0JBQWdCLEtBQUssU0FBUyxjQUFjLE1BQU0sR0FBRyxFQUFFO0FBQUEsTUFDdkU7QUFDQSxXQUFLLHlCQUF5QjtBQUM5QixXQUFLLGVBQWUsS0FBSyxRQUFRO0FBR2pDLFdBQUssV0FBVyxjQUFjLFlBQzFCLGlEQUE0QyxJQUFJLE1BQU0sWUFBWSxDQUFDLEtBQ25FLDZCQUF3QixJQUFJLE1BQU0sWUFBWSxDQUFDO0FBQ25ELFdBQUssVUFBVSxjQUFjLFlBQVkseUJBQXlCO0FBQ2xFLFdBQUssYUFBYSxjQUFjLFlBQzVCLGdHQUNBO0FBQ0osV0FBSyxjQUFjLGNBQWMsR0FBRyxLQUFLLE1BQU0sS0FBSyxTQUFTLENBQUM7QUFDOUQsV0FBSyxVQUFVLGNBQWMsS0FBSyxNQUFNLGVBQWU7QUFDdkQsV0FBSyxXQUFXLGNBQWMsWUFBWSxnQkFBZ0I7QUFFMUQsV0FBSyxlQUFlLFlBQVk7QUFDaEMsWUFBTSxjQUFjLFNBQVMsY0FBYyxLQUFLO0FBQ2hELGtCQUFZLFlBQVk7QUFDeEIsa0JBQVksWUFBWTtBQUFBO0FBQUEsMkNBRWUsSUFBSSxLQUFLO0FBQUEsMENBQ1YsSUFBSSxTQUFTLElBQUksQ0FBQyxNQUFNLFFBQVEsRUFBRSxNQUFNLEVBQUUsVUFBVSxFQUFFLEtBQUssVUFBSyxDQUFDO0FBQUE7QUFBQTtBQUFBLFVBR2pHLEtBQUssV0FBVyxJQUFJLENBQUMsU0FBUyxZQUFPLElBQUksWUFBTyxFQUFFLEtBQUssRUFBRSxDQUFDO0FBQUE7QUFBQTtBQUdoRSxXQUFLLGVBQWUsWUFBWSxXQUFXO0FBQzNDLFdBQUssaUJBQWlCLFVBQVUsT0FBTyxRQUFRO0FBQUEsSUFDakQ7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixXQUFLLGNBQWMsWUFBWTtBQUMvQixVQUFJLEtBQUssU0FBUyxjQUFjLFdBQVcsR0FBRztBQUM1QyxjQUFNLFFBQVEsU0FBUyxjQUFjLEtBQUs7QUFDMUMsY0FBTSxZQUFZO0FBQ2xCLGNBQU0sWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUlsQixhQUFLLGNBQWMsWUFBWSxLQUFLO0FBQUEsTUFDdEMsT0FBTztBQUNMLG1CQUFXLE1BQU0sS0FBSyxTQUFTLGVBQWU7QUFDNUMsZ0JBQU0sT0FBTyxTQUFTLGNBQWMsS0FBSztBQUN6QyxlQUFLLFlBQVk7QUFDakIsZ0JBQU0sT0FBTyxHQUFHLFFBQVEsSUFBSSxDQUFDLE1BQU0sUUFBUSxDQUFDLEdBQUcsY0FBYyxDQUFDLEVBQUUsS0FBSyxVQUFLO0FBQzFFLGVBQUssWUFBWTtBQUFBO0FBQUEsK0NBRXNCLEdBQUcsS0FBSyxLQUFLLEdBQUcsS0FBSztBQUFBLDhDQUN0QixHQUFHLFNBQVMsc0JBQWlCLEdBQUcsTUFBTSxlQUFlLENBQUM7QUFBQTtBQUFBLGlIQUVhLElBQUk7QUFBQTtBQUFBLGNBRXZHLEdBQUcsZ0JBQWdCLElBQUksQ0FBQyxNQUFNLFlBQU8sQ0FBQyxZQUFPLEVBQUUsS0FBSyxFQUFFLENBQUM7QUFBQTtBQUFBO0FBRzdELGVBQUssY0FBYyxZQUFZLElBQUk7QUFBQSxRQUNyQztBQUFBLE1BQ0Y7QUFDQSxXQUFLLGlCQUFpQixVQUFVLE9BQU8sUUFBUTtBQUFBLElBQ2pEO0FBQUEsSUFFUSwyQkFBaUM7QUFDdkMsWUFBTSxRQUFRLEtBQUssU0FBUyxjQUFjO0FBQzFDLFdBQUssa0JBQWtCLGNBQWMsd0JBQXdCLEtBQUs7QUFDbEUsV0FBSyxhQUFhLGNBQWMsbUJBQWMsS0FBSztBQUFBLElBQ3JEO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsV0FBSyxVQUFVLGNBQWMsS0FBSyxNQUFNLFFBQVEsSUFBSSxlQUFVO0FBQUEsSUFDaEU7QUFBQSxJQUVRLFVBQVUsS0FBbUI7QUFDbkMsV0FBSyxjQUFjLGNBQWM7QUFDakMsV0FBSyxjQUFjLFVBQVUsT0FBTyxRQUFRO0FBQzVDLFVBQUksS0FBSyxpQkFBaUIsTUFBTTtBQUM5QixlQUFPLGFBQWEsS0FBSyxZQUFZO0FBQUEsTUFDdkM7QUFDQSxXQUFLLGVBQWUsT0FBTyxXQUFXLE1BQU07QUFDMUMsYUFBSyxjQUFjLFVBQVUsSUFBSSxRQUFRO0FBQUEsTUFDM0MsR0FBRyxJQUFJO0FBQUEsSUFDVDtBQUFBLElBRVEsWUFBa0I7QUFDeEIsWUFBTSxNQUFNLEtBQUssaUJBQWlCO0FBQ2xDLFlBQU0sVUFBVSxLQUFLLGVBQWU7QUFFcEMsV0FBSyxpQkFBaUIsY0FBYyxJQUFJO0FBQ3hDLFdBQUssZUFBZSxjQUFjLFdBQVcsS0FBSyxlQUFlLENBQUMsSUFBSSxJQUFJLFNBQVMsTUFBTTtBQUN6RixXQUFLLFdBQVcsY0FBYyxLQUFLLE1BQU0sZUFBZTtBQUN4RCxXQUFLLFlBQVksY0FBYyxPQUFPLEtBQUssTUFBTTtBQUVqRCxZQUFNLFNBQVMsS0FBSyxNQUFNLEtBQUssU0FBUztBQUN4QyxXQUFLLFNBQVMsTUFBTSxTQUFTLEdBQUcsTUFBTTtBQUN0QyxXQUFLLFVBQVUsY0FBYyxHQUFHLE1BQU07QUFFdEMsV0FBSyxZQUFZLFVBQVUsT0FBTyxnQkFBZ0IsS0FBSyxZQUFZO0FBQ25FLFdBQUssWUFBWSxjQUFjLEtBQUssZUFBZSxXQUFXO0FBQzlELFdBQUssZUFBZSxVQUFVLE9BQU8sVUFBVSxDQUFDLEtBQUssWUFBWTtBQUNqRSxXQUFLLFdBQVcsVUFBVSxPQUFPLGdCQUFnQixLQUFLLFlBQVk7QUFDbEUsV0FBSyxVQUFVLFVBQVUsT0FBTyxVQUFVLEtBQUssVUFBVTtBQUV6RCxXQUFLLG1CQUFtQixjQUFjLEdBQUcsUUFBUSxZQUFZLFlBQVksQ0FBQyxXQUFNLFFBQVEsYUFBYSxZQUFZLENBQUM7QUFFbEgsVUFBSSxLQUFLLFNBQVMsc0JBQXNCO0FBQ3RDLGFBQUssa0JBQWtCLGNBQWM7QUFBQSxNQUN2QyxXQUFXLEtBQUssU0FBUyxVQUFVO0FBQ2pDLGFBQUssa0JBQWtCLGNBQWMsNEJBQTRCLFFBQVEsUUFBUSxNQUFNLEVBQUUsSUFBSTtBQUFBLE1BQy9GLE9BQU87QUFDTCxhQUFLLGtCQUFrQixjQUFjO0FBQUEsTUFDdkM7QUFFQSxXQUFLLGlCQUFpQjtBQUN0QixXQUFLLFdBQVc7QUFBQSxJQUNsQjtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLFlBQU0sVUFBVSxLQUFLLGVBQWU7QUFDcEMsV0FBSyxnQkFBZ0IsWUFBWTtBQUVqQyxpQkFBVyxPQUFPLFFBQVEsVUFBVTtBQUNsQyxjQUFNLE1BQU0sU0FBUyxjQUFjLFFBQVE7QUFDM0MsWUFBSSxPQUFPO0FBQ1gsWUFBSSxZQUFZO0FBRWhCLGNBQU0sY0FBYyxLQUFLLGdCQUFnQixRQUFRLElBQUksWUFBWTtBQUNqRSxjQUFNLGFBQWEsS0FBSyxtQkFBbUIsSUFBSSxJQUFJLEVBQUU7QUFFckQsWUFBSSxhQUFhO0FBQ2YsY0FBSSxVQUFVLElBQUksV0FBVztBQUM3QixjQUFJLGNBQWMsSUFBSTtBQUFBLFFBQ3hCLE9BQU87QUFDTCxnQkFBTSxXQUFXLFNBQVMsY0FBYyxNQUFNO0FBQzlDLG1CQUFTLGNBQWMsSUFBSTtBQUMzQixjQUFJLFlBQVksUUFBUTtBQUV4QixjQUFJLEtBQUssU0FBUyx3QkFBd0IsWUFBWTtBQUNwRCxnQkFBSSxVQUFVLElBQUksVUFBVTtBQUFBLFVBQzlCLFdBQVcsS0FBSyxTQUFTLHdCQUF3QixJQUFJLFVBQVU7QUFDN0QsZ0JBQUksVUFBVSxJQUFJLGdCQUFnQjtBQUFBLFVBQ3BDO0FBRUEsY0FBSSxLQUFLLGNBQWMsSUFBSSxTQUFTO0FBQ2xDLGtCQUFNLE1BQU0sU0FBUyxjQUFjLE1BQU07QUFDekMsZ0JBQUksWUFBWTtBQUNoQixnQkFBSSxjQUFjLElBQUk7QUFDdEIsZ0JBQUksWUFBWSxHQUFHO0FBQUEsVUFDckI7QUFBQSxRQUNGO0FBRUEsWUFBSSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssbUJBQW1CLElBQUksRUFBRSxDQUFDO0FBQ25FLGFBQUssZ0JBQWdCLFlBQVksR0FBRztBQUFBLE1BQ3RDO0FBR0EsVUFBSSxLQUFLLFNBQVMsVUFBVTtBQUMxQixhQUFLLGNBQWMsVUFBVSxPQUFPLFVBQVUsVUFBVTtBQUN4RCxhQUFLLGdCQUFnQixjQUFjO0FBQ25DLGFBQUssZUFBZSxjQUFjLFNBQUksUUFBUSxRQUFRO0FBQUEsTUFDeEQsV0FBVyxLQUFLLFNBQVMsWUFBWTtBQUNuQyxjQUFNLGFBQWEsS0FBSyxzQkFBc0IsS0FBSyxXQUFXLEtBQUssV0FBVyxTQUFTLENBQUMsS0FBSztBQUM3RixhQUFLLGNBQWMsVUFBVSxPQUFPLFFBQVE7QUFDNUMsYUFBSyxjQUFjLFVBQVUsSUFBSSxVQUFVO0FBQzNDLGFBQUssZ0JBQWdCLGNBQWMsMkJBQXNCLFFBQVEsUUFBUSxNQUFNLEVBQUUsS0FBSyxZQUFZLENBQUM7QUFDbkcsYUFBSyxlQUFlLGNBQWMsU0FBSSxVQUFVO0FBQUEsTUFDbEQsT0FBTztBQUNMLGFBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUFBLE1BQzNDO0FBQUEsSUFDRjtBQUFBLElBRVEsYUFBbUI7QUFDekIsWUFBTSxVQUFVLEtBQUssZUFBZTtBQUNwQyxXQUFLLFdBQVcsWUFBWTtBQUU1QixVQUFJLEtBQUssU0FBUyxzQkFBc0I7QUFDdEMsYUFBSyxhQUFhLGNBQWM7QUFDaEMsYUFBSyxVQUFVLGNBQWM7QUFDN0IsY0FBTSxPQUFPLFNBQVMsY0FBYyxLQUFLO0FBQ3pDLGFBQUssWUFBWTtBQUVqQixxQkFBYSxRQUFRLENBQUMsVUFBVSxRQUFRO0FBQ3RDLGdCQUFNLE9BQU8sUUFBUSxRQUFRO0FBQzdCLGdCQUFNLE1BQU0sU0FBUyxjQUFjLFFBQVE7QUFDM0MsY0FBSSxPQUFPO0FBQ1gsY0FBSSxZQUFZO0FBQ2hCLGNBQUksWUFBWTtBQUFBLGdEQUN3QixLQUFLLE1BQU0sS0FBSyxNQUFNLENBQUMsS0FBSyxLQUFLLFVBQVU7QUFBQSxrQ0FDekQsS0FBSyxHQUFHO0FBQUE7QUFFbEMsY0FBSSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssc0JBQXNCLFFBQVEsQ0FBQztBQUN4RSxlQUFLLFlBQVksR0FBRztBQUFBLFFBQ3RCLENBQUM7QUFDRCxhQUFLLFdBQVcsWUFBWSxJQUFJO0FBQUEsTUFDbEMsV0FBVyxLQUFLLFNBQVMsVUFBVTtBQUNqQyxhQUFLLGFBQWEsY0FBYztBQUNoQyxhQUFLLFVBQVUsY0FBYztBQUM3QixjQUFNLE9BQU8sU0FBUyxjQUFjLEtBQUs7QUFDekMsYUFBSyxZQUFZO0FBR2pCLGNBQU0sZUFBZSxLQUFLLGlCQUFpQixLQUFLLGdCQUFnQixRQUFRLFVBQVU7QUFDbEYsY0FBTSxVQUFVO0FBQUEsVUFDZCxHQUFHLFFBQVEsVUFBVSxNQUFNLFdBQVc7QUFBQSxVQUN0QyxHQUFHLFFBQVEsVUFBVSxNQUFNLEdBQUcsV0FBVztBQUFBLFFBQzNDO0FBRUEsZ0JBQVEsUUFBUSxDQUFDLEtBQUssTUFBTTtBQUMxQixnQkFBTSxPQUFPLFNBQVMsY0FBYyxRQUFRO0FBQzVDLGVBQUssT0FBTztBQUNaLGVBQUssWUFBWTtBQUNqQixlQUFLLGNBQWMsR0FBRyxJQUFJLENBQUMsV0FBTSxJQUFJLElBQUk7QUFDekMsZUFBSyxpQkFBaUIsU0FBUyxNQUFNLEtBQUsscUJBQXFCLEdBQUcsQ0FBQztBQUNuRSxlQUFLLFlBQVksSUFBSTtBQUFBLFFBQ3ZCLENBQUM7QUFDRCxhQUFLLFdBQVcsWUFBWSxJQUFJO0FBQUEsTUFDbEMsT0FBTztBQUNMLGFBQUssYUFBYSxjQUFjO0FBQ2hDLGFBQUssVUFBVSxjQUFjLFFBQVEsUUFBUSxNQUFNLEVBQUU7QUFDckQsY0FBTSxNQUFNLFNBQVMsY0FBYyxLQUFLO0FBQ3hDLFlBQUksWUFBWTtBQUVoQixjQUFNLEtBQUssU0FBUyxjQUFjLEdBQUc7QUFDckMsV0FBRyxZQUFZO0FBQ2YsV0FBRyxjQUFjLEtBQUs7QUFFdEIsY0FBTSxLQUFLLFNBQVMsY0FBYyxHQUFHO0FBQ3JDLFdBQUcsWUFBWTtBQUNmLFdBQUcsTUFBTSxRQUFRO0FBQ2pCLFdBQUcsY0FBYyxRQUFRO0FBRXpCLGNBQU0sTUFBTSxTQUFTLGNBQWMsUUFBUTtBQUMzQyxZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVk7QUFDaEIsY0FBTSxTQUFTLEtBQUssZUFBZSxLQUFLLEtBQUssaUJBQWlCLEVBQUUsU0FBUztBQUN6RSxZQUFJLGNBQWMsU0FBUyx1QkFBdUI7QUFDbEQsWUFBSSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssZUFBZSxDQUFDO0FBRXpELFlBQUksT0FBTyxJQUFJLElBQUksR0FBRztBQUN0QixhQUFLLFdBQVcsWUFBWSxHQUFHO0FBQUEsTUFDakM7QUFBQSxJQUNGO0FBQUEsSUFFUSxZQUFZLElBQWtCO0FBQ3BDLFVBQUksS0FBSyxrQkFBa0IsR0FBRztBQUM1QixhQUFLLGtCQUFrQixLQUFLLElBQUksR0FBRyxLQUFLLGtCQUFrQixFQUFFO0FBQzVEO0FBQUEsTUFDRjtBQUNBLFlBQU0sT0FBTyxVQUFVLGNBQWMsVUFBVSxZQUFZLElBQUksQ0FBQztBQUNoRSxZQUFNLEtBQUssT0FBTyxDQUFDO0FBQ25CLFVBQUksQ0FBQyxHQUFJO0FBRVQsWUFBTSxVQUFVLENBQUMsUUFBZ0IsUUFBUSxHQUFHLFFBQVEsR0FBRyxHQUFHLE9BQU87QUFDakUsVUFBSSxLQUFLLFdBQVcsWUFBWSxRQUFRLENBQUMsS0FBSyxRQUFRLENBQUMsSUFBSTtBQUN6RCxhQUFLLGtCQUFrQjtBQUN2QixhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssZUFBZSxDQUFDO0FBQUEsTUFDdkIsV0FBVyxLQUFLLFdBQVcsV0FBVztBQUNwQyxZQUFJLFFBQVEsQ0FBQyxHQUFHO0FBQ2QsZUFBSyxrQkFBa0I7QUFDdkIsZUFBSyxXQUFXO0FBQUEsUUFDbEIsV0FBVyxRQUFRLENBQUMsS0FBSyxRQUFRLENBQUMsR0FBRztBQUNuQyxlQUFLLGtCQUFrQjtBQUN2QixlQUFLLHFCQUFxQixDQUFDO0FBQUEsUUFDN0IsV0FBVyxRQUFRLENBQUMsS0FBSyxLQUFLLFNBQVMsWUFBWTtBQUNqRCxlQUFLLGtCQUFrQjtBQUN2QixlQUFLLGVBQWU7QUFBQSxRQUN0QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxLQUFLLElBQWtCO0FBQzdCLFVBQUksS0FBSyxPQUFRO0FBRWpCLFdBQUssWUFBWSxFQUFFO0FBRW5CLFVBQUksS0FBSyxXQUFXLFdBQVc7QUFFN0IsWUFBSSxLQUFLLG1CQUFtQixDQUFDLEtBQUssZ0JBQWdCLEtBQUssU0FBUyxZQUFZO0FBQzFFLGVBQUssZUFBZTtBQUNwQixjQUFJLEtBQUssZUFBZSxHQUFHO0FBQ3pCLGlCQUFLLGtCQUFrQjtBQUN2QixpQkFBSyxvQkFBb0I7QUFBQSxVQUMzQjtBQUFBLFFBQ0Y7QUFHQSxZQUFJLEtBQUssY0FBYztBQUNyQixlQUFLLFlBQVksS0FBSyxJQUFJLElBQUksS0FBSyxZQUFZLEtBQUssR0FBRztBQUN2RCxnQkFBTSxTQUFTLEtBQUssTUFBTSxLQUFLLFNBQVM7QUFDeEMsZUFBSyxTQUFTLE1BQU0sU0FBUyxHQUFHLE1BQU07QUFDdEMsZUFBSyxVQUFVLGNBQWMsR0FBRyxNQUFNO0FBQUEsUUFDeEM7QUFBQSxNQUNGO0FBRUEsWUFBTSxVQUFVLEtBQUssZUFBZTtBQUNwQyxXQUFLLFNBQVMsS0FBSyxJQUFJO0FBQUEsUUFDckIsV0FBVyxLQUFLLFdBQVcsVUFBVSxLQUFLLEtBQUs7QUFBQSxRQUMvQyxlQUFlLEtBQUssV0FBVyxVQUFVLE9BQU8sS0FBSztBQUFBLFFBQ3JELFFBQVEsS0FBSyxXQUFXLFVBQVUsYUFBYSxRQUFRO0FBQUEsUUFDdkQsY0FBYyxLQUFLO0FBQUEsUUFDbkIsWUFBWSxLQUFLO0FBQUEsUUFDakIsZUFBZSxLQUFLLFdBQVcsYUFBYSxLQUFLLGFBQWE7QUFBQSxRQUM5RCxVQUFVLEtBQUs7QUFBQSxRQUNmLFVBQVUsS0FBSztBQUFBLE1BQ2pCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixZQUFNLFVBQVUsS0FBSyxlQUFlO0FBQ3BDLFdBQUssU0FBUyxPQUFPO0FBQUEsUUFDbkIsV0FBVyxLQUFLLFdBQVcsVUFBVSxLQUFLLEtBQUs7QUFBQSxRQUMvQyxlQUFlLEtBQUssV0FBVyxVQUFVLE9BQU8sS0FBSztBQUFBLFFBQ3JELFFBQVEsS0FBSyxXQUFXLFVBQVUsYUFBYSxRQUFRO0FBQUEsUUFDdkQsY0FBYyxLQUFLO0FBQUEsUUFDbkIsWUFBWSxLQUFLO0FBQUEsUUFDakIsZUFBZSxLQUFLLFdBQVcsYUFBYSxLQUFLLGFBQWE7QUFBQSxRQUM5RCxVQUFVLEtBQUs7QUFBQSxRQUNmLFVBQVUsS0FBSztBQUFBLE1BQ2pCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxPQUFPLENBQUMsVUFBd0I7QUFDdEMsWUFBTSxLQUFLLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxJQUFJLFFBQVEsS0FBSyxlQUFlLEdBQUksQ0FBQztBQUN4RSxXQUFLLGNBQWM7QUFDbkIsV0FBSyxLQUFLLEVBQUU7QUFDWixXQUFLLFlBQVk7QUFDakIsV0FBSyxRQUFRLHNCQUFzQixLQUFLLElBQUk7QUFBQSxJQUM5QztBQUFBLElBRVEsbUJBQXNDO0FBQzVDLGFBQU87QUFBQSxRQUNMLFFBQVEsS0FBSztBQUFBLFFBQ2IsT0FBTyxLQUFLO0FBQUEsUUFDWixPQUFPLEtBQUs7QUFBQSxRQUNaLFdBQVcsS0FBSyxNQUFNLEtBQUssU0FBUztBQUFBLFFBQ3BDLGdCQUFnQixLQUFLO0FBQUEsUUFDckIsY0FBYyxLQUFLO0FBQUEsUUFDbkIsTUFBTSxLQUFLO0FBQUEsUUFDWCxjQUFjLEtBQUs7QUFBQSxRQUNuQixZQUFZLEtBQUs7QUFBQSxRQUNqQixrQkFBa0IsS0FBSyxTQUFTLGNBQWM7QUFBQSxRQUM5QyxRQUFRO0FBQUEsVUFDTixHQUFHLEtBQUssTUFBTSxLQUFLLFdBQVcsR0FBSSxJQUFJO0FBQUEsVUFDdEMsR0FBRyxLQUFLLE1BQU0sS0FBSyxXQUFXLEdBQUksSUFBSTtBQUFBLFVBQ3RDLFdBQVcsS0FBSyxNQUFNLEtBQUssU0FBUztBQUFBLFVBQ3BDLFFBQVEsS0FBSztBQUFBLFFBQ2Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFlBQU0sT0FBTztBQUNiLGFBQU8sT0FBTztBQUFBLFFBQ1osSUFBSSxRQUEyQjtBQUM3QixpQkFBTyxLQUFLLGlCQUFpQjtBQUFBLFFBQy9CO0FBQUEsUUFDQSxJQUFJLFNBQXVCO0FBQ3pCLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGdCQUFNLFNBQVMsVUFBVTtBQUN6QixtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsaUJBQUssS0FBSyxNQUFNO0FBQUEsVUFDbEI7QUFDQSxlQUFLLFlBQVk7QUFBQSxRQUNuQjtBQUFBLFFBQ0EsUUFBYztBQUNaLGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxTQUFlO0FBQ2IsZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFBQSxRQUNBLGVBQWUsUUFBUSxHQUFTO0FBQzlCLGVBQUssZUFBZSxLQUFLO0FBQUEsUUFDM0I7QUFBQSxRQUNBLHVCQUE2QjtBQUMzQixlQUFLLG9CQUFvQjtBQUFBLFFBQzNCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLDJCQUFxQixLQUFLLEtBQUs7QUFDL0IsV0FBSyxzQkFBc0I7QUFBQSxJQUM3QjtBQUFBLEVBQ0Y7QUFFQSxTQUFPLGlCQUFpQixvQkFBb0IsTUFBTTtBQUNoRCxRQUFJLGVBQWU7QUFBQSxFQUNyQixDQUFDOyIsCiAgIm5hbWVzIjogW10KfQo=
