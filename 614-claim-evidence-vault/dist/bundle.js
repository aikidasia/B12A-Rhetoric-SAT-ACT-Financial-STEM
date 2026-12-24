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

  // src/cases.ts
  var CASES = [
    {
      id: "urban-canopy",
      code: "VAULT-01",
      category: "QUANTITATIVE",
      mode: "SUPPORT",
      title: "Urban Tree Canopy & Surface Heat",
      researcher: "Dr. M. Alvarez \xB7 Urban Climatology",
      hypothesis: "Increasing street-level tree canopy directly lowers peak summer pavement temperatures across metropolitan districts, independent of annual rainfall.",
      coreVariableSummary: "Tree Canopy % \u2194 Peak Pavement Temp",
      variables: [
        {
          id: "v-core",
          label: "Tree Canopy % \u2192 Peak Pavement Temp",
          isCore: true,
          hint: "Core causal relationship tested by the hypothesis."
        },
        {
          id: "v-rain",
          label: "Annual Rainfall Totals",
          isCore: false,
          hint: "Peripheral control variable \u2014 the claim says cooling works independent of rainfall."
        },
        {
          id: "v-pop",
          label: "District Building Density",
          isCore: false,
          hint: "Not part of the researcher\u2019s core claim."
        }
      ],
      table: {
        title: "METRO DISTRICT SUMMER THERMAL AUDIT (JULY)",
        columns: ["District", "Tree Canopy", "Peak Pavement", "Annual Rain"],
        rows: [
          ["Northgate", "12%", "54.2\xB0C", "890 mm"],
          ["Cedarbrook", "38%", "41.6\xB0C", "885 mm"],
          ["Harborview", "14%", "53.1\xB0C", "1,120 mm"],
          ["Oakridge", "41%", "39.8\xB0C", "860 mm"]
        ],
        highlightCols: [1, 2]
      },
      cards: [
        {
          id: "c1",
          label: "A",
          sourceTag: "DATA FINDING \xB7 RAINFALL",
          text: "Harborview receives 260 mm more annual rainfall than Oakridge, making it the wettest district in the regional survey.",
          isCorrect: false,
          highlights: [{ phrase: "annual rainfall", kind: "amber" }],
          diagnostic: "Accurate to the table, but it only compares rainfall totals without linking tree canopy to pavement temperature."
        },
        {
          id: "c2",
          label: "B",
          sourceTag: "DATA FINDING \xB7 CANOPY VS. TEMP",
          text: "Cedarbrook and Oakridge maintain nearly triple the tree canopy of Northgate (38\u201341% vs. 12%) and record peak pavement temperatures 12.6\xB0C to 14.4\xB0C cooler despite similar rainfall.",
          isCorrect: true,
          highlights: [
            { phrase: "tree canopy", kind: "cyan" },
            { phrase: "peak pavement temperatures", kind: "cyan" },
            { phrase: "despite similar rainfall", kind: "amber" }
          ],
          diagnostic: "Directly links higher tree canopy to dramatically lower peak pavement temperatures while holding rainfall nearly constant."
        },
        {
          id: "c3",
          label: "C",
          sourceTag: "DATA FINDING \xB7 EXTREMES",
          text: "Every surveyed district recorded peak July pavement temperatures above 39\xB0C, confirming severe urban heat across the region.",
          isCorrect: false,
          highlights: [{ phrase: "peak July pavement temperatures", kind: "cyan" }],
          diagnostic: "True summary of regional heat, but it never connects temperature differences to tree canopy coverage."
        },
        {
          id: "c4",
          label: "D",
          sourceTag: "DATA FINDING \xB7 NORTHGATE",
          text: "Northgate and Harborview have almost identical canopy percentages (12% and 14%) even though their rainfall differs by 230 mm.",
          isCorrect: false,
          highlights: [
            { phrase: "canopy percentages", kind: "cyan" },
            { phrase: "rainfall differs", kind: "amber" }
          ],
          diagnostic: "Compares two low-canopy districts on rainfall, but omits the temperature drop needed to prove canopy causes cooling."
        }
      ]
    },
    {
      id: "glass-conservatory",
      code: "VAULT-02",
      category: "LITERARY",
      mode: "SUPPORT",
      title: 'Quiet Defiance in "The Glass Conservatory"',
      researcher: "Prof. H. Sato \xB7 Literary Analysis",
      hypothesis: "In the novel, Eleanor\u2019s refusal to trim the wild ivy along the greenhouse rafters symbolizes her quiet resistance to her uncle\u2019s rigid household control.",
      coreVariableSummary: "Untrimmed Ivy \u2194 Resistance to Uncle\u2019s Control",
      variables: [
        {
          id: "v-arch",
          label: "Conservatory Architecture",
          isCore: false,
          hint: "Setting detail \u2014 does not capture Eleanor\u2019s motive or resistance."
        },
        {
          id: "v-core",
          label: "Untrimmed Ivy \u2192 Resistance to Control",
          isCore: true,
          hint: "Core symbolic link between Eleanor\u2019s action and her defiance."
        },
        {
          id: "v-season",
          label: "Autumn Weather Shifts",
          isCore: false,
          hint: "Atmospheric background, not the symbolic conflict."
        }
      ],
      excerpt: {
        source: 'FROM "THE GLASS CONSERVATORY" (CH. 4)',
        text: "Uncle Arthur governed the estate by ledger and plumb line\u2014every hedge squared, every meal rung to the minute. Only under the misty glass roof did Eleanor keep her own counsel, tending the ferns while letting the dark ivy climb unchecked.",
        highlights: [
          { phrase: "governed the estate by ledger", kind: "amber" },
          { phrase: "dark ivy climb unchecked", kind: "cyan" }
        ]
      },
      cards: [
        {
          id: "c1",
          label: "A",
          sourceTag: "QUOTE \xB7 CH. 4, P. 62",
          text: "\u201CThe iron ribs of the conservatory caught the pale October sun, casting a lattice of amber light across the damp flagstones.\u201D",
          isCorrect: false,
          highlights: [{ phrase: "conservatory", kind: "amber" }],
          diagnostic: "Vivid imagery of the setting, but it mentions neither the ivy nor Eleanor\u2019s defiance toward her uncle."
        },
        {
          id: "c2",
          label: "B",
          sourceTag: "QUOTE \xB7 CH. 4, P. 65",
          text: "\u201CUncle Arthur checked his pocket watch twice before dinner, frowning whenever the soup arrived thirty seconds behind the parlor chime.\u201D",
          isCorrect: false,
          highlights: [{ phrase: "Uncle Arthur", kind: "amber" }],
          diagnostic: "Establishes Uncle Arthur\u2019s strictness, yet fails to show Eleanor resisting him through the ivy."
        },
        {
          id: "c3",
          label: "C",
          sourceTag: "QUOTE \xB7 CH. 4, P. 68",
          text: "\u201CEach time Arthur ordered the shears brought out, Eleanor hid the ladder; she wanted at least one living thing beneath his roof that refused to grow in straight lines.\u201D",
          isCorrect: true,
          highlights: [
            { phrase: "ordered the shears", kind: "amber" },
            { phrase: "hid the ladder", kind: "cyan" },
            { phrase: "refused to grow in straight lines", kind: "cyan" }
          ],
          diagnostic: "Directly proves Eleanor deliberately leaves the ivy untrimmed as a quiet act of defiance against her uncle\u2019s rigid order."
        },
        {
          id: "c4",
          label: "D",
          sourceTag: "QUOTE \xB7 CH. 4, P. 71",
          text: "\u201CEleanor knew the Latin names of forty varieties of fern, having memorized her mother\u2019s pressed botanical notebooks as a child.\u201D",
          isCorrect: false,
          highlights: [{ phrase: "botanical notebooks", kind: "amber" }],
          diagnostic: "Shows Eleanor\u2019s botanical knowledge, not her symbolic resistance via the untrimmed ivy."
        }
      ]
    },
    {
      id: "pollinator-yield",
      code: "VAULT-03",
      category: "QUANTITATIVE",
      mode: "WEAKEN",
      title: "Wildflower Borders & Crop Yield",
      researcher: "Dr. R. Okafor \xB7 Agroecology",
      hypothesis: "Widening native wildflower border strips around berry fields consistently produces proportional increases in total harvest yield.",
      coreVariableSummary: "Wider Border Strip \u219B Higher Harvest Yield",
      variables: [
        {
          id: "v-bees",
          label: "Bee Species Richness Alone",
          isCore: false,
          hint: "The claim is specifically about total harvest yield, not just bee counts."
        },
        {
          id: "v-core",
          label: "Strip Width \u2192 Proportional Harvest Yield",
          isCore: true,
          hint: "To WEAKEN, find where wider strips fail to increase harvest yield."
        },
        {
          id: "v-soil",
          label: "Soil pH Calibration",
          isCore: false,
          hint: "Not measured in the claim\u2019s causal link."
        }
      ],
      table: {
        title: "BERRY FARM BORDER TRIAL (4 EQUAL-ACREAGE PLOTS)",
        columns: ["Plot", "Wildflower Strip", "Bee Species", "Harvest Yield"],
        rows: [
          ["Plot A", "0 m (Control)", "6", "4.1 tons"],
          ["Plot B", "3 m wide", "13", "4.9 tons"],
          ["Plot C", "6 m wide", "19", "5.6 tons"],
          ["Plot D", "12 m wide", "22", "4.7 tons"]
        ],
        highlightCols: [1, 3]
      },
      cards: [
        {
          id: "c1",
          label: "A",
          sourceTag: "DATA FINDING \xB7 PLOT C",
          text: "Plot C, bordered by a 6-meter wildflower strip, produced 1.5 tons more berries than the control plot with no border.",
          isCorrect: false,
          highlights: [
            { phrase: "6-meter wildflower strip", kind: "cyan" },
            { phrase: "1.5 tons more berries", kind: "cyan" }
          ],
          diagnostic: "This actually SUPPORTS the hypothesis instead of WEAKENING it\u2014watch the audit directive!"
        },
        {
          id: "c2",
          label: "B",
          sourceTag: "DATA FINDING \xB7 BEE COUNT",
          text: "Native bee species richness increased steadily at every step, climbing from 6 species in Plot A to 22 species in Plot D.",
          isCorrect: false,
          highlights: [{ phrase: "Native bee species", kind: "amber" }],
          diagnostic: "Tracks bee diversity rather than harvest yield, and shows a consistent rise rather than a counterexample."
        },
        {
          id: "c3",
          label: "C",
          sourceTag: "DATA FINDING \xB7 PLOT D DROP",
          text: "Doubling the wildflower strip from 6 m in Plot C to 12 m in Plot D caused total harvest yield to drop from 5.6 tons down to 4.7 tons.",
          isCorrect: true,
          highlights: [
            { phrase: "Doubling the wildflower strip", kind: "cyan" },
            { phrase: "harvest yield to drop", kind: "cyan" }
          ],
          diagnostic: "Directly refutes the claim of consistent proportional yield gains: the widest strip (12 m) yielded less than the 6 m strip."
        },
        {
          id: "c4",
          label: "D",
          sourceTag: "DATA FINDING \xB7 CONTROL",
          text: "Plot A had the smallest bee population and the lowest overall harvest yield of all four experimental fields.",
          isCorrect: false,
          highlights: [{ phrase: "lowest overall harvest yield", kind: "cyan" }],
          diagnostic: "Consistent with the hypothesis rather than undermining it."
        }
      ]
    },
    {
      id: "vent-shrimp",
      code: "VAULT-04",
      category: "SCIENTIFIC",
      mode: "SUPPORT",
      title: "Hydrothermal Vent Shrimp Navigation",
      researcher: "Dr. L. Lindqvist \xB7 Marine Biology",
      hypothesis: "Blind hydrothermal vent shrimp (Rimicaris) use their reflective dorsal organ to detect faint near-infrared thermal glow from superheated vents rather than relying on chemical trails alone.",
      coreVariableSummary: "Dorsal Organ \u2194 Near-Infrared Vent Glow",
      variables: [
        {
          id: "v-core",
          label: "Dorsal Organ \u2192 Infrared Light Detection",
          isCore: true,
          hint: "Core biological mechanism being verified."
        },
        {
          id: "v-depth",
          label: "Ocean Trench Water Pressure",
          isCore: false,
          hint: "Environmental context, not the sensory mechanism."
        },
        {
          id: "v-diet",
          label: "Symbiotic Gill Bacteria",
          isCore: false,
          hint: "Feeding ecology, unrelated to infrared navigation."
        }
      ],
      excerpt: {
        source: "FIELD BRIEF \xB7 MID-ATLANTIC RIDGE (3,600 M)",
        text: "At 3,600 meters below sea level, sunlight cannot penetrate, yet 350\xB0C black-smoker vents emit dim long-wavelength thermal radiation. Adult Rimicaris lack eyestalks and instead carry a bright white lobe beneath their carapace.",
        highlights: [
          { phrase: "thermal radiation", kind: "cyan" },
          { phrase: "white lobe beneath their carapace", kind: "cyan" }
        ]
      },
      cards: [
        {
          id: "c1",
          label: "A",
          sourceTag: "LAB NOTE \xB7 COLONY DENSITY",
          text: "Submersible footage recorded over 2,500 shrimp per square meter clustering tightly along the mineral chimneys of active vents.",
          isCorrect: false,
          highlights: [{ phrase: "clustering tightly", kind: "amber" }],
          diagnostic: "Shows where shrimp gather, but does not prove whether they navigate via infrared light or chemical cues."
        },
        {
          id: "c2",
          label: "B",
          sourceTag: "LAB NOTE \xB7 ELECTROPHYSIOLOGY",
          text: "Retinal pigments extracted from the dorsal organ fired measurable electrical nerve impulses specifically when exposed to dim long-wavelength light matching vent glow, even in chemically neutral water.",
          isCorrect: true,
          highlights: [
            { phrase: "dorsal organ", kind: "cyan" },
            { phrase: "dim long-wavelength light", kind: "cyan" },
            { phrase: "chemically neutral water", kind: "amber" }
          ],
          diagnostic: "Directly confirms the dorsal organ detects faint vent-spectrum light independently of chemical trails."
        },
        {
          id: "c3",
          label: "C",
          sourceTag: "LAB NOTE \xB7 TEMPERATURE",
          text: "Water temperatures drop from 350\xB0C at the vent orifice to 2\xB0C just one meter away, creating steep thermal gradients.",
          isCorrect: false,
          highlights: [{ phrase: "steep thermal gradients", kind: "amber" }],
          diagnostic: "Describes vent physics, but provides no evidence that the shrimp\u2019s dorsal organ senses infrared radiation."
        },
        {
          id: "c4",
          label: "D",
          sourceTag: "LAB NOTE \xB7 LARVAE",
          text: "Juvenile Rimicaris possess small stalked eyes that gradually degenerate as the shrimp settle near deep vents.",
          isCorrect: false,
          highlights: [{ phrase: "stalked eyes", kind: "amber" }],
          diagnostic: "Interesting anatomical fact, but it does not demonstrate infrared detection by the adult dorsal organ."
        }
      ]
    },
    {
      id: "remote-focus",
      code: "VAULT-05",
      category: "QUANTITATIVE",
      mode: "WEAKEN",
      title: "Remote Days & Deep-Focus Hours",
      researcher: "Dr. K. Patel \xB7 Organizational Science",
      hypothesis: "Allowing employees more remote workdays per week directly guarantees higher daily uninterrupted focus hours across every department.",
      coreVariableSummary: "More Remote Days \u219B Higher Focus Hours",
      variables: [
        {
          id: "v-sat",
          label: "Job Satisfaction Scores",
          isCore: false,
          hint: "Satisfaction is a different outcome variable than uninterrupted focus hours."
        },
        {
          id: "v-core",
          label: "Remote Days/Wk \u2192 Uninterrupted Focus Hrs",
          isCore: true,
          hint: "To WEAKEN, find a team with more remote days but fewer focus hours."
        },
        {
          id: "v-head",
          label: "Department Commute Length",
          isCore: false,
          hint: "Not included in the claim or data table."
        }
      ],
      table: {
        title: "QUARTERLY WORKFLOW TELEMETRY BY DEPARTMENT",
        columns: ["Department", "Remote Days", "Focus Hrs/Day", "Satisfaction"],
        rows: [
          ["Operations", "1 day/wk", "2.8 hrs", "74%"],
          ["Design", "2 days/wk", "4.6 hrs", "83%"],
          ["Analytics", "3 days/wk", "4.1 hrs", "86%"],
          ["Engineering", "4 days/wk", "3.2 hrs", "89%"]
        ],
        highlightCols: [1, 2]
      },
      cards: [
        {
          id: "c1",
          label: "A",
          sourceTag: "DATA FINDING \xB7 SATISFACTION",
          text: "Employee job satisfaction climbed monotonically with remote flexibility, peaking at 89% in Engineering.",
          isCorrect: false,
          highlights: [{ phrase: "job satisfaction", kind: "amber" }],
          diagnostic: "Tracks job satisfaction, not uninterrupted focus hours\u2014irrelevant to weakening the focus-hour claim."
        },
        {
          id: "c2",
          label: "B",
          sourceTag: "DATA FINDING \xB7 DESIGN VS. ENG",
          text: "Engineering worked twice as many remote days as Design (4 vs. 2 days/wk) yet logged 1.4 fewer uninterrupted focus hours per day (3.2 vs. 4.6 hrs).",
          isCorrect: true,
          highlights: [
            { phrase: "twice as many remote days", kind: "cyan" },
            { phrase: "1.4 fewer uninterrupted focus hours", kind: "cyan" }
          ],
          diagnostic: "Directly undermines the claim: more remote days in Engineering coincided with substantially fewer focus hours than Design."
        },
        {
          id: "c3",
          label: "C",
          sourceTag: "DATA FINDING \xB7 OPERATIONS",
          text: "Operations had the fewest remote days (1 day/wk) and also recorded the lowest daily focus hours (2.8 hrs).",
          isCorrect: false,
          highlights: [
            { phrase: "fewest remote days", kind: "cyan" },
            { phrase: "lowest daily focus hours", kind: "cyan" }
          ],
          diagnostic: "This data point aligns with the hypothesis rather than weakening it."
        },
        {
          id: "c4",
          label: "D",
          sourceTag: "DATA FINDING \xB7 ANALYTICS",
          text: "Analytics averaged over 4 hours of uninterrupted focus while working remotely three days each week.",
          isCorrect: false,
          highlights: [{ phrase: "over 4 hours of uninterrupted focus", kind: "cyan" }],
          diagnostic: "On its own, Analytics\u2019s figure looks positive and fails to highlight the downward reversal against Design."
        }
      ]
    },
    {
      id: "meridian-salt",
      code: "VAULT-06",
      category: "LITERARY",
      mode: "WEAKEN",
      title: 'The Cartographer\u2019s Doubt in "Meridian of Salt"',
      researcher: "Dr. E. Vance \xB7 Modern Fiction Studies",
      hypothesis: 'A literary critic argues that throughout "Meridian of Salt," the narrator regards his late father\u2019s hand-inked sea charts with unquestioning reverence and treats them as infallible guides.',
      coreVariableSummary: "Narrator\u2019s Attitude \u219B Unquestioning Trust in Charts",
      variables: [
        {
          id: "v-core",
          label: "Narrator\u2019s Doubt \u2194 Father\u2019s Sea Charts",
          isCore: true,
          hint: "To WEAKEN the critic\u2019s claim, find evidence of doubt or correction."
        },
        {
          id: "v-ink",
          label: "Map Paper & Drafting Tools",
          isCore: false,
          hint: "Physical description of tools does not contradict reverence."
        },
        {
          id: "v-crew",
          label: "Harbor Weather Conditions",
          isCore: false,
          hint: "Unrelated to the narrator\u2019s trust in his father\u2019s charts."
        }
      ],
      excerpt: {
        source: 'FROM "MERIDIAN OF SALT" (CH. 7)',
        text: "The brass map chest still smelled of cedar and salt spray. Visitors from the maritime guild spoke of my father\u2019s charts in hushed tones, admiring the steady copperplate lettering along every shoal and headland.",
        highlights: [
          { phrase: "father\u2019s charts", kind: "cyan" },
          { phrase: "hushed tones", kind: "amber" }
        ]
      },
      cards: [
        {
          id: "c1",
          label: "A",
          sourceTag: "QUOTE \xB7 CH. 7, P. 112",
          text: "\u201CI kept the linen roll wrapped in oilskin whenever squalls battered the cabin skylight, careful not to let a single drop blur the margins.\u201D",
          isCorrect: false,
          highlights: [{ phrase: "careful not to let a single drop", kind: "amber" }],
          diagnostic: "Shows care for preserving the charts, which actually supports reverence rather than weakening it."
        },
        {
          id: "c2",
          label: "B",
          sourceTag: "QUOTE \xB7 CH. 7, P. 115",
          text: "\u201CMy father had spent thirty winters sounding the northern straits with a weighted hemp line and a pocket sextant.\u201D",
          isCorrect: false,
          highlights: [{ phrase: "thirty winters sounding", kind: "amber" }],
          diagnostic: "Describes the father\u2019s career, not the narrator\u2019s skepticism toward the charts\u2019 accuracy."
        },
        {
          id: "c3",
          label: "C",
          sourceTag: "QUOTE \xB7 CH. 7, P. 119",
          text: "\u201COnly after the harbor pilots departed did I take a faint graphite pencil to his inked reef lines, shifting three sandbars that he had stubbornly misdrawn by half a league.\u201D",
          isCorrect: true,
          highlights: [
            { phrase: "graphite pencil to his inked reef lines", kind: "cyan" },
            { phrase: "stubbornly misdrawn", kind: "cyan" }
          ],
          diagnostic: "Directly contradicts \u201Cunquestioning reverence\u201D: the narrator privately corrects errors his father stubbornly misdrew."
        },
        {
          id: "c4",
          label: "D",
          sourceTag: "QUOTE \xB7 CH. 7, P. 121",
          text: "\u201CEven the guild\u2019s senior surveyor conceded that no younger draftsman could match the elegance of my father\u2019s compass roses.\u201D",
          isCorrect: false,
          highlights: [{ phrase: "elegance of my father\u2019s compass roses", kind: "amber" }],
          diagnostic: "Reflects a surveyor\u2019s praise for the map artistry, not the narrator questioning its accuracy."
        }
      ]
    },
    {
      id: "bio-polymer",
      code: "VAULT-07",
      category: "QUANTITATIVE",
      mode: "SUPPORT",
      title: "Biodegradable Polymer Compost Threshold",
      researcher: "Dr. T. Nguyen \xB7 Materials Chemistry",
      hypothesis: "High-starch packaging blends break down rapidly only when exposed to industrial composting temperatures above 55\xB0C; at lower backyard temperatures, their breakdown stalls dramatically.",
      coreVariableSummary: "High-Starch Blend \xD7 Temp (>55\xB0C vs <55\xB0C) \u2192 Breakdown Days",
      variables: [
        {
          id: "v-tensile",
          label: "Dry Tensile Strength (MPa)",
          isCore: false,
          hint: "Mechanical durability is not part of the composting temperature claim."
        },
        {
          id: "v-core",
          label: "High-Starch \xD7 Temp Threshold \u2192 Breakdown Speed",
          isCore: true,
          hint: "Needs the SAME high-starch blend compared across low vs. >55\xB0C temp."
        },
        {
          id: "v-cost",
          label: "Polymer Manufacturing Cost",
          isCore: false,
          hint: "Not tracked in the hypothesis or dataset."
        }
      ],
      table: {
        title: "POLYMER FILM COMPOST DEGRADATION LAB",
        columns: ["Blend", "Starch %", "Compost Temp", "Days to 90% Decay"],
        rows: [
          ["Blend L-40", "20%", "40\xB0C", "210 days"],
          ["Blend L-60", "20%", "60\xB0C", "165 days"],
          ["Blend H-40", "70%", "40\xB0C", "185 days"],
          ["Blend H-60", "70%", "60\xB0C", "24 days"]
        ],
        highlightCols: [1, 2, 3]
      },
      cards: [
        {
          id: "c1",
          label: "A",
          sourceTag: "DATA FINDING \xB7 LOW STARCH",
          text: "Raising the temperature from 40\xB0C to 60\xB0C reduced the decay time of the 20%-starch blend from 210 days to 165 days.",
          isCorrect: false,
          highlights: [{ phrase: "20%-starch blend", kind: "amber" }],
          diagnostic: "Focuses on the low-starch blend rather than demonstrating the dramatic threshold effect in high-starch blends."
        },
        {
          id: "c2",
          label: "B",
          sourceTag: "DATA FINDING \xB7 HIGH-STARCH SPLIT",
          text: "The 70%-starch blend decomposed in just 24 days at 60\xB0C, but required 185 days\u2014more than seven times longer\u2014when composted at 40\xB0C.",
          isCorrect: true,
          highlights: [
            { phrase: "70%-starch blend", kind: "cyan" },
            { phrase: "24 days at 60\xB0C", kind: "cyan" },
            { phrase: "185 days", kind: "amber" },
            { phrase: "40\xB0C", kind: "amber" }
          ],
          diagnostic: "Directly isolates the high-starch blend across the 55\xB0C threshold, proving rapid breakdown only occurs at 60\xB0C."
        },
        {
          id: "c3",
          label: "C",
          sourceTag: "DATA FINDING \xB7 40\xB0C PAIR",
          text: "At 40\xB0C, both low-starch and high-starch blends remained largely intact for more than five months.",
          isCorrect: false,
          highlights: [{ phrase: "At 40\xB0C", kind: "amber" }],
          diagnostic: "Only shows the slow 40\xB0C half\u2014omits the rapid >55\xB0C breakdown required to confirm the full claim."
        },
        {
          id: "c4",
          label: "D",
          sourceTag: "DATA FINDING \xB7 FASTEST ROW",
          text: "Blend H-60 achieved the shortest decomposition period of any film tested in the entire four-trial study.",
          isCorrect: false,
          highlights: [{ phrase: "shortest decomposition period", kind: "cyan" }],
          diagnostic: "Doesn\u2019t show that the same high-starch blend stalls at lower temperatures\u2014could just mean high starch is always fast."
        }
      ]
    },
    {
      id: "urban-songbirds",
      code: "VAULT-08",
      category: "SCIENTIFIC",
      mode: "WEAKEN",
      title: "Urban Songbird Pitch Adaptation",
      researcher: "Dr. S. Kowalski \xB7 Bioacoustics",
      hypothesis: "Migratory songbirds nesting in cities sing at a higher minimum pitch solely as an immediate, real-time reflex to avoid being drowned out by ongoing low-frequency traffic noise.",
      coreVariableSummary: "High Pitch \u219B Solely Real-Time Traffic Noise Reflex",
      variables: [
        {
          id: "v-core",
          label: "High Pitch \u2194 Ongoing Traffic Noise Only",
          isCore: true,
          hint: "To WEAKEN, show high pitch persists even without ongoing traffic noise."
        },
        {
          id: "v-diet",
          label: "Urban Insect Availability",
          isCore: false,
          hint: "Foraging ecology does not address why vocal pitch stays elevated."
        },
        {
          id: "v-nest",
          label: "Nesting Height on Buildings",
          isCore: false,
          hint: "Spatial habit, not the acoustic trigger of pitch."
        }
      ],
      excerpt: {
        source: "BIOACOUSTICS SUMMARY \xB7 SPRING MIGRATION",
        text: "Recordings across twelve metropolitan corridors show city-dwelling finches singing 400 Hz higher than rural conspecifics. Researchers debated whether birds adjust pitch on the fly whenever traffic roars, or retain permanently learned high-pitch songs.",
        highlights: [
          { phrase: "400 Hz higher", kind: "cyan" },
          { phrase: "adjust pitch on the fly", kind: "amber" }
        ]
      },
      cards: [
        {
          id: "c1",
          label: "A",
          sourceTag: "FIELD RESULT \xB7 RUSH HOUR",
          text: "Low-frequency engine rumble below 1,500 Hz peaks between 7:00 AM and 9:00 AM along major city avenues.",
          isCorrect: false,
          highlights: [{ phrase: "Low-frequency engine rumble", kind: "amber" }],
          diagnostic: "Measures traffic timing, not how birds actually control their song pitch."
        },
        {
          id: "c2",
          label: "B",
          sourceTag: "FIELD RESULT \xB7 QUIET RESERVES",
          text: "City-raised finches relocated to silent, traffic-free forest reserves continued singing at the same elevated minimum pitch for three consecutive seasons.",
          isCorrect: true,
          highlights: [
            { phrase: "traffic-free forest reserves", kind: "amber" },
            { phrase: "same elevated minimum pitch", kind: "cyan" }
          ],
          diagnostic: "Directly weakens the \u201Creal-time traffic reflex\u201D hypothesis: the high pitch persisted without any ongoing traffic noise."
        },
        {
          id: "c3",
          label: "C",
          sourceTag: "FIELD RESULT \xB7 RURAL BIRDS",
          text: "Rural finches in quiet valleys sang significantly lower notes than finches recorded beside downtown expressways.",
          isCorrect: false,
          highlights: [{ phrase: "significantly lower notes", kind: "cyan" }],
          diagnostic: "Repeats the baseline correlation and does not distinguish a real-time reflex from a learned song."
        },
        {
          id: "c4",
          label: "D",
          sourceTag: "FIELD RESULT \xB7 VOLUME",
          text: "Both urban and rural finches sang louder during dawn chorus hours than during midday foraging.",
          isCorrect: false,
          highlights: [{ phrase: "sang louder", kind: "amber" }],
          diagnostic: "Addresses volume by time of day rather than minimum pitch in response to traffic."
        }
      ]
    },
    {
      id: "library-lending",
      code: "VAULT-09",
      category: "QUANTITATIVE",
      mode: "SUPPORT",
      title: "Digital Lending & Print Circulation",
      researcher: "Dr. N. Brooks \xB7 Information Science",
      hypothesis: "Expanding public library e-book collections boosted overall community reading volume without eroding traditional print book checkouts.",
      coreVariableSummary: "E-Book Growth + Steady Print \u2192 Higher Total Volume",
      variables: [
        {
          id: "v-rooms",
          label: "Study Room Reservations",
          isCore: false,
          hint: "Facility usage does not measure book borrowing volume."
        },
        {
          id: "v-core",
          label: "E-Book Growth + Print Stability \u2192 Total Lending",
          isCore: true,
          hint: "Must confirm BOTH e-book growth AND non-declining print checkouts."
        },
        {
          id: "v-budget",
          label: "Annual Lighting Costs",
          isCore: false,
          hint: "Not part of the claim or data."
        }
      ],
      table: {
        title: "MUNICIPAL LIBRARY CIRCULATION LEDGER (THOUSANDS)",
        columns: ["Year", "E-Book Loans", "Print Loans", "Study Bookings"],
        rows: [
          ["2021", "140k", "510k", "18k"],
          ["2022", "205k", "515k", "21k"],
          ["2023", "275k", "522k", "24k"],
          ["2024", "330k", "528k", "29k"]
        ],
        highlightCols: [1, 2]
      },
      cards: [
        {
          id: "c1",
          label: "A",
          sourceTag: "DATA FINDING \xB7 STUDY ROOMS",
          text: "Study room bookings rose by 61% between 2021 and 2024, signaling renewed interest in in-person library spaces.",
          isCorrect: false,
          highlights: [{ phrase: "Study room bookings", kind: "amber" }],
          diagnostic: "Tracks study rooms rather than e-book and print circulation."
        },
        {
          id: "c2",
          label: "B",
          sourceTag: "DATA FINDING \xB7 E-BOOKS ONLY",
          text: "Digital e-book checkouts more than doubled from 140,000 in 2021 to 330,000 in 2024.",
          isCorrect: false,
          highlights: [{ phrase: "e-book checkouts more than doubled", kind: "cyan" }],
          diagnostic: "Only verifies half the claim\u2014leaves out whether traditional print checkouts eroded or held steady."
        },
        {
          id: "c3",
          label: "C",
          sourceTag: "DATA FINDING \xB7 DUAL GROWTH",
          text: "From 2021 to 2024, e-book loans grew by 190,000 while print loans simultaneously edged up from 510,000 to 528,000, lifting combined circulation by over 200,000.",
          isCorrect: true,
          highlights: [
            { phrase: "e-book loans grew", kind: "cyan" },
            { phrase: "print loans simultaneously edged up", kind: "cyan" },
            { phrase: "combined circulation", kind: "amber" }
          ],
          diagnostic: "Directly verifies both halves of the claim: surging e-book loans alongside resilient print checkouts."
        },
        {
          id: "c4",
          label: "D",
          sourceTag: "DATA FINDING \xB7 PRINT SHARE",
          text: "In 2024, traditional print loans still outnumbered digital e-book checkouts by nearly 200,000.",
          isCorrect: false,
          highlights: [{ phrase: "print loans still outnumbered", kind: "cyan" }],
          diagnostic: "A single-year snapshot; it does not show change over time as e-books expanded."
        }
      ]
    },
    {
      id: "limestone-pier",
      code: "VAULT-10",
      category: "LITERARY",
      mode: "SUPPORT",
      title: 'Erosion & Acceptance in "The Limestone Pier"',
      researcher: "Prof. C. Morales \xB7 Contemporary Poetry",
      hypothesis: "Rather than mourning the crumbling harbor pier as a tragic loss, the poem\u2019s speaker celebrates its erosion as a rightful return of human stonework to the sea.",
      coreVariableSummary: "Crumbling Pier \u2194 Celebrated Return to Sea",
      variables: [
        {
          id: "v-birds",
          label: "Coastal Gulls & Fog",
          isCore: false,
          hint: "Background seascape imagery, not the speaker\u2019s attitude toward erosion."
        },
        {
          id: "v-core",
          label: "Pier Erosion \u2192 Celebrated Return to Sea",
          isCore: true,
          hint: "Must show positive/welcoming tone toward the sea reclaiming the pier."
        },
        {
          id: "v-ships",
          label: "Historical Fishing Trade",
          isCore: false,
          hint: "Past economic context, not the speaker\u2019s emotional stance on decay."
        }
      ],
      excerpt: {
        source: 'FROM "THE LIMESTONE PIER" (STANZAS 1\u20134)',
        text: "Built a century ago from quarried coastal blocks, the old breakwater now leans into the Atlantic swell. Townspeople debate whether to pour fresh concrete, while the speaker walks the cracked stones at low tide.",
        highlights: [
          { phrase: "old breakwater now leans", kind: "cyan" },
          { phrase: "pour fresh concrete", kind: "amber" }
        ]
      },
      cards: [
        {
          id: "c1",
          label: "A",
          sourceTag: "QUOTE \xB7 STANZA 1",
          text: "\u201CGrey gulls wheel above the iron bollards where salt fog softens the distant bell buoy\u2019s chime.\u201D",
          isCorrect: false,
          highlights: [{ phrase: "iron bollards", kind: "amber" }],
          diagnostic: "Atmospheric coastal description that reveals nothing about how the speaker views erosion."
        },
        {
          id: "c2",
          label: "B",
          sourceTag: "QUOTE \xB7 STANZA 2",
          text: "\u201COnce, fifty trawlers unloaded silver herring along these slabs before the cannery shutters rusted shut.\u201D",
          isCorrect: false,
          highlights: [{ phrase: "fifty trawlers", kind: "amber" }],
          diagnostic: "Recalls past fishing commerce without showing celebration of the pier\u2019s return to the sea."
        },
        {
          id: "c3",
          label: "C",
          sourceTag: "QUOTE \xB7 STANZA 3",
          text: "\u201CEvery winter storm pries another limestone block loose, widening the gap between the pilings and the shore.\u201D",
          isCorrect: false,
          highlights: [{ phrase: "pries another limestone block loose", kind: "cyan" }],
          diagnostic: "Describes erosion neutrally, but lacks the celebratory stance claimed by the researcher."
        },
        {
          id: "c4",
          label: "D",
          sourceTag: "QUOTE \xB7 STANZA 4",
          text: "\u201CLet the tide unbuild our borrowed wall\u2014gladly I watch the sea take back its chalk and turn our straightness into singing reef.\u201D",
          isCorrect: true,
          highlights: [
            { phrase: "gladly I watch the sea take back", kind: "cyan" },
            { phrase: "singing reef", kind: "amber" }
          ],
          diagnostic: "Directly proves the speaker welcomes (\u201Cgladly\u201D) the sea reclaiming the stonework into a living reef."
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

  // src/audio.ts
  var TerminalAudio = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.72,
        muteStorageKey: "claim_vault_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async unlockAndStart() {
      this.audio.unlock();
      if (!this.bgmLoaded) {
        this.bgmLoaded = true;
        await this.audio.load({ bgm: "assets/audio/bgm_terminal.mp3" });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmStarted) {
        void this.unlockAndStart();
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getBus() {
      if (this.audio.isMuted()) return null;
      this.audio.unlock();
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state === "closed") return null;
      return { ctx, out };
    }
    playClick() {
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.055);
    }
    playPin() {
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const notes = [880, 1320];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + i * 0.055;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.22, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.14);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.16);
      });
    }
    playPinReject() {
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.linearRampToValueAtTime(195, now + 0.11);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.13);
    }
    playShred() {
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const duration = 0.24;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const env = Math.sin(i / sampleCount * Math.PI);
        const rip = 0.65 + 0.35 * Math.sin(i * 0.045);
        data[i] = (Math.random() * 2 - 1) * env * rip;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1800, now);
      filter.frequency.exponentialRampToValueAtTime(950, now + duration);
      filter.Q.value = 1.4;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + duration);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      noise.start(now);
      noise.stop(now + duration + 0.02);
      const hum = ctx.createOscillator();
      const humGain = ctx.createGain();
      hum.type = "sawtooth";
      hum.frequency.setValueAtTime(135, now);
      hum.frequency.exponentialRampToValueAtTime(95, now + duration);
      humGain.gain.setValueAtTime(0.07, now);
      humGain.gain.exponentialRampToValueAtTime(1e-3, now + duration);
      hum.connect(humGain);
      humGain.connect(out);
      hum.start(now);
      hum.stop(now + duration + 0.02);
    }
    playVerify() {
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const freqs = [523.25, 659.25, 783.99, 1046.5];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 3 ? "sine" : "triangle";
        const t = now + idx * 0.065;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(idx === 3 ? 0.18 : 0.22, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.42);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.45);
      });
    }
    playLockdown() {
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const t = now + i * 0.16;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(155 - i * 22, t);
        osc.frequency.linearRampToValueAtTime(118 - i * 18, t + 0.13);
        filter.type = "lowpass";
        filter.frequency.value = 540;
        gain.gain.setValueAtTime(0.24, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.14);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.15);
      }
    }
    playTick(urgent) {
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(urgent ? 1120 : 840, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.025);
      gain.gain.setValueAtTime(urgent ? 0.14 : 0.09, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.035);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.04);
    }
  };

  // src/canvasFx.ts
  var TerminalCanvasFx = class {
    canvas;
    ctx;
    bgImage;
    bgReady = false;
    width = 1280;
    height = 720;
    elapsed = 0;
    waves = [];
    strips = [];
    motes = [];
    lockdownFlash = 0;
    verifyFlash = 0;
    lowTimeIntensity = 0;
    // 0..1
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context");
      }
      this.ctx = ctx;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgReady = true;
      };
      this.bgImage.src = "assets/bg_desk.png";
      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 8e-3,
          vy: -4e-3 - Math.random() * 8e-3,
          size: 1 + Math.random() * 1.8,
          alpha: 0.12 + Math.random() * 0.2
        });
      }
      this.resize();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth || 1280;
      this.height = window.innerHeight || 720;
      this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    setLowTimeIntensity(value) {
      this.lowTimeIntensity = Math.max(0, Math.min(1, value));
    }
    spawnPinPulse(x, y) {
      this.waves.push({
        x,
        y,
        radius: 10,
        maxRadius: 190,
        alpha: 0.75,
        color: "34, 211, 238"
      });
    }
    spawnVerifyWave(x, y) {
      this.verifyFlash = 0.65;
      for (let i = 0; i < 3; i++) {
        this.waves.push({
          x,
          y,
          radius: 12 + i * 24,
          maxRadius: Math.max(this.width, this.height) * 0.72,
          alpha: 0.85 - i * 0.18,
          color: "16, 185, 129"
        });
      }
    }
    spawnLockdownFlash() {
      this.lockdownFlash = 0.9;
    }
    spawnShredStrips(rect) {
      const count = 16;
      const stripW = Math.max(6, rect.width / count);
      const colors = ["#f6f1e6", "#e8e0cf", "#dfd5c0"];
      for (let i = 0; i < count; i++) {
        const sx = rect.left + i * stripW + stripW * 0.5;
        const sy = rect.top + rect.height * 0.45 + (Math.random() - 0.5) * 20;
        this.strips.push({
          x: sx,
          y: sy,
          vx: (Math.random() - 0.5) * 90,
          vy: 85 + Math.random() * 140,
          w: Math.max(5, stripW * 0.72),
          h: 22 + Math.random() * 24,
          rot: (Math.random() - 0.5) * 0.5,
          vrot: (Math.random() - 0.5) * 4.2,
          life: 0,
          maxLife: 0.85 + Math.random() * 0.45,
          color: colors[i % colors.length]
        });
      }
    }
    step(dt) {
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      this.elapsed += clampedDt;
      if (this.lockdownFlash > 0) {
        this.lockdownFlash = Math.max(0, this.lockdownFlash - clampedDt * 1.4);
      }
      if (this.verifyFlash > 0) {
        this.verifyFlash = Math.max(0, this.verifyFlash - clampedDt * 1.2);
      }
      for (const m of this.motes) {
        m.x = (m.x + m.vx * clampedDt + 1) % 1;
        m.y = (m.y + m.vy * clampedDt + 1) % 1;
      }
      for (let i = this.waves.length - 1; i >= 0; i--) {
        const w = this.waves[i];
        w.radius += (w.maxRadius - w.radius) * Math.min(1, clampedDt * 4.5) + 120 * clampedDt;
        w.alpha -= clampedDt * 1.15;
        if (w.alpha <= 0.01 || w.radius >= w.maxRadius) {
          this.waves.splice(i, 1);
        }
      }
      for (let i = this.strips.length - 1; i >= 0; i--) {
        const s = this.strips[i];
        s.life += clampedDt;
        s.x += s.vx * clampedDt;
        s.y += s.vy * clampedDt;
        s.vy += 320 * clampedDt;
        s.rot += s.vrot * clampedDt;
        if (s.life >= s.maxLife) {
          this.strips.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.fillStyle = "#0c131d";
      ctx.fillRect(0, 0, w, h);
      if (this.bgReady) {
        const iw = this.bgImage.naturalWidth || 2048;
        const ih = this.bgImage.naturalHeight || 1024;
        const scale = Math.max(w / iw, h / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        ctx.save();
        ctx.globalAlpha = 0.52;
        ctx.drawImage(this.bgImage, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
        ctx.restore();
      }
      const scanY = this.elapsed * 34 % (h + 160) - 80;
      const scanGrad = ctx.createLinearGradient(0, scanY - 60, 0, scanY + 60);
      scanGrad.addColorStop(0, "rgba(34, 211, 238, 0)");
      scanGrad.addColorStop(0.5, "rgba(34, 211, 238, 0.045)");
      scanGrad.addColorStop(1, "rgba(34, 211, 238, 0)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 60, w, 120);
      ctx.fillStyle = "rgba(148, 226, 245, 0.35)";
      for (const m of this.motes) {
        ctx.globalAlpha = m.alpha;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const wave of this.waves) {
        ctx.save();
        ctx.strokeStyle = `rgba(${wave.color}, ${Math.max(0, wave.alpha).toFixed(3)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      for (const s of this.strips) {
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.fillStyle = s.color;
        ctx.fillRect(-s.w * 0.5, -s.h * 0.5, s.w, s.h);
        ctx.strokeStyle = "rgba(24, 32, 44, 0.25)";
        ctx.lineWidth = 1;
        ctx.strokeRect(-s.w * 0.5, -s.h * 0.5, s.w, s.h);
        ctx.restore();
      }
      if (this.lowTimeIntensity > 0) {
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 6.5);
        const edgeAlpha = this.lowTimeIntensity * (0.2 + 0.22 * pulse);
        const rad = ctx.createRadialGradient(
          w * 0.5,
          h * 0.5,
          Math.min(w, h) * 0.28,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.72
        );
        rad.addColorStop(0, "rgba(0,0,0,0)");
        rad.addColorStop(1, `rgba(180, 45, 35, ${edgeAlpha.toFixed(3)})`);
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, w, h);
      }
      if (this.verifyFlash > 0) {
        ctx.fillStyle = `rgba(16, 185, 129, ${(this.verifyFlash * 0.16).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
      if (this.lockdownFlash > 0) {
        ctx.fillStyle = `rgba(239, 68, 68, ${(this.lockdownFlash * 0.26).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
    }
  };

  // src/main.ts
  var MAX_TIME_PER_CASE = 60;
  var LOW_TIME_THRESHOLD = 15;
  var MAX_LIVES = 3;
  var RECORDS_KEY = "claim_vault_records_v1";
  var DEFAULT_RECORDS = {
    highScore: 0,
    bestAccuracy: 0,
    casesAudited: 0
  };
  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function renderHighlightedText(text, highlights, enabled) {
    let html = escapeHtml(text);
    if (!enabled || highlights.length === 0) return html;
    for (const span of highlights) {
      const escapedPhrase = escapeHtml(span.phrase);
      if (!escapedPhrase) continue;
      const regex = new RegExp(escapedPhrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      const cls = span.kind === "cyan" ? "hl-cyan" : "hl-amber";
      html = html.replace(regex, (match) => `<span class="${cls}">${match}</span>`);
    }
    return html;
  }
  var ClaimEvidenceVaultApp = class {
    audio = new TerminalAudio();
    fx;
    // Game state
    screen = "title";
    score = 0;
    lives = MAX_LIVES;
    streak = 0;
    caseIndex = 0;
    pinned = false;
    wrongChipIds = /* @__PURE__ */ new Set();
    shreddedIds = /* @__PURE__ */ new Set();
    timeLeft = MAX_TIME_PER_CASE;
    lastTickSecond = -1;
    overlay = "none";
    paused = false;
    caseMistakes = 0;
    totalShredded = 0;
    results = [];
    records = { ...DEFAULT_RECORDS };
    lastFrameTime = 0;
    rafId = 0;
    // DOM refs
    appEl;
    hudBarEl;
    deskGridEl;
    titleOverlayEl;
    feedbackOverlayEl;
    feedbackModalEl;
    feedbackStampEl;
    feedbackDiagEl;
    feedbackBreakdownEl;
    feedbackActionBtn;
    debriefOverlayEl;
    hudCaseEl;
    hudScoreEl;
    hudStreakEl;
    hudSealsEl;
    hudTimerEl;
    muteBtn;
    titleRecordsEl;
    controlHintEl;
    // Desk DOM refs
    modeBadgeEl;
    catTagEl;
    researcherEl;
    hypothesisEl;
    pinStatusTagEl;
    pinChipsEl;
    pinFeedbackEl;
    sourceTitleEl;
    sourceContentEl;
    scanPillEl;
    cardsGridEl;
    // Debrief refs
    debriefTitleEl;
    debriefSubEl;
    statScoreEl;
    statAccEl;
    statClearedEl;
    statShreddedEl;
    debriefLedgerEl;
    constructor() {
      const canvas = document.getElementById("fx-canvas");
      this.fx = new TerminalCanvasFx(canvas);
      this.appEl = this.mustGet("app");
      this.hudBarEl = this.mustGet("hud-bar");
      this.deskGridEl = this.mustGet("desk-grid");
      this.titleOverlayEl = this.mustGet("title-overlay");
      this.feedbackOverlayEl = this.mustGet("feedback-overlay");
      this.feedbackModalEl = this.mustGet("feedback-modal");
      this.feedbackStampEl = this.mustGet("feedback-stamp");
      this.feedbackDiagEl = this.mustGet("feedback-diagnostic");
      this.feedbackBreakdownEl = this.mustGet("feedback-breakdown");
      this.feedbackActionBtn = this.mustGet("btn-feedback-action");
      this.debriefOverlayEl = this.mustGet("debrief-overlay");
      this.hudCaseEl = this.mustGet("hud-case");
      this.hudScoreEl = this.mustGet("hud-score");
      this.hudStreakEl = this.mustGet("hud-streak");
      this.hudSealsEl = this.mustGet("hud-seals");
      this.hudTimerEl = this.mustGet("hud-timer");
      this.muteBtn = this.mustGet("btn-mute");
      this.titleRecordsEl = this.mustGet("title-records");
      this.controlHintEl = this.mustGet("control-hint");
      this.modeBadgeEl = this.mustGet("claim-mode-badge");
      this.catTagEl = this.mustGet("claim-cat-tag");
      this.researcherEl = this.mustGet("claim-researcher");
      this.hypothesisEl = this.mustGet("claim-hypothesis");
      this.pinStatusTagEl = this.mustGet("pin-status-tag");
      this.pinChipsEl = this.mustGet("pin-chips");
      this.pinFeedbackEl = this.mustGet("pin-feedback");
      this.sourceTitleEl = this.mustGet("source-title");
      this.sourceContentEl = this.mustGet("source-content");
      this.scanPillEl = this.mustGet("scan-pill");
      this.cardsGridEl = this.mustGet("cards-grid");
      this.debriefTitleEl = this.mustGet("debrief-title");
      this.debriefSubEl = this.mustGet("debrief-sub");
      this.statScoreEl = this.mustGet("stat-score");
      this.statAccEl = this.mustGet("stat-accuracy");
      this.statClearedEl = this.mustGet("stat-cleared");
      this.statShreddedEl = this.mustGet("stat-shredded");
      this.debriefLedgerEl = this.mustGet("debrief-ledger");
      this.setupEvents();
      this.updateControlCopy();
      this.syncMuteButton();
      void this.hydrateRecords();
      this.registerWindowHandle();
      this.lastFrameTime = performance.now();
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
    mustGet(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required element #${id}`);
      return el;
    }
    updateControlCopy() {
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      this.controlHintEl.textContent = isTouch ? "Tap variable chips & evidence cards to audit" : "Click chips & cards \xB7 Keys: 1\u20134 Lock In \xB7 Enter Continue \xB7 M Mute";
    }
    async hydrateRecords() {
      try {
        const saved = await loadState(RECORDS_KEY, DEFAULT_RECORDS);
        if (saved && typeof saved === "object") {
          this.records = {
            highScore: Number.isFinite(saved.highScore) ? saved.highScore : 0,
            bestAccuracy: Number.isFinite(saved.bestAccuracy) ? saved.bestAccuracy : 0,
            casesAudited: Number.isFinite(saved.casesAudited) ? saved.casesAudited : 0
          };
        }
      } catch {
        this.records = { ...DEFAULT_RECORDS };
      }
      this.renderTitleRecords();
    }
    renderTitleRecords() {
      if (this.records.highScore > 0) {
        this.titleRecordsEl.textContent = `VAULT RECORD: ${this.records.highScore} PTS \xB7 BEST ACCURACY: ${this.records.bestAccuracy}%`;
      } else {
        this.titleRecordsEl.textContent = "10 CASES \xB7 QUANTITATIVE TABLES & LITERARY EVIDENCE";
      }
    }
    setupEvents() {
      window.addEventListener("resize", () => this.fx.resize());
      const startBtn = this.mustGet("btn-start");
      startBtn.addEventListener("click", () => {
        void this.audio.unlockAndStart();
        this.audio.playClick();
        this.startNewShift();
      });
      const replayBtn = this.mustGet("btn-replay");
      replayBtn.addEventListener("click", () => {
        void this.audio.unlockAndStart();
        this.audio.playClick();
        this.startNewShift();
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.toggleMute();
        this.syncMuteButton();
      });
      this.feedbackActionBtn.addEventListener("click", () => {
        this.audio.playClick();
        this.handleFeedbackContinue();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          this.audio.toggleMute();
          this.syncMuteButton();
          return;
        }
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          void this.audio.unlockAndStart();
          this.audio.playClick();
          this.startNewShift();
          return;
        }
        if (this.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.playClick();
          this.startNewShift();
          return;
        }
        if (this.screen === "playing") {
          if (this.overlay !== "none" && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            this.audio.playClick();
            this.handleFeedbackContinue();
            return;
          }
          if (this.overlay === "none") {
            const idx = ["1", "2", "3", "4"].indexOf(e.key);
            if (idx >= 0) {
              const c = this.currentCase();
              const card = c.cards[idx];
              if (card && !this.shreddedIds.has(card.id)) {
                this.handleLockIn(card);
              }
            }
          }
        }
      });
    }
    syncMuteButton() {
      this.muteBtn.textContent = this.audio.isMuted() ? "AUDIO OFF" : "AUDIO ON";
    }
    currentCase() {
      return CASES[Math.min(this.caseIndex, CASES.length - 1)];
    }
    startNewShift() {
      this.screen = "playing";
      this.score = 0;
      this.lives = MAX_LIVES;
      this.streak = 0;
      this.caseIndex = 0;
      this.totalShredded = 0;
      this.results = [];
      this.overlay = "none";
      this.titleOverlayEl.classList.add("hidden");
      this.debriefOverlayEl.classList.add("hidden");
      this.feedbackOverlayEl.classList.add("hidden");
      this.hudBarEl.style.display = "flex";
      this.deskGridEl.classList.remove("hidden");
      this.loadCase(0);
    }
    loadCase(index) {
      this.caseIndex = index;
      this.pinned = false;
      this.wrongChipIds.clear();
      this.shreddedIds.clear();
      this.timeLeft = MAX_TIME_PER_CASE;
      this.lastTickSecond = -1;
      this.caseMistakes = 0;
      this.overlay = "none";
      this.appEl.classList.remove("low-time-fade");
      this.fx.setLowTimeIntensity(0);
      this.renderHud();
      this.renderCurrentCase();
    }
    renderHud() {
      const numStr = String(this.caseIndex + 1).padStart(2, "0");
      const totalStr = String(CASES.length).padStart(2, "0");
      this.hudCaseEl.textContent = `${numStr}/${totalStr}`;
      this.hudScoreEl.textContent = String(this.score);
      this.hudStreakEl.textContent = `${this.streak}x`;
      this.hudSealsEl.innerHTML = "";
      for (let i = 0; i < MAX_LIVES; i++) {
        const dot = document.createElement("span");
        dot.className = i < this.lives ? "seal-dot" : "seal-dot lost";
        this.hudSealsEl.appendChild(dot);
      }
      const secs = Math.max(0, Math.ceil(this.timeLeft));
      this.hudTimerEl.textContent = `${secs}s`;
      if (secs <= LOW_TIME_THRESHOLD && this.screen === "playing" && this.overlay === "none") {
        this.hudTimerEl.classList.add("low");
      } else {
        this.hudTimerEl.classList.remove("low");
      }
    }
    renderCurrentCase() {
      const item = this.currentCase();
      this.modeBadgeEl.textContent = item.mode === "SUPPORT" ? "GOAL: SUPPORT CLAIM" : "GOAL: WEAKEN CLAIM";
      this.modeBadgeEl.className = `mode-badge ${item.mode === "SUPPORT" ? "support" : "weaken"}`;
      this.catTagEl.textContent = `${item.code} \xB7 ${item.category}`;
      this.researcherEl.textContent = `${item.title} \u2014 ${item.researcher}`;
      this.hypothesisEl.textContent = item.hypothesis;
      this.pinStatusTagEl.textContent = this.pinned ? "LOCKED ON" : "UNPINNED";
      this.pinStatusTagEl.style.color = this.pinned ? "#34d399" : "#22d3ee";
      this.scanPillEl.textContent = this.pinned ? `SCAN ACTIVE \xB7 ${item.coreVariableSummary}` : "PIN VARIABLE TO ENABLE SCAN";
      this.scanPillEl.className = this.pinned ? "scan-pill active" : "scan-pill";
      this.pinChipsEl.innerHTML = "";
      for (const chip of item.variables) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "var-chip";
        if (!this.pinned && !this.wrongChipIds.has(chip.id)) {
          btn.classList.add("pulse-guide");
        }
        if (this.pinned && chip.isCore) {
          btn.classList.add("pinned");
        } else if (this.wrongChipIds.has(chip.id)) {
          btn.classList.add("wrong-chip");
        }
        btn.textContent = this.pinned && chip.isCore ? `PINNED: ${chip.label}` : chip.label;
        btn.disabled = this.pinned;
        btn.addEventListener("click", (ev) => this.handlePinClick(chip.id, ev));
        this.pinChipsEl.appendChild(btn);
      }
      if (!this.pinned && this.wrongChipIds.size === 0) {
        this.pinFeedbackEl.className = "pin-feedback";
        this.pinFeedbackEl.textContent = "Select the core relationship tested by the hypothesis to activate variable-match highlights.";
      }
      this.renderSourcePanel(item);
      this.renderEvidenceCards(item);
    }
    renderSourcePanel(item) {
      this.sourceContentEl.innerHTML = "";
      if (item.table) {
        this.sourceTitleEl.textContent = item.table.title;
        const table = document.createElement("table");
        table.className = "data-table";
        const thead = document.createElement("thead");
        const trHead = document.createElement("tr");
        item.table.columns.forEach((col, cIdx) => {
          const th = document.createElement("th");
          th.textContent = col;
          if (this.pinned && item.table.highlightCols.includes(cIdx)) {
            th.classList.add("col-hl");
          }
          trHead.appendChild(th);
        });
        thead.appendChild(trHead);
        table.appendChild(thead);
        const tbody = document.createElement("tbody");
        for (const row of item.table.rows) {
          const tr = document.createElement("tr");
          row.forEach((cell, cIdx) => {
            const td = document.createElement("td");
            td.textContent = cell;
            if (this.pinned && item.table.highlightCols.includes(cIdx)) {
              td.classList.add("col-hl");
            }
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        }
        table.appendChild(tbody);
        this.sourceContentEl.appendChild(table);
      } else if (item.excerpt) {
        this.sourceTitleEl.textContent = item.excerpt.source;
        const box = document.createElement("div");
        box.className = "excerpt-box";
        box.innerHTML = renderHighlightedText(
          item.excerpt.text,
          item.excerpt.highlights,
          this.pinned
        );
        this.sourceContentEl.appendChild(box);
      }
    }
    renderEvidenceCards(item) {
      this.cardsGridEl.innerHTML = "";
      for (const card of item.cards) {
        const cardEl = document.createElement("article");
        cardEl.className = "evidence-card";
        cardEl.dataset.cardId = card.id;
        if (this.shreddedIds.has(card.id)) {
          cardEl.classList.add("shredded");
          cardEl.innerHTML = `
          <div class="shredded-stamp">SHREDDED \xB7 ${card.label}</div>
          <div class="shredded-sub">Distractor eliminated (+25 audit bonus)</div>
        `;
          this.cardsGridEl.appendChild(cardEl);
          continue;
        }
        const top = document.createElement("div");
        top.className = "card-top";
        top.innerHTML = `
        <span class="card-letter">${card.label}</span>
        <span class="card-source-tag">${escapeHtml(card.sourceTag)}</span>
      `;
        const body = document.createElement("div");
        body.className = "card-body";
        body.innerHTML = renderHighlightedText(card.text, card.highlights, this.pinned);
        const actions = document.createElement("div");
        actions.className = "card-actions";
        const shredBtn = document.createElement("button");
        shredBtn.type = "button";
        shredBtn.className = "btn-shred";
        shredBtn.textContent = "SHRED";
        shredBtn.addEventListener("click", () => this.handleShred(card, cardEl));
        const lockBtn = document.createElement("button");
        lockBtn.type = "button";
        lockBtn.className = "btn-lock";
        lockBtn.textContent = "LOCK IN";
        lockBtn.addEventListener("click", () => this.handleLockIn(card));
        actions.appendChild(shredBtn);
        actions.appendChild(lockBtn);
        cardEl.appendChild(top);
        cardEl.appendChild(body);
        cardEl.appendChild(actions);
        this.cardsGridEl.appendChild(cardEl);
      }
    }
    handlePinClick(chipId, ev) {
      if (this.pinned || this.overlay !== "none") return;
      const item = this.currentCase();
      const chip = item.variables.find((v) => v.id === chipId);
      if (!chip) return;
      if (chip.isCore) {
        this.pinned = true;
        this.audio.playPin();
        this.fx.spawnPinPulse(ev.clientX || window.innerWidth * 0.25, ev.clientY || window.innerHeight * 0.35);
        this.pinFeedbackEl.className = "pin-feedback ok";
        this.pinFeedbackEl.textContent = `VARIABLE PINNED (+50): ${chip.hint}`;
        this.renderCurrentCase();
      } else {
        this.wrongChipIds.add(chip.id);
        this.audio.playPinReject();
        this.pinFeedbackEl.className = "pin-feedback warn";
        this.pinFeedbackEl.textContent = `Not the core variable \u2014 ${chip.hint}`;
        this.renderCurrentCase();
      }
    }
    handleShred(card, cardEl) {
      if (this.overlay !== "none" || this.shreddedIds.has(card.id)) return;
      const rect = cardEl.getBoundingClientRect();
      this.fx.spawnShredStrips(rect);
      this.audio.playShred();
      if (card.isCorrect) {
        this.triggerLockdown(
          `CRITICAL SHRED: Card ${card.label} was the direct evidence! ${card.diagnostic}`
        );
        return;
      }
      this.shreddedIds.add(card.id);
      this.totalShredded += 1;
      this.renderEvidenceCards(this.currentCase());
    }
    handleLockIn(card) {
      if (this.overlay !== "none") return;
      if (!card.isCorrect) {
        this.triggerLockdown(
          `VARIABLE MISMATCH (Card ${card.label}): ${card.diagnostic}`
        );
        return;
      }
      this.overlay = "verified";
      this.appEl.classList.remove("low-time-fade");
      this.fx.setLowTimeIntensity(0);
      this.audio.playVerify();
      this.fx.spawnVerifyWave(window.innerWidth * 0.5, window.innerHeight * 0.5);
      const basePts = 200;
      const pinPts = this.pinned ? 50 : 0;
      const shredPts = this.shreddedIds.size * 25;
      const timeBonus = Math.round(Math.max(0, this.timeLeft) * 2);
      this.streak += 1;
      const streakBonus = (this.streak - 1) * 35;
      const earned = basePts + pinPts + shredPts + timeBonus + streakBonus;
      this.score += earned;
      const item = this.currentCase();
      this.results.push({
        caseCode: item.code,
        title: item.title,
        mode: item.mode,
        category: item.category,
        mistakes: this.caseMistakes,
        shreddedCount: this.shreddedIds.size,
        timeUsed: Math.round(MAX_TIME_PER_CASE - this.timeLeft),
        pointsEarned: earned
      });
      this.renderHud();
      this.feedbackModalEl.className = "result-modal verified";
      this.feedbackStampEl.className = "stamp-badge verified";
      this.feedbackStampEl.textContent = "VERIFIED";
      this.feedbackDiagEl.textContent = card.diagnostic;
      const pills = [
        `+${basePts} PROOF`,
        pinPts > 0 ? `+${pinPts} PINNED` : null,
        shredPts > 0 ? `+${shredPts} SHRED` : null,
        `+${timeBonus} SPEED`,
        streakBonus > 0 ? `+${streakBonus} STREAK` : null
      ].filter(Boolean);
      this.feedbackBreakdownEl.innerHTML = pills.map((p) => `<span class="score-pill">${p}</span>`).join("");
      this.feedbackActionBtn.textContent = this.caseIndex + 1 < CASES.length ? "NEXT CASE" : "VIEW SHIFT DEBRIEF";
      this.feedbackOverlayEl.classList.remove("hidden");
    }
    triggerLockdown(reason) {
      this.overlay = "lockdown";
      this.caseMistakes += 1;
      this.lives = Math.max(0, this.lives - 1);
      this.streak = 0;
      this.appEl.classList.remove("low-time-fade");
      this.fx.setLowTimeIntensity(0);
      this.fx.spawnLockdownFlash();
      this.audio.playLockdown();
      this.renderHud();
      this.feedbackModalEl.className = "result-modal lockdown";
      this.feedbackStampEl.className = "stamp-badge lockdown";
      this.feedbackStampEl.textContent = "TERMINAL LOCKDOWN";
      this.feedbackDiagEl.textContent = reason;
      this.feedbackBreakdownEl.innerHTML = `<span class="score-pill" style="border-color:#ef4444;color:#fca5a5;">-1 INTEGRITY SEAL (${this.lives} LEFT)</span>`;
      this.feedbackActionBtn.textContent = this.lives > 0 ? "RESET & RETRY CLAIM" : "VIEW SHIFT DEBRIEF";
      this.feedbackOverlayEl.classList.remove("hidden");
    }
    handleFeedbackContinue() {
      this.feedbackOverlayEl.classList.add("hidden");
      if (this.overlay === "verified") {
        if (this.caseIndex + 1 < CASES.length) {
          this.loadCase(this.caseIndex + 1);
        } else {
          this.finishShift(true);
        }
        return;
      }
      if (this.overlay === "lockdown") {
        if (this.lives <= 0) {
          this.finishShift(false);
        } else {
          this.shreddedIds.clear();
          if (this.timeLeft <= 0) {
            this.timeLeft = MAX_TIME_PER_CASE;
            this.lastTickSecond = -1;
          }
          this.overlay = "none";
          this.renderHud();
          this.renderCurrentCase();
        }
      }
    }
    finishShift(completedAll) {
      this.screen = "gameover";
      this.overlay = "none";
      this.appEl.classList.remove("low-time-fade");
      this.fx.setLowTimeIntensity(0);
      this.deskGridEl.classList.add("hidden");
      this.hudBarEl.style.display = "none";
      const firstTryClean = this.results.filter((r) => r.mistakes === 0).length;
      const denom = Math.max(1, this.results.length + (completedAll ? 0 : 1));
      const accuracy = Math.round(firstTryClean / denom * 100);
      this.debriefTitleEl.textContent = completedAll ? "AUDIT SHIFT COMPLETE" : "TERMINAL LOCKED OUT";
      this.debriefSubEl.textContent = completedAll ? "All ten research claims verified with precision variable alignment." : "Integrity seals depleted before shift completion. Review your ledger and retry.";
      this.statScoreEl.textContent = String(this.score);
      this.statAccEl.textContent = `${accuracy}%`;
      this.statClearedEl.textContent = `${this.results.length}/${CASES.length}`;
      this.statShreddedEl.textContent = String(this.totalShredded);
      if (this.results.length === 0) {
        this.debriefLedgerEl.innerHTML = '<div class="ledger-row"><span>No cases verified this shift.</span><span>\u2014</span></div>';
      } else {
        this.debriefLedgerEl.innerHTML = this.results.map(
          (r) => `
          <div class="ledger-row">
            <span><strong>${r.caseCode}</strong> \xB7 ${escapeHtml(r.title)} (${r.mode})</span>
            <span style="color:${r.mistakes === 0 ? "#34d399" : "#fcd34d"};">
              ${r.mistakes === 0 ? "CLEAN" : `${r.mistakes} ERR`} \xB7 +${r.pointsEarned}
            </span>
          </div>`
        ).join("");
      }
      this.debriefOverlayEl.classList.remove("hidden");
      const nextRecords = {
        highScore: Math.max(this.records.highScore, this.score),
        bestAccuracy: Math.max(this.records.bestAccuracy, accuracy),
        casesAudited: this.records.casesAudited + this.results.length
      };
      this.records = nextRecords;
      this.renderTitleRecords();
      void saveState(RECORDS_KEY, nextRecords);
    }
    stepSimulation(dt) {
      this.fx.step(dt);
      if (this.screen === "playing" && this.overlay === "none" && !this.paused) {
        const prevSec = Math.ceil(this.timeLeft);
        this.timeLeft = Math.max(0, this.timeLeft - dt);
        const currSec = Math.ceil(this.timeLeft);
        if (this.timeLeft <= LOW_TIME_THRESHOLD && this.timeLeft > 0) {
          const intensity = 1 - this.timeLeft / LOW_TIME_THRESHOLD;
          this.fx.setLowTimeIntensity(0.35 + intensity * 0.65);
          this.appEl.classList.add("low-time-fade");
          if (currSec !== this.lastTickSecond && currSec <= LOW_TIME_THRESHOLD) {
            this.lastTickSecond = currSec;
            this.audio.playTick(currSec <= 5);
          }
        } else {
          this.fx.setLowTimeIntensity(0);
          this.appEl.classList.remove("low-time-fade");
        }
        if (currSec !== prevSec) {
          this.renderHud();
        }
        if (this.timeLeft <= 0) {
          this.triggerLockdown(
            "AUDIT CLOCK EXPIRED: The case timer ran out before evidence was locked in. Claim clock reset."
          );
        }
      }
    }
    loop(now) {
      const dt = Math.min(0.1, Math.max(0, (now - this.lastFrameTime) / 1e3));
      this.lastFrameTime = now;
      this.stepSimulation(dt);
      this.fx.render();
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.records.highScore,
        lives: this.lives,
        maxLives: MAX_LIVES,
        streak: this.streak,
        caseIndex: this.caseIndex,
        totalCases: CASES.length,
        pinned: this.pinned,
        timeLeft: Number(this.timeLeft.toFixed(2)),
        maxTime: MAX_TIME_PER_CASE,
        shreddedIds: Array.from(this.shreddedIds),
        overlay: this.overlay,
        paused: this.paused,
        muted: this.audio.isMuted(),
        player: { x: 0, y: 0 }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(Math.abs(seconds) / 0.05));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
          self.fx.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        }
      };
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    const boot = () => new ClaimEvidenceVaultApp();
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(boot);
    } else {
      boot();
    }
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvY2FzZXMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2NhbnZhc0Z4LnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENhc2VJdGVtIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDQVNFUzogQ2FzZUl0ZW1bXSA9IFtcbiAge1xuICAgIGlkOiAndXJiYW4tY2Fub3B5JyxcbiAgICBjb2RlOiAnVkFVTFQtMDEnLFxuICAgIGNhdGVnb3J5OiAnUVVBTlRJVEFUSVZFJyxcbiAgICBtb2RlOiAnU1VQUE9SVCcsXG4gICAgdGl0bGU6ICdVcmJhbiBUcmVlIENhbm9weSAmIFN1cmZhY2UgSGVhdCcsXG4gICAgcmVzZWFyY2hlcjogJ0RyLiBNLiBBbHZhcmV6IFx1MDBCNyBVcmJhbiBDbGltYXRvbG9neScsXG4gICAgaHlwb3RoZXNpczpcbiAgICAgICdJbmNyZWFzaW5nIHN0cmVldC1sZXZlbCB0cmVlIGNhbm9weSBkaXJlY3RseSBsb3dlcnMgcGVhayBzdW1tZXIgcGF2ZW1lbnQgdGVtcGVyYXR1cmVzIGFjcm9zcyBtZXRyb3BvbGl0YW4gZGlzdHJpY3RzLCBpbmRlcGVuZGVudCBvZiBhbm51YWwgcmFpbmZhbGwuJyxcbiAgICBjb3JlVmFyaWFibGVTdW1tYXJ5OiAnVHJlZSBDYW5vcHkgJSBcdTIxOTQgUGVhayBQYXZlbWVudCBUZW1wJyxcbiAgICB2YXJpYWJsZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2LWNvcmUnLFxuICAgICAgICBsYWJlbDogJ1RyZWUgQ2Fub3B5ICUgXHUyMTkyIFBlYWsgUGF2ZW1lbnQgVGVtcCcsXG4gICAgICAgIGlzQ29yZTogdHJ1ZSxcbiAgICAgICAgaGludDogJ0NvcmUgY2F1c2FsIHJlbGF0aW9uc2hpcCB0ZXN0ZWQgYnkgdGhlIGh5cG90aGVzaXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndi1yYWluJyxcbiAgICAgICAgbGFiZWw6ICdBbm51YWwgUmFpbmZhbGwgVG90YWxzJyxcbiAgICAgICAgaXNDb3JlOiBmYWxzZSxcbiAgICAgICAgaGludDogJ1BlcmlwaGVyYWwgY29udHJvbCB2YXJpYWJsZSBcdTIwMTQgdGhlIGNsYWltIHNheXMgY29vbGluZyB3b3JrcyBpbmRlcGVuZGVudCBvZiByYWluZmFsbC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2LXBvcCcsXG4gICAgICAgIGxhYmVsOiAnRGlzdHJpY3QgQnVpbGRpbmcgRGVuc2l0eScsXG4gICAgICAgIGlzQ29yZTogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdOb3QgcGFydCBvZiB0aGUgcmVzZWFyY2hlclx1MjAxOXMgY29yZSBjbGFpbS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHRhYmxlOiB7XG4gICAgICB0aXRsZTogJ01FVFJPIERJU1RSSUNUIFNVTU1FUiBUSEVSTUFMIEFVRElUIChKVUxZKScsXG4gICAgICBjb2x1bW5zOiBbJ0Rpc3RyaWN0JywgJ1RyZWUgQ2Fub3B5JywgJ1BlYWsgUGF2ZW1lbnQnLCAnQW5udWFsIFJhaW4nXSxcbiAgICAgIHJvd3M6IFtcbiAgICAgICAgWydOb3J0aGdhdGUnLCAnMTIlJywgJzU0LjJcdTAwQjBDJywgJzg5MCBtbSddLFxuICAgICAgICBbJ0NlZGFyYnJvb2snLCAnMzglJywgJzQxLjZcdTAwQjBDJywgJzg4NSBtbSddLFxuICAgICAgICBbJ0hhcmJvcnZpZXcnLCAnMTQlJywgJzUzLjFcdTAwQjBDJywgJzEsMTIwIG1tJ10sXG4gICAgICAgIFsnT2FrcmlkZ2UnLCAnNDElJywgJzM5LjhcdTAwQjBDJywgJzg2MCBtbSddLFxuICAgICAgXSxcbiAgICAgIGhpZ2hsaWdodENvbHM6IFsxLCAyXSxcbiAgICB9LFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzEnLFxuICAgICAgICBsYWJlbDogJ0EnLFxuICAgICAgICBzb3VyY2VUYWc6ICdEQVRBIEZJTkRJTkcgXHUwMEI3IFJBSU5GQUxMJyxcbiAgICAgICAgdGV4dDogJ0hhcmJvcnZpZXcgcmVjZWl2ZXMgMjYwIG1tIG1vcmUgYW5udWFsIHJhaW5mYWxsIHRoYW4gT2FrcmlkZ2UsIG1ha2luZyBpdCB0aGUgd2V0dGVzdCBkaXN0cmljdCBpbiB0aGUgcmVnaW9uYWwgc3VydmV5LicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpZ2hsaWdodHM6IFt7IHBocmFzZTogJ2FubnVhbCByYWluZmFsbCcsIGtpbmQ6ICdhbWJlcicgfV0sXG4gICAgICAgIGRpYWdub3N0aWM6XG4gICAgICAgICAgJ0FjY3VyYXRlIHRvIHRoZSB0YWJsZSwgYnV0IGl0IG9ubHkgY29tcGFyZXMgcmFpbmZhbGwgdG90YWxzIHdpdGhvdXQgbGlua2luZyB0cmVlIGNhbm9weSB0byBwYXZlbWVudCB0ZW1wZXJhdHVyZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMicsXG4gICAgICAgIGxhYmVsOiAnQicsXG4gICAgICAgIHNvdXJjZVRhZzogJ0RBVEEgRklORElORyBcdTAwQjcgQ0FOT1BZIFZTLiBURU1QJyxcbiAgICAgICAgdGV4dDogJ0NlZGFyYnJvb2sgYW5kIE9ha3JpZGdlIG1haW50YWluIG5lYXJseSB0cmlwbGUgdGhlIHRyZWUgY2Fub3B5IG9mIE5vcnRoZ2F0ZSAoMzhcdTIwMTM0MSUgdnMuIDEyJSkgYW5kIHJlY29yZCBwZWFrIHBhdmVtZW50IHRlbXBlcmF0dXJlcyAxMi42XHUwMEIwQyB0byAxNC40XHUwMEIwQyBjb29sZXIgZGVzcGl0ZSBzaW1pbGFyIHJhaW5mYWxsLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW1xuICAgICAgICAgIHsgcGhyYXNlOiAndHJlZSBjYW5vcHknLCBraW5kOiAnY3lhbicgfSxcbiAgICAgICAgICB7IHBocmFzZTogJ3BlYWsgcGF2ZW1lbnQgdGVtcGVyYXR1cmVzJywga2luZDogJ2N5YW4nIH0sXG4gICAgICAgICAgeyBwaHJhc2U6ICdkZXNwaXRlIHNpbWlsYXIgcmFpbmZhbGwnLCBraW5kOiAnYW1iZXInIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGRpYWdub3N0aWM6XG4gICAgICAgICAgJ0RpcmVjdGx5IGxpbmtzIGhpZ2hlciB0cmVlIGNhbm9weSB0byBkcmFtYXRpY2FsbHkgbG93ZXIgcGVhayBwYXZlbWVudCB0ZW1wZXJhdHVyZXMgd2hpbGUgaG9sZGluZyByYWluZmFsbCBuZWFybHkgY29uc3RhbnQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzMnLFxuICAgICAgICBsYWJlbDogJ0MnLFxuICAgICAgICBzb3VyY2VUYWc6ICdEQVRBIEZJTkRJTkcgXHUwMEI3IEVYVFJFTUVTJyxcbiAgICAgICAgdGV4dDogJ0V2ZXJ5IHN1cnZleWVkIGRpc3RyaWN0IHJlY29yZGVkIHBlYWsgSnVseSBwYXZlbWVudCB0ZW1wZXJhdHVyZXMgYWJvdmUgMzlcdTAwQjBDLCBjb25maXJtaW5nIHNldmVyZSB1cmJhbiBoZWF0IGFjcm9zcyB0aGUgcmVnaW9uLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpZ2hsaWdodHM6IFt7IHBocmFzZTogJ3BlYWsgSnVseSBwYXZlbWVudCB0ZW1wZXJhdHVyZXMnLCBraW5kOiAnY3lhbicgfV0sXG4gICAgICAgIGRpYWdub3N0aWM6XG4gICAgICAgICAgJ1RydWUgc3VtbWFyeSBvZiByZWdpb25hbCBoZWF0LCBidXQgaXQgbmV2ZXIgY29ubmVjdHMgdGVtcGVyYXR1cmUgZGlmZmVyZW5jZXMgdG8gdHJlZSBjYW5vcHkgY292ZXJhZ2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzQnLFxuICAgICAgICBsYWJlbDogJ0QnLFxuICAgICAgICBzb3VyY2VUYWc6ICdEQVRBIEZJTkRJTkcgXHUwMEI3IE5PUlRIR0FURScsXG4gICAgICAgIHRleHQ6ICdOb3J0aGdhdGUgYW5kIEhhcmJvcnZpZXcgaGF2ZSBhbG1vc3QgaWRlbnRpY2FsIGNhbm9weSBwZXJjZW50YWdlcyAoMTIlIGFuZCAxNCUpIGV2ZW4gdGhvdWdoIHRoZWlyIHJhaW5mYWxsIGRpZmZlcnMgYnkgMjMwIG1tLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpZ2hsaWdodHM6IFtcbiAgICAgICAgICB7IHBocmFzZTogJ2Nhbm9weSBwZXJjZW50YWdlcycsIGtpbmQ6ICdjeWFuJyB9LFxuICAgICAgICAgIHsgcGhyYXNlOiAncmFpbmZhbGwgZGlmZmVycycsIGtpbmQ6ICdhbWJlcicgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnQ29tcGFyZXMgdHdvIGxvdy1jYW5vcHkgZGlzdHJpY3RzIG9uIHJhaW5mYWxsLCBidXQgb21pdHMgdGhlIHRlbXBlcmF0dXJlIGRyb3AgbmVlZGVkIHRvIHByb3ZlIGNhbm9weSBjYXVzZXMgY29vbGluZy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnbGFzcy1jb25zZXJ2YXRvcnknLFxuICAgIGNvZGU6ICdWQVVMVC0wMicsXG4gICAgY2F0ZWdvcnk6ICdMSVRFUkFSWScsXG4gICAgbW9kZTogJ1NVUFBPUlQnLFxuICAgIHRpdGxlOiAnUXVpZXQgRGVmaWFuY2UgaW4gXCJUaGUgR2xhc3MgQ29uc2VydmF0b3J5XCInLFxuICAgIHJlc2VhcmNoZXI6ICdQcm9mLiBILiBTYXRvIFx1MDBCNyBMaXRlcmFyeSBBbmFseXNpcycsXG4gICAgaHlwb3RoZXNpczpcbiAgICAgICdJbiB0aGUgbm92ZWwsIEVsZWFub3JcdTIwMTlzIHJlZnVzYWwgdG8gdHJpbSB0aGUgd2lsZCBpdnkgYWxvbmcgdGhlIGdyZWVuaG91c2UgcmFmdGVycyBzeW1ib2xpemVzIGhlciBxdWlldCByZXNpc3RhbmNlIHRvIGhlciB1bmNsZVx1MjAxOXMgcmlnaWQgaG91c2Vob2xkIGNvbnRyb2wuJyxcbiAgICBjb3JlVmFyaWFibGVTdW1tYXJ5OiAnVW50cmltbWVkIEl2eSBcdTIxOTQgUmVzaXN0YW5jZSB0byBVbmNsZVx1MjAxOXMgQ29udHJvbCcsXG4gICAgdmFyaWFibGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndi1hcmNoJyxcbiAgICAgICAgbGFiZWw6ICdDb25zZXJ2YXRvcnkgQXJjaGl0ZWN0dXJlJyxcbiAgICAgICAgaXNDb3JlOiBmYWxzZSxcbiAgICAgICAgaGludDogJ1NldHRpbmcgZGV0YWlsIFx1MjAxNCBkb2VzIG5vdCBjYXB0dXJlIEVsZWFub3JcdTIwMTlzIG1vdGl2ZSBvciByZXNpc3RhbmNlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3YtY29yZScsXG4gICAgICAgIGxhYmVsOiAnVW50cmltbWVkIEl2eSBcdTIxOTIgUmVzaXN0YW5jZSB0byBDb250cm9sJyxcbiAgICAgICAgaXNDb3JlOiB0cnVlLFxuICAgICAgICBoaW50OiAnQ29yZSBzeW1ib2xpYyBsaW5rIGJldHdlZW4gRWxlYW5vclx1MjAxOXMgYWN0aW9uIGFuZCBoZXIgZGVmaWFuY2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndi1zZWFzb24nLFxuICAgICAgICBsYWJlbDogJ0F1dHVtbiBXZWF0aGVyIFNoaWZ0cycsXG4gICAgICAgIGlzQ29yZTogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdBdG1vc3BoZXJpYyBiYWNrZ3JvdW5kLCBub3QgdGhlIHN5bWJvbGljIGNvbmZsaWN0LicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZXhjZXJwdDoge1xuICAgICAgc291cmNlOiAnRlJPTSBcIlRIRSBHTEFTUyBDT05TRVJWQVRPUllcIiAoQ0guIDQpJyxcbiAgICAgIHRleHQ6ICdVbmNsZSBBcnRodXIgZ292ZXJuZWQgdGhlIGVzdGF0ZSBieSBsZWRnZXIgYW5kIHBsdW1iIGxpbmVcdTIwMTRldmVyeSBoZWRnZSBzcXVhcmVkLCBldmVyeSBtZWFsIHJ1bmcgdG8gdGhlIG1pbnV0ZS4gT25seSB1bmRlciB0aGUgbWlzdHkgZ2xhc3Mgcm9vZiBkaWQgRWxlYW5vciBrZWVwIGhlciBvd24gY291bnNlbCwgdGVuZGluZyB0aGUgZmVybnMgd2hpbGUgbGV0dGluZyB0aGUgZGFyayBpdnkgY2xpbWIgdW5jaGVja2VkLicsXG4gICAgICBoaWdobGlnaHRzOiBbXG4gICAgICAgIHsgcGhyYXNlOiAnZ292ZXJuZWQgdGhlIGVzdGF0ZSBieSBsZWRnZXInLCBraW5kOiAnYW1iZXInIH0sXG4gICAgICAgIHsgcGhyYXNlOiAnZGFyayBpdnkgY2xpbWIgdW5jaGVja2VkJywga2luZDogJ2N5YW4nIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgY2FyZHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMScsXG4gICAgICAgIGxhYmVsOiAnQScsXG4gICAgICAgIHNvdXJjZVRhZzogJ1FVT1RFIFx1MDBCNyBDSC4gNCwgUC4gNjInLFxuICAgICAgICB0ZXh0OiAnXHUyMDFDVGhlIGlyb24gcmlicyBvZiB0aGUgY29uc2VydmF0b3J5IGNhdWdodCB0aGUgcGFsZSBPY3RvYmVyIHN1biwgY2FzdGluZyBhIGxhdHRpY2Ugb2YgYW1iZXIgbGlnaHQgYWNyb3NzIHRoZSBkYW1wIGZsYWdzdG9uZXMuXHUyMDFEJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAnY29uc2VydmF0b3J5Jywga2luZDogJ2FtYmVyJyB9XSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnVml2aWQgaW1hZ2VyeSBvZiB0aGUgc2V0dGluZywgYnV0IGl0IG1lbnRpb25zIG5laXRoZXIgdGhlIGl2eSBub3IgRWxlYW5vclx1MjAxOXMgZGVmaWFuY2UgdG93YXJkIGhlciB1bmNsZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMicsXG4gICAgICAgIGxhYmVsOiAnQicsXG4gICAgICAgIHNvdXJjZVRhZzogJ1FVT1RFIFx1MDBCNyBDSC4gNCwgUC4gNjUnLFxuICAgICAgICB0ZXh0OiAnXHUyMDFDVW5jbGUgQXJ0aHVyIGNoZWNrZWQgaGlzIHBvY2tldCB3YXRjaCB0d2ljZSBiZWZvcmUgZGlubmVyLCBmcm93bmluZyB3aGVuZXZlciB0aGUgc291cCBhcnJpdmVkIHRoaXJ0eSBzZWNvbmRzIGJlaGluZCB0aGUgcGFybG9yIGNoaW1lLlx1MjAxRCcsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpZ2hsaWdodHM6IFt7IHBocmFzZTogJ1VuY2xlIEFydGh1cicsIGtpbmQ6ICdhbWJlcicgfV0sXG4gICAgICAgIGRpYWdub3N0aWM6XG4gICAgICAgICAgJ0VzdGFibGlzaGVzIFVuY2xlIEFydGh1clx1MjAxOXMgc3RyaWN0bmVzcywgeWV0IGZhaWxzIHRvIHNob3cgRWxlYW5vciByZXNpc3RpbmcgaGltIHRocm91Z2ggdGhlIGl2eS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMycsXG4gICAgICAgIGxhYmVsOiAnQycsXG4gICAgICAgIHNvdXJjZVRhZzogJ1FVT1RFIFx1MDBCNyBDSC4gNCwgUC4gNjgnLFxuICAgICAgICB0ZXh0OiAnXHUyMDFDRWFjaCB0aW1lIEFydGh1ciBvcmRlcmVkIHRoZSBzaGVhcnMgYnJvdWdodCBvdXQsIEVsZWFub3IgaGlkIHRoZSBsYWRkZXI7IHNoZSB3YW50ZWQgYXQgbGVhc3Qgb25lIGxpdmluZyB0aGluZyBiZW5lYXRoIGhpcyByb29mIHRoYXQgcmVmdXNlZCB0byBncm93IGluIHN0cmFpZ2h0IGxpbmVzLlx1MjAxRCcsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW1xuICAgICAgICAgIHsgcGhyYXNlOiAnb3JkZXJlZCB0aGUgc2hlYXJzJywga2luZDogJ2FtYmVyJyB9LFxuICAgICAgICAgIHsgcGhyYXNlOiAnaGlkIHRoZSBsYWRkZXInLCBraW5kOiAnY3lhbicgfSxcbiAgICAgICAgICB7IHBocmFzZTogJ3JlZnVzZWQgdG8gZ3JvdyBpbiBzdHJhaWdodCBsaW5lcycsIGtpbmQ6ICdjeWFuJyB9LFxuICAgICAgICBdLFxuICAgICAgICBkaWFnbm9zdGljOlxuICAgICAgICAgICdEaXJlY3RseSBwcm92ZXMgRWxlYW5vciBkZWxpYmVyYXRlbHkgbGVhdmVzIHRoZSBpdnkgdW50cmltbWVkIGFzIGEgcXVpZXQgYWN0IG9mIGRlZmlhbmNlIGFnYWluc3QgaGVyIHVuY2xlXHUyMDE5cyByaWdpZCBvcmRlci4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNCcsXG4gICAgICAgIGxhYmVsOiAnRCcsXG4gICAgICAgIHNvdXJjZVRhZzogJ1FVT1RFIFx1MDBCNyBDSC4gNCwgUC4gNzEnLFxuICAgICAgICB0ZXh0OiAnXHUyMDFDRWxlYW5vciBrbmV3IHRoZSBMYXRpbiBuYW1lcyBvZiBmb3J0eSB2YXJpZXRpZXMgb2YgZmVybiwgaGF2aW5nIG1lbW9yaXplZCBoZXIgbW90aGVyXHUyMDE5cyBwcmVzc2VkIGJvdGFuaWNhbCBub3RlYm9va3MgYXMgYSBjaGlsZC5cdTIwMUQnLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaWdobGlnaHRzOiBbeyBwaHJhc2U6ICdib3RhbmljYWwgbm90ZWJvb2tzJywga2luZDogJ2FtYmVyJyB9XSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnU2hvd3MgRWxlYW5vclx1MjAxOXMgYm90YW5pY2FsIGtub3dsZWRnZSwgbm90IGhlciBzeW1ib2xpYyByZXNpc3RhbmNlIHZpYSB0aGUgdW50cmltbWVkIGl2eS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwb2xsaW5hdG9yLXlpZWxkJyxcbiAgICBjb2RlOiAnVkFVTFQtMDMnLFxuICAgIGNhdGVnb3J5OiAnUVVBTlRJVEFUSVZFJyxcbiAgICBtb2RlOiAnV0VBS0VOJyxcbiAgICB0aXRsZTogJ1dpbGRmbG93ZXIgQm9yZGVycyAmIENyb3AgWWllbGQnLFxuICAgIHJlc2VhcmNoZXI6ICdEci4gUi4gT2thZm9yIFx1MDBCNyBBZ3JvZWNvbG9neScsXG4gICAgaHlwb3RoZXNpczpcbiAgICAgICdXaWRlbmluZyBuYXRpdmUgd2lsZGZsb3dlciBib3JkZXIgc3RyaXBzIGFyb3VuZCBiZXJyeSBmaWVsZHMgY29uc2lzdGVudGx5IHByb2R1Y2VzIHByb3BvcnRpb25hbCBpbmNyZWFzZXMgaW4gdG90YWwgaGFydmVzdCB5aWVsZC4nLFxuICAgIGNvcmVWYXJpYWJsZVN1bW1hcnk6ICdXaWRlciBCb3JkZXIgU3RyaXAgXHUyMTlCIEhpZ2hlciBIYXJ2ZXN0IFlpZWxkJyxcbiAgICB2YXJpYWJsZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2LWJlZXMnLFxuICAgICAgICBsYWJlbDogJ0JlZSBTcGVjaWVzIFJpY2huZXNzIEFsb25lJyxcbiAgICAgICAgaXNDb3JlOiBmYWxzZSxcbiAgICAgICAgaGludDogJ1RoZSBjbGFpbSBpcyBzcGVjaWZpY2FsbHkgYWJvdXQgdG90YWwgaGFydmVzdCB5aWVsZCwgbm90IGp1c3QgYmVlIGNvdW50cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2LWNvcmUnLFxuICAgICAgICBsYWJlbDogJ1N0cmlwIFdpZHRoIFx1MjE5MiBQcm9wb3J0aW9uYWwgSGFydmVzdCBZaWVsZCcsXG4gICAgICAgIGlzQ29yZTogdHJ1ZSxcbiAgICAgICAgaGludDogJ1RvIFdFQUtFTiwgZmluZCB3aGVyZSB3aWRlciBzdHJpcHMgZmFpbCB0byBpbmNyZWFzZSBoYXJ2ZXN0IHlpZWxkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Ytc29pbCcsXG4gICAgICAgIGxhYmVsOiAnU29pbCBwSCBDYWxpYnJhdGlvbicsXG4gICAgICAgIGlzQ29yZTogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdOb3QgbWVhc3VyZWQgaW4gdGhlIGNsYWltXHUyMDE5cyBjYXVzYWwgbGluay4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHRhYmxlOiB7XG4gICAgICB0aXRsZTogJ0JFUlJZIEZBUk0gQk9SREVSIFRSSUFMICg0IEVRVUFMLUFDUkVBR0UgUExPVFMpJyxcbiAgICAgIGNvbHVtbnM6IFsnUGxvdCcsICdXaWxkZmxvd2VyIFN0cmlwJywgJ0JlZSBTcGVjaWVzJywgJ0hhcnZlc3QgWWllbGQnXSxcbiAgICAgIHJvd3M6IFtcbiAgICAgICAgWydQbG90IEEnLCAnMCBtIChDb250cm9sKScsICc2JywgJzQuMSB0b25zJ10sXG4gICAgICAgIFsnUGxvdCBCJywgJzMgbSB3aWRlJywgJzEzJywgJzQuOSB0b25zJ10sXG4gICAgICAgIFsnUGxvdCBDJywgJzYgbSB3aWRlJywgJzE5JywgJzUuNiB0b25zJ10sXG4gICAgICAgIFsnUGxvdCBEJywgJzEyIG0gd2lkZScsICcyMicsICc0LjcgdG9ucyddLFxuICAgICAgXSxcbiAgICAgIGhpZ2hsaWdodENvbHM6IFsxLCAzXSxcbiAgICB9LFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzEnLFxuICAgICAgICBsYWJlbDogJ0EnLFxuICAgICAgICBzb3VyY2VUYWc6ICdEQVRBIEZJTkRJTkcgXHUwMEI3IFBMT1QgQycsXG4gICAgICAgIHRleHQ6ICdQbG90IEMsIGJvcmRlcmVkIGJ5IGEgNi1tZXRlciB3aWxkZmxvd2VyIHN0cmlwLCBwcm9kdWNlZCAxLjUgdG9ucyBtb3JlIGJlcnJpZXMgdGhhbiB0aGUgY29udHJvbCBwbG90IHdpdGggbm8gYm9yZGVyLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpZ2hsaWdodHM6IFtcbiAgICAgICAgICB7IHBocmFzZTogJzYtbWV0ZXIgd2lsZGZsb3dlciBzdHJpcCcsIGtpbmQ6ICdjeWFuJyB9LFxuICAgICAgICAgIHsgcGhyYXNlOiAnMS41IHRvbnMgbW9yZSBiZXJyaWVzJywga2luZDogJ2N5YW4nIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGRpYWdub3N0aWM6XG4gICAgICAgICAgJ1RoaXMgYWN0dWFsbHkgU1VQUE9SVFMgdGhlIGh5cG90aGVzaXMgaW5zdGVhZCBvZiBXRUFLRU5JTkcgaXRcdTIwMTR3YXRjaCB0aGUgYXVkaXQgZGlyZWN0aXZlIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyJyxcbiAgICAgICAgbGFiZWw6ICdCJyxcbiAgICAgICAgc291cmNlVGFnOiAnREFUQSBGSU5ESU5HIFx1MDBCNyBCRUUgQ09VTlQnLFxuICAgICAgICB0ZXh0OiAnTmF0aXZlIGJlZSBzcGVjaWVzIHJpY2huZXNzIGluY3JlYXNlZCBzdGVhZGlseSBhdCBldmVyeSBzdGVwLCBjbGltYmluZyBmcm9tIDYgc3BlY2llcyBpbiBQbG90IEEgdG8gMjIgc3BlY2llcyBpbiBQbG90IEQuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAnTmF0aXZlIGJlZSBzcGVjaWVzJywga2luZDogJ2FtYmVyJyB9XSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnVHJhY2tzIGJlZSBkaXZlcnNpdHkgcmF0aGVyIHRoYW4gaGFydmVzdCB5aWVsZCwgYW5kIHNob3dzIGEgY29uc2lzdGVudCByaXNlIHJhdGhlciB0aGFuIGEgY291bnRlcmV4YW1wbGUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzMnLFxuICAgICAgICBsYWJlbDogJ0MnLFxuICAgICAgICBzb3VyY2VUYWc6ICdEQVRBIEZJTkRJTkcgXHUwMEI3IFBMT1QgRCBEUk9QJyxcbiAgICAgICAgdGV4dDogJ0RvdWJsaW5nIHRoZSB3aWxkZmxvd2VyIHN0cmlwIGZyb20gNiBtIGluIFBsb3QgQyB0byAxMiBtIGluIFBsb3QgRCBjYXVzZWQgdG90YWwgaGFydmVzdCB5aWVsZCB0byBkcm9wIGZyb20gNS42IHRvbnMgZG93biB0byA0LjcgdG9ucy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGhpZ2hsaWdodHM6IFtcbiAgICAgICAgICB7IHBocmFzZTogJ0RvdWJsaW5nIHRoZSB3aWxkZmxvd2VyIHN0cmlwJywga2luZDogJ2N5YW4nIH0sXG4gICAgICAgICAgeyBwaHJhc2U6ICdoYXJ2ZXN0IHlpZWxkIHRvIGRyb3AnLCBraW5kOiAnY3lhbicgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnRGlyZWN0bHkgcmVmdXRlcyB0aGUgY2xhaW0gb2YgY29uc2lzdGVudCBwcm9wb3J0aW9uYWwgeWllbGQgZ2FpbnM6IHRoZSB3aWRlc3Qgc3RyaXAgKDEyIG0pIHlpZWxkZWQgbGVzcyB0aGFuIHRoZSA2IG0gc3RyaXAuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzQnLFxuICAgICAgICBsYWJlbDogJ0QnLFxuICAgICAgICBzb3VyY2VUYWc6ICdEQVRBIEZJTkRJTkcgXHUwMEI3IENPTlRST0wnLFxuICAgICAgICB0ZXh0OiAnUGxvdCBBIGhhZCB0aGUgc21hbGxlc3QgYmVlIHBvcHVsYXRpb24gYW5kIHRoZSBsb3dlc3Qgb3ZlcmFsbCBoYXJ2ZXN0IHlpZWxkIG9mIGFsbCBmb3VyIGV4cGVyaW1lbnRhbCBmaWVsZHMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAnbG93ZXN0IG92ZXJhbGwgaGFydmVzdCB5aWVsZCcsIGtpbmQ6ICdjeWFuJyB9XSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnQ29uc2lzdGVudCB3aXRoIHRoZSBoeXBvdGhlc2lzIHJhdGhlciB0aGFuIHVuZGVybWluaW5nIGl0LicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZlbnQtc2hyaW1wJyxcbiAgICBjb2RlOiAnVkFVTFQtMDQnLFxuICAgIGNhdGVnb3J5OiAnU0NJRU5USUZJQycsXG4gICAgbW9kZTogJ1NVUFBPUlQnLFxuICAgIHRpdGxlOiAnSHlkcm90aGVybWFsIFZlbnQgU2hyaW1wIE5hdmlnYXRpb24nLFxuICAgIHJlc2VhcmNoZXI6ICdEci4gTC4gTGluZHF2aXN0IFx1MDBCNyBNYXJpbmUgQmlvbG9neScsXG4gICAgaHlwb3RoZXNpczpcbiAgICAgICdCbGluZCBoeWRyb3RoZXJtYWwgdmVudCBzaHJpbXAgKFJpbWljYXJpcykgdXNlIHRoZWlyIHJlZmxlY3RpdmUgZG9yc2FsIG9yZ2FuIHRvIGRldGVjdCBmYWludCBuZWFyLWluZnJhcmVkIHRoZXJtYWwgZ2xvdyBmcm9tIHN1cGVyaGVhdGVkIHZlbnRzIHJhdGhlciB0aGFuIHJlbHlpbmcgb24gY2hlbWljYWwgdHJhaWxzIGFsb25lLicsXG4gICAgY29yZVZhcmlhYmxlU3VtbWFyeTogJ0RvcnNhbCBPcmdhbiBcdTIxOTQgTmVhci1JbmZyYXJlZCBWZW50IEdsb3cnLFxuICAgIHZhcmlhYmxlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3YtY29yZScsXG4gICAgICAgIGxhYmVsOiAnRG9yc2FsIE9yZ2FuIFx1MjE5MiBJbmZyYXJlZCBMaWdodCBEZXRlY3Rpb24nLFxuICAgICAgICBpc0NvcmU6IHRydWUsXG4gICAgICAgIGhpbnQ6ICdDb3JlIGJpb2xvZ2ljYWwgbWVjaGFuaXNtIGJlaW5nIHZlcmlmaWVkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3YtZGVwdGgnLFxuICAgICAgICBsYWJlbDogJ09jZWFuIFRyZW5jaCBXYXRlciBQcmVzc3VyZScsXG4gICAgICAgIGlzQ29yZTogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdFbnZpcm9ubWVudGFsIGNvbnRleHQsIG5vdCB0aGUgc2Vuc29yeSBtZWNoYW5pc20uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndi1kaWV0JyxcbiAgICAgICAgbGFiZWw6ICdTeW1iaW90aWMgR2lsbCBCYWN0ZXJpYScsXG4gICAgICAgIGlzQ29yZTogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdGZWVkaW5nIGVjb2xvZ3ksIHVucmVsYXRlZCB0byBpbmZyYXJlZCBuYXZpZ2F0aW9uLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZXhjZXJwdDoge1xuICAgICAgc291cmNlOiAnRklFTEQgQlJJRUYgXHUwMEI3IE1JRC1BVExBTlRJQyBSSURHRSAoMyw2MDAgTSknLFxuICAgICAgdGV4dDogJ0F0IDMsNjAwIG1ldGVycyBiZWxvdyBzZWEgbGV2ZWwsIHN1bmxpZ2h0IGNhbm5vdCBwZW5ldHJhdGUsIHlldCAzNTBcdTAwQjBDIGJsYWNrLXNtb2tlciB2ZW50cyBlbWl0IGRpbSBsb25nLXdhdmVsZW5ndGggdGhlcm1hbCByYWRpYXRpb24uIEFkdWx0IFJpbWljYXJpcyBsYWNrIGV5ZXN0YWxrcyBhbmQgaW5zdGVhZCBjYXJyeSBhIGJyaWdodCB3aGl0ZSBsb2JlIGJlbmVhdGggdGhlaXIgY2FyYXBhY2UuJyxcbiAgICAgIGhpZ2hsaWdodHM6IFtcbiAgICAgICAgeyBwaHJhc2U6ICd0aGVybWFsIHJhZGlhdGlvbicsIGtpbmQ6ICdjeWFuJyB9LFxuICAgICAgICB7IHBocmFzZTogJ3doaXRlIGxvYmUgYmVuZWF0aCB0aGVpciBjYXJhcGFjZScsIGtpbmQ6ICdjeWFuJyB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzEnLFxuICAgICAgICBsYWJlbDogJ0EnLFxuICAgICAgICBzb3VyY2VUYWc6ICdMQUIgTk9URSBcdTAwQjcgQ09MT05ZIERFTlNJVFknLFxuICAgICAgICB0ZXh0OiAnU3VibWVyc2libGUgZm9vdGFnZSByZWNvcmRlZCBvdmVyIDIsNTAwIHNocmltcCBwZXIgc3F1YXJlIG1ldGVyIGNsdXN0ZXJpbmcgdGlnaHRseSBhbG9uZyB0aGUgbWluZXJhbCBjaGltbmV5cyBvZiBhY3RpdmUgdmVudHMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAnY2x1c3RlcmluZyB0aWdodGx5Jywga2luZDogJ2FtYmVyJyB9XSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnU2hvd3Mgd2hlcmUgc2hyaW1wIGdhdGhlciwgYnV0IGRvZXMgbm90IHByb3ZlIHdoZXRoZXIgdGhleSBuYXZpZ2F0ZSB2aWEgaW5mcmFyZWQgbGlnaHQgb3IgY2hlbWljYWwgY3Vlcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMicsXG4gICAgICAgIGxhYmVsOiAnQicsXG4gICAgICAgIHNvdXJjZVRhZzogJ0xBQiBOT1RFIFx1MDBCNyBFTEVDVFJPUEhZU0lPTE9HWScsXG4gICAgICAgIHRleHQ6ICdSZXRpbmFsIHBpZ21lbnRzIGV4dHJhY3RlZCBmcm9tIHRoZSBkb3JzYWwgb3JnYW4gZmlyZWQgbWVhc3VyYWJsZSBlbGVjdHJpY2FsIG5lcnZlIGltcHVsc2VzIHNwZWNpZmljYWxseSB3aGVuIGV4cG9zZWQgdG8gZGltIGxvbmctd2F2ZWxlbmd0aCBsaWdodCBtYXRjaGluZyB2ZW50IGdsb3csIGV2ZW4gaW4gY2hlbWljYWxseSBuZXV0cmFsIHdhdGVyLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW1xuICAgICAgICAgIHsgcGhyYXNlOiAnZG9yc2FsIG9yZ2FuJywga2luZDogJ2N5YW4nIH0sXG4gICAgICAgICAgeyBwaHJhc2U6ICdkaW0gbG9uZy13YXZlbGVuZ3RoIGxpZ2h0Jywga2luZDogJ2N5YW4nIH0sXG4gICAgICAgICAgeyBwaHJhc2U6ICdjaGVtaWNhbGx5IG5ldXRyYWwgd2F0ZXInLCBraW5kOiAnYW1iZXInIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGRpYWdub3N0aWM6XG4gICAgICAgICAgJ0RpcmVjdGx5IGNvbmZpcm1zIHRoZSBkb3JzYWwgb3JnYW4gZGV0ZWN0cyBmYWludCB2ZW50LXNwZWN0cnVtIGxpZ2h0IGluZGVwZW5kZW50bHkgb2YgY2hlbWljYWwgdHJhaWxzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzJyxcbiAgICAgICAgbGFiZWw6ICdDJyxcbiAgICAgICAgc291cmNlVGFnOiAnTEFCIE5PVEUgXHUwMEI3IFRFTVBFUkFUVVJFJyxcbiAgICAgICAgdGV4dDogJ1dhdGVyIHRlbXBlcmF0dXJlcyBkcm9wIGZyb20gMzUwXHUwMEIwQyBhdCB0aGUgdmVudCBvcmlmaWNlIHRvIDJcdTAwQjBDIGp1c3Qgb25lIG1ldGVyIGF3YXksIGNyZWF0aW5nIHN0ZWVwIHRoZXJtYWwgZ3JhZGllbnRzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpZ2hsaWdodHM6IFt7IHBocmFzZTogJ3N0ZWVwIHRoZXJtYWwgZ3JhZGllbnRzJywga2luZDogJ2FtYmVyJyB9XSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnRGVzY3JpYmVzIHZlbnQgcGh5c2ljcywgYnV0IHByb3ZpZGVzIG5vIGV2aWRlbmNlIHRoYXQgdGhlIHNocmltcFx1MjAxOXMgZG9yc2FsIG9yZ2FuIHNlbnNlcyBpbmZyYXJlZCByYWRpYXRpb24uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzQnLFxuICAgICAgICBsYWJlbDogJ0QnLFxuICAgICAgICBzb3VyY2VUYWc6ICdMQUIgTk9URSBcdTAwQjcgTEFSVkFFJyxcbiAgICAgICAgdGV4dDogJ0p1dmVuaWxlIFJpbWljYXJpcyBwb3NzZXNzIHNtYWxsIHN0YWxrZWQgZXllcyB0aGF0IGdyYWR1YWxseSBkZWdlbmVyYXRlIGFzIHRoZSBzaHJpbXAgc2V0dGxlIG5lYXIgZGVlcCB2ZW50cy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaWdobGlnaHRzOiBbeyBwaHJhc2U6ICdzdGFsa2VkIGV5ZXMnLCBraW5kOiAnYW1iZXInIH1dLFxuICAgICAgICBkaWFnbm9zdGljOlxuICAgICAgICAgICdJbnRlcmVzdGluZyBhbmF0b21pY2FsIGZhY3QsIGJ1dCBpdCBkb2VzIG5vdCBkZW1vbnN0cmF0ZSBpbmZyYXJlZCBkZXRlY3Rpb24gYnkgdGhlIGFkdWx0IGRvcnNhbCBvcmdhbi4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyZW1vdGUtZm9jdXMnLFxuICAgIGNvZGU6ICdWQVVMVC0wNScsXG4gICAgY2F0ZWdvcnk6ICdRVUFOVElUQVRJVkUnLFxuICAgIG1vZGU6ICdXRUFLRU4nLFxuICAgIHRpdGxlOiAnUmVtb3RlIERheXMgJiBEZWVwLUZvY3VzIEhvdXJzJyxcbiAgICByZXNlYXJjaGVyOiAnRHIuIEsuIFBhdGVsIFx1MDBCNyBPcmdhbml6YXRpb25hbCBTY2llbmNlJyxcbiAgICBoeXBvdGhlc2lzOlxuICAgICAgJ0FsbG93aW5nIGVtcGxveWVlcyBtb3JlIHJlbW90ZSB3b3JrZGF5cyBwZXIgd2VlayBkaXJlY3RseSBndWFyYW50ZWVzIGhpZ2hlciBkYWlseSB1bmludGVycnVwdGVkIGZvY3VzIGhvdXJzIGFjcm9zcyBldmVyeSBkZXBhcnRtZW50LicsXG4gICAgY29yZVZhcmlhYmxlU3VtbWFyeTogJ01vcmUgUmVtb3RlIERheXMgXHUyMTlCIEhpZ2hlciBGb2N1cyBIb3VycycsXG4gICAgdmFyaWFibGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndi1zYXQnLFxuICAgICAgICBsYWJlbDogJ0pvYiBTYXRpc2ZhY3Rpb24gU2NvcmVzJyxcbiAgICAgICAgaXNDb3JlOiBmYWxzZSxcbiAgICAgICAgaGludDogJ1NhdGlzZmFjdGlvbiBpcyBhIGRpZmZlcmVudCBvdXRjb21lIHZhcmlhYmxlIHRoYW4gdW5pbnRlcnJ1cHRlZCBmb2N1cyBob3Vycy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2LWNvcmUnLFxuICAgICAgICBsYWJlbDogJ1JlbW90ZSBEYXlzL1drIFx1MjE5MiBVbmludGVycnVwdGVkIEZvY3VzIEhycycsXG4gICAgICAgIGlzQ29yZTogdHJ1ZSxcbiAgICAgICAgaGludDogJ1RvIFdFQUtFTiwgZmluZCBhIHRlYW0gd2l0aCBtb3JlIHJlbW90ZSBkYXlzIGJ1dCBmZXdlciBmb2N1cyBob3Vycy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2LWhlYWQnLFxuICAgICAgICBsYWJlbDogJ0RlcGFydG1lbnQgQ29tbXV0ZSBMZW5ndGgnLFxuICAgICAgICBpc0NvcmU6IGZhbHNlLFxuICAgICAgICBoaW50OiAnTm90IGluY2x1ZGVkIGluIHRoZSBjbGFpbSBvciBkYXRhIHRhYmxlLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdGFibGU6IHtcbiAgICAgIHRpdGxlOiAnUVVBUlRFUkxZIFdPUktGTE9XIFRFTEVNRVRSWSBCWSBERVBBUlRNRU5UJyxcbiAgICAgIGNvbHVtbnM6IFsnRGVwYXJ0bWVudCcsICdSZW1vdGUgRGF5cycsICdGb2N1cyBIcnMvRGF5JywgJ1NhdGlzZmFjdGlvbiddLFxuICAgICAgcm93czogW1xuICAgICAgICBbJ09wZXJhdGlvbnMnLCAnMSBkYXkvd2snLCAnMi44IGhycycsICc3NCUnXSxcbiAgICAgICAgWydEZXNpZ24nLCAnMiBkYXlzL3drJywgJzQuNiBocnMnLCAnODMlJ10sXG4gICAgICAgIFsnQW5hbHl0aWNzJywgJzMgZGF5cy93aycsICc0LjEgaHJzJywgJzg2JSddLFxuICAgICAgICBbJ0VuZ2luZWVyaW5nJywgJzQgZGF5cy93aycsICczLjIgaHJzJywgJzg5JSddLFxuICAgICAgXSxcbiAgICAgIGhpZ2hsaWdodENvbHM6IFsxLCAyXSxcbiAgICB9LFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzEnLFxuICAgICAgICBsYWJlbDogJ0EnLFxuICAgICAgICBzb3VyY2VUYWc6ICdEQVRBIEZJTkRJTkcgXHUwMEI3IFNBVElTRkFDVElPTicsXG4gICAgICAgIHRleHQ6ICdFbXBsb3llZSBqb2Igc2F0aXNmYWN0aW9uIGNsaW1iZWQgbW9ub3RvbmljYWxseSB3aXRoIHJlbW90ZSBmbGV4aWJpbGl0eSwgcGVha2luZyBhdCA4OSUgaW4gRW5naW5lZXJpbmcuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAnam9iIHNhdGlzZmFjdGlvbicsIGtpbmQ6ICdhbWJlcicgfV0sXG4gICAgICAgIGRpYWdub3N0aWM6XG4gICAgICAgICAgJ1RyYWNrcyBqb2Igc2F0aXNmYWN0aW9uLCBub3QgdW5pbnRlcnJ1cHRlZCBmb2N1cyBob3Vyc1x1MjAxNGlycmVsZXZhbnQgdG8gd2Vha2VuaW5nIHRoZSBmb2N1cy1ob3VyIGNsYWltLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyJyxcbiAgICAgICAgbGFiZWw6ICdCJyxcbiAgICAgICAgc291cmNlVGFnOiAnREFUQSBGSU5ESU5HIFx1MDBCNyBERVNJR04gVlMuIEVORycsXG4gICAgICAgIHRleHQ6ICdFbmdpbmVlcmluZyB3b3JrZWQgdHdpY2UgYXMgbWFueSByZW1vdGUgZGF5cyBhcyBEZXNpZ24gKDQgdnMuIDIgZGF5cy93aykgeWV0IGxvZ2dlZCAxLjQgZmV3ZXIgdW5pbnRlcnJ1cHRlZCBmb2N1cyBob3VycyBwZXIgZGF5ICgzLjIgdnMuIDQuNiBocnMpLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW1xuICAgICAgICAgIHsgcGhyYXNlOiAndHdpY2UgYXMgbWFueSByZW1vdGUgZGF5cycsIGtpbmQ6ICdjeWFuJyB9LFxuICAgICAgICAgIHsgcGhyYXNlOiAnMS40IGZld2VyIHVuaW50ZXJydXB0ZWQgZm9jdXMgaG91cnMnLCBraW5kOiAnY3lhbicgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnRGlyZWN0bHkgdW5kZXJtaW5lcyB0aGUgY2xhaW06IG1vcmUgcmVtb3RlIGRheXMgaW4gRW5naW5lZXJpbmcgY29pbmNpZGVkIHdpdGggc3Vic3RhbnRpYWxseSBmZXdlciBmb2N1cyBob3VycyB0aGFuIERlc2lnbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMycsXG4gICAgICAgIGxhYmVsOiAnQycsXG4gICAgICAgIHNvdXJjZVRhZzogJ0RBVEEgRklORElORyBcdTAwQjcgT1BFUkFUSU9OUycsXG4gICAgICAgIHRleHQ6ICdPcGVyYXRpb25zIGhhZCB0aGUgZmV3ZXN0IHJlbW90ZSBkYXlzICgxIGRheS93aykgYW5kIGFsc28gcmVjb3JkZWQgdGhlIGxvd2VzdCBkYWlseSBmb2N1cyBob3VycyAoMi44IGhycykuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW1xuICAgICAgICAgIHsgcGhyYXNlOiAnZmV3ZXN0IHJlbW90ZSBkYXlzJywga2luZDogJ2N5YW4nIH0sXG4gICAgICAgICAgeyBwaHJhc2U6ICdsb3dlc3QgZGFpbHkgZm9jdXMgaG91cnMnLCBraW5kOiAnY3lhbicgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnVGhpcyBkYXRhIHBvaW50IGFsaWducyB3aXRoIHRoZSBoeXBvdGhlc2lzIHJhdGhlciB0aGFuIHdlYWtlbmluZyBpdC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNCcsXG4gICAgICAgIGxhYmVsOiAnRCcsXG4gICAgICAgIHNvdXJjZVRhZzogJ0RBVEEgRklORElORyBcdTAwQjcgQU5BTFlUSUNTJyxcbiAgICAgICAgdGV4dDogJ0FuYWx5dGljcyBhdmVyYWdlZCBvdmVyIDQgaG91cnMgb2YgdW5pbnRlcnJ1cHRlZCBmb2N1cyB3aGlsZSB3b3JraW5nIHJlbW90ZWx5IHRocmVlIGRheXMgZWFjaCB3ZWVrLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpZ2hsaWdodHM6IFt7IHBocmFzZTogJ292ZXIgNCBob3VycyBvZiB1bmludGVycnVwdGVkIGZvY3VzJywga2luZDogJ2N5YW4nIH1dLFxuICAgICAgICBkaWFnbm9zdGljOlxuICAgICAgICAgICdPbiBpdHMgb3duLCBBbmFseXRpY3NcdTIwMTlzIGZpZ3VyZSBsb29rcyBwb3NpdGl2ZSBhbmQgZmFpbHMgdG8gaGlnaGxpZ2h0IHRoZSBkb3dud2FyZCByZXZlcnNhbCBhZ2FpbnN0IERlc2lnbi4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZXJpZGlhbi1zYWx0JyxcbiAgICBjb2RlOiAnVkFVTFQtMDYnLFxuICAgIGNhdGVnb3J5OiAnTElURVJBUlknLFxuICAgIG1vZGU6ICdXRUFLRU4nLFxuICAgIHRpdGxlOiAnVGhlIENhcnRvZ3JhcGhlclx1MjAxOXMgRG91YnQgaW4gXCJNZXJpZGlhbiBvZiBTYWx0XCInLFxuICAgIHJlc2VhcmNoZXI6ICdEci4gRS4gVmFuY2UgXHUwMEI3IE1vZGVybiBGaWN0aW9uIFN0dWRpZXMnLFxuICAgIGh5cG90aGVzaXM6XG4gICAgICAnQSBsaXRlcmFyeSBjcml0aWMgYXJndWVzIHRoYXQgdGhyb3VnaG91dCBcIk1lcmlkaWFuIG9mIFNhbHQsXCIgdGhlIG5hcnJhdG9yIHJlZ2FyZHMgaGlzIGxhdGUgZmF0aGVyXHUyMDE5cyBoYW5kLWlua2VkIHNlYSBjaGFydHMgd2l0aCB1bnF1ZXN0aW9uaW5nIHJldmVyZW5jZSBhbmQgdHJlYXRzIHRoZW0gYXMgaW5mYWxsaWJsZSBndWlkZXMuJyxcbiAgICBjb3JlVmFyaWFibGVTdW1tYXJ5OiAnTmFycmF0b3JcdTIwMTlzIEF0dGl0dWRlIFx1MjE5QiBVbnF1ZXN0aW9uaW5nIFRydXN0IGluIENoYXJ0cycsXG4gICAgdmFyaWFibGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndi1jb3JlJyxcbiAgICAgICAgbGFiZWw6ICdOYXJyYXRvclx1MjAxOXMgRG91YnQgXHUyMTk0IEZhdGhlclx1MjAxOXMgU2VhIENoYXJ0cycsXG4gICAgICAgIGlzQ29yZTogdHJ1ZSxcbiAgICAgICAgaGludDogJ1RvIFdFQUtFTiB0aGUgY3JpdGljXHUyMDE5cyBjbGFpbSwgZmluZCBldmlkZW5jZSBvZiBkb3VidCBvciBjb3JyZWN0aW9uLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3YtaW5rJyxcbiAgICAgICAgbGFiZWw6ICdNYXAgUGFwZXIgJiBEcmFmdGluZyBUb29scycsXG4gICAgICAgIGlzQ29yZTogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdQaHlzaWNhbCBkZXNjcmlwdGlvbiBvZiB0b29scyBkb2VzIG5vdCBjb250cmFkaWN0IHJldmVyZW5jZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2LWNyZXcnLFxuICAgICAgICBsYWJlbDogJ0hhcmJvciBXZWF0aGVyIENvbmRpdGlvbnMnLFxuICAgICAgICBpc0NvcmU6IGZhbHNlLFxuICAgICAgICBoaW50OiAnVW5yZWxhdGVkIHRvIHRoZSBuYXJyYXRvclx1MjAxOXMgdHJ1c3QgaW4gaGlzIGZhdGhlclx1MjAxOXMgY2hhcnRzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZXhjZXJwdDoge1xuICAgICAgc291cmNlOiAnRlJPTSBcIk1FUklESUFOIE9GIFNBTFRcIiAoQ0guIDcpJyxcbiAgICAgIHRleHQ6ICdUaGUgYnJhc3MgbWFwIGNoZXN0IHN0aWxsIHNtZWxsZWQgb2YgY2VkYXIgYW5kIHNhbHQgc3ByYXkuIFZpc2l0b3JzIGZyb20gdGhlIG1hcml0aW1lIGd1aWxkIHNwb2tlIG9mIG15IGZhdGhlclx1MjAxOXMgY2hhcnRzIGluIGh1c2hlZCB0b25lcywgYWRtaXJpbmcgdGhlIHN0ZWFkeSBjb3BwZXJwbGF0ZSBsZXR0ZXJpbmcgYWxvbmcgZXZlcnkgc2hvYWwgYW5kIGhlYWRsYW5kLicsXG4gICAgICBoaWdobGlnaHRzOiBbXG4gICAgICAgIHsgcGhyYXNlOiAnZmF0aGVyXHUyMDE5cyBjaGFydHMnLCBraW5kOiAnY3lhbicgfSxcbiAgICAgICAgeyBwaHJhc2U6ICdodXNoZWQgdG9uZXMnLCBraW5kOiAnYW1iZXInIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgY2FyZHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMScsXG4gICAgICAgIGxhYmVsOiAnQScsXG4gICAgICAgIHNvdXJjZVRhZzogJ1FVT1RFIFx1MDBCNyBDSC4gNywgUC4gMTEyJyxcbiAgICAgICAgdGV4dDogJ1x1MjAxQ0kga2VwdCB0aGUgbGluZW4gcm9sbCB3cmFwcGVkIGluIG9pbHNraW4gd2hlbmV2ZXIgc3F1YWxscyBiYXR0ZXJlZCB0aGUgY2FiaW4gc2t5bGlnaHQsIGNhcmVmdWwgbm90IHRvIGxldCBhIHNpbmdsZSBkcm9wIGJsdXIgdGhlIG1hcmdpbnMuXHUyMDFEJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAnY2FyZWZ1bCBub3QgdG8gbGV0IGEgc2luZ2xlIGRyb3AnLCBraW5kOiAnYW1iZXInIH1dLFxuICAgICAgICBkaWFnbm9zdGljOlxuICAgICAgICAgICdTaG93cyBjYXJlIGZvciBwcmVzZXJ2aW5nIHRoZSBjaGFydHMsIHdoaWNoIGFjdHVhbGx5IHN1cHBvcnRzIHJldmVyZW5jZSByYXRoZXIgdGhhbiB3ZWFrZW5pbmcgaXQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzInLFxuICAgICAgICBsYWJlbDogJ0InLFxuICAgICAgICBzb3VyY2VUYWc6ICdRVU9URSBcdTAwQjcgQ0guIDcsIFAuIDExNScsXG4gICAgICAgIHRleHQ6ICdcdTIwMUNNeSBmYXRoZXIgaGFkIHNwZW50IHRoaXJ0eSB3aW50ZXJzIHNvdW5kaW5nIHRoZSBub3J0aGVybiBzdHJhaXRzIHdpdGggYSB3ZWlnaHRlZCBoZW1wIGxpbmUgYW5kIGEgcG9ja2V0IHNleHRhbnQuXHUyMDFEJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAndGhpcnR5IHdpbnRlcnMgc291bmRpbmcnLCBraW5kOiAnYW1iZXInIH1dLFxuICAgICAgICBkaWFnbm9zdGljOlxuICAgICAgICAgICdEZXNjcmliZXMgdGhlIGZhdGhlclx1MjAxOXMgY2FyZWVyLCBub3QgdGhlIG5hcnJhdG9yXHUyMDE5cyBza2VwdGljaXNtIHRvd2FyZCB0aGUgY2hhcnRzXHUyMDE5IGFjY3VyYWN5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzJyxcbiAgICAgICAgbGFiZWw6ICdDJyxcbiAgICAgICAgc291cmNlVGFnOiAnUVVPVEUgXHUwMEI3IENILiA3LCBQLiAxMTknLFxuICAgICAgICB0ZXh0OiAnXHUyMDFDT25seSBhZnRlciB0aGUgaGFyYm9yIHBpbG90cyBkZXBhcnRlZCBkaWQgSSB0YWtlIGEgZmFpbnQgZ3JhcGhpdGUgcGVuY2lsIHRvIGhpcyBpbmtlZCByZWVmIGxpbmVzLCBzaGlmdGluZyB0aHJlZSBzYW5kYmFycyB0aGF0IGhlIGhhZCBzdHViYm9ybmx5IG1pc2RyYXduIGJ5IGhhbGYgYSBsZWFndWUuXHUyMDFEJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICBoaWdobGlnaHRzOiBbXG4gICAgICAgICAgeyBwaHJhc2U6ICdncmFwaGl0ZSBwZW5jaWwgdG8gaGlzIGlua2VkIHJlZWYgbGluZXMnLCBraW5kOiAnY3lhbicgfSxcbiAgICAgICAgICB7IHBocmFzZTogJ3N0dWJib3JubHkgbWlzZHJhd24nLCBraW5kOiAnY3lhbicgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnRGlyZWN0bHkgY29udHJhZGljdHMgXHUyMDFDdW5xdWVzdGlvbmluZyByZXZlcmVuY2VcdTIwMUQ6IHRoZSBuYXJyYXRvciBwcml2YXRlbHkgY29ycmVjdHMgZXJyb3JzIGhpcyBmYXRoZXIgc3R1YmJvcm5seSBtaXNkcmV3LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2M0JyxcbiAgICAgICAgbGFiZWw6ICdEJyxcbiAgICAgICAgc291cmNlVGFnOiAnUVVPVEUgXHUwMEI3IENILiA3LCBQLiAxMjEnLFxuICAgICAgICB0ZXh0OiAnXHUyMDFDRXZlbiB0aGUgZ3VpbGRcdTIwMTlzIHNlbmlvciBzdXJ2ZXlvciBjb25jZWRlZCB0aGF0IG5vIHlvdW5nZXIgZHJhZnRzbWFuIGNvdWxkIG1hdGNoIHRoZSBlbGVnYW5jZSBvZiBteSBmYXRoZXJcdTIwMTlzIGNvbXBhc3Mgcm9zZXMuXHUyMDFEJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAnZWxlZ2FuY2Ugb2YgbXkgZmF0aGVyXHUyMDE5cyBjb21wYXNzIHJvc2VzJywga2luZDogJ2FtYmVyJyB9XSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnUmVmbGVjdHMgYSBzdXJ2ZXlvclx1MjAxOXMgcHJhaXNlIGZvciB0aGUgbWFwIGFydGlzdHJ5LCBub3QgdGhlIG5hcnJhdG9yIHF1ZXN0aW9uaW5nIGl0cyBhY2N1cmFjeS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiaW8tcG9seW1lcicsXG4gICAgY29kZTogJ1ZBVUxULTA3JyxcbiAgICBjYXRlZ29yeTogJ1FVQU5USVRBVElWRScsXG4gICAgbW9kZTogJ1NVUFBPUlQnLFxuICAgIHRpdGxlOiAnQmlvZGVncmFkYWJsZSBQb2x5bWVyIENvbXBvc3QgVGhyZXNob2xkJyxcbiAgICByZXNlYXJjaGVyOiAnRHIuIFQuIE5ndXllbiBcdTAwQjcgTWF0ZXJpYWxzIENoZW1pc3RyeScsXG4gICAgaHlwb3RoZXNpczpcbiAgICAgICdIaWdoLXN0YXJjaCBwYWNrYWdpbmcgYmxlbmRzIGJyZWFrIGRvd24gcmFwaWRseSBvbmx5IHdoZW4gZXhwb3NlZCB0byBpbmR1c3RyaWFsIGNvbXBvc3RpbmcgdGVtcGVyYXR1cmVzIGFib3ZlIDU1XHUwMEIwQzsgYXQgbG93ZXIgYmFja3lhcmQgdGVtcGVyYXR1cmVzLCB0aGVpciBicmVha2Rvd24gc3RhbGxzIGRyYW1hdGljYWxseS4nLFxuICAgIGNvcmVWYXJpYWJsZVN1bW1hcnk6ICdIaWdoLVN0YXJjaCBCbGVuZCBcdTAwRDcgVGVtcCAoPjU1XHUwMEIwQyB2cyA8NTVcdTAwQjBDKSBcdTIxOTIgQnJlYWtkb3duIERheXMnLFxuICAgIHZhcmlhYmxlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3YtdGVuc2lsZScsXG4gICAgICAgIGxhYmVsOiAnRHJ5IFRlbnNpbGUgU3RyZW5ndGggKE1QYSknLFxuICAgICAgICBpc0NvcmU6IGZhbHNlLFxuICAgICAgICBoaW50OiAnTWVjaGFuaWNhbCBkdXJhYmlsaXR5IGlzIG5vdCBwYXJ0IG9mIHRoZSBjb21wb3N0aW5nIHRlbXBlcmF0dXJlIGNsYWltLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3YtY29yZScsXG4gICAgICAgIGxhYmVsOiAnSGlnaC1TdGFyY2ggXHUwMEQ3IFRlbXAgVGhyZXNob2xkIFx1MjE5MiBCcmVha2Rvd24gU3BlZWQnLFxuICAgICAgICBpc0NvcmU6IHRydWUsXG4gICAgICAgIGhpbnQ6ICdOZWVkcyB0aGUgU0FNRSBoaWdoLXN0YXJjaCBibGVuZCBjb21wYXJlZCBhY3Jvc3MgbG93IHZzLiA+NTVcdTAwQjBDIHRlbXAuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndi1jb3N0JyxcbiAgICAgICAgbGFiZWw6ICdQb2x5bWVyIE1hbnVmYWN0dXJpbmcgQ29zdCcsXG4gICAgICAgIGlzQ29yZTogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdOb3QgdHJhY2tlZCBpbiB0aGUgaHlwb3RoZXNpcyBvciBkYXRhc2V0LicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdGFibGU6IHtcbiAgICAgIHRpdGxlOiAnUE9MWU1FUiBGSUxNIENPTVBPU1QgREVHUkFEQVRJT04gTEFCJyxcbiAgICAgIGNvbHVtbnM6IFsnQmxlbmQnLCAnU3RhcmNoICUnLCAnQ29tcG9zdCBUZW1wJywgJ0RheXMgdG8gOTAlIERlY2F5J10sXG4gICAgICByb3dzOiBbXG4gICAgICAgIFsnQmxlbmQgTC00MCcsICcyMCUnLCAnNDBcdTAwQjBDJywgJzIxMCBkYXlzJ10sXG4gICAgICAgIFsnQmxlbmQgTC02MCcsICcyMCUnLCAnNjBcdTAwQjBDJywgJzE2NSBkYXlzJ10sXG4gICAgICAgIFsnQmxlbmQgSC00MCcsICc3MCUnLCAnNDBcdTAwQjBDJywgJzE4NSBkYXlzJ10sXG4gICAgICAgIFsnQmxlbmQgSC02MCcsICc3MCUnLCAnNjBcdTAwQjBDJywgJzI0IGRheXMnXSxcbiAgICAgIF0sXG4gICAgICBoaWdobGlnaHRDb2xzOiBbMSwgMiwgM10sXG4gICAgfSxcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2MxJyxcbiAgICAgICAgbGFiZWw6ICdBJyxcbiAgICAgICAgc291cmNlVGFnOiAnREFUQSBGSU5ESU5HIFx1MDBCNyBMT1cgU1RBUkNIJyxcbiAgICAgICAgdGV4dDogJ1JhaXNpbmcgdGhlIHRlbXBlcmF0dXJlIGZyb20gNDBcdTAwQjBDIHRvIDYwXHUwMEIwQyByZWR1Y2VkIHRoZSBkZWNheSB0aW1lIG9mIHRoZSAyMCUtc3RhcmNoIGJsZW5kIGZyb20gMjEwIGRheXMgdG8gMTY1IGRheXMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAnMjAlLXN0YXJjaCBibGVuZCcsIGtpbmQ6ICdhbWJlcicgfV0sXG4gICAgICAgIGRpYWdub3N0aWM6XG4gICAgICAgICAgJ0ZvY3VzZXMgb24gdGhlIGxvdy1zdGFyY2ggYmxlbmQgcmF0aGVyIHRoYW4gZGVtb25zdHJhdGluZyB0aGUgZHJhbWF0aWMgdGhyZXNob2xkIGVmZmVjdCBpbiBoaWdoLXN0YXJjaCBibGVuZHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzInLFxuICAgICAgICBsYWJlbDogJ0InLFxuICAgICAgICBzb3VyY2VUYWc6ICdEQVRBIEZJTkRJTkcgXHUwMEI3IEhJR0gtU1RBUkNIIFNQTElUJyxcbiAgICAgICAgdGV4dDogJ1RoZSA3MCUtc3RhcmNoIGJsZW5kIGRlY29tcG9zZWQgaW4ganVzdCAyNCBkYXlzIGF0IDYwXHUwMEIwQywgYnV0IHJlcXVpcmVkIDE4NSBkYXlzXHUyMDE0bW9yZSB0aGFuIHNldmVuIHRpbWVzIGxvbmdlclx1MjAxNHdoZW4gY29tcG9zdGVkIGF0IDQwXHUwMEIwQy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGhpZ2hsaWdodHM6IFtcbiAgICAgICAgICB7IHBocmFzZTogJzcwJS1zdGFyY2ggYmxlbmQnLCBraW5kOiAnY3lhbicgfSxcbiAgICAgICAgICB7IHBocmFzZTogJzI0IGRheXMgYXQgNjBcdTAwQjBDJywga2luZDogJ2N5YW4nIH0sXG4gICAgICAgICAgeyBwaHJhc2U6ICcxODUgZGF5cycsIGtpbmQ6ICdhbWJlcicgfSxcbiAgICAgICAgICB7IHBocmFzZTogJzQwXHUwMEIwQycsIGtpbmQ6ICdhbWJlcicgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnRGlyZWN0bHkgaXNvbGF0ZXMgdGhlIGhpZ2gtc3RhcmNoIGJsZW5kIGFjcm9zcyB0aGUgNTVcdTAwQjBDIHRocmVzaG9sZCwgcHJvdmluZyByYXBpZCBicmVha2Rvd24gb25seSBvY2N1cnMgYXQgNjBcdTAwQjBDLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzJyxcbiAgICAgICAgbGFiZWw6ICdDJyxcbiAgICAgICAgc291cmNlVGFnOiAnREFUQSBGSU5ESU5HIFx1MDBCNyA0MFx1MDBCMEMgUEFJUicsXG4gICAgICAgIHRleHQ6ICdBdCA0MFx1MDBCMEMsIGJvdGggbG93LXN0YXJjaCBhbmQgaGlnaC1zdGFyY2ggYmxlbmRzIHJlbWFpbmVkIGxhcmdlbHkgaW50YWN0IGZvciBtb3JlIHRoYW4gZml2ZSBtb250aHMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAnQXQgNDBcdTAwQjBDJywga2luZDogJ2FtYmVyJyB9XSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnT25seSBzaG93cyB0aGUgc2xvdyA0MFx1MDBCMEMgaGFsZlx1MjAxNG9taXRzIHRoZSByYXBpZCA+NTVcdTAwQjBDIGJyZWFrZG93biByZXF1aXJlZCB0byBjb25maXJtIHRoZSBmdWxsIGNsYWltLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2M0JyxcbiAgICAgICAgbGFiZWw6ICdEJyxcbiAgICAgICAgc291cmNlVGFnOiAnREFUQSBGSU5ESU5HIFx1MDBCNyBGQVNURVNUIFJPVycsXG4gICAgICAgIHRleHQ6ICdCbGVuZCBILTYwIGFjaGlldmVkIHRoZSBzaG9ydGVzdCBkZWNvbXBvc2l0aW9uIHBlcmlvZCBvZiBhbnkgZmlsbSB0ZXN0ZWQgaW4gdGhlIGVudGlyZSBmb3VyLXRyaWFsIHN0dWR5LicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpZ2hsaWdodHM6IFt7IHBocmFzZTogJ3Nob3J0ZXN0IGRlY29tcG9zaXRpb24gcGVyaW9kJywga2luZDogJ2N5YW4nIH1dLFxuICAgICAgICBkaWFnbm9zdGljOlxuICAgICAgICAgICdEb2Vzblx1MjAxOXQgc2hvdyB0aGF0IHRoZSBzYW1lIGhpZ2gtc3RhcmNoIGJsZW5kIHN0YWxscyBhdCBsb3dlciB0ZW1wZXJhdHVyZXNcdTIwMTRjb3VsZCBqdXN0IG1lYW4gaGlnaCBzdGFyY2ggaXMgYWx3YXlzIGZhc3QuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAndXJiYW4tc29uZ2JpcmRzJyxcbiAgICBjb2RlOiAnVkFVTFQtMDgnLFxuICAgIGNhdGVnb3J5OiAnU0NJRU5USUZJQycsXG4gICAgbW9kZTogJ1dFQUtFTicsXG4gICAgdGl0bGU6ICdVcmJhbiBTb25nYmlyZCBQaXRjaCBBZGFwdGF0aW9uJyxcbiAgICByZXNlYXJjaGVyOiAnRHIuIFMuIEtvd2Fsc2tpIFx1MDBCNyBCaW9hY291c3RpY3MnLFxuICAgIGh5cG90aGVzaXM6XG4gICAgICAnTWlncmF0b3J5IHNvbmdiaXJkcyBuZXN0aW5nIGluIGNpdGllcyBzaW5nIGF0IGEgaGlnaGVyIG1pbmltdW0gcGl0Y2ggc29sZWx5IGFzIGFuIGltbWVkaWF0ZSwgcmVhbC10aW1lIHJlZmxleCB0byBhdm9pZCBiZWluZyBkcm93bmVkIG91dCBieSBvbmdvaW5nIGxvdy1mcmVxdWVuY3kgdHJhZmZpYyBub2lzZS4nLFxuICAgIGNvcmVWYXJpYWJsZVN1bW1hcnk6ICdIaWdoIFBpdGNoIFx1MjE5QiBTb2xlbHkgUmVhbC1UaW1lIFRyYWZmaWMgTm9pc2UgUmVmbGV4JyxcbiAgICB2YXJpYWJsZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2LWNvcmUnLFxuICAgICAgICBsYWJlbDogJ0hpZ2ggUGl0Y2ggXHUyMTk0IE9uZ29pbmcgVHJhZmZpYyBOb2lzZSBPbmx5JyxcbiAgICAgICAgaXNDb3JlOiB0cnVlLFxuICAgICAgICBoaW50OiAnVG8gV0VBS0VOLCBzaG93IGhpZ2ggcGl0Y2ggcGVyc2lzdHMgZXZlbiB3aXRob3V0IG9uZ29pbmcgdHJhZmZpYyBub2lzZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2LWRpZXQnLFxuICAgICAgICBsYWJlbDogJ1VyYmFuIEluc2VjdCBBdmFpbGFiaWxpdHknLFxuICAgICAgICBpc0NvcmU6IGZhbHNlLFxuICAgICAgICBoaW50OiAnRm9yYWdpbmcgZWNvbG9neSBkb2VzIG5vdCBhZGRyZXNzIHdoeSB2b2NhbCBwaXRjaCBzdGF5cyBlbGV2YXRlZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2LW5lc3QnLFxuICAgICAgICBsYWJlbDogJ05lc3RpbmcgSGVpZ2h0IG9uIEJ1aWxkaW5ncycsXG4gICAgICAgIGlzQ29yZTogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdTcGF0aWFsIGhhYml0LCBub3QgdGhlIGFjb3VzdGljIHRyaWdnZXIgb2YgcGl0Y2guJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBleGNlcnB0OiB7XG4gICAgICBzb3VyY2U6ICdCSU9BQ09VU1RJQ1MgU1VNTUFSWSBcdTAwQjcgU1BSSU5HIE1JR1JBVElPTicsXG4gICAgICB0ZXh0OiAnUmVjb3JkaW5ncyBhY3Jvc3MgdHdlbHZlIG1ldHJvcG9saXRhbiBjb3JyaWRvcnMgc2hvdyBjaXR5LWR3ZWxsaW5nIGZpbmNoZXMgc2luZ2luZyA0MDAgSHogaGlnaGVyIHRoYW4gcnVyYWwgY29uc3BlY2lmaWNzLiBSZXNlYXJjaGVycyBkZWJhdGVkIHdoZXRoZXIgYmlyZHMgYWRqdXN0IHBpdGNoIG9uIHRoZSBmbHkgd2hlbmV2ZXIgdHJhZmZpYyByb2Fycywgb3IgcmV0YWluIHBlcm1hbmVudGx5IGxlYXJuZWQgaGlnaC1waXRjaCBzb25ncy4nLFxuICAgICAgaGlnaGxpZ2h0czogW1xuICAgICAgICB7IHBocmFzZTogJzQwMCBIeiBoaWdoZXInLCBraW5kOiAnY3lhbicgfSxcbiAgICAgICAgeyBwaHJhc2U6ICdhZGp1c3QgcGl0Y2ggb24gdGhlIGZseScsIGtpbmQ6ICdhbWJlcicgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2MxJyxcbiAgICAgICAgbGFiZWw6ICdBJyxcbiAgICAgICAgc291cmNlVGFnOiAnRklFTEQgUkVTVUxUIFx1MDBCNyBSVVNIIEhPVVInLFxuICAgICAgICB0ZXh0OiAnTG93LWZyZXF1ZW5jeSBlbmdpbmUgcnVtYmxlIGJlbG93IDEsNTAwIEh6IHBlYWtzIGJldHdlZW4gNzowMCBBTSBhbmQgOTowMCBBTSBhbG9uZyBtYWpvciBjaXR5IGF2ZW51ZXMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAnTG93LWZyZXF1ZW5jeSBlbmdpbmUgcnVtYmxlJywga2luZDogJ2FtYmVyJyB9XSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnTWVhc3VyZXMgdHJhZmZpYyB0aW1pbmcsIG5vdCBob3cgYmlyZHMgYWN0dWFsbHkgY29udHJvbCB0aGVpciBzb25nIHBpdGNoLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyJyxcbiAgICAgICAgbGFiZWw6ICdCJyxcbiAgICAgICAgc291cmNlVGFnOiAnRklFTEQgUkVTVUxUIFx1MDBCNyBRVUlFVCBSRVNFUlZFUycsXG4gICAgICAgIHRleHQ6ICdDaXR5LXJhaXNlZCBmaW5jaGVzIHJlbG9jYXRlZCB0byBzaWxlbnQsIHRyYWZmaWMtZnJlZSBmb3Jlc3QgcmVzZXJ2ZXMgY29udGludWVkIHNpbmdpbmcgYXQgdGhlIHNhbWUgZWxldmF0ZWQgbWluaW11bSBwaXRjaCBmb3IgdGhyZWUgY29uc2VjdXRpdmUgc2Vhc29ucy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGhpZ2hsaWdodHM6IFtcbiAgICAgICAgICB7IHBocmFzZTogJ3RyYWZmaWMtZnJlZSBmb3Jlc3QgcmVzZXJ2ZXMnLCBraW5kOiAnYW1iZXInIH0sXG4gICAgICAgICAgeyBwaHJhc2U6ICdzYW1lIGVsZXZhdGVkIG1pbmltdW0gcGl0Y2gnLCBraW5kOiAnY3lhbicgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnRGlyZWN0bHkgd2Vha2VucyB0aGUgXHUyMDFDcmVhbC10aW1lIHRyYWZmaWMgcmVmbGV4XHUyMDFEIGh5cG90aGVzaXM6IHRoZSBoaWdoIHBpdGNoIHBlcnNpc3RlZCB3aXRob3V0IGFueSBvbmdvaW5nIHRyYWZmaWMgbm9pc2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzMnLFxuICAgICAgICBsYWJlbDogJ0MnLFxuICAgICAgICBzb3VyY2VUYWc6ICdGSUVMRCBSRVNVTFQgXHUwMEI3IFJVUkFMIEJJUkRTJyxcbiAgICAgICAgdGV4dDogJ1J1cmFsIGZpbmNoZXMgaW4gcXVpZXQgdmFsbGV5cyBzYW5nIHNpZ25pZmljYW50bHkgbG93ZXIgbm90ZXMgdGhhbiBmaW5jaGVzIHJlY29yZGVkIGJlc2lkZSBkb3dudG93biBleHByZXNzd2F5cy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaWdobGlnaHRzOiBbeyBwaHJhc2U6ICdzaWduaWZpY2FudGx5IGxvd2VyIG5vdGVzJywga2luZDogJ2N5YW4nIH1dLFxuICAgICAgICBkaWFnbm9zdGljOlxuICAgICAgICAgICdSZXBlYXRzIHRoZSBiYXNlbGluZSBjb3JyZWxhdGlvbiBhbmQgZG9lcyBub3QgZGlzdGluZ3Vpc2ggYSByZWFsLXRpbWUgcmVmbGV4IGZyb20gYSBsZWFybmVkIHNvbmcuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzQnLFxuICAgICAgICBsYWJlbDogJ0QnLFxuICAgICAgICBzb3VyY2VUYWc6ICdGSUVMRCBSRVNVTFQgXHUwMEI3IFZPTFVNRScsXG4gICAgICAgIHRleHQ6ICdCb3RoIHVyYmFuIGFuZCBydXJhbCBmaW5jaGVzIHNhbmcgbG91ZGVyIGR1cmluZyBkYXduIGNob3J1cyBob3VycyB0aGFuIGR1cmluZyBtaWRkYXkgZm9yYWdpbmcuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAnc2FuZyBsb3VkZXInLCBraW5kOiAnYW1iZXInIH1dLFxuICAgICAgICBkaWFnbm9zdGljOlxuICAgICAgICAgICdBZGRyZXNzZXMgdm9sdW1lIGJ5IHRpbWUgb2YgZGF5IHJhdGhlciB0aGFuIG1pbmltdW0gcGl0Y2ggaW4gcmVzcG9uc2UgdG8gdHJhZmZpYy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsaWJyYXJ5LWxlbmRpbmcnLFxuICAgIGNvZGU6ICdWQVVMVC0wOScsXG4gICAgY2F0ZWdvcnk6ICdRVUFOVElUQVRJVkUnLFxuICAgIG1vZGU6ICdTVVBQT1JUJyxcbiAgICB0aXRsZTogJ0RpZ2l0YWwgTGVuZGluZyAmIFByaW50IENpcmN1bGF0aW9uJyxcbiAgICByZXNlYXJjaGVyOiAnRHIuIE4uIEJyb29rcyBcdTAwQjcgSW5mb3JtYXRpb24gU2NpZW5jZScsXG4gICAgaHlwb3RoZXNpczpcbiAgICAgICdFeHBhbmRpbmcgcHVibGljIGxpYnJhcnkgZS1ib29rIGNvbGxlY3Rpb25zIGJvb3N0ZWQgb3ZlcmFsbCBjb21tdW5pdHkgcmVhZGluZyB2b2x1bWUgd2l0aG91dCBlcm9kaW5nIHRyYWRpdGlvbmFsIHByaW50IGJvb2sgY2hlY2tvdXRzLicsXG4gICAgY29yZVZhcmlhYmxlU3VtbWFyeTogJ0UtQm9vayBHcm93dGggKyBTdGVhZHkgUHJpbnQgXHUyMTkyIEhpZ2hlciBUb3RhbCBWb2x1bWUnLFxuICAgIHZhcmlhYmxlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3Ytcm9vbXMnLFxuICAgICAgICBsYWJlbDogJ1N0dWR5IFJvb20gUmVzZXJ2YXRpb25zJyxcbiAgICAgICAgaXNDb3JlOiBmYWxzZSxcbiAgICAgICAgaGludDogJ0ZhY2lsaXR5IHVzYWdlIGRvZXMgbm90IG1lYXN1cmUgYm9vayBib3Jyb3dpbmcgdm9sdW1lLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3YtY29yZScsXG4gICAgICAgIGxhYmVsOiAnRS1Cb29rIEdyb3d0aCArIFByaW50IFN0YWJpbGl0eSBcdTIxOTIgVG90YWwgTGVuZGluZycsXG4gICAgICAgIGlzQ29yZTogdHJ1ZSxcbiAgICAgICAgaGludDogJ011c3QgY29uZmlybSBCT1RIIGUtYm9vayBncm93dGggQU5EIG5vbi1kZWNsaW5pbmcgcHJpbnQgY2hlY2tvdXRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3YtYnVkZ2V0JyxcbiAgICAgICAgbGFiZWw6ICdBbm51YWwgTGlnaHRpbmcgQ29zdHMnLFxuICAgICAgICBpc0NvcmU6IGZhbHNlLFxuICAgICAgICBoaW50OiAnTm90IHBhcnQgb2YgdGhlIGNsYWltIG9yIGRhdGEuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB0YWJsZToge1xuICAgICAgdGl0bGU6ICdNVU5JQ0lQQUwgTElCUkFSWSBDSVJDVUxBVElPTiBMRURHRVIgKFRIT1VTQU5EUyknLFxuICAgICAgY29sdW1uczogWydZZWFyJywgJ0UtQm9vayBMb2FucycsICdQcmludCBMb2FucycsICdTdHVkeSBCb29raW5ncyddLFxuICAgICAgcm93czogW1xuICAgICAgICBbJzIwMjEnLCAnMTQwaycsICc1MTBrJywgJzE4ayddLFxuICAgICAgICBbJzIwMjInLCAnMjA1aycsICc1MTVrJywgJzIxayddLFxuICAgICAgICBbJzIwMjMnLCAnMjc1aycsICc1MjJrJywgJzI0ayddLFxuICAgICAgICBbJzIwMjQnLCAnMzMwaycsICc1MjhrJywgJzI5ayddLFxuICAgICAgXSxcbiAgICAgIGhpZ2hsaWdodENvbHM6IFsxLCAyXSxcbiAgICB9LFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzEnLFxuICAgICAgICBsYWJlbDogJ0EnLFxuICAgICAgICBzb3VyY2VUYWc6ICdEQVRBIEZJTkRJTkcgXHUwMEI3IFNUVURZIFJPT01TJyxcbiAgICAgICAgdGV4dDogJ1N0dWR5IHJvb20gYm9va2luZ3Mgcm9zZSBieSA2MSUgYmV0d2VlbiAyMDIxIGFuZCAyMDI0LCBzaWduYWxpbmcgcmVuZXdlZCBpbnRlcmVzdCBpbiBpbi1wZXJzb24gbGlicmFyeSBzcGFjZXMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAnU3R1ZHkgcm9vbSBib29raW5ncycsIGtpbmQ6ICdhbWJlcicgfV0sXG4gICAgICAgIGRpYWdub3N0aWM6XG4gICAgICAgICAgJ1RyYWNrcyBzdHVkeSByb29tcyByYXRoZXIgdGhhbiBlLWJvb2sgYW5kIHByaW50IGNpcmN1bGF0aW9uLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyJyxcbiAgICAgICAgbGFiZWw6ICdCJyxcbiAgICAgICAgc291cmNlVGFnOiAnREFUQSBGSU5ESU5HIFx1MDBCNyBFLUJPT0tTIE9OTFknLFxuICAgICAgICB0ZXh0OiAnRGlnaXRhbCBlLWJvb2sgY2hlY2tvdXRzIG1vcmUgdGhhbiBkb3VibGVkIGZyb20gMTQwLDAwMCBpbiAyMDIxIHRvIDMzMCwwMDAgaW4gMjAyNC4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaWdobGlnaHRzOiBbeyBwaHJhc2U6ICdlLWJvb2sgY2hlY2tvdXRzIG1vcmUgdGhhbiBkb3VibGVkJywga2luZDogJ2N5YW4nIH1dLFxuICAgICAgICBkaWFnbm9zdGljOlxuICAgICAgICAgICdPbmx5IHZlcmlmaWVzIGhhbGYgdGhlIGNsYWltXHUyMDE0bGVhdmVzIG91dCB3aGV0aGVyIHRyYWRpdGlvbmFsIHByaW50IGNoZWNrb3V0cyBlcm9kZWQgb3IgaGVsZCBzdGVhZHkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzMnLFxuICAgICAgICBsYWJlbDogJ0MnLFxuICAgICAgICBzb3VyY2VUYWc6ICdEQVRBIEZJTkRJTkcgXHUwMEI3IERVQUwgR1JPV1RIJyxcbiAgICAgICAgdGV4dDogJ0Zyb20gMjAyMSB0byAyMDI0LCBlLWJvb2sgbG9hbnMgZ3JldyBieSAxOTAsMDAwIHdoaWxlIHByaW50IGxvYW5zIHNpbXVsdGFuZW91c2x5IGVkZ2VkIHVwIGZyb20gNTEwLDAwMCB0byA1MjgsMDAwLCBsaWZ0aW5nIGNvbWJpbmVkIGNpcmN1bGF0aW9uIGJ5IG92ZXIgMjAwLDAwMC4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGhpZ2hsaWdodHM6IFtcbiAgICAgICAgICB7IHBocmFzZTogJ2UtYm9vayBsb2FucyBncmV3Jywga2luZDogJ2N5YW4nIH0sXG4gICAgICAgICAgeyBwaHJhc2U6ICdwcmludCBsb2FucyBzaW11bHRhbmVvdXNseSBlZGdlZCB1cCcsIGtpbmQ6ICdjeWFuJyB9LFxuICAgICAgICAgIHsgcGhyYXNlOiAnY29tYmluZWQgY2lyY3VsYXRpb24nLCBraW5kOiAnYW1iZXInIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGRpYWdub3N0aWM6XG4gICAgICAgICAgJ0RpcmVjdGx5IHZlcmlmaWVzIGJvdGggaGFsdmVzIG9mIHRoZSBjbGFpbTogc3VyZ2luZyBlLWJvb2sgbG9hbnMgYWxvbmdzaWRlIHJlc2lsaWVudCBwcmludCBjaGVja291dHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzQnLFxuICAgICAgICBsYWJlbDogJ0QnLFxuICAgICAgICBzb3VyY2VUYWc6ICdEQVRBIEZJTkRJTkcgXHUwMEI3IFBSSU5UIFNIQVJFJyxcbiAgICAgICAgdGV4dDogJ0luIDIwMjQsIHRyYWRpdGlvbmFsIHByaW50IGxvYW5zIHN0aWxsIG91dG51bWJlcmVkIGRpZ2l0YWwgZS1ib29rIGNoZWNrb3V0cyBieSBuZWFybHkgMjAwLDAwMC4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaWdobGlnaHRzOiBbeyBwaHJhc2U6ICdwcmludCBsb2FucyBzdGlsbCBvdXRudW1iZXJlZCcsIGtpbmQ6ICdjeWFuJyB9XSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnQSBzaW5nbGUteWVhciBzbmFwc2hvdDsgaXQgZG9lcyBub3Qgc2hvdyBjaGFuZ2Ugb3ZlciB0aW1lIGFzIGUtYm9va3MgZXhwYW5kZWQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbGltZXN0b25lLXBpZXInLFxuICAgIGNvZGU6ICdWQVVMVC0xMCcsXG4gICAgY2F0ZWdvcnk6ICdMSVRFUkFSWScsXG4gICAgbW9kZTogJ1NVUFBPUlQnLFxuICAgIHRpdGxlOiAnRXJvc2lvbiAmIEFjY2VwdGFuY2UgaW4gXCJUaGUgTGltZXN0b25lIFBpZXJcIicsXG4gICAgcmVzZWFyY2hlcjogJ1Byb2YuIEMuIE1vcmFsZXMgXHUwMEI3IENvbnRlbXBvcmFyeSBQb2V0cnknLFxuICAgIGh5cG90aGVzaXM6XG4gICAgICAnUmF0aGVyIHRoYW4gbW91cm5pbmcgdGhlIGNydW1ibGluZyBoYXJib3IgcGllciBhcyBhIHRyYWdpYyBsb3NzLCB0aGUgcG9lbVx1MjAxOXMgc3BlYWtlciBjZWxlYnJhdGVzIGl0cyBlcm9zaW9uIGFzIGEgcmlnaHRmdWwgcmV0dXJuIG9mIGh1bWFuIHN0b25ld29yayB0byB0aGUgc2VhLicsXG4gICAgY29yZVZhcmlhYmxlU3VtbWFyeTogJ0NydW1ibGluZyBQaWVyIFx1MjE5NCBDZWxlYnJhdGVkIFJldHVybiB0byBTZWEnLFxuICAgIHZhcmlhYmxlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3YtYmlyZHMnLFxuICAgICAgICBsYWJlbDogJ0NvYXN0YWwgR3VsbHMgJiBGb2cnLFxuICAgICAgICBpc0NvcmU6IGZhbHNlLFxuICAgICAgICBoaW50OiAnQmFja2dyb3VuZCBzZWFzY2FwZSBpbWFnZXJ5LCBub3QgdGhlIHNwZWFrZXJcdTIwMTlzIGF0dGl0dWRlIHRvd2FyZCBlcm9zaW9uLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3YtY29yZScsXG4gICAgICAgIGxhYmVsOiAnUGllciBFcm9zaW9uIFx1MjE5MiBDZWxlYnJhdGVkIFJldHVybiB0byBTZWEnLFxuICAgICAgICBpc0NvcmU6IHRydWUsXG4gICAgICAgIGhpbnQ6ICdNdXN0IHNob3cgcG9zaXRpdmUvd2VsY29taW5nIHRvbmUgdG93YXJkIHRoZSBzZWEgcmVjbGFpbWluZyB0aGUgcGllci4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2LXNoaXBzJyxcbiAgICAgICAgbGFiZWw6ICdIaXN0b3JpY2FsIEZpc2hpbmcgVHJhZGUnLFxuICAgICAgICBpc0NvcmU6IGZhbHNlLFxuICAgICAgICBoaW50OiAnUGFzdCBlY29ub21pYyBjb250ZXh0LCBub3QgdGhlIHNwZWFrZXJcdTIwMTlzIGVtb3Rpb25hbCBzdGFuY2Ugb24gZGVjYXkuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBleGNlcnB0OiB7XG4gICAgICBzb3VyY2U6ICdGUk9NIFwiVEhFIExJTUVTVE9ORSBQSUVSXCIgKFNUQU5aQVMgMVx1MjAxMzQpJyxcbiAgICAgIHRleHQ6ICdCdWlsdCBhIGNlbnR1cnkgYWdvIGZyb20gcXVhcnJpZWQgY29hc3RhbCBibG9ja3MsIHRoZSBvbGQgYnJlYWt3YXRlciBub3cgbGVhbnMgaW50byB0aGUgQXRsYW50aWMgc3dlbGwuIFRvd25zcGVvcGxlIGRlYmF0ZSB3aGV0aGVyIHRvIHBvdXIgZnJlc2ggY29uY3JldGUsIHdoaWxlIHRoZSBzcGVha2VyIHdhbGtzIHRoZSBjcmFja2VkIHN0b25lcyBhdCBsb3cgdGlkZS4nLFxuICAgICAgaGlnaGxpZ2h0czogW1xuICAgICAgICB7IHBocmFzZTogJ29sZCBicmVha3dhdGVyIG5vdyBsZWFucycsIGtpbmQ6ICdjeWFuJyB9LFxuICAgICAgICB7IHBocmFzZTogJ3BvdXIgZnJlc2ggY29uY3JldGUnLCBraW5kOiAnYW1iZXInIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgY2FyZHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMScsXG4gICAgICAgIGxhYmVsOiAnQScsXG4gICAgICAgIHNvdXJjZVRhZzogJ1FVT1RFIFx1MDBCNyBTVEFOWkEgMScsXG4gICAgICAgIHRleHQ6ICdcdTIwMUNHcmV5IGd1bGxzIHdoZWVsIGFib3ZlIHRoZSBpcm9uIGJvbGxhcmRzIHdoZXJlIHNhbHQgZm9nIHNvZnRlbnMgdGhlIGRpc3RhbnQgYmVsbCBidW95XHUyMDE5cyBjaGltZS5cdTIwMUQnLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaWdobGlnaHRzOiBbeyBwaHJhc2U6ICdpcm9uIGJvbGxhcmRzJywga2luZDogJ2FtYmVyJyB9XSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnQXRtb3NwaGVyaWMgY29hc3RhbCBkZXNjcmlwdGlvbiB0aGF0IHJldmVhbHMgbm90aGluZyBhYm91dCBob3cgdGhlIHNwZWFrZXIgdmlld3MgZXJvc2lvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMicsXG4gICAgICAgIGxhYmVsOiAnQicsXG4gICAgICAgIHNvdXJjZVRhZzogJ1FVT1RFIFx1MDBCNyBTVEFOWkEgMicsXG4gICAgICAgIHRleHQ6ICdcdTIwMUNPbmNlLCBmaWZ0eSB0cmF3bGVycyB1bmxvYWRlZCBzaWx2ZXIgaGVycmluZyBhbG9uZyB0aGVzZSBzbGFicyBiZWZvcmUgdGhlIGNhbm5lcnkgc2h1dHRlcnMgcnVzdGVkIHNodXQuXHUyMDFEJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAnZmlmdHkgdHJhd2xlcnMnLCBraW5kOiAnYW1iZXInIH1dLFxuICAgICAgICBkaWFnbm9zdGljOlxuICAgICAgICAgICdSZWNhbGxzIHBhc3QgZmlzaGluZyBjb21tZXJjZSB3aXRob3V0IHNob3dpbmcgY2VsZWJyYXRpb24gb2YgdGhlIHBpZXJcdTIwMTlzIHJldHVybiB0byB0aGUgc2VhLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzJyxcbiAgICAgICAgbGFiZWw6ICdDJyxcbiAgICAgICAgc291cmNlVGFnOiAnUVVPVEUgXHUwMEI3IFNUQU5aQSAzJyxcbiAgICAgICAgdGV4dDogJ1x1MjAxQ0V2ZXJ5IHdpbnRlciBzdG9ybSBwcmllcyBhbm90aGVyIGxpbWVzdG9uZSBibG9jayBsb29zZSwgd2lkZW5pbmcgdGhlIGdhcCBiZXR3ZWVuIHRoZSBwaWxpbmdzIGFuZCB0aGUgc2hvcmUuXHUyMDFEJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW3sgcGhyYXNlOiAncHJpZXMgYW5vdGhlciBsaW1lc3RvbmUgYmxvY2sgbG9vc2UnLCBraW5kOiAnY3lhbicgfV0sXG4gICAgICAgIGRpYWdub3N0aWM6XG4gICAgICAgICAgJ0Rlc2NyaWJlcyBlcm9zaW9uIG5ldXRyYWxseSwgYnV0IGxhY2tzIHRoZSBjZWxlYnJhdG9yeSBzdGFuY2UgY2xhaW1lZCBieSB0aGUgcmVzZWFyY2hlci4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNCcsXG4gICAgICAgIGxhYmVsOiAnRCcsXG4gICAgICAgIHNvdXJjZVRhZzogJ1FVT1RFIFx1MDBCNyBTVEFOWkEgNCcsXG4gICAgICAgIHRleHQ6ICdcdTIwMUNMZXQgdGhlIHRpZGUgdW5idWlsZCBvdXIgYm9ycm93ZWQgd2FsbFx1MjAxNGdsYWRseSBJIHdhdGNoIHRoZSBzZWEgdGFrZSBiYWNrIGl0cyBjaGFsayBhbmQgdHVybiBvdXIgc3RyYWlnaHRuZXNzIGludG8gc2luZ2luZyByZWVmLlx1MjAxRCcsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgaGlnaGxpZ2h0czogW1xuICAgICAgICAgIHsgcGhyYXNlOiAnZ2xhZGx5IEkgd2F0Y2ggdGhlIHNlYSB0YWtlIGJhY2snLCBraW5kOiAnY3lhbicgfSxcbiAgICAgICAgICB7IHBocmFzZTogJ3NpbmdpbmcgcmVlZicsIGtpbmQ6ICdhbWJlcicgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZGlhZ25vc3RpYzpcbiAgICAgICAgICAnRGlyZWN0bHkgcHJvdmVzIHRoZSBzcGVha2VyIHdlbGNvbWVzIChcdTIwMUNnbGFkbHlcdTIwMUQpIHRoZSBzZWEgcmVjbGFpbWluZyB0aGUgc3RvbmV3b3JrIGludG8gYSBsaXZpbmcgcmVlZi4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBUZXJtaW5hbEF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjbGFpbV92YXVsdF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgdW5sb2NrQW5kU3RhcnQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoeyBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3Rlcm1pbmFsLm1wMycgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdm9pZCB0aGlzLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRCdXMoKTogeyBjdHg6IEF1ZGlvQ29udGV4dDsgb3V0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm4gbnVsbDtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCBjdHguc3RhdGUgPT09ICdjbG9zZWQnKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBjdHgsIG91dCB9O1xuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjQwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgzMjAsIG5vdyArIDAuMDQ1KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNTUpO1xuICB9XG5cbiAgcGxheVBpbigpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIENyaXNwIHR3by10b25lIGVsZWN0cm9uaWMgcGluIGxvY2tcbiAgICBjb25zdCBub3RlcyA9IFs4ODAsIDEzMjBdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA1NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjIsIHQgKyAwLjAxKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4xNCk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMTYpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVBpblJlamVjdCgpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI2MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDE5NSwgbm93ICsgMC4xMSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTIpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTMpO1xuICB9XG5cbiAgcGxheVNocmVkKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGR1cmF0aW9uID0gMC4yNDtcblxuICAgIC8vIEJhbmQtcGFzc2VkIHdoaXRlIG5vaXNlIGJ1cnN0IGZvciBjcmlzcCBwYXBlciBzaHJlZFxuICAgIGNvbnN0IHNhbXBsZUNvdW50ID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIGR1cmF0aW9uKTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIHNhbXBsZUNvdW50LCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNhbXBsZUNvdW50OyBpKyspIHtcbiAgICAgIC8vIE1vZHVsYXRlIHNsaWdodGx5IGZvciB0ZWFyaW5nIHRleHR1cmVcbiAgICAgIGNvbnN0IGVudiA9IE1hdGguc2luKChpIC8gc2FtcGxlQ291bnQpICogTWF0aC5QSSk7XG4gICAgICBjb25zdCByaXAgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKGkgKiAwLjA0NSk7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBlbnYgKiByaXA7XG4gICAgfVxuXG4gICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgbm9pc2UuYnVmZmVyID0gYnVmZmVyO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE4MDAsIG5vdyk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDk1MCwgbm93ICsgZHVyYXRpb24pO1xuICAgIGZpbHRlci5RLnZhbHVlID0gMS40O1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMzIsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGR1cmF0aW9uKTtcblxuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBub2lzZS5zdGFydChub3cpO1xuICAgIG5vaXNlLnN0b3Aobm93ICsgZHVyYXRpb24gKyAwLjAyKTtcblxuICAgIC8vIFN1YnRsZSBtZWNoYW5pY2FsIGN1dHRlciBodW1cbiAgICBjb25zdCBodW0gPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGh1bUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGh1bS50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBodW0uZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDEzNSwgbm93KTtcbiAgICBodW0uZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTUsIG5vdyArIGR1cmF0aW9uKTtcbiAgICBodW1HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wNywgbm93KTtcbiAgICBodW1HYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgZHVyYXRpb24pO1xuICAgIGh1bS5jb25uZWN0KGh1bUdhaW4pO1xuICAgIGh1bUdhaW4uY29ubmVjdChvdXQpO1xuICAgIGh1bS5zdGFydChub3cpO1xuICAgIGh1bS5zdG9wKG5vdyArIGR1cmF0aW9uICsgMC4wMik7XG4gIH1cblxuICBwbGF5VmVyaWZ5KCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gV2FybSBlbWVyYWxkIHZlcmlmaWNhdGlvbiB0cmlhZCArIHNwYXJrbGUgb2N0YXZlXG4gICAgY29uc3QgZnJlcXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBmcmVxcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gaWR4ID09PSAzID8gJ3NpbmUnIDogJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA2NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKGlkeCA9PT0gMyA/IDAuMTggOiAwLjIyLCB0ICsgMC4wMTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjQyKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC40NSk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5TG9ja2Rvd24oKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBTdGVybiBkdWFsLXB1bHNlIHRlcm1pbmFsIGxvY2tkb3duIGJ1enpcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjE2O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNTUgLSBpICogMjIsIHQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgxMTggLSBpICogMTgsIHQgKyAwLjEzKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDU0MDtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI0LCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4xNCk7XG4gICAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjE1KTtcbiAgICB9XG4gIH1cblxuICBwbGF5VGljayh1cmdlbnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUodXJnZW50ID8gMTEyMCA6IDg0MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDIwLCBub3cgKyAwLjAyNSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHVyZ2VudCA/IDAuMTQgOiAwLjA5LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjAzNSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNCk7XG4gIH1cbn1cbiIsICJpbnRlcmZhY2UgV2F2ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmludGVyZmFjZSBTaHJlZFN0cmlwIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICByb3Q6IG51bWJlcjtcbiAgdnJvdDogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFRlcm1pbmFsQ2FudmFzRngge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYmdJbWFnZTogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBiZ1JlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSB3YXZlczogV2F2ZVtdID0gW107XG4gIHByaXZhdGUgc3RyaXBzOiBTaHJlZFN0cmlwW10gPSBbXTtcbiAgcHJpdmF0ZSBtb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIGxvY2tkb3duRmxhc2ggPSAwO1xuICBwcml2YXRlIHZlcmlmeUZsYXNoID0gMDtcbiAgcHJpdmF0ZSBsb3dUaW1lSW50ZW5zaXR5ID0gMDsgLy8gMC4uMVxuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iZ0ltYWdlLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdSZWFkeSA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1hZ2Uuc3JjID0gJ2Fzc2V0cy9iZ19kZXNrLnBuZyc7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjAwOCxcbiAgICAgICAgdnk6IC0wLjAwNCAtIE1hdGgucmFuZG9tKCkgKiAwLjAwOCxcbiAgICAgICAgc2l6ZTogMSArIE1hdGgucmFuZG9tKCkgKiAxLjgsXG4gICAgICAgIGFscGhhOiAwLjEyICsgTWF0aC5yYW5kb20oKSAqIDAuMixcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy53aWR0aCAqIGRwcikpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiBkcHIpKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuICB9XG5cbiAgc2V0TG93VGltZUludGVuc2l0eSh2YWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sb3dUaW1lSW50ZW5zaXR5ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdmFsdWUpKTtcbiAgfVxuXG4gIHNwYXduUGluUHVsc2UoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndhdmVzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICByYWRpdXM6IDEwLFxuICAgICAgbWF4UmFkaXVzOiAxOTAsXG4gICAgICBhbHBoYTogMC43NSxcbiAgICAgIGNvbG9yOiAnMzQsIDIxMSwgMjM4JyxcbiAgICB9KTtcbiAgfVxuXG4gIHNwYXduVmVyaWZ5V2F2ZSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmVyaWZ5Rmxhc2ggPSAwLjY1O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICB0aGlzLndhdmVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICByYWRpdXM6IDEyICsgaSAqIDI0LFxuICAgICAgICBtYXhSYWRpdXM6IE1hdGgubWF4KHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KSAqIDAuNzIsXG4gICAgICAgIGFscGhhOiAwLjg1IC0gaSAqIDAuMTgsXG4gICAgICAgIGNvbG9yOiAnMTYsIDE4NSwgMTI5JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHNwYXduTG9ja2Rvd25GbGFzaCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvY2tkb3duRmxhc2ggPSAwLjk7XG4gIH1cblxuICBzcGF3blNocmVkU3RyaXBzKHJlY3Q6IERPTVJlY3QpOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudCA9IDE2O1xuICAgIGNvbnN0IHN0cmlwVyA9IE1hdGgubWF4KDYsIHJlY3Qud2lkdGggLyBjb3VudCk7XG4gICAgY29uc3QgY29sb3JzID0gWycjZjZmMWU2JywgJyNlOGUwY2YnLCAnI2RmZDVjMCddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc3ggPSByZWN0LmxlZnQgKyBpICogc3RyaXBXICsgc3RyaXBXICogMC41O1xuICAgICAgY29uc3Qgc3kgPSByZWN0LnRvcCArIHJlY3QuaGVpZ2h0ICogMC40NSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIwO1xuICAgICAgdGhpcy5zdHJpcHMucHVzaCh7XG4gICAgICAgIHg6IHN4LFxuICAgICAgICB5OiBzeSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDkwLFxuICAgICAgICB2eTogODUgKyBNYXRoLnJhbmRvbSgpICogMTQwLFxuICAgICAgICB3OiBNYXRoLm1heCg1LCBzdHJpcFcgKiAwLjcyKSxcbiAgICAgICAgaDogMjIgKyBNYXRoLnJhbmRvbSgpICogMjQsXG4gICAgICAgIHJvdDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC41LFxuICAgICAgICB2cm90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0LjIsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuODUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgY29sb3I6IGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihNYXRoLm1heChkdCwgMCksIDAuMSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGNsYW1wZWREdDtcblxuICAgIGlmICh0aGlzLmxvY2tkb3duRmxhc2ggPiAwKSB7XG4gICAgICB0aGlzLmxvY2tkb3duRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmxvY2tkb3duRmxhc2ggLSBjbGFtcGVkRHQgKiAxLjQpO1xuICAgIH1cbiAgICBpZiAodGhpcy52ZXJpZnlGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMudmVyaWZ5Rmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLnZlcmlmeUZsYXNoIC0gY2xhbXBlZER0ICogMS4yKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgbS54ID0gKG0ueCArIG0udnggKiBjbGFtcGVkRHQgKyAxKSAlIDE7XG4gICAgICBtLnkgPSAobS55ICsgbS52eSAqIGNsYW1wZWREdCArIDEpICUgMTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy53YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgdyA9IHRoaXMud2F2ZXNbaV07XG4gICAgICB3LnJhZGl1cyArPSAody5tYXhSYWRpdXMgLSB3LnJhZGl1cykgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA0LjUpICsgMTIwICogY2xhbXBlZER0O1xuICAgICAgdy5hbHBoYSAtPSBjbGFtcGVkRHQgKiAxLjE1O1xuICAgICAgaWYgKHcuYWxwaGEgPD0gMC4wMSB8fCB3LnJhZGl1cyA+PSB3Lm1heFJhZGl1cykge1xuICAgICAgICB0aGlzLndhdmVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zdHJpcHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnN0cmlwc1tpXTtcbiAgICAgIHMubGlmZSArPSBjbGFtcGVkRHQ7XG4gICAgICBzLnggKz0gcy52eCAqIGNsYW1wZWREdDtcbiAgICAgIHMueSArPSBzLnZ5ICogY2xhbXBlZER0O1xuICAgICAgcy52eSArPSAzMjAgKiBjbGFtcGVkRHQ7XG4gICAgICBzLnJvdCArPSBzLnZyb3QgKiBjbGFtcGVkRHQ7XG4gICAgICBpZiAocy5saWZlID49IHMubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnN0cmlwcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIC8vIEJhc2Ugc2xhdGUgZmlsbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzBjMTMxZCc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gQ292ZXItZml0IGRlc2sgYmFja2Ryb3AgdGV4dHVyZVxuICAgIGlmICh0aGlzLmJnUmVhZHkpIHtcbiAgICAgIGNvbnN0IGl3ID0gdGhpcy5iZ0ltYWdlLm5hdHVyYWxXaWR0aCB8fCAyMDQ4O1xuICAgICAgY29uc3QgaWggPSB0aGlzLmJnSW1hZ2UubmF0dXJhbEhlaWdodCB8fCAxMDI0O1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gaXcsIGggLyBpaCk7XG4gICAgICBjb25zdCBkdyA9IGl3ICogc2NhbGU7XG4gICAgICBjb25zdCBkaCA9IGloICogc2NhbGU7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC41MjtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltYWdlLCAodyAtIGR3KSAqIDAuNSwgKGggLSBkaCkgKiAwLjUsIGR3LCBkaCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBtb3ZpbmcgaG9yaXpvbnRhbCB0ZWxlbWV0cnkgc2NhbiBiZWFtXG4gICAgY29uc3Qgc2NhblkgPSAoKHRoaXMuZWxhcHNlZCAqIDM0KSAlIChoICsgMTYwKSkgLSA4MDtcbiAgICBjb25zdCBzY2FuR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBzY2FuWSAtIDYwLCAwLCBzY2FuWSArIDYwKTtcbiAgICBzY2FuR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMzQsIDIxMSwgMjM4LCAwKScpO1xuICAgIHNjYW5HcmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDM0LCAyMTEsIDIzOCwgMC4wNDUpJyk7XG4gICAgc2NhbkdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDM0LCAyMTEsIDIzOCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc2NhbkdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIHNjYW5ZIC0gNjAsIHcsIDEyMCk7XG5cbiAgICAvLyBGbG9hdGluZyBkdXN0IC8gdGVsZW1ldHJ5IG1vdGVzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0OCwgMjI2LCAyNDUsIDAuMzUpJztcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gbS5hbHBoYTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobS54ICogdywgbS55ICogaCwgbS5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuXG4gICAgLy8gRXhwYW5kaW5nIGNvbmZpcm1hdGlvbiAvIHBpbiB3YXZlc1xuICAgIGZvciAoY29uc3Qgd2F2ZSBvZiB0aGlzLndhdmVzKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoJHt3YXZlLmNvbG9yfSwgJHtNYXRoLm1heCgwLCB3YXZlLmFscGhhKS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMod2F2ZS54LCB3YXZlLnksIHdhdmUucmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFNocmVkZGVkIHBhcGVyIHN0cmlwc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0cmlwcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcy5saWZlIC8gcy5tYXhMaWZlKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC50cmFuc2xhdGUocy54LCBzLnkpO1xuICAgICAgY3R4LnJvdGF0ZShzLnJvdCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcy5jb2xvcjtcbiAgICAgIGN0eC5maWxsUmVjdCgtcy53ICogMC41LCAtcy5oICogMC41LCBzLncsIHMuaCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNCwgMzIsIDQ0LCAwLjI1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KC1zLncgKiAwLjUsIC1zLmggKiAwLjUsIHMudywgcy5oKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gTG93LXRpbWUgZmFkaW5nIGNvbnRyYXN0ICYgd2FybS1jcmltc29uIHB1bHNlIHZpZ25ldHRlXG4gICAgaWYgKHRoaXMubG93VGltZUludGVuc2l0eSA+IDApIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNi41KTtcbiAgICAgIGNvbnN0IGVkZ2VBbHBoYSA9IHRoaXMubG93VGltZUludGVuc2l0eSAqICgwLjIgKyAwLjIyICogcHVsc2UpO1xuICAgICAgY29uc3QgcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgICB3ICogMC41LFxuICAgICAgICBoICogMC41LFxuICAgICAgICBNYXRoLm1pbih3LCBoKSAqIDAuMjgsXG4gICAgICAgIHcgKiAwLjUsXG4gICAgICAgIGggKiAwLjUsXG4gICAgICAgIE1hdGgubWF4KHcsIGgpICogMC43MixcbiAgICAgICk7XG4gICAgICByYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgICByYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDE4MCwgNDUsIDM1LCAke2VkZ2VBbHBoYS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSByYWQ7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuXG4gICAgLy8gVmVyaWZ5IGVtZXJhbGQgZ2xvdyBmbGFzaFxuICAgIGlmICh0aGlzLnZlcmlmeUZsYXNoID4gMCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDE2LCAxODUsIDEyOSwgJHsodGhpcy52ZXJpZnlGbGFzaCAqIDAuMTYpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuXG4gICAgLy8gTG9ja2Rvd24gY3JpbXNvbiBmbGFzaCArIHNjYW5saW5lc1xuICAgIGlmICh0aGlzLmxvY2tkb3duRmxhc2ggPiAwKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjM5LCA2OCwgNjgsICR7KHRoaXMubG9ja2Rvd25GbGFzaCAqIDAuMjYpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IENBU0VTIH0gZnJvbSAnLi9jYXNlcyc7XG5pbXBvcnQgeyBUZXJtaW5hbEF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBUZXJtaW5hbENhbnZhc0Z4IH0gZnJvbSAnLi9jYW52YXNGeCc7XG5pbXBvcnQgdHlwZSB7XG4gIENhc2VJdGVtLFxuICBDYXNlUmVzdWx0LFxuICBFdmlkZW5jZUNhcmQsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBNYXRjaFNwYW4sXG4gIFNhdmVkUmVjb3JkcyxcbiAgU2NyZWVuTW9kZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IE1BWF9USU1FX1BFUl9DQVNFID0gNjA7XG5jb25zdCBMT1dfVElNRV9USFJFU0hPTEQgPSAxNTtcbmNvbnN0IE1BWF9MSVZFUyA9IDM7XG5jb25zdCBSRUNPUkRTX0tFWSA9ICdjbGFpbV92YXVsdF9yZWNvcmRzX3YxJztcblxuY29uc3QgREVGQVVMVF9SRUNPUkRTOiBTYXZlZFJlY29yZHMgPSB7XG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdEFjY3VyYWN5OiAwLFxuICBjYXNlc0F1ZGl0ZWQ6IDAsXG59O1xuXG5mdW5jdGlvbiBlc2NhcGVIdG1sKHRleHQ6IHN0cmluZyk6IHN0cmluZyB7XG4gIHJldHVybiB0ZXh0XG4gICAgLnJlcGxhY2UoLyYvZywgJyZhbXA7JylcbiAgICAucmVwbGFjZSgvPC9nLCAnJmx0OycpXG4gICAgLnJlcGxhY2UoLz4vZywgJyZndDsnKVxuICAgIC5yZXBsYWNlKC9cIi9nLCAnJnF1b3Q7Jyk7XG59XG5cbmZ1bmN0aW9uIHJlbmRlckhpZ2hsaWdodGVkVGV4dCh0ZXh0OiBzdHJpbmcsIGhpZ2hsaWdodHM6IE1hdGNoU3BhbltdLCBlbmFibGVkOiBib29sZWFuKTogc3RyaW5nIHtcbiAgbGV0IGh0bWwgPSBlc2NhcGVIdG1sKHRleHQpO1xuICBpZiAoIWVuYWJsZWQgfHwgaGlnaGxpZ2h0cy5sZW5ndGggPT09IDApIHJldHVybiBodG1sO1xuICBmb3IgKGNvbnN0IHNwYW4gb2YgaGlnaGxpZ2h0cykge1xuICAgIGNvbnN0IGVzY2FwZWRQaHJhc2UgPSBlc2NhcGVIdG1sKHNwYW4ucGhyYXNlKTtcbiAgICBpZiAoIWVzY2FwZWRQaHJhc2UpIGNvbnRpbnVlO1xuICAgIGNvbnN0IHJlZ2V4ID0gbmV3IFJlZ0V4cChlc2NhcGVkUGhyYXNlLnJlcGxhY2UoL1suKis/XiR7fSgpfFtcXF1cXFxcXS9nLCAnXFxcXCQmJyksICdpJyk7XG4gICAgY29uc3QgY2xzID0gc3Bhbi5raW5kID09PSAnY3lhbicgPyAnaGwtY3lhbicgOiAnaGwtYW1iZXInO1xuICAgIGh0bWwgPSBodG1sLnJlcGxhY2UocmVnZXgsIChtYXRjaCkgPT4gYDxzcGFuIGNsYXNzPVwiJHtjbHN9XCI+JHttYXRjaH08L3NwYW4+YCk7XG4gIH1cbiAgcmV0dXJuIGh0bWw7XG59XG5cbmNsYXNzIENsYWltRXZpZGVuY2VWYXVsdEFwcCB7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgVGVybWluYWxBdWRpbygpO1xuICBwcml2YXRlIGZ4OiBUZXJtaW5hbENhbnZhc0Z4O1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IE1BWF9MSVZFUztcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGNhc2VJbmRleCA9IDA7XG4gIHByaXZhdGUgcGlubmVkID0gZmFsc2U7XG4gIHByaXZhdGUgd3JvbmdDaGlwSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgc2hyZWRkZWRJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSB0aW1lTGVmdCA9IE1BWF9USU1FX1BFUl9DQVNFO1xuICBwcml2YXRlIGxhc3RUaWNrU2Vjb25kID0gLTE7XG4gIHByaXZhdGUgb3ZlcmxheTogJ25vbmUnIHwgJ3ZlcmlmaWVkJyB8ICdsb2NrZG93bicgPSAnbm9uZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgY2FzZU1pc3Rha2VzID0gMDtcbiAgcHJpdmF0ZSB0b3RhbFNocmVkZGVkID0gMDtcbiAgcHJpdmF0ZSByZXN1bHRzOiBDYXNlUmVzdWx0W10gPSBbXTtcbiAgcHJpdmF0ZSByZWNvcmRzOiBTYXZlZFJlY29yZHMgPSB7IC4uLkRFRkFVTFRfUkVDT1JEUyB9O1xuICBwcml2YXRlIGxhc3RGcmFtZVRpbWUgPSAwO1xuICBwcml2YXRlIHJhZklkID0gMDtcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIGFwcEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRCYXJFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVza0dyaWRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrT3ZlcmxheUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja01vZGFsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrU3RhbXBFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tEaWFnRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrQnJlYWtkb3duRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrQWN0aW9uQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBkZWJyaWVmT3ZlcmxheUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRDYXNlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0cmVha0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTZWFsc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRUaW1lckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZVJlY29yZHNFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29udHJvbEhpbnRFbDogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gRGVzayBET00gcmVmc1xuICBwcml2YXRlIG1vZGVCYWRnZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYXRUYWdFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzZWFyY2hlckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoeXBvdGhlc2lzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBpblN0YXR1c1RhZ0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwaW5DaGlwc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwaW5GZWVkYmFja0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzb3VyY2VUaXRsZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzb3VyY2VDb250ZW50RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjYW5QaWxsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNhcmRzR3JpZEVsOiBIVE1MRWxlbWVudDtcblxuICAvLyBEZWJyaWVmIHJlZnNcbiAgcHJpdmF0ZSBkZWJyaWVmVGl0bGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVicmllZlN1YkVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0U2NvcmVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdEFjY0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0Q2xlYXJlZEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0U2hyZWRkZWRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVicmllZkxlZGdlckVsOiBIVE1MRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZngtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5meCA9IG5ldyBUZXJtaW5hbENhbnZhc0Z4KGNhbnZhcyk7XG5cbiAgICB0aGlzLmFwcEVsID0gdGhpcy5tdXN0R2V0KCdhcHAnKTtcbiAgICB0aGlzLmh1ZEJhckVsID0gdGhpcy5tdXN0R2V0KCdodWQtYmFyJyk7XG4gICAgdGhpcy5kZXNrR3JpZEVsID0gdGhpcy5tdXN0R2V0KCdkZXNrLWdyaWQnKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheUVsID0gdGhpcy5tdXN0R2V0KCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgdGhpcy5mZWVkYmFja092ZXJsYXlFbCA9IHRoaXMubXVzdEdldCgnZmVlZGJhY2stb3ZlcmxheScpO1xuICAgIHRoaXMuZmVlZGJhY2tNb2RhbEVsID0gdGhpcy5tdXN0R2V0KCdmZWVkYmFjay1tb2RhbCcpO1xuICAgIHRoaXMuZmVlZGJhY2tTdGFtcEVsID0gdGhpcy5tdXN0R2V0KCdmZWVkYmFjay1zdGFtcCcpO1xuICAgIHRoaXMuZmVlZGJhY2tEaWFnRWwgPSB0aGlzLm11c3RHZXQoJ2ZlZWRiYWNrLWRpYWdub3N0aWMnKTtcbiAgICB0aGlzLmZlZWRiYWNrQnJlYWtkb3duRWwgPSB0aGlzLm11c3RHZXQoJ2ZlZWRiYWNrLWJyZWFrZG93bicpO1xuICAgIHRoaXMuZmVlZGJhY2tBY3Rpb25CdG4gPSB0aGlzLm11c3RHZXQoJ2J0bi1mZWVkYmFjay1hY3Rpb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmRlYnJpZWZPdmVybGF5RWwgPSB0aGlzLm11c3RHZXQoJ2RlYnJpZWYtb3ZlcmxheScpO1xuXG4gICAgdGhpcy5odWRDYXNlRWwgPSB0aGlzLm11c3RHZXQoJ2h1ZC1jYXNlJyk7XG4gICAgdGhpcy5odWRTY29yZUVsID0gdGhpcy5tdXN0R2V0KCdodWQtc2NvcmUnKTtcbiAgICB0aGlzLmh1ZFN0cmVha0VsID0gdGhpcy5tdXN0R2V0KCdodWQtc3RyZWFrJyk7XG4gICAgdGhpcy5odWRTZWFsc0VsID0gdGhpcy5tdXN0R2V0KCdodWQtc2VhbHMnKTtcbiAgICB0aGlzLmh1ZFRpbWVyRWwgPSB0aGlzLm11c3RHZXQoJ2h1ZC10aW1lcicpO1xuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMubXVzdEdldCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRpdGxlUmVjb3Jkc0VsID0gdGhpcy5tdXN0R2V0KCd0aXRsZS1yZWNvcmRzJyk7XG4gICAgdGhpcy5jb250cm9sSGludEVsID0gdGhpcy5tdXN0R2V0KCdjb250cm9sLWhpbnQnKTtcblxuICAgIHRoaXMubW9kZUJhZGdlRWwgPSB0aGlzLm11c3RHZXQoJ2NsYWltLW1vZGUtYmFkZ2UnKTtcbiAgICB0aGlzLmNhdFRhZ0VsID0gdGhpcy5tdXN0R2V0KCdjbGFpbS1jYXQtdGFnJyk7XG4gICAgdGhpcy5yZXNlYXJjaGVyRWwgPSB0aGlzLm11c3RHZXQoJ2NsYWltLXJlc2VhcmNoZXInKTtcbiAgICB0aGlzLmh5cG90aGVzaXNFbCA9IHRoaXMubXVzdEdldCgnY2xhaW0taHlwb3RoZXNpcycpO1xuICAgIHRoaXMucGluU3RhdHVzVGFnRWwgPSB0aGlzLm11c3RHZXQoJ3Bpbi1zdGF0dXMtdGFnJyk7XG4gICAgdGhpcy5waW5DaGlwc0VsID0gdGhpcy5tdXN0R2V0KCdwaW4tY2hpcHMnKTtcbiAgICB0aGlzLnBpbkZlZWRiYWNrRWwgPSB0aGlzLm11c3RHZXQoJ3Bpbi1mZWVkYmFjaycpO1xuICAgIHRoaXMuc291cmNlVGl0bGVFbCA9IHRoaXMubXVzdEdldCgnc291cmNlLXRpdGxlJyk7XG4gICAgdGhpcy5zb3VyY2VDb250ZW50RWwgPSB0aGlzLm11c3RHZXQoJ3NvdXJjZS1jb250ZW50Jyk7XG4gICAgdGhpcy5zY2FuUGlsbEVsID0gdGhpcy5tdXN0R2V0KCdzY2FuLXBpbGwnKTtcbiAgICB0aGlzLmNhcmRzR3JpZEVsID0gdGhpcy5tdXN0R2V0KCdjYXJkcy1ncmlkJyk7XG5cbiAgICB0aGlzLmRlYnJpZWZUaXRsZUVsID0gdGhpcy5tdXN0R2V0KCdkZWJyaWVmLXRpdGxlJyk7XG4gICAgdGhpcy5kZWJyaWVmU3ViRWwgPSB0aGlzLm11c3RHZXQoJ2RlYnJpZWYtc3ViJyk7XG4gICAgdGhpcy5zdGF0U2NvcmVFbCA9IHRoaXMubXVzdEdldCgnc3RhdC1zY29yZScpO1xuICAgIHRoaXMuc3RhdEFjY0VsID0gdGhpcy5tdXN0R2V0KCdzdGF0LWFjY3VyYWN5Jyk7XG4gICAgdGhpcy5zdGF0Q2xlYXJlZEVsID0gdGhpcy5tdXN0R2V0KCdzdGF0LWNsZWFyZWQnKTtcbiAgICB0aGlzLnN0YXRTaHJlZGRlZEVsID0gdGhpcy5tdXN0R2V0KCdzdGF0LXNocmVkZGVkJyk7XG4gICAgdGhpcy5kZWJyaWVmTGVkZ2VyRWwgPSB0aGlzLm11c3RHZXQoJ2RlYnJpZWYtbGVkZ2VyJyk7XG5cbiAgICB0aGlzLnNldHVwRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVDb250cm9sQ29weSgpO1xuICAgIHRoaXMuc3luY011dGVCdXR0b24oKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVJlY29yZHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG5cbiAgICB0aGlzLmxhc3RGcmFtZVRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0KSA9PiB0aGlzLmxvb3AodCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBtdXN0R2V0KGlkOiBzdHJpbmcpOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gICAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIHJlcXVpcmVkIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgcmV0dXJuIGVsO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDb250cm9sQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIHRoaXMuY29udHJvbEhpbnRFbC50ZXh0Q29udGVudCA9IGlzVG91Y2hcbiAgICAgID8gJ1RhcCB2YXJpYWJsZSBjaGlwcyAmIGV2aWRlbmNlIGNhcmRzIHRvIGF1ZGl0J1xuICAgICAgOiAnQ2xpY2sgY2hpcHMgJiBjYXJkcyBcdTAwQjcgS2V5czogMVx1MjAxMzQgTG9jayBJbiBcdTAwQjcgRW50ZXIgQ29udGludWUgXHUwMEI3IE0gTXV0ZSc7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVSZWNvcmRzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFJlY29yZHM+KFJFQ09SRFNfS0VZLCBERUZBVUxUX1JFQ09SRFMpO1xuICAgICAgaWYgKHNhdmVkICYmIHR5cGVvZiBzYXZlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5yZWNvcmRzID0ge1xuICAgICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHNhdmVkLmhpZ2hTY29yZSkgPyBzYXZlZC5oaWdoU2NvcmUgOiAwLFxuICAgICAgICAgIGJlc3RBY2N1cmFjeTogTnVtYmVyLmlzRmluaXRlKHNhdmVkLmJlc3RBY2N1cmFjeSkgPyBzYXZlZC5iZXN0QWNjdXJhY3kgOiAwLFxuICAgICAgICAgIGNhc2VzQXVkaXRlZDogTnVtYmVyLmlzRmluaXRlKHNhdmVkLmNhc2VzQXVkaXRlZCkgPyBzYXZlZC5jYXNlc0F1ZGl0ZWQgOiAwLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5yZWNvcmRzID0geyAuLi5ERUZBVUxUX1JFQ09SRFMgfTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJUaXRsZVJlY29yZHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGVSZWNvcmRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJlY29yZHMuaGlnaFNjb3JlID4gMCkge1xuICAgICAgdGhpcy50aXRsZVJlY29yZHNFbC50ZXh0Q29udGVudCA9IGBWQVVMVCBSRUNPUkQ6ICR7dGhpcy5yZWNvcmRzLmhpZ2hTY29yZX0gUFRTIFx1MDBCNyBCRVNUIEFDQ1VSQUNZOiAke3RoaXMucmVjb3Jkcy5iZXN0QWNjdXJhY3l9JWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVSZWNvcmRzRWwudGV4dENvbnRlbnQgPSAnMTAgQ0FTRVMgXHUwMEI3IFFVQU5USVRBVElWRSBUQUJMRVMgJiBMSVRFUkFSWSBFVklERU5DRSc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5meC5yZXNpemUoKSk7XG5cbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMubXVzdEdldCgnYnRuLXN0YXJ0Jyk7XG4gICAgc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0TmV3U2hpZnQoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHJlcGxheUJ0biA9IHRoaXMubXVzdEdldCgnYnRuLXJlcGxheScpO1xuICAgIHJlcGxheUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnROZXdTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmZlZWRiYWNrQWN0aW9uQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuaGFuZGxlRmVlZGJhY2tDb250aW51ZSgpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5zeW5jTXV0ZUJ1dHRvbigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc3RhcnROZXdTaGlmdCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5zdGFydE5ld1NoaWZ0KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGlmICh0aGlzLm92ZXJsYXkgIT09ICdub25lJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgICB0aGlzLmhhbmRsZUZlZWRiYWNrQ29udGludWUoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMub3ZlcmxheSA9PT0gJ25vbmUnKSB7XG4gICAgICAgICAgY29uc3QgaWR4ID0gWycxJywgJzInLCAnMycsICc0J10uaW5kZXhPZihlLmtleSk7XG4gICAgICAgICAgaWYgKGlkeCA+PSAwKSB7XG4gICAgICAgICAgICBjb25zdCBjID0gdGhpcy5jdXJyZW50Q2FzZSgpO1xuICAgICAgICAgICAgY29uc3QgY2FyZCA9IGMuY2FyZHNbaWR4XTtcbiAgICAgICAgICAgIGlmIChjYXJkICYmICF0aGlzLnNocmVkZGVkSWRzLmhhcyhjYXJkLmlkKSkge1xuICAgICAgICAgICAgICB0aGlzLmhhbmRsZUxvY2tJbihjYXJkKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY011dGVCdXR0b24oKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnQVVESU8gT0ZGJyA6ICdBVURJTyBPTic7XG4gIH1cblxuICBwcml2YXRlIGN1cnJlbnRDYXNlKCk6IENhc2VJdGVtIHtcbiAgICByZXR1cm4gQ0FTRVNbTWF0aC5taW4odGhpcy5jYXNlSW5kZXgsIENBU0VTLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXdTaGlmdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gTUFYX0xJVkVTO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmNhc2VJbmRleCA9IDA7XG4gICAgdGhpcy50b3RhbFNocmVkZGVkID0gMDtcbiAgICB0aGlzLnJlc3VsdHMgPSBbXTtcbiAgICB0aGlzLm92ZXJsYXkgPSAnbm9uZSc7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheUVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZGVicmllZk92ZXJsYXlFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmZlZWRiYWNrT3ZlcmxheUVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQmFyRWwuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICB0aGlzLmRlc2tHcmlkRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLmxvYWRDYXNlKDApO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkQ2FzZShpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jYXNlSW5kZXggPSBpbmRleDtcbiAgICB0aGlzLnBpbm5lZCA9IGZhbHNlO1xuICAgIHRoaXMud3JvbmdDaGlwSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5zaHJlZGRlZElkcy5jbGVhcigpO1xuICAgIHRoaXMudGltZUxlZnQgPSBNQVhfVElNRV9QRVJfQ0FTRTtcbiAgICB0aGlzLmxhc3RUaWNrU2Vjb25kID0gLTE7XG4gICAgdGhpcy5jYXNlTWlzdGFrZXMgPSAwO1xuICAgIHRoaXMub3ZlcmxheSA9ICdub25lJztcbiAgICB0aGlzLmFwcEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2xvdy10aW1lLWZhZGUnKTtcbiAgICB0aGlzLmZ4LnNldExvd1RpbWVJbnRlbnNpdHkoMCk7XG5cbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgIHRoaXMucmVuZGVyQ3VycmVudENhc2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IG51bVN0ciA9IFN0cmluZyh0aGlzLmNhc2VJbmRleCArIDEpLnBhZFN0YXJ0KDIsICcwJyk7XG4gICAgY29uc3QgdG90YWxTdHIgPSBTdHJpbmcoQ0FTRVMubGVuZ3RoKS5wYWRTdGFydCgyLCAnMCcpO1xuICAgIHRoaXMuaHVkQ2FzZUVsLnRleHRDb250ZW50ID0gYCR7bnVtU3RyfS8ke3RvdGFsU3RyfWA7XG4gICAgdGhpcy5odWRTY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuaHVkU3RyZWFrRWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnN0cmVha314YDtcblxuICAgIHRoaXMuaHVkU2VhbHNFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1BWF9MSVZFUzsgaSsrKSB7XG4gICAgICBjb25zdCBkb3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBkb3QuY2xhc3NOYW1lID0gaSA8IHRoaXMubGl2ZXMgPyAnc2VhbC1kb3QnIDogJ3NlYWwtZG90IGxvc3QnO1xuICAgICAgdGhpcy5odWRTZWFsc0VsLmFwcGVuZENoaWxkKGRvdCk7XG4gICAgfVxuXG4gICAgY29uc3Qgc2VjcyA9IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLnRpbWVMZWZ0KSk7XG4gICAgdGhpcy5odWRUaW1lckVsLnRleHRDb250ZW50ID0gYCR7c2Vjc31zYDtcbiAgICBpZiAoc2VjcyA8PSBMT1dfVElNRV9USFJFU0hPTEQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLm92ZXJsYXkgPT09ICdub25lJykge1xuICAgICAgdGhpcy5odWRUaW1lckVsLmNsYXNzTGlzdC5hZGQoJ2xvdycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZFRpbWVyRWwuY2xhc3NMaXN0LnJlbW92ZSgnbG93Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDdXJyZW50Q2FzZSgpOiB2b2lkIHtcbiAgICBjb25zdCBpdGVtID0gdGhpcy5jdXJyZW50Q2FzZSgpO1xuXG4gICAgdGhpcy5tb2RlQmFkZ2VFbC50ZXh0Q29udGVudCA9XG4gICAgICBpdGVtLm1vZGUgPT09ICdTVVBQT1JUJyA/ICdHT0FMOiBTVVBQT1JUIENMQUlNJyA6ICdHT0FMOiBXRUFLRU4gQ0xBSU0nO1xuICAgIHRoaXMubW9kZUJhZGdlRWwuY2xhc3NOYW1lID0gYG1vZGUtYmFkZ2UgJHtpdGVtLm1vZGUgPT09ICdTVVBQT1JUJyA/ICdzdXBwb3J0JyA6ICd3ZWFrZW4nfWA7XG4gICAgdGhpcy5jYXRUYWdFbC50ZXh0Q29udGVudCA9IGAke2l0ZW0uY29kZX0gXHUwMEI3ICR7aXRlbS5jYXRlZ29yeX1gO1xuICAgIHRoaXMucmVzZWFyY2hlckVsLnRleHRDb250ZW50ID0gYCR7aXRlbS50aXRsZX0gXHUyMDE0ICR7aXRlbS5yZXNlYXJjaGVyfWA7XG4gICAgdGhpcy5oeXBvdGhlc2lzRWwudGV4dENvbnRlbnQgPSBpdGVtLmh5cG90aGVzaXM7XG5cbiAgICB0aGlzLnBpblN0YXR1c1RhZ0VsLnRleHRDb250ZW50ID0gdGhpcy5waW5uZWQgPyAnTE9DS0VEIE9OJyA6ICdVTlBJTk5FRCc7XG4gICAgdGhpcy5waW5TdGF0dXNUYWdFbC5zdHlsZS5jb2xvciA9IHRoaXMucGlubmVkID8gJyMzNGQzOTknIDogJyMyMmQzZWUnO1xuXG4gICAgdGhpcy5zY2FuUGlsbEVsLnRleHRDb250ZW50ID0gdGhpcy5waW5uZWRcbiAgICAgID8gYFNDQU4gQUNUSVZFIFx1MDBCNyAke2l0ZW0uY29yZVZhcmlhYmxlU3VtbWFyeX1gXG4gICAgICA6ICdQSU4gVkFSSUFCTEUgVE8gRU5BQkxFIFNDQU4nO1xuICAgIHRoaXMuc2NhblBpbGxFbC5jbGFzc05hbWUgPSB0aGlzLnBpbm5lZCA/ICdzY2FuLXBpbGwgYWN0aXZlJyA6ICdzY2FuLXBpbGwnO1xuXG4gICAgLy8gUmVuZGVyIFN0ZXAgMSB2YXJpYWJsZSBjaGlwc1xuICAgIHRoaXMucGluQ2hpcHNFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGNoaXAgb2YgaXRlbS52YXJpYWJsZXMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAndmFyLWNoaXAnO1xuICAgICAgaWYgKCF0aGlzLnBpbm5lZCAmJiAhdGhpcy53cm9uZ0NoaXBJZHMuaGFzKGNoaXAuaWQpKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdwdWxzZS1ndWlkZScpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMucGlubmVkICYmIGNoaXAuaXNDb3JlKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdwaW5uZWQnKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy53cm9uZ0NoaXBJZHMuaGFzKGNoaXAuaWQpKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZy1jaGlwJyk7XG4gICAgICB9XG4gICAgICBidG4udGV4dENvbnRlbnQgPSB0aGlzLnBpbm5lZCAmJiBjaGlwLmlzQ29yZSA/IGBQSU5ORUQ6ICR7Y2hpcC5sYWJlbH1gIDogY2hpcC5sYWJlbDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IHRoaXMucGlubmVkO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGV2KSA9PiB0aGlzLmhhbmRsZVBpbkNsaWNrKGNoaXAuaWQsIGV2KSk7XG4gICAgICB0aGlzLnBpbkNoaXBzRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMucGlubmVkICYmIHRoaXMud3JvbmdDaGlwSWRzLnNpemUgPT09IDApIHtcbiAgICAgIHRoaXMucGluRmVlZGJhY2tFbC5jbGFzc05hbWUgPSAncGluLWZlZWRiYWNrJztcbiAgICAgIHRoaXMucGluRmVlZGJhY2tFbC50ZXh0Q29udGVudCA9XG4gICAgICAgICdTZWxlY3QgdGhlIGNvcmUgcmVsYXRpb25zaGlwIHRlc3RlZCBieSB0aGUgaHlwb3RoZXNpcyB0byBhY3RpdmF0ZSB2YXJpYWJsZS1tYXRjaCBoaWdobGlnaHRzLic7XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIHNvdXJjZSBkYXRhIHRhYmxlIG9yIHBhc3NhZ2UgZXhjZXJwdFxuICAgIHRoaXMucmVuZGVyU291cmNlUGFuZWwoaXRlbSk7XG5cbiAgICAvLyBSZW5kZXIgNCBjYW5kaWRhdGUgZXZpZGVuY2UgY2FyZHNcbiAgICB0aGlzLnJlbmRlckV2aWRlbmNlQ2FyZHMoaXRlbSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNvdXJjZVBhbmVsKGl0ZW06IENhc2VJdGVtKTogdm9pZCB7XG4gICAgdGhpcy5zb3VyY2VDb250ZW50RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKGl0ZW0udGFibGUpIHtcbiAgICAgIHRoaXMuc291cmNlVGl0bGVFbC50ZXh0Q29udGVudCA9IGl0ZW0udGFibGUudGl0bGU7XG4gICAgICBjb25zdCB0YWJsZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3RhYmxlJyk7XG4gICAgICB0YWJsZS5jbGFzc05hbWUgPSAnZGF0YS10YWJsZSc7XG4gICAgICBjb25zdCB0aGVhZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3RoZWFkJyk7XG4gICAgICBjb25zdCB0ckhlYWQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCd0cicpO1xuICAgICAgaXRlbS50YWJsZS5jb2x1bW5zLmZvckVhY2goKGNvbCwgY0lkeCkgPT4ge1xuICAgICAgICBjb25zdCB0aCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3RoJyk7XG4gICAgICAgIHRoLnRleHRDb250ZW50ID0gY29sO1xuICAgICAgICBpZiAodGhpcy5waW5uZWQgJiYgaXRlbS50YWJsZSEuaGlnaGxpZ2h0Q29scy5pbmNsdWRlcyhjSWR4KSkge1xuICAgICAgICAgIHRoLmNsYXNzTGlzdC5hZGQoJ2NvbC1obCcpO1xuICAgICAgICB9XG4gICAgICAgIHRySGVhZC5hcHBlbmRDaGlsZCh0aCk7XG4gICAgICB9KTtcbiAgICAgIHRoZWFkLmFwcGVuZENoaWxkKHRySGVhZCk7XG4gICAgICB0YWJsZS5hcHBlbmRDaGlsZCh0aGVhZCk7XG5cbiAgICAgIGNvbnN0IHRib2R5ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgndGJvZHknKTtcbiAgICAgIGZvciAoY29uc3Qgcm93IG9mIGl0ZW0udGFibGUucm93cykge1xuICAgICAgICBjb25zdCB0ciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3RyJyk7XG4gICAgICAgIHJvdy5mb3JFYWNoKChjZWxsLCBjSWR4KSA9PiB7XG4gICAgICAgICAgY29uc3QgdGQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCd0ZCcpO1xuICAgICAgICAgIHRkLnRleHRDb250ZW50ID0gY2VsbDtcbiAgICAgICAgICBpZiAodGhpcy5waW5uZWQgJiYgaXRlbS50YWJsZSEuaGlnaGxpZ2h0Q29scy5pbmNsdWRlcyhjSWR4KSkge1xuICAgICAgICAgICAgdGQuY2xhc3NMaXN0LmFkZCgnY29sLWhsJyk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRyLmFwcGVuZENoaWxkKHRkKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRib2R5LmFwcGVuZENoaWxkKHRyKTtcbiAgICAgIH1cbiAgICAgIHRhYmxlLmFwcGVuZENoaWxkKHRib2R5KTtcbiAgICAgIHRoaXMuc291cmNlQ29udGVudEVsLmFwcGVuZENoaWxkKHRhYmxlKTtcbiAgICB9IGVsc2UgaWYgKGl0ZW0uZXhjZXJwdCkge1xuICAgICAgdGhpcy5zb3VyY2VUaXRsZUVsLnRleHRDb250ZW50ID0gaXRlbS5leGNlcnB0LnNvdXJjZTtcbiAgICAgIGNvbnN0IGJveCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgYm94LmNsYXNzTmFtZSA9ICdleGNlcnB0LWJveCc7XG4gICAgICBib3guaW5uZXJIVE1MID0gcmVuZGVySGlnaGxpZ2h0ZWRUZXh0KFxuICAgICAgICBpdGVtLmV4Y2VycHQudGV4dCxcbiAgICAgICAgaXRlbS5leGNlcnB0LmhpZ2hsaWdodHMsXG4gICAgICAgIHRoaXMucGlubmVkLFxuICAgICAgKTtcbiAgICAgIHRoaXMuc291cmNlQ29udGVudEVsLmFwcGVuZENoaWxkKGJveCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFdmlkZW5jZUNhcmRzKGl0ZW06IENhc2VJdGVtKTogdm9pZCB7XG4gICAgdGhpcy5jYXJkc0dyaWRFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGNhcmQgb2YgaXRlbS5jYXJkcykge1xuICAgICAgY29uc3QgY2FyZEVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYXJ0aWNsZScpO1xuICAgICAgY2FyZEVsLmNsYXNzTmFtZSA9ICdldmlkZW5jZS1jYXJkJztcbiAgICAgIGNhcmRFbC5kYXRhc2V0LmNhcmRJZCA9IGNhcmQuaWQ7XG5cbiAgICAgIGlmICh0aGlzLnNocmVkZGVkSWRzLmhhcyhjYXJkLmlkKSkge1xuICAgICAgICBjYXJkRWwuY2xhc3NMaXN0LmFkZCgnc2hyZWRkZWQnKTtcbiAgICAgICAgY2FyZEVsLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2hyZWRkZWQtc3RhbXBcIj5TSFJFRERFRCBcdTAwQjcgJHtjYXJkLmxhYmVsfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzaHJlZGRlZC1zdWJcIj5EaXN0cmFjdG9yIGVsaW1pbmF0ZWQgKCsyNSBhdWRpdCBib251cyk8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgICAgdGhpcy5jYXJkc0dyaWRFbC5hcHBlbmRDaGlsZChjYXJkRWwpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgdG9wID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICB0b3AuY2xhc3NOYW1lID0gJ2NhcmQtdG9wJztcbiAgICAgIHRvcC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1sZXR0ZXJcIj4ke2NhcmQubGFiZWx9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImNhcmQtc291cmNlLXRhZ1wiPiR7ZXNjYXBlSHRtbChjYXJkLnNvdXJjZVRhZyl9PC9zcGFuPlxuICAgICAgYDtcblxuICAgICAgY29uc3QgYm9keSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgYm9keS5jbGFzc05hbWUgPSAnY2FyZC1ib2R5JztcbiAgICAgIGJvZHkuaW5uZXJIVE1MID0gcmVuZGVySGlnaGxpZ2h0ZWRUZXh0KGNhcmQudGV4dCwgY2FyZC5oaWdobGlnaHRzLCB0aGlzLnBpbm5lZCk7XG5cbiAgICAgIGNvbnN0IGFjdGlvbnMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGFjdGlvbnMuY2xhc3NOYW1lID0gJ2NhcmQtYWN0aW9ucyc7XG5cbiAgICAgIGNvbnN0IHNocmVkQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBzaHJlZEJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBzaHJlZEJ0bi5jbGFzc05hbWUgPSAnYnRuLXNocmVkJztcbiAgICAgIHNocmVkQnRuLnRleHRDb250ZW50ID0gJ1NIUkVEJztcbiAgICAgIHNocmVkQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVTaHJlZChjYXJkLCBjYXJkRWwpKTtcblxuICAgICAgY29uc3QgbG9ja0J0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgbG9ja0J0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBsb2NrQnRuLmNsYXNzTmFtZSA9ICdidG4tbG9jayc7XG4gICAgICBsb2NrQnRuLnRleHRDb250ZW50ID0gJ0xPQ0sgSU4nO1xuICAgICAgbG9ja0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlTG9ja0luKGNhcmQpKTtcblxuICAgICAgYWN0aW9ucy5hcHBlbmRDaGlsZChzaHJlZEJ0bik7XG4gICAgICBhY3Rpb25zLmFwcGVuZENoaWxkKGxvY2tCdG4pO1xuXG4gICAgICBjYXJkRWwuYXBwZW5kQ2hpbGQodG9wKTtcbiAgICAgIGNhcmRFbC5hcHBlbmRDaGlsZChib2R5KTtcbiAgICAgIGNhcmRFbC5hcHBlbmRDaGlsZChhY3Rpb25zKTtcbiAgICAgIHRoaXMuY2FyZHNHcmlkRWwuYXBwZW5kQ2hpbGQoY2FyZEVsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBpbkNsaWNrKGNoaXBJZDogc3RyaW5nLCBldjogTW91c2VFdmVudCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBpbm5lZCB8fCB0aGlzLm92ZXJsYXkgIT09ICdub25lJykgcmV0dXJuO1xuICAgIGNvbnN0IGl0ZW0gPSB0aGlzLmN1cnJlbnRDYXNlKCk7XG4gICAgY29uc3QgY2hpcCA9IGl0ZW0udmFyaWFibGVzLmZpbmQoKHYpID0+IHYuaWQgPT09IGNoaXBJZCk7XG4gICAgaWYgKCFjaGlwKSByZXR1cm47XG5cbiAgICBpZiAoY2hpcC5pc0NvcmUpIHtcbiAgICAgIHRoaXMucGlubmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBpbigpO1xuICAgICAgdGhpcy5meC5zcGF3blBpblB1bHNlKGV2LmNsaWVudFggfHwgd2luZG93LmlubmVyV2lkdGggKiAwLjI1LCBldi5jbGllbnRZIHx8IHdpbmRvdy5pbm5lckhlaWdodCAqIDAuMzUpO1xuICAgICAgdGhpcy5waW5GZWVkYmFja0VsLmNsYXNzTmFtZSA9ICdwaW4tZmVlZGJhY2sgb2snO1xuICAgICAgdGhpcy5waW5GZWVkYmFja0VsLnRleHRDb250ZW50ID0gYFZBUklBQkxFIFBJTk5FRCAoKzUwKTogJHtjaGlwLmhpbnR9YDtcbiAgICAgIHRoaXMucmVuZGVyQ3VycmVudENhc2UoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy53cm9uZ0NoaXBJZHMuYWRkKGNoaXAuaWQpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5UGluUmVqZWN0KCk7XG4gICAgICB0aGlzLnBpbkZlZWRiYWNrRWwuY2xhc3NOYW1lID0gJ3Bpbi1mZWVkYmFjayB3YXJuJztcbiAgICAgIHRoaXMucGluRmVlZGJhY2tFbC50ZXh0Q29udGVudCA9IGBOb3QgdGhlIGNvcmUgdmFyaWFibGUgXHUyMDE0ICR7Y2hpcC5oaW50fWA7XG4gICAgICB0aGlzLnJlbmRlckN1cnJlbnRDYXNlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTaHJlZChjYXJkOiBFdmlkZW5jZUNhcmQsIGNhcmRFbDogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5vdmVybGF5ICE9PSAnbm9uZScgfHwgdGhpcy5zaHJlZGRlZElkcy5oYXMoY2FyZC5pZCkpIHJldHVybjtcblxuICAgIGNvbnN0IHJlY3QgPSBjYXJkRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy5meC5zcGF3blNocmVkU3RyaXBzKHJlY3QpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNocmVkKCk7XG5cbiAgICBpZiAoY2FyZC5pc0NvcnJlY3QpIHtcbiAgICAgIHRoaXMudHJpZ2dlckxvY2tkb3duKFxuICAgICAgICBgQ1JJVElDQUwgU0hSRUQ6IENhcmQgJHtjYXJkLmxhYmVsfSB3YXMgdGhlIGRpcmVjdCBldmlkZW5jZSEgJHtjYXJkLmRpYWdub3N0aWN9YCxcbiAgICAgICk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zaHJlZGRlZElkcy5hZGQoY2FyZC5pZCk7XG4gICAgdGhpcy50b3RhbFNocmVkZGVkICs9IDE7XG4gICAgdGhpcy5yZW5kZXJFdmlkZW5jZUNhcmRzKHRoaXMuY3VycmVudENhc2UoKSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUxvY2tJbihjYXJkOiBFdmlkZW5jZUNhcmQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5vdmVybGF5ICE9PSAnbm9uZScpIHJldHVybjtcblxuICAgIGlmICghY2FyZC5pc0NvcnJlY3QpIHtcbiAgICAgIHRoaXMudHJpZ2dlckxvY2tkb3duKFxuICAgICAgICBgVkFSSUFCTEUgTUlTTUFUQ0ggKENhcmQgJHtjYXJkLmxhYmVsfSk6ICR7Y2FyZC5kaWFnbm9zdGljfWAsXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFN1Y2Nlc3MhXG4gICAgdGhpcy5vdmVybGF5ID0gJ3ZlcmlmaWVkJztcbiAgICB0aGlzLmFwcEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2xvdy10aW1lLWZhZGUnKTtcbiAgICB0aGlzLmZ4LnNldExvd1RpbWVJbnRlbnNpdHkoMCk7XG4gICAgdGhpcy5hdWRpby5wbGF5VmVyaWZ5KCk7XG4gICAgdGhpcy5meC5zcGF3blZlcmlmeVdhdmUod2luZG93LmlubmVyV2lkdGggKiAwLjUsIHdpbmRvdy5pbm5lckhlaWdodCAqIDAuNSk7XG5cbiAgICBjb25zdCBiYXNlUHRzID0gMjAwO1xuICAgIGNvbnN0IHBpblB0cyA9IHRoaXMucGlubmVkID8gNTAgOiAwO1xuICAgIGNvbnN0IHNocmVkUHRzID0gdGhpcy5zaHJlZGRlZElkcy5zaXplICogMjU7XG4gICAgY29uc3QgdGltZUJvbnVzID0gTWF0aC5yb3VuZChNYXRoLm1heCgwLCB0aGlzLnRpbWVMZWZ0KSAqIDIpO1xuICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgY29uc3Qgc3RyZWFrQm9udXMgPSAodGhpcy5zdHJlYWsgLSAxKSAqIDM1O1xuICAgIGNvbnN0IGVhcm5lZCA9IGJhc2VQdHMgKyBwaW5QdHMgKyBzaHJlZFB0cyArIHRpbWVCb251cyArIHN0cmVha0JvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkO1xuXG4gICAgY29uc3QgaXRlbSA9IHRoaXMuY3VycmVudENhc2UoKTtcbiAgICB0aGlzLnJlc3VsdHMucHVzaCh7XG4gICAgICBjYXNlQ29kZTogaXRlbS5jb2RlLFxuICAgICAgdGl0bGU6IGl0ZW0udGl0bGUsXG4gICAgICBtb2RlOiBpdGVtLm1vZGUsXG4gICAgICBjYXRlZ29yeTogaXRlbS5jYXRlZ29yeSxcbiAgICAgIG1pc3Rha2VzOiB0aGlzLmNhc2VNaXN0YWtlcyxcbiAgICAgIHNocmVkZGVkQ291bnQ6IHRoaXMuc2hyZWRkZWRJZHMuc2l6ZSxcbiAgICAgIHRpbWVVc2VkOiBNYXRoLnJvdW5kKE1BWF9USU1FX1BFUl9DQVNFIC0gdGhpcy50aW1lTGVmdCksXG4gICAgICBwb2ludHNFYXJuZWQ6IGVhcm5lZCxcbiAgICB9KTtcblxuICAgIHRoaXMucmVuZGVySHVkKCk7XG5cbiAgICB0aGlzLmZlZWRiYWNrTW9kYWxFbC5jbGFzc05hbWUgPSAncmVzdWx0LW1vZGFsIHZlcmlmaWVkJztcbiAgICB0aGlzLmZlZWRiYWNrU3RhbXBFbC5jbGFzc05hbWUgPSAnc3RhbXAtYmFkZ2UgdmVyaWZpZWQnO1xuICAgIHRoaXMuZmVlZGJhY2tTdGFtcEVsLnRleHRDb250ZW50ID0gJ1ZFUklGSUVEJztcbiAgICB0aGlzLmZlZWRiYWNrRGlhZ0VsLnRleHRDb250ZW50ID0gY2FyZC5kaWFnbm9zdGljO1xuXG4gICAgY29uc3QgcGlsbHMgPSBbXG4gICAgICBgKyR7YmFzZVB0c30gUFJPT0ZgLFxuICAgICAgcGluUHRzID4gMCA/IGArJHtwaW5QdHN9IFBJTk5FRGAgOiBudWxsLFxuICAgICAgc2hyZWRQdHMgPiAwID8gYCske3NocmVkUHRzfSBTSFJFRGAgOiBudWxsLFxuICAgICAgYCske3RpbWVCb251c30gU1BFRURgLFxuICAgICAgc3RyZWFrQm9udXMgPiAwID8gYCske3N0cmVha0JvbnVzfSBTVFJFQUtgIDogbnVsbCxcbiAgICBdLmZpbHRlcihCb29sZWFuKSBhcyBzdHJpbmdbXTtcblxuICAgIHRoaXMuZmVlZGJhY2tCcmVha2Rvd25FbC5pbm5lckhUTUwgPSBwaWxsc1xuICAgICAgLm1hcCgocCkgPT4gYDxzcGFuIGNsYXNzPVwic2NvcmUtcGlsbFwiPiR7cH08L3NwYW4+YClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMuZmVlZGJhY2tBY3Rpb25CdG4udGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy5jYXNlSW5kZXggKyAxIDwgQ0FTRVMubGVuZ3RoID8gJ05FWFQgQ0FTRScgOiAnVklFVyBTSElGVCBERUJSSUVGJztcbiAgICB0aGlzLmZlZWRiYWNrT3ZlcmxheUVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyTG9ja2Rvd24ocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLm92ZXJsYXkgPSAnbG9ja2Rvd24nO1xuICAgIHRoaXMuY2FzZU1pc3Rha2VzICs9IDE7XG4gICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5hcHBFbC5jbGFzc0xpc3QucmVtb3ZlKCdsb3ctdGltZS1mYWRlJyk7XG4gICAgdGhpcy5meC5zZXRMb3dUaW1lSW50ZW5zaXR5KDApO1xuICAgIHRoaXMuZnguc3Bhd25Mb2NrZG93bkZsYXNoKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5TG9ja2Rvd24oKTtcbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuXG4gICAgdGhpcy5mZWVkYmFja01vZGFsRWwuY2xhc3NOYW1lID0gJ3Jlc3VsdC1tb2RhbCBsb2NrZG93bic7XG4gICAgdGhpcy5mZWVkYmFja1N0YW1wRWwuY2xhc3NOYW1lID0gJ3N0YW1wLWJhZGdlIGxvY2tkb3duJztcbiAgICB0aGlzLmZlZWRiYWNrU3RhbXBFbC50ZXh0Q29udGVudCA9ICdURVJNSU5BTCBMT0NLRE9XTic7XG4gICAgdGhpcy5mZWVkYmFja0RpYWdFbC50ZXh0Q29udGVudCA9IHJlYXNvbjtcbiAgICB0aGlzLmZlZWRiYWNrQnJlYWtkb3duRWwuaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwic2NvcmUtcGlsbFwiIHN0eWxlPVwiYm9yZGVyLWNvbG9yOiNlZjQ0NDQ7Y29sb3I6I2ZjYTVhNTtcIj4tMSBJTlRFR1JJVFkgU0VBTCAoJHt0aGlzLmxpdmVzfSBMRUZUKTwvc3Bhbj5gO1xuICAgIHRoaXMuZmVlZGJhY2tBY3Rpb25CdG4udGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy5saXZlcyA+IDAgPyAnUkVTRVQgJiBSRVRSWSBDTEFJTScgOiAnVklFVyBTSElGVCBERUJSSUVGJztcbiAgICB0aGlzLmZlZWRiYWNrT3ZlcmxheUVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVGZWVkYmFja0NvbnRpbnVlKCk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tPdmVybGF5RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMub3ZlcmxheSA9PT0gJ3ZlcmlmaWVkJykge1xuICAgICAgaWYgKHRoaXMuY2FzZUluZGV4ICsgMSA8IENBU0VTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLmxvYWRDYXNlKHRoaXMuY2FzZUluZGV4ICsgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZpbmlzaFNoaWZ0KHRydWUpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLm92ZXJsYXkgPT09ICdsb2NrZG93bicpIHtcbiAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgdGhpcy5maW5pc2hTaGlmdChmYWxzZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGFpbSByZXNldDogcmVzdG9yZSBzaHJlZGRlZCBjYXJkcyBhbmQgdGltZXIgaWYgZXhwaXJlZFxuICAgICAgICB0aGlzLnNocmVkZGVkSWRzLmNsZWFyKCk7XG4gICAgICAgIGlmICh0aGlzLnRpbWVMZWZ0IDw9IDApIHtcbiAgICAgICAgICB0aGlzLnRpbWVMZWZ0ID0gTUFYX1RJTUVfUEVSX0NBU0U7XG4gICAgICAgICAgdGhpcy5sYXN0VGlja1NlY29uZCA9IC0xO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMub3ZlcmxheSA9ICdub25lJztcbiAgICAgICAgdGhpcy5yZW5kZXJIdWQoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJDdXJyZW50Q2FzZSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoU2hpZnQoY29tcGxldGVkQWxsOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMub3ZlcmxheSA9ICdub25lJztcbiAgICB0aGlzLmFwcEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2xvdy10aW1lLWZhZGUnKTtcbiAgICB0aGlzLmZ4LnNldExvd1RpbWVJbnRlbnNpdHkoMCk7XG4gICAgdGhpcy5kZXNrR3JpZEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQmFyRWwuc3R5bGUuZGlzcGxheSA9ICdub25lJztcblxuICAgIGNvbnN0IGZpcnN0VHJ5Q2xlYW4gPSB0aGlzLnJlc3VsdHMuZmlsdGVyKChyKSA9PiByLm1pc3Rha2VzID09PSAwKS5sZW5ndGg7XG4gICAgY29uc3QgZGVub20gPSBNYXRoLm1heCgxLCB0aGlzLnJlc3VsdHMubGVuZ3RoICsgKGNvbXBsZXRlZEFsbCA/IDAgOiAxKSk7XG4gICAgY29uc3QgYWNjdXJhY3kgPSBNYXRoLnJvdW5kKChmaXJzdFRyeUNsZWFuIC8gZGVub20pICogMTAwKTtcblxuICAgIHRoaXMuZGVicmllZlRpdGxlRWwudGV4dENvbnRlbnQgPSBjb21wbGV0ZWRBbGwgPyAnQVVESVQgU0hJRlQgQ09NUExFVEUnIDogJ1RFUk1JTkFMIExPQ0tFRCBPVVQnO1xuICAgIHRoaXMuZGVicmllZlN1YkVsLnRleHRDb250ZW50ID0gY29tcGxldGVkQWxsXG4gICAgICA/ICdBbGwgdGVuIHJlc2VhcmNoIGNsYWltcyB2ZXJpZmllZCB3aXRoIHByZWNpc2lvbiB2YXJpYWJsZSBhbGlnbm1lbnQuJ1xuICAgICAgOiAnSW50ZWdyaXR5IHNlYWxzIGRlcGxldGVkIGJlZm9yZSBzaGlmdCBjb21wbGV0aW9uLiBSZXZpZXcgeW91ciBsZWRnZXIgYW5kIHJldHJ5Lic7XG5cbiAgICB0aGlzLnN0YXRTY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuc3RhdEFjY0VsLnRleHRDb250ZW50ID0gYCR7YWNjdXJhY3l9JWA7XG4gICAgdGhpcy5zdGF0Q2xlYXJlZEVsLnRleHRDb250ZW50ID0gYCR7dGhpcy5yZXN1bHRzLmxlbmd0aH0vJHtDQVNFUy5sZW5ndGh9YDtcbiAgICB0aGlzLnN0YXRTaHJlZGRlZEVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMudG90YWxTaHJlZGRlZCk7XG5cbiAgICBpZiAodGhpcy5yZXN1bHRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5kZWJyaWVmTGVkZ2VyRWwuaW5uZXJIVE1MID1cbiAgICAgICAgJzxkaXYgY2xhc3M9XCJsZWRnZXItcm93XCI+PHNwYW4+Tm8gY2FzZXMgdmVyaWZpZWQgdGhpcyBzaGlmdC48L3NwYW4+PHNwYW4+XHUyMDE0PC9zcGFuPjwvZGl2Pic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZGVicmllZkxlZGdlckVsLmlubmVySFRNTCA9IHRoaXMucmVzdWx0c1xuICAgICAgICAubWFwKFxuICAgICAgICAgIChyKSA9PiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuPjxzdHJvbmc+JHtyLmNhc2VDb2RlfTwvc3Ryb25nPiBcdTAwQjcgJHtlc2NhcGVIdG1sKHIudGl0bGUpfSAoJHtyLm1vZGV9KTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIHN0eWxlPVwiY29sb3I6JHtyLm1pc3Rha2VzID09PSAwID8gJyMzNGQzOTknIDogJyNmY2QzNGQnfTtcIj5cbiAgICAgICAgICAgICAgJHtyLm1pc3Rha2VzID09PSAwID8gJ0NMRUFOJyA6IGAke3IubWlzdGFrZXN9IEVSUmB9IFx1MDBCNyArJHtyLnBvaW50c0Vhcm5lZH1cbiAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5gLFxuICAgICAgICApXG4gICAgICAgIC5qb2luKCcnKTtcbiAgICB9XG5cbiAgICB0aGlzLmRlYnJpZWZPdmVybGF5RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICAvLyBQZXJzaXN0IHJlY29yZHNcbiAgICBjb25zdCBuZXh0UmVjb3JkczogU2F2ZWRSZWNvcmRzID0ge1xuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnJlY29yZHMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIGJlc3RBY2N1cmFjeTogTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3RBY2N1cmFjeSwgYWNjdXJhY3kpLFxuICAgICAgY2FzZXNBdWRpdGVkOiB0aGlzLnJlY29yZHMuY2FzZXNBdWRpdGVkICsgdGhpcy5yZXN1bHRzLmxlbmd0aCxcbiAgICB9O1xuICAgIHRoaXMucmVjb3JkcyA9IG5leHRSZWNvcmRzO1xuICAgIHRoaXMucmVuZGVyVGl0bGVSZWNvcmRzKCk7XG4gICAgdm9pZCBzYXZlU3RhdGUoUkVDT1JEU19LRVksIG5leHRSZWNvcmRzKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZnguc3RlcChkdCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLm92ZXJsYXkgPT09ICdub25lJyAmJiAhdGhpcy5wYXVzZWQpIHtcbiAgICAgIGNvbnN0IHByZXZTZWMgPSBNYXRoLmNlaWwodGhpcy50aW1lTGVmdCk7XG4gICAgICB0aGlzLnRpbWVMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lTGVmdCAtIGR0KTtcbiAgICAgIGNvbnN0IGN1cnJTZWMgPSBNYXRoLmNlaWwodGhpcy50aW1lTGVmdCk7XG5cbiAgICAgIGlmICh0aGlzLnRpbWVMZWZ0IDw9IExPV19USU1FX1RIUkVTSE9MRCAmJiB0aGlzLnRpbWVMZWZ0ID4gMCkge1xuICAgICAgICBjb25zdCBpbnRlbnNpdHkgPSAxIC0gdGhpcy50aW1lTGVmdCAvIExPV19USU1FX1RIUkVTSE9MRDtcbiAgICAgICAgdGhpcy5meC5zZXRMb3dUaW1lSW50ZW5zaXR5KDAuMzUgKyBpbnRlbnNpdHkgKiAwLjY1KTtcbiAgICAgICAgdGhpcy5hcHBFbC5jbGFzc0xpc3QuYWRkKCdsb3ctdGltZS1mYWRlJyk7XG4gICAgICAgIGlmIChjdXJyU2VjICE9PSB0aGlzLmxhc3RUaWNrU2Vjb25kICYmIGN1cnJTZWMgPD0gTE9XX1RJTUVfVEhSRVNIT0xEKSB7XG4gICAgICAgICAgdGhpcy5sYXN0VGlja1NlY29uZCA9IGN1cnJTZWM7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5VGljayhjdXJyU2VjIDw9IDUpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZ4LnNldExvd1RpbWVJbnRlbnNpdHkoMCk7XG4gICAgICAgIHRoaXMuYXBwRWwuY2xhc3NMaXN0LnJlbW92ZSgnbG93LXRpbWUtZmFkZScpO1xuICAgICAgfVxuXG4gICAgICBpZiAoY3VyclNlYyAhPT0gcHJldlNlYykge1xuICAgICAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy50aW1lTGVmdCA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckxvY2tkb3duKFxuICAgICAgICAgICdBVURJVCBDTE9DSyBFWFBJUkVEOiBUaGUgY2FzZSB0aW1lciByYW4gb3V0IGJlZm9yZSBldmlkZW5jZSB3YXMgbG9ja2VkIGluLiBDbGFpbSBjbG9jayByZXNldC4nLFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9vcChub3c6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCAobm93IC0gdGhpcy5sYXN0RnJhbWVUaW1lKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RGcmFtZVRpbWUgPSBub3c7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgdGhpcy5meC5yZW5kZXIoKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0KSA9PiB0aGlzLmxvb3AodCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5yZWNvcmRzLmhpZ2hTY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgbWF4TGl2ZXM6IE1BWF9MSVZFUyxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBjYXNlSW5kZXg6IHRoaXMuY2FzZUluZGV4LFxuICAgICAgdG90YWxDYXNlczogQ0FTRVMubGVuZ3RoLFxuICAgICAgcGlubmVkOiB0aGlzLnBpbm5lZCxcbiAgICAgIHRpbWVMZWZ0OiBOdW1iZXIodGhpcy50aW1lTGVmdC50b0ZpeGVkKDIpKSxcbiAgICAgIG1heFRpbWU6IE1BWF9USU1FX1BFUl9DQVNFLFxuICAgICAgc2hyZWRkZWRJZHM6IEFycmF5LmZyb20odGhpcy5zaHJlZGRlZElkcyksXG4gICAgICBvdmVybGF5OiB0aGlzLm92ZXJsYXksXG4gICAgICBwYXVzZWQ6IHRoaXMucGF1c2VkLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChNYXRoLmFicyhzZWNvbmRzKSAvIDAuMDUpKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5meC5yZW5kZXIoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5kb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICBjb25zdCBib290ID0gKCkgPT4gbmV3IENsYWltRXZpZGVuY2VWYXVsdEFwcCgpO1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB2b2lkIGRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oYm9vdCk7XG4gIH0gZWxzZSB7XG4gICAgYm9vdCgpO1xuICB9XG59KTtcbiJdLAogICJtYXBwaW5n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
