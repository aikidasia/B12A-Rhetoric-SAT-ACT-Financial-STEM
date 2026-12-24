import { ScenarioData } from '../types';

export const SCENARIOS: ScenarioData[] = [
  {
    id: 'harbor-strike',
    tier: 1,
    title: 'The Harbor Strike Address',
    subtitle: 'Port Meridian Emergency Mediation',
    dateline: 'PORT MERIDIAN · NOV 14 · 06:40',
    briefingExcerpt:
      'After nine days of stalled crane shifts, Mayor Nadia Mercer steps onto the pier hall podium. A 72-hour winter embargo now threatens regional hospital heating fuel and insulin deliveries. Facing anxious dockworkers and televised press amid a tense municipal election year, she must broker a 14-day cooling-off truce with binding safety audits.',
    clues: {
      speaker: 'Mayor Nadia Mercer — elected civic mediator',
      audience: 'Anxious dockworkers watching for real safety guarantees',
      purpose: 'Broker a 14-day truce with binding crane safety audits',
      exigence: '72-hour embargo threatening hospital fuel & medical cargo',
      context: 'Nine-day standoff during a heated municipal election year',
    },
    dials: {
      speaker: [
        { id: 'mayor', label: 'Civic Mediator Mayor', tag: 'ETHOS' },
        { id: 'shipping_ceo', label: 'Port Logistics CEO', tag: 'CORP' },
        { id: 'news_anchor', label: 'Press Commentator', tag: 'MEDIA' },
      ],
      audience: [
        { id: 'dockworkers', label: 'Anxious Dockworkers', tag: 'LABOR' },
        { id: 'lawmakers', label: 'Skeptical Lawmakers', tag: 'FISCAL' },
        { id: 'townhall', label: 'Undecided Town Hall', tag: 'PUBLIC' },
      ],
      purpose: [
        { id: 'truce_audit', label: 'Broker Truce & Safety Audit', tag: 'GOAL' },
        { id: 'privatize', label: 'Privatize Port Terminals', tag: 'POLICY' },
        { id: 'celebrate', label: 'Celebrate Trade Surplus', tag: 'CEREMONY' },
      ],
      exigence: [
        { id: 'med_shortage', label: '72h Hospital Cargo Shortage', tag: 'URGENT' },
        { id: 'annual_review', label: 'Routine Annual Port Review', tag: 'ROUTINE' },
        { id: 'parade_delay', label: 'Harbor Festival Delay', tag: 'MINOR' },
      ],
      context: [
        { id: 'winter_election', label: '9-Day Strike · Election Year', tag: 'CLIMATE' },
        { id: 'summer_boom', label: 'Summer Tourism Peak', tag: 'BOOM' },
        { id: 'quiet_recess', label: 'Post-Session Quiet Recess', tag: 'CALM' },
      ],
    },
    correctDials: {
      speaker: 'mayor',
      audience: 'dockworkers',
      purpose: 'truce_audit',
      exigence: 'med_shortage',
      context: 'winter_election',
    },
    primaryAudience: 'dockworkers',
    audiences: [
      {
        id: 'dockworkers',
        name: 'Anxious Dockworkers',
        shortName: 'Dockworkers',
        mood: 'Guarded · Demands Respect',
        coreValues: 'Workplace safety, binding commitments & union dignity',
        toneCue: 'Lead with shared sacrifice and enforceable safety inspections.',
        accentHex: '#4de1d9',
      },
      {
        id: 'lawmakers',
        name: 'Skeptical Lawmakers',
        shortName: 'Lawmakers',
        mood: 'Analytical · Budget-Hawk',
        coreValues: 'Fiscal discipline, statutory precedent & measurable ROI',
        toneCue: 'Lead with cost-containment figures and legal charter authority.',
        accentHex: '#e5b869',
      },
      {
        id: 'townhall',
        name: 'Undecided Town Hall',
        shortName: 'Town Hall',
        mood: 'Worried · Practical',
        coreValues: 'Hospital continuity, neighborhood stability & plain transparency',
        toneCue: 'Lead with immediate relief for families and clear daily updates.',
        accentHex: '#7fb3ff',
      },
    ],
    openings: [
      {
        id: 'hs_open_labor',
        title: 'Solidarity on the Pier',
        excerpt:
          '"No crane should lift a single crate until every safety latch is signed off by the crews who climb those towers."',
        appeal: 'Ethos · Shared Dignity',
        bestFor: 'dockworkers',
        secondaryFor: 'townhall',
        feedbackHit: 'Immediately honors the dockworkers’ core demand for safety and agency.',
        feedbackMiss: 'Sounds overly sympathetic to union demands without addressing budget or broader civic mechanics.',
      },
      {
        id: 'hs_open_fiscal',
        title: 'Charter & Ledger Opening',
        excerpt:
          '"Every stalled day at Pier Four drains $4.2M in municipal bonds; Section 9 gives us a cost-neutral 14-day mediation frame."',
        appeal: 'Logos · Statutory Precedent',
        bestFor: 'lawmakers',
        feedbackHit: 'Hits skeptical lawmakers’ exact priorities: fiscal impact and legal precedent.',
        feedbackMiss: 'Feels cold and ledger-first to listeners worried about personal safety or family care.',
      },
      {
        id: 'hs_open_civic',
        title: 'The Mercy Ward Clock',
        excerpt:
          '"Across town, St. Jude’s clinic has 68 hours of heating fuel left—tonight we put every neighbor’s warmth above deadlock."',
        appeal: 'Pathos · Civic Urgency',
        bestFor: 'townhall',
        secondaryFor: 'dockworkers',
        feedbackHit: 'Unifies an undecided public around concrete, urgent community relief.',
        feedbackMiss: 'Lawmakers dismiss emotional framing without binding numbers; workers may feel blamed for the shortage.',
      },
    ],
    evidences: [
      {
        id: 'hs_ev_audit',
        title: 'Joint Inspector Roster',
        excerpt:
          'Cite the signed pledge naming three union-chosen engineers to co-sign every gantry inspection within 48 hours.',
        appeal: 'Proof · Binding Safeguard',
        bestFor: 'dockworkers',
        feedbackHit: 'Turns promises into verifiable worker-led oversight.',
        feedbackMiss: 'Does not answer fiscal or municipal supply-chain questions directly.',
      },
      {
        id: 'hs_ev_cbo',
        title: 'Independent Audit Brief',
        excerpt:
          'Present the Municipal Comptroller’s table proving a 14-day truce saves $19M in demurrage fees at zero tax increase.',
        appeal: 'Proof · Fiscal Audit',
        bestFor: 'lawmakers',
        secondaryFor: 'townhall',
        feedbackHit: 'Provides hard, audited fiscal proof that skeptical lawmakers require.',
        feedbackMiss: 'Dockworkers see balance-sheet numbers as ignoring their physical risk on the cranes.',
      },
      {
        id: 'hs_ev_corridor',
        title: 'Medical Corridor Timetable',
        excerpt:
          'Display the live 12-hour dispatch schedule releasing hospital fuel and insulin pallets first under public tracking.',
        appeal: 'Proof · Transparent Plan',
        bestFor: 'townhall',
        secondaryFor: 'dockworkers',
        feedbackHit: 'Gives undecided residents concrete, transparent proof that essential goods will move.',
        feedbackMiss: 'Leaves budget-hawk lawmakers asking who pays for the overtime dispatch.',
      },
    ],
    disruption: {
      kind: 'news_flash',
      headline: 'BREAKING WIRE: COST OVERRUN LEAK',
      source: 'METRO PRESS DESK',
      detail:
        'An audit leak claims emergency overtime could strain city reserves. Skeptical Lawmakers just took the front row—recalibrate your speech for Lawmakers before delivering!',
      forcedAudience: 'lawmakers',
      timeLimitSec: 22,
    },
    hecklerQuotes: {
      dockworkers: '"Spare us the spreadsheets—who’s signing the crane safety orders?!"',
      lawmakers: '"Unfunded promises! Where is the Comptroller’s math on this truce?!"',
      townhall: '"Stop trading slogans—when does fuel reach the hospital wards?!"',
      students: '"Where is our voice in this hall?!"',
    },
    editorialCritiques: {
      dockworkers: 'HARBOR GAZETTE: "Mayor Talks Past Pier Crews, Misses Safety Core"',
      lawmakers: 'CAPITOL LEDGER: "Address Ignores Budget Reality Before Skeptical Council"',
      townhall: 'CITY CHRONICLE: "Residents Left Without Concrete Relief Timetable"',
      students: 'CAMPUS VOICE: "Speech Fails to Address Student Concerns"',
    },
    ovationQuote:
      'THE CIVIC REVIEW: "Masterful recalibration—aligned statutory rigor with urgent harbor relief. Standing ovation across the chamber."',
  },

  {
    id: 'grid-crisis',
    tier: 1,
    title: 'The Municipal Grid Crisis',
    subtitle: 'New Veridia Winter Blackout Briefing',
    dateline: 'NEW VERIDIA · JAN 22 · 19:15',
    briefingExcerpt:
      'Sub-zero freezing rain snapped three northern transmission towers, leaving 40,000 residents in rolling blackouts. Utility Commissioner Mateo Alvarez addresses an undecided town hall at the civic center as winter temperatures plunge. His goal: earn public cooperation for a 48-hour staggered conservation schedule while crews rebuild.',
    clues: {
      speaker: 'Commissioner Mateo Alvarez — public utility chief',
      audience: 'Undecided town hall families enduring rolling blackouts',
      purpose: 'Earn cooperation for a 48-hour conservation schedule',
      exigence: 'Three downed transmission towers during a sub-zero freeze',
      context: '40,000 homes dark amid rising distrust of utility delays',
    },
    dials: {
      speaker: [
        { id: 'commissioner', label: 'Utility Commissioner', tag: 'ETHOS' },
        { id: 'tech_founder', label: 'Solar Startup Founder', tag: 'TECH' },
        { id: 'historian', label: 'Civic Historian', tag: 'ACAD' },
      ],
      audience: [
        { id: 'townhall', label: 'Undecided Town Hall', tag: 'PUBLIC' },
        { id: 'lawmakers', label: 'Skeptical Lawmakers', tag: 'FISCAL' },
        { id: 'students', label: 'Supportive Students', tag: 'YOUTH' },
      ],
      purpose: [
        { id: 'conserve_48h', label: 'Win 48h Conservation Buy-In', tag: 'GOAL' },
        { id: 'raise_rates', label: 'Announce Permanent Rate Hike', tag: 'POLICY' },
        { id: 'award_medal', label: 'Present Safety Awards', tag: 'CEREMONY' },
      ],
      exigence: [
        { id: 'ice_towers', label: 'Sub-Zero Tower Collapse', tag: 'URGENT' },
        { id: 'spring_plan', label: 'Five-Year Grid Masterplan', tag: 'ROUTINE' },
        { id: 'logo_rebrand', label: 'Utility Brand Refresh', tag: 'MINOR' },
      ],
      context: [
        { id: 'blackout_distrust', label: '40k Dark · Utility Distrust', tag: 'CLIMATE' },
        { id: 'mild_autumn', label: 'Mild Autumn Surplus', tag: 'CALM' },
        { id: 'election_victory', label: 'Post-Election Celebration', tag: 'BOOM' },
      ],
    },
    correctDials: {
      speaker: 'commissioner',
      audience: 'townhall',
      purpose: 'conserve_48h',
      exigence: 'ice_towers',
      context: 'blackout_distrust',
    },
    primaryAudience: 'townhall',
    audiences: [
      {
        id: 'townhall',
        name: 'Undecided Town Hall',
        shortName: 'Town Hall',
        mood: 'Exhausted · Skeptical of Spin',
        coreValues: 'Honest restoration timelines, fairness & practical household steps',
        toneCue: 'Lead with candid accountability and clear hour-by-hour relief.',
        accentHex: '#7fb3ff',
      },
      {
        id: 'lawmakers',
        name: 'Skeptical Lawmakers',
        shortName: 'Lawmakers',
        mood: 'Demanding Oversight',
        coreValues: 'Infrastructure accountability, reserve funds & regulatory compliance',
        toneCue: 'Lead with engineering audit metrics and emergency reserve caps.',
        accentHex: '#e5b869',
      },
      {
        id: 'students',
        name: 'Supportive Students',
        shortName: 'Students',
        mood: 'Energized · Community-Minded',
        coreValues: 'Hands-on volunteer impact, climate resilience & shared purpose',
        toneCue: 'Lead with mobilization, warming-center teamwork, and cleaner grids.',
        accentHex: '#6ee7a8',
      },
    ],
    openings: [
      {
        id: 'gc_open_town',
        title: 'Plain Truth & Warmth',
        excerpt:
          '"You’ve sat in cold kitchens for twelve hours—you deserve an honest restoration map, not corporate excuses."',
        appeal: 'Ethos · Radical Candor',
        bestFor: 'townhall',
        secondaryFor: 'students',
        feedbackHit: 'Disarms town hall frustration immediately with honesty and empathy.',
        feedbackMiss: 'Doesn’t speak directly to legislative oversight or youth mobilization.',
      },
      {
        id: 'gc_open_law',
        title: 'Statutory Reserve Protocol',
        excerpt:
          '"Under Emergency Grid Statute 14, we have capped contractor outlays and triggered independent load-shedding audits."',
        appeal: 'Logos · Regulatory Rigor',
        bestFor: 'lawmakers',
        feedbackHit: 'Reassures skeptical lawmakers with legal controls and spending discipline.',
        feedbackMiss: 'Sounds bureaucratic to freezing families looking for practical relief.',
      },
      {
        id: 'gc_open_stu',
        title: 'Campus Warming Brigade',
        excerpt:
          '"Tonight, every student engineering club and dorm hall can turn this freeze into the fastest neighborhood rescue we’ve ever built."',
        appeal: 'Pathos · Collective Action',
        bestFor: 'students',
        feedbackHit: 'Channels supportive students’ energy straight into immediate civic action.',
        feedbackMiss: 'Sounds overly idealistic to frustrated homeowners or oversight committees.',
      },
    ],
    evidences: [
      {
        id: 'gc_ev_map',
        title: 'Block-by-Block Live Grid Map',
        excerpt:
          'Share the verified 6-hour repair sequence showing how dropping thermostats 3° prevents hospital circuit trips tonight.',
        appeal: 'Proof · Practical Action',
        bestFor: 'townhall',
        secondaryFor: 'students',
        feedbackHit: 'Connects each household’s small action directly to a transparent restoration schedule.',
        feedbackMiss: 'Doesn’t supply the budgetary or procurement metrics lawmakers expect.',
      },
      {
        id: 'gc_ev_audit',
        title: 'Reserve Fund & Penalty Ledger',
        excerpt:
          'Present the state inspector’s load-factor report and automatic vendor penalty clauses protecting municipal taxpayers.',
        appeal: 'Proof · Oversight Data',
        bestFor: 'lawmakers',
        feedbackHit: 'Delivers ironclad oversight proof for skeptical legislators.',
        feedbackMiss: 'Too technical for residents who simply need to know when heat returns.',
      },
      {
        id: 'gc_ev_micro',
        title: 'Student Micro-Grid & Shelter Roll',
        excerpt:
          'Highlight 14 campus warming hubs and volunteer battery-pack couriers serving senior apartments within two hours.',
        appeal: 'Proof · Peer Mobilization',
        bestFor: 'students',
        secondaryFor: 'townhall',
        feedbackHit: 'Gives students concrete, immediate roles with measurable neighborhood impact.',
        feedbackMiss: 'Leaves oversight officials asking about core transmission repair costs.',
      },
    ],
    disruption: {
      kind: 'rival_challenger',
      headline: 'RIVAL CHALLENGER: DORIAN HALE',
      source: 'OP-ED COUNTER-STRIKE',
      detail:
        'Veteran strategist Dorian Hale just dropped a viral op-ed accusing the utility of ignoring youth warming hubs. Supportive Students are packing the overflow gallery—pivot to mobilize Students!',
      forcedAudience: 'students',
      timeLimitSec: 22,
    },
    hecklerQuotes: {
      townhall: '"When do the lights come back on Elm Street?! Give us a real clock!"',
      lawmakers: '"Who approved those emergency contracts without council review?!"',
      students: '"We’re ready to help—why aren’t you opening the campus warming hubs?!"',
      dockworkers: '"Our crew needs clear answers!"',
    },
    editorialCritiques: {
      townhall: 'VERIDIA POST: "Commissioner Misses the Room, Offers Jargon Over Timelines"',
      lawmakers: 'STATE LEDGER: "Utility Chief Dodges Oversight Questions During Grid Freeze"',
      students: 'ALDER DAILY: "Speech Ignores Volunteer Surge Waiting to Mobilize"',
      dockworkers: 'PORT DISPATCH: "Address Fails to Connect with Crew"',
    },
    ovationQuote:
      'VERIDIA CHRONICLE: "Calm, candid, and razor-tuned to the moment—the hall rose in applause as conservation pledges poured in."',
  },

  {
    id: 'campus-assembly',
    tier: 2,
    title: 'The Campus Free-Speech Assembly',
    subtitle: 'Alderbrook University Open Forum',
    dateline: 'ALDERBROOK · MAR 08 · 14:00',
    briefingExcerpt:
      'Following a contested student newspaper investigation into university endowment holdings, Dean Hannah Okafor convenes an open assembly in Founders Hall. Facing supportive student journalists and watching trustees during a nationwide debate over campus inquiry, she must affirm editorial independence while establishing fair civil-forum norms.',
    clues: {
      speaker: 'Dean Hannah Okafor — academic steward of student affairs',
      audience: 'Supportive students defending campus press freedom',
      purpose: 'Affirm press independence while setting fair forum norms',
      exigence: 'Contested student paper investigation sparking protest',
      context: 'National debate over campus inquiry & trustee scrutiny',
    },
    dials: {
      speaker: [
        { id: 'dean', label: 'Dean of Student Affairs', tag: 'ETHOS' },
        { id: 'donor', label: 'Endowment Fund Manager', tag: 'FINANCE' },
        { id: 'coach', label: 'Athletics Director', tag: 'SPORTS' },
      ],
      audience: [
        { id: 'students', label: 'Supportive Students', tag: 'CAMPUS' },
        { id: 'lawmakers', label: 'Skeptical Lawmakers', tag: 'TRUSTEES' },
        { id: 'townhall', label: 'Undecided Town Hall', tag: 'PARENTS' },
      ],
      purpose: [
        { id: 'press_norms', label: 'Defend Press & Forum Norms', tag: 'GOAL' },
        { id: 'suspend_paper', label: 'Suspend Student Newspaper', tag: 'BAN' },
        { id: 'raise_tuition', label: 'Propose Tuition Increase', tag: 'BUDGET' },
      ],
      exigence: [
        { id: 'paper_clash', label: 'Endowment Investigation Clash', tag: 'URGENT' },
        { id: 'grad_date', label: 'Commencement Date Vote', tag: 'ROUTINE' },
        { id: 'library_hours', label: 'Summer Library Hours', tag: 'MINOR' },
      ],
      context: [
        { id: 'inquiry_debate', label: 'National Campus Inquiry Debate', tag: 'CLIMATE' },
        { id: 'winter_break', label: 'Quiet Winter Intersession', tag: 'CALM' },
        { id: 'alumni_gala', label: 'Homecoming Alumni Gala', tag: 'SOCIAL' },
      ],
    },
    correctDials: {
      speaker: 'dean',
      audience: 'students',
      purpose: 'press_norms',
      exigence: 'paper_clash',
      context: 'inquiry_debate',
    },
    primaryAudience: 'students',
    audiences: [
      {
        id: 'students',
        name: 'Supportive Students',
        shortName: 'Students',
        mood: 'Passionate · Watching for Censorship',
        coreValues: 'Editorial independence, authentic student voice & fearless inquiry',
        toneCue: 'Lead with unyielding protection for student journalists and open debate.',
        accentHex: '#6ee7a8',
      },
      {
        id: 'lawmakers',
        name: 'Skeptical Lawmakers',
        shortName: 'Trustees / Law',
        mood: 'Cautious · Risk-Averse',
        coreValues: 'Charter governance, legal liability & institutional stability',
        toneCue: 'Lead with university charter precedent and clear journalistic standards.',
        accentHex: '#e5b869',
      },
      {
        id: 'townhall',
        name: 'Undecided Town Hall',
        shortName: 'Families & Town',
        mood: 'Concerned · Seeking Balance',
        coreValues: 'Safe learning environment, mutual respect & calm dialogue',
        toneCue: 'Lead with how vigorous debate and campus safety reinforce one another.',
        accentHex: '#7fb3ff',
      },
    ],
    openings: [
      {
        id: 'ca_open_stu',
        title: 'The Press Stays Free',
        excerpt:
          '"A university that edits its student newspaper edits its own conscience—the Alderbrook Ledger prints tonight without prior review."',
        appeal: 'Ethos · Courageous Principle',
        bestFor: 'students',
        feedbackHit: 'Instantly wins student trust by placing editorial independence front and center.',
        feedbackMiss: 'May sound too defiant to risk-averse trustees or worried local families.',
      },
      {
        id: 'ca_open_law',
        title: 'The 1968 Charter Compact',
        excerpt:
          '"Our founding charter has governed vigorous campus reporting for 58 years—clear right-of-reply rules protect both speech and stewardship."',
        appeal: 'Logos · Institutional Precedent',
        bestFor: 'lawmakers',
        secondaryFor: 'townhall',
        feedbackHit: 'Anchors free speech in binding charter precedent that trustees respect.',
        feedbackMiss: 'Students worry charter talk is a polite prelude to bureaucratic restrictions.',
      },
      {
        id: 'ca_open_town',
        title: 'Debate Without Disruption',
        excerpt:
          '"Every family here wants two things at once: students bold enough to ask hard questions, and a hall where every neighbor is heard safely."',
        appeal: 'Pathos · Shared Balance',
        bestFor: 'townhall',
        secondaryFor: 'students',
        feedbackHit: 'Bridges worried families and local residents with calm, inclusive framing.',
        feedbackMiss: 'Trustees want governance specifics; student editors want an explicit no-censorship pledge.',
      },
    ],
    evidences: [
      {
        id: 'ca_ev_charter',
        title: 'Signed No-Prior-Review Pledge',
        excerpt:
          'Read aloud the co-signed Faculty-Student Press Shield guaranteeing independent printing and an open Q&A on endowment transparency.',
        appeal: 'Proof · Concrete Guarantee',
        bestFor: 'students',
        feedbackHit: 'Delivers an enforceable protection students can hold up immediately.',
        feedbackMiss: 'Does not address legal or governance compliance for the board.',
      },
      {
        id: 'ca_ev_precedent',
        title: 'Peer University Governance Review',
        excerpt:
          'Cite five accredited peer charters proving independent student press paired with standard fact-check bylaws reduces litigation risk.',
        appeal: 'Proof · Comparative Precedent',
        bestFor: 'lawmakers',
        feedbackHit: 'Persuades skeptical trustees with peer-reviewed governance outcomes.',
        feedbackMiss: 'Feels overly legalistic to passionate student journalists.',
      },
      {
        id: 'ca_ev_forum',
        title: 'Moderated Town-Gown Forum Plan',
        excerpt:
          'Outline the bi-weekly moderated forum format pairing student editors, faculty, and residents with equal floor time.',
        appeal: 'Proof · Civic Structure',
        bestFor: 'townhall',
        secondaryFor: 'lawmakers',
        feedbackHit: 'Shows families a constructive, peaceful channel for hard conversations.',
        feedbackMiss: 'Student editors still want an explicit guarantee against prior restraint.',
      },
    ],
    disruption: {
      kind: 'news_flash',
      headline: 'BREAKING WIRE: TRUSTEE COMMITTEE LIVE',
      source: 'HIGHER ED DESK',
      detail:
        'The State Oversight Committee just joined the livestream! Skeptical Lawmakers & Trustees now dominate the room—recalibrate your Opening & Evidence for Lawmakers!',
      forcedAudience: 'lawmakers',
      timeLimitSec: 20,
    },
    hecklerQuotes: {
      students: '"No prior review! Let the student press print!"',
      lawmakers: '"Where are the charter safeguards and governance standards?!"',
      townhall: '"How do you keep campus forums respectful and safe for everyone?!"',
      dockworkers: '"Answer the hall!"',
    },
    editorialCritiques: {
      students: 'ALDERBROOK LEDGER: "Dean Hedges on Press Freedom Before Packed Student Hall"',
      lawmakers: 'TRUSTEE BRIEF: "Forum Address Lacks Charter Precedent and Governance Clarity"',
      townhall: 'VALLEY OBSERVER: "Parents Still Asking How Campus Debates Stay Civil"',
      dockworkers: 'NEWS WIRE: "Message Missed Target"',
    },
    ovationQuote:
      'ACADEMIC CHRONICLE: "A textbook demonstration of kairos—defended free inquiry while grounding every pledge in charter precedent."',
  },

  {
    id: 'coastal-flood',
    tier: 2,
    title: 'The Coastal Flood Recovery',
    subtitle: 'Bayview Seawall & Relief Appropriation',
    dateline: 'BAYVIEW CAPITOL · OCT 03 · 10:00',
    briefingExcerpt:
      'Forty-eight hours after Storm Maris overtopped the 1974 Bayview levee, Regional Emergency Director Samuel Chen testifies before skeptical state lawmakers. With three coastal wards still under pump-out orders and a contentious infrastructure budget due Friday, he must pass the Resilient Seawall & Rapid Relief Bond.',
    clues: {
      speaker: 'Director Samuel Chen — regional emergency engineer',
      audience: 'Skeptical lawmakers guarding a tight infrastructure budget',
      purpose: 'Pass the Resilient Seawall & Rapid Relief Bond',
      exigence: 'Storm Maris breached the 1974 levee 48 hours ago',
      context: 'Contentious state budget deadline approaching Friday',
    },
    dials: {
      speaker: [
        { id: 'director', label: 'Emergency Director', tag: 'ETHOS' },
        { id: 'realtor', label: 'Resort Developer', tag: 'PRIVATE' },
        { id: 'meteorologist', label: 'TV Weather Host', tag: 'MEDIA' },
      ],
      audience: [
        { id: 'lawmakers', label: 'Skeptical Lawmakers', tag: 'FISCAL' },
        { id: 'townhall', label: 'Undecided Town Hall', tag: 'RESIDENTS' },
        { id: 'students', label: 'Supportive Students', tag: 'CORPS' },
      ],
      purpose: [
        { id: 'pass_bond', label: 'Pass Seawall & Relief Bond', tag: 'GOAL' },
        { id: 'relocate_city', label: 'Abandon Coastal District', tag: 'EXTREME' },
        { id: 'cut_parks', label: 'Close Regional Parks', tag: 'UNRELATED' },
      ],
      exigence: [
        { id: 'levee_breach', label: '48h Post-Storm Levee Breach', tag: 'URGENT' },
        { id: 'census_update', label: 'Decennial Census Filing', tag: 'ROUTINE' },
        { id: 'ferry_paint', label: 'Ferry Pier Repainting', tag: 'MINOR' },
      ],
      context: [
        { id: 'friday_budget', label: 'Tight Friday Budget Vote', tag: 'CLIMATE' },
        { id: 'surplus_year', label: 'Record Revenue Surplus', tag: 'BOOM' },
        { id: 'dry_summer', label: 'Calm Dry Season', tag: 'CALM' },
      ],
    },
    correctDials: {
      speaker: 'director',
      audience: 'lawmakers',
      purpose: 'pass_bond',
      exigence: 'levee_breach',
      context: 'friday_budget',
    },
    primaryAudience: 'lawmakers',
    audiences: [
      {
        id: 'lawmakers',
        name: 'Skeptical Lawmakers',
        shortName: 'Lawmakers',
        mood: 'Fiscally Guarded · Fact-Driven',
        coreValues: 'Cost-benefit ROI, phased oversight & preventing repeat disaster bills',
        toneCue: 'Lead with preventative savings versus repeated emergency payouts.',
        accentHex: '#e5b869',
      },
      {
        id: 'townhall',
        name: 'Undecided Town Hall',
        shortName: 'Residents',
        mood: 'Shaken · Seeking Security',
        coreValues: 'Home protection, rapid pump-out relief & neighborhood permanence',
        toneCue: 'Lead with immediate neighborhood recovery and lasting home safety.',
        accentHex: '#7fb3ff',
      },
      {
        id: 'students',
        name: 'Supportive Students',
        shortName: 'Youth Corps',
        mood: 'Driven · Future-Focused',
        coreValues: 'Ecological wetland buffers, modern engineering & civic service',
        toneCue: 'Lead with living-shoreline science and next-generation resilience.',
        accentHex: '#6ee7a8',
      },
    ],
    openings: [
      {
        id: 'cf_open_law',
        title: 'Six Dollars Saved Per Dollar',
        excerpt:
          '"Every dollar invested in the modular seawall saves six in repeat federal flood payouts—rebuilding the 1974 wall is the fiscally reckless choice."',
        appeal: 'Logos · Preventative ROI',
        bestFor: 'lawmakers',
        feedbackHit: 'Reframes the bond as fiscal prudence—exact match for skeptical lawmakers.',
        feedbackMiss: 'Sounds detached to flooded families or ecological volunteers.',
      },
      {
        id: 'cf_open_town',
        title: 'Keeping Bayview Home',
        excerpt:
          '"Three hundred families are sweeping silt from their porches today—this bill guarantees pumps tonight and a dry shoreline for their children."',
        appeal: 'Pathos · Home & Security',
        bestFor: 'townhall',
        feedbackHit: 'Speaks directly to displaced residents’ deepest need for immediate relief and stability.',
        feedbackMiss: 'Budget committee chairs demand hard ROI before funding.',
      },
      {
        id: 'cf_open_stu',
        title: 'Living Shoreline Future',
        excerpt:
          '"We can pour brittle concrete again, or build a living-marsh seawall engineered by our coastal corps to outlast the next century."',
        appeal: 'Ethos · Ecological Vision',
        bestFor: 'students',
        secondaryFor: 'townhall',
        feedbackHit: 'Energizes youth resilience volunteers with bold modern engineering.',
        feedbackMiss: 'Fiscal hawks question untested green-bond timelines without cost tables.',
      },
    ],
    evidences: [
      {
        id: 'cf_ev_roi',
        title: '10-Year Actuarial Loss Table',
        excerpt:
          'Submit the nonpartisan Treasury model showing $410M in avoided storm damage with milestone-gated contractor disbursements.',
        appeal: 'Proof · Actuarial ROI',
        bestFor: 'lawmakers',
        feedbackHit: 'Closes the deal with nonpartisan numbers and milestone spending controls.',
        feedbackMiss: 'Feels abstract to homeowners waiting on pump trucks and sandbags.',
      },
      {
        id: 'cf_ev_ward',
        title: '48-Hour Ward Relief Schedule',
        excerpt:
          'Map the 18 mobile pump stations and rapid home-elevation grants prioritized by flood-depth survey.',
        appeal: 'Proof · Neighborhood Relief',
        bestFor: 'townhall',
        feedbackHit: 'Reassures residents with concrete, street-level recovery logistics.',
        feedbackMiss: 'Lawmakers still ask how the long-term bond avoids cost overruns.',
      },
      {
        id: 'cf_ev_marsh',
        title: 'Hydrology Lab Reef Study',
        excerpt:
          'Present the coastal lab simulation showing terraced oyster reefs cut wave energy by 44% alongside student restoration teams.',
        appeal: 'Proof · Scientific Model',
        bestFor: 'students',
        secondaryFor: 'lawmakers',
        feedbackHit: 'Backs ecological resilience with peer-reviewed wave-attenuation data.',
        feedbackMiss: 'Homeowners still need immediate drainage and household timelines.',
      },
    ],
    disruption: {
      kind: 'rival_challenger',
      headline: 'RIVAL CHALLENGER: INGRID SOLIS',
      source: 'PRIMETIME CRITIQUE',
      detail:
        'Veteran commentator Ingrid Solis aired live footage from flooded Oak Ward, turning the gallery into an Undecided Town Hall of anxious residents. Recalibrate for Residents!',
      forcedAudience: 'townhall',
      timeLimitSec: 20,
    },
    hecklerQuotes: {
      lawmakers: '"Where is the Treasury’s 10-year cost-benefit breakdown?!"',
      townhall: '"Our basements are still underwater—where are the pump crews?!"',
      students: '"Don’t just pour old concrete—use living-shoreline science!"',
      dockworkers: '"Speak plainly!"',
    },
    editorialCritiques: {
      lawmakers: 'CAPITOL RECORD: "Emergency Chief Fails to Prove Bond ROI to Budget Hawks"',
      townhall: 'BAYVIEW HERALD: "Flooded Residents Hear Budget Jargon Instead of Rescue Plan"',
      students: 'COASTAL SCIENCE: "Recovery Pitch Misses Modern Ecological Resilience"',
      dockworkers: 'WIRE: "Off-Target Address"',
    },
    ovationQuote:
      'CAPITOL DISPATCH: "A commanding pivot—paired hard storm relief with airtight credibility. Unanimous committee applause."',
  },

  {
    id: 'orbital-charter',
    tier: 3,
    blueprintUnlockOvations: 1,
    title: 'The Orbital Transit Charter',
    subtitle: 'High-Tier Blueprint · Civic Relay Summit',
    dateline: 'GENEVA HALL · MAY 19 · 11:30',
    briefingExcerpt:
      'UNLOCKED BLUEPRINT: After a regional fiber outage severed 120 rural clinics from telehealth networks, Chairwoman Priya Nair addresses the Civic Communications Summit. Facing skeptical lawmakers weighing a rival private no-oversight bid, she must ratify the Shared Emergency Relay Charter.',
    clues: {
      speaker: 'Chairwoman Priya Nair — summit communications architect',
      audience: 'Skeptical lawmakers comparing public vs. private bids',
      purpose: 'Ratify the Shared Emergency Relay Charter',
      exigence: 'Fiber outage severed 120 rural clinics from emergency care',
      context: 'Rival private consortium pitching a no-oversight alternative',
    },
    dials: {
      speaker: [
        { id: 'chairwoman', label: 'Summit Chairwoman', tag: 'ETHOS' },
        { id: 'pilot', label: 'Test Rocket Pilot', tag: 'OPS' },
        { id: 'critic', label: 'Film Reviewer', tag: 'ARTS' },
      ],
      audience: [
        { id: 'lawmakers', label: 'Skeptical Lawmakers', tag: 'FISCAL' },
        { id: 'townhall', label: 'Undecided Town Hall', tag: 'RURAL' },
        { id: 'students', label: 'Supportive Students', tag: 'LABS' },
      ],
      purpose: [
        { id: 'ratify_charter', label: 'Ratify Shared Relay Charter', tag: 'GOAL' },
        { id: 'cancel_orbit', label: 'Ban All Satellite Relays', tag: 'BAN' },
        { id: 'auction_spectrum', label: 'Auction Emergency Bands', tag: 'SALE' },
      ],
      exigence: [
        { id: 'clinic_outage', label: '120 Rural Clinics Cut Off', tag: 'URGENT' },
        { id: 'anniversary', label: 'Telecom Museum Opening', tag: 'ROUTINE' },
        { id: 'logo_vote', label: 'Summit Crest Vote', tag: 'MINOR' },
      ],
      context: [
        { id: 'rival_bid', label: 'Rival No-Oversight Private Bid', tag: 'CLIMATE' },
        { id: 'full_redundancy', label: 'Surplus Fiber Redundancy', tag: 'CALM' },
        { id: 'holiday_recess', label: 'Holiday Adjournment', tag: 'BREAK' },
      ],
    },
    correctDials: {
      speaker: 'chairwoman',
      audience: 'lawmakers',
      purpose: 'ratify_charter',
      exigence: 'clinic_outage',
      context: 'rival_bid',
    },
    primaryAudience: 'lawmakers',
    audiences: [
      {
        id: 'lawmakers',
        name: 'Skeptical Lawmakers',
        shortName: 'Lawmakers',
        mood: 'Comparing Bids · Sovereign-Minded',
        coreValues: 'Public accountability, open standards & long-term cost control',
        toneCue: 'Contrast audited open-charter pricing against private lock-in.',
        accentHex: '#e5b869',
      },
      {
        id: 'townhall',
        name: 'Undecided Town Hall',
        shortName: 'Rural Mayors',
        mood: 'Urgent · Underserved',
        coreValues: 'Guaranteed clinic uptime, zero rural surcharges & local access',
        toneCue: 'Focus on dependable rural emergency coverage with local control.',
        accentHex: '#7fb3ff',
      },
      {
        id: 'students',
        name: 'Supportive Students',
        shortName: 'Lab Fellows',
        mood: 'Ambitious · Open-Science',
        coreValues: 'Open-source telemetry, university ground stations & shared innovation',
        toneCue: 'Highlight open orbital protocols and university engineering labs.',
        accentHex: '#6ee7a8',
      },
    ],
    openings: [
      {
        id: 'oc_open_law',
        title: 'No Monopoly on Lifelines',
        excerpt:
          '"Handing emergency medical bands to a single no-oversight bidder trades short-term speed for permanent public rate lock-in."',
        appeal: 'Logos · Strategic Foresight',
        bestFor: 'lawmakers',
        feedbackHit: 'Hits lawmakers’ exact concern over vendor lock-in and fiscal sovereignty.',
        feedbackMiss: 'Rural mayors want immediate clinic uptime; fellows want open technical specs.',
      },
      {
        id: 'oc_open_town',
        title: 'Every Clinic Stays Lit',
        excerpt:
          '"When a mountain fiber line snaps at midnight, a rural nurse shouldn’t wait on a corporate billing desk to reach trauma doctors."',
        appeal: 'Pathos · Rural Lifeline',
        bestFor: 'townhall',
        feedbackHit: 'Speaks with unmistakable urgency to rural mayors and towns.',
        feedbackMiss: 'Lawmakers still need a direct comparison of charter vs. private bid terms.',
      },
      {
        id: 'oc_open_stu',
        title: 'Open Sky Protocols',
        excerpt:
          '"By publishing the relay standard openly, forty university ground stations can verify every emergency packet in real time."',
        appeal: 'Ethos · Open Innovation',
        bestFor: 'students',
        feedbackHit: 'Rallies university engineers around verifiable open-standard infrastructure.',
        feedbackMiss: 'Sounds too academic for budget-focused delegates or rural clinic directors.',
      },
    ],
    evidences: [
      {
        id: 'oc_ev_bid',
        title: '15-Year Total Cost Comparison',
        excerpt:
          'Display the audited 15-year fee schedule proving shared charter relays cost 38% less than private exclusivity leases.',
        appeal: 'Proof · Comparative Audit',
        bestFor: 'lawmakers',
        feedbackHit: 'Decisively undercuts the rival private bid with verified long-term math.',
        feedbackMiss: 'Doesn’t detail rural clinic failover speed or student lab access.',
      },
      {
        id: 'oc_ev_clinic',
        title: '90-Second Clinic Failover Demo',
        excerpt:
          'Cite the live Pinecrest Clinic trial switching from cut fiber to orbital relay in 84 seconds at zero town surcharge.',
        appeal: 'Proof · Field Trial',
        bestFor: 'townhall',
        feedbackHit: 'Proves reliable, surcharge-free clinic continuity for rural communities.',
        feedbackMiss: 'Lawmakers still ask about the 15-year charter budget ceiling.',
      },
      {
        id: 'oc_ev_open',
        title: 'University Telemetry Benchmark',
        excerpt:
          'Present open-protocol latency logs co-authored by twelve public engineering labs showing 99.98% uptime.',
        appeal: 'Proof · Peer Engineering',
        bestFor: 'students',
        secondaryFor: 'lawmakers',
        feedbackHit: 'Inspires technical fellows with peer-verified open telemetry.',
        feedbackMiss: 'Rural mayors want plain guarantees on local fees and emergency priority.',
      },
    ],
    disruption: {
      kind: 'news_flash',
      headline: 'BREAKING WIRE: RURAL MAYORS WALK-IN',
      source: 'SUMMIT FLOOR',
      detail:
        'A coalition of Rural Mayors just took the guest microphones demanding surcharge-free clinic guarantees—pivot your delivery to Undecided Town Hall (Rural Mayors)!',
      forcedAudience: 'townhall',
      timeLimitSec: 19,
    },
    hecklerQuotes: {
      lawmakers: '"Show us why the shared charter beats the private bid over 15 years!"',
      townhall: '"Will our county clinics stay online without surprise fees?!"',
      students: '"Keep the relay protocol open for public research!"',
      dockworkers: '"Hold the line!"',
    },
    editorialCritiques: {
      lawmakers: 'SUMMIT LEDGER: "Chairwoman Misses Opportunity to Dismantle Private Bid Math"',
      townhall: 'RURAL TELEGRAPH: "Clinic Mayors Left Without Clear Failover Guarantee"',
      students: 'TECH REVIEW: "Charter Pitch Skips Open-Standard Engineering Strengths"',
      dockworkers: 'WIRE: "Missed Alignment"',
    },
    ovationQuote:
      'GLOBAL CIVIC REVIEW: "High-tier blueprint mastered—ratified by acclamation with both lawmakers and rural mayors on their feet."',
  },

  {
    id: 'centennial-accord',
    tier: 3,
    blueprintUnlockOvations: 2,
    title: 'The Centennial Civic Accord',
    subtitle: 'High-Tier Blueprint · Watershed Treaty Keynote',
    dateline: 'RIVERGATE HALL · AUG 29 · 16:00',
    briefingExcerpt:
      'UNLOCKED BLUEPRINT: After three record drought summers pushed reservoir levels to 28%, Chief Rapporteur Owen Bellamy opens the Regional Water Compact Assembly. Facing an undecided town hall of upstream farmers and downstream cities amid threats of a walkout, he must secure ratification of the 50-year Shared Watershed Accord.',
    clues: {
      speaker: 'Chief Rapporteur Owen Bellamy — impartial compact drafter',
      audience: 'Undecided town hall of upstream & downstream communities',
      purpose: 'Secure ratification of the 50-year Shared Watershed Accord',
      exigence: 'Reservoirs dropped to 28% after three record drought years',
      context: 'Upstream counties threatening to walk out of negotiations',
    },
    dials: {
      speaker: [
        { id: 'rapporteur', label: 'Chief Treaty Rapporteur', tag: 'ETHOS' },
        { id: 'lobbyist', label: 'Bottling Exec', tag: 'CORP' },
        { id: 'tourist', label: 'River Guide', tag: 'LOCAL' },
      ],
      audience: [
        { id: 'townhall', label: 'Undecided Town Hall', tag: 'BASIN' },
        { id: 'lawmakers', label: 'Skeptical Lawmakers', tag: 'LEGAL' },
        { id: 'students', label: 'Supportive Students', tag: 'FELLOWS' },
      ],
      purpose: [
        { id: 'ratify_accord', label: 'Ratify 50-Year Water Accord', tag: 'GOAL' },
        { id: 'build_casino', label: 'Approve Riverfront Resort', tag: 'TRADE' },
        { id: 'delay_decade', label: 'Postpone Talks 10 Years', tag: 'DELAY' },
      ],
      exigence: [
        { id: 'reservoir_28', label: 'Reservoirs at 28% Drought Low', tag: 'URGENT' },
        { id: 'bridge_paint', label: 'Bridge Lighting Ceremony', tag: 'MINOR' },
        { id: 'map_reprint', label: 'Annual Atlas Reprint', tag: 'ROUTINE' },
      ],
      context: [
        { id: 'walkout_threat', label: 'Upstream Walkout Threat', tag: 'CLIMATE' },
        { id: 'flood_surplus', label: 'Record Snowpack Surplus', tag: 'BOOM' },
        { id: 'unanimous_poll', label: 'Unanimous Pre-Vote Poll', tag: 'CALM' },
      ],
    },
    correctDials: {
      speaker: 'rapporteur',
      audience: 'townhall',
      purpose: 'ratify_accord',
      exigence: 'reservoir_28',
      context: 'walkout_threat',
    },
    primaryAudience: 'townhall',
    audiences: [
      {
        id: 'townhall',
        name: 'Undecided Town Hall',
        shortName: 'Basin Towns',
        mood: 'Divided · Fearing Unfair Cuts',
        coreValues: 'Proportional fairness, farm-and-city parity & plain shared sacrifice',
        toneCue: 'Lead with equal basin-wide rules so no county feels singled out.',
        accentHex: '#7fb3ff',
      },
      {
        id: 'lawmakers',
        name: 'Skeptical Lawmakers',
        shortName: 'Lawmakers',
        mood: 'Constitutional · Strict',
        coreValues: 'Enforceable arbitration, interstate precedent & verifiable metering',
        toneCue: 'Lead with binding compact enforcement and historic water-law precedent.',
        accentHex: '#e5b869',
      },
      {
        id: 'students',
        name: 'Supportive Students',
        shortName: 'Civic Fellows',
        mood: 'Hopeful · Long-Horizon',
        coreValues: 'Intergenerational stewardship, aquifer recharge & 50-year vision',
        toneCue: 'Lead with the legacy we leave the next fifty years of the basin.',
        accentHex: '#6ee7a8',
      },
    ],
    openings: [
      {
        id: 'cc_open_town',
        title: 'One River, Equal Measure',
        excerpt:
          '"An upstream orchard and a downstream tap drink from the same snowpack—every conservation tier in this accord applies equally mile for mile."',
        appeal: 'Ethos · Proportional Fairness',
        bestFor: 'townhall',
        feedbackHit: 'De-escalates regional rivalry with unmistakable fairness across every county.',
        feedbackMiss: 'Lawmakers want enforcement clauses; youth fellows want 50-year ecological stewardship.',
      },
      {
        id: 'cc_open_law',
        title: 'Enforceable Basin Precedent',
        excerpt:
          '"A handshake dissolves in the next drought; Article IV binds every county to independent gauge metering and automatic arbitration."',
        appeal: 'Logos · Binding Enforcement',
        bestFor: 'lawmakers',
        feedbackHit: 'Satisfies skeptical lawmakers that the compact has legal teeth.',
        feedbackMiss: 'Sounds stern and punitive to worried family farms seeking fair partnership.',
      },
      {
        id: 'cc_open_stu',
        title: 'The Fifty-Year Promise',
        excerpt:
          '"We are not negotiating for next quarter’s balance sheet—we are deciding whether this river still runs for the graduates of 2076."',
        appeal: 'Pathos · Intergenerational Legacy',
        bestFor: 'students',
        secondaryFor: 'townhall',
        feedbackHit: 'Inspires next-generation fellows with long-horizon civic stewardship.',
        feedbackMiss: 'Delegates threatening a walkout demand immediate proportional protections.',
      },
    ],
    evidences: [
      {
        id: 'cc_ev_parity',
        title: 'County-by-County Parity Chart',
        excerpt:
          'Show the proportional drought-tier index proving upstream farms and downstream metros share identical 12% efficiency credits.',
        appeal: 'Proof · Equal Sacrifice',
        bestFor: 'townhall',
        feedbackHit: 'Neutralizes walkout fears by proving no region carries an unfair burden.',
        feedbackMiss: 'Lawmakers still ask how compliance is enforced if a county misses targets.',
      },
      {
        id: 'cc_ev_gauge',
        title: 'Independent Telemetry & Compact Law',
        excerpt:
          'Cite the 1942 interstate river precedent and automated solar flow-gauges audited jointly by three neutral hydrology courts.',
        appeal: 'Proof · Legal & Technical Audit',
        bestFor: 'lawmakers',
        feedbackHit: 'Locks in legislative confidence with precedent and tamper-proof metering.',
        feedbackMiss: 'Too legalistic for residents looking for everyday fairness.',
      },
      {
        id: 'cc_ev_aquifer',
        title: '50-Year Aquifer Recharge Forecast',
        excerpt:
          'Present the basin-wide recharge curve restoring groundwater tables 18 feet over two decades through joint wetland restoration.',
        appeal: 'Proof · Ecological Horizon',
        bestFor: 'students',
        feedbackHit: 'Shows fellows a scientifically grounded path to long-term river recovery.',
        feedbackMiss: 'Immediate county delegates still question short-term enforcement parity.',
      },
    ],
    disruption: {
      kind: 'rival_challenger',
      headline: 'RIVAL CHALLENGER: VICTOR KRELL',
      source: 'FLOOR AMENDMENT ALERT',
      detail:
        'Veteran negotiator Victor Krell just rallied Skeptical Lawmakers behind a motion to table the vote over enforcement doubts—recalibrate for Lawmakers before delivering!',
      forcedAudience: 'lawmakers',
      timeLimitSec: 18,
    },
    hecklerQuotes: {
      townhall: '"Why should our county cut first while downstream cities waste water?!"',
      lawmakers: '"Without binding arbitration and gauge audits, this treaty is ink on sand!"',
      students: '"Think fifty years ahead—what about aquifer recharge?!"',
      dockworkers: '"Make it fair!"',
    },
    editorialCritiques: {
      townhall: 'RIVERGATE TIMES: "Rapporteur Fails to Calm Upstream-Downstream Divide"',
      lawmakers: 'COMPACT JOURNAL: "Keynote Leaves Crucial Enforcement Questions Unanswered"',
      students: 'NEXT-GEN CIVICS: "Speech Misses Long-Horizon Watershed Stewardship"',
      dockworkers: 'WIRE: "Off Target"',
    },
    ovationQuote:
      'THE CENTENNIAL RECORD: "Historic statesmanship—every delegation stood as the Fifty-Year Accord passed into civic law."',
  },
];
