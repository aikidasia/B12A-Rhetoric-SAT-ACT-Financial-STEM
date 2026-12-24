import type { ToulminCase } from './types';

export const TOULMIN_CASES: ToulminCase[] = [
  {
    id: 'transit-zoning',
    code: 'CASE 01 // MUN-402',
    title: 'Urban Transit Corridor Zoning',
    brief:
      'Draft a municipal zoning argument permitting four-story mixed-use housing within half a mile of rapid transit stations.',
    rebuttal:
      'Rural towns and designated historic districts lack high-capacity transit and face severe infrastructure strain under blanket upzoning.',
    beamOptions: [
      {
        id: 'c1-grounds',
        slot: 'grounds',
        tag: 'DATA BEAM',
        text: 'Metro surveys show 74% of new transit-adjacent apartments cut household car trips by half while lowering commuter housing costs.',
        isCorrect: true,
      },
      {
        id: 'c1-claim',
        slot: 'claim',
        tag: 'POLICY BEAM',
        text: 'The city council should authorize four-story mixed-use housing within half a mile of rapid transit hubs.',
        isCorrect: true,
      },
      {
        id: 'c1-distractor',
        slot: 'grounds',
        tag: 'OPINION BEAM',
        text: 'Several downtown architects prefer modern glass facades over traditional suburban brick townhouses.',
        isCorrect: false,
        failureReason:
          'Aesthetic preference is not verifiable policy evidence. Grounds must supply empirical data directly supporting the Claim.',
      },
    ],
    warrantOptions: [
      {
        id: 'c1-w-ok',
        slot: 'warrant',
        tag: 'KEYSTONE A',
        text: 'Policies that reliably cut traffic congestion and improve housing affordability merit zoning approval where transit capacity exists.',
        isCorrect: true,
      },
      {
        id: 'c1-w-bad1',
        slot: 'warrant',
        tag: 'KEYSTONE B',
        text: 'Any building taller than three stories automatically eliminates all traffic across an entire metropolitan region.',
        isCorrect: false,
        failureReason:
          'Warrant Fracture (Overgeneralization): Tall buildings alone do not eliminate region-wide traffic without transit access.',
      },
      {
        id: 'c1-w-bad2',
        slot: 'warrant',
        tag: 'KEYSTONE C',
        text: 'City councils must approve every private real estate proposal regardless of neighborhood infrastructure.',
        isCorrect: false,
        failureReason:
          'Warrant Fracture (Unrelated Premise): Rubber-stamping all private projects does not logically connect transit-trip data to zoning reform.',
      },
    ],
    backingOptions: [
      {
        id: 'c1-b-ok',
        slot: 'backing',
        tag: 'STATUTORY BACKING',
        text: 'State Transit-Oriented Development Act §14 & a 10-year Regional Planning Board audit confirm ridership gains fund local utility upgrades.',
        isCorrect: true,
      },
      {
        id: 'c1-b-bad1',
        slot: 'backing',
        tag: 'ANECDOTAL BACKING',
        text: 'A local blog post praised a café that opened beneath an apartment building last summer.',
        isCorrect: false,
        failureReason:
          'Backing Fracture (Weak Authority): A single informal blog post cannot substantiate a municipal zoning warrant under legal scrutiny.',
      },
      {
        id: 'c1-b-bad2',
        slot: 'backing',
        tag: 'UNRELATED BACKING',
        text: 'The 1998 Highway Signage Manual specifies reflective green paint for interstate exit boards.',
        isCorrect: false,
        failureReason:
          'Backing Fracture (Off-Topic): Highway signage standards do not validate transit-oriented housing density.',
      },
    ],
    qualifierOptions: [
      {
        id: 'c1-q-ok',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP A',
        text: 'In most high-capacity urban transit corridors, excluding protected historic landmarks and rural zones.',
        isCorrect: true,
      },
      {
        id: 'c1-q-bad1',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP B',
        text: 'In every parcel across the entire state without exception or local infrastructure review.',
        isCorrect: false,
        failureReason:
          'Qualifier Fracture (Absolutist Overreach): Leaving zero exemptions lets the rural and historic-district rebuttal shatter your claim.',
      },
      {
        id: 'c1-q-bad2',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP C',
        text: 'Only on weekends when commuter trains operate on reduced holiday schedules.',
        isCorrect: false,
        failureReason:
          'Qualifier Fracture (Illogical Scope): Zoning housing by weekend train schedules fails to address the rural/historic rebuttal.',
      },
    ],
    codifiedStandard: {
      code: 'STD-402',
      title: 'Transit-Corridor Density Standard',
      summary:
        'Authorizes mixed-use transit zoning where ridership data and infrastructure audits hold, carving out rural and historic protections.',
    },
  },
  {
    id: 'student-press',
    code: 'CASE 02 // EDU-218',
    title: 'Student Press Civic Protections',
    brief:
      'Construct a school district policy protecting student journalists who report on public school board budgets and campus governance.',
    rebuttal:
      'Courts allow narrow administrative restraint when speech causes material classroom disruption or constitutes defamation.',
    beamOptions: [
      {
        id: 'c2-grounds',
        slot: 'grounds',
        tag: 'DATA BEAM',
        text: 'A five-state civic education study found student-run papers with editorial independence raised voter readiness by 31% with no rise in campus discipline.',
        isCorrect: true,
      },
      {
        id: 'c2-claim',
        slot: 'claim',
        tag: 'POLICY BEAM',
        text: 'The district should prohibit prior administrative censorship of student journalism covering public campus and board affairs.',
        isCorrect: true,
      },
      {
        id: 'c2-distractor',
        slot: 'grounds',
        tag: 'IRRELEVANT BEAM',
        text: 'The high school yearbook committee ordered glossy hardcover bindings for the spring edition.',
        isCorrect: false,
        failureReason:
          'Yearbook printing choices provide no logical Grounds for editorial press protections.',
      },
    ],
    warrantOptions: [
      {
        id: 'c2-w-ok',
        slot: 'warrant',
        tag: 'KEYSTONE A',
        text: 'Educational policies that measurably strengthen civic literacy without harming school order should be safeguarded from arbitrary censorship.',
        isCorrect: true,
      },
      {
        id: 'c2-w-bad1',
        slot: 'warrant',
        tag: 'KEYSTONE B',
        text: 'Students should be legally exempt from all defamation and libel laws while on school grounds.',
        isCorrect: false,
        failureReason:
          'Warrant Fracture (False Premise): Press independence does not grant immunity from defamation or libel.',
      },
      {
        id: 'c2-w-bad2',
        slot: 'warrant',
        tag: 'KEYSTONE C',
        text: 'Administrators are never allowed to read any printed material distributed inside a school.',
        isCorrect: false,
        failureReason:
          'Warrant Fracture (Strawman): Reading campus publications is not the same as prior censorship.',
      },
    ],
    backingOptions: [
      {
        id: 'c2-b-ok',
        slot: 'backing',
        tag: 'STATUTORY BACKING',
        text: 'Fourteen state Student Free Expression Acts and appellate precedent affirm civic reporting is core educational speech.',
        isCorrect: true,
      },
      {
        id: 'c2-b-bad1',
        slot: 'backing',
        tag: 'WEAK BACKING',
        text: 'Three seniors signed a petition saying they enjoy reading the sports column on Fridays.',
        isCorrect: false,
        failureReason:
          'Backing Fracture (Insufficient Support): A three-student petition about sports columns cannot anchor a constitutional speech warrant.',
      },
      {
        id: 'c2-b-bad2',
        slot: 'backing',
        tag: 'OFF-TOPIC BACKING',
        text: 'District cafeteria guidelines require two servings of fruit during lunch periods.',
        isCorrect: false,
        failureReason:
          'Backing Fracture (Irrelevant Authority): Nutrition rules have no bearing on student journalism rights.',
      },
    ],
    qualifierOptions: [
      {
        id: 'c2-q-ok',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP A',
        text: 'Provided articles are non-libelous and do not incite material disruption of classroom instruction.',
        isCorrect: true,
      },
      {
        id: 'c2-q-bad1',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP B',
        text: 'Under all circumstances, even if an article publishes fabricated accusations or disrupts emergency drills.',
        isCorrect: false,
        failureReason:
          'Qualifier Fracture (Fails Rebuttal): Protecting defamation and material disruption fails judicial scrutiny.',
      },
      {
        id: 'c2-q-bad2',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP C',
        text: 'Only if the newspaper prints fewer than four pages per semester.',
        isCorrect: false,
        failureReason:
          'Qualifier Fracture (Arbitrary Limit): Page count does not address disruption or defamation exceptions.',
      },
    ],
    codifiedStandard: {
      code: 'STD-218',
      title: 'Civic Student Press Charter',
      summary:
        'Protects independent student reporting on public affairs while preserving narrow safeguards against defamation and material disruption.',
    },
  },
  {
    id: 'water-standards',
    code: 'CASE 03 // ENV-509',
    title: 'Municipal Water Line Standards',
    brief:
      'Build a public-health ordinance accelerating replacement of aging lead water service lines in older residential corridors.',
    rebuttal:
      'Post-1986 copper-plumbed subdivisions show zero lead risk and would face unnecessary street excavation and rate hikes.',
    beamOptions: [
      {
        id: 'c3-grounds',
        slot: 'grounds',
        tag: 'DATA BEAM',
        text: 'Water utility sampling detected elevated lead levels in 42% of pre-1978 service lines, while copper replacements cut contamination by 96%.',
        isCorrect: true,
      },
      {
        id: 'c3-claim',
        slot: 'claim',
        tag: 'POLICY BEAM',
        text: 'The utility board should enact a five-year mandatory replacement schedule for legacy lead service lines.',
        isCorrect: true,
      },
      {
        id: 'c3-distractor',
        slot: 'grounds',
        tag: 'FLAWED BEAM',
        text: 'Bottled sparkling water sales rose 12% at neighborhood grocery stores last quarter.',
        isCorrect: false,
        failureReason:
          'Retail beverage trends do not establish municipal pipe contamination Grounds.',
      },
    ],
    warrantOptions: [
      {
        id: 'c3-w-ok',
        slot: 'warrant',
        tag: 'KEYSTONE A',
        text: 'When municipal infrastructure poses a documented toxic health hazard with a proven engineering fix, targeted replacement is a core public duty.',
        isCorrect: true,
      },
      {
        id: 'c3-w-bad1',
        slot: 'warrant',
        tag: 'KEYSTONE B',
        text: 'Every underground utility pipe must be dug up every five years regardless of material or safety.',
        isCorrect: false,
        failureReason:
          'Warrant Fracture (Excessive Premise): Replacing safe pipes every five years is fiscally indefensible and unsupported by the Grounds.',
      },
      {
        id: 'c3-w-bad2',
        slot: 'warrant',
        tag: 'KEYSTONE C',
        text: 'Water utilities should prioritize cosmetic sidewalk paving over drinking-water chemistry.',
        isCorrect: false,
        failureReason:
          'Warrant Fracture (Contradiction): This reverses the public-health logic linking lead data to pipe replacement.',
      },
    ],
    backingOptions: [
      {
        id: 'c3-b-ok',
        slot: 'backing',
        tag: 'STATUTORY BACKING',
        text: 'Federal Safe Drinking Water Act rules and EPA Lead-and-Copper engineering benchmarks verify full line replacement prevents neurological harm.',
        isCorrect: true,
      },
      {
        id: 'c3-b-bad1',
        slot: 'backing',
        tag: 'WEAK BACKING',
        text: 'A contractor claimed his crew prefers excavating older neighborhoods in spring weather.',
        isCorrect: false,
        failureReason:
          'Backing Fracture (Self-Interested Anecdote): Contractor preference does not validate a public-health mandate.',
      },
      {
        id: 'c3-b-bad2',
        slot: 'backing',
        tag: 'OFF-TOPIC BACKING',
        text: 'Municipal park ordinances close public fountains after 10 PM in winter.',
        isCorrect: false,
        failureReason:
          'Backing Fracture (Irrelevant): Park fountain hours do not substantiate residential water safety engineering.',
      },
    ],
    qualifierOptions: [
      {
        id: 'c3-q-ok',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP A',
        text: 'Targeted to verified pre-1986 lead-bearing corridors, exempting certified post-1986 copper subdivisions.',
        isCorrect: true,
      },
      {
        id: 'c3-q-bad1',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP B',
        text: 'Across every street in the city simultaneously, including newly built copper developments.',
        isCorrect: false,
        failureReason:
          'Qualifier Fracture (Ignores Rebuttal): Excavating verified safe post-1986 subdivisions wastes funds and triggers the rebuttal.',
      },
      {
        id: 'c3-q-bad2',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP C',
        text: 'Only on voluntary opt-in for commercial car washes.',
        isCorrect: false,
        failureReason:
          'Qualifier Fracture (Under-Scoped): Limiting to car washes abandons residential drinking-water protection.',
      },
    ],
    codifiedStandard: {
      code: 'STD-509',
      title: 'Targeted Lead-Line Remediation Rule',
      summary:
        'Mandates accelerated replacement in verified pre-1986 corridors while exempting certified modern copper subdivisions.',
    },
  },
  {
    id: 'algo-hiring',
    code: 'CASE 04 // LAB-714',
    title: 'Algorithmic Hiring Audit Standard',
    brief:
      'Establish a labor transparency rule requiring independent bias audits for automated resume-screening software.',
    rebuttal:
      'Small family businesses hiring manually without automated software would be crippled by costly enterprise audit fees.',
    beamOptions: [
      {
        id: 'c4-grounds',
        slot: 'grounds',
        tag: 'DATA BEAM',
        text: 'Independent labor audits revealed unaudited hiring algorithms rejected qualified candidates from underrepresented ZIP codes at 2.4× the rate of manual review.',
        isCorrect: true,
      },
      {
        id: 'c4-claim',
        slot: 'claim',
        tag: 'POLICY BEAM',
        text: 'Regulators should require annual independent bias audits and applicant notice for automated hiring tools.',
        isCorrect: true,
      },
      {
        id: 'c4-distractor',
        slot: 'grounds',
        tag: 'IRRELEVANT BEAM',
        text: 'Most corporate offices upgraded their breakroom espresso machines to touchscreen models.',
        isCorrect: false,
        failureReason:
          'Office hardware preferences have zero evidentiary connection to hiring discrimination.',
      },
    ],
    warrantOptions: [
      {
        id: 'c4-w-ok',
        slot: 'warrant',
        tag: 'KEYSTONE A',
        text: 'Automated screening systems that systematically replicate unlawful disparities require verifiable oversight to uphold equal employment opportunity.',
        isCorrect: true,
      },
      {
        id: 'c4-w-bad1',
        slot: 'warrant',
        tag: 'KEYSTONE B',
        text: 'All computer software used in any workplace must be banned in favor of handwritten paper ledgers.',
        isCorrect: false,
        failureReason:
          'Warrant Fracture (False Dilemma): Auditing hiring algorithms does not require banning all workplace computers.',
      },
      {
        id: 'c4-w-bad2',
        slot: 'warrant',
        tag: 'KEYSTONE C',
        text: 'Software vendors should be allowed to grade their own fairness in secret without data.',
        isCorrect: false,
        failureReason:
          'Warrant Fracture (Contradiction): Secret self-grading contradicts the Claim for independent audits.',
      },
    ],
    backingOptions: [
      {
        id: 'c4-b-ok',
        slot: 'backing',
        tag: 'STATUTORY BACKING',
        text: 'Title VII disparate-impact doctrine and NYC Local Law 144 compliance benchmarks confirm external audits catch proxy bias early.',
        isCorrect: true,
      },
      {
        id: 'c4-b-bad1',
        slot: 'backing',
        tag: 'WEAK BACKING',
        text: 'An anonymous forum comment speculated that robots dislike two-page resumes.',
        isCorrect: false,
        failureReason:
          'Backing Fracture (Unverified Rumor): Anonymous forum speculation cannot legally support a labor audit standard.',
      },
      {
        id: 'c4-b-bad2',
        slot: 'backing',
        tag: 'OFF-TOPIC BACKING',
        text: 'Maritime shipping treaties regulate container weight limits at coastal ports.',
        isCorrect: false,
        failureReason:
          'Backing Fracture (Irrelevant): Maritime container rules do not support employment transparency.',
      },
    ],
    qualifierOptions: [
      {
        id: 'c4-q-ok',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP A',
        text: 'For mid-to-large employers deploying automated decision tools, exempting small businesses using manual hiring.',
        isCorrect: true,
      },
      {
        id: 'c4-q-bad1',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP B',
        text: 'For every employer with at least one employee, even neighborhood shops hiring purely by hand.',
        isCorrect: false,
        failureReason:
          'Qualifier Fracture (Fails Rebuttal): Forcing manual small businesses to pay enterprise software audit fees shatters proportionality.',
      },
      {
        id: 'c4-q-bad2',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP C',
        text: 'Only for unpaid summer internships lasting under two weeks.',
        isCorrect: false,
        failureReason:
          'Qualifier Fracture (Arbitrary Narrowing): Ignoring full-time automated hiring leaves the core harm unaddressed.',
      },
    ],
    codifiedStandard: {
      code: 'STD-714',
      title: 'Algorithmic Employment Audit Standard',
      summary:
        'Requires annual external bias audits and notice for automated hiring tools while exempting manual small-business employers.',
    },
  },
  {
    id: 'civic-archives',
    code: 'CASE 05 // CIV-881',
    title: 'Public Digital Archive Access',
    brief:
      'Codify a civic open-access rule requiring publicly funded municipal research and environmental reports to be published in free digital libraries.',
    rebuttal:
      'Unredacted release of active private medical records or copyrighted third-party textbooks violates privacy and IP statutes.',
    beamOptions: [
      {
        id: 'c5-grounds',
        slot: 'grounds',
        tag: 'DATA BEAM',
        text: 'Library access logs show open-access municipal datasets doubled local STEM student research projects and cut small-firm compliance costs by 28%.',
        isCorrect: true,
      },
      {
        id: 'c5-claim',
        slot: 'claim',
        tag: 'POLICY BEAM',
        text: 'The city should publish taxpayer-funded research and environmental datasets in a free, searchable public digital archive.',
        isCorrect: true,
      },
      {
        id: 'c5-distractor',
        slot: 'grounds',
        tag: 'OPINION BEAM',
        text: 'Printed encyclopedias look distinguished on wooden bookshelves in city hall.',
        isCorrect: false,
        failureReason:
          'Decorative shelf appeal is not verifiable policy evidence for digital archive access.',
      },
    ],
    warrantOptions: [
      {
        id: 'c5-w-ok',
        slot: 'warrant',
        tag: 'KEYSTONE A',
        text: 'Information produced with public tax dollars belongs to the public commons whenever open access advances civic education and transparency.',
        isCorrect: true,
      },
      {
        id: 'c5-w-bad1',
        slot: 'warrant',
        tag: 'KEYSTONE B',
        text: 'All private citizens must upload their personal diaries and medical files to city servers.',
        isCorrect: false,
        failureReason:
          'Warrant Fracture (Extreme Overreach): Publicly funded reports are distinct from private personal or medical records.',
      },
      {
        id: 'c5-w-bad2',
        slot: 'warrant',
        tag: 'KEYSTONE C',
        text: 'Paywalls are always illegal for private bookstores and independent novelists.',
        isCorrect: false,
        failureReason:
          'Warrant Fracture (Misplaced Scope): The Claim covers taxpayer-funded civic research, not private book sales.',
      },
    ],
    backingOptions: [
      {
        id: 'c5-b-ok',
        slot: 'backing',
        tag: 'STATUTORY BACKING',
        text: 'Federal Open Government Data Act principles and state Freedom of Information statutes affirm machine-readable public records.',
        isCorrect: true,
      },
      {
        id: 'c5-b-bad1',
        slot: 'backing',
        tag: 'WEAK BACKING',
        text: 'A newsletter joked that PDFs are easier to carry than filing cabinets.',
        isCorrect: false,
        failureReason:
          'Backing Fracture (Informal Joke): Casual humor cannot serve as statutory or empirical backing.',
      },
      {
        id: 'c5-b-bad2',
        slot: 'backing',
        tag: 'OFF-TOPIC BACKING',
        text: 'Aviation regulations require pilots to log night-flight simulator hours.',
        isCorrect: false,
        failureReason:
          'Backing Fracture (Unrelated): Aviation rules have no connection to municipal digital archives.',
      },
    ],
    qualifierOptions: [
      {
        id: 'c5-q-ok',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP A',
        text: 'For taxpayer-funded civic datasets, subject to privacy redactions and active third-party copyright exclusions.',
        isCorrect: true,
      },
      {
        id: 'c5-q-bad1',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP B',
        text: 'Without redaction of personal health records or respect for copyrighted textbooks.',
        isCorrect: false,
        failureReason:
          'Qualifier Fracture (Statutory Violation): Ignoring privacy redactions and copyright triggers the adverse precedent rebuttal.',
      },
      {
        id: 'c5-q-bad2',
        slot: 'qualifier',
        tag: 'SCOPE CLAMP C',
        text: 'Accessible only in person on a single desktop terminal during leap years.',
        isCorrect: false,
        failureReason:
          'Qualifier Fracture (Defeats Claim): Restricting access to leap years nullifies the open digital archive.',
      },
    ],
    codifiedStandard: {
      code: 'STD-881',
      title: 'Civic Open-Archive Standard',
      summary:
        'Publishes taxpayer-funded research in free digital archives while enforcing strict personal privacy redactions and copyright boundaries.',
    },
  },
];
