import type { ArgumentItem } from '../types';

export const ARGUMENT_BANK: ArgumentItem[] = [
  // =========================================================================
  // DEDUCTIVE — VALID & SOUND (True premises + logically airtight structure)
  // =========================================================================
  {
    id: 'ded-vs-01',
    tier: 1,
    circuit: 'deductive',
    premises: [
      'All noble gases have a full outer electron shell.',
      'Neon is a noble gas.',
    ],
    conclusion: 'Therefore, neon has a full outer electron shell.',
    deductiveVerdict: 'valid_sound',
    tag: 'Categorical Syllogism (Valid & Sound)',
    explanation:
      'Both premises are scientifically true, and the conclusion follows with 100% logical necessity.',
  },
  {
    id: 'ded-vs-02',
    tier: 1,
    circuit: 'deductive',
    premises: [
      'If a triangle has three equal sides, then it has three equal angles.',
      'Triangle ABC has three equal sides.',
    ],
    conclusion: 'Therefore, triangle ABC has three equal angles.',
    deductiveVerdict: 'valid_sound',
    tag: 'Modus Ponens (Valid & Sound)',
    explanation:
      'Classic Modus Ponens (If P then Q; P; therefore Q) built on a true geometric theorem.',
  },
  {
    id: 'ded-vs-03',
    tier: 1,
    circuit: 'deductive',
    premises: [
      'Every integer divisible by 4 is also divisible by 2.',
      '36 is divisible by 4.',
    ],
    conclusion: 'Therefore, 36 is divisible by 2.',
    deductiveVerdict: 'valid_sound',
    tag: 'Universal Instantiation (Valid & Sound)',
    explanation:
      'The rule is mathematically true, 36 satisfies the condition, and the conclusion is guaranteed.',
  },
  {
    id: 'ded-vs-04',
    tier: 2,
    circuit: 'deductive',
    premises: [
      'If a substance is pure liquid water at sea level, it boils at 100°C.',
      'This sample does not boil at 100°C at sea level.',
    ],
    conclusion: 'Therefore, this sample is not pure liquid water.',
    deductiveVerdict: 'valid_sound',
    tag: 'Modus Tollens (Valid & Sound)',
    explanation:
      'Modus Tollens (If P then Q; not Q; therefore not P) is structurally valid and factually sound.',
  },
  {
    id: 'ded-vs-05',
    tier: 2,
    circuit: 'deductive',
    premises: [
      'All mammals breathe air using lungs.',
      'All dolphins are mammals.',
    ],
    conclusion: 'Therefore, all dolphins breathe air using lungs.',
    deductiveVerdict: 'valid_sound',
    tag: 'Barbara Syllogism (Valid & Sound)',
    explanation:
      'Universal chain (All M are P; All S are M; so All S are P) with factually accurate biological premises.',
  },
  {
    id: 'ded-vs-06',
    tier: 2,
    circuit: 'deductive',
    premises: [
      'Either a whole number greater than 1 is prime or it is composite.',
      '29 is a whole number greater than 1 and is not composite.',
    ],
    conclusion: 'Therefore, 29 is prime.',
    deductiveVerdict: 'valid_sound',
    tag: 'Disjunctive Syllogism (Valid & Sound)',
    explanation:
      'Eliminating one branch of a true exhaustive disjunction logically guarantees the remaining branch.',
  },
  {
    id: 'ded-vs-07',
    tier: 3,
    circuit: 'deductive',
    premises: [
      'If an organism performs photosynthesis, it converts light into chemical energy.',
      'If an organism converts light into chemical energy, it acts as a primary producer.',
    ],
    conclusion: 'Therefore, if an organism performs photosynthesis, it acts as a primary producer.',
    deductiveVerdict: 'valid_sound',
    tag: 'Hypothetical Syllogism (Valid & Sound)',
    explanation:
      'Valid conditional chain (P → Q, Q → R, therefore P → R) grounded in accurate ecology.',
  },
  {
    id: 'ded-vs-08',
    tier: 3,
    circuit: 'deductive',
    premises: [
      'No reptiles are warm-blooded mammals.',
      'All iguanas are reptiles.',
    ],
    conclusion: 'Therefore, no iguanas are warm-blooded mammals.',
    deductiveVerdict: 'valid_sound',
    tag: 'Celarent Syllogism (Valid & Sound)',
    explanation:
      'Excluding an entire category from a group validly excludes all members of that category, with true premises.',
  },

  // =========================================================================
  // DEDUCTIVE — VALID & UNSOUND (Airtight logic, but >= 1 false premise!)
  // =========================================================================
  {
    id: 'ded-vu-01',
    tier: 1,
    circuit: 'deductive',
    premises: [
      'All birds can fly.',
      'Penguins are birds.',
    ],
    conclusion: 'Therefore, penguins can fly.',
    deductiveVerdict: 'valid_unsound',
    tag: 'Valid Form, False Premise',
    explanation:
      'The deductive structure is 100% valid, but Premise 1 is factually false (penguins and ostriches cannot fly), making it unsound.',
  },
  {
    id: 'ded-vu-02',
    tier: 1,
    circuit: 'deductive',
    premises: [
      'All metals are liquid at room temperature.',
      'Copper is a metal.',
    ],
    conclusion: 'Therefore, copper is liquid at room temperature.',
    deductiveVerdict: 'valid_unsound',
    tag: 'Valid Form, False Premise',
    explanation:
      'If the premises were true, the conclusion would have to be true (valid). Because most metals are solid at room temp, it is unsound.',
  },
  {
    id: 'ded-vu-03',
    tier: 2,
    circuit: 'deductive',
    premises: [
      'Every prime number is an odd number.',
      '2 is a prime number.',
    ],
    conclusion: 'Therefore, 2 is an odd number.',
    deductiveVerdict: 'valid_unsound',
    tag: 'Valid Form, False Math Premise',
    explanation:
      'Valid universal instantiation, but Premise 1 is false because 2 is an even prime—so the syllogism is valid yet unsound.',
  },
  {
    id: 'ded-vu-04',
    tier: 2,
    circuit: 'deductive',
    premises: [
      'If a planet orbits the Sun, it has at least one moon.',
      'Venus orbits the Sun.',
    ],
    conclusion: 'Therefore, Venus has at least one moon.',
    deductiveVerdict: 'valid_unsound',
    tag: 'Modus Ponens, Unsound',
    explanation:
      'Structurally valid Modus Ponens, but factually unsound because Premise 1 is false (Mercury and Venus have no moons).',
  },
  {
    id: 'ded-vu-05',
    tier: 2,
    circuit: 'deductive',
    premises: [
      'All fish live exclusively in saltwater oceans.',
      'Rainbow trout are fish.',
    ],
    conclusion: 'Therefore, rainbow trout live exclusively in saltwater oceans.',
    deductiveVerdict: 'valid_unsound',
    tag: 'Valid Form, False Premise',
    explanation:
      'The conclusion follows necessarily from the premises (valid), but freshwater fish disprove Premise 1 (unsound).',
  },
  {
    id: 'ded-vu-06',
    tier: 3,
    circuit: 'deductive',
    premises: [
      'All spiders are insects.',
      'All insects have six legs.',
    ],
    conclusion: 'Therefore, all spiders have six legs.',
    deductiveVerdict: 'valid_unsound',
    tag: 'Barbara Form, Unsound',
    explanation:
      'Valid transitive chain (A → B → C), but unsound because spiders are arachnids, not insects.',
  },
  {
    id: 'ded-vu-07',
    tier: 3,
    circuit: 'deductive',
    premises: [
      'All planets in our solar system are made of solid iron.',
      'Jupiter is a planet in our solar system.',
    ],
    conclusion: 'Therefore, Jupiter is made of solid iron.',
    deductiveVerdict: 'valid_unsound',
    tag: 'Valid Form, False Premise',
    explanation:
      'Perfectly valid deductive form, but unsound because gas giants falsify Premise 1.',
  },
  {
    id: 'ded-vu-08',
    tier: 3,
    circuit: 'deductive',
    premises: [
      'If a quadrilateral has four right angles, it must be a square.',
      'This rectangular doorway has four right angles.',
    ],
    conclusion: 'Therefore, this rectangular doorway must be a square.',
    deductiveVerdict: 'valid_unsound',
    tag: 'Valid Form, False Definition',
    explanation:
      'Valid Modus Ponens, but unsound: non-square rectangles also have four right angles, so Premise 1 is false.',
  },

  // =========================================================================
  // DEDUCTIVE — INVALID (Formal logical fallacy — conclusion does NOT follow)
  // =========================================================================
  {
    id: 'ded-inv-01',
    tier: 1,
    circuit: 'deductive',
    premises: [
      'If it rains, the courtyard pavement gets wet.',
      'The courtyard pavement is wet.',
    ],
    conclusion: 'Therefore, it rained.',
    deductiveVerdict: 'invalid',
    tag: 'Affirming the Consequent',
    explanation:
      'Invalid formal fallacy: the pavement could be wet from sprinklers or a hose. Q being true does not guarantee P.',
  },
  {
    id: 'ded-inv-02',
    tier: 1,
    circuit: 'deductive',
    premises: [
      'All dogs are mammals.',
      'All whales are mammals.',
    ],
    conclusion: 'Therefore, all dogs are whales.',
    deductiveVerdict: 'invalid',
    tag: 'Undistributed Middle',
    explanation:
      'Invalid: sharing a broader category ("mammals") does not mean two subgroups overlap.',
  },
  {
    id: 'ded-inv-03',
    tier: 2,
    circuit: 'deductive',
    premises: [
      'If you live in Tokyo, then you live in Japan.',
      'Maya does not live in Tokyo.',
    ],
    conclusion: 'Therefore, Maya does not live in Japan.',
    deductiveVerdict: 'invalid',
    tag: 'Denying the Antecedent',
    explanation:
      'Invalid fallacy: Maya could live in Osaka or Kyoto. "Not P" does not logically entail "Not Q".',
  },
  {
    id: 'ded-inv-04',
    tier: 2,
    circuit: 'deductive',
    premises: [
      'All squares are rectangles.',
      'Shape X is a rectangle.',
    ],
    conclusion: 'Therefore, Shape X is a square.',
    deductiveVerdict: 'invalid',
    tag: 'Converse Error',
    explanation:
      'Invalid: every square is a rectangle, but a rectangle does not have to have four equal sides.',
  },
  {
    id: 'ded-inv-05',
    tier: 2,
    circuit: 'deductive',
    premises: [
      'Some musicians are software engineers.',
      'All software engineers use computers.',
    ],
    conclusion: 'Therefore, all musicians use computers.',
    deductiveVerdict: 'invalid',
    tag: 'Illicit Generalization in Syllogism',
    explanation:
      'Invalid: Premise 1 only refers to *some* musicians, so a conclusion about *all* musicians does not follow.',
  },
  {
    id: 'ded-inv-06',
    tier: 3,
    circuit: 'deductive',
    premises: [
      'If a student studies every night, they pass the exam.',
      'Devon passed the exam.',
    ],
    conclusion: 'Therefore, Devon studied every night.',
    deductiveVerdict: 'invalid',
    tag: 'Affirming the Consequent',
    explanation:
      'Invalid: passing is guaranteed by studying every night, but Devon could have passed through prior mastery or cramming.',
  },
  {
    id: 'ded-inv-07',
    tier: 3,
    circuit: 'deductive',
    premises: [
      'No reptiles have fur.',
      'Sharks do not have fur.',
    ],
    conclusion: 'Therefore, sharks are reptiles.',
    deductiveVerdict: 'invalid',
    tag: 'Fallacy of Exclusive / Reversed Negation',
    explanation:
      'Invalid: lacking fur does not place an animal inside the reptile category.',
  },
  {
    id: 'ded-inv-08',
    tier: 3,
    circuit: 'deductive',
    premises: [
      'All roses are flowers.',
      'Some flowers fade quickly.',
    ],
    conclusion: 'Therefore, some roses fade quickly.',
    deductiveVerdict: 'invalid',
    tag: 'Undistributed Middle (True Conclusion Trap)',
    explanation:
      'Invalid even though the conclusion happens to be true in real life: the flowers that fade quickly might not include roses.',
  },

  // =========================================================================
  // INDUCTIVE — STRONG / COGENT (Large, diverse, unbiased sample)
  // =========================================================================
  {
    id: 'ind-str-01',
    tier: 1,
    circuit: 'inductive',
    premises: [
      'A random survey of 2,400 voters across all 12 districts found 68% support building a new public library.',
      'The sample matched census demographics for age and income.',
    ],
    conclusion: 'Therefore, a majority of city voters likely support the library proposal.',
    inductiveVerdict: 'strong',
    inductiveMetrics: {
      sampleSize: 'n = 2,400',
      diversity: 'High',
      biasRisk: 'Low',
      confidence: 86,
    },
    tag: 'Representative Random Sample',
    explanation:
      'Large, randomly selected, demographically balanced sample supports a well-calibrated probabilistic conclusion.',
  },
  {
    id: 'ind-str-02',
    tier: 1,
    circuit: 'inductive',
    premises: [
      'Engineers stress-tested 500 randomly pulled batteries from 10 different factory batches.',
      '497 batteries held over 95% capacity after 500 charge cycles.',
    ],
    conclusion: 'Therefore, batteries from this production line will probably retain high capacity.',
    inductiveVerdict: 'strong',
    inductiveMetrics: {
      sampleSize: 'n = 500 (10 batches)',
      diversity: 'High',
      biasRisk: 'Low',
      confidence: 91,
    },
    tag: 'Quality-Control Induction',
    explanation:
      'Random sampling across multiple batches with a consistent 99.4% pass rate yields a strong inductive inference.',
  },
  {
    id: 'ind-str-03',
    tier: 1,
    circuit: 'inductive',
    premises: [
      'Over the past 40 years, lake ice at this weather station has melted by April 15 in 38 of 40 springs.',
      'Current spring temperatures match the 40-year average.',
    ],
    conclusion: 'Therefore, the lake ice will likely melt by mid-April this year.',
    inductiveVerdict: 'strong',
    inductiveMetrics: {
      sampleSize: '40 years',
      diversity: 'High',
      biasRisk: 'Low',
      confidence: 84,
    },
    tag: 'Longitudinal Trend',
    explanation:
      'Four decades of consistent historical records under comparable conditions provide strong inductive support.',
  },
  {
    id: 'ind-str-04',
    tier: 2,
    circuit: 'inductive',
    premises: [
      'In a double-blind trial of 1,800 patients across 15 clinics, the new allergy spray reduced symptoms in 81% of cases versus 24% on placebo.',
      'Participants varied in age, allergy severity, and region.',
    ],
    conclusion: 'Therefore, the spray is likely effective for most adult allergy patients.',
    inductiveVerdict: 'strong',
    inductiveMetrics: {
      sampleSize: 'n = 1,800 (15 clinics)',
      diversity: 'High',
      biasRisk: 'Low',
      confidence: 89,
    },
    tag: 'Controlled Clinical Induction',
    explanation:
      'Double-blind controls, placebo comparison, and large multi-site diversity make this a cogent inductive argument.',
  },
  {
    id: 'ind-str-05',
    tier: 2,
    circuit: 'inductive',
    premises: [
      'Marine biologists sampled water at 90 randomly chosen coordinates across the bay during every season for 3 years.',
      'Dissolved oxygen stayed above healthy thresholds in 94% of readings.',
    ],
    conclusion: 'Therefore, the bay probably maintains healthy oxygen levels year-round.',
    inductiveVerdict: 'strong',
    inductiveMetrics: {
      sampleSize: '90 sites × 12 seasons',
      diversity: 'High',
      biasRisk: 'Low',
      confidence: 85,
    },
    tag: 'Stratified Environmental Sample',
    explanation:
      'Sampling across space and all seasons avoids seasonal bias and strongly supports the probabilistic claim.',
  },
  {
    id: 'ind-str-06',
    tier: 2,
    circuit: 'inductive',
    premises: [
      'A school district randomly audited 600 student laptops from all 8 high schools.',
      'Only 3% needed hinge repairs after two years of daily use.',
    ],
    conclusion: 'Therefore, this laptop model is probably durable enough for district-wide rollout.',
    inductiveVerdict: 'strong',
    inductiveMetrics: {
      sampleSize: 'n = 600 (8 schools)',
      diversity: 'High',
      biasRisk: 'Low',
      confidence: 82,
    },
    tag: 'Cross-Site Random Audit',
    explanation:
      'Broad random coverage across every school in the district justifies a strong inductive forecast.',
  },
  {
    id: 'ind-str-07',
    tier: 3,
    circuit: 'inductive',
    premises: [
      'Agronomists tested a drought-resistant wheat strain on 120 randomly assigned plots across four soil types.',
      'It outperformed standard wheat by 18% in dry conditions on 112 of the plots.',
    ],
    conclusion: 'Therefore, the strain will likely improve dry-season yields across similar regional farms.',
    inductiveVerdict: 'strong',
    inductiveMetrics: {
      sampleSize: '120 plots (4 soils)',
      diversity: 'High',
      biasRisk: 'Low',
      confidence: 88,
    },
    tag: 'Randomized Field Trial',
    explanation:
      'Random plot assignment across diverse soil conditions keeps bias low and makes the inductive generalization strong.',
  },
  {
    id: 'ind-str-08',
    tier: 3,
    circuit: 'inductive',
    premises: [
      'An independent lab benchmarked 320 randomly selected municipal buses over 18 months of city routes.',
      'Electric buses averaged 42% lower maintenance cost per mile than diesel buses.',
    ],
    conclusion: 'Therefore, switching similar city routes to electric buses will probably reduce maintenance costs.',
    inductiveVerdict: 'strong',
    inductiveMetrics: {
      sampleSize: '320 buses (18 mo)',
      diversity: 'High',
      biasRisk: 'Low',
      confidence: 83,
    },
    tag: 'Independent Longitudinal Data',
    explanation:
      'Large fleet size, extended duration, and an independent evaluator yield a cogent inductive generalization.',
  },

  // =========================================================================
  // INDUCTIVE — HASTY / BIASED GENERALIZATION (Tiny or biased sample)
  // =========================================================================
  {
    id: 'ind-has-01',
    tier: 1,
    circuit: 'inductive',
    premises: [
      'My friend bought a red hatchback and its transmission failed in the first month.',
      'My neighbor also had a red car that broke down last week.',
    ],
    conclusion: 'Therefore, all red cars are mechanically unreliable.',
    inductiveVerdict: 'hasty',
    inductiveMetrics: {
      sampleSize: 'n = 2 anecdotes',
      diversity: 'Low',
      biasRisk: 'High',
      confidence: 14,
    },
    tag: 'Hasty Generalization (Tiny Sample)',
    explanation:
      'Two personal anecdotes are far too small a sample to generalize about millions of vehicles.',
  },
  {
    id: 'ind-has-02',
    tier: 1,
    circuit: 'inductive',
    premises: [
      'A reporter interviewed 15 people leaving a vegan bakery.',
      '14 of them said the city needs more plant-based restaurants.',
    ],
    conclusion: 'Therefore, over 90% of city residents want more plant-based restaurants.',
    inductiveVerdict: 'hasty',
    inductiveMetrics: {
      sampleSize: 'n = 15 (1 shop)',
      diversity: 'Low',
      biasRisk: 'High',
      confidence: 19,
    },
    tag: 'Location Selection Bias',
    explanation:
      'Polling customers outside a vegan bakery severely biases the sample toward people who already favor plant-based food.',
  },
  {
    id: 'ind-has-03',
    tier: 1,
    circuit: 'inductive',
    premises: [
      'Three students in the front row finished the physics quiz in ten minutes.',
      'All three scored 100%.',
    ],
    conclusion: 'Therefore, the entire grade level found the physics quiz easy.',
    inductiveVerdict: 'hasty',
    inductiveMetrics: {
      sampleSize: 'n = 3 students',
      diversity: 'Low',
      biasRisk: 'High',
      confidence: 16,
    },
    tag: 'Hasty Generalization',
    explanation:
      'Three front-row students are neither large enough nor representative of an entire grade level.',
  },
  {
    id: 'ind-has-04',
    tier: 2,
    circuit: 'inductive',
    premises: [
      'An online gaming forum posted a voluntary poll asking whether esports should replace varsity track.',
      '84% of the 400 respondents voted yes.',
    ],
    conclusion: 'Therefore, most high school students want esports to replace varsity track.',
    inductiveVerdict: 'hasty',
    inductiveMetrics: {
      sampleSize: 'n = 400 (self-selected)',
      diversity: 'Low',
      biasRisk: 'High',
      confidence: 22,
    },
    tag: 'Self-Selection Bias',
    explanation:
      'Even with 400 responses, a voluntary poll on a gaming forum heavily over-represents gamers and cannot generalize to all students.',
  },
  {
    id: 'ind-has-05',
    tier: 2,
    circuit: 'inductive',
    premises: [
      'A headphone brand asked 30 paid influencers to review its new wireless earbuds.',
      '29 of them gave 5-star ratings.',
    ],
    conclusion: 'Therefore, everyday buyers will almost certainly rate these earbuds 5 stars.',
    inductiveVerdict: 'hasty',
    inductiveMetrics: {
      sampleSize: 'n = 30 (sponsored)',
      diversity: 'Low',
      biasRisk: 'High',
      confidence: 18,
    },
    tag: 'Funding / Incentive Bias',
    explanation:
      'Paid reviewers have a financial incentive to praise the product, making the sample strongly biased.',
  },
  {
    id: 'ind-has-06',
    tier: 2,
    circuit: 'inductive',
    premises: [
      'A developer tested her mobile app on her own flagship phone over fast office Wi-Fi.',
      'The app never crashed during a 20-minute session.',
    ],
    conclusion: 'Therefore, the app will run bug-free for all users worldwide.',
    inductiveVerdict: 'hasty',
    inductiveMetrics: {
      sampleSize: 'n = 1 device',
      diversity: 'Low',
      biasRisk: 'High',
      confidence: 15,
    },
    tag: 'Single-Case Extrapolation',
    explanation:
      'Testing on a single high-end device under ideal network conditions ignores older hardware and weak connections.',
  },
  {
    id: 'ind-has-07',
    tier: 3,
    circuit: 'inductive',
    premises: [
      'A magazine profiled five billionaire founders who dropped out of college.',
      'All five credited hands-on startups for their success.',
    ],
    conclusion: 'Therefore, dropping out of college generally leads to higher wealth than graduating.',
    inductiveVerdict: 'hasty',
    inductiveMetrics: {
      sampleSize: 'n = 5 (cherry-picked)',
      diversity: 'Low',
      biasRisk: 'High',
      confidence: 12,
    },
    tag: 'Survivorship Bias',
    explanation:
      'Focusing only on famous successes ignores the vast majority of dropouts who did not become billionaires.',
  },
  {
    id: 'ind-has-08',
    tier: 3,
    circuit: 'inductive',
    premises: [
      'A transit survey polled 1,200 commuters who ride the express train at 7:00 AM.',
      '91% said they never experience afternoon bus delays.',
    ],
    conclusion: 'Therefore, the city bus system rarely experiences afternoon delays.',
    inductiveVerdict: 'hasty',
    inductiveMetrics: {
      sampleSize: 'n = 1,200 (wrong group)',
      diversity: 'Low',
      biasRisk: 'High',
      confidence: 20,
    },
    tag: 'Sampling Frame Mismatch',
    explanation:
      'A large sample still fails if it surveys the wrong population—morning train riders cannot reliably report on afternoon buses.',
  },
  {
    id: 'ind-has-09',
    tier: 3,
    circuit: 'inductive',
    premises: [
      'Two tourists visited Seattle in July and saw clear sunny skies all weekend.',
      'Neither of them needed an umbrella.',
    ],
    conclusion: 'Therefore, Seattle has dry, sunny weather throughout the year.',
    inductiveVerdict: 'hasty',
    inductiveMetrics: {
      sampleSize: '2 days (July only)',
      diversity: 'Low',
      biasRisk: 'High',
      confidence: 17,
    },
    tag: 'Seasonal Hasty Generalization',
    explanation:
      'Two summer days cannot represent an entire year of climate patterns.',
  },
];

export interface ShiftConfig {
  shift: number;
  title: string;
  targetCount: number;
  allowedTiers: Array<1 | 2 | 3>;
  speedWindowSec: number;
}

export function getShiftConfig(shift: number): ShiftConfig {
  if (shift === 1) {
    return {
      shift: 1,
      title: 'SHIFT 01 · CALIBRATION',
      targetCount: 6,
      allowedTiers: [1, 2],
      speedWindowSec: 14,
    };
  }
  if (shift === 2) {
    return {
      shift: 2,
      title: 'SHIFT 02 · SOUNDNESS AUDIT',
      targetCount: 8,
      allowedTiers: [1, 2, 3],
      speedWindowSec: 12,
    };
  }
  if (shift === 3) {
    return {
      shift: 3,
      title: 'SHIFT 03 · FALLACY STRESS TEST',
      targetCount: 10,
      allowedTiers: [2, 3],
      speedWindowSec: 11,
    };
  }
  return {
    shift,
    title: `SHIFT ${String(shift).padStart(2, '0')} · OVERCLOCK LAB`,
    targetCount: 12,
    allowedTiers: [1, 2, 3],
    speedWindowSec: Math.max(8, 12 - shift),
  };
}
