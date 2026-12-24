export interface EvidenceSpinSlot {
  id: string;
  flawedQuote: string;
  fallacyLabel: string;
  correctExcerptId: string;
  verifiedReplacement: string;
  explanation: string;
}

export interface ResearchExcerpt {
  id: string;
  source: string;
  quote: string;
  isDistractor?: boolean;
  distractorReason?: string;
}

export interface StatChartCard {
  id: string;
  title: string;
  chartType: 'truncated-bar' | 'longitudinal-dual' | 'biased-poll' | 'spurious-correlation';
  methodology: string;
  isValid: boolean;
  flawName: string;
  explanation: string;
}

export interface SyntaxSlot {
  id: string;
  correctMark: ',' | ';' | ':' | '—';
  ruleTitle: string;
  explanation: string;
  wrongHints: Partial<Record<',' | ';' | ':' | '—', string>>;
}

export interface SyntaxSegment {
  text?: string;
  slotId?: string;
}

export interface ForumOption {
  id: string;
  text: string;
  isCorrect: boolean;
  feedback: string;
}

export interface ForumComment {
  id: string;
  author: string;
  role: string;
  comment: string;
  requiredFindingLabel: string;
  options: ForumOption[];
}

export const STATION_META = {
  evidence: {
    id: 'evidence' as const,
    roman: 'I',
    title: 'Evidence Swap',
    subtitle: 'Rhetorical Spin & Study Audit',
    findingBadge: 'Study Audit: Peak delay -22%, bus ridership +18%',
  },
  stats: {
    id: 'stats' as const,
    roman: 'II',
    title: 'Misleading Statistics',
    subtitle: 'Data & Polling Audit',
    findingBadge: 'Verified Data: -19% NO₂ emissions, flat retail sales',
  },
  syntax: {
    id: 'syntax' as const,
    roman: 'III',
    title: 'Punctuation Puzzle',
    subtitle: 'SAT/ACT-Grade Syntax',
    findingBadge: 'Copy Verified: Flagship lead syntax cleared',
  },
  forum: {
    id: 'forum' as const,
    roman: 'IV',
    title: 'Public Forum',
    subtitle: 'Thesis Defense & Synthesis',
    findingBadge: 'Synthesis Defended: Nuanced equity & transit thesis',
  },
};

export const EVIDENCE_SPEECH_INTRO =
  'In Tuesday’s civic hearing, Councilmember Elena Vance urged residents to reject the Metro Congestion Charge Pilot. Audit her three highlighted claims below by replacing each flawed quote with a verified dataset excerpt from the paired research studies.';

export const EVIDENCE_SLOTS: EvidenceSpinSlot[] = [
  {
    id: 'slot_1',
    flawedQuote:
      '"Every single commuter I spoke with at Oakridge Coffee said downtown streets are completely gridlocked worse than ever before."',
    fallacyLabel: 'Anecdotal Cherry-Picking',
    correctExcerptId: 'ex_telemetry',
    verifiedReplacement:
      '"Regional Telemetry Study (n=1.4M trips) recorded a 22% drop in peak-hour corridor travel times and an 18% rise in express bus ridership."',
    explanation:
      'Vance relies on a tiny, unrepresentative coffee-shop anecdote (hasty generalization). The paired telemetry dataset measures 1.4 million actual trips across the corridor.',
  },
  {
    id: 'slot_2',
    flawedQuote:
      '"Either we scrap congestion pricing immediately, or every independent neighborhood shop will be forced to board up its windows by winter."',
    fallacyLabel: 'False Dilemma & Appeal to Fear',
    correctExcerptId: 'ex_retail',
    verifiedReplacement:
      '"Alderbrook Economic Audit (410 storefront ledgers) found downtown retail revenue remained within +0.8% of the regional baseline after tolling began."',
    explanation:
      'Presenting total collapse as the only alternative to scrapping the policy is a false dilemma. Audited storefront ledgers show stable retail revenue.',
  },
  {
    id: 'slot_3',
    flawedQuote:
      '"Air-quality advocates admit the tolls do nothing for pollution—otherwise our skies would have cleared up on day one."',
    fallacyLabel: 'Strawman Distortion',
    correctExcerptId: 'ex_air',
    verifiedReplacement:
      '"Clean-Air Sensor Network logged a 19% reduction in roadside nitrogen dioxide (NO₂) over the 18-month pilot, with gains accruing gradually as fleets shifted."',
    explanation:
      'Vance attacks an exaggerated "day-one miracle" claim no researcher made (strawman). Multi-month sensor readings document a sustained 19% NO₂ drop.',
  },
];

