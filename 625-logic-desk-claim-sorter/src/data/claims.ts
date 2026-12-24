import type { ClaimTemplate, FallacyDef, FallacyId } from '../types';

export const FALLACY_DEFS: FallacyDef[] = [
  {
    id: 'post_hoc',
    key: '1',
    name: 'Post Hoc',
    shortName: 'POST HOC',
    hint: 'Sequence ≠ Cause',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.45)',
  },
  {
    id: 'tu_quoque',
    key: '2',
    name: 'Tu Quoque',
    shortName: 'TU QUOQUE',
    hint: '"You Do It Too"',
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.45)',
  },
  {
    id: 'appeal_ignorance',
    key: '3',
    name: 'Appeal to Ignorance',
    shortName: 'IGNORANCE',
    hint: 'Unproven ≠ True/False',
    color: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.45)',
  },
  {
    id: 'equivocation',
    key: '4',
    name: 'Equivocation',
    shortName: 'EQUIVOCATION',
    hint: 'Shifting Word Meaning',
    color: '#f43f5e',
    glow: 'rgba(244, 63, 94, 0.45)',
  },
  {
    id: 'moving_goalposts',
    key: '5',
    name: 'Moving Goalposts',
    shortName: 'GOALPOSTS',
    hint: 'Raising Proof Standard',
    color: '#fb923c',
    glow: 'rgba(251, 146, 60, 0.45)',
  },
  {
    id: 'survivorship_bias',
    key: '6',
    name: 'Survivorship Bias',
    shortName: 'SURVIVORSHIP',
    hint: 'Missing Failure Data',
    color: '#10b981',
    glow: 'rgba(16, 185, 129, 0.45)',
  },
];

export const FALLACY_MAP: Record<FallacyId, FallacyDef> = Object.fromEntries(
  FALLACY_DEFS.map((d) => [d.id, d])
) as Record<FallacyId, FallacyDef>;

