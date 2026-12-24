import type { CaseItem } from './types';

export const CASES: CaseItem[] = [
  {
    id: 'urban-canopy',
    code: 'VAULT-01',
    category: 'QUANTITATIVE',
    mode: 'SUPPORT',
    title: 'Urban Tree Canopy & Surface Heat',
    researcher: 'Dr. M. Alvarez · Urban Climatology',
    hypothesis:
      'Increasing street-level tree canopy directly lowers peak summer pavement temperatures across metropolitan districts, independent of annual rainfall.',
    coreVariableSummary: 'Tree Canopy % ↔ Peak Pavement Temp',
    variables: [
      {
        id: 'v-core',
        label: 'Tree Canopy % → Peak Pavement Temp',
        isCore: true,
        hint: 'Core causal relationship tested by the hypothesis.',
      },
      {
        id: 'v-rain',
        label: 'Annual Rainfall Totals',
        isCore: false,
        hint: 'Peripheral control variable — the claim says cooling works independent of rainfall.',
      },
      {
        id: 'v-pop',
        label: 'District Building Density',
        isCore: false,
        hint: 'Not part of the researcher’s core claim.',
      },
    ],
    table: {
      title: 'METRO DISTRICT SUMMER THERMAL AUDIT (JULY)',
      columns: ['District', 'Tree Canopy', 'Peak Pavement', 'Annual Rain'],
      rows: [
        ['Northgate', '12%', '54.2°C', '890 mm'],
        ['Cedarbrook', '38%', '41.6°C', '885 mm'],
        ['Harborview', '14%', '53.1°C', '1,120 mm'],
        ['Oakridge', '41%', '39.8°C', '860 mm'],
      ],
      highlightCols: [1, 2],
    },
    cards: [
      {
        id: 'c1',
        label: 'A',
        sourceTag: 'DATA FINDING · RAINFALL',
        text: 'Harborview receives 260 mm more annual rainfall than Oakridge, making it the wettest district in the regional survey.',
        isCorrect: false,
        highlights: [{ phrase: 'annual rainfall', kind: 'amber' }],
        diagnostic:
          'Accurate to the table, but it only compares rainfall totals without linking tree canopy to pavement temperature.',
      },
      {
        id: 'c2',
        label: 'B',
        sourceTag: 'DATA FINDING · CANOPY VS. TEMP',
        text: 'Cedarbrook and Oakridge maintain nearly triple the tree canopy of Northgate (38–41% vs. 12%) and record peak pavement temperatures 12.6°C to 14.4°C cooler despite similar rainfall.',
        isCorrect: true,
        highlights: [
          { phrase: 'tree canopy', kind: 'cyan' },
          { phrase: 'peak pavement temperatures', kind: 'cyan' },
          { phrase: 'despite similar rainfall', kind: 'amber' },
        ],
        diagnostic:
          'Directly links higher tree canopy to dramatically lower peak pavement temperatures while holding rainfall nearly constant.',
      },
      {
        id: 'c3',
        label: 'C',
        sourceTag: 'DATA FINDING · EXTREMES',
        text: 'Every surveyed district recorded peak July pavement temperatures above 39°C, confirming severe urban heat across the region.',
        isCorrect: false,
        highlights: [{ phrase: 'peak July pavement temperatures', kind: 'cyan' }],
        diagnostic:
          'True summary of regional heat, but it never connects temperature differences to tree canopy coverage.',
      },
      {
        id: 'c4',
        label: 'D',
        sourceTag: 'DATA FINDING · NORTHGATE',
        text: 'Northgate and Harborview have almost identical canopy percentages (12% and 14%) even though their rainfall differs by 230 mm.',
        isCorrect: false,
        highlights: [
          { phrase: 'canopy percentages', kind: 'cyan' },
          { phrase: 'rainfall differs', kind: 'amber' },
        ],
        diagnostic:
          'Compares two low-canopy districts on rainfall, but omits the temperature drop needed to prove canopy causes cooling.',
      },
    ],
  },
  {
    id: 'glass-conservatory',
    code: 'VAULT-02',
    category: 'LITERARY',
    mode: 'SUPPORT',
    title: 'Quiet Defiance in "The Glass Conservatory"',
    researcher: 'Prof. H. Sato · Literary Analysis',
    hypothesis:
      'In the novel, Eleanor’s refusal to trim the wild ivy along the greenhouse rafters symbolizes her quiet resistance to her uncle’s rigid household control.',
    coreVariableSummary: 'Untrimmed Ivy ↔ Resistance to Uncle’s Control',
    variables: [
      {
        id: 'v-arch',
        label: 'Conservatory Architecture',
        isCore: false,
        hint: 'Setting detail — does not capture Eleanor’s motive or resistance.',
      },
      {
        id: 'v-core',
        label: 'Untrimmed Ivy → Resistance to Control',
        isCore: true,
        hint: 'Core symbolic link between Eleanor’s action and her defiance.',
      },
      {
        id: 'v-season',
        label: 'Autumn Weather Shifts',
        isCore: false,
        hint: 'Atmospheric background, not the symbolic conflict.',
      },
    ],
    excerpt: {
      source: 'FROM "THE GLASS CONSERVATORY" (CH. 4)',
      text: 'Uncle Arthur governed the estate by ledger and plumb line—every hedge squared, every meal rung to the minute. Only under the misty glass roof did Eleanor keep her own counsel, tending the ferns while letting the dark ivy climb unchecked.',
      highlights: [
        { phrase: 'governed the estate by ledger', kind: 'amber' },
        { phrase: 'dark ivy climb unchecked', kind: 'cyan' },
      ],
    },
    cards: [
      {
        id: 'c1',
        label: 'A',
        sourceTag: 'QUOTE · CH. 4, P. 62',
        text: '“The iron ribs of the conservatory caught the pale October sun, casting a lattice of amber light across the damp flagstones.”',
        isCorrect: false,
        highlights: [{ phrase: 'conservatory', kind: 'amber' }],
        diagnostic:
          'Vivid imagery of the setting, but it mentions neither the ivy nor Eleanor’s defiance toward her uncle.',
      },
      {
        id: 'c2',
        label: 'B',
        sourceTag: 'QUOTE · CH. 4, P. 65',
        text: '“Uncle Arthur checked his pocket watch twice before dinner, frowning whenever the soup arrived thirty seconds behind the parlor chime.”',
        isCorrect: false,
        highlights: [{ phrase: 'Uncle Arthur', kind: 'amber' }],
        diagnostic:
          'Establishes Uncle Arthur’s strictness, yet fails to show Eleanor resisting him through the ivy.',
      },
      {
        id: 'c3',
        label: 'C',
        sourceTag: 'QUOTE · CH. 4, P. 68',
        text: '“Each time Arthur ordered the shears brought out, Eleanor hid the ladder; she wanted at least one living thing beneath his roof that refused to grow in straight lines.”',
        isCorrect: true,
        highlights: [
          { phrase: 'ordered the shears', kind: 'amber' },
          { phrase: 'hid the ladder', kind: 'cyan' },
          { phrase: 'refused to grow in straight lines', kind: 'cyan' },
        ],
        diagnostic:
          'Directly proves Eleanor deliberately leaves the ivy untrimmed as a quiet act of defiance against her uncle’s rigid order.',
      },
      {
        id: 'c4',
        label: 'D',
        sourceTag: 'QUOTE · CH. 4, P. 71',
        text: '“Eleanor knew the Latin names of forty varieties of fern, having memorized her mother’s pressed botanical notebooks as a child.”',
        isCorrect: false,
        highlights: [{ phrase: 'botanical notebooks', kind: 'amber' }],
        diagnostic:
          'Shows Eleanor’s botanical knowledge, not her symbolic resistance via the untrimmed ivy.',
      },
    ],
  },
  {
    id: 'pollinator-yield',
    code: 'VAULT-03',
    category: 'QUANTITATIVE',
    mode: 'WEAKEN',
    title: 'Wildflower Borders & Crop Yield',
    researcher: 'Dr. R. Okafor · Agroecology',
    hypothesis:
      'Widening native wildflower border strips around berry fields consistently produces proportional increases in total harvest yield.',
    coreVariableSummary: 'Wider Border Strip ↛ Higher Harvest Yield',
    variables: [
      {
        id: 'v-bees',
        label: 'Bee Species Richness Alone',
        isCore: false,
        hint: 'The claim is specifically about total harvest yield, not just bee counts.',
      },
      {
        id: 'v-core',
        label: 'Strip Width → Proportional Harvest Yield',
        isCore: true,
        hint: 'To WEAKEN, find where wider strips fail to increase harvest yield.',
      },
      {
        id: 'v-soil',
        label: 'Soil pH Calibration',
        isCore: false,
        hint: 'Not measured in the claim’s causal link.',
      },
    ],
    table: {
      title: 'BERRY FARM BORDER TRIAL (4 EQUAL-ACREAGE PLOTS)',
      columns: ['Plot', 'Wildflower Strip', 'Bee Species', 'Harvest Yield'],
      rows: [
        ['Plot A', '0 m (Control)', '6', '4.1 tons'],
        ['Plot B', '3 m wide', '13', '4.9 tons'],
        ['Plot C', '6 m wide', '19', '5.6 tons'],
        ['Plot D', '12 m wide', '22', '4.7 tons'],
      ],
      highlightCols: [1, 3],
    },
    cards: [
      {
        id: 'c1',
        label: 'A',
        sourceTag: 'DATA FINDING · PLOT C',
        text: 'Plot C, bordered by a 6-meter wildflower strip, produced 1.5 tons more berries than the control plot with no border.',
        isCorrect: false,
        highlights: [
          { phrase: '6-meter wildflower strip', kind: 'cyan' },
          { phrase: '1.5 tons more berries', kind: 'cyan' },
        ],
        diagnostic:
          'This actually SUPPORTS the hypothesis instead of WEAKENING it—watch the audit directive!',
      },
      {
        id: 'c2',
        label: 'B',
        sourceTag: 'DATA FINDING · BEE COUNT',
        text: 'Native bee species richness increased steadily at every step, climbing from 6 species in Plot A to 22 species in Plot D.',
        isCorrect: false,
        highlights: [{ phrase: 'Native bee species', kind: 'amber' }],
        diagnostic:
          'Tracks bee diversity rather than harvest yield, and shows a consistent rise rather than a counterexample.',
      },
      {
        id: 'c3',
        label: 'C',
        sourceTag: 'DATA FINDING · PLOT D DROP',
        text: 'Doubling the wildflower strip from 6 m in Plot C to 12 m in Plot D caused total harvest yield to drop from 5.6 tons down to 4.7 tons.',
        isCorrect: true,
        highlights: [
          { phrase: 'Doubling the wildflower strip', kind: 'cyan' },
          { phrase: 'harvest yield to drop', kind: 'cyan' },
        ],
        diagnostic:
          'Directly refutes the claim of consistent proportional yield gains: the widest strip (12 m) yielded less than the 6 m strip.',
      },
      {
        id: 'c4',
        label: 'D',
        sourceTag: 'DATA FINDING · CONTROL',
        text: 'Plot A had the smallest bee population and the lowest overall harvest yield of all four experimental fields.',
        isCorrect: false,
        highlights: [{ phrase: 'lowest overall harvest yield', kind: 'cyan' }],
        diagnostic:
          'Consistent with the hypothesis rather than undermining it.',
      },
    ],
  },
  {
    id: 'vent-shrimp',
    code: 'VAULT-04',
    category: 'SCIENTIFIC',
    mode: 'SUPPORT',
    title: 'Hydrothermal Vent Shrimp Navigation',
    researcher: 'Dr. L. Lindqvist · Marine Biology',
    hypothesis:
      'Blind hydrothermal vent shrimp (Rimicaris) use their reflective dorsal organ to detect faint near-infrared thermal glow from superheated vents rather than relying on chemical trails alone.',
    coreVariableSummary: 'Dorsal Organ ↔ Near-Infrared Vent Glow',
    variables: [
      {
        id: 'v-core',
        label: 'Dorsal Organ → Infrared Light Detection',
        isCore: true,
        hint: 'Core biological mechanism being verified.',
      },
      {
        id: 'v-depth',
        label: 'Ocean Trench Water Pressure',
        isCore: false,
        hint: 'Environmental context, not the sensory mechanism.',
      },
      {
        id: 'v-diet',
        label: 'Symbiotic Gill Bacteria',
        isCore: false,
        hint: 'Feeding ecology, unrelated to infrared navigation.',
      },
    ],
    excerpt: {
      source: 'FIELD BRIEF · MID-ATLANTIC RIDGE (3,600 M)',
      text: 'At 3,600 meters below sea level, sunlight cannot penetrate, yet 350°C black-smoker vents emit dim long-wavelength thermal radiation. Adult Rimicaris lack eyestalks and instead carry a bright white lobe beneath their carapace.',
      highlights: [
        { phrase: 'thermal radiation', kind: 'cyan' },
        { phrase: 'white lobe beneath their carapace', kind: 'cyan' },
      ],
    },
    cards: [
      {
        id: 'c1',
        label: 'A',
        sourceTag: 'LAB NOTE · COLONY DENSITY',
        text: 'Submersible footage recorded over 2,500 shrimp per square meter clustering tightly along the mineral chimneys of active vents.',
        isCorrect: false,
        highlights: [{ phrase: 'clustering tightly', kind: 'amber' }],
        diagnostic:
          'Shows where shrimp gather, but does not prove whether they navigate via infrared light or chemical cues.',
      },
      {
        id: 'c2',
        label: 'B',
        sourceTag: 'LAB NOTE · ELECTROPHYSIOLOGY',
        text: 'Retinal pigments extracted from the dorsal organ fired measurable electrical nerve impulses specifically when exposed to dim long-wavelength light matching vent glow, even in chemically neutral water.',
        isCorrect: true,
        highlights: [
          { phrase: 'dorsal organ', kind: 'cyan' },
          { phrase: 'dim long-wavelength light', kind: 'cyan' },
          { phrase: 'chemically neutral water', kind: 'amber' },
        ],
        diagnostic:
          'Directly confirms the dorsal organ detects faint vent-spectrum light independently of chemical trails.',
      },
      {
        id: 'c3',
        label: 'C',
        sourceTag: 'LAB NOTE · TEMPERATURE',
        text: 'Water temperatures drop from 350°C at the vent orifice to 2°C just one meter away, creating steep thermal gradients.',
        isCorrect: false,
        highlights: [{ phrase: 'steep thermal gradients', kind: 'amber' }],
        diagnostic:
          'Describes vent physics, but provides no evidence that the shrimp’s dorsal organ senses infrared radiation.',
      },
      {
        id: 'c4',
        label: 'D',
        sourceTag: 'LAB NOTE · LARVAE',
        text: 'Juvenile Rimicaris possess small stalked eyes that gradually degenerate as the shrimp settle near deep vents.',
        isCorrect: false,
        highlights: [{ phrase: 'stalked eyes', kind: 'amber' }],
        diagnostic:
          'Interesting anatomical fact, but it does not demonstrate infrared detection by the adult dorsal organ.',
      },
    ],
  },
  {
    id: 'remote-focus',
    code: 'VAULT-05',
    category: 'QUANTITATIVE',
    mode: 'WEAKEN',
    title: 'Remote Days & Deep-Focus Hours',
    researcher: 'Dr. K. Patel · Organizational Science',
    hypothesis:
      'Allowing employees more remote workdays per week directly guarantees higher daily uninterrupted focus hours across every department.',
    coreVariableSummary: 'More Remote Days ↛ Higher Focus Hours',
    variables: [
      {
        id: 'v-sat',
        label: 'Job Satisfaction Scores',
        isCore: false,
        hint: 'Satisfaction is a different outcome variable than uninterrupted focus hours.',
      },
      {
        id: 'v-core',
        label: 'Remote Days/Wk → Uninterrupted Focus Hrs',
        isCore: true,
        hint: 'To WEAKEN, find a team with more remote days but fewer focus hours.',
      },
      {
        id: 'v-head',
        label: 'Department Commute Length',
        isCore: false,
        hint: 'Not included in the claim or data table.',
      },
    ],
    table: {
      title: 'QUARTERLY WORKFLOW TELEMETRY BY DEPARTMENT',
      columns: ['Department', 'Remote Days', 'Focus Hrs/Day', 'Satisfaction'],
      rows: [
        ['Operations', '1 day/wk', '2.8 hrs', '74%'],
        ['Design', '2 days/wk', '4.6 hrs', '83%'],
        ['Analytics', '3 days/wk', '4.1 hrs', '86%'],
        ['Engineering', '4 days/wk', '3.2 hrs', '89%'],
      ],
      highlightCols: [1, 2],
    },
    cards: [
      {
        id: 'c1',
        label: 'A',
        sourceTag: 'DATA FINDING · SATISFACTION',
        text: 'Employee job satisfaction climbed monotonically with remote flexibility, peaking at 89% in Engineering.',
        isCorrect: false,
        highlights: [{ phrase: 'job satisfaction', kind: 'amber' }],
        diagnostic:
          'Tracks job satisfaction, not uninterrupted focus hours—irrelevant to weakening the focus-hour claim.',
      },
      {
        id: 'c2',
        label: 'B',
        sourceTag: 'DATA FINDING · DESIGN VS. ENG',
        text: 'Engineering worked twice as many remote days as Design (4 vs. 2 days/wk) yet logged 1.4 fewer uninterrupted focus hours per day (3.2 vs. 4.6 hrs).',
        isCorrect: true,
        highlights: [
          { phrase: 'twice as many remote days', kind: 'cyan' },
          { phrase: '1.4 fewer uninterrupted focus hours', kind: 'cyan' },
        ],
        diagnostic:
          'Directly undermines the claim: more remote days in Engineering coincided with substantially fewer focus hours than Design.',
      },
      {
        id: 'c3',
        label: 'C',
        sourceTag: 'DATA FINDING · OPERATIONS',
        text: 'Operations had the fewest remote days (1 day/wk) and also recorded the lowest daily focus hours (2.8 hrs).',
        isCorrect: false,
        highlights: [
          { phrase: 'fewest remote days', kind: 'cyan' },
          { phrase: 'lowest daily focus hours', kind: 'cyan' },
        ],
        diagnostic:
          'This data point aligns with the hypothesis rather than weakening it.',
      },
      {
        id: 'c4',
        label: 'D',
        sourceTag: 'DATA FINDING · ANALYTICS',
        text: 'Analytics averaged over 4 hours of uninterrupted focus while working remotely three days each week.',
        isCorrect: false,
        highlights: [{ phrase: 'over 4 hours of uninterrupted focus', kind: 'cyan' }],
        diagnostic:
          'On its own, Analytics’s figure looks positive and fails to highlight the downward reversal against Design.',
      },
    ],
  },
  {
    id: 'meridian-salt',
    code: 'VAULT-06',
    category: 'LITERARY',
    mode: 'WEAKEN',
    title: 'The Cartographer’s Doubt in "Meridian of Salt"',
    researcher: 'Dr. E. Vance · Modern Fiction Studies',
    hypothesis:
      'A literary critic argues that throughout "Meridian of Salt," the narrator regards his late father’s hand-inked sea charts with unquestioning reverence and treats them as infallible guides.',
    coreVariableSummary: 'Narrator’s Attitude ↛ Unquestioning Trust in Charts',
    variables: [
      {
        id: 'v-core',
        label: 'Narrator’s Doubt ↔ Father’s Sea Charts',
        isCore: true,
        hint: 'To WEAKEN the critic’s claim, find evidence of doubt or correction.',
      },
      {
        id: 'v-ink',
        label: 'Map Paper & Drafting Tools',
        isCore: false,
        hint: 'Physical description of tools does not contradict reverence.',
      },
      {
        id: 'v-crew',
        label: 'Harbor Weather Conditions',
        isCore: false,
        hint: 'Unrelated to the narrator’s trust in his father’s charts.',
      },
    ],
    excerpt: {
      source: 'FROM "MERIDIAN OF SALT" (CH. 7)',
      text: 'The brass map chest still smelled of cedar and salt spray. Visitors from the maritime guild spoke of my father’s charts in hushed tones, admiring the steady copperplate lettering along every shoal and headland.',
      highlights: [
        { phrase: 'father’s charts', kind: 'cyan' },
        { phrase: 'hushed tones', kind: 'amber' },
      ],
    },
    cards: [
      {
        id: 'c1',
        label: 'A',
        sourceTag: 'QUOTE · CH. 7, P. 112',
        text: '“I kept the linen roll wrapped in oilskin whenever squalls battered the cabin skylight, careful not to let a single drop blur the margins.”',
        isCorrect: false,
        highlights: [{ phrase: 'careful not to let a single drop', kind: 'amber' }],
        diagnostic:
          'Shows care for preserving the charts, which actually supports reverence rather than weakening it.',
      },
      {
        id: 'c2',
        label: 'B',
        sourceTag: 'QUOTE · CH. 7, P. 115',
        text: '“My father had spent thirty winters sounding the northern straits with a weighted hemp line and a pocket sextant.”',
        isCorrect: false,
        highlights: [{ phrase: 'thirty winters sounding', kind: 'amber' }],
        diagnostic:
          'Describes the father’s career, not the narrator’s skepticism toward the charts’ accuracy.',
      },
      {
        id: 'c3',
        label: 'C',
        sourceTag: 'QUOTE · CH. 7, P. 119',
        text: '“Only after the harbor pilots departed did I take a faint graphite pencil to his inked reef lines, shifting three sandbars that he had stubbornly misdrawn by half a league.”',
        isCorrect: true,
        highlights: [
          { phrase: 'graphite pencil to his inked reef lines', kind: 'cyan' },
          { phrase: 'stubbornly misdrawn', kind: 'cyan' },
        ],
        diagnostic:
          'Directly contradicts “unquestioning reverence”: the narrator privately corrects errors his father stubbornly misdrew.',
      },
      {
        id: 'c4',
        label: 'D',
        sourceTag: 'QUOTE · CH. 7, P. 121',
        text: '“Even the guild’s senior surveyor conceded that no younger draftsman could match the elegance of my father’s compass roses.”',
        isCorrect: false,
        highlights: [{ phrase: 'elegance of my father’s compass roses', kind: 'amber' }],
        diagnostic:
          'Reflects a surveyor’s praise for the map artistry, not the narrator questioning its accuracy.',
      },
    ],
  },
  {
    id: 'bio-polymer',
    code: 'VAULT-07',
    category: 'QUANTITATIVE',
    mode: 'SUPPORT',
    title: 'Biodegradable Polymer Compost Threshold',
    researcher: 'Dr. T. Nguyen · Materials Chemistry',
    hypothesis:
      'High-starch packaging blends break down rapidly only when exposed to industrial composting temperatures above 55°C; at lower backyard temperatures, their breakdown stalls dramatically.',
    coreVariableSummary: 'High-Starch Blend × Temp (>55°C vs <55°C) → Breakdown Days',
    variables: [
      {
        id: 'v-tensile',
        label: 'Dry Tensile Strength (MPa)',
        isCore: false,
        hint: 'Mechanical durability is not part of the composting temperature claim.',
      },
      {
        id: 'v-core',
        label: 'High-Starch × Temp Threshold → Breakdown Speed',
        isCore: true,
        hint: 'Needs the SAME high-starch blend compared across low vs. >55°C temp.',
      },
      {
        id: 'v-cost',
        label: 'Polymer Manufacturing Cost',
        isCore: false,
        hint: 'Not tracked in the hypothesis or dataset.',
      },
    ],
    table: {
      title: 'POLYMER FILM COMPOST DEGRADATION LAB',
      columns: ['Blend', 'Starch %', 'Compost Temp', 'Days to 90% Decay'],
      rows: [
        ['Blend L-40', '20%', '40°C', '210 days'],
        ['Blend L-60', '20%', '60°C', '165 days'],
        ['Blend H-40', '70%', '40°C', '185 days'],
        ['Blend H-60', '70%', '60°C', '24 days'],
      ],
      highlightCols: [1, 2, 3],
    },
    cards: [
      {
        id: 'c1',
        label: 'A',
        sourceTag: 'DATA FINDING · LOW STARCH',
        text: 'Raising the temperature from 40°C to 60°C reduced the decay time of the 20%-starch blend from 210 days to 165 days.',
        isCorrect: false,
        highlights: [{ phrase: '20%-starch blend', kind: 'amber' }],
        diagnostic:
          'Focuses on the low-starch blend rather than demonstrating the dramatic threshold effect in high-starch blends.',
      },
      {
        id: 'c2',
        label: 'B',
        sourceTag: 'DATA FINDING · HIGH-STARCH SPLIT',
        text: 'The 70%-starch blend decomposed in just 24 days at 60°C, but required 185 days—more than seven times longer—when composted at 40°C.',
        isCorrect: true,
        highlights: [
          { phrase: '70%-starch blend', kind: 'cyan' },
          { phrase: '24 days at 60°C', kind: 'cyan' },
          { phrase: '185 days', kind: 'amber' },
          { phrase: '40°C', kind: 'amber' },
        ],
        diagnostic:
          'Directly isolates the high-starch blend across the 55°C threshold, proving rapid breakdown only occurs at 60°C.',
      },
      {
        id: 'c3',
        label: 'C',
        sourceTag: 'DATA FINDING · 40°C PAIR',
        text: 'At 40°C, both low-starch and high-starch blends remained largely intact for more than five months.',
        isCorrect: false,
        highlights: [{ phrase: 'At 40°C', kind: 'amber' }],
        diagnostic:
          'Only shows the slow 40°C half—omits the rapid >55°C breakdown required to confirm the full claim.',
      },
      {
        id: 'c4',
        label: 'D',
        sourceTag: 'DATA FINDING · FASTEST ROW',
        text: 'Blend H-60 achieved the shortest decomposition period of any film tested in the entire four-trial study.',
        isCorrect: false,
        highlights: [{ phrase: 'shortest decomposition period', kind: 'cyan' }],
        diagnostic:
          'Doesn’t show that the same high-starch blend stalls at lower temperatures—could just mean high starch is always fast.',
      },
    ],
  },
  {
    id: 'urban-songbirds',
    code: 'VAULT-08',
    category: 'SCIENTIFIC',
    mode: 'WEAKEN',
    title: 'Urban Songbird Pitch Adaptation',
    researcher: 'Dr. S. Kowalski · Bioacoustics',
    hypothesis:
      'Migratory songbirds nesting in cities sing at a higher minimum pitch solely as an immediate, real-time reflex to avoid being drowned out by ongoing low-frequency traffic noise.',
    coreVariableSummary: 'High Pitch ↛ Solely Real-Time Traffic Noise Reflex',
    variables: [
      {
        id: 'v-core',
        label: 'High Pitch ↔ Ongoing Traffic Noise Only',
        isCore: true,
        hint: 'To WEAKEN, show high pitch persists even without ongoing traffic noise.',
      },
      {
        id: 'v-diet',
        label: 'Urban Insect Availability',
        isCore: false,
        hint: 'Foraging ecology does not address why vocal pitch stays elevated.',
      },
      {
        id: 'v-nest',
        label: 'Nesting Height on Buildings',
        isCore: false,
        hint: 'Spatial habit, not the acoustic trigger of pitch.',
      },
    ],
    excerpt: {
      source: 'BIOACOUSTICS SUMMARY · SPRING MIGRATION',
      text: 'Recordings across twelve metropolitan corridors show city-dwelling finches singing 400 Hz higher than rural conspecifics. Researchers debated whether birds adjust pitch on the fly whenever traffic roars, or retain permanently learned high-pitch songs.',
      highlights: [
        { phrase: '400 Hz higher', kind: 'cyan' },
        { phrase: 'adjust pitch on the fly', kind: 'amber' },
      ],
    },
    cards: [
      {
        id: 'c1',
        label: 'A',
        sourceTag: 'FIELD RESULT · RUSH HOUR',
        text: 'Low-frequency engine rumble below 1,500 Hz peaks between 7:00 AM and 9:00 AM along major city avenues.',
        isCorrect: false,
        highlights: [{ phrase: 'Low-frequency engine rumble', kind: 'amber' }],
        diagnostic:
          'Measures traffic timing, not how birds actually control their song pitch.',
      },
      {
        id: 'c2',
        label: 'B',
        sourceTag: 'FIELD RESULT · QUIET RESERVES',
        text: 'City-raised finches relocated to silent, traffic-free forest reserves continued singing at the same elevated minimum pitch for three consecutive seasons.',
        isCorrect: true,
        highlights: [
          { phrase: 'traffic-free forest reserves', kind: 'amber' },
          { phrase: 'same elevated minimum pitch', kind: 'cyan' },
        ],
        diagnostic:
          'Directly weakens the “real-time traffic reflex” hypothesis: the high pitch persisted without any ongoing traffic noise.',
      },
      {
        id: 'c3',
        label: 'C',
        sourceTag: 'FIELD RESULT · RURAL BIRDS',
        text: 'Rural finches in quiet valleys sang significantly lower notes than finches recorded beside downtown expressways.',
        isCorrect: false,
        highlights: [{ phrase: 'significantly lower notes', kind: 'cyan' }],
        diagnostic:
          'Repeats the baseline correlation and does not distinguish a real-time reflex from a learned song.',
      },
      {
        id: 'c4',
        label: 'D',
        sourceTag: 'FIELD RESULT · VOLUME',
        text: 'Both urban and rural finches sang louder during dawn chorus hours than during midday foraging.',
        isCorrect: false,
        highlights: [{ phrase: 'sang louder', kind: 'amber' }],
        diagnostic:
          'Addresses volume by time of day rather than minimum pitch in response to traffic.',
      },
    ],
  },
  {
    id: 'library-lending',
    code: 'VAULT-09',
    category: 'QUANTITATIVE',
    mode: 'SUPPORT',
    title: 'Digital Lending & Print Circulation',
    researcher: 'Dr. N. Brooks · Information Science',
    hypothesis:
      'Expanding public library e-book collections boosted overall community reading volume without eroding traditional print book checkouts.',
    coreVariableSummary: 'E-Book Growth + Steady Print → Higher Total Volume',
    variables: [
      {
        id: 'v-rooms',
        label: 'Study Room Reservations',
        isCore: false,
        hint: 'Facility usage does not measure book borrowing volume.',
      },
      {
        id: 'v-core',
        label: 'E-Book Growth + Print Stability → Total Lending',
        isCore: true,
        hint: 'Must confirm BOTH e-book growth AND non-declining print checkouts.',
      },
      {
        id: 'v-budget',
        label: 'Annual Lighting Costs',
        isCore: false,
        hint: 'Not part of the claim or data.',
      },
    ],
    table: {
      title: 'MUNICIPAL LIBRARY CIRCULATION LEDGER (THOUSANDS)',
      columns: ['Year', 'E-Book Loans', 'Print Loans', 'Study Bookings'],
      rows: [
        ['2021', '140k', '510k', '18k'],
        ['2022', '205k', '515k', '21k'],
        ['2023', '275k', '522k', '24k'],
        ['2024', '330k', '528k', '29k'],
      ],
      highlightCols: [1, 2],
    },
    cards: [
      {
        id: 'c1',
        label: 'A',
        sourceTag: 'DATA FINDING · STUDY ROOMS',
        text: 'Study room bookings rose by 61% between 2021 and 2024, signaling renewed interest in in-person library spaces.',
        isCorrect: false,
        highlights: [{ phrase: 'Study room bookings', kind: 'amber' }],
        diagnostic:
          'Tracks study rooms rather than e-book and print circulation.',
      },
      {
        id: 'c2',
        label: 'B',
        sourceTag: 'DATA FINDING · E-BOOKS ONLY',
        text: 'Digital e-book checkouts more than doubled from 140,000 in 2021 to 330,000 in 2024.',
        isCorrect: false,
        highlights: [{ phrase: 'e-book checkouts more than doubled', kind: 'cyan' }],
        diagnostic:
          'Only verifies half the claim—leaves out whether traditional print checkouts eroded or held steady.',
      },
      {
        id: 'c3',
        label: 'C',
        sourceTag: 'DATA FINDING · DUAL GROWTH',
        text: 'From 2021 to 2024, e-book loans grew by 190,000 while print loans simultaneously edged up from 510,000 to 528,000, lifting combined circulation by over 200,000.',
        isCorrect: true,
        highlights: [
          { phrase: 'e-book loans grew', kind: 'cyan' },
          { phrase: 'print loans simultaneously edged up', kind: 'cyan' },
          { phrase: 'combined circulation', kind: 'amber' },
        ],
        diagnostic:
          'Directly verifies both halves of the claim: surging e-book loans alongside resilient print checkouts.',
      },
      {
        id: 'c4',
        label: 'D',
        sourceTag: 'DATA FINDING · PRINT SHARE',
        text: 'In 2024, traditional print loans still outnumbered digital e-book checkouts by nearly 200,000.',
        isCorrect: false,
        highlights: [{ phrase: 'print loans still outnumbered', kind: 'cyan' }],
        diagnostic:
          'A single-year snapshot; it does not show change over time as e-books expanded.',
      },
    ],
  },
  {
    id: 'limestone-pier',
    code: 'VAULT-10',
    category: 'LITERARY',
    mode: 'SUPPORT',
    title: 'Erosion & Acceptance in "The Limestone Pier"',
    researcher: 'Prof. C. Morales · Contemporary Poetry',
    hypothesis:
      'Rather than mourning the crumbling harbor pier as a tragic loss, the poem’s speaker celebrates its erosion as a rightful return of human stonework to the sea.',
    coreVariableSummary: 'Crumbling Pier ↔ Celebrated Return to Sea',
    variables: [
      {
        id: 'v-birds',
        label: 'Coastal Gulls & Fog',
        isCore: false,
        hint: 'Background seascape imagery, not the speaker’s attitude toward erosion.',
      },
      {
        id: 'v-core',
        label: 'Pier Erosion → Celebrated Return to Sea',
        isCore: true,
        hint: 'Must show positive/welcoming tone toward the sea reclaiming the pier.',
      },
      {
        id: 'v-ships',
        label: 'Historical Fishing Trade',
        isCore: false,
        hint: 'Past economic context, not the speaker’s emotional stance on decay.',
      },
    ],
    excerpt: {
      source: 'FROM "THE LIMESTONE PIER" (STANZAS 1–4)',
      text: 'Built a century ago from quarried coastal blocks, the old breakwater now leans into the Atlantic swell. Townspeople debate whether to pour fresh concrete, while the speaker walks the cracked stones at low tide.',
      highlights: [
        { phrase: 'old breakwater now leans', kind: 'cyan' },
        { phrase: 'pour fresh concrete', kind: 'amber' },
      ],
    },
    cards: [
      {
        id: 'c1',
        label: 'A',
        sourceTag: 'QUOTE · STANZA 1',
        text: '“Grey gulls wheel above the iron bollards where salt fog softens the distant bell buoy’s chime.”',
        isCorrect: false,
        highlights: [{ phrase: 'iron bollards', kind: 'amber' }],
        diagnostic:
          'Atmospheric coastal description that reveals nothing about how the speaker views erosion.',
      },
      {
        id: 'c2',
        label: 'B',
        sourceTag: 'QUOTE · STANZA 2',
        text: '“Once, fifty trawlers unloaded silver herring along these slabs before the cannery shutters rusted shut.”',
        isCorrect: false,
        highlights: [{ phrase: 'fifty trawlers', kind: 'amber' }],
        diagnostic:
          'Recalls past fishing commerce without showing celebration of the pier’s return to the sea.',
      },
      {
        id: 'c3',
        label: 'C',
        sourceTag: 'QUOTE · STANZA 3',
        text: '“Every winter storm pries another limestone block loose, widening the gap between the pilings and the shore.”',
        isCorrect: false,
        highlights: [{ phrase: 'pries another limestone block loose', kind: 'cyan' }],
        diagnostic:
          'Describes erosion neutrally, but lacks the celebratory stance claimed by the researcher.',
      },
      {
        id: 'c4',
        label: 'D',
        sourceTag: 'QUOTE · STANZA 4',
        text: '“Let the tide unbuild our borrowed wall—gladly I watch the sea take back its chalk and turn our straightness into singing reef.”',
        isCorrect: true,
        highlights: [
          { phrase: 'gladly I watch the sea take back', kind: 'cyan' },
          { phrase: 'singing reef', kind: 'amber' },
        ],
        diagnostic:
          'Directly proves the speaker welcomes (“gladly”) the sea reclaiming the stonework into a living reef.',
      },
    ],
  },
];
