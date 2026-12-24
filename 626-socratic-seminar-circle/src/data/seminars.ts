import type { MoveCategory, PeerId, PeerProfile, SeminarTopic } from '../types';

export const PEERS: Record<PeerId, PeerProfile> = {
  maya: {
    id: 'maya',
    name: 'Maya',
    role: 'Close Reader',
    accentColor: '#a84149',
    spritePath: 'assets/sprites/peer_maya.png',
    seatAngleDeg: -148,
  },
  devon: {
    id: 'devon',
    name: 'Devon',
    role: 'Civic Debater',
    accentColor: '#36785f',
    spritePath: 'assets/sprites/peer_devon.png',
    seatAngleDeg: -32,
  },
  priya: {
    id: 'priya',
    name: 'Priya',
    role: 'Ethics Analyst',
    accentColor: '#c98e2c',
    spritePath: 'assets/sprites/peer_priya.png',
    seatAngleDeg: 18,
  },
  leo: {
    id: 'leo',
    name: 'Leo',
    role: 'Historical Skeptic',
    accentColor: '#3f638d',
    spritePath: 'assets/sprites/peer_leo.png',
    seatAngleDeg: 162,
  },
  hana: {
    id: 'hana',
    name: 'Hana',
    role: 'Text Synthesizer',
    accentColor: '#2d827e',
    spritePath: 'assets/sprites/peer_hana.png',
    seatAngleDeg: -90,
  },
};

export const PEER_ORDER: PeerId[] = ['hana', 'devon', 'priya', 'leo', 'maya'];

export const MOVE_COLORS: Record<MoveCategory, string> = {
  clarify: '#f2c76e',
  evidence: '#6fd4a8',
  assumption: '#f08b78',
  connect: '#6bc5e8',
  nudge: '#d19cf2',
  curveball: '#df8ef7',
  closed: '#8a7e72',
};

