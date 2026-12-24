import type { PolicyRound, StakeholderConfig } from '../types';

export const STAKEHOLDERS: StakeholderConfig[] = [
  {
    id: 'vance',
    name: 'Councilor Vance',
    role: 'Fiscal Hawk',
    portraitFrame: 0,
    initialSentiment: 48,
    priority: 'Budget discipline & verifiable payback',
    accentColor: 0x9b3a3a,
  },
  {
    id: 'morales',
    name: 'Director Morales',
    role: 'Union Rep',
    portraitFrame: 1,
    initialSentiment: 46,
    priority: 'Wage security & worker transition rights',
    accentColor: 0x3b6c8c,
  },
  {
    id: 'chen',
    name: 'Architect Chen',
    role: 'Civic Planner',
    portraitFrame: 2,
    initialSentiment: 52,
    priority: 'Long-term urban resilience & equity',
    accentColor: 0x3b7a57,
  },
  {
    id: 'okafor',
    name: 'Envoy Okafor',
    role: 'Small-Business Envoy',
    portraitFrame: 3,
    initialSentiment: 44,
    priority: 'Street foot traffic & compliance relief',
    accentColor: 0xc48b3b,
  },
];

export const POLICY_ROUNDS: PolicyRound[] = [
  {
    id: 'clean-transit',
    roundNumber: 1,
    policyTitle: 'Clean Transit Grid',
    policySummary: 'Electrifying municipal bus corridors and depot charging hubs.',
    speakerId: 'vance',
    objection:
      '"Replacing diesel buses and upgrading depots will spike capital outlays this fiscal year—our taxpayers cannot absorb an open-ended deficit."',
    sympatheticIds: ['chen', 'okafor'],
    concessions: [
      {
        id: 'r1-c-strong',
        kind: 'concession',
        text: 'Although upfront fleet and depot costs rise in year one,',
        quality: 'strong',
        feedbackTag: 'Directly acknowledges the short-term capital outlay concern.',
      },
      {
        id: 'r1-c-brittle',
        kind: 'concession',
        text: 'Because budget critics always exaggerate transit spending,',
        quality: 'brittle',
        feedbackTag: 'Dismissive all-or-nothing rhetoric that alienates fiscal voters.',
      },
      {
        id: 'r1-c-mismatch',
        kind: 'concession',
        text: 'While repainting bus shelters takes a few extra weekends,',
        quality: 'mismatched',
        feedbackTag: 'Concedes a trivial detail instead of the actual budget objection.',
      },
    ],
    evidences: [
      {
        id: 'r1-e-strong',
        kind: 'evidence',
        text: 'independent fleet audits show maintenance and fuel drop 40%, recouping the bond in five years.',
        quality: 'strong',
        feedbackTag: 'Qualified audit data that directly resolves the payback concern.',
      },
      {
        id: 'r1-e-weak',
        kind: 'evidence',
        text: 'everyone agrees clean buses are simply the right vision for a modern city.',
        quality: 'weak',
        feedbackTag: 'Unsupported slogan without concrete fiscal evidence.',
      },
      {
        id: 'r1-e-mismatch',
        kind: 'evidence',
        text: 'new downtown bike racks will brighten our summer festival brochure.',
        quality: 'mismatched',
        feedbackTag: 'Off-topic claim that ignores transit maintenance and debt.',
      },
    ],
    strongFeedback:
      'Masterful pivot: you validated Councilor Vance’s year-one capital pressure before countering with audited 40% operating savings and a clear five-year payback.',
    partialFeedback:
      'Half the brief resonated, but a complete diplomatic pivot needs both an accurate concession to the fiscal concern and concrete payback evidence.',
    brittleFeedback:
      'Brittle all-or-nothing rhetoric backfired. Dismissing Councilor Vance’s budget warning hardened opposition and cost political credibility.',
    weakFeedback:
      'Your brief missed the core fiscal objection. Without acknowledging year-one costs and citing verifiable savings, undecided seats stayed skeptical.',
  },
  {
    id: 'housing-trust',
    roundNumber: 2,
    policyTitle: 'Municipal Housing Trust',
    policySummary: 'Converting underused civic lots into mixed-income housing near transit.',
    speakerId: 'okafor',
    objection:
      '"Two years of construction barricades along Main Street will choke parking and cut foot traffic for family-owned storefronts."',
    sympatheticIds: ['vance', 'chen'],
    twist: {
      id: 'twist-budget-cut',
      kicker: 'Urgent Fiscal Dispatch — Budget Cut',
      title: 'State Infrastructure Grant Trimmed by 15%',
      description:
        'A surprise mid-quarter state revenue shortfall trims our municipal match grant. Budget hawks and planners tighten their stance before the housing vote.',
      impacts: { vance: -10, chen: -6 },
    },
    concessions: [
      {
        id: 'r2-c-strong',
        kind: 'concession',
        text: 'Even though phased construction will temporarily tighten curbside parking,',
        quality: 'strong',
        feedbackTag: 'Validates storefront disruption with precise, qualified phrasing.',
      },
      {
        id: 'r2-c-brittle',
        kind: 'concession',
        text: 'Since shop owners resist every improvement to this district,',
        quality: 'brittle',
        feedbackTag: 'Combative generalization that provokes small-business pushback.',
      },
      {
        id: 'r2-c-mismatch',
        kind: 'concession',
        text: 'Though rooftop solar panels require seasonal inspection,',
        quality: 'mismatched',
        feedbackTag: 'Unrelated to Main Street foot traffic or construction access.',
      },
    ],
    evidences: [
      {
        id: 'r2-e-strong',
        kind: 'evidence',
        text: 'staggered loading bays protect access now, and 600 new residents add an estimated $4.2M in local retail spend.',
        quality: 'strong',
        feedbackTag: 'Pairs immediate mitigation with quantified local customer growth.',
      },
      {
        id: 'r2-e-weak',
        kind: 'evidence',
        text: 'neighborhood shops will probably bounce back once the dust settles.',
        quality: 'weak',
        feedbackTag: 'Vague reassurance with no mitigation plan or numbers.',
      },
      {
        id: 'r2-e-mismatch',
        kind: 'evidence',
        text: 'regional highway tolls outside the city are already under review.',
        quality: 'mismatched',
        feedbackTag: 'Irrelevant to downtown merchant survival during construction.',
      },
    ],
    strongFeedback:
      'Strong consensus builder: you acknowledged temporary curbside disruption and pivoted to both staggered loading mitigation and $4.2M in new neighborhood foot traffic.',
    partialFeedback:
      'Envoy Okafor appreciated part of your framing, yet merchants need both explicit recognition of construction strain and concrete revenue/access proof.',
    brittleFeedback:
      'Accusing small businesses of resisting progress triggered immediate pushback across the table and eroded your credibility.',
    weakFeedback:
      'Vague reassurances failed to calm storefront owners. Pair a targeted concession on parking disruption with measurable merchant safeguards.',
  },
  {
    id: 'workforce-retraining',
    roundNumber: 3,
    policyTitle: 'Automation & Retraining Compact',
    policySummary: 'Modernizing city logistics with an employer-funded worker reskilling guarantee.',
    speakerId: 'morales',
    objection:
      '"Automated dispatch software sounds efficient on paper, but veteran clerks fear they will be pushed into lower-wage roles or laid off."',
    sympatheticIds: ['okafor', 'vance'],
    twist: {
      id: 'twist-lobbyist',
      kicker: 'Chamber Disruption — Rival Lobbyist Twist',
      title: 'Industry Coalition Circulates Anti-Compact Memo',
      description:
        'A rival logistics lobby distributes a last-minute brief claiming retraining mandates stall hiring, rattling both labor and small-business representatives.',
      impacts: { morales: -10, okafor: -8 },
    },
    concessions: [
      {
        id: 'r3-c-strong',
        kind: 'concession',
        text: 'While automated scheduling undeniably displaces routine clerical tasks,',
        quality: 'strong',
        feedbackTag: 'Honestly concedes task displacement without minimizing worker anxiety.',
      },
      {
        id: 'r3-c-brittle',
        kind: 'concession',
        text: 'Because no union can stand in the way of technological progress,',
        quality: 'brittle',
        feedbackTag: 'All-or-nothing ultimatum that alienates Director Morales.',
      },
      {
        id: 'r3-c-mismatch',
        kind: 'concession',
        text: 'Although server rooms consume additional air-conditioning in July,',
        quality: 'mismatched',
        feedbackTag: 'Ignores wages and job security completely.',
      },
    ],
    evidences: [
      {
        id: 'r3-e-strong',
        kind: 'evidence',
        text: 'the compact locks in paid 12-week technical certification and a binding zero-layoff wage floor for all current staff.',
        quality: 'strong',
        feedbackTag: 'Concrete contractual protection that directly answers layoff fears.',
      },
      {
        id: 'r3-e-weak',
        kind: 'evidence',
        text: 'modern software usually creates exciting new opportunities somewhere in the economy.',
        quality: 'weak',
        feedbackTag: 'Abstract optimism with no enforceable guarantee for current clerks.',
      },
      {
        id: 'r3-e-mismatch',
        kind: 'evidence',
        text: 'city hall’s public website will load two seconds faster on mobile phones.',
        quality: 'mismatched',
        feedbackTag: 'Completely unrelated to clerical wages or job retention.',
      },
    ],
    strongFeedback:
      'Decisive gavel moment: acknowledging clerical task displacement while anchoring on paid reskilling and a binding wage floor won over Director Morales and undecided moderates.',
    partialFeedback:
      'Some councilors nodded, but labor delegates require both honest acknowledgment of job disruption and enforceable wage protections.',
    brittleFeedback:
      'Framing automation as an unstoppable ultimatum inflamed the labor bench and cost a Credibility Seal.',
    weakFeedback:
      'Abstract promises about future jobs did not reassure veteran clerks. Anchor on concrete retraining and wage guarantees.',
  },
  {
    id: 'open-data-privacy',
    roundNumber: 4,
    policyTitle: 'Open-Data Privacy Charter',
    policySummary: 'Publishing anonymized civic transit and clinic metrics to guide public investment.',
    speakerId: 'chen',
    objection:
      '"Open civic datasets can guide equitable planning, yet poorly scrubbed location logs risk re-identifying residents in smaller neighborhoods."',
    sympatheticIds: ['vance', 'morales'],
    twist: {
      id: 'twist-news-flash',
      kicker: 'Breaking News Flash — Audit Leak',
      title: 'Neighboring City Suffers Transit Data Re-Identification Scare',
      description:
        'A breaking headline reports a neighboring municipality leaked commuter routes from an unencrypted portal. Council sentiment dips sharply ahead of the final vote.',
      impacts: { chen: -8, vance: -8, okafor: -6 },
    },
    concessions: [
      {
        id: 'r4-c-strong',
        kind: 'concession',
        text: 'Granted that raw, granular location logs could expose residents in low-density blocks,',
        quality: 'strong',
        feedbackTag: 'Precisely concedes the re-identification risk in small neighborhoods.',
      },
      {
        id: 'r4-c-brittle',
        kind: 'concession',
        text: 'Since privacy fears are merely an excuse to hide city performance,',
        quality: 'brittle',
        feedbackTag: 'Hostile framing that dismisses legitimate resident privacy.',
      },
      {
        id: 'r4-c-mismatch',
        kind: 'concession',
        text: 'Although printing annual reports uses recycled matte paper,',
        quality: 'mismatched',
        feedbackTag: 'Misses the digital privacy and re-identification concern.',
      },
    ],
    evidences: [
      {
        id: 'r4-e-strong',
        kind: 'evidence',
        text: 'mandatory differential-privacy noise and 500-household aggregation thresholds pass independent cryptographic audits before release.',
        quality: 'strong',
        feedbackTag: 'Specific technical safeguard + independent pre-release verification.',
      },
      {
        id: 'r4-e-weak',
        kind: 'evidence',
        text: 'our IT department promises to be very careful with every spreadsheet.',
        quality: 'weak',
        feedbackTag: 'Informal assurance instead of verifiable privacy standards.',
      },
      {
        id: 'r4-e-mismatch',
        kind: 'evidence',
        text: 'public libraries will stay open an extra hour on Thursday evenings.',
        quality: 'mismatched',
        feedbackTag: 'Unrelated policy detail that leaves the data leak risk unaddressed.',
      },
    ],
    strongFeedback:
      'Textbook qualified claim: you conceded granular re-identification risks and refuted the threat with differential-privacy thresholds and pre-release audits.',
    partialFeedback:
      'Partial headway—following the breaking news leak, the council needed both a precise privacy concession and auditable technical safeguards.',
    brittleFeedback:
      'Dismissing resident privacy fears right after a data-leak headline caused a sharp revolt at the table.',
    weakFeedback:
      'Informal promises cannot overcome a breaking data-leak scare. Pair a clear risk concession with audited technical thresholds.',
  },
];
