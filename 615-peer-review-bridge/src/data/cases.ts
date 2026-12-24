import type { CaseData } from '../types';

export const CASES: CaseData[] = [
  {
    id: 'pollinators',
    number: 1,
    title: 'Urban Meadow Pollinators',
    discipline: 'Urban Ecology',
    difficulty: 'Introductory',
    author1: {
      author: 'Dr. Mara Lindholm',
      journal: 'Journal of Urban Ecology',
      year: 2024,
      methodTag: '2-Year Suburban Park Survey',
      segments: [
        { id: 'a1_0', text: 'Converting mowed city turf into native wildflower meadows ', role: 'neutral' },
        { id: 'a1_thesis', text: 'universally restores native bee diversity within two growing seasons', role: 'thesis' },
        { id: 'a1_1', text: '. Our team tracked floral visitation across ', role: 'neutral' },
        { id: 'a1_scope', text: '18 suburban parks in northern Europe over two summers', role: 'scope' },
        { id: 'a1_2', text: ', recording a 64% rise in overall bee sightings.', role: 'neutral' },
      ],
    },
    author2: {
      author: 'Dr. Kenji Takahashi',
      journal: 'Applied Entomology Review',
      year: 2025,
      methodTag: '4-Year Taxonomic & Corridor Study',
      segments: [
        { id: 'a2_0', text: 'Monitoring ', role: 'neutral' },
        { id: 'a2_scope', text: '34 city-center and suburban meadow plots across four years', role: 'scope' },
        { id: 'a2_1', text: ', we found that ', role: 'neutral' },
        { id: 'a2_thesis', text: 'generalist bumblebees rebounded rapidly, whereas specialist solitary bees recovered only within 400 m of woodland corridors', role: 'thesis' },
        { id: 'a2_2', text: '. Isolated downtown meadows remained species-poor despite lush blooms.', role: 'neutral' },
      ],
    },
    claimSlots: [
      {
        id: 'c1_universal',
        label: 'A1 Claim: Universal Bee Recovery',
        shortText: '"Universally restores native bee diversity"',
        expectedDataId: 'd1_specialist',
      },
      {
        id: 'c1_speed',
        label: 'A1 Claim: Rapid 2-Year Rebound',
        shortText: '"64% rise in overall sightings within two seasons"',
        expectedDataId: 'd1_generalist',
      },
    ],
    dataPoints: [
      {
        id: 'd1_generalist',
        label: 'A2 Data: Generalist Rebound',
        shortText: 'Generalist bumblebees rebounded rapidly across all plots',
        targetClaimId: 'c1_speed',
        effect: 'supports',
      },
      {
        id: 'd1_specialist',
        label: 'A2 Data: Woodland Limit',
        shortText: 'Specialist bees recovered only within 400 m of woodlands',
        targetClaimId: 'c1_universal',
        effect: 'qualifies',
      },
    ],
    methodologyClash: {
      title: 'Taxonomic Scope Clash',
      badge: 'All Bees vs. Guild Split',
      description:
        'Author 1 counted total bee sightings in suburban parks; Author 2 separated generalists from specialists across dense city cores. Overlap narrows to partial qualification.',
      sliderShift: -18,
      targetRange: [-35, 35],
      calibrationHint: 'Set the slider near the middle ("Qualifies Scope", -35% to +35%): Author 2 confirms generalists but restricts specialists.',
    },
    candidates: [
      {
        id: 'cand_1_ok',
        text: 'Wildflower meadows rapidly aid generalist bees, but restoring specialist bees also depends on nearby woodland corridors.',
        isExtreme: false,
        rejectReason: 'Wait — this accurately reflects both halves of Author 2’s data without going beyond the text.',
      },
      {
        id: 'cand_1_ext1',
        text: 'Planting wildflower meadows is a waste of municipal funds because native bees cannot survive inside cities.',
        isExtreme: true,
        rejectReason: 'Beyond the text: Author 2 never called meadows a waste and explicitly found generalists rebounded rapidly.',
      },
      {
        id: 'cand_1_ext2',
        text: 'Author 1 fabricated the suburban park counts by misidentifying wasps as native bumblebees.',
        isExtreme: true,
        rejectReason: 'Beyond the text: Author 2 never questioned Author 1’s species identification or integrity.',
      },
      {
        id: 'cand_1_ext3',
        text: 'Pesticide runoff from nearby highways is the sole reason downtown specialist bees failed to recover.',
        isExtreme: true,
        rejectReason: 'Beyond the text: Author 2 tested woodland proximity, not highway pesticide runoff.',
      },
    ],
    correctBridge: 'partial_qualification',
    bridgeExplanation:
      'Author 2 confirms that generalist bumblebees rebound quickly in planted meadows, but qualifies Author 1’s claim of "universal" recovery by showing specialist solitary bees require woodland corridors within 400 m.',
    rebuttal: {
      prompt:
        'Reviewer 3 objects: "Takahashi’s isolated downtown plots stayed species-poor! Doesn’t that completely refute Lindholm’s meadow policy?"',
      timeLimitSec: 22,
      options: [
        {
          id: 'reb1_a',
          text: 'No — Takahashi confirmed rapid generalist rebound, so the data qualifies scope rather than refuting meadows outright.',
          isCorrect: true,
          feedback: 'Sharp editorial ruling! Partial qualification preserves what both studies agree on.',
        },
        {
          id: 'reb1_b',
          text: 'Yes — any exception in downtown plots invalidates all suburban park data.',
          isCorrect: false,
          feedback: 'Too extreme: an exception narrows the scope of a claim rather than erasing valid suburban results.',
        },
        {
          id: 'reb1_c',
          text: 'No — Takahashi actually proved specialist bees prefer concrete rooftops.',
          isCorrect: false,
          feedback: 'Unsupported! Takahashi found specialists needed woodland corridors, not rooftops.',
        },
      ],
    },
  },
  {
    id: 'cool_roofs',
    number: 2,
    title: 'Cool Roofs & Street Heat',
    discipline: 'Urban Microclimates',
    difficulty: 'Intermediate',
    author1: {
      author: 'Dr. Evelyn Sato',
      journal: 'Metropolitan Climate Quarterly',
      year: 2023,
      methodTag: 'Rooftop Thermal Imagery',
      segments: [
        { id: 'a1_0', text: 'Coating dark commercial roofs with high-albedo white paint ', role: 'neutral' },
        { id: 'a1_thesis', text: 'lowers street-level pedestrian heat exposure by at least 2.5°C across dense downtown corridors', role: 'thesis' },
        { id: 'a1_1', text: '. This estimate draws on ', role: 'neutral' },
        { id: 'a1_scope', text: 'infrared rooftop thermal readings from 12 mid-rise buildings', role: 'scope' },
        { id: 'a1_2', text: ' during peak July afternoons.', role: 'neutral' },
      ],
    },
    author2: {
      author: 'Dr. David Okafor',
      journal: 'Boundary-Layer Atmospheric Studies',
      year: 2025,
      methodTag: 'Mobile Street-Level Sensors',
      segments: [
        { id: 'a2_0', text: 'Using ', role: 'neutral' },
        { id: 'a2_scope', text: 'street-level mobile air sensors across 40 dense downtown blocks with coated white roofs', role: 'scope' },
        { id: 'a2_1', text: ', we observed that while roof surfaces cooled sharply, ', role: 'neutral' },
        { id: 'a2_thesis', text: 'canyon-level pedestrian air temperatures changed by less than 0.2°C', role: 'thesis' },
        { id: 'a2_2', text: ' because high-rise wind shear isolated rooftop air from sidewalks.', role: 'neutral' },
      ],
    },
    claimSlots: [
      {
        id: 'c2_street',
        label: 'A1 Claim: 2.5°C Street Cooling',
        shortText: '"Lowers street-level pedestrian heat by >= 2.5°C"',
        expectedDataId: 'd2_canyon',
      },
      {
        id: 'c2_roof',
        label: 'A1 Evidence: Rooftop Thermal Drop',
        shortText: '"Infrared rooftop readings from 12 mid-rise buildings"',
        expectedDataId: 'd2_shear',
      },
    ],
    dataPoints: [
      {
        id: 'd2_canyon',
        label: 'A2 Data: < 0.2°C Sidewalk Shift',
        shortText: 'Pedestrian air temperature changed by less than 0.2°C',
        targetClaimId: 'c2_street',
        effect: 'contradicts',
      },
      {
        id: 'd2_shear',
        label: 'A2 Data: Wind-Shear Decoupling',
        shortText: 'High-rise wind shear trapped rooftop cooling above street canyons',
        targetClaimId: 'c2_roof',
        effect: 'contradicts',
      },
    ],
    methodologyClash: {
      title: 'Sensor Elevation Clash',
      badge: 'Rooftop IR vs. Sidewalk Air',
      description:
        'Author 1 extrapolated street comfort from rooftop infrared cameras; Author 2 measured actual sidewalk air. This clash shifts the overlap sharply into Direct Refutation!',
      sliderShift: -32,
      targetRange: [-100, -45],
      calibrationHint: 'Slide left into "Direct Contradiction" (-100% to -45%): street-level sensors directly refute the 2.5°C pedestrian claim.',
    },
    candidates: [
      {
        id: 'cand_2_ok',
        text: 'Even though white coatings cool roof surfaces, direct sidewalk measurements show they fail to achieve the claimed 2.5°C pedestrian cooling in dense downtowns.',
        isExtreme: false,
        rejectReason: 'Hold on — this directly reflects Author 2’s sidewalk sensor findings.',
      },
      {
        id: 'cand_2_ext1',
        text: 'White roof coatings increase indoor air-conditioning bills and should be banned nationwide.',
        isExtreme: true,
        rejectReason: 'Beyond the text: Author 2 never measured indoor energy bills or advocated a ban.',
      },
      {
        id: 'cand_2_ext2',
        text: 'Urban street trees are the only effective method for cooling downtown sidewalks.',
        isExtreme: true,
        rejectReason: 'Beyond the text: Author 2 did not test or mention urban street trees.',
      },
      {
        id: 'cand_2_ext3',
        text: 'Reflective paint actually heats up rooftop membranes by trapping infrared energy.',
        isExtreme: true,
        rejectReason: 'Contradicts Author 2: Author 2 explicitly noted that roof surfaces cooled sharply.',
      },
    ],
    correctBridge: 'direct_refutation',
    bridgeExplanation:
      'Author 2’s street-level measurements across 40 coated blocks (<0.2°C change) directly refute Author 1’s claim that white roofs cut pedestrian heat by at least 2.5°C, pinpointing rooftop-to-street wind-shear decoupling.',
    rebuttal: {
      prompt:
        'Reviewer 3 challenges: "Okafor admits roof surfaces cooled sharply. Why shouldn’t this be a Partial Qualification instead of Direct Refutation?"',
      timeLimitSec: 20,
      options: [
        {
          id: 'reb2_a',
          text: 'Because Sato’s core thesis specifically claimed >= 2.5°C street-level pedestrian cooling, which Okafor’s sidewalk data directly contradicts.',
          isCorrect: true,
          feedback: 'Exact match! Always anchor the bridge to Author 1’s specific central claim.',
        },
        {
          id: 'reb2_b',
          text: 'Because Okafor proved rooftop infrared cameras never work in July.',
          isCorrect: false,
          feedback: 'Overstated: Okafor confirmed roofs cooled, just that cooling did not reach sidewalks.',
        },
        {
          id: 'reb2_c',
          text: 'Because Okafor studied 40 blocks, and larger sample sizes always mean refutation.',
          isCorrect: false,
          feedback: 'Methodological fallacy: sample size alone never determines agreement or refutation.',
        },
      ],
    },
  },
  {
    id: 'bronze_glaze',
    number: 3,
    title: 'Bronze Age Amphora Glazes',
    discipline: 'Archaeometry',
    difficulty: 'Nuanced',
    author1: {
      author: 'Dr. Priya Nair',
      journal: 'Mediterranean Material Culture',
      year: 2022,
      methodTag: 'Coastal Kiln Slag Analysis',
      segments: [
        { id: 'a1_0', text: 'The metallic iridescence on 14th-century BCE coastal amphorae ', role: 'neutral' },
        { id: 'a1_thesis', text: 'resulted from intentional two-stage reduction firing rather than accidental seawater salt deposition', role: 'thesis' },
        { id: 'a1_1', text: '. Our conclusion rests on ', role: 'neutral' },
        { id: 'a1_scope', text: 'oxygen-starved wood-ash slag recovered from two kilns at Port Kalyx', role: 'scope' },
        { id: 'a1_2', text: '.', role: 'neutral' },
      ],
    },
    author2: {
      author: 'Dr. Thomas Albers',
      journal: 'Archaeometry & Ceramic Science',
      year: 2025,
      methodTag: 'Microscopy & Lab Replication',
      segments: [
        { id: 'a2_0', text: 'Scanning ', role: 'neutral' },
        { id: 'a2_scope', text: '62 amphora shards from dry inland mountain burials and running lab kiln replications', role: 'scope' },
        { id: 'a2_1', text: ', we verified that ', role: 'neutral' },
        { id: 'a2_thesis', text: 'identical crystalline iron-oxide sheen formed under controlled reduction firing without any marine salts', role: 'thesis' },
        { id: 'a2_2', text: '.', role: 'neutral' },
      ],
    },
    claimSlots: [
      {
        id: 'c3_intentional',
        label: 'A1 Claim: Reduction Firing',
        shortText: '"Intentional two-stage reduction firing"',
        expectedDataId: 'd3_lab',
      },
      {
        id: 'c3_nosalt',
        label: 'A1 Claim: Not Seawater Salt',
        shortText: '"Rather than accidental seawater salt deposition"',
        expectedDataId: 'd3_inland',
      },
    ],
    dataPoints: [
      {
        id: 'd3_inland',
        label: 'A2 Data: Inland Burials',
        shortText: '62 shards from dry mountain burials show the same sheen',
        targetClaimId: 'c3_nosalt',
        effect: 'supports',
      },
      {
        id: 'd3_lab',
        label: 'A2 Data: Salt-Free Lab Kiln',
        shortText: 'Lab reduction firing reproduced the iron-oxide crystal layer',
        targetClaimId: 'c3_intentional',
        effect: 'supports',
      },
    ],
    methodologyClash: {
      title: 'Convergent Methods Check',
      badge: 'Field Slag + Lab Replication',
      description:
        'Author 1 used coastal kiln excavations; Author 2 used inland burial microscopy and salt-free lab replication. Independent methods converge strongly!',
      sliderShift: 24,
      targetRange: [50, 100],
      calibrationHint: 'Slide right into "Independent Confirmation" (+50% to +100%): inland shards and lab replication converge with Author 1.',
    },
    candidates: [
      {
        id: 'cand_3_ok',
        text: 'Inland shard microscopy and salt-free kiln replications independently bolster the claim that reduction firing, not seawater, produced the metallic glaze.',
        isExtreme: false,
        rejectReason: 'Keep this one! It accurately synthesizes Author 2’s independent confirmation.',
      },
      {
        id: 'cand_3_ext1',
        text: 'Port Kalyx potters exported amphorae exclusively to mountain royalty as religious offerings.',
        isExtreme: true,
        rejectReason: 'Beyond the text: neither author discusses trade monopolies or royal religious offerings.',
      },
      {
        id: 'cand_3_ext2',
        text: 'Albers proved that coastal potters burned olive-wood charcoal at precisely 1,100°C.',
        isExtreme: true,
        rejectReason: 'Beyond the text: Author 2 never specified olive-wood fuel or exact historical firing temperatures.',
      },
      {
        id: 'cand_3_ext3',
        text: 'All Bronze Age Mediterranean ceramics used identical iron-oxide reduction glazes.',
        isExtreme: true,
        rejectReason: 'Overgeneralization: Author 2 studied 62 amphora shards, not all Bronze Age ceramics.',
      },
    ],
    correctBridge: 'independent_confirmation',
    bridgeExplanation:
      'Using completely independent evidence (inland mountain shards untouched by seawater plus salt-free experimental kiln runs), Author 2 confirms Author 1’s reduction-firing mechanism.',
    rebuttal: {
      prompt:
        'Reviewer 3 probes: "Albers didn’t excavate Port Kalyx! Can an inland lab study truly confirm Nair’s coastal kiln hypothesis?"',
      timeLimitSec: 20,
      options: [
        {
          id: 'reb3_a',
          text: 'Yes — ruling out seawater via inland shards and replicating the crystal structure independently confirms the reduction mechanism.',
          isCorrect: true,
          feedback: 'Spot on! Independent lines of evidence are the hallmark of Independent Confirmation.',
        },
        {
          id: 'reb3_b',
          text: 'No — laboratory replication always invalidates field archaeology.',
          isCorrect: false,
          feedback: 'Incorrect: experimental replication complements field evidence rather than invalidating it.',
        },
        {
          id: 'reb3_c',
          text: 'Yes — because Albers proved the inland shards were made in Port Kalyx’s exact two kilns.',
          isCorrect: false,
          feedback: 'Beyond the text: Albers confirmed the firing mechanism, not the exact workshop origin.',
        },
      ],
    },
  },
  {
    id: 'sleep_memory',
    number: 4,
    title: 'Slow-Wave Sleep & Motor Memory',
    discipline: 'Cognitive Neuroscience',
    difficulty: 'Advanced',
    author1: {
      author: 'Dr. Hannah Kowalski',
      journal: 'Neurobiology of Learning',
      year: 2024,
      methodTag: 'Overnight Deprivation Trial',
      segments: [
        { id: 'a1_0', text: 'Our overnight deprivation trials indicate that ', role: 'neutral' },
        { id: 'a1_thesis', text: 'uninterrupted 90-minute slow-wave sleep bouts are strictly required to consolidate newly learned finger-tapping sequences', role: 'thesis' },
        { id: 'a1_1', text: '. We tested ', role: 'neutral' },
        { id: 'a1_scope', text: '48 college students on complex irregular key sequences', role: 'scope' },
        { id: 'a1_2', text: ' after sleep or continuous awake distraction.', role: 'neutral' },
      ],
    },
    author2: {
      author: 'Dr. Mateo Alvarez',
      journal: 'Experimental Sleep Medicine',
      year: 2025,
      methodTag: 'Quiet-Wake vs. Nap Crossover',
      segments: [
        { id: 'a2_0', text: 'Comparing ', role: 'neutral' },
        { id: 'a2_scope', text: '96 adults (ages 20–65) across 20-minute quiet-wakefulness rests and full naps', role: 'scope' },
        { id: 'a2_1', text: ', we observed that ', role: 'neutral' },
        { id: 'a2_thesis', text: 'slow-wave sleep still boosted complex irregular sequences, but simple rhythmic sequences consolidated equally well during quiet wakefulness', role: 'thesis' },
        { id: 'a2_2', text: '.', role: 'neutral' },
      ],
    },
    claimSlots: [
      {
        id: 'c4_strict',
        label: 'A1 Claim: Strictly Required for All Sequences',
        shortText: '"Strictly required to consolidate newly learned sequences"',
        expectedDataId: 'd4_simple',
      },
      {
        id: 'c4_complex',
        label: 'A1 Scope: Complex Irregular Sequences',
        shortText: '"Complex irregular key sequences after sleep"',
        expectedDataId: 'd4_complex',
      },
    ],
    dataPoints: [
      {
        id: 'd4_complex',
        label: 'A2 Data: Complex Task Boost',
        shortText: 'Slow-wave sleep boosted complex irregular sequence gains',
        targetClaimId: 'c4_complex',
        effect: 'supports',
      },
      {
        id: 'd4_simple',
        label: 'A2 Data: Quiet-Wake Equivalence',
        shortText: 'Simple rhythmic sequences consolidated equally in quiet rest',
        targetClaimId: 'c4_strict',
        effect: 'qualifies',
      },
    ],
    methodologyClash: {
      title: 'Task Complexity Clash',
      badge: 'Complex-Only vs. Split Difficulty',
      description:
        'Author 1 only tested complex irregular sequences against distracted wakefulness; Author 2 added quiet-wakefulness and simple rhythmic tasks. Overlap narrows to Partial Qualification!',
      sliderShift: -20,
      targetRange: [-35, 35],
      calibrationHint: 'Calibrate near the center ("Partial Qualification", -35% to +35%): sleep still helps complex tasks, but isn’t strictly required for simple ones.',
    },
    candidates: [
      {
        id: 'cand_4_ok',
        text: 'Slow-wave sleep remains beneficial for complex irregular motor sequences, but it is not strictly necessary when sequences are simple and rhythmic.',
        isExtreme: false,
        rejectReason: 'Keep this card! It captures both the agreement on complex tasks and the qualification on simple tasks.',
      },
      {
        id: 'cand_4_ext1',
        text: 'Quiet wakefulness can completely replace nightly sleep for athletes and musicians.',
        isExtreme: true,
        rejectReason: 'Beyond the text: Author 2 never claimed quiet rest replaces sleep, and noted sleep still boosted complex tasks.',
      },
      {
        id: 'cand_4_ext2',
        text: 'Older adults aged 60–65 cannot consolidate motor memories during slow-wave sleep.',
        isExtreme: true,
        rejectReason: 'Beyond the text: Author 2 included ages 20–65 in the sample but did not report age-related consolidation failure.',
      },
      {
        id: 'cand_4_ext3',
        text: 'REM dream sleep is the true driver of finger-tapping memory rather than slow-wave sleep.',
        isExtreme: true,
        rejectReason: 'Beyond the text: neither abstract attributes consolidation to REM dream sleep.',
      },
    ],
    correctBridge: 'partial_qualification',
    bridgeExplanation:
      'Author 2 agrees that slow-wave sleep boosts complex irregular sequences (matching Author 1’s test task), but qualifies the sweeping "strictly required" claim by showing quiet wakefulness consolidates simple rhythmic sequences just as well.',
    rebuttal: {
      prompt:
        'Reviewer 3 snaps: "Alvarez showed quiet wakefulness matched naps on simple sequences — doesn’t that make Kowalski’s slow-wave sleep effect an artifact?"',
      timeLimitSec: 18,
      options: [
        {
          id: 'reb4_a',
          text: 'No — Alvarez replicated the slow-wave boost on complex irregular sequences, so the effect is real but task-dependent.',
          isCorrect: true,
          feedback: 'Precision editorial judgment! Task complexity defines the boundary condition.',
        },
        {
          id: 'reb4_b',
          text: 'Yes — Kowalski’s students were simply tired from college exams.',
          isCorrect: false,
          feedback: 'Speculation beyond the text! Stay strictly anchored to reported experimental variables.',
        },
        {
          id: 'reb4_c',
          text: 'No — Alvarez proved naps last 90 minutes while quiet rest lasts 20 minutes, so they cannot be compared.',
          isCorrect: false,
          feedback: 'Misreads the study: Alvarez explicitly compared both conditions in a crossover design.',
        },
      ],
    },
  },
  {
    id: 'deep_sea_flash',
    number: 5,
    title: 'Deep-Sea Bioluminescent Flashes',
    discipline: 'Marine Biology',
    difficulty: 'Master',
    author1: {
      author: 'Dr. Claire Beaulieu',
      journal: 'Bathypelagic Ecology',
      year: 2023,
      methodTag: 'Tethered ROV Video Captures',
      segments: [
        { id: 'a1_0', text: 'Synchronized blue-green flashes in mesopelagic lanternfish ', role: 'neutral' },
        { id: 'a1_thesis', text: 'primarily serve as burglar alarms that summon larger secondary predators to drive away attacking squid', role: 'thesis' },
        { id: 'a1_1', text: '. We inferred this defense from ', role: 'neutral' },
        { id: 'a1_scope', text: 'three tethered ROV dives where bright spotlights illuminated nearby apex fish', role: 'scope' },
        { id: 'a1_2', text: '.', role: 'neutral' },
      ],
    },
    author2: {
      author: 'Dr. Samuel Mensah',
      journal: 'Deep-Ocean Behavioral Science',
      year: 2025,
      methodTag: '110 Untethered Camera Traps',
      segments: [
        { id: 'a2_0', text: 'Across ', role: 'neutral' },
        { id: 'a2_scope', text: '110 untethered red-light camera-trap encounters and controlled flume assays', role: 'scope' },
        { id: 'a2_1', text: ', ', role: 'neutral' },
        { id: 'a2_thesis', text: 'synchronized flashes disrupted squid strike accuracy via brief visual dazzling, while zero secondary predators arrived within 90 seconds', role: 'thesis' },
        { id: 'a2_2', text: ' of any flash event.', role: 'neutral' },
      ],
    },
    claimSlots: [
      {
        id: 'c5_alarm',
        label: 'A1 Claim: Summons Secondary Predators',
        shortText: '"Burglar alarms that summon larger secondary predators"',
        expectedDataId: 'd5_zero',
      },
      {
        id: 'c5_mechanism',
        label: 'A1 Mechanism: Drives Away Squid via Apex Fish',
        shortText: '"Apex fish drive away attacking squid"',
        expectedDataId: 'd5_dazzle',
      },
    ],
    dataPoints: [
      {
        id: 'd5_zero',
        label: 'A2 Data: Zero Apex Arrivals',
        shortText: 'Zero secondary predators arrived within 90s in 110 natural bouts',
        targetClaimId: 'c5_alarm',
        effect: 'contradicts',
      },
      {
        id: 'd5_dazzle',
        label: 'A2 Data: Direct Visual Dazzling',
        shortText: 'Flashes directly disrupted squid strike accuracy in flume assays',
        targetClaimId: 'c5_mechanism',
        effect: 'contradicts',
      },
    ],
    methodologyClash: {
      title: 'Observer Artifact Clash',
      badge: 'ROV Spotlights vs. Red-Light Traps',
      description:
        'Author 1’s tethered ROV spotlights may have attracted apex fish artificially; Author 2’s 110 unobtrusive camera traps recorded zero arrivals. Direct Refutation!',
      sliderShift: -36,
      targetRange: [-100, -45],
      calibrationHint: 'Slide left into "Direct Contradiction" (-100% to -45%): zero secondary predators arrived across 110 undisturbed encounters.',
    },
    candidates: [
      {
        id: 'cand_5_ok',
        text: 'Rather than summoning secondary predators, lanternfish flashes directly deter attacking squid by temporarily dazzling their vision.',
        isExtreme: false,
        rejectReason: 'Keep this card! It strictly matches Author 2’s zero-arrival and dazzling findings.',
      },
      {
        id: 'cand_5_ext1',
        text: 'The burglar-alarm hypothesis has been disproven for every bioluminescent organism in the ocean.',
        isExtreme: true,
        rejectReason: 'Overgeneralization: Author 2 studied mesopelagic lanternfish, not every bioluminescent organism.',
      },
      {
        id: 'cand_5_ext2',
        text: 'Mesopelagic squid are completely blind to red wavelengths and therefore cannot hunt in deep water.',
        isExtreme: true,
        rejectReason: 'Beyond the text: Author 2 used red light to avoid disturbance, not to prove squid cannot hunt.',
      },
      {
        id: 'cand_5_ext3',
        text: 'Lanternfish only flash to attract mates during winter spawning migrations.',
        isExtreme: true,
        rejectReason: 'Contradicts Author 2: Author 2 documented predator-deterrence dazzling during squid attacks.',
      },
    ],
    correctBridge: 'direct_refutation',
    bridgeExplanation:
      'Author 2’s 110 undisturbed encounters recorded zero secondary predators arriving within 90 seconds, directly refuting Author 1’s burglar-alarm claim and demonstrating direct visual dazzling instead.',
    rebuttal: {
      prompt:
        'Reviewer 3 challenges: "Mensah’s data is compelling — should our editorial note declare the burglar-alarm theory dead across all marine biology?"',
      timeLimitSec: 18,
      options: [
        {
          id: 'reb5_a',
          text: 'No — Mensah strictly refuted the mechanism in mesopelagic lanternfish-squid encounters, not across all marine taxa.',
          isCorrect: true,
          feedback: 'Masterful peer review! Even a direct refutation stays bound to the evidence scope.',
        },
        {
          id: 'reb5_b',
          text: 'Yes — 110 encounters is enough to generalize to every deep-sea phylum.',
          isCorrect: false,
          feedback: 'Extreme leap! Never extrapolate one species interaction to all phyla.',
        },
        {
          id: 'reb5_c',
          text: 'No — Mensah actually confirmed Beaulieu’s ROV spotlights worked well.',
          isCorrect: false,
          feedback: 'Incorrect: Mensah avoided spotlights entirely by using untethered red-light traps.',
        },
      ],
    },
  },
];
