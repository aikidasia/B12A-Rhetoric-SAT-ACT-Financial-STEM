import { FunctionChip, PassageCircuit } from './types';

export const FUNCTION_CHIPS: Record<string, FunctionChip> = {
  introduce_puzzle: {
    id: 'introduce_puzzle',
    label: 'Introduce a Puzzle',
    shortCode: 'PUZ-01',
    role: 'setup',
    description: 'Raises an unexplained phenomenon or paradox that drives the passage.'
  },
  frame_context: {
    id: 'frame_context',
    label: 'Establish Context',
    shortCode: 'CTX-02',
    role: 'setup',
    description: 'Provides necessary background or conventional wisdom to set up the discussion.'
  },
  cite_counterexample: {
    id: 'cite_counterexample',
    label: 'Cite a Counterexample',
    shortCode: 'CTR-03',
    role: 'contrast',
    description: 'Presents a specific case that contradicts or challenges the preceding claim.'
  },
  qualify_claim: {
    id: 'qualify_claim',
    label: 'Qualify a Claim',
    shortCode: 'QLF-04',
    role: 'contrast',
    description: 'Narrows, limits, or adds an important condition to a broad statement.'
  },
  pivot_perspective: {
    id: 'pivot_perspective',
    label: 'Pivot to New View',
    shortCode: 'PVT-05',
    role: 'contrast',
    description: 'Shifts the argument from an older interpretation to an alternative framework.'
  },
  provide_evidence: {
    id: 'provide_evidence',
    label: 'Supporting Evidence',
    shortCode: 'EVD-06',
    role: 'resolution',
    description: 'Supplies empirical data, measurements, or concrete proof backing the prior claim.'
  },
  resolve_objection: {
    id: 'resolve_objection',
    label: 'Resolve an Objection',
    shortCode: 'RSL-07',
    role: 'resolution',
    description: 'Answers a criticism or reconciles an apparent contradiction raised earlier.'
  },
  explain_mechanism: {
    id: 'explain_mechanism',
    label: 'Explain Mechanism',
    shortCode: 'MCH-08',
    role: 'resolution',
    description: 'Clarifies the underlying cause or process behind a previously stated observation.'
  }
};