export const RESEARCH_EXCERPTS: ResearchExcerpt[] = [
  {
    id: 'ex_telemetry',
    source: 'Study A — Regional Transit Telemetry (n = 1.4M trips)',
    quote:
      'Peak-hour corridor travel delays fell 22% during the 18-month pilot while express bus ridership climbed 18%.',
  },
  {
    id: 'ex_retail',
    source: 'Study B — Alderbrook Economic Audit (410 storefronts)',
    quote:
      'Audited downtown retail sales tracked +0.8% relative to untolled peer districts, contradicting claims of mass closures.',
  },
  {
    id: 'ex_air',
    source: 'Study A — Clean-Air Roadside Sensor Network',
    quote:
      'Roadside nitrogen dioxide (NO₂) fell 19% over 18 months as commercial delivery vans shifted to off-peak hours.',
  },
  {
    id: 'ex_distractor_blog',
    source: 'Unverified Op-Ed Blog (No Dataset Cited)',
    quote:
      'Several anonymous commenters insist that congestion fees feel unfair and rarely work in neighboring states.',
    isDistractor: true,
    distractorReason:
      'This anonymous blog post cites no empirical dataset or verifiable methodology—it is opinion, not verified evidence.',
  },
];

export const STAT_CHARTS: StatChartCard[] = [
  {
    id: 'chart_truncated',
    title: 'Downtown Retail Foot Traffic',
    chartType: 'truncated-bar',
    methodology: 'Source: Civic Merchants Flyer • Y-axis scaled 96% to 100% (1-month snapshot).',
    isValid: false,
    flawName: 'Truncated Y-Axis',
    explanation:
      'Correctly filtered! Starting the Y-axis at 96% visually exaggerates a tiny 1.2% seasonal fluctuation into an alarming cliff.',
  },
  {
    id: 'chart_longitudinal',
    title: '5-Year Corridor NO₂ & Peak Delay',
    chartType: 'longitudinal-dual',
    methodology: 'Source: Alderbrook Policy Institute • Zero-based axis, 5-year control corridor, n=42,000.',
    isValid: true,
    flawName: 'Representative Longitudinal Data',
    explanation:
      'Verified & kept! A zero-based Y-axis, multi-year baseline, and large control-group sample provide trustworthy policy evidence.',
  },
  {
    id: 'chart_biased_poll',
    title: '92% of Residents Oppose Tolls!',
    chartType: 'biased-poll',
    methodology: 'Source: Online Click-Poll • 114 respondents recruited exclusively from suburban garage passholders.',
    isValid: false,
    flawName: 'Biased Convenience Sample',
    explanation:
      'Correctly filtered! Polling only 114 self-selected suburban garage subscribers excludes transit riders and downtown residents.',
  },
  {
    id: 'chart_spurious',
    title: 'Ice Cream Sales Drive Bike Collisions',
    chartType: 'spurious-correlation',
    methodology: 'Source: Summer Blog Graphic • Plots June–August ice cream revenue alongside bike-lane incidents.',
    isValid: false,
    flawName: 'Correlation-as-Causation',
    explanation:
      'Correctly filtered! Both rise in warm weather—a classic confounding variable, not proof that one causes the other.',
  },
];

