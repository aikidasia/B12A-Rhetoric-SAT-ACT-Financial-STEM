import { CaseData } from './types';

export const CASES: CaseData[] = [
  {
    id: 'plastic-bag-ban',
    caseNumber: 1,
    docketNumber: 'DOCKET #2026-01',
    title: 'Municipal Plastic Bag Ban',
    topicTag: 'Civic Sanitation & Commerce',
    promptSummary:
      'Weigh both briefs on whether the city should phase out single-use plastic checkout bags in favor of reusable bags and a five-cent paper alternative.',
    passageA: {
      id: 'A',
      authorTitle: 'Brief A — Civic Environmental Policy Council',
      stanceLabel: 'Supports Phase-Out',
      headline: 'Measurable Relief for Waterways and Taxpayers',
      paragraphs: [
        {
          before: 'Single-use plastic bags impose a recurring municipal cleanup cost that taxpayers rarely see on a grocery receipt. ',
          quoteId: 'c1-a1',
          after: ' Removing lightweight film bags from checkout lanes directly targets the single largest source of clogged catch basins.',
        },
        {
          before: 'Critics often warn that merchants cannot absorb the switch to paper or reusable alternatives. However, ',
          quoteId: 'c1-a2',
          after: ' Many regional grocers offset that minor difference within two quarters by ordering fewer plastic bundles.',
        },
        {
          before: 'Equitable rollout matters just as much as environmental impact. ',
          quoteId: 'c1-a3',
          after: ' A phased six-month timeline gives both residents and independent corner stores ample time to adjust.',
        },
      ],
    },
    passageB: {
      id: 'B',
      authorTitle: 'Brief B — Citizens Against Checkout Mandates',
      stanceLabel: 'Opposes Phase-Out',
      headline: 'An Unnecessary Burden on Working Families',
      paragraphs: [
        {
          before: 'City hall loves passing symbolic rules while ignoring how ordinary people actually shop. ',
          quoteId: 'c1-b1',
          after: ' Lawmakers should listen to neighborhood residents instead of lecturing them about what belongs in their trunk.',
        },
        {
          before: 'Local business owners are already worried about what happens the moment this ordinance takes effect. ',
          quoteId: 'c1-b2',
          after: ' Forcing shoppers to remember cloth totes on every errand is simply unrealistic for busy parents.',
        },
        {
          before: 'Worse still, banning one everyday item sets a dangerous precedent for municipal overreach. ',
          quoteId: 'c1-b3',
          after: ' The council should drop this mandate immediately before retail foot traffic disappears.',
        },
      ],
    },
    quotes: [
      {
        id: 'c1-a1',
        passage: 'A',
        text: 'A three-year audit across 14 mid-sized cities found that bag ordinances reduced storm-drain plastic litter by 62% and cut drainage-clearing costs by $180,000 annually.',
        category: 'strong_evidence',
        idealSlots: ['strongest_evidence', 'comparative_point'],
        explanation: 'Provides verifiable multi-city, multi-year empirical audit data with specific percentages and dollar savings.',
      },
      {
        id: 'c1-a2',
        passage: 'A',
        text: 'a 2024 Retail Economics Institute study measured the net packaging shift at just $0.04 per checkout transaction.',
        category: 'strong_evidence',
        idealSlots: ['strongest_evidence', 'comparative_point'],
        explanation: 'Directly addresses the economic counterargument with a cited, quantified cost study.',
      },
      {
        id: 'c1-a3',
        passage: 'A',
        text: 'Under the draft ordinance, households enrolled in SNAP or WIC receive six free reusable totes and are fully exempt from the five-cent paper bag fee.',
        category: 'strong_evidence',
        idealSlots: ['comparative_point', 'strongest_evidence'],
        explanation: 'Demonstrates sound policy reasoning by citing concrete statutory protections for low-income families.',
      },
      {
        id: 'c1-b1',
        passage: 'B',
        text: 'This ordinance is clearly pushed by out-of-touch activists who never carry groceries for a family of four.',
        category: 'fallacy',
        fallacyName: 'Ad Hominem',
        idealSlots: ['weakest_reasoning', 'comparative_point'],
        explanation: 'Ad Hominem fallacy: attacks the supposed character and lifestyle of policy supporters instead of refuting their evidence.',
      },
      {
        id: 'c1-b2',
        passage: 'B',
        text: 'My cousin who manages a deli on Fourth Street says half his customers forgot their reusable bags last Tuesday and left annoyed.',
        category: 'weak_anecdote',
        idealSlots: ['weakest_reasoning', 'comparative_point'],
        explanation: 'Weak anecdotal evidence: relies on a single relative’s informal observation from one day rather than representative data.',
      },
      {
        id: 'c1-b3',
        passage: 'B',
        text: 'If the city bans plastic bags today, next year they will outlaw cardboard delivery boxes and paper coffee cups altogether.',
        category: 'fallacy',
        fallacyName: 'Slippery Slope',
        idealSlots: ['weakest_reasoning', 'comparative_point'],
        explanation: 'Slippery Slope fallacy: predicts an extreme chain of future bans without offering any evidence that one ordinance leads to the others.',
      },
    ],
    winner: 'A',
    expertScores: {
      A: { evidence: 5, logic: 5, fallacy: 5 },
      B: { evidence: 1, logic: 2, fallacy: 1 },
    },
    expertSummary:
      'Brief A is substantially better supported because every major claim rests on verifiable multi-city audits, quantified cost studies, and concrete statutory provisions.',
    winnerRationale:
      'Brief A cites a 14-city three-year sanitation audit (62% litter drop, $180,000 savings), counters retail cost concerns with a $0.04/transaction study, and directly mitigates equity concerns via SNAP/WIC exemptions.',
    loserWeakness:
      'Brief B supplies zero verifiable data, leaning instead on a single deli anecdote, an Ad Hominem attack ("out-of-touch activists"), and a Slippery Slope warning about banning cardboard boxes.',
  },
  {
    id: 'remote-work-city-staff',
    caseNumber: 2,
    docketNumber: 'DOCKET #2026-02',
    title: 'Remote Work Mandates for City Staff',
    topicTag: 'Municipal Operations & Budget',
    promptSummary:
      'Evaluate which brief better supports its position on whether non-public-facing municipal employees should remain eligible for structured hybrid remote work.',
    passageA: {
      id: 'A',
      authorTitle: 'Brief A — Committee for Full In-Person Governance',
      stanceLabel: 'Opposes Remote Work',
      headline: 'Empty Desks Mean Broken Public Service',
      paragraphs: [
        {
          before: 'Taxpayers fund civic buildings because government works best when every employee is physically visible under one roof. ',
          quoteId: 'c2-a1',
          after: ' You cannot build civic accountability over a webcam from someone’s kitchen table.',
        },
        {
          before: 'Residents are already feeling the consequences of relaxed attendance rules. ',
          quoteId: 'c2-a2',
          after: ' That alone proves that remote schedules are causing widespread neglect across every city agency.',
        },
        {
          before: 'The council faces a stark choice about the future of our municipality. ',
          quoteId: 'c2-a3',
          after: ' Ending remote work across all departments is the only responsible path forward.',
        },
      ],
    },
    passageB: {
      id: 'B',
      authorTitle: 'Brief B — Municipal Efficiency & Workforce Taskforce',
      stanceLabel: 'Supports Structured Hybrid',
      headline: 'Data-Driven Flexibility Strengthens City Delivery',
      paragraphs: [
        {
          before: 'Rather than guessing whether hybrid schedules help or hinder city services, the council can review two full years of operational metrics. ',
          quoteId: 'c2-b1',
          after: ' Measurable output—not chair time—should anchor public-sector management.',
        },
        {
          before: 'Fiscal discipline also favors retaining structured remote work for back-office analysts and clerks. ',
          quoteId: 'c2-b2',
          after: ' Those recurring savings were redirected to road repairs and extended library hours.',
        },
        {
          before: 'Supporters of in-person service rightly emphasize walk-in access for residents. ',
          quoteId: 'c2-b3',
          after: ' Separating front-desk coverage from back-office processing preserves accessibility while capturing efficiency gains.',
        },
      ],
    },
    quotes: [
      {
        id: 'c2-a1',
        passage: 'A',
        text: 'For over a century, city clerks worked five days a week at City Hall, and what worked for our grandparents should remain the rule today.',
        category: 'fallacy',
        fallacyName: 'Appeal to Tradition',
        idealSlots: ['weakest_reasoning', 'comparative_point'],
        explanation: 'Appeal to Tradition fallacy: assumes a policy is superior solely because it has been done that way historically, ignoring modern data.',
      },
      {
        id: 'c2-a2',
        passage: 'A',
        text: 'Last month, two permit emails in the zoning office went unanswered for four days while staff were working from home.',
        category: 'weak_anecdote',
        fallacyName: 'Hasty Generalization',
        idealSlots: ['weakest_reasoning', 'comparative_point'],
        explanation: 'Hasty Generalization / Weak Anecdote: extrapolates two delayed emails in one office into "widespread neglect across every city agency."',
      },
      {
        id: 'c2-a3',
        passage: 'A',
        text: 'Either every municipal worker reports to City Hall five days a week, or public trust in local government will collapse completely.',
        category: 'fallacy',
        fallacyName: 'False Dilemma',
        idealSlots: ['weakest_reasoning', 'comparative_point'],
        explanation: 'False Dilemma fallacy: presents only two extreme outcomes while ignoring balanced middle-ground options like structured hybrid schedules.',
      },
      {
        id: 'c2-b1',
        passage: 'B',
        text: 'A 24-month productivity audit of 1,200 clerical staff showed that hybrid teams processed building permits 11% faster and logged 18% fewer sick days.',
        category: 'strong_evidence',
        idealSlots: ['strongest_evidence', 'comparative_point'],
        explanation: 'Strong verifiable evidence: cites a large-scale (1,200-worker), 24-month municipal audit with concrete performance metrics.',
      },
      {
        id: 'c2-b2',
        passage: 'B',
        text: 'According to the City Comptroller’s audited ledger, consolidating leased annex space saved $1.4 million per year in rent and utilities.',
        category: 'strong_evidence',
        idealSlots: ['strongest_evidence', 'comparative_point'],
        explanation: 'Verifiable fiscal evidence from an authoritative independent office (the City Comptroller’s audited ledger).',
      },
      {
        id: 'c2-b3',
        passage: 'B',
        text: 'The hybrid policy requires 100% in-person staffing at all public-facing service counters Monday through Friday while limiting remote days to back-office roles.',
        category: 'strong_evidence',
        idealSlots: ['comparative_point', 'strongest_evidence'],
        explanation: 'Directly addresses the opposing concern about walk-in resident access with a specific operational safeguard.',
      },
    ],
    winner: 'B',
    expertScores: {
      A: { evidence: 1, logic: 1, fallacy: 1 },
      B: { evidence: 5, logic: 5, fallacy: 5 },
    },
    expertSummary:
      'Brief B is far better supported, grounding its hybrid-work case in a 24-month workforce audit, Comptroller-verified savings, and clear front-desk service guarantees.',
    winnerRationale:
      'Brief B backs its claim with a 1,200-employee productivity audit (+11% permit speed), $1.4M in Comptroller-audited lease savings, and explicitly refutes service concerns by mandating full front-desk staffing.',
    loserWeakness:
      'Brief A offers no system-wide data, relying on an Appeal to Tradition ("worked for our grandparents"), a Hasty Generalization from two delayed emails, and a False Dilemma ("either 5 days in-office or trust collapses").',
  },
  {
    id: 'year-round-schooling',
    caseNumber: 3,
    docketNumber: 'DOCKET #2026-03',
    title: 'Year-Round Schooling Pilot',
    topicTag: 'Public Education Policy',
    promptSummary:
      'Determine which brief presents stronger evidence and sounder logic regarding a balanced-calendar pilot (shorter summer break paired with regular two-week intersessions).',
    passageA: {
      id: 'A',
      authorTitle: 'Brief A — State Education Research Consortium',
      stanceLabel: 'Supports Balanced Calendar',
      headline: 'Shorter Gaps Protect Learning Gains',
      paragraphs: [
        {
          before: 'Long ten-week summer breaks create measurable academic regression, especially in early literacy. ',
          quoteId: 'c3-a1',
          after: ' Distributing the same 180 instructional days across four quarters keeps foundational skills active.',
        },
        {
          before: 'District trustees rightly ask whether running buildings in July will strain utility budgets. ',
          quoteId: 'c3-a2',
          after: ' Careful scheduling prevents the calendar shift from becoming an unfunded mandate.',
        },
        {
          before: 'Staff burnout is another factor that directly affects classroom quality. ',
          quoteId: 'c3-a3',
          after: ' Piloting the schedule in three volunteer schools lets the district measure local outcomes before expanding.',
        },
      ],
    },
    passageB: {
      id: 'B',
      authorTitle: 'Brief B — Save Our Traditional Summer Coalition',
      stanceLabel: 'Opposes Balanced Calendar',
      headline: 'Keep Summer Intact for Families and Youth',
      paragraphs: [
        {
          before: 'Childhood should not be engineered by spreadsheets. ',
          quoteId: 'c3-b1',
          after: ' Families cherish those long summer months, and disrupting them will divide the entire community.',
        },
        {
          before: 'Supporters claim a balanced calendar helps students, yet their real agenda is deeply troubling. ',
          quoteId: 'c3-b2',
          after: ' Parents deserve the freedom to plan trips without bureaucrats dictating every week of the year.',
        },
        {
          before: 'Local youth programs would also suffer under an unfamiliar schedule. ',
          quoteId: 'c3-b3',
          after: ' Why tamper with a school calendar that communities have enjoyed for generations?',
        },
      ],
    },
    quotes: [
      {
        id: 'c3-a1',
        passage: 'A',
        text: 'Longitudinal state assessment data from 18 balanced-calendar districts recorded a 14% reduction in summer reading loss among Title I elementary students.',
        category: 'strong_evidence',
        idealSlots: ['strongest_evidence', 'comparative_point'],
        explanation: 'High-quality longitudinal state assessment data across 18 districts with a measurable academic outcome.',
      },
      {
        id: 'c3-a2',
        passage: 'A',
        text: 'A controlled facilities audit across four neighboring districts found annual HVAC costs remained within 1.2% of traditional calendars because buildings closed during peak autumn and spring weeks.',
        category: 'strong_evidence',
        idealSlots: ['strongest_evidence', 'comparative_point'],
        explanation: 'Proactively addresses the budget/utility counterargument using a controlled multi-district facilities audit.',
      },
      {
        id: 'c3-a3',
        passage: 'A',
        text: 'In a survey of 840 educators who taught under both calendars, 71% reported lower mid-year fatigue due to scheduled two-week intersession breaks.',
        category: 'strong_evidence',
        idealSlots: ['comparative_point', 'strongest_evidence'],
        explanation: 'Uses a substantial sample size (840 educators with direct comparative experience) to support workforce sustainability.',
      },
      {
        id: 'c3-b1',
        passage: 'B',
        text: 'Everyone in town already knows that kids need three straight months off to decompress and enjoy being kids.',
        category: 'fallacy',
        fallacyName: 'Bandwagon',
        idealSlots: ['weakest_reasoning', 'comparative_point'],
        explanation: 'Bandwagon fallacy ("Everyone in town knows"): treats assumed popular opinion as proof instead of citing developmental or academic research.',
      },
      {
        id: 'c3-b2',
        passage: 'B',
        text: 'Proponents of year-round schooling want to trap children in classrooms 365 days a year and cancel family vacations altogether.',
        category: 'fallacy',
        fallacyName: 'Strawman',
        idealSlots: ['weakest_reasoning', 'comparative_point'],
        explanation: 'Strawman fallacy: distorts a 180-day balanced calendar with two-week intersessions into "365 days a year" with no vacations.',
      },
      {
        id: 'c3-b3',
        passage: 'B',
        text: 'The director of Pine Creek Day Camp told me he worries his July enrollment could dip if the pilot moves forward.',
        category: 'weak_anecdote',
        idealSlots: ['weakest_reasoning', 'comparative_point'],
        explanation: 'Weak anecdotal evidence: cites one camp director’s speculative worry rather than broader community or economic impact data.',
      },
    ],
    winner: 'A',
    expertScores: {
      A: { evidence: 5, logic: 5, fallacy: 5 },
      B: { evidence: 1, logic: 1, fallacy: 1 },
    },
    expertSummary:
      'Brief A delivers a rigorous, evidence-backed case using longitudinal reading data, controlled utility audits, and a large educator survey, while Brief B distorts the proposal.',
    winnerRationale:
      'Brief A cites 18-district longitudinal data (14% less summer reading loss), addresses HVAC cost objections with a controlled audit (1.2% variance), and backs teacher well-being with an 840-educator survey.',
    loserWeakness:
      'Brief B relies on a Strawman distortion ("365 days a year" despite identical 180 instructional days), a Bandwagon appeal ("Everyone in town knows"), and a single speculative camp director anecdote.',
  },
];