export const PASSAGE_CIRCUITS: PassageCircuit[] = [
  {
    id: 'circuit_01_bioluminescence',
    code: 'CIRCUIT-01',
    title: 'The Bioluminescent Paradox',
    domain: 'MARINE BIOLOGY',
    difficulty: 'STANDARD',
    trayChipIds: [
      'introduce_puzzle',
      'cite_counterexample',
      'resolve_objection',
      'qualify_claim'
    ],
    overallBlueprint:
      'Opens with ecological baseline, introduces a paradoxical puzzle, then resolves it with a defensive mechanism and evolutionary conclusion.',
    sentences: [
      {
        id: 'c1_s1',
        index: 0,
        role: 'setup',
        fixedLabel: 'BASELINE PREMISE',
        text: 'In the pitch-black mesopelagic zone of the ocean, remaining invisible to patrolling predators is typically a small organism’s primary means of survival.',
        analysisNote: 'Establishes the ecological rule that hiding in darkness is crucial for survival.'
      },
      {
        id: 'c1_s2',
        index: 1,
        role: 'setup',
        fixedLabel: 'INTRODUCE A PUZZLE',
        isTarget: true,
        correctChipId: 'introduce_puzzle',
        text: 'Yet many species of hatchetfish and lanternfish deliberately illuminate their undersides with bright rows of bioluminescent photophores.',
        hints: {
          cite_counterexample:
            'Close! It contrasts with Sentence 1, but notice how Sentence 3 answers a "why" mystery rather than refuting a theory.',
          resolve_objection:
            'Check Sentence 3: the explanation comes AFTER this line, not inside it. What does this line set up?',
          qualify_claim:
            'This sentence does not merely limit Sentence 1—it spotlights a surprising paradox that Sentence 3 must explain.'
        },
        defaultHint:
          'Compare Sentence 1 (hiding is essential) with Sentence 3 (the explanation). This highlighted line creates the mystery that links them.',
        analysisNote: 'Introduces a striking paradox—glowing in a dark habitat—that the next sentence explains.'
      },
      {
        id: 'c1_s3',
        index: 2,
        role: 'resolution',
        fixedLabel: 'EXPLAIN MECHANISM',
        text: 'By matching the faint intensity of downwelling sunlight from above, this downward glow erases the fish’s dark silhouette when viewed from below.',
        analysisNote: 'Explains counterillumination, resolving the apparent paradox.'
      },
      {
        id: 'c1_s4',
        index: 3,
        role: 'resolution',
        fixedLabel: 'SYNTHESIS',
        text: 'What initially looks like a reckless beacon therefore functions as precision camouflage tailored to open-water physics.',
        analysisNote: 'Synthesizes the finding back to the opening survival premise.'
      }
    ]
  },
  {
    id: 'circuit_02_ultramarine',
    code: 'CIRCUIT-02',
    title: 'The Economics of Ultramarine',
    domain: 'ART HISTORY',
    difficulty: 'STANDARD',
    trayChipIds: [
      'cite_counterexample',
      'provide_evidence',
      'introduce_puzzle',
      'resolve_objection'
    ],
    overallBlueprint:
      'States a common historical assumption, undercuts it with a concrete counterexample, and explains the institutional reason behind the exception.',
    sentences: [
      {
        id: 'c2_s1',
        index: 0,
        role: 'setup',
        fixedLabel: 'CONVENTIONAL VIEW',
        text: 'Art historians have long observed that Renaissance workshops reserved ultramarine blue—ground from costly Afghan lapis lazuli—exclusively for wealthy royal commissions.',
        analysisNote: 'Presents the standard assumption about who could afford ultramarine pigment.'
      },
      {
        id: 'c2_s2',
        index: 1,
        role: 'contrast',
        fixedLabel: 'CITE A COUNTEREXAMPLE',
        isTarget: true,
        correctChipId: 'cite_counterexample',
        text: 'However, recent chemical spectroscopy of a modest 1480s parish altarpiece in rural Umbria revealed generous layers of pure ultramarine across its background sky.',
        hints: {
          provide_evidence:
            'Watch the pivot word "However"—does a rural parish altarpiece support Sentence 1’s claim about "exclusively royal commissions", or contradict it?',
          introduce_puzzle:
            'Look at Sentence 1: it makes a sweeping exclusivity claim ("exclusively for wealthy royal commissions"). This line directly tests that claim with one specific case.',
          resolve_objection:
            'No objection was raised in Sentence 1; instead, this sentence challenges Sentence 1’s broad rule.'
        },
        defaultHint:
          'Notice "exclusively" in Sentence 1 and "However, a modest parish altarpiece" here—this specific finding directly contradicts the broad rule.',
        analysisNote: 'Cites a specific rural altarpiece that contradicts the claim of royal exclusivity.'
      },
      {
        id: 'c2_s3',
        index: 2,
        role: 'resolution',
        fixedLabel: 'CAUSAL CLARIFICATION',
        text: 'Ledger records show that local wool guilds pooled seasonal stipends to purchase the pigment directly from Venetian merchants, bypassing court patronage.',
        analysisNote: 'Explains how a non-royal community financed the rare pigment.'
      },
      {
        id: 'c2_s4',
        index: 3,
        role: 'resolution',
        fixedLabel: 'REVISED CONCLUSION',
        text: 'Such guild-funded purchases suggest that luxury pigments circulated far more broadly through civic networks than court inventories alone imply.',
        analysisNote: 'Broadens the historical conclusion based on the counterexample.'
      }
    ]
  },
  {
    id: 'circuit_03_heat_island',
    code: 'CIRCUIT-03',
    title: 'Urban Canopy & Cooling Limits',
    domain: 'URBAN ECOLOGY',
    difficulty: 'ADVANCED',
    trayChipIds: [
      'qualify_claim',
      'provide_evidence',
      'cite_counterexample',
      'pivot_perspective'
    ],
    overallBlueprint:
      'Introduces a widely endorsed policy claim, qualifies its scope with a key condition, backs that qualification with sensor data, and concludes with practical design guidance.',
    sentences: [
      {
        id: 'c3_s1',
        index: 0,
        role: 'setup',
        fixedLabel: 'INITIAL CLAIM',
        text: 'Municipal climate planners frequently champion dense street-tree planting as a reliable strategy for lowering summer surface temperatures across asphalt corridors.',
        analysisNote: 'Introduces the general claim that street trees cool urban streets.'
      },
      {
        id: 'c3_s2',
        index: 1,
        role: 'contrast',
        fixedLabel: 'QUALIFY A CLAIM',
        isTarget: true,
        correctChipId: 'qualify_claim',
        text: 'Yet this cooling benefit depends heavily on street geometry: in narrow canyons flanked by glass towers, continuous canopies can trap warm air at night rather than disperse it.',
        hints: {
          cite_counterexample:
            'This sentence does not reject tree cooling outright—it specifies the exact condition ("depends heavily on street geometry") under which the benefit changes.',
          provide_evidence:
            'Look ahead to Sentence 3: the actual measurements appear there. Sentence 2 narrows the scope of Sentence 1 first.',
          pivot_perspective:
            'The author still accepts that trees cool streets, just with an important spatial caveat.'
        },
        defaultHint:
          'Compare Sentence 1 (broad strategy) with "depends heavily on street geometry" here. It narrows and conditions the claim rather than refuting it completely.',
        analysisNote: 'Qualifies the cooling claim by identifying street geometry as a limiting condition.'
      },
      {
        id: 'c3_s3',
        index: 2,
        role: 'resolution',
        fixedLabel: 'SUPPORTING EVIDENCE',
        isTarget: true,
        correctChipId: 'provide_evidence',
        text: 'A three-year thermal sensor study across forty-two downtown blocks confirmed that tightly enclosed shaded avenues remained 1.8°C warmer after midnight than wider ventilated boulevards.',
        hints: {
          qualify_claim:
            'The condition was already stated in Sentence 2. What do the "three-year thermal sensor study" and "1.8°C" measurement do for Sentence 2?',
          cite_counterexample:
            'Does this sensor study contradict Sentence 2, or does it verify ("confirmed") Sentence 2’s claim?',
          pivot_perspective:
            'Notice the verb "confirmed"—this line backs up the immediately preceding sentence with empirical data.'
        },
        defaultHint:
          'Read Sentence 2 (trapping warm air at night) right before this line ("confirmed... 1.8°C warmer"). It supplies empirical proof.',
        analysisNote: 'Provides multi-year thermal sensor data confirming the qualification in Sentence 2.'
      },
      {
        id: 'c3_s4',
        index: 3,
        role: 'resolution',
        fixedLabel: 'DESIGN IMPLICATION',
        text: 'Effective urban forestry therefore pairs shade coverage with deliberate airflow gaps to maximize both daytime relief and nighttime heat release.',
        analysisNote: 'Synthesizes the evidence into a refined urban planning principle.'
      }
    ]
  },
  {
    id: 'circuit_04_modernist_narrator',
    code: 'CIRCUIT-04',
    title: 'Rethinking the Unreliable Narrator',
    domain: 'LITERARY CRITICISM',
    difficulty: 'ADVANCED',
    trayChipIds: [
      'pivot_perspective',
      'resolve_objection',
      'introduce_puzzle',
      'qualify_claim'
    ],
    overallBlueprint:
      'Summarizes traditional literary criticism, pivots to a contemporary cognitive view, anticipates a scholarly objection, and resolves that objection.',
    sentences: [
      {
        id: 'c4_s1',
        index: 0,
        role: 'setup',
        fixedLabel: 'TRADITIONAL VIEW',
        text: 'Mid-century literary critics typically treated an unreliable narrator’s contradictions as a puzzle to be decoded so the reader could reconstruct a single authoritative truth.',
        analysisNote: 'Outlines the classic mid-century approach to unreliable narration.'
      },
      {
        id: 'c4_s2',
        index: 1,
        role: 'contrast',
        fixedLabel: 'PIVOT TO NEW VIEW',
        isTarget: true,
        correctChipId: 'pivot_perspective',
        text: 'Contemporary cognitive narratologists, by contrast, argue that these gaps are designed not to be solved, but to immerse readers in the fluid uncertainty of human memory.',
        hints: {
          qualify_claim:
            'Notice "by contrast" and "Contemporary cognitive narratologists"—this is not a minor caveat, it shifts to an entirely new interpretive framework.',
          resolve_objection:
            'No objection has been raised yet in Sentence 1; instead, this sentence introduces a competing modern school of thought.',
          introduce_puzzle:
            'Rather than posing an unanswered mystery, this line actively advances a new theoretical interpretation.'
        },
        defaultHint:
          'Look at Sentence 1 ("Mid-century critics") versus Sentence 2 ("Contemporary narratologists, by contrast"). It shifts the lens to a new viewpoint.',
        analysisNote: 'Pivots from mid-century puzzle-solving criticism to a modern cognitive framework.'
      },
      {
        id: 'c4_s3',
        index: 2,
        role: 'contrast',
        fixedLabel: 'ANTICIPATE OBJECTION',
        text: 'Skeptics warn that abandoning a definitive plot reconstruction risks reducing careful textual analysis to arbitrary guesswork.',
        analysisNote: 'Voices a scholarly objection to the contemporary perspective.'
      },
      {
        id: 'c4_s4',
        index: 3,
        role: 'resolution',
        fixedLabel: 'RESOLVE AN OBJECTION',
        isTarget: true,
        correctChipId: 'resolve_objection',
        text: 'Yet tracing exactly where a narrator’s omissions cluster still demands rigorous close reading—it simply shifts analytical rigor from verifying facts to mapping psychological motives.',
        hints: {
          pivot_perspective:
            'Sentence 3 raised a specific critique ("Skeptics warn..."). Look at how Sentence 4 directly answers that worry about rigor.',
          qualify_claim:
            'This sentence defends the contemporary view against Sentence 3’s skepticism rather than weakening its own claim.',
          introduce_puzzle:
            'Notice how Sentence 4 closes the debate by showing that rigor is preserved—it answers the challenge from Sentence 3.'
        },
        defaultHint:
          'Read Sentence 3 ("Skeptics warn... arbitrary guesswork") immediately before this line ("still demands rigorous close reading"). It directly answers the critique.',
        analysisNote: 'Resolves the skeptics’ objection by demonstrating how close reading remains rigorous.'
      }
    ]
  },
  {
    id: 'circuit_05_transit_choice',
    code: 'CIRCUIT-05',
    title: 'Fare Options & Commuter Friction',
    domain: 'SOCIAL SCIENCE',
    difficulty: 'EXPERT',
    trayChipIds: [
      'cite_counterexample',
      'qualify_claim',
      'provide_evidence',
      'explain_mechanism'
    ],
    overallBlueprint:
      'States a standard economic prediction, challenges it with a real-world counterexample, explains the behavioral mechanism, and qualifies when the effect applies.',
    sentences: [
      {
        id: 'c5_s1',
        index: 0,
        role: 'setup',
        fixedLabel: 'ECONOMIC PREMISE',
        text: 'Classical utility models assume that expanding a transit agency’s fare menu—adding regional zones, off-peak bundles, and tiered passes—will consistently boost ridership by matching each commuter’s budget.',
        analysisNote: 'Presents the classical economic assumption that more fare choices raise ridership.'
      },
      {
        id: 'c5_s2',
        index: 1,
        role: 'contrast',
        fixedLabel: 'CITE A COUNTEREXAMPLE',
        isTarget: true,
        correctChipId: 'cite_counterexample',
        text: 'When a northern European rail network expanded from four pass tiers to nineteen in 2019, however, first-time commuter pass sign-ups fell by fourteen percent over the next two quarters.',
        hints: {
          provide_evidence:
            'Check the direction of the data: Sentence 1 predicted "boost ridership", while sign-ups "fell by fourteen percent". That opposes Sentence 1!',
          qualify_claim:
            'This is a concrete historical case that contradicts Sentence 1’s prediction, not an abstract boundary condition.',
          explain_mechanism:
            'Notice that Sentence 3 explains WHY sign-ups fell. Sentence 2 simply presents the opposing case.'
        },
        defaultHint:
          'Sentence 1 predicts expanded options "consistently boost ridership", while this 2019 rail case shows a 14% drop—a direct counterexample.',
        analysisNote: 'Presents the 2019 rail expansion drop as a concrete counterexample to the classical model.'
      },
      {
        id: 'c5_s3',
        index: 2,
        role: 'resolution',
        fixedLabel: 'BEHAVIORAL CAUSE',
        text: 'Exit surveys indicated that unfamiliar riders feared overpaying for the wrong tier and deferred switching from single-ride tickets altogether.',
        analysisNote: 'Explains the decision-paralysis mechanism behind the drop.'
      },
      {
        id: 'c5_s4',
        index: 3,
        role: 'contrast',
        fixedLabel: 'QUALIFY A CLAIM',
        isTarget: true,
        correctChipId: 'qualify_claim',
        text: 'Still, this friction primarily affected infrequent travelers; daily commuters who already understood zone boundaries continued to benefit from tailored discounts.',
        hints: {
          cite_counterexample:
            'Rather than refuting Sentence 3’s finding entirely, look at how "primarily affected infrequent travelers" draws a boundary around who experienced the friction.',
          provide_evidence:
            'No new statistical study or measurement is cited here; instead, it limits the scope of the prior conclusion.',
          explain_mechanism:
            'Sentence 3 already explained the cause (fear of overpaying). Sentence 4 narrows which commuter group that cause applies to.'
        },
        defaultHint:
          'Look at the word "primarily" and the contrast between infrequent travelers and daily commuters—this line narrows the scope of the prior claim.',
        analysisNote: 'Qualifies the decision-friction finding by distinguishing occasional riders from daily commuters.'
      }
    ]
  },
  {
    id: 'circuit_06_dendrochronology',
    code: 'CIRCUIT-06',
    title: 'Tree Rings & Volcanic Winters',
    domain: 'PALEOCLIMATOLOGY',
    difficulty: 'EXPERT',
    trayChipIds: [
      'provide_evidence',
      'resolve_objection',
      'introduce_puzzle',
      'pivot_perspective'
    ],
    overallBlueprint:
      'Frames a paleoclimate hypothesis, backs it with physical evidence, notes a methodological objection, and resolves that objection through multi-proxy cross-checking.',
    sentences: [
      {
        id: 'c6_s1',
        index: 0,
        role: 'setup',
        fixedLabel: 'HYPOTHESIS',
        text: 'Paleoclimatologists have proposed that a cluster of tropical volcanic eruptions in the 1450s triggered an abrupt decade-long cooling pulse across the Northern Hemisphere.',
        analysisNote: 'States the hypothesis linking 1450s volcanic eruptions to rapid cooling.'
      },
      {
        id: 'c6_s2',
        index: 1,
        role: 'resolution',
        fixedLabel: 'SUPPORTING EVIDENCE',
        isTarget: true,
        correctChipId: 'provide_evidence',
        text: 'Subfossil bristlecone pines from Nevada and oak timbers from northern Europe both display abnormally narrow growth rings and frost-damaged cells dated precisely to 1453.',
        hints: {
          introduce_puzzle:
            'Does 1453 frost damage create a mystery against Sentence 1, or does it confirm Sentence 1’s cooling hypothesis?',
          resolve_objection:
            'No criticism has been introduced yet—Sentence 3 is where the methodological doubt appears.',
          pivot_perspective:
            'This sentence stays firmly within Sentence 1’s hypothesis, supplying physical proof from two continents.'
        },
        defaultHint:
          'Compare Sentence 1 (1450s cooling pulse) with this line (narrow rings and frost-damaged cells in 1453). It delivers direct physical evidence.',
        analysisNote: 'Supplies cross-continental tree-ring evidence corroborating the 1450s cooling pulse.'
      },
      {
        id: 'c6_s3',
        index: 2,
        role: 'contrast',
        fixedLabel: 'METHODOLOGICAL CRITIQUE',
        text: 'Critics initially cautioned that narrow rings could reflect regional droughts rather than hemisphere-wide volcanic dimming.',
        analysisNote: 'Raises a methodological objection about alternative causes of narrow rings.'
      },
      {
        id: 'c6_s4',
        index: 3,
        role: 'resolution',
        fixedLabel: 'RESOLVE AN OBJECTION',
        isTarget: true,
        correctChipId: 'resolve_objection',
        text: 'Synchronized sulfate spikes in Greenland and Antarctic ice cores from the exact same year ruled out local drought, sealing the volcanic link.',
        hints: {
          provide_evidence:
            'Close! Ice cores are data, but look closely at Sentence 3 ("Critics cautioned... regional droughts") and "ruled out local drought" here—its exact rhetorical job is to answer that objection.',
          introduce_puzzle:
            'This line closes the debate ("sealing the volcanic link") rather than opening a new mystery.',
          pivot_perspective:
            'Instead of switching theories, this sentence defends the original volcanic hypothesis against Sentence 3’s critique.'
        },
        defaultHint:
          'Look at Sentence 3 ("Critics cautioned... regional droughts") and this line ("ruled out local drought"). It directly disposes of the critics’ concern.',
        analysisNote: 'Resolves the drought objection using bipolar ice-core sulfate records.'
      }
    ]
  }
];