export const SYNTAX_SLOTS: Record<string, SyntaxSlot> = {
  s1: {
    id: 's1',
    correctMark: ';',
    ruleTitle: 'Semicolon Joining Independent Clauses',
    explanation:
      'A semicolon cleanly joins two closely related independent clauses ("...dropped sharply" and "however, low-income shift workers..."), preventing a comma splice.',
    wrongHints: {
      ',': 'A comma before "however" between two complete sentences creates a classic SAT comma splice!',
      ':': 'A colon introduces an explanation or list rather than linking a contrasting "however" clause.',
      '—': 'An em-dash works for dramatic interruption, but a semicolon is standard before a conjunctive adverb like "however."',
    },
  },
  s2: {
    id: 's2',
    correctMark: ',',
    ruleTitle: 'Opening Comma for Non-Restrictive Appositive',
    explanation:
      'Use a pair of commas to set off the non-restrictive appositive "a nonpartisan urban-mobility coalition" without breaking the core subject-verb structure.',
    wrongHints: {
      ';': 'A semicolon cannot separate a subject ("The Alderbrook Institute") from its appositive description.',
      ':': 'A colon requires a complete independent clause before it.',
      '—': 'Notice the closing comma after "coalition"—paired punctuation must match, so a comma is required here.',
    },
  },
  s3: {
    id: 's3',
    correctMark: ',',
    ruleTitle: 'Closing Comma for Non-Restrictive Appositive',
    explanation:
      'This closing comma completes the pair around the non-restrictive appositive so the subject connects cleanly to the verb "recommends."',
    wrongHints: {
      ';': 'A semicolon here splits the subject from its verb ("recommends"), creating a sentence fragment.',
      ':': 'A colon cannot sit directly between a subject and its verb.',
      '—': 'Keep punctuation pairs consistent—match the opening comma with a closing comma.',
    },
  },
  s4: {
    id: 's4',
    correctMark: ':',
    ruleTitle: 'Colon Introducing an Authoritative List',
    explanation:
      'Because the clause before the mark is a complete independent sentence ("...two targeted safeguards"), a colon properly introduces the specific list.',
    wrongHints: {
      ',': 'A comma is too weak to introduce a formal explanatory list after a complete independent clause.',
      ';': 'A semicolon joins two independent clauses, whereas the items following are noun phrases, not a full sentence.',
      '—': 'While dashes can set off asides, a colon is the cleanest formal editorial mark to introduce an explicit two-part list.',
    },
  },
  s5: {
    id: 's5',
    correctMark: '—',
    ruleTitle: 'Em-Dash for Emphatic Contrasting Aside',
    explanation:
      'An em-dash delivers crisp editorial emphasis for the final clarifying contrast ("—not as a punitive tax, but as a dedicated transit fund").',
    wrongHints: {
      ';': 'What follows ("not as a punitive tax...") is not an independent clause, so a semicolon is ungrammatical.',
      ':': 'A colon was already used earlier in the sentence; avoid double colons in one sentence.',
      ',': 'A comma works weakly here, but an em-dash best delivers the sharp parenthetical contrast expected in flagship prose.',
    },
  },
};

export const SYNTAX_PARAGRAPH: SyntaxSegment[] = [
  { text: 'During the 18-month pilot, corridor gridlock and roadside emissions dropped sharply' },
  { slotId: 's1' },
  { text: ' however, low-income shift workers without rail access still faced higher commuting costs. The Alderbrook Institute' },
  { slotId: 's2' },
  { text: ' a nonpartisan urban-mobility coalition' },
  { slotId: 's3' },
  { text: ' recommends pairing congestion pricing with two targeted safeguards' },
  { slotId: 's4' },
  { text: ' off-peak toll rebates for night-shift workers and rapid bus expansion across underserved outer wards' },
  { slotId: 's5' },
  { text: ' not as a punitive tax, but as a dedicated transit fund.' },
];