export const CLAIM_BANK: ClaimTemplate[] = [
  // ================= POST HOC (4) =================
  {
    id: 'ph_1',
    mediaType: 'podcast',
    source: 'Civic Pulse Pod',
    headline: 'Bike Lanes & Rainy Commutes',
    claim:
      '"Two weeks after the city painted new bike lanes on Elm Street, downtown café sales dropped 12%. Clearly, bike lanes are driving customers away."',
    fallacy: 'post_hoc',
    explanation: 'Events happening in sequence do not prove the first caused the second.',
    corrections: [
      {
        id: 'ph_1_a',
        text: 'A drop occurring after installation does not prove causation without ruling out weather, pricing, or seasonal shifts.',
        kind: 'correct',
        feedback: 'Clean repair: isolates confounding variables without personal attacks.',
      },
      {
        id: 'ph_1_b',
        text: 'This host clearly hates cyclists and never leaves their car, so nothing they say about transit is credible.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Attack the causal gap, not the host.',
      },
      {
        id: 'ph_1_c',
        text: 'Café revenue always fluctuates, so 12% is too small a number to bother measuring at all.',
        kind: 'weak',
        feedback: 'Weak rebuttal: dismisses the data instead of addressing correlation vs. causation.',
      },
    ],
  },
  {
    id: 'ph_2',
    mediaType: 'chart',
    source: 'Beacon Data Lab',
    headline: 'Smart Meters & Insomnia',
    claim:
      '"Chart Note: Neighbourhood sleep-aid purchases rose 18% the month after smart electric meters were installed, proving meter signals disrupt sleep."',
    fallacy: 'post_hoc',
    explanation: 'Temporal overlap on a chart cannot establish a biological cause.',
    corrections: [
      {
        id: 'ph_2_a',
        text: 'Coinciding timelines only show correlation; a controlled study is needed to test whether meters affect sleep.',
        kind: 'correct',
        feedback: 'Spot-on correction: separates timeline overlap from causal proof.',
      },
      {
        id: 'ph_2_b',
        text: 'Only paranoid technophobes would publish a silly chart blaming utility meters for bad sleep.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Keep the correction focused on causal evidence.',
      },
      {
        id: 'ph_2_c',
        text: 'Smart meters save residents money on their bills, so any sleep issues are worth the tradeoff.',
        kind: 'weak',
        feedback: 'Misses the fallacy: accepts the unproven causal link instead of refuting it.',
      },
    ],
  },
  {
    id: 'ph_3',
    mediaType: 'oped',
    source: 'Harbor Chronicle',
    headline: 'School Start Times & Storms',
    claim:
      '"Ever since the district shifted high school start times 30 minutes later, bus delays doubled—proving the new schedule is an operational disaster."',
    fallacy: 'post_hoc',
    explanation: 'Assumes the schedule change caused delays while ignoring simultaneous factors.',
    corrections: [
      {
        id: 'ph_3_a',
        text: 'Later start times coinciding with more delays does not establish cause until road construction and traffic volume are checked.',
        kind: 'correct',
        feedback: 'Precise repair: points out unexamined confounders calmly.',
      },
      {
        id: 'ph_3_b',
        text: 'The columnist is an out-of-touch boomer who just wants teenagers waking up at dawn.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Repair the logic without mocking the author.',
      },
      {
        id: 'ph_3_c',
        text: 'High school students need more sleep, so bus delays are a minor inconvenience.',
        kind: 'weak',
        feedback: 'Weak repair: changes the subject instead of correcting the causal leap.',
      },
    ],
  },
  {
    id: 'ph_4',
    mediaType: 'podcast',
    source: 'Vitality Signal Cast',
    headline: 'Cold Plunge & Marathon PR',
    claim:
      '"I started taking ice baths every morning in April, and by June I cut four minutes off my 10K time—ice baths directly build running speed."',
    fallacy: 'post_hoc',
    explanation: 'Ignores two months of regular training and other factors that followed.',
    corrections: [
      {
        id: 'ph_4_a',
        text: 'Improving after starting ice baths does not isolate them from months of training, nutrition, or cooler race weather.',
        kind: 'correct',
        feedback: 'Sharp correction: identifies competing explanations for the faster time.',
      },
      {
        id: 'ph_4_b',
        text: 'Fitness podcasters will hype any gimmick just to sell overpriced tubs to gullible fans.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Critique the causal claim, not the speaker’s motives.',
      },
      {
        id: 'ph_4_c',
        text: 'Four minutes is not a big enough improvement to prove anything about running.',
        kind: 'weak',
        feedback: 'Weak rebuttal: the flaw is causal attribution, not effect size.',
      },
    ],
  },

  // ================= TU QUOQUE (4) =================
  {
    id: 'tq_1',
    mediaType: 'podcast',
    source: 'Vanguard Policy Cast',
    headline: 'Transit Emissions Deflection',
    claim:
      '"The regional air board says our freight fleet emits too much soot—yet their own director flew to three conferences this year, so their report is invalid."',
    fallacy: 'tu_quoque',
    explanation: 'A critic’s personal hypocrisy does not make their emissions data false.',
    corrections: [
      {
        id: 'tq_1_a',
        text: 'The director’s travel habits do not alter the accuracy of the freight emissions measurements in the report.',
        kind: 'correct',
        feedback: 'Crisp repair: separates the messenger’s behavior from the evidence.',
      },
      {
        id: 'tq_1_b',
        text: 'Freight executives are greedy polluters who always point fingers whenever they get caught.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Don’t answer a personal deflection with another personal attack.',
      },
      {
        id: 'tq_1_c',
        text: 'Flying to three conferences actually produces less soot than a single freight truck.',
        kind: 'weak',
        feedback: 'Weak repair: debates the distraction instead of naming the irrelevance.',
      },
    ],
  },
  {
    id: 'tq_2',
    mediaType: 'oped',
    source: 'Meridian Daily',
    headline: 'Screen-Time Editorial',
    claim:
      '"Dr. Lin warns that midnight phone scrolling harms teen focus, yet she posts research threads at 11 p.m.—so we can safely ignore her sleep advice."',
    fallacy: 'tu_quoque',
    explanation: 'Failing to follow one’s own advice does not disprove the clinical evidence.',
    corrections: [
      {
        id: 'tq_2_a',
        text: 'Whether a researcher follows her own advice has no bearing on the clinical findings linking late-night screens to poor sleep.',
        kind: 'correct',
        feedback: 'Exact repair: keeps focus on the evidence rather than personal consistency.',
      },
      {
        id: 'tq_2_b',
        text: 'Only a bitter opinion writer with no science degree would stalk a doctor’s posting timestamps.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Address the logical error, not the columnist.',
      },
      {
        id: 'tq_2_c',
        text: 'Maybe Dr. Lin uses a scheduling tool to post at 11 p.m. while she is already asleep.',
        kind: 'weak',
        feedback: 'Misses the core fallacy: even if she scrolled late, the study could still be true.',
      },
    ],
  },
  {
    id: 'tq_3',
    mediaType: 'podcast',
    source: 'Civic Desk Live',
    headline: 'Budget Audit Rebuttal',
    claim:
      '"Councilmember Okafor criticizes our stadium cost overruns, but her parks project went 8% over budget in 2021—so her audit objections are baseless."',
    fallacy: 'tu_quoque',
    explanation: 'Past overruns on another project do not refute current stadium accounting issues.',
    corrections: [
      {
        id: 'tq_3_a',
        text: 'A past overrun on a separate parks project does not refute the specific accounting errors raised in the stadium audit.',
        kind: 'correct',
        feedback: 'Clean correction: evaluates the stadium audit on its own merits.',
      },
      {
        id: 'tq_3_b',
        text: 'Stadium boosters are corrupt insiders who will say anything to hide wasted taxpayer money.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Stay focused on the argument’s structure.',
      },
      {
        id: 'tq_3_c',
        text: 'Parks benefit more residents than stadiums, so an 8% parks overrun is totally acceptable.',
        kind: 'weak',
        feedback: 'Weak repair: justifies the past project instead of rejecting the hypocrisy deflection.',
      },
    ],
  },
  {
    id: 'tq_4',
    mediaType: 'oped',
    source: 'Urban Ledger',
    headline: 'Packaging Waste Op-Ed',
    claim:
      '"Why listen to GreenCo’s warning about single-use plastics when GreenCo itself used foam packaging back in 2016? Their recycling study is worthless."',
    fallacy: 'tu_quoque',
    explanation: 'A company’s past practices do not invalidate its current peer-reviewed data.',
    corrections: [
      {
        id: 'tq_4_a',
        text: 'An organization’s past packaging choices do not determine whether its current recycling data are accurate.',
        kind: 'correct',
        feedback: 'Solid repair: distinguishes past conduct from present evidence.',
      },
      {
        id: 'tq_4_b',
        text: 'The op-ed author is clearly on the plastics lobby payroll and lacks basic integrity.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Refute the logic without attacking the writer.',
      },
      {
        id: 'tq_4_c',
        text: '2016 was a long time ago, so everyone used foam packaging back then.',
        kind: 'weak',
        feedback: 'Weak repair: excuses the past instead of calling out the tu quoque.',
      },
    ],
  },

  // ================= APPEAL TO IGNORANCE (4) =================
  {
    id: 'ai_1',
    mediaType: 'podcast',
    source: 'Signal & Noise Cast',
    headline: 'Unproven Aquifer Additive',
    claim:
      '"No long-term study has ever proved that our new mineral solvent harms freshwater fish—therefore, the solvent is completely safe for river release."',
    fallacy: 'appeal_ignorance',
    explanation: 'Absence of evidence of harm is not proof of safety.',
    corrections: [
      {
        id: 'ai_1_a',
        text: 'The absence of a study proving harm does not establish safety; direct toxicity testing is required first.',
        kind: 'correct',
        feedback: 'Textbook repair: restores the burden of proof cleanly.',
      },
      {
        id: 'ai_1_b',
        text: 'Chemical spokespeople are reckless liars who would poison a whole river for a bonus.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Fix the burden-of-proof error without personal attacks.',
      },
      {
        id: 'ai_1_c',
        text: 'All synthetic solvents are inherently toxic to rivers regardless of what any test shows.',
        kind: 'weak',
        feedback: 'Overreaches: asserts an unproven blanket claim instead of demanding evidence.',
      },
    ],
  },
  {
    id: 'ai_2',
    mediaType: 'oped',
    source: 'Northstar Review',
    headline: 'Deep-Sea Signal Theory',
    claim:
      '"Marine acousticians still cannot explain the 2023 trench echo—which proves it must be a hidden sub-seafloor geothermal vent network."',
    fallacy: 'appeal_ignorance',
    explanation: 'An unexplained phenomenon does not prove one specific hypothesis.',
    corrections: [
      {
        id: 'ai_2_a',
        text: 'Not knowing the source of an acoustic echo leaves the cause open rather than proving a specific geothermal vent network.',
        kind: 'correct',
        feedback: 'Crisp repair: clarifies that mystery is not proof for a chosen theory.',
      },
      {
        id: 'ai_2_b',
        text: 'Armchair bloggers who read one Wikipedia page should stop embarrassing themselves on oceanography.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Address the leap from ignorance to certainty.',
      },
      {
        id: 'ai_2_c',
        text: 'Geothermal vents are too quiet to make echoes, so it must be a whale pod instead.',
        kind: 'weak',
        feedback: 'Weak repair: replaces one unsupported guess with another.',
      },
    ],
  },
  {
    id: 'ai_3',
    mediaType: 'chart',
    source: 'Summit Health Brief',
    headline: 'Herbal Nootropic Label',
    claim:
      '"Summary Graphic: Zero clinical trials have disproved Cobalt-Root’s memory benefits—confirming it sharpens recall during exam week."',
    fallacy: 'appeal_ignorance',
    explanation: 'Not being disproved is not affirmative clinical evidence that it works.',
    corrections: [
      {
        id: 'ai_3_a',
        text: 'A lack of trials disproving a supplement does not prove it improves memory; positive controlled trials are needed.',
        kind: 'correct',
        feedback: 'Clean correction: explains why affirmative evidence is necessary.',
      },
      {
        id: 'ai_3_b',
        text: 'Supplement marketers are snake-oil scammers preying on stressed high schoolers.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Keep the correction grounded in evidentiary standards.',
      },
      {
        id: 'ai_3_c',
        text: 'Students should just drink coffee instead of buying expensive herbal capsules.',
        kind: 'weak',
        feedback: 'Misses the fallacy: gives lifestyle advice instead of fixing the logic.',
      },
    ],
  },
  {
    id: 'ai_4',
    mediaType: 'podcast',
    source: 'Gridwatch Radio',
    headline: 'Microgrid Cyber Audit',
    claim:
      '"Our rapid scan found no evidence of unauthorized firmware on the municipal grid—so the system is guaranteed 100% breach-free."',
    fallacy: 'appeal_ignorance',
    explanation: 'A limited scan finding nothing cannot guarantee complete absence of intrusion.',
    corrections: [
      {
        id: 'ai_4_a',
        text: 'Finding no intrusion in a rapid scan only reflects what was checked, not guaranteed proof that no breach exists.',
        kind: 'correct',
        feedback: 'Accurate repair: notes the gap between a limited check and certainty.',
      },
      {
        id: 'ai_4_b',
        text: 'Lazy contractors who run shallow scans shouldn’t be trusted near public utilities.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Focus on the evidentiary claim, not the contractor.',
      },
      {
        id: 'ai_4_c',
        text: 'Every municipal grid gets hacked eventually, so scanning is a waste of time.',
        kind: 'weak',
        feedback: 'Weak rebuttal: cynical generalization instead of correcting the fallacy.',
      },
    ],
  },

  // ================= EQUIVOCATION (4) =================
  {
    id: 'eq_1',
    mediaType: 'oped',
    source: 'Metro Meridian',
    headline: 'The "Natural" Label Trap',
    claim:
      '"Botanical extracts are natural, and natural food is always healthy—therefore, any unrefined botanical extract is safe to add to energy drinks."',
    fallacy: 'equivocation',
    explanation: 'Shifts "natural" from "found in nature" to "wholesome/harmless".',
    corrections: [
      {
        id: 'eq_1_a',
        text: 'The argument shifts "natural" from "occurring in nature" to "safe and healthy," ignoring that many natural compounds are toxic.',
        kind: 'correct',
        feedback: 'Bullseye: pins down the exact meaning shift in "natural".',
      },
      {
        id: 'eq_1_b',
        text: 'Beverage lobbyists are shameless word-twisters who don’t care if teenagers get sick.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Name the ambiguous term without attacking the writer.',
      },
      {
        id: 'eq_1_c',
        text: 'Energy drinks already contain too much sugar, so botanical extracts aren’t the main problem.',
        kind: 'weak',
        feedback: 'Misses the fallacy: ignores the shifting definition of "natural".',
      },
    ],
  },
  {
    id: 'eq_2',
    mediaType: 'podcast',
    source: 'Civic Pulse Pod',
    headline: 'Scientific "Theory" Slip',
    claim:
      '"Even geologists call plate tectonics a theory, and a theory is just a hunch—so we shouldn’t spend billions retrofitting bridges for quakes."',
    fallacy: 'equivocation',
    explanation: 'Conflates scientific "theory" (tested framework) with casual "hunch".',
    corrections: [
      {
        id: 'eq_2_a',
        text: 'This equivocates on "theory": in science it means a rigorously tested explanatory model, not a casual guess.',
        kind: 'correct',
        feedback: 'Spot-on correction: separates scientific and everyday meanings of "theory".',
      },
      {
        id: 'eq_2_b',
        text: 'Anyone who failed ninth-grade earth science has no business hosting a civic podcast.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Clarify the definition without insulting the host.',
      },
      {
        id: 'eq_2_c',
        text: 'Bridge retrofits create good construction jobs regardless of how earthquakes work.',
        kind: 'weak',
        feedback: 'Weak repair: pivots to jobs instead of fixing the equivocation.',
      },
    ],
  },
  {
    id: 'eq_3',
    mediaType: 'chart',
    source: 'Public Policy Index',
    headline: '"Free" Data Access Claim',
    claim:
      '"Report Caption: Citizens deserve a free press, and our paywalled archive is part of the press—so charging any subscription fee violates press freedom."',
    fallacy: 'equivocation',
    explanation: 'Confuses "free" (politically independent) with "free" (zero monetary cost).',
    corrections: [
      {
        id: 'eq_3_a',
        text: 'The claim blurs "free" meaning independent from censorship with "free" meaning zero cost to subscribers.',
        kind: 'correct',
        feedback: 'Crisp repair: exposes the two distinct senses of "free".',
      },
      {
        id: 'eq_3_b',
        text: 'Cheapskates who refuse to pay for journalism just invent fake constitutional arguments.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Keep the critique strictly on the word shift.',
      },
      {
        id: 'eq_3_c',
        text: 'Newspapers need ad revenue too, so subscriptions should only be half price.',
        kind: 'weak',
        feedback: 'Weak repair: bargains over pricing instead of identifying the equivocation.',
      },
    ],
  },
  {
    id: 'eq_4',
    mediaType: 'oped',
    source: 'Harbor Chronicle',
    headline: '"Right" to Speed Claim',
    claim:
      '"The law gives drivers the right to use public highways, and it is always right to exercise your rights—so speeding on an empty highway is morally right."',
    fallacy: 'equivocation',
    explanation: 'Slides between "right" (legal permission) and "right" (morally justified).',
    corrections: [
      {
        id: 'eq_4_a',
        text: 'This shifts "right" from a conditional legal privilege to unconditional moral approval, ignoring safety limits.',
        kind: 'correct',
        feedback: 'Exact repair: separates legal privilege from moral justification.',
      },
      {
        id: 'eq_4_b',
        text: 'Reckless speed demons always write self-serving op-eds to excuse dangerous driving.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Expose the double meaning without name-calling.',
      },
      {
        id: 'eq_4_c',
        text: 'Highways are never truly empty, so someone could still get hurt.',
        kind: 'weak',
        feedback: 'Weak repair: misses the word-meaning shift driving the argument.',
      },
    ],
  },

  // ================= MOVING THE GOALPOSTS (4) =================
  {
    id: 'mg_1',
    mediaType: 'podcast',
    source: 'Transit Watch Cast',
    headline: 'Heat-Pump Pilot Shift',
    claim:
      '"Sure, I said I’d back heat pumps if they worked at -10°C—and the city pilot did—but until they run silently at -40°C during a blizzard, they’re a failure."',
    fallacy: 'moving_goalposts',
    explanation: 'Once the stated benchmark (-10°C) is met, an extreme new standard is demanded.',
    corrections: [
      {
        id: 'mg_1_a',
        text: 'The pilot met the original -10°C benchmark; raising the bar to -40°C after the fact moves the goalposts.',
        kind: 'correct',
        feedback: 'Clean repair: holds the debate to the agreed-upon evidence standard.',
      },
      {
        id: 'mg_1_b',
        text: 'Stubborn oil-furnace fanatics will never admit when they are proven wrong.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Point out the shifting criterion without attacking the speaker.',
      },
      {
        id: 'mg_1_c',
        text: 'Our city rarely reaches -40°C, though blizzards can still knock out power lines.',
        kind: 'weak',
        feedback: 'Weak repair: chats about weather without flagging the moved standard.',
      },
    ],
  },
  {
    id: 'mg_2',
    mediaType: 'oped',
    source: 'Beacon Opinion',
    headline: 'Solar Grid Reliability',
    claim:
      '"Yes, battery storage passed the 24-hour outage test I demanded last year, yet it still doesn’t count unless it powers the whole state for three straight months."',
    fallacy: 'moving_goalposts',
    explanation: 'Dismisses a satisfied test by substituting a far harder post-hoc requirement.',
    corrections: [
      {
        id: 'mg_2_a',
        text: 'Demanding a three-month standard only after the 24-hour benchmark was met unfairly shifts the criteria of proof.',
        kind: 'correct',
        feedback: 'Sharp correction: highlights the post-hoc change in test standards.',
      },
      {
        id: 'mg_2_b',
        text: 'This dishonest pundit clearly works for coal executives and argues in bad faith.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Address the shifting benchmark, not the author’s motives.',
      },
      {
        id: 'mg_2_c',
        text: 'Three months of battery storage might be possible in twenty years with newer chemistry.',
        kind: 'weak',
        feedback: 'Misses the fallacy: accepts the moved goalpost instead of challenging it.',
      },
    ],
  },
  {
    id: 'mg_3',
    mediaType: 'chart',
    source: 'Civic Metrics Lab',
    headline: 'Reading Program Bar Raise',
    claim:
      '"Audit Note: Critics asked for a 10% literacy gain; the program achieved 13%, so critics now say it failed because it didn’t raise math scores too."',
    fallacy: 'moving_goalposts',
    explanation: 'Adds an unrelated new metric after the original literacy target was exceeded.',
    corrections: [
      {
        id: 'mg_3_a',
        text: 'Judging a reading program by math scores after it surpassed its 10% literacy goal changes the evaluation standard mid-stream.',
        kind: 'correct',
        feedback: 'Accurate repair: enforces consistency in evaluation criteria.',
      },
      {
        id: 'mg_3_b',
        text: 'Bitter critics just want public schools to fail so they can complain on TV.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Keep the critique on the changed standard.',
      },
      {
        id: 'mg_3_c',
        text: 'Math is harder to teach than reading, so a 13% literacy gain is pretty decent.',
        kind: 'weak',
        feedback: 'Weak repair: fails to identify the moved evaluation standard.',
      },
    ],
  },
  {
    id: 'mg_4',
    mediaType: 'podcast',
    source: 'Consumer Lens Pod',
    headline: 'Water Filter Test Shift',
    claim:
      '"Okay, the lab verified the filter removes 99% of lead as I asked, but unless it also removes microplastics and tastes like spring water, I call it useless."',
    fallacy: 'moving_goalposts',
    explanation: 'Rejects a product that met the stated requirement by tacking on new ones.',
    corrections: [
      {
        id: 'mg_4_a',
        text: 'Adding microplastics and taste tests after the 99% lead standard was met moves the goalposts rather than evaluating the original claim.',
        kind: 'correct',
        feedback: 'Crisp repair: separates the original verified standard from new demands.',
      },
      {
        id: 'mg_4_b',
        text: 'Nitpicky influencers only trash good products to farm angry engagement.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Critique the shifting criteria, not the host.',
      },
      {
        id: 'mg_4_c',
        text: 'Tap water already tastes fine in most cities if you chill it in the fridge.',
        kind: 'weak',
        feedback: 'Weak repair: ignores the logical shift in proof standards.',
      },
    ],
  },

  // ================= SURVIVORSHIP BIAS (4) =================
  {
    id: 'sb_1',
    mediaType: 'chart',
    source: 'Startup Pulse Chart',
    headline: 'Dropout Founder Myth',
    claim:
      '"Infographic: 6 of the top 10 unicorn tech founders left college early—proving dropping out is the smartest path to building a billion-dollar firm."',
    fallacy: 'survivorship_bias',
    explanation: 'Counts only rare winners while omitting thousands of dropouts whose ventures failed.',
    corrections: [
      {
        id: 'sb_1_a',
        text: 'Looking only at top unicorn founders ignores the vast majority of dropouts whose startups failed, skewing the odds.',
        kind: 'correct',
        feedback: 'Exact repair: brings the missing failure cohort back into view.',
      },
      {
        id: 'sb_1_b',
        text: 'Tech-bro chart makers are clueless hype-merchants who shouldn’t advise students.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Repair the missing-data error respectfully.',
      },
      {
        id: 'sb_1_c',
        text: 'College tuition is very expensive, so some students have good financial reasons to leave.',
        kind: 'weak',
        feedback: 'Weak repair: misses the omitted failure data completely.',
      },
    ],
  },
  {
    id: 'sb_2',
    mediaType: 'oped',
    source: 'Heritage Home Daily',
    headline: '1920s Architecture Claim',
    claim:
      '"Walk through Old Town and every 1920s brick house is still rock-solid—proof that builders a century ago constructed far stronger homes than today."',
    fallacy: 'survivorship_bias',
    explanation: 'Only the sturdier 1920s homes survived; poorly built ones were already demolished.',
    corrections: [
      {
        id: 'sb_2_a',
        text: 'Only the best-built 1920s homes remain standing today, while the poorly built ones were demolished and are missing from view.',
        kind: 'correct',
        feedback: 'Textbook repair: accounts for the vanished historical failures.',
      },
      {
        id: 'sb_2_b',
        text: 'Nostalgic columnists always whine about modern life because they hate change.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Explain the selection bias without mocking the writer.',
      },
      {
        id: 'sb_2_c',
        text: 'Modern homes have much better insulation and electrical wiring than brick houses.',
        kind: 'weak',
        feedback: 'Weak repair: changes the comparison metric instead of fixing the sample bias.',
      },
    ],
  },
  {
    id: 'sb_3',
    mediaType: 'podcast',
    source: 'Investor Echo Pod',
    headline: 'Mutual Fund Track Record',
    claim:
      '"Every active fund currently listed on our platform beat the index over the last decade—showing active stock picking reliably outperforms."',
    fallacy: 'survivorship_bias',
    explanation: 'Underperforming funds were closed or merged and excluded from the current roster.',
    corrections: [
      {
        id: 'sb_3_a',
        text: 'Measuring only currently active funds omits closed and merged underperformers, inflating the apparent success rate.',
        kind: 'correct',
        feedback: 'Crisp repair: identifies the delisted/closed funds missing from the dataset.',
      },
      {
        id: 'sb_3_b',
        text: 'Fund managers are slick salespeople who always rig charts to collect fat fees.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Point out the omitted closed funds without personal insults.',
      },
      {
        id: 'sb_3_c',
        text: 'Ten years is a short period in finance, so index funds might catch up later.',
        kind: 'weak',
        feedback: 'Weak repair: overlooks why the current fund list is biased.',
      },
    ],
  },
  {
    id: 'sb_4',
    mediaType: 'chart',
    source: 'Civic Transit Lab',
    headline: 'App-Only Rider Survey',
    claim:
      '"Survey Chart: 94% of riders who completed our in-app checkout poll love the new tap-only fare app—proving the cashless switch has near-universal support."',
    fallacy: 'survivorship_bias',
    explanation: 'Samples only riders who successfully used the app, excluding those locked out by it.',
    corrections: [
      {
        id: 'sb_4_a',
        text: 'Polling only riders who finished an in-app checkout excludes people without smartphones or those who abandoned the app.',
        kind: 'correct',
        feedback: 'Spot-on correction: restores the excluded non-app riders to the picture.',
      },
      {
        id: 'sb_4_b',
        text: 'Transit bureaucrats are lazy and don’t care about seniors or low-income riders.',
        kind: 'ad_hominem',
        feedback: 'Ad hominem! Diagnose the sampling omission objectively.',
      },
      {
        id: 'sb_4_c',
        text: 'A 94% approval rating is suspiciously high, so the agency probably faked the numbers.',
        kind: 'weak',
        feedback: 'Weak repair: alleges fraud instead of identifying the survivorship sampling bias.',
      },
    ],
  },
];