export const SEMINAR_TOPICS: SeminarTopic[] = [
  {
    id: 'algorithmic-commons',
    badge: 'Seminar I',
    title: 'The Algorithmic Commons',
    textATitle: 'Text A: Civic Charter on Automated Decisions',
    textBTitle: 'Text B: Essay on Human Judgment & Mercy',
    conclusionTitle: 'Accountable Speed Requires Human Recourse',
    conclusionSummary:
      'Your circle moved beyond a binary "tech vs. human" debate to uncover a deeper civic principle: automated systems can widen consistency only when paired with transparent evidence, contested assumptions, and a human right to mercy and appeal.',
    turns: [
      {
        id: 'ac-1',
        speakerId: 'devon',
        claimQuality: 'superficial',
        claimText:
          '"Honestly, automated grading and city triage are just better. Computers don\'t get tired or biased, so we should let them run everything."',
        options: [
          {
            id: 'ac-1-curveball',
            category: 'curveball',
            label: 'Curveball Dilemma',
            prompt:
              'What if a faultless algorithm denies emergency housing to a family because their crisis doesn\'t fit any historical data category?',
            depthDelta: 30,
            isBreakthrough: true,
            isSpecial: true,
            responderId: 'priya',
            peerResponse:
              '"That stops me—if an algorithm only recognizes past patterns, then unprecedented human need becomes invisible. Consistency without context can still be unjust."',
            facilitatorFeedback:
              'High-leverage dilemma! You broke a flat binary claim open with an ethical edge case.',
            transcriptInsight:
              'Priya reframed efficiency: algorithms replicate historical categories, risking invisibility for unprecedented human need.',
          },
          {
            id: 'ac-1-evidence',
            category: 'evidence',
            label: 'Ask for Evidence',
            prompt:
              'Which section of Text A actually proves that automated rules eliminate bias rather than hiding it inside training data?',
            depthDelta: 24,
            isBreakthrough: true,
            responderId: 'maya',
            peerResponse:
              '"Looking closely at Section 4 of Text A, it only claims speed and uniform scoring—it actually warns that skewed inputs produce skewed outputs."',
            facilitatorFeedback:
              'Strong textual grounding! Asking for evidence exposed the gap between Devon\'s claim and Text A.',
            transcriptInsight:
              'Maya cited Text A §4 to distinguish uniform scoring from true neutrality when input data is skewed.',
          },
          {
            id: 'ac-1-clarify',
            category: 'clarify',
            label: 'Clarify',
            prompt:
              'When you say "better," do you mean faster throughput, fewer human errors, or fairer outcomes for edge cases?',
            depthDelta: 20,
            isBreakthrough: false,
            responderId: 'devon',
            peerResponse:
              '"Fair point—I mostly meant faster and more predictable. I hadn\'t separated predictability from fairness yet."',
            facilitatorFeedback:
              'Helpful clarification! Separating "predictable" from "fair" sets up deeper analysis.',
          },
          {
            id: 'ac-1-closed',
            category: 'closed',
            label: 'Closed Question',
            prompt:
              'Wait, don\'t you think computers make mistakes too, yes or no?',
            depthDelta: 4,
            isBreakthrough: false,
            responderId: 'devon',
            peerResponse:
              '"I mean, sure, sometimes. Everything makes mistakes."',
            facilitatorFeedback:
              'Dead-end yes/no question: it cornered Devon into a one-word concession instead of opening peer inquiry.',
          },
        ],
      },
      {
        id: 'ac-2',
        speakerId: 'maya',
        claimQuality: 'emerging',
        claimText:
          '"Text A argues that public trust rises when citizens can inspect the exact rubric used to judge them—even if a machine applies it."',
        options: [
          {
            id: 'ac-2-assumption',
            category: 'assumption',
            label: 'Probe Assumption',
            prompt:
              'What hidden assumption is Text A making about whether ordinary citizens can actually read or contest a complex rubric?',
            depthDelta: 28,
            isBreakthrough: true,
            responderId: 'leo',
            peerResponse:
              '"It assumes transparency equals power! Publishing 400 lines of weighted criteria doesn\'t help a resident who lacks legal time or technical literacy to challenge it."',
            facilitatorFeedback:
              'Breakthrough probe! You surfaced the hidden premise equating visibility with real agency.',
            transcriptInsight:
              'Leo challenged Text A\'s premise: publishing a rubric only builds trust if citizens have the capacity to contest it.',
          },
          {
            id: 'ac-2-connect',
            category: 'connect',
            label: 'Connect to Text B',
            prompt:
              'How would the author of Text B respond to the idea that a transparent rubric is enough to earn public trust?',
            depthDelta: 24,
            isBreakthrough: true,
            responderId: 'hana',
            peerResponse:
              '"Text B insists trust comes from being heard, not just scored—a rubric explains a rule, whereas mercy listens to the story behind the exception."',
            facilitatorFeedback:
              'Rich cross-text synthesis! Hana bridged Text A\'s procedural clarity with Text B\'s human dignity.',
            transcriptInsight:
              'Hana contrasted Text A\'s procedural transparency with Text B\'s argument that legitimacy requires being heard.',
          },
          {
            id: 'ac-2-clarify',
            category: 'clarify',
            label: 'Clarify',
            prompt:
              'Could you define what counts as an "inspectable" rubric versus a black-box score in Text A?',
            depthDelta: 18,
            isBreakthrough: false,
            responderId: 'maya',
            peerResponse:
              '"Text A means weights and thresholds are printed in plain language—not hidden inside proprietary code."',
            facilitatorFeedback:
              'Clear distinction! Pinning down key terms keeps the seminar rigorous.',
          },
          {
            id: 'ac-2-closed',
            category: 'closed',
            label: 'Closed Question',
            prompt:
              'So do we all agree that Text A is basically right about transparency?',
            depthDelta: 4,
            isBreakthrough: false,
            responderId: 'maya',
            peerResponse:
              '"Yeah, I guess transparency is mostly good."',
            facilitatorFeedback:
              'Leading consensus question: asking "do we all agree" shuts down productive disagreement.',
          },
        ],
      },
      {
        id: 'ac-3',
        speakerId: 'leo',
        claimQuality: 'superficial',
        claimText:
          '"Then we should just ban automated systems in civic life altogether. People got along fine with human committees for centuries."',
        options: [
          {
            id: 'ac-3-nudge',
            category: 'nudge',
            label: 'Gentle Nudge',
            prompt:
              'Leo, you\'re pointing to something vital about human accountability—what might a skeptic say about the biases of those past human committees?',
            depthDelta: 28,
            isBreakthrough: true,
            isSpecial: true,
            responderId: 'leo',
            peerResponse:
              '"Okay, fair—historical committees routinely excluded outsiders behind closed doors. Romanticizing the past ignores why reformers wanted standard rules in the first place."',
            facilitatorFeedback:
              'Masterful gentle nudge! You affirmed Leo\'s core value while prompting self-revision.',
            transcriptInsight:
              'Leo revised his absolutism: human committees also harbored opaque bias, explaining why standardized rules emerged.',
          },
          {
            id: 'ac-3-evidence',
            category: 'evidence',
            label: 'Ask for Evidence',
            prompt:
              'What historical or textual evidence from Text B shows human committees actually delivered fairer outcomes without oversight?',
            depthDelta: 24,
            isBreakthrough: true,
            responderId: 'priya',
            peerResponse:
              '"Text B actually concedes that unguided discretion breeds favoritism—it never argues for removing standards, only for keeping an appeals door open."',
            facilitatorFeedback:
              'Sharp evidence check! Priya showed Text B is far more nuanced than an all-out ban.',
            transcriptInsight:
              'Priya noted Text B rejects unchecked human discretion too, advocating standards paired with an appeals door.',
          },
          {
            id: 'ac-3-connect',
            category: 'connect',
            label: 'Connect to Text B',
            prompt:
              'If we combine Text A\'s guardrails with Text B\'s mercy, what hybrid civic process could we design?',
            depthDelta: 22,
            isBreakthrough: false,
            responderId: 'hana',
            peerResponse:
              '"Maybe software flags routine approvals rapidly, while any denial automatically goes to a human review panel with the applicant\'s context."',
            facilitatorFeedback:
              'Constructive synthesis! Hana began sketching a real-world hybrid institution.',
          },
          {
            id: 'ac-3-closed',
            category: 'closed',
            label: 'Closed Question',
            prompt:
              'Would you really want to wait six months for a paper form?',
            depthDelta: 4,
            isBreakthrough: false,
            responderId: 'leo',
            peerResponse:
              '"No, obviously nobody wants to wait."',
            facilitatorFeedback:
              'Rhetorical closed question: it scores a quick point but halts deeper reasoning.',
          },
        ],
      },
      {
        id: 'ac-4',
        speakerId: 'priya',
        claimQuality: 'nuanced',
        claimText:
          '"Maybe the real divide isn\'t human versus machine, but reversible versus irreversible decisions—where the stakes demand a listening ear."',
        options: [
          {
            id: 'ac-4-connect',
            category: 'connect',
            label: 'Connect to Text B',
            prompt:
              'How does Priya\'s "reversibility" threshold reconcile Text A\'s call for scale with Text B\'s call for moral witness?',
            depthDelta: 30,
            isBreakthrough: true,
            responderId: 'hana',
            peerResponse:
              '"It resolves their tension! Low-stakes, reversible tasks can scale through Text A\'s audits, while high-stakes, life-altering rulings require Text B\'s human deliberation and appeal."',
            facilitatorFeedback:
              'Capstone synthesis! The circle unified both texts around a clear ethical threshold.',
            transcriptInsight:
              'Hana synthesized both texts: scale reversible routines via transparent audits, reserve human deliberation for irreversible stakes.',
          },
          {
            id: 'ac-4-assumption',
            category: 'assumption',
            label: 'Probe Assumption',
            prompt:
              'Counterfactual: even in "small" reversible decisions, what happens if thousands of minor automated errors compound on the same neighborhood?',
            depthDelta: 28,
            isBreakthrough: true,
            responderId: 'devon',
            peerResponse:
              '"Whoa—cumulative small errors stop feeling reversible when they hit the same community every week. That means we need collective audits, not just individual appeals."',
            facilitatorFeedback:
              'Brilliant counterfactual! Devon elevated the insight from individual cases to systemic impact.',
            transcriptInsight:
              'Devon added systemic awareness: small "reversible" errors compound unfairly unless monitored by community-level audits.',
          },
          {
            id: 'ac-4-clarify',
            category: 'clarify',
            label: 'Clarify',
            prompt:
              'Who gets to decide which civic decisions count as "irreversible" enough to require a human panel?',
            depthDelta: 22,
            isBreakthrough: false,
            responderId: 'maya',
            peerResponse:
              '"Affected residents should co-write that threshold—otherwise the agency seeking speed will define almost everything as low-stakes."',
            facilitatorFeedback:
              'Incisive clarifying question! Maya surfaced the question of democratic governance.',
          },
          {
            id: 'ac-4-closed',
            category: 'closed',
            label: 'Closed Question',
            prompt:
              'Is reversibility a good criterion to wrap up with?',
            depthDelta: 5,
            isBreakthrough: false,
            responderId: 'priya',
            peerResponse:
              '"Yes, I think it works."',
            facilitatorFeedback:
              'Closed wrap-up: instead of asking yes/no, invite peers to test or synthesize the principle.',
          },
        ],
      },
      {
        id: 'ac-5',
        speakerId: 'hana',
        claimQuality: 'nuanced',
        claimText:
          '"So a trustworthy civic system needs three legs: open criteria from Text A, human appeal from Text B, and public audits for hidden patterns."',
        options: [
          {
            id: 'ac-5-assumption',
            category: 'assumption',
            label: 'Probe Assumption',
            prompt:
              'What institutional incentive would actually keep those public audits independent ten years after the charter is signed?',
            depthDelta: 28,
            isBreakthrough: true,
            responderId: 'maya',
            peerResponse:
              '"Rotating citizen review boards with real veto power—otherwise audits become ceremonial paperwork."',
            facilitatorFeedback:
              'Deep institutional probe! The circle anchored ideals in durable civic design.',
            transcriptInsight:
              'Maya proposed rotating citizen review boards with veto power so public audits stay independent over time.',
          },
          {
            id: 'ac-5-evidence',
            category: 'evidence',
            label: 'Ask for Evidence',
            prompt:
              'Which line across Text A or Text B best anchors this three-part framework for our closing consensus?',
            depthDelta: 24,
            isBreakthrough: true,
            responderId: 'priya',
            peerResponse:
              '"Text B\'s closing line—\'efficiency serves justice only when justice can still interrupt it\'—captures our whole table\'s conclusion."',
            facilitatorFeedback:
              'Text-anchored synthesis! Priya crowned the seminar with resonant evidence.',
            transcriptInsight:
              'Priya anchored the seminar\'s synthesis in Text B: efficiency serves justice only when justice can still interrupt it.',
          },
          {
            id: 'ac-5-clarify',
            category: 'clarify',
            label: 'Clarify',
            prompt:
              'How would we explain this three-leg standard in one sentence to a city council member?',
            depthDelta: 20,
            isBreakthrough: false,
            responderId: 'devon',
            peerResponse:
              '"Automate for consistency, audit for disparate impact, and always preserve a human door for mercy."',
            facilitatorFeedback:
              'Crisp distillation! Clear civic language makes seminar insight actionable.',
          },
          {
            id: 'ac-5-closed',
            category: 'closed',
            label: 'Closed Question',
            prompt:
              'Does everyone feel finished with this topic now?',
            depthDelta: 5,
            isBreakthrough: false,
            responderId: 'hana',
            peerResponse:
              '"Sure, we covered a lot."',
            facilitatorFeedback:
              'Closed check-in: even at the finish line, open prompts yield stronger synthesis.',
          },
        ],
      },
    ],
  },
  {
    id: 'memory-historical-truth',
    badge: 'Seminar II',
    title: 'Memory & Historical Truth',
    textATitle: 'Text A: Official Archival Chronicle',
    textBTitle: 'Text B: Oral Histories from the Margin',
    conclusionTitle: 'Truth Emerges in the Dialogue Between Archives',
    conclusionSummary:
      'Your roundtable discovered that official records and lived oral testimony are not rivals to cancel each other out, but complementary lenses whose friction reveals who held the pen—and whose voices must be restored.',
    turns: [
      {
        id: 'mh-1',
        speakerId: 'leo',
        claimQuality: 'superficial',
        claimText:
          '"Official archives are written at the time with dates and signatures. Oral histories are just personal memories, so historians should stick to Text A."',
        options: [
          {
            id: 'mh-1-curveball',
            category: 'curveball',
            label: 'Curveball Dilemma',
            prompt:
              'If a town\'s official ledger deliberately omitted displaced laborers from its census, would "sticking to Text A" record history or erase it?',
            depthDelta: 30,
            isBreakthrough: true,
            isSpecial: true,
            responderId: 'maya',
            peerResponse:
              '"Exactly—a timestamped document can be factually precise about what it counts while still being profoundly deceptive about who it leaves out."',
            facilitatorFeedback:
              'Electrifying counterfactual! Maya exposed the difference between precision and completeness.',
            transcriptInsight:
              'Maya distinguished precision from completeness: an official ledger can be accurate on its own terms while erasing excluded people.',
          },
          {
            id: 'mh-1-assumption',
            category: 'assumption',
            label: 'Probe Assumption',
            prompt:
              'What assumption are we making when we treat official scribes as neutral observers rather than people with political stakes?',
            depthDelta: 26,
            isBreakthrough: true,
            responderId: 'priya',
            peerResponse:
              '"We\'re assuming institutional ink is unbiased! Text A\'s authors worked for the governor—their silence on protests is itself a political choice."',
            facilitatorFeedback:
              'Sharp assumption probe! Priya spotlighted authorship and power inside Text A.',
            transcriptInsight:
              'Priya uncovered Text A\'s institutional bias: official silences on public dissent reflect the scribe\'s political allegiance.',
          },
          {
            id: 'mh-1-clarify',
            category: 'clarify',
            label: 'Clarify',
            prompt:
              'Are you saying oral histories lack factual dates, or that they tell us a different kind of historical truth?',
            depthDelta: 20,
            isBreakthrough: false,
            responderId: 'leo',
            peerResponse:
              '"I meant dates and numbers can drift over decades—though I admit oral accounts capture lived feelings archives skip."',
            facilitatorFeedback:
              'Thoughtful clarification! You helped Leo nuance his opening stance.',
          },
          {
            id: 'mh-1-closed',
            category: 'closed',
            label: 'Closed Question',
            prompt:
              'Don\'t you think oral histories are important too?',
            depthDelta: 4,
            isBreakthrough: false,
            responderId: 'leo',
            peerResponse:
              '"I guess they can be interesting, yeah."',
            facilitatorFeedback:
              'Yes/no nudge: it nudged politeness without challenging the underlying standard of evidence.',
          },
        ],
      },
      {
        id: 'mh-2',
        speakerId: 'hana',
        claimQuality: 'emerging',
        claimText:
          '"In Text B, three elders remember the harbor strike differently in small details, yet all three describe the exact same turning point in solidarity."',
        options: [
          {
            id: 'mh-2-evidence',
            category: 'evidence',
            label: 'Ask for Evidence',
            prompt:
              'How can historians corroborate that shared turning point in Text B using indirect clues—like shipping delays—hidden inside Text A?',
            depthDelta: 28,
            isBreakthrough: true,
            responderId: 'devon',
            peerResponse:
              '"Look at Text A\'s dock ledger for October! It never says the word \'strike,\' yet cargo dropped 70% that week—Text A accidentally confirms Text B!"',
            facilitatorFeedback:
              'Detective-level evidence move! Devon cross-examined both texts like a true historian.',
            transcriptInsight:
              'Devon cross-referenced Text A\'s unexplained 70% cargo drop to corroborate Text B\'s oral accounts of the harbor strike.',
          },
          {
            id: 'mh-2-clarify',
            category: 'clarify',
            label: 'Clarify',
            prompt:
              'Why might differing minor details across three witnesses actually strengthen—rather than weaken—credibility?',
            depthDelta: 22,
            isBreakthrough: false,
            responderId: 'hana',
            peerResponse:
              '"Because it shows their stories weren\'t rehearsed from a single script; they lived the same event from three corners of the dock."',
            facilitatorFeedback:
              'Great historiographical clarification! Hana articulated independent witness value.',
          },
          {
            id: 'mh-2-connect',
            category: 'connect',
            label: 'Connect to Text B',
            prompt:
              'What does Text B\'s framing suggest about how memory shapes a community\'s identity long after an event ends?',
            depthDelta: 22,
            isBreakthrough: true,
            responderId: 'maya',
            peerResponse:
              '"Text B shows memory isn\'t just a dusty file—it\'s how a community decides what courage looks like for the next generation."',
            facilitatorFeedback:
              'Resonant literary connection! Maya linked testimony to civic identity.',
            transcriptInsight:
              'Maya observed that Text B treats communal memory as an active moral compass, not merely a static record.',
          },
          {
            id: 'mh-2-closed',
            category: 'closed',
            label: 'Closed Question',
            prompt:
              'So were the elders telling the truth then?',
            depthDelta: 4,
            isBreakthrough: false,
            responderId: 'hana',
            peerResponse:
              '"Yes, from their perspective they were."',
            facilitatorFeedback:
              'Binary question: asking "true or false" flattens how historians triangulate sources.',
          },
        ],
      },
      {
        id: 'mh-3',
        speakerId: 'devon',
        claimQuality: 'superficial',
        claimText:
          '"Well, if Text A left people out, maybe we should just replace the old city monument with a plaque from Text B and move on."',
        options: [
          {
            id: 'mh-3-nudge',
            category: 'nudge',
            label: 'Gentle Nudge',
            prompt:
              'Devon, you want the city to tell a truer story—what might we lose if we erase the old monument entirely instead of putting both histories in visible dialogue?',
            depthDelta: 28,
            isBreakthrough: true,
            isSpecial: true,
            responderId: 'priya',
            peerResponse:
              '"Putting them in dialogue teaches future visitors *how* history was once curated—you see both the myth that was built and the truth that challenged it."',
            facilitatorFeedback:
              'Thoughtful gentle nudge! You turned a quick fix into a rich ethical inquiry on public memory.',
            transcriptInsight:
              'Priya argued that placing counter-narratives in dialogue with older monuments teaches citizens how history is curated.',
          },
          {
            id: 'mh-3-assumption',
            category: 'assumption',
            label: 'Probe Assumption',
            prompt:
              'What assumption are we making about who holds the authority today to decide which single story replaces the last one?',
            depthDelta: 26,
            isBreakthrough: true,
            responderId: 'leo',
            peerResponse:
              '"Every era thinks *its* summary is final. Designing space for multiple primary voices keeps public memory humble and open to new archives."',
            facilitatorFeedback:
              'Profound assumption probe! Leo connected past curation to present responsibility.',
            transcriptInsight:
              'Leo warned against assuming any single era holds the final word, advocating multi-voice public archives.',
          },
          {
            id: 'mh-3-evidence',
            category: 'evidence',
            label: 'Ask for Evidence',
            prompt:
              'Does Text B itself ask to erase Text A, or does it ask to be read alongside it?',
            depthDelta: 20,
            isBreakthrough: false,
            responderId: 'maya',
            peerResponse:
              '"In the preface, Text B literally quotes Text A\'s dates so readers can see the silence right next to the testimony."',
            facilitatorFeedback:
              'Close textual reading! Maya proved the two texts belong side by side.',
          },
          {
            id: 'mh-3-closed',
            category: 'closed',
            label: 'Closed Question',
            prompt:
              'Should cities tear down old monuments, yes or no?',
            depthDelta: 4,
            isBreakthrough: false,
            responderId: 'devon',
            peerResponse:
              '"I mean, it depends on the monument."',
            facilitatorFeedback:
              'Polarizing yes/no prompt: it simplifies a nuanced civic debate into a coin flip.',
          },
        ],
      },
      {
        id: 'mh-4',
        speakerId: 'priya',
        claimQuality: 'nuanced',
        claimText:
          '"When we read Text A\'s gaps against Text B\'s voices, the friction between them becomes a primary source of its own."',
        options: [
          {
            id: 'mh-4-connect',
            category: 'connect',
            label: 'Connect to Text B',
            prompt:
              'How does treating "friction as evidence" change the way we read news and official reports in our own time?',
            depthDelta: 30,
            isBreakthrough: true,
            responderId: 'hana',
            peerResponse:
              '"It trains us to ask two questions simultaneously: what do the numbers document, and whose lived experience isn\'t yet in the spreadsheet?"',
            facilitatorFeedback:
              'Transfer-level synthesis! Hana connected historical method directly to modern civic literacy.',
            transcriptInsight:
              'Hana bridged the seminar to present literacy: always read official data alongside the lived experiences outside the spreadsheet.',
          },
          {
            id: 'mh-4-clarify',
            category: 'clarify',
            label: 'Clarify',
            prompt:
              'How do we tell the difference between productive friction between sources and outright misinformation?',
            depthDelta: 26,
            isBreakthrough: true,
            responderId: 'leo',
            peerResponse:
              '"By triangulation—checking material traces, independent witnesses, and motives. Productive friction has verifiable anchors on both sides."',
            facilitatorFeedback:
              'Rigorous clarification! Leo articulated clear scholarly guardrails.',
            transcriptInsight:
              'Leo defined scholarly rigor: productive friction is anchored by independent witnesses and material traces, unlike fabrication.',
          },
          {
            id: 'mh-4-evidence',
            category: 'evidence',
            label: 'Ask for Evidence',
            prompt:
              'Which moment in our discussion today best exemplifies two texts illuminating each other?',
            depthDelta: 22,
            isBreakthrough: false,
            responderId: 'devon',
            peerResponse:
              '"When Text A\'s silent cargo drop confirmed Text B\'s harbor strike—neither text told the whole truth alone."',
            facilitatorFeedback:
              'Great meta-reflection! Devon anchored the group\'s shared breakthrough.',
          },
          {
            id: 'mh-4-closed',
            category: 'closed',
            label: 'Closed Question',
            prompt:
              'Isn\'t that a neat way to put it?',
            depthDelta: 5,
            isBreakthrough: false,
            responderId: 'priya',
            peerResponse:
              '"Thanks, yeah."',
            facilitatorFeedback:
              'Compliment without inquiry: praise is warm, but pairing it with a probing question deepens the circle.',
          },
        ],
      },
    ],
  },
  {
    id: 'price-of-innovation',
    badge: 'Seminar III',
    title: 'The Price of Innovation',
    textATitle: 'Text A: Manifesto of Rapid Progress',
    textBTitle: 'Text B: Precautionary Ecology Treatise',
    conclusionTitle: 'Bold Invention Owes Stewardship to the Vulnerable',
    conclusionSummary:
      'Your seminar reframed innovation from "fast vs. slow" into a question of distributive ethics: breakthroughs earn legitimacy when the people who bear the ecological or social risk hold real voice in shaping the rollout.',
    turns: [
      {
        id: 'pi-1',
        speakerId: 'devon',
        claimQuality: 'superficial',
        claimText:
          '"Text A is right—every major breakthrough had risks. If we wait until everything is 100% safe, humanity will never solve big problems."',
        options: [
          {
            id: 'pi-1-assumption',
            category: 'assumption',
            label: 'Probe Assumption',
            prompt:
              'Who usually reaps the rewards of rapid breakthroughs in Text A, and who ends up absorbing the unmeasured risks?',
            depthDelta: 30,
            isBreakthrough: true,
            responderId: 'priya',
            peerResponse:
              '"That\'s the missing ledger! Investors and early adopters capture the upside, while downstream communities often absorb the waste or displacement."',
            facilitatorFeedback:
              'Incisive ethical probe! Priya shifted the debate from "risk vs. safety" to *who* bears the risk.',
            transcriptInsight:
              'Priya exposed the asymmetry of progress: innovators capture upside while downstream communities often shoulder unpriced risks.',
          },
          {
            id: 'pi-1-curveball',
            category: 'curveball',
            label: 'Curveball Dilemma',
            prompt:
              'Suppose a new geo-engineering tech cools a drought-stricken region fast, but might unpredictably disrupt monsoon rain for a neighboring nation—do you deploy?',
            depthDelta: 28,
            isBreakthrough: true,
            isSpecial: true,
            responderId: 'hana',
            peerResponse:
              '"That shows why speed alone can\'t decide—if one nation\'s cure gambles with another\'s food supply, consent has to be shared across borders."',
            facilitatorFeedback:
              'Compelling ethical dilemma! Hana surfaced cross-border consent and governance.',
            transcriptInsight:
              'Hana argued that technologies with transboundary side effects require shared consent from every affected community.',
          },
          {
            id: 'pi-1-clarify',
            category: 'clarify',
            label: 'Clarify',
            prompt:
              'Does Text B actually demand "100% certainty," or is it proposing a different standard for reversible experiments?',
            depthDelta: 20,
            isBreakthrough: false,
            responderId: 'maya',
            peerResponse:
              '"Text B never says zero risk—it specifically allows small, reversible pilots while pausing irreversible planetary-scale rollouts."',
            facilitatorFeedback:
              'Valuable text check! Clarifying Text B removed a strawman argument.',
          },
          {
            id: 'pi-1-closed',
            category: 'closed',
            label: 'Closed Question',
            prompt:
              'So are you saying safety doesn\'t matter at all?',
            depthDelta: 4,
            isBreakthrough: false,
            responderId: 'devon',
            peerResponse:
              '"No, obviously safety matters."',
            facilitatorFeedback:
              'Strawman yes/no question: it put Devon on the defensive instead of deepening analysis.',
          },
        ],
      },
      {
        id: 'pi-2',
        speakerId: 'maya',
        claimQuality: 'emerging',
        claimText:
          '"Text B reminds us that ecosystems don\'t have an \'undo\' button, yet Text A warns that doing nothing during a climate crisis is also a risky choice."',
        options: [
          {
            id: 'pi-2-connect',
            category: 'connect',
            label: 'Connect to Text B',
            prompt:
              'How can Text B\'s precautionary principle account for the real danger of *inaction* that Text A highlights?',
            depthDelta: 28,
            isBreakthrough: true,
            responderId: 'leo',
            peerResponse:
              '"Great tension—precaution shouldn\'t mean paralysis! It means comparing the risk of acting *and* the risk of waiting, then favoring modular solutions we can course-correct."',
            facilitatorFeedback:
              'Nuanced synthesis! Leo reframed precaution as adaptive stewardship rather than stasis.',
            transcriptInsight:
              'Leo reframed precaution as adaptive stewardship: weigh the risks of inaction too, and prioritize modular, course-correctable steps.',
          },
          {
            id: 'pi-2-evidence',
            category: 'evidence',
            label: 'Ask for Evidence',
            prompt:
              'What concrete example in Text A or Text B illustrates a time when moving too slowly caused as much harm as moving too fast?',
            depthDelta: 24,
            isBreakthrough: true,
            responderId: 'devon',
            peerResponse:
              '"Text A cites delayed clean-grid transitions—waiting for a \'perfect\' battery kept coal plants running an extra decade. Stalling has a hidden toll too."',
            facilitatorFeedback:
              'Strong textual evidence! Devon grounded the cost of delay in Text A.',
            transcriptInsight:
              'Devon cited Text A\'s grid transition example to show that waiting for perfection carries measurable ecological harm.',
          },
          {
            id: 'pi-2-clarify',
            category: 'clarify',
            label: 'Clarify',
            prompt:
              'What distinguishes a "reversible pilot" from an irreversible deployment in practice?',
            depthDelta: 20,
            isBreakthrough: false,
            responderId: 'priya',
            peerResponse:
              '"Containment and exit triggers—knowing in advance what red line forces a pause before damage spreads."',
            facilitatorFeedback:
              'Sharp operational definition! Clear criteria turn theory into practice.',
          },
          {
            id: 'pi-2-closed',
            category: 'closed',
            label: 'Closed Question',
            prompt:
              'Which text do you like better, Text A or Text B?',
            depthDelta: 4,
            isBreakthrough: false,
            responderId: 'maya',
            peerResponse:
              '"Probably Text B, a little more."',
            facilitatorFeedback:
              'Preference poll: asking "which do you like" avoids synthesizing the tension between both texts.',
          },
        ],
      },
      {
        id: 'pi-3',
        speakerId: 'leo',
        claimQuality: 'superficial',
        claimText:
          '"Then scientists should just run the math on risks and benefits and decide for everyone—politics only slows smart people down."',
        options: [
          {
            id: 'pi-3-nudge',
            category: 'nudge',
            label: 'Gentle Nudge',
            prompt:
              'Leo, you\'re valuing expertise—yet when two options have different trade-offs, can math alone tell a community which values matter most?',
            depthDelta: 30,
            isBreakthrough: true,
            isSpecial: true,
            responderId: 'leo',
            peerResponse:
              '"Whoa—no, math can estimate probabilities, not decide whether a river\'s sacred heritage outweighs cheaper power. Experts inform the choice; citizens make the value judgment."',
            facilitatorFeedback:
              'Breakthrough nudge! Leo drew a crystal-clear boundary between technical data and democratic values.',
            transcriptInsight:
              'Leo distinguished expertise from authority: science maps probabilities, while communities must weigh competing moral values.',
          },
          {
            id: 'pi-3-assumption',
            category: 'assumption',
            label: 'Probe Assumption',
            prompt:
              'What hidden assumption lies behind treating "the math" as value-free when choosing which outcomes even get measured?',
            depthDelta: 26,
            isBreakthrough: true,
            responderId: 'maya',
            peerResponse:
              '"Choosing GDP over biodiversity as your main metric is already a political decision disguised as arithmetic!"',
            facilitatorFeedback:
              'Incisive probe! Maya showed that metric selection is itself an ethical act.',
            transcriptInsight:
              'Maya argued that choosing which outcomes to measure—such as output versus biodiversity—is an ethical choice, not pure math.',
          },
          {
            id: 'pi-3-connect',
            category: 'connect',
            label: 'Connect to Text B',
            prompt:
              'How does Text B define the relationship between scientific advisors and local stewards?',
            depthDelta: 22,
            isBreakthrough: false,
            responderId: 'hana',
            peerResponse:
              '"Text B calls it \'co-stewardship\'—lab data paired with local ecological memory."',
            facilitatorFeedback:
              'Accurate textual bridge! Hana brought Text B\'s framework into focus.',
          },
          {
            id: 'pi-3-closed',
            category: 'closed',
            label: 'Closed Question',
            prompt:
              'Wouldn\'t letting only scientists decide be undemocratic?',
            depthDelta: 4,
            isBreakthrough: false,
            responderId: 'leo',
            peerResponse:
              '"Yeah, I suppose it would."',
            facilitatorFeedback:
              'Leading closed question: it nudged a quick agreement instead of letting Leo discover *why*.',
          },
        ],
      },
      {
        id: 'pi-4',
        speakerId: 'hana',
        claimQuality: 'nuanced',
        claimText:
          '"It sounds like responsible innovation needs bold prototypes, clear stop-triggers, and a real seat at the table for the people most exposed to risk."',
        options: [
          {
            id: 'pi-4-connect',
            category: 'connect',
            label: 'Connect to Text B',
            prompt:
              'How does Hana\'s formula unite Text A\'s urgency with Text B\'s ecological humility?',
            depthDelta: 30,
            isBreakthrough: true,
            responderId: 'priya',
            peerResponse:
              '"It keeps Text A\'s courage to act on urgent crises while honoring Text B\'s rule that those who bear the risk hold the brake pedal."',
            facilitatorFeedback:
              'Memorable closing synthesis! The circle forged a shared civic ethic.',
            transcriptInsight:
              'Priya crystallized the round: keep the courage to innovate on urgent crises, while giving those who bear the risk a hand on the brake.',
          },
          {
            id: 'pi-4-evidence',
            category: 'evidence',
            label: 'Ask for Evidence',
            prompt:
              'Which concrete safeguard from either text would you insist on writing into law first?',
            depthDelta: 26,
            isBreakthrough: true,
            responderId: 'devon',
            peerResponse:
              '"Pre-agreed pause triggers from Text B—if independent monitors see harm cross a line, deployment pauses automatically instead of waiting on lawsuits."',
            facilitatorFeedback:
              'Grounded, actionable evidence! Devon turned seminar theory into concrete policy.',
            transcriptInsight:
              'Devon championed automatic pause triggers from Text B so safety halts don\'t wait years for court battles.',
          },
          {
            id: 'pi-4-clarify',
            category: 'clarify',
            label: 'Clarify',
            prompt:
              'How do we make sure "a seat at the table" means real influence rather than a token listening session?',
            depthDelta: 22,
            isBreakthrough: false,
            responderId: 'maya',
            peerResponse:
              '"Shared funding and binding consent on pilot milestones—not just a comment box after the ink dries."',
            facilitatorFeedback:
              'Sharp clarifying follow-up! Maya prevented vague language from slipping by.',
          },
          {
            id: 'pi-4-closed',
            category: 'closed',
            label: 'Closed Question',
            prompt:
              'Are we all on the same page with Hana\'s summary?',
            depthDelta: 5,
            isBreakthrough: false,
            responderId: 'hana',
            peerResponse:
              '"Looks like it!"',
            facilitatorFeedback:
              'Closed check: asking peers to test or ground the summary yields a richer ending.',
          },
        ],
      },
    ],
  },
];