export const FORUM_COMMENTS: ForumComment[] = [
  {
    id: 'fc_1',
    author: 'Maya Lin-Hollis',
    role: 'Downtown Bakery Owner',
    comment:
      '"I saw a flyer showing downtown foot traffic falling off a cliff! Why should small businesses absorb the cost of a transit experiment?"',
    requiredFindingLabel: 'Verified Data: -19% NO₂ & Flat Retail Sales',
    options: [
      {
        id: 'fc1_a',
        text: 'Small businesses always complain about new transit policies, so the city should ignore merchant concerns and raise tolls even higher.',
        isCorrect: false,
        feedback:
          'Dismissive and unsubstantiated. Strong editorial synthesis addresses stakeholder concerns with evidence rather than ad hominem dismissal.',
      },
      {
        id: 'fc1_b',
        text: 'That flyer used a truncated Y-axis (96%–100%) to magnify a 1.2% dip; audited ledgers across 410 storefronts show flat (+0.8%) sales, though targeted off-peak delivery exemptions can further protect small shops.',
        isCorrect: true,
        feedback:
          'Masterful synthesis! You exposed the statistical distortion, cited the audited 410-storefront ledger, and proposed a pragmatic policy concession.',
      },
      {
        id: 'fc1_c',
        text: 'Foot traffic actually doubled overnight because everyone loves riding buses in the winter.',
        isCorrect: false,
        feedback:
          'Unsupported exaggeration. Never counter flawed data with fabricated claims.',
      },
    ],
  },
  {
    id: 'fc_2',
    author: 'Darius Brooks',
    role: 'Hospital Night-Shift Technician',
    comment:
      '"Express buses sound great for nine-to-five office workers, but my hospital shift ends at 2 a.m. when buses barely run. Doesn’t this fee just punish essential workers?"',
    requiredFindingLabel: 'Copy Verified: Targeted Equity Safeguards',
    options: [
      {
        id: 'fc2_a',
        text: 'Because emissions fell 19%, individual shift workers will simply have to adjust their schedules for the greater good.',
        isCorrect: false,
        feedback:
          'Too rigid—ignoring legitimate equity counterarguments weakens a nuanced G12 synthesis thesis.',
      },
      {
        id: 'fc2_b',
        text: 'You raise a vital equity gap: while peak congestion dropped 22%, our dossier’s thesis qualifies support for pricing only when paired with off-peak rebates for night-shift workers and expanded outer-ward bus service.',
        isCorrect: true,
        feedback:
          'Excellent qualification and concession! You validated the counterargument and integrated the verified transit data with concrete equity safeguards.',
      },
      {
        id: 'fc2_c',
        text: 'The 92% garage poll already proves nobody wants congestion pricing, so the entire program should be canceled immediately.',
        isCorrect: false,
        feedback:
          'Careful! That 92% garage poll was filtered out in Station II as a biased convenience sample.',
      },
    ],
  },
  {
    id: 'fc_3',
    author: 'Editorial Board Chair',
    role: 'Final Masthead Review',
    comment:
      '"We go to print in ten minutes. Give us the single-sentence flagship synthesis thesis that anchors our front page—balanced, evidence-grounded, and free of spin."',
    requiredFindingLabel: 'All 4 Analytical Stations Synthesized',
    options: [
      {
        id: 'fc3_a',
        text: 'Urban congestion pricing is an unqualified triumph that solved traffic and pollution with zero drawbacks for any commuter.',
        isCorrect: false,
        feedback:
          'Overstates the case. A flagship synthesis thesis qualifies its claim and acknowledges trade-offs.',
      },
      {
        id: 'fc3_b',
        text: 'Congestion pricing is a failed policy because online polls and coffee-shop interviews show widespread frustration.',
        isCorrect: false,
        feedback:
          'Relies on the exact anecdotal spin and biased polling we debunked in Stations I and II.',
      },
      {
        id: 'fc3_c',
        text: 'Although congestion charges demand targeted rebates for off-peak shift workers, longitudinal telemetry confirms they cut peak delays by 22% and NO₂ by 19% without harming downtown retail—making equity-paired pricing a proven urban mobility tool.',
        isCorrect: true,
        feedback:
          'Front-page perfection! Opens with a nuanced concession ("Although..."), grounds the claim in verified multi-source data, and delivers a clear policy thesis.',
      },
    ],
  },
];

export const PUBLISHED_BRIEF_DATA = {
  headline: 'The Commuter Paradox: How Equity-Paired Pricing Cuts Gridlock Without Hurting Main Street',
  deck: 'A four-station Flagship Dossier investigation auditing 1.4 million transit trips, 410 retail ledgers, and 18 months of roadside air-quality telemetry.',
  thesis:
    'Although congestion charges demand targeted rebates for off-peak shift workers, longitudinal telemetry confirms they cut peak delays by 22% and NO₂ by 19% without harming downtown retail—making equity-paired pricing a proven urban mobility tool.',
  cleanLead:
    'During the 18-month pilot, corridor gridlock and roadside emissions dropped sharply; however, low-income shift workers without rail access still faced higher commuting costs. The Alderbrook Institute, a nonpartisan urban-mobility coalition, recommends pairing congestion pricing with two targeted safeguards: off-peak toll rebates for night-shift workers and rapid bus expansion across underserved outer wards—not as a punitive tax, but as a dedicated transit fund.',
  verifiedBullets: [
    'Peak Corridor Travel Delays: -22% (Regional Telemetry, n=1.4M trips)',
    'Express Bus Ridership: +18% across tolled corridors',
    'Roadside Nitrogen Dioxide (NO₂): -19% over 18-month longitudinal study',
    'Downtown Retail Sales: +0.8% vs. peer districts (410 audited ledgers)',
    'Filtered Spin: Debunked truncated Y-axis flyer, biased 114-person garage poll, and spurious correlation graphic',
  ],
};
