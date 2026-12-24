import type { LevelData } from '../types';

export const LEVELS: LevelData[] = [
  {
    id: 'maritime-ledger',
    index: 0,
    title: 'The Maritime Ledger',
    sourceMeta: 'ARCHIVE 01 // 1847 CUSTOMS CHRONICLE',
    skeletonPreview: 'The weathered ledgers reveal a clandestine trade route.',
    segments: [
      {
        id: 'l1-s1',
        type: 'spine',
        text: 'The weathered ledgers,',
      },
      {
        id: 'l1-m1',
        type: 'appositive',
        text: 'a seven-volume chronicle of East India spice tariffs and coastal tolls,',
        shortLabel: 'APPOSITIVE',
        hint: 'Renames "The weathered ledgers" as a seven-volume chronicle.',
      },
      {
        id: 'l1-m2',
        type: 'participial',
        text: 'discovered beneath the floorboards of the abandoned customs house,',
        shortLabel: 'PARTICIPIAL',
        hint: 'Begins with the past participle "discovered" to modify "ledgers".',
      },
      {
        id: 'l1-m3',
        type: 'absolute',
        text: 'their crimson wax seals still intact after a century,',
        shortLabel: 'ABSOLUTE',
        hint: 'Noun ("their crimson wax seals") + modifier describing the whole scene.',
      },
      {
        id: 'l1-s2',
        type: 'spine',
        text: '{repair} a clandestine trade route',
        repair: {
          id: 'l1-r1',
          wrongText: 'reveals',
          correctText: 'reveal',
          options: ['reveals', 'reveal', 'has revealed'],
          prompt: 'Match the verb to the distant Core Subject ("The weathered ledgers"):',
          ruleExplanation:
            'Long-span Subject-Verb Agreement: Plural subject "The weathered ledgers" requires plural verb "reveal" across 26 intervening words.',
        },
      },
      {
        id: 'l1-m4',
        type: 'subordinate',
        text: 'that the admiralty had officially denied.',
        shortLabel: 'SUBORDINATE',
        hint: 'Dependent relative clause introduced by "that" with subject "the admiralty".',
      },
    ],
    paraphrases: [
      {
        id: 'l1-p1',
        text: 'Old customs ledgers found with unbroken seals prove that a secret trade route existed despite the navy’s official denials.',
        isCorrect: true,
        feedback: 'Exact match: preserves the core claim, the unbroken seals, and the admiralty’s denial.',
      },
      {
        id: 'l1-p2',
        text: 'The admiralty discovered seven hidden spice ledgers and used them to shut down coastal tolls for a century.',
        isCorrect: false,
        feedback: 'Misattributes the action: the admiralty denied the route rather than discovering the ledgers.',
      },
      {
        id: 'l1-p3',
        text: 'Because their wax seals were broken, the customs ledgers could not confirm any secret spice tariffs.',
        isCorrect: false,
        feedback: 'Contradicts the absolute phrase: the seals were intact, and the ledgers do reveal the route.',
      },
    ],
  },

  {
    id: 'observatory-dome',
    index: 1,
    title: 'The Observatory Dome',
    sourceMeta: 'ARCHIVE 02 // 1882 ASTRONOMICAL NOTES',
    skeletonPreview: 'The astronomer and her two assistants were documenting a subtle orbital drift.',
    segments: [
      {
        id: 'l2-m1',
        type: 'participial',
        text: 'Charting faint nebulae through the winter frost,',
        shortLabel: 'PARTICIPIAL',
        hint: 'Begins with the present participle "Charting" to describe the observers.',
      },
      {
        id: 'l2-s1',
        type: 'spine',
        text: 'the astronomer and her two assistants,',
      },
      {
        id: 'l2-m2',
        type: 'appositive',
        text: 'a trio of self-taught mathematicians from Edinburgh,',
        shortLabel: 'APPOSITIVE',
        hint: 'Noun phrase renaming "the astronomer and her two assistants".',
      },
      {
        id: 'l2-m3',
        type: 'absolute',
        text: 'the brass telescope calibrated to the freezing meridian,',
        shortLabel: 'ABSOLUTE',
        hint: 'Independent noun ("the brass telescope") + participle ("calibrated").',
      },
      {
        id: 'l2-s2',
        type: 'spine',
        text: '{repair} documenting a subtle orbital drift',
        repair: {
          id: 'l2-r1',
          wrongText: 'was',
          correctText: 'were',
          options: ['was', 'were', 'is'],
          prompt: 'Check the compound Core Subject ("the astronomer and her two assistants"):',
          ruleExplanation:
            'Compound Subject Agreement: Two subjects joined by "and" form a plural subject requiring "were" (not singular "was").',
        },
      },
      {
        id: 'l2-m4',
        type: 'subordinate',
        text: 'which contradicted every published almanac of the decade.',
        shortLabel: 'SUBORDINATE',
        hint: 'Dependent clause introduced by "which" with its own verb "contradicted".',
      },
    ],
    paraphrases: [
      {
        id: 'l2-p1',
        text: 'Published almanacs from Edinburgh forced the astronomer to recalibrate her brass telescope during winter.',
        isCorrect: false,
        feedback: 'Flips cause and effect: the orbital drift contradicted the almanacs, not vice versa.',
      },
      {
        id: 'l2-p2',
        text: 'With their telescope carefully aligned, the astronomer and her two assistants recorded a slight orbital shift that disproved existing star charts.',
        isCorrect: true,
        feedback: 'Crystal clear: accurately conveys the team, the calibrated instrument, and the contradictory finding.',
      },
      {
        id: 'l2-p3',
        text: 'Three mathematicians confirmed that every almanac of the decade accurately predicted the winter nebulae.',
        isCorrect: false,
        feedback: 'Reverses the meaning: their observations contradicted the published almanacs.',
      },
    ],
  },

  {
    id: 'botanical-treatise',
    index: 2,
    title: 'The Alpine Lichens',
    sourceMeta: 'ARCHIVE 03 // 1859 BOTANICAL TREATISE',
    skeletonPreview: 'The alpine lichens thrive without soil.',
    segments: [
      {
        id: 'l3-m1',
        type: 'subordinate',
        text: 'Although the glacial winds scoured the volcanic ridge,',
        shortLabel: 'SUBORDINATE',
        hint: 'Adverbial dependent clause starting with the subordinating conjunction "Although".',
      },
      {
        id: 'l3-s1',
        type: 'spine',
        text: 'the alpine lichens,',
      },
      {
        id: 'l3-m2',
        type: 'appositive',
        text: 'delicate symbiotic organisms of fungus and algae,',
        shortLabel: 'APPOSITIVE',
        hint: 'Defines and renames "the alpine lichens".',
      },
      {
        id: 'l3-m3',
        type: 'participial',
        text: 'clinging tenaciously to iron-rich basalt,',
        shortLabel: 'PARTICIPIAL',
        hint: 'Present participle "clinging" modifying the lichens.',
      },
      {
        id: 'l3-s2',
        type: 'spine',
        text: '{repair} without soil,',
        repair: {
          id: 'l3-r1',
          wrongText: 'thrives',
          correctText: 'thrive',
          options: ['thrives', 'thrive', 'has thrived'],
          prompt: 'Align the main verb with plural subject "the alpine lichens":',
          ruleExplanation:
            'Subject-Verb Agreement: Plural subject "the alpine lichens" takes the plural verb "thrive".',
        },
      },
      {
        id: 'l3-m4',
        type: 'absolute',
        text: '{repair} pale filaments absorbing mist directly from the clouds.',
        shortLabel: 'ABSOLUTE',
        hint: 'Noun ("pale filaments") + participle ("absorbing") adding atmospheric detail.',
        repair: {
          id: 'l3-r2',
          wrongText: 'its',
          correctText: 'their',
          options: ['its', 'their', 'his'],
          prompt: 'Repair the pronoun in the absolute phrase to match "the alpine lichens":',
          ruleExplanation:
            'Pronoun-Antecedent Agreement: Plural antecedent "the alpine lichens" requires plural possessive "their".',
        },
      },
    ],
    paraphrases: [
      {
        id: 'l3-p1',
        text: 'Despite fierce mountain winds, alpine lichens survive without soil on volcanic rock by drawing moisture straight from the clouds.',
        isCorrect: true,
        feedback: 'Spot on: captures the concession, core survival without soil, and mist absorption.',
      },
      {
        id: 'l3-p2',
        text: 'Glacial winds stripped the alpine lichens off the basalt ridge until fresh soil formed from volcanic clouds.',
        isCorrect: false,
        feedback: 'Distorts the core spine: the lichens cling tightly and thrive without soil.',
      },
      {
        id: 'l3-p3',
        text: 'Because fungus and algae cannot share moisture, alpine lichens only grow in sheltered valleys.',
        isCorrect: false,
        feedback: 'Contradicts both "symbiotic" and the volcanic ridge setting.',
      },
    ],
  },

  {
    id: 'civic-aqueduct',
    index: 3,
    title: 'The Civic Aqueduct',
    sourceMeta: 'ARCHIVE 04 // ENGINEERING MONOGRAPH',
    skeletonPreview: 'The series of vaulted stone arches has outlasted the empire.',
    segments: [
      {
        id: 'l4-m1',
        type: 'participial',
        text: 'Engineered to carry mountain spring water across forty miles of arid limestone,',
        shortLabel: 'PARTICIPIAL',
        hint: 'Past participle "Engineered" modifying the aqueduct structure.',
      },
      {
        id: 'l4-s1',
        type: 'spine',
        text: 'the series of vaulted stone arches,',
      },
      {
        id: 'l4-m2',
        type: 'appositive',
        text: 'a monument to provincial surveying and hydraulic calculus,',
        shortLabel: 'APPOSITIVE',
        hint: 'Renames "the series of vaulted stone arches" as a monument.',
      },
      {
        id: 'l4-s2',
        type: 'spine',
        text: '{repair} outlasted the empire',
        repair: {
          id: 'l4-r1',
          wrongText: 'have',
          correctText: 'has',
          options: ['have', 'has', 'were'],
          prompt: 'Identify the true singular head noun in "the series of vaulted stone arches":',
          ruleExplanation:
            'Prepositional Trap: The head subject is singular "series" (not the object of the preposition "arches"), so it requires singular "has".',
        },
      },
      {
        id: 'l4-m3',
        type: 'subordinate',
        text: 'that commissioned {repair},',
        shortLabel: 'SUBORDINATE',
        hint: 'Relative clause ("that commissioned...") defining "the empire".',
        repair: {
          id: 'l4-r2',
          wrongText: 'them',
          correctText: 'it',
          options: ['them', 'it', 'those'],
          prompt: 'Match the pronoun to the singular head noun "the series":',
          ruleExplanation:
            'Pronoun Agreement: Since "the series" is singular, the pronoun referring back to it must be singular "it".',
        },
      },
      {
        id: 'l4-m4',
        type: 'absolute',
        text: 'its mortar hardened into artificial stone by volcanic ash.',
        shortLabel: 'ABSOLUTE',
        hint: 'Noun ("its mortar") + participle ("hardened") explaining its durability.',
      },
    ],
    paraphrases: [
      {
        id: 'l4-p1',
        text: 'Volcanic ash destroyed forty miles of limestone arches shortly after the empire collapsed.',
        isCorrect: false,
        feedback: 'Opposite meaning: volcanic ash hardened the mortar, helping the aqueduct outlast the empire.',
      },
      {
        id: 'l4-p2',
        text: 'Built to carry spring water forty miles using volcanic-ash mortar, the vaulted stone aqueduct has survived longer than the empire that built it.',
        isCorrect: true,
        feedback: 'Accurate and concise: preserves the engineering purpose, durability, and survival.',
      },
      {
        id: 'l4-p3',
        text: 'Provincial surveyors abandoned the stone arches because mountain spring water could not cross arid limestone.',
        isCorrect: false,
        feedback: 'Contradicts the text: the arches were engineered specifically to carry water across limestone.',
      },
    ],
  },

  {
    id: 'constitutional-debate',
    index: 4,
    title: 'The Assembly Deadlock',
    sourceMeta: 'ARCHIVE 05 // 1868 PARLIAMENTARY RECORD',
    skeletonPreview: 'Neither the senior magistrate nor the provincial envoy was willing to endorse the tariff.',
    segments: [
      {
        id: 'l5-m1',
        type: 'participial',
        text: 'Assembled inside the candlelit chamber after weeks of deadlock,',
        shortLabel: 'PARTICIPIAL',
        hint: 'Past participle "Assembled" describing the officials.',
      },
      {
        id: 'l5-s1',
        type: 'spine',
        text: 'neither the senior magistrate nor the provincial envoy,',
      },
      {
        id: 'l5-m2',
        type: 'appositive',
        text: 'seasoned veterans of parliamentary compromise,',
        shortLabel: 'APPOSITIVE',
        hint: 'Renames both officials as "seasoned veterans".',
      },
      {
        id: 'l5-s2',
        type: 'spine',
        text: '{repair} willing to endorse the tariff',
        repair: {
          id: 'l5-r1',
          wrongText: 'were',
          correctText: 'was',
          options: ['were', 'was', 'are'],
          prompt: 'Apply the "neither...nor" proximity rule with singular "the provincial envoy":',
          ruleExplanation:
            'Correlative Conjunction Rule: With "neither X nor Y", the verb matches the nearer subject ("the provincial envoy" → singular "was").',
        },
      },
      {
        id: 'l5-m3',
        type: 'subordinate',
        text: 'that the treasury board {repair} drafted in secret,',
        shortLabel: 'SUBORDINATE',
        hint: 'Relative clause ("that the treasury board...") modifying "the tariff".',
        repair: {
          id: 'l5-r2',
          wrongText: 'have',
          correctText: 'had',
          options: ['have', 'had', 'are'],
          prompt: 'Match past-tense sequence and singular subject "the treasury board":',
          ruleExplanation:
            'Tense & Number Agreement: Singular "treasury board" in a past-time sequence takes past perfect "had drafted".',
        },
      },
      {
        id: 'l5-m4',
        type: 'absolute',
        text: 'the public galleries leaning forward in hushed suspense.',
        shortLabel: 'ABSOLUTE',
        hint: 'Noun ("the public galleries") + participle ("leaning") setting the atmosphere.',
      },
    ],
    paraphrases: [
      {
        id: 'l5-p1',
        text: 'After weeks of stalemate, neither the magistrate nor the envoy would back the treasury board’s secretly drafted tariff while the crowd watched intently.',
        isCorrect: true,
        feedback: 'Exact translation: captures the refusal by both officials, the secret tariff, and the tense audience.',
      },
      {
        id: 'l5-p2',
        text: 'Both the magistrate and the envoy secretly drafted a compromise tariff that delighted the public galleries.',
        isCorrect: false,
        feedback: 'Reverses who drafted the tariff and whether they endorsed it.',
      },
      {
        id: 'l5-p3',
        text: 'The treasury board forced the hushed galleries to vote on the tariff after the magistrate resigned.',
        isCorrect: false,
        feedback: 'Invents events not present in the original syntax tree.',
      },
    ],
  },

  {
    id: 'acoustic-treatise',
    index: 5,
    title: 'The Acoustic Treatise',
    sourceMeta: 'ARCHIVE 06 // 1874 PHYSICS LECTURE',
    skeletonPreview: 'Each of the resonance experiments demonstrates with mathematical clarity.',
    segments: [
      {
        id: 'l6-m1',
        type: 'absolute',
        text: 'The iron tuning forks struck in rapid succession,',
        shortLabel: 'ABSOLUTE',
        hint: 'Noun ("The iron tuning forks") + past participle ("struck") framing the experiment.',
      },
      {
        id: 'l6-s1',
        type: 'spine',
        text: 'each of the resonance experiments,',
      },
      {
        id: 'l6-m2',
        type: 'appositive',
        text: 'a meticulous inquiry into harmonic overtones and sympathetic vibration,',
        shortLabel: 'APPOSITIVE',
        hint: 'Renames each experiment as "a meticulous inquiry...".',
      },
      {
        id: 'l6-m3',
        type: 'participial',
        text: 'conducted within the oak-paneled lecture theater,',
        shortLabel: 'PARTICIPIAL',
        hint: 'Past participle "conducted" giving the experiment’s setting.',
      },
      {
        id: 'l6-s2',
        type: 'spine',
        text: '{repair} with mathematical clarity',
        repair: {
          id: 'l6-r1',
          wrongText: 'demonstrate',
          correctText: 'demonstrates',
          options: ['demonstrate', 'demonstrates', 'are demonstrating'],
          prompt: 'Check the indefinite pronoun head subject ("Each of the resonance experiments"):',
          ruleExplanation:
            'Indefinite Pronoun Rule: "Each" is always singular, so it requires the singular verb "demonstrates".',
        },
      },
      {
        id: 'l6-m4',
        type: 'subordinate',
        text: 'that invisible sound waves obey ratios as strict as {repair} geometric counterparts.',
        shortLabel: 'SUBORDINATE',
        hint: 'Noun clause introduced by "that" acting as the direct object of "demonstrates".',
        repair: {
          id: 'l6-r2',
          wrongText: 'its',
          correctText: 'their',
          options: ['its', 'their', 'his'],
          prompt: 'Align the possessive pronoun with plural "invisible sound waves":',
          ruleExplanation:
            'Pronoun-Antecedent Agreement: Plural noun "sound waves" requires plural possessive "their".',
        },
      },
    ],
    paraphrases: [
      {
        id: 'l6-p1',
        text: 'Oak-paneled lecture halls distort iron tuning forks so that sound waves cannot follow geometric ratios.',
        isCorrect: false,
        feedback: 'Contradicts the core finding: the experiments prove sound waves obey strict ratios.',
      },
      {
        id: 'l6-p2',
        text: 'Using struck tuning forks in a lecture hall, every resonance experiment clearly proves that sound waves follow strict mathematical ratios just like geometry.',
        isCorrect: true,
        feedback: 'Masterful paraphrase: captures the apparatus, clarity, and mathematical thesis.',
      },
      {
        id: 'l6-p3',
        text: 'Only one of the harmonic experiments succeeded in producing sympathetic vibration in iron forks.',
        isCorrect: false,
        feedback: 'Misreads "each of the experiments": every experiment demonstrated the principle.',
      },
    ],
  },
];
